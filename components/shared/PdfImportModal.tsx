"use client";

import React, { useState, useRef, useEffect } from "react";
import { useAccounting } from "@/lib/store";
import { formatGBP } from "@/lib/accounting/doubleEntryEngine";
import { parseStatementText } from "@/lib/accounting/ingestionAgent";
import { UKTaxType } from "@/lib/types/accounting";
import PdfPreviewViewer from "@/components/shared/PdfPreviewViewer";
import {
  UploadCloud,
  X,
  CheckCircle2,
  FileText,
  Sparkles,
  Trash2,
  Eye,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Layers,
} from "lucide-react";

export type PdfImportMode = "invoice" | "bill";

interface StagedPdfItem {
  id: string;
  docKind: PdfImportMode;
  fileName: string;
  mimeType: string;
  fileSize: number;
  previewDataUrl?: string;
  extractionMethod: string;
  hasSelectableText: boolean;
  extractedTextPreview: string;
  counterpartyName: string;
  counterpartyEmail: string;
  counterpartyAddress: string;
  referenceNumber: string;
  issueDate: string;
  dueDate: string;
  subtotal: number;
  vatAmount: number;
  totalAmount: number;
  taxType: UKTaxType;
  accountCode: string;
  description: string;
  isPaid: boolean;
  showRawText?: boolean;
}

interface PdfImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMode?: PdfImportMode;
  initialFiles?: File[] | null;
}

export default function PdfImportModal({
  isOpen,
  onClose,
  defaultMode = "invoice",
  initialFiles = null,
}: PdfImportModalProps) {
  const { activeEntity, accounts, createInvoice, createBill, commitIngestionBatch, showToast } = useAccounting();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<PdfImportMode>(defaultMode);
  const [stagedItems, setStagedItems] = useState<StagedPdfItem[]>([]);
  const [isExtracting, setIsExtracting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [updateBankCash, setUpdateBankCash] = useState(true);
  const [previewUrl, setPreviewUrl] = useState<{ name: string; url: string; mime: string } | null>(null);

  useEffect(() => {
    setMode(defaultMode);
  }, [defaultMode, isOpen]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [isOpen]);

  // Automatically process files passed directly from a quick-upload trigger
  useEffect(() => {
    if (isOpen && initialFiles && initialFiles.length > 0) {
      processFiles(initialFiles, defaultMode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialFiles]);

  const processFiles = async (files: FileList | File[], targetMode: PdfImportMode = mode) => {
    const list = Array.from(files);
    if (list.length === 0) return;

    setIsExtracting(true);
    const newlyParsed: StagedPdfItem[] = [];

    for (const file of list) {
      try {
        const lowerName = file.name.toLowerCase();
        // Direct CSV / TSV / TXT Bank Statement auto-ingestion (Tide, Starling, Barclays, Monzo, etc.)
        if (lowerName.endsWith(".csv") || lowerName.endsWith(".tsv") || lowerName.endsWith(".txt")) {
          const rawText = await file.text();
          const stmtRows = parseStatementText(rawText, activeEntity.id, file.name);
          if (stmtRows.length > 0) {
            commitIngestionBatch(stmtRows);
            continue;
          }
        }

        const fd = new FormData();
        fd.append("file", file);
        fd.append("entityId", activeEntity.id);
        fd.append("docType", targetMode);
        fd.append("vatRegistered", String(activeEntity.vatRegistered));

        const res = await fetch("/api/documents/parse", {
          method: "POST",
          body: fd,
        });
        const data = await res.json();
        if (!res.ok || !data?.ok) {
          showToast(data?.error || `Failed to extract ${file.name}`, "error");
          continue;
        }

        const p = data.parsed;

        // If the uploaded PDF/document is a multi-row Bank Statement, auto-ingest all rows to the ledger!
        if (p.docCategory === "statement" && Array.isArray(p.statementRows) && p.statementRows.length > 0) {
          commitIngestionBatch(p.statementRows);
          continue;
        }
        const matchedAcct =
          accounts.find((a) => a.code === p.suggestedAccountCode)?.code ||
          (targetMode === "invoice" ? "5000" : "7020");

        newlyParsed.push({
          id: `staged_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          docKind: targetMode,
          fileName: file.name,
          mimeType: p.mimeType || file.type || "application/pdf",
          fileSize: file.size,
          previewDataUrl: data.previewDataUrl,
          extractionMethod: p.extractionMethod,
          hasSelectableText: Boolean(p.hasSelectableText),
          extractedTextPreview: p.extractedTextPreview || "",
          counterpartyName: p.counterpartyName || "",
          counterpartyEmail: p.counterpartyEmail || "",
          counterpartyAddress: p.counterpartyAddress || "",
          referenceNumber: p.referenceNumber || "",
          issueDate: p.issueDate || new Date().toISOString().split("T")[0],
          dueDate: p.dueDate || p.issueDate || new Date().toISOString().split("T")[0],
          subtotal: Number(p.subtotal || 0),
          vatAmount: Number(p.vatAmount || 0),
          totalAmount: Number(p.totalAmount || 0),
          taxType: p.taxType || (targetMode === "invoice" ? (activeEntity.vatRegistered ? "OUTPUT2" : "NONE") : "INPUT2"),
          accountCode: matchedAcct,
          description: p.description || `Imported from ${file.name}`,
          // Default to Already Paid (Settled) when importing existing historic PDFs
          isPaid: true,
        });
      } catch (err) {
        console.error("PDF extract error:", err);
        showToast(`Could not parse ${file.name}.`, "error");
      }
    }

    if (newlyParsed.length > 0) {
      setStagedItems((prev) =>
        [...prev, ...newlyParsed].sort((a, b) => a.issueDate.localeCompare(b.issueDate))
      );
      const textCount = newlyParsed.filter((x) => x.hasSelectableText).length;
      showToast(
        textCount > 0
          ? `Auto-extracted ${newlyParsed.length} ${newlyParsed.length === 1 ? "PDF" : "PDFs"} via PDF.js and ordered chronologically.`
          : `Attached ${newlyParsed.length} scanned ${newlyParsed.length === 1 ? "document" : "documents"} — confirm figures below.`,
        textCount > 0 ? "success" : "info"
      );
    }

    setIsExtracting(false);
  };

  const updateItem = <K extends keyof StagedPdfItem>(
    id: string,
    key: K,
    val: StagedPdfItem[K]
  ) => {
    setStagedItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, [key]: val };
        if (key === "subtotal" || key === "taxType") {
          const net = Number(updated.subtotal) || 0;
          const is20 = updated.taxType === "OUTPUT2" || updated.taxType === "INPUT2";
          updated.vatAmount = is20 ? Number((net * 0.2).toFixed(2)) : 0;
          updated.totalAmount = Number((net + updated.vatAmount).toFixed(2));
        }
        return updated;
      })
    );
  };

  const removeItem = (id: string) => {
    setStagedItems((prev) => prev.filter((x) => x.id !== id));
  };

  const handleFileAll = () => {
    if (stagedItems.length === 0) return;

    const ordered = [...stagedItems].sort((a, b) => a.issueDate.localeCompare(b.issueDate));

    for (const item of ordered) {
      const net = Number(item.subtotal) || 0;
      const vat = Number(item.vatAmount) || 0;
      const gross = Number(item.totalAmount) || Number((net + vat).toFixed(2));

      if (item.docKind === "invoice") {
        createInvoice(
          {
            entityId: activeEntity.id,
            invoiceNumber: item.referenceNumber || `INV-${Date.now().toString().slice(-4)}`,
            customerName: item.counterpartyName || "Imported Client",
            customerEmail: item.counterpartyEmail || "",
            customerAddress: item.counterpartyAddress || "",
            issueDate: item.issueDate,
            dueDate: item.dueDate,
            status: item.isPaid ? "paid" : "issued",
            lineAmountTypes: "Exclusive",
            lines: [
              {
                id: `line_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
                description: item.description || `Imported Invoice (${item.fileName})`,
                quantity: 1,
                unitAmount: net,
                accountCode: "5000",
                taxType: item.taxType,
                netAmount: net,
                taxAmount: vat,
                totalAmount: gross,
              },
            ],
            subtotal: net,
            totalTax: vat,
            totalAmount: gross,
            amountPaid: item.isPaid ? gross : 0,
            balanceDue: item.isPaid ? 0 : gross,
            notes: item.isPaid
              ? `Imported historic paid invoice (${item.fileName}).`
              : `Imported invoice (${item.fileName}).`,
            uploadedPdfName: item.fileName,
            uploadedPdfDataUrl: item.previewDataUrl,
          },
          { updateBankBalance: updateBankCash }
        );
      } else {
        createBill(
          {
            entityId: activeEntity.id,
            billNumber: item.referenceNumber || `BILL-${Date.now().toString().slice(-4)}`,
            supplierName: item.counterpartyName || "Imported Supplier",
            supplierEmail: item.counterpartyEmail || undefined,
            issueDate: item.issueDate,
            dueDate: item.dueDate,
            status: item.isPaid ? "paid" : "approved",
            lines: [
              {
                id: `bline_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
                description: item.description || `Imported Supplier Bill (${item.fileName})`,
                accountCode: item.accountCode || "7020",
                amount: net,
                taxType: item.taxType,
                taxAmount: vat,
              },
            ],
            subtotal: net,
            totalTax: vat,
            totalAmount: gross,
            amountPaid: item.isPaid ? gross : 0,
            balanceDue: item.isPaid ? 0 : gross,
            receiptName: item.fileName,
            receiptDataUrl: item.previewDataUrl,
            receiptMimeType: item.mimeType,
            receiptSize: item.fileSize,
          },
          { updateBankBalance: updateBankCash }
        );
      }
    }

    setStagedItems([]);
    onClose();
  };

  if (!isOpen) return null;

  const totalStagedGross = stagedItems.reduce((s, i) => s + (Number(i.totalAmount) || 0), 0);
  const expenseAccounts = accounts.filter(
    (a) =>
      a.classification === "OperatingExpense" ||
      a.classification === "CostOfSales" ||
      a.classification === "FixedAsset"
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-3xl max-h-[92vh] flex flex-col rounded-2xl bg-[#0b0b0c] border border-white/15 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between p-4 sm:p-6 border-b border-white/10 gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                <span>PDF.js Auto-Extraction</span>
              </span>
              <span className="text-[10px] font-mono text-neutral-400">
                Historic Paid &amp; Current Records
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-cinzel font-bold text-white">
              Import Existing PDF {mode === "invoice" ? "Sales Invoices" : "Supplier Bills & Receipts"}
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              Upload 1 or multiple already-paid or unpaid PDFs for {activeEntity.name}. Details are extracted automatically, ordered by date, and filed straight into your double-entry accounts.
            </p>
          </div>
          <button
            onClick={() => {
              setStagedItems([]);
              onClose();
            }}
            className="p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-white/5 flex-shrink-0"
            aria-label="Close import modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {/* Document Type Toggle (Sales Invoices vs Supplier Bills) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex p-1 rounded-xl bg-white/[0.04] border border-white/10 self-start">
              <button
                type="button"
                onClick={() => setMode("invoice")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  mode === "invoice"
                    ? "bg-emerald-500 text-black font-semibold"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                Sales Invoices (Income)
              </button>
              <button
                type="button"
                onClick={() => setMode("bill")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  mode === "bill"
                    ? "bg-emerald-500 text-black font-semibold"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                Supplier Bills &amp; Receipts (Expenses)
              </button>
            </div>

            <label className="flex items-center gap-2 text-[11px] font-mono text-neutral-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={updateBankCash}
                onChange={(e) => setUpdateBankCash(e.target.checked)}
                className="accent-emerald-400 rounded"
              />
              <span>Also adjust current bank balance for Paid PDFs</span>
            </label>
          </div>

          {/* Dropzone */}
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            multiple
            accept=".pdf,.csv,.tsv,.txt,.png,.jpg,.jpeg,.webp,application/pdf,text/csv,image/*"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                processFiles(e.target.files, mode);
              }
              e.target.value = "";
            }}
          />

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
                processFiles(e.dataTransfer.files, mode);
              }
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-5 sm:p-6 text-center cursor-pointer transition-all ${
              dragActive
                ? "border-emerald-400 bg-emerald-500/10"
                : "border-emerald-500/35 hover:border-emerald-400 bg-emerald-500/[0.03] hover:bg-emerald-500/[0.06]"
            }`}
          >
            <UploadCloud className="w-7 h-7 text-emerald-400 mx-auto mb-2" />
            <div className="text-xs sm:text-sm font-semibold text-white">
              {isExtracting
                ? "Reading PDF structure & extracting client, dates, VAT & totals..."
                : stagedItems.length > 0
                ? "Drop or tap to add more PDFs to this batch"
                : `Drop 1 or multiple ${mode === "invoice" ? "Sales Invoice" : "Supplier Bill"} PDFs here — or tap to browse`}
            </div>
            <p className="text-[11px] text-neutral-400 mt-1">
              Auto-extracts Client/Supplier, Email, Address, Invoice #, Issue Date, Net, 20% VAT &amp; Gross Total · Defaults to Already Paid (Historic)
            </p>
          </div>

          {/* Staged & Auto-Extracted PDFs List */}
          {stagedItems.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono text-neutral-400 pt-1">
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <Layers className="w-3.5 h-3.5" />
                  <span>
                    {stagedItems.length} {stagedItems.length === 1 ? "Document" : "Documents"} Auto-Extracted &amp; Ordered by Date
                  </span>
                </span>
                <span className="text-white font-bold">
                  Batch Gross: {formatGBP(totalStagedGross)}
                </span>
              </div>

              {stagedItems.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-3"
                >
                  {/* Card Top Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/10">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      <span className="text-xs font-semibold text-white truncate max-w-[190px] sm:max-w-[280px]">
                        {item.fileName}
                      </span>
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                          item.hasSelectableText
                            ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                            : "bg-amber-500/15 text-amber-300 border-amber-500/30"
                        }`}
                      >
                        {item.hasSelectableText ? "AUTO-EXTRACTED" : "SCANNED IMAGE"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Already Paid vs Unpaid Toggle */}
                      <button
                        type="button"
                        onClick={() => updateItem(item.id, "isPaid", !item.isPaid)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold border transition-colors ${
                          item.isPaid
                            ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                            : "bg-amber-500/20 text-amber-300 border-amber-500/40"
                        }`}
                      >
                        {item.isPaid ? "✓ ALREADY PAID" : "UNPAID / DUE"}
                      </button>

                      {item.previewDataUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewUrl({
                              name: item.fileName,
                              url: item.previewDataUrl!,
                              mime: item.mimeType,
                            })
                          }
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white border border-white/10"
                          title="Preview Original PDF"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-neutral-400 hover:text-rose-400 border border-white/10"
                        title="Remove from batch"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {!item.hasSelectableText && (
                    <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-200 text-[11px] flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                      <span>
                        This PDF is a flattened/scanned image with no embedded text layer. Tap the eye icon to view it while confirming the amount below.
                      </span>
                    </div>
                  )}

                  {/* Auto-Populated Editable Fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                        {item.docKind === "invoice" ? "Client Name" : "Supplier Name"}
                      </label>
                      <input
                        type="text"
                        value={item.counterpartyName}
                        onChange={(e) => updateItem(item.id, "counterpartyName", e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-400/60"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                        {item.docKind === "invoice" ? "Invoice #" : "Bill / Ref #"}
                      </label>
                      <input
                        type="text"
                        value={item.referenceNumber}
                        onChange={(e) => updateItem(item.id, "referenceNumber", e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-emerald-400/60"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                        Issue Date
                      </label>
                      <input
                        type="date"
                        value={item.issueDate}
                        onChange={(e) => updateItem(item.id, "issueDate", e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-emerald-400/60"
                      />
                    </div>
                  </div>

                  {item.docKind === "invoice" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                          Client Email (Auto-Extracted)
                        </label>
                        <input
                          type="email"
                          value={item.counterpartyEmail}
                          onChange={(e) => updateItem(item.id, "counterpartyEmail", e.target.value)}
                          placeholder="Optional"
                          className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/10 text-xs text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                          Billing Address (Auto-Extracted)
                        </label>
                        <input
                          type="text"
                          value={item.counterpartyAddress}
                          onChange={(e) => updateItem(item.id, "counterpartyAddress", e.target.value)}
                          placeholder="Optional"
                          className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/10 text-xs text-white focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 items-end">
                    <div>
                      <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                        Net Amount (£)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={item.subtotal || ""}
                        onChange={(e) => updateItem(item.id, "subtotal", Number(e.target.value))}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-emerald-400/60"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                        VAT Treatment
                      </label>
                      <select
                        value={item.taxType}
                        onChange={(e) => updateItem(item.id, "taxType", e.target.value as UKTaxType)}
                        className="w-full px-2 py-1.5 rounded-lg bg-black/80 border border-white/10 text-xs text-white focus:outline-none"
                      >
                        {item.docKind === "invoice" ? (
                          <>
                            <option value="OUTPUT2">20% VAT</option>
                            <option value="NONE">0% / No VAT</option>
                            <option value="EXEMPTOUTPUT">Exempt</option>
                          </>
                        ) : (
                          <>
                            <option value="INPUT2">20% VAT</option>
                            <option value="NONE">0% / No VAT</option>
                            <option value="EXEMPTEXPENSES">Exempt</option>
                          </>
                        )}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                        VAT (£)
                      </label>
                      <div className="px-2.5 py-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-xs font-mono text-neutral-300">
                        {formatGBP(item.vatAmount)}
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono uppercase text-emerald-400 mb-1">
                        Gross Total (£)
                      </label>
                      <div className="px-2.5 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs font-mono font-bold text-emerald-300">
                        {formatGBP(item.totalAmount)}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                        Description
                      </label>
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => updateItem(item.id, "description", e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/10 text-xs text-white focus:outline-none"
                      />
                    </div>
                    {item.docKind === "bill" && (
                      <div>
                        <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                          UK Nominal Code
                        </label>
                        <select
                          value={item.accountCode}
                          onChange={(e) => updateItem(item.id, "accountCode", e.target.value)}
                          className="w-full px-2 py-1.5 rounded-lg bg-black/80 border border-white/10 text-xs text-white focus:outline-none"
                        >
                          {expenseAccounts.map((a) => (
                            <option key={a.code} value={a.code}>
                              {a.code} - {a.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  {/* Collapsible Extracted PDF Text Inspector */}
                  {item.extractedTextPreview && (
                    <div>
                      <button
                        type="button"
                        onClick={() => updateItem(item.id, "showRawText", !item.showRawText)}
                        className="text-[11px] font-mono text-neutral-400 hover:text-emerald-400 flex items-center gap-1"
                      >
                        {item.showRawText ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        <span>{item.showRawText ? "Hide" : "Inspect"} Extracted PDF Text</span>
                      </button>
                      {item.showRawText && (
                        <pre className="mt-2 p-2.5 rounded-lg bg-black border border-white/10 text-[10px] font-mono text-neutral-400 whitespace-pre-wrap max-h-36 overflow-y-auto">
                          {item.extractedTextPreview}
                        </pre>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-white/10 bg-black/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-[11px] font-mono text-neutral-400">
            {stagedItems.length > 0
              ? `Ready to file ${stagedItems.length} ${stagedItems.length === 1 ? "document" : "documents"} (${stagedItems.filter((i) => i.isPaid).length} Paid) into balanced Double-Entry & Accountant Pack.`
              : "Upload PDFs above to auto-extract and file directly to your ledger."}
          </div>
          <div className="flex items-center gap-2 justify-end">
            <button
              type="button"
              onClick={() => {
                setStagedItems([]);
                onClose();
              }}
              className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 text-xs font-medium min-h-[42px]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={stagedItems.length === 0 || isExtracting}
              onClick={handleFileAll}
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold shadow-sm disabled:opacity-40 flex items-center gap-1.5 min-h-[42px]"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                Import &amp; File {stagedItems.length > 0 ? `(${stagedItems.length})` : ""} to Ledger
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Inline PDF Preview Overlay */}
      {previewUrl && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90">
          <div className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl bg-[#0c0c0c] border border-white/15 p-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <span className="text-xs font-mono text-white truncate">{previewUrl.name}</span>
              <button
                type="button"
                onClick={() => setPreviewUrl(null)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-3 flex-1 overflow-auto rounded-xl bg-black min-h-[280px] flex items-center justify-center">
              <PdfPreviewViewer
                dataUrl={previewUrl.url}
                fileName={previewUrl.name}
                mimeType={previewUrl.mime}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
