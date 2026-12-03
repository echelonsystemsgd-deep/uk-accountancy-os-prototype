"use client";

import React, { useState, useRef } from "react";
import { useAccounting } from "@/lib/store";
import { IngestionStatementRow, UKTaxType } from "@/lib/types/accounting";
import {
  parseStatementText,
  generateDemoBatch,
  UK_BANKS,
} from "@/lib/accounting/ingestionAgent";
import { formatGBP } from "@/lib/accounting/doubleEntryEngine";
import {
  FileSpreadsheet,
  UploadCloud,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Check,
  ChevronDown,
  Search,
  Filter,
  ArrowUpRight,
  ArrowDownLeft,
  RefreshCw,
  Building2,
  Cpu,
  Layers,
  ShieldCheck,
  FileText,
} from "lucide-react";

export default function SpreadsheetLedger() {
  const {
    activeEntity,
    accounts,
    bankAccounts,
    bankFeed,
    commitIngestionBatch,
    createInvoice,
    createBill,
    showToast,
  } = useAccounting();

  const entitySyncedFeed = bankFeed
    .filter((tx) => tx.entityId === activeEntity.id)
    .sort((a, b) => b.date.localeCompare(a.date));
  const syncedInflow = entitySyncedFeed
    .filter((tx) => tx.type === "credit")
    .reduce((s, tx) => s + Math.abs(tx.amount), 0);
  const syncedOutflow = entitySyncedFeed
    .filter((tx) => tx.type === "debit")
    .reduce((s, tx) => s + Math.abs(tx.amount), 0);
  const syncedDlaTotal = entitySyncedFeed
    .filter((tx) => tx.matchedNominalCode === "3200")
    .reduce((s, tx) => s + (tx.type === "credit" ? Math.abs(tx.amount) : -Math.abs(tx.amount)), 0);

  const isSpv = activeEntity.entityType === "spv_property";
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [rows, setRows] = useState<IngestionStatementRow[]>([]);
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(new Set());
  const [filterType, setFilterType] = useState<"all" | "inflow" | "outflow" | "review">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [autoSync, setAutoSync] = useState(true);

  // Active bank account
  const entityBanks = bankAccounts.filter((b) => b.entityId === activeEntity.id);
  const primaryBank = entityBanks.find((b) => b.type === "current") || entityBanks[0];

  // Support dropping or selecting multiple PDFs / CSVs and automatically ordering chronologically by date
  const handleFilesUpload = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    for (const f of files) {
      await handleFileUpload(f);
    }
    setRows((prev) => [...prev].sort((a, b) => a.date.localeCompare(b.date)));
  };

  // Handle file drop / upload (PDF invoices, receipts, bank statements, CSV/TXT, Images)
  const handleFileUpload = async (file: File) => {
    setIsProcessing(true);
    const lowerName = file.name.toLowerCase();
    const isPlainText =
      lowerName.endsWith(".csv") ||
      lowerName.endsWith(".txt") ||
      lowerName.endsWith(".tsv");

    try {
      if (isPlainText) {
        const text = await file.text();
        if (!text.trim()) {
          showToast("Uploaded file was empty.", "error");
          return;
        }
        const parsedRows = parseStatementText(text, activeEntity.id, file.name);
        if (parsedRows.length > 0) {
          if (autoSync) {
            commitIngestionBatch(parsedRows);
          } else {
            setRows((prev) => [...parsedRows, ...prev]);
            setSelectedRowIds((prev) => {
              const next = new Set(prev);
              parsedRows.forEach((r) => next.add(r.id));
              return next;
            });
            showToast(
              `Autonomous Agent parsed ${parsedRows.length} transactions from ${file.name}. Review & commit below.`,
              "success"
            );
          }
          return;
        }
      }

      // Send PDF, images, or non-standard files to the server-side Document Parsing API
      const formData = new FormData();
      formData.append("file", file);
      formData.append("entityId", activeEntity.id);
      formData.append("docType", "auto");
      formData.append("vatRegistered", String(activeEntity.vatRegistered));

      const response = await fetch("/api/documents/parse", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (!response.ok || !data?.ok) {
        showToast(data?.error || `Could not parse ${file.name}.`, "error");
        return;
      }

      const parsed = data.parsed;

      // Auto-Sync mode: immediately route statements, invoices, and bills/receipts into the live OS!
      if (autoSync) {
        if (Array.isArray(parsed?.statementRows) && parsed.statementRows.length > 0) {
          commitIngestionBatch(parsed.statementRows);
          return;
        }

        const gross = Number(parsed?.totalAmount || 0);
        const net = Number(parsed?.subtotal || gross);
        const vat = Number(parsed?.vatAmount || 0);
        const issueDate = parsed?.issueDate || new Date().toISOString().split("T")[0];
        const dueDate = parsed?.dueDate || issueDate;

        if (parsed?.docCategory === "invoice" && gross > 0) {
          const isPaid = Boolean(parsed?.detectedPaid ?? true);
          createInvoice(
            {
              entityId: activeEntity.id,
              invoiceNumber: parsed?.referenceNumber || `INV-${Date.now().toString().slice(-4)}`,
              customerName: parsed?.counterpartyName || file.name.replace(/\.[^.]+$/, ""),
              customerEmail: parsed?.counterpartyEmail || "",
              customerAddress: parsed?.counterpartyAddress || "",
              issueDate,
              dueDate,
              status: isPaid ? "paid" : "issued",
              lineAmountTypes: "Exclusive",
              lines: [
                {
                  id: `line_${Date.now()}`,
                  description: parsed?.description || `Auto-scanned invoice (${file.name})`,
                  quantity: 1,
                  unitAmount: net,
                  accountCode: "5000",
                  taxType: parsed?.taxType || (activeEntity.vatRegistered ? "OUTPUT2" : "NONE"),
                  netAmount: net,
                  taxAmount: vat,
                  totalAmount: gross,
                },
              ],
              subtotal: net,
              totalTax: vat,
              totalAmount: gross,
              amountPaid: isPaid ? gross : 0,
              balanceDue: isPaid ? 0 : gross,
              notes: `Auto-ingested from ${file.name}.`,
              uploadedPdfName: file.name,
              uploadedPdfDataUrl: data.previewDataUrl,
            },
            { updateBankBalance: true }
          );
          return;
        }

        if ((parsed?.docCategory === "bill" || parsed?.docCategory === "receipt") && gross > 0) {
          const matchedAcct =
            accounts.find((a) => a.code === parsed?.suggestedAccountCode)?.code || "7050";
          createBill(
            {
              entityId: activeEntity.id,
              billNumber: parsed?.referenceNumber || `BILL-${Date.now().toString().slice(-4)}`,
              supplierName: parsed?.counterpartyName || file.name.replace(/\.[^.]+$/, ""),
              supplierEmail: parsed?.counterpartyEmail || undefined,
              issueDate,
              dueDate,
              status: "paid",
              lines: [
                {
                  id: `bline_${Date.now()}`,
                  description: parsed?.description || `Auto-scanned expense (${file.name})`,
                  accountCode: matchedAcct,
                  amount: net,
                  taxType: parsed?.taxType || "NONE",
                  taxAmount: vat,
                },
              ],
              subtotal: net,
              totalTax: vat,
              totalAmount: gross,
              amountPaid: gross,
              balanceDue: 0,
              receiptName: file.name,
              receiptDataUrl: data.previewDataUrl,
              receiptMimeType: parsed?.mimeType || file.type,
              receiptSize: file.size,
            },
            { updateBankBalance: true }
          );
          return;
        }
      }
      const extractedRows: IngestionStatementRow[] =
        Array.isArray(parsed?.statementRows) && parsed.statementRows.length > 0
          ? parsed.statementRows
          : [
              {
                id: `doc_row_${Date.now()}`,
                date: parsed?.issueDate || new Date().toISOString().split("T")[0],
                description: `${parsed?.counterpartyName || file.name} (${parsed?.referenceNumber || "DOC"})`,
                counterparty: parsed?.counterpartyName || file.name,
                amount: -(Math.abs(parsed?.totalAmount || 0)),
                type: "debit",
                accountCode: parsed?.suggestedAccountCode || "7020",
                accountName: parsed?.suggestedAccountName || "General Operating Expense",
                taxType: parsed?.taxType || "NONE",
                confidence: parsed?.confidence || 0.78,
                reasoning:
                  parsed?.extractedTextPreview ||
                  `Attached document ${file.name}. Confirm amount and nominal code before committing.`,
                status: "pending",
                sourceFile: file.name,
              },
            ];

      setRows((prev) => [...extractedRows, ...prev]);
      setSelectedRowIds((prev) => {
        const next = new Set(prev);
        extractedRows.forEach((r) => next.add(r.id));
        return next;
      });

      if (parsed?.hasSelectableText) {
        showToast(
          `Extracted ${extractedRows.length} ledger ${extractedRows.length === 1 ? "entry" : "entries"} from ${file.name}. Review & commit below.`,
          "success"
        );
      } else {
        showToast(
          `Uploaded ${file.name}. Scanned/image document attached — confirm amount & category before committing.`,
          "info"
        );
      }
    } catch (err) {
      console.error("Document ingestion error:", err);
      showToast("Error uploading document. Please verify the file and retry.", "error");
    } finally {
      setIsProcessing(false);
    }
  };

  // Load Demonstration Batch
  const handleLoadDemo = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const demoRows = generateDemoBatch(activeEntity.id);
      setRows(demoRows);
      setSelectedRowIds(new Set(demoRows.map((r) => r.id)));
      setIsProcessing(false);
      showToast(
        `Agent loaded ${demoRows.length} sample ${isSpv ? "Tide" : "Starling"} transactions.`,
        "info"
      );
    }, 300);
  };

  // Inline row updates
  const updateRowField = <K extends keyof IngestionStatementRow>(
    id: string,
    field: K,
    value: IngestionStatementRow[K]
  ) => {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const updated = { ...r, [field]: value };
        // If account code changed, update account name too
        if (field === "accountCode") {
          const acct = accounts.find((a) => a.code === value);
          if (acct) {
            updated.accountName = acct.name;
            updated.taxType = acct.defaultTaxType;
            updated.confidence = 1.0;
            updated.reasoning = "Director manual assignment";
          }
        }
        return updated;
      })
    );
  };

  // Selection toggle
  const toggleSelectRow = (id: string) => {
    setSelectedRowIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedRowIds.size === filteredRows.length) {
      setSelectedRowIds(new Set());
    } else {
      setSelectedRowIds(new Set(filteredRows.map((r) => r.id)));
    }
  };

  // Commit selected rows to General Ledger
  const handleCommit = () => {
    const toCommit = rows.filter((r) => selectedRowIds.has(r.id));
    if (toCommit.length === 0) {
      showToast("Please select at least one transaction to commit.", "error");
      return;
    }

    commitIngestionBatch(toCommit);

    // Remove committed rows from spreadsheet
    setRows((prev) => prev.filter((r) => !selectedRowIds.has(r.id)));
    setSelectedRowIds(new Set());
  };

  // Clear grid
  const handleClear = () => {
    setRows([]);
    setSelectedRowIds(new Set());
  };

  // Filtered rows
  const filteredRows = rows.filter((r) => {
    if (filterType === "inflow" && r.type !== "credit") return false;
    if (filterType === "outflow" && r.type !== "debit") return false;
    if (filterType === "review" && r.confidence >= 0.9) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        r.description.toLowerCase().includes(q) ||
        r.accountName.toLowerCase().includes(q) ||
        r.accountCode.includes(q)
      );
    }
    return true;
  });

  const totalInflow = rows
    .filter((r) => selectedRowIds.has(r.id) && r.type === "credit")
    .reduce((s, r) => s + Math.abs(r.amount), 0);

  const totalOutflow = rows
    .filter((r) => selectedRowIds.has(r.id) && r.type === "debit")
    .reduce((s, r) => s + Math.abs(r.amount), 0);

  const netCashImpact = totalInflow - totalOutflow;

  return (
    <div
      id="universal-upload-hub"
      className="rounded-2xl border border-white/10 bg-[#0c0c0c] p-4 sm:p-6 space-y-5 hud-panel shadow-2xl scroll-mt-24"
    >
      <span className="hud-bracket hud-bracket-tl" />
      <span className="hud-bracket hud-bracket-tr" />
      <span className="hud-bracket hud-bracket-bl" />
      <span className="hud-bracket hud-bracket-br" />

      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-semibold">
              Universal File Upload &amp; Auto-Accounting Engine
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-neutral-300 border border-white/15">
              ALL UK BANKS · PDF · CSV · RECEIPTS
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-cinzel font-bold text-white mt-1 flex items-center space-x-2">
            <span>Upload Files — Auto-Scan &amp; Update Everything</span>
            <Sparkles className="w-5 h-5 text-emerald-400" />
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5 font-sans">
            One place to upload anything: Tide, Starling, Barclays, Monzo, Revolut, HSBC, Lloyds, NatWest, Santander, Metro, or Wise CSVs, plus PDF invoices, bills &amp; receipts. Auto-classifies, prevents duplicates, and updates Bank, General Ledger, P&amp;L, CT600, and DLA.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setAutoSync((v) => !v)}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-mono border transition-all min-h-[38px] ${
              autoSync
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/40"
                : "bg-white/5 text-neutral-400 border-white/15 hover:text-white"
            }`}
            title="When ON, uploaded statements, invoices, and bills are automatically posted to your ledger, bank accounts, and DLA"
          >
            <CheckCircle2 className={`w-3.5 h-3.5 ${autoSync ? "text-emerald-400" : "text-neutral-500"}`} />
            <span>Auto-Update: {autoSync ? "ON" : "Review First"}</span>
          </button>

          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            multiple
            accept=".pdf,.csv,.txt,.tsv,.png,.jpg,.jpeg,.webp,application/pdf,text/csv,image/*"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                handleFilesUpload(e.target.files);
              }
              e.target.value = "";
            }}
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-neutral-200 text-black text-xs font-semibold transition-all shadow-md disabled:opacity-50 min-h-[42px]"
          >
            <UploadCloud className="w-4 h-4 text-black" />
            <span>{isProcessing ? "Scanning & Updating..." : "Upload Any File (CSV / PDF / Receipt)"}</span>
          </button>

          <button
            onClick={handleLoadDemo}
            disabled={isProcessing}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-mono transition-all min-h-[38px]"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Load {isSpv ? "Tide" : "Starling"} Demo Batch</span>
          </button>

          {rows.length > 0 && (
            <button
              onClick={handleClear}
              className="p-2 rounded-xl bg-white/5 hover:bg-rose-500/20 text-neutral-400 hover:text-rose-400 border border-white/10 transition-colors min-h-[38px] min-w-[38px] flex items-center justify-center"
              title="Clear Grid"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Target Bank Banner */}
      <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs font-mono">
        <div className="flex items-center space-x-2.5">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20 flex-shrink-0">
            {isSpv ? <Building2 className="w-4 h-4" /> : <Cpu className="w-4 h-4" />}
          </div>
          <div>
            <div className="text-white font-semibold">
              Target Treasury: {primaryBank?.name || "Main Current Account"}
            </div>
            <div className="text-[11px] text-neutral-400">
              {primaryBank?.bankName} &bull; Sort Code: {primaryBank?.sortCode} &bull; Account: {primaryBank?.accountNumber}
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-4 text-[11px]">
          <div>
            <span className="text-neutral-500">Current Ledger Cash:</span>{" "}
            <span className="text-emerald-400 font-semibold">{formatGBP(primaryBank?.balance || 0)}</span>
          </div>
          {rows.length > 0 && (
            <div>
              <span className="text-neutral-500">Net Impact:</span>{" "}
              <span
                className={`font-semibold ${
                  netCashImpact >= 0 ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {netCashImpact >= 0 ? "+" : ""}
                {formatGBP(netCashImpact)}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Dropzone Area when no staged rows are pending */}
      {rows.length === 0 ? (
        <div className="space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                handleFilesUpload(e.dataTransfer.files);
              }
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl ${
              entitySyncedFeed.length > 0 ? "p-5 sm:p-6" : "p-8 sm:p-12"
            } text-center cursor-pointer transition-all flex flex-col items-center justify-center space-y-2.5 ${
              dragActive
                ? "border-emerald-400 bg-emerald-500/10"
                : "border-white/15 hover:border-emerald-500/40 bg-black/40 hover:bg-white/[0.02]"
            }`}
          >
            <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-emerald-400 shadow-inner">
              <UploadCloud className="w-6 h-6" />
            </div>
            <div>
              <div className="text-sm font-semibold text-white">
                Drop any UK bank CSV, PDF invoice, supplier bill, or receipt here — or tap to browse
              </div>
              <p className="text-xs text-neutral-400 mt-1 max-w-lg mx-auto">
                Supports Tide, Starling, Barclays, Monzo, Revolut, HSBC, Lloyds, NatWest, Santander, Metro &amp; Wise CSVs, plus PDF invoices, bills &amp; receipts.
              </p>
            </div>
            <div className="pt-1 flex items-center space-x-2 text-[11px] font-mono text-neutral-500">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Auto-Classified &bull; Duplicate-Protected &bull; FRS 105 / FRS 102 Compliant</span>
            </div>
          </div>

          {/* Live Synced Transactions Table (shows immediately after Auto-Update ingestion!) */}
          {entitySyncedFeed.length > 0 && (
            <div className="rounded-xl border border-white/10 bg-black/40 overflow-hidden">
              <div className="p-3.5 sm:p-4 border-b border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 bg-white/[0.02]">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span className="text-xs font-semibold text-white">
                    Live Synced Ledger Activity ({entitySyncedFeed.length} transactions)
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono">
                  <span className="text-emerald-400">
                    In: +{formatGBP(syncedInflow)}
                  </span>
                  <span className="text-rose-400">
                    Out: -{formatGBP(syncedOutflow)}
                  </span>
                  {syncedDlaTotal !== 0 && (
                    <span className="text-sky-400">
                      DLA (3200): {formatGBP(syncedDlaTotal)}
                    </span>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="sticky top-0 bg-[#111318] border-b border-white/10 text-[10px] font-mono uppercase tracking-wider text-neutral-400">
                    <tr>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Description</th>
                      <th className="py-2.5 px-3">Nominal Account</th>
                      <th className="py-2.5 px-3 text-right">Amount</th>
                      <th className="py-2.5 px-3 text-right hidden sm:table-cell">Cleared Bal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {entitySyncedFeed.map((tx) => {
                      const acct = accounts.find((a) => a.code === tx.matchedNominalCode);
                      const isCredit = tx.type === "credit";
                      return (
                        <tr key={tx.id} className="hover:bg-white/[0.03] transition-colors">
                          <td className="py-2.5 px-3 font-mono text-neutral-300 whitespace-nowrap">
                            {tx.date}
                          </td>
                          <td className="py-2.5 px-3 text-white max-w-xs sm:max-w-md">
                            <div className="truncate font-medium">{tx.description}</div>
                            {tx.attachmentName && (
                              <div className="text-[10px] font-mono text-neutral-500 truncate">
                                {tx.attachmentName}
                              </div>
                            )}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono border ${
                                tx.matchedNominalCode === "3200"
                                  ? "bg-sky-500/10 text-sky-300 border-sky-500/30"
                                  : tx.matchedNominalCode === "1000"
                                  ? "bg-amber-500/10 text-amber-300 border-amber-500/30"
                                  : "bg-emerald-500/10 text-emerald-300 border-emerald-500/25"
                              }`}
                            >
                              <span>{tx.matchedNominalCode || "7050"}</span>
                              <span className="hidden md:inline text-neutral-300">
                                · {acct?.name || "Posted"}
                              </span>
                            </span>
                          </td>
                          <td
                            className={`py-2.5 px-3 text-right font-mono font-semibold whitespace-nowrap ${
                              isCredit ? "text-emerald-400" : "text-rose-400"
                            }`}
                          >
                            {isCredit ? "+" : "-"}
                            {formatGBP(Math.abs(tx.amount))}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-neutral-400 whitespace-nowrap hidden sm:table-cell">
                            {typeof tx.clearedBalance === "number"
                              ? formatGBP(tx.clearedBalance)
                              : "—"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Interactive Spreadsheet Table */
        <div className="space-y-3">
          {/* Controls Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Search */}
            <div className="relative flex-1 max-w-sm">
              <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search transactions, payees, nominal..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs placeholder-neutral-500 focus:outline-none focus:border-white/30"
              />
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar text-xs font-mono">
              <button
                onClick={() => setFilterType("all")}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  filterType === "all"
                    ? "bg-white/15 text-white"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                All ({rows.length})
              </button>
              <button
                onClick={() => setFilterType("inflow")}
                className={`px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1 ${
                  filterType === "inflow"
                    ? "bg-emerald-500/20 text-emerald-400"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                <ArrowDownLeft className="w-3 h-3 text-emerald-400" />
                <span>Inflows</span>
              </button>
              <button
                onClick={() => setFilterType("outflow")}
                className={`px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1 ${
                  filterType === "outflow"
                    ? "bg-rose-500/20 text-rose-400"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                <ArrowUpRight className="w-3 h-3 text-rose-400" />
                <span>Outflows</span>
              </button>
              <button
                onClick={() => setFilterType("review")}
                className={`px-3 py-1.5 rounded-lg transition-colors flex items-center space-x-1 ${
                  filterType === "review"
                    ? "bg-amber-500/20 text-amber-400"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                <AlertCircle className="w-3 h-3 text-amber-400" />
                <span>Review Needed</span>
              </button>
            </div>
          </div>

          {/* Table Container */}
          <div className="border border-white/10 rounded-xl overflow-hidden bg-black/60 overflow-x-auto shadow-inner">
            <table className="w-full text-left text-xs whitespace-nowrap">
              <thead className="bg-[#121214] border-b border-white/10 text-[10px] font-mono uppercase tracking-wider text-neutral-400 select-none">
                <tr>
                  <th className="p-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={
                        selectedRowIds.size === filteredRows.length &&
                        filteredRows.length > 0
                      }
                      onChange={toggleSelectAll}
                      className="rounded border-white/20 bg-white/5 text-emerald-500 focus:ring-0 cursor-pointer"
                    />
                  </th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Transaction Narration / Counterparty</th>
                  <th className="p-3">Classified Nominal Code</th>
                  <th className="p-3">VAT Scheme</th>
                  <th className="p-3 text-right">Net Amount</th>
                  <th className="p-3 text-center">Agent Match</th>
                  <th className="p-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-mono">
                {filteredRows.map((row) => {
                  const isSelected = selectedRowIds.has(row.id);
                  const isCredit = row.type === "credit";

                  return (
                    <tr
                      key={row.id}
                      className={`transition-colors ${
                        isSelected
                          ? "bg-white/[0.04]"
                          : "hover:bg-white/[0.02]"
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="p-3 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectRow(row.id)}
                          className="rounded border-white/20 bg-white/5 text-emerald-500 focus:ring-0 cursor-pointer"
                        />
                      </td>

                      {/* Date */}
                      <td className="p-3 text-neutral-300">
                        <input
                          type="text"
                          value={row.date}
                          onChange={(e) =>
                            updateRowField(row.id, "date", e.target.value)
                          }
                          className="bg-transparent border-b border-transparent hover:border-white/20 focus:border-emerald-400 focus:outline-none text-neutral-200 text-xs w-24 font-mono"
                        />
                      </td>

                      {/* Description & Reasoning */}
                      <td className="p-3 max-w-[280px] sm:max-w-[360px]">
                        <div className="flex flex-col">
                          <input
                            type="text"
                            value={row.description}
                            onChange={(e) =>
                              updateRowField(row.id, "description", e.target.value)
                            }
                            className="bg-transparent border-b border-transparent hover:border-white/20 focus:border-emerald-400 focus:outline-none text-white text-xs font-sans truncate"
                          />
                          <span className="text-[10px] text-neutral-500 truncate mt-0.5" title={row.reasoning}>
                            {row.reasoning}
                          </span>
                        </div>
                      </td>

                      {/* Nominal Account Dropdown */}
                      <td className="p-3">
                        <select
                          value={row.accountCode}
                          onChange={(e) =>
                            updateRowField(row.id, "accountCode", e.target.value)
                          }
                          className="px-2 py-1 rounded bg-[#18181b] border border-white/15 text-white text-xs font-mono focus:outline-none focus:border-emerald-400"
                        >
                          {accounts.map((acc) => (
                            <option key={acc.code} value={acc.code}>
                              {acc.code} · {acc.name}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* Tax Type Dropdown */}
                      <td className="p-3">
                        <select
                          value={row.taxType}
                          onChange={(e) =>
                            updateRowField(
                              row.id,
                              "taxType",
                              e.target.value as UKTaxType
                            )
                          }
                          className="px-2 py-1 rounded bg-[#18181b] border border-white/15 text-neutral-300 text-xs font-mono focus:outline-none focus:border-emerald-400"
                        >
                          <option value="NONE">No VAT / Exempt</option>
                          <option value="OUTPUT2">20% Sales (Output)</option>
                          <option value="INPUT2">20% Expense (Input)</option>
                          <option value="EXEMPTOUTPUT">Exempt Rent</option>
                          <option value="EXEMPTEXPENSES">Exempt Expense</option>
                        </select>
                      </td>

                      {/* Amount */}
                      <td
                        className={`p-3 text-right font-semibold ${
                          isCredit ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {isCredit ? "+" : "-"}
                        {formatGBP(Math.abs(row.amount))}
                      </td>

                      {/* Confidence Badge */}
                      <td className="p-3 text-center">
                        <span
                          className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-mono border ${
                            row.confidence >= 0.95
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                              : row.confidence >= 0.8
                              ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/20"
                              : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                          }`}
                        >
                          <Sparkles className="w-2.5 h-2.5" />
                          <span>{Math.round(row.confidence * 100)}%</span>
                        </span>
                      </td>

                      {/* Remove Row */}
                      <td className="p-3 text-center">
                        <button
                          onClick={() =>
                            setRows((prev) => prev.filter((r) => r.id !== row.id))
                          }
                          className="text-neutral-500 hover:text-rose-400 p-1 rounded transition-colors"
                          title="Remove row"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Batch Commit Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-xl bg-white/[0.03] border border-white/10 text-xs">
            <div className="flex items-center space-x-3 text-neutral-400 font-mono">
              <span>
                Selected:{" "}
                <strong className="text-white">{selectedRowIds.size}</strong> of{" "}
                {rows.length} rows
              </span>
              <span>&bull;</span>
              <span>
                Net Cash Flow:{" "}
                <strong
                  className={
                    netCashImpact >= 0 ? "text-emerald-400" : "text-rose-400"
                  }
                >
                  {netCashImpact >= 0 ? "+" : ""}
                  {formatGBP(netCashImpact)}
                </strong>
              </span>
            </div>

            <div className="flex items-center space-x-3 w-full sm:w-auto">
              <button
                onClick={handleCommit}
                disabled={selectedRowIds.size === 0}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] disabled:opacity-40 flex items-center justify-center space-x-2"
              >
                <Check className="w-4 h-4 text-black stroke-[3]" />
                <span>
                  Commit {selectedRowIds.size} Postings to Sovereign Ledger
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
