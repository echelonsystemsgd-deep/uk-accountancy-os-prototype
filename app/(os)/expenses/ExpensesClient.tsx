"use client";

import React, { useState, useEffect, useRef } from "react";
import { useAccounting } from "@/lib/store";
import { formatGBP } from "@/lib/accounting/doubleEntryEngine";
import { SupplierBill, UKTaxType } from "@/lib/types/accounting";
import PdfImportModal from "@/components/shared/PdfImportModal";
import PdfPreviewViewer from "@/components/shared/PdfPreviewViewer";
import {
  CreditCard,
  Plus,
  CheckCircle2,
  Clock,
  Search,
  X,
  Building,
  UploadCloud,
  FileText,
  Eye,
  Sparkles,
  Download,
  Trash2,
  Copy,
} from "lucide-react";

export default function ExpensesPage() {
  const { activeEntity, bills, createBill, updateBill, markBillPaid, deleteBill, accounts, properties, showToast } =
    useAccounting();

  const [activeTab, setActiveTab] = useState<"all" | "approved" | "paid">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPdfImportOpen, setIsPdfImportOpen] = useState(false);
  const [importInitialFiles, setImportInitialFiles] = useState<File[] | null>(null);
  const [previewBill, setPreviewBill] = useState<SupplierBill | null>(null);
  const [detailBill, setDetailBill] = useState<SupplierBill | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const quickUploadRef = useRef<HTMLInputElement>(null);
  const [isParsingPdf, setIsParsingPdf] = useState(false);
  const [uploadedReceiptName, setUploadedReceiptName] = useState("");
  const [uploadedReceiptDataUrl, setUploadedReceiptDataUrl] = useState<string | undefined>(undefined);
  const [uploadedReceiptMime, setUploadedReceiptMime] = useState<string | undefined>(undefined);
  const [uploadedReceiptSize, setUploadedReceiptSize] = useState<number | undefined>(undefined);
  const [extractionNote, setExtractionNote] = useState("");

  useEffect(() => {
    if (isModalOpen || previewBill) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [isModalOpen, previewBill]);

  // New Bill Form State
  const [supplierName, setSupplierName] = useState("");
  const [billNumber, setBillNumber] = useState("");
  const [amount, setAmount] = useState(0);
  const [accountCode, setAccountCode] = useState(
    activeEntity.entityType === "spv_property" ? "7020" : "7020"
  );
  const [taxType, setTaxType] = useState<UKTaxType>("INPUT2");
  const [propertyId, setPropertyId] = useState("");
  const [description, setDescription] = useState("");

  const handleReceiptFileUpload = async (file: File) => {
    setIsParsingPdf(true);
    setExtractionNote("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("entityId", activeEntity.id);
      formData.append("docType", "bill");
      formData.append("vatRegistered", String(activeEntity.vatRegistered));

      const res = await fetch("/api/documents/parse", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        showToast(data?.error || "Failed to upload receipt/PDF.", "error");
        return;
      }

      const parsed = data.parsed;
      setUploadedReceiptName(file.name);
      setUploadedReceiptDataUrl(data.previewDataUrl);
      setUploadedReceiptMime(file.type || (file.name.toLowerCase().endsWith(".pdf") ? "application/pdf" : "image/jpeg"));
      setUploadedReceiptSize(file.size);

      if (parsed?.counterpartyName) setSupplierName(parsed.counterpartyName);
      if (parsed?.referenceNumber) setBillNumber(parsed.referenceNumber);
      if (parsed?.subtotal && parsed.subtotal > 0) setAmount(parsed.subtotal);
      else if (parsed?.totalAmount && parsed.totalAmount > 0) setAmount(parsed.totalAmount);
      if (parsed?.taxType) setTaxType(parsed.taxType);
      if (parsed?.description) setDescription(parsed.description);
      if (parsed?.suggestedAccountCode) {
        const exists = accounts.some((a) => a.code === parsed.suggestedAccountCode);
        if (exists) setAccountCode(parsed.suggestedAccountCode);
      }

      setExtractionNote(
        parsed?.hasSelectableText
          ? `Extracted fields from ${file.name}. Verify figures below before posting.`
          : `Attached ${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB). Enter or confirm net amount below.`
      );
      showToast(`Uploaded ${file.name} and auto-populated bill details.`, "success");
    } catch (err) {
      console.error("Receipt upload failed:", err);
      showToast("Error uploading file. Please try again.", "error");
    } finally {
      setIsParsingPdf(false);
    }
  };

  const isSpv = activeEntity.entityType === "spv_property";
  const entityBills = bills.filter((b) => b.entityId === activeEntity.id);

  const filteredBills = entityBills.filter((bill) => {
    if (activeTab === "approved" && bill.status !== "approved") return false;
    if (activeTab === "paid" && bill.status !== "paid") return false;
    if (
      searchQuery &&
      !bill.supplierName.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !bill.billNumber.toLowerCase().includes(searchQuery.toLowerCase())
    )
      return false;
    return true;
  });

  const totalPayable = entityBills
    .filter((b) => b.status === "approved")
    .reduce((sum, b) => sum + b.balanceDue, 0);

  const totalExpenses = entityBills.reduce((sum, b) => sum + b.totalAmount, 0);
  const totalSettledExpenses = entityBills
    .filter((b) => b.status === "paid")
    .reduce((sum, b) => sum + b.totalAmount, 0);

  const handleCreateBill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierName || amount <= 0) return;

    const net = Number(amount);
    const tax = taxType === "INPUT2" ? net * 0.2 : 0;
    const totalAmount = net + tax;

    createBill({
      entityId: activeEntity.id,
      billNumber: billNumber || `BILL-${Date.now().toString().slice(-4)}`,
      supplierName,
      issueDate: new Date().toISOString().split("T")[0],
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0],
      status: "approved",
      lines: [
        {
          id: `bline_${Date.now()}`,
          description: description || "Supplier services / materials",
          accountCode,
          amount: net,
          taxType,
          taxAmount: tax,
          propertyId: isSpv ? propertyId : undefined,
        },
      ],
      subtotal: net,
      totalTax: tax,
      totalAmount,
      amountPaid: 0,
      balanceDue: totalAmount,
      receiptName: uploadedReceiptName || undefined,
      receiptDataUrl: uploadedReceiptDataUrl,
      receiptMimeType: uploadedReceiptMime,
      receiptSize: uploadedReceiptSize,
    });

    setIsModalOpen(false);
    setSupplierName("");
    setBillNumber("");
    setAmount(0);
    setDescription("");
    setUploadedReceiptName("");
    setUploadedReceiptDataUrl(undefined);
    setUploadedReceiptMime(undefined);
    setUploadedReceiptSize(undefined);
    setExtractionNote("");
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Hidden Quick Multi-PDF Bill Import Input */}
      <input
        type="file"
        ref={quickUploadRef}
        className="hidden"
        multiple
        accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/*"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            setImportInitialFiles(Array.from(e.target.files));
            setIsPdfImportOpen(true);
          }
          e.target.value = "";
        }}
      />

      {/* Top Banner */}
      <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-4 sm:p-6 rounded-2xl bg-[#0c0c0c] border border-white/10 hud-panel">
        <span className="hud-bracket hud-bracket-tl" />
        <span className="hud-bracket hud-bracket-tr" />
        <span className="hud-bracket hud-bracket-bl" />
        <span className="hud-bracket hud-bracket-br" />
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              Purchase Ledger &amp; Accounts Payable
            </span>
            <span className="text-xs text-neutral-400 font-mono">
              {activeEntity.vatRegistered ? "VAT Box 4 & 7" : "SA103F Allowable Expenses"}
            </span>
          </div>
          <h1 className="text-xl sm:text-3xl font-cinzel font-bold tracking-tight text-white mt-2">
            Supplier Bills &amp; Expenses
          </h1>
          <p className="text-xs text-neutral-400 mt-1 font-sans">
            {activeEntity.vatRegistered
              ? `Upload PDF supplier invoices/receipts, track contractor costs & claim VAT for ${activeEntity.name}`
              : `Upload PDF supplier receipts & track HMRC allowable business expenses for ${activeEntity.name}`}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-5 pt-3 lg:pt-0 border-t border-white/10 lg:border-t-0 w-full lg:w-auto">
          <div className="grid grid-cols-2 sm:flex sm:items-center gap-4 sm:gap-5">
            <div className="flex flex-col sm:items-end">
              <span className="text-[10px] text-neutral-400 font-mono uppercase tracking-wider">Total Expenses</span>
              <div className="text-xl sm:text-2xl font-bold text-emerald-400 font-mono">
                {formatGBP(totalExpenses)}
              </div>
              <span className="text-[10px] text-neutral-500 font-mono">
                Paid: {formatGBP(totalSettledExpenses)}
              </span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[10px] text-neutral-400 font-mono uppercase tracking-wider">Outstanding AP</span>
              <div className="text-xl sm:text-2xl font-bold text-white font-mono">
                {formatGBP(totalPayable)}
              </div>
              <span className="text-[10px] text-neutral-500 font-mono">
                {entityBills.length} {entityBills.length === 1 ? "Bill" : "Bills"}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => {
                setImportInitialFiles(null);
                setIsPdfImportOpen(true);
              }}
              className="flex items-center justify-center space-x-1.5 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/15 font-medium text-xs transition-colors shadow-sm whitespace-nowrap min-h-[44px]"
            >
              <UploadCloud className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>Import Bill PDFs</span>
            </button>
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center justify-center space-x-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs transition-colors shadow-sm whitespace-nowrap min-h-[44px]"
            >
              <Plus className="w-4 h-4 flex-shrink-0" />
              <span>Record Bill</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-1 p-1 bg-[#0c0c0c] rounded-xl border border-white/10 self-start">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeTab === "all"
                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            All Bills
          </button>
          <button
            onClick={() => setActiveTab("approved")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeTab === "approved"
                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            Awaiting Payment
          </button>
          <button
            onClick={() => setActiveTab("paid")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeTab === "paid"
                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            Settled (Paid)
          </button>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search supplier or bill #..."
            className="pl-9 pr-4 py-1.5 rounded-xl bg-[#0c0c0c] border border-white/10 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500/50 w-full sm:w-64"
          />
        </div>
      </div>

      {/* Mobile Bills Cards (< md) */}
      <div className="md:hidden space-y-3">
        {filteredBills.length === 0 ? (
          <div className="p-8 text-center text-neutral-400 text-xs rounded-2xl border border-white/10 bg-[#0c0c0c] space-y-2">
            <div className="font-cinzel text-sm text-neutral-300 font-bold">No supplier bills recorded yet</div>
            <p className="text-xs text-neutral-500">Record operating expenses, contractor costs, or property maintenance to claim VAT and reduce CT600 liability.</p>
            <button onClick={() => setIsModalOpen(true)} className="px-3.5 py-2 rounded-xl bg-white text-black font-semibold text-xs hover:bg-neutral-200 transition-all shadow-sm mt-2 inline-flex items-center space-x-1 min-h-[44px]">
              <Plus className="w-3.5 h-3.5" />
              <span>Record First Bill</span>
            </button>
          </div>
        ) : (
          filteredBills.map((bill) => (
            <div
              key={bill.id}
              className="p-4 rounded-xl bg-[#0c0c0c] border border-white/10 space-y-3 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-emerald-400 text-sm">
                  {bill.billNumber}
                </span>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded font-medium ${
                    bill.status === "paid"
                      ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                      : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                  }`}
                >
                  {bill.status.toUpperCase()}
                </span>
              </div>

              <div>
                <div className="font-semibold text-sm text-white">{bill.supplierName}</div>
                <div className="text-xs text-neutral-400 mt-0.5">
                  {bill.lines[0]?.description || "General Operating Expense"}
                </div>
              </div>

              <div className="text-xs font-mono text-neutral-400 pt-1">
                <span>Due Date: {bill.dueDate}</span>
              </div>

              <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between font-mono">
                <div>
                  <span className="text-[10px] text-neutral-400 block uppercase">Net + VAT Reclaim</span>
                  <span className="text-xs text-neutral-300">
                    {formatGBP(bill.subtotal)} + {formatGBP(bill.totalTax)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-neutral-400 block uppercase">Total Payable</span>
                  <span className="text-base font-bold text-white">
                    {formatGBP(bill.totalAmount)}
                  </span>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-2">
                {bill.receiptName && (
                  <button
                    onClick={() => setPreviewBill(bill)}
                    className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/10 text-xs font-mono transition-colors min-h-[44px] flex items-center justify-center space-x-1.5"
                  >
                    <Eye className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="truncate max-w-[110px]">View PDF</span>
                  </button>
                )}
                {bill.status !== "paid" && (
                  <button
                    onClick={() => markBillPaid(bill.id)}
                    className="flex-1 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-medium transition-colors min-h-[44px] flex items-center justify-center shadow-sm"
                  >
                    Settle &amp; Clear Bill
                  </button>
                )}
                <button
                  onClick={() => deleteBill(bill.id)}
                  title="Delete Bill & Reverse Ledger"
                  aria-label={`Delete bill ${bill.billNumber}`}
                  className="p-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 transition-colors flex items-center justify-center min-h-[44px] min-w-[44px] flex-shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Bills Table (>= md) */}
      <div className="hidden md:block overflow-x-auto rounded-2xl border border-white/10 bg-[#0c0c0c]">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#16231d] border-b border-white/10 text-neutral-400 font-mono text-[10px] uppercase">
            <tr>
              <th className="p-3.5">Bill #</th>
              <th className="p-3.5">Supplier</th>
              <th className="p-3.5">Expense Category</th>
              <th className="p-3.5">Due Date</th>
              <th className="p-3.5 text-right">Net Subtotal</th>
              <th className="p-3.5 text-right">VAT Reclaim</th>
              <th className="p-3.5 text-right">Total Payable</th>
              <th className="p-3.5 text-center">Status</th>
              <th className="p-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filteredBills.length === 0 ? (
              <tr>
                <td colSpan={9} className="p-12 text-center space-y-2">
                  <div className="font-cinzel text-sm text-neutral-300 font-bold">No supplier bills recorded yet</div>
                  <p className="text-xs text-neutral-500 max-w-sm mx-auto">Record operating expenses, contractor costs, or property maintenance to claim VAT and reduce CT600 liability.</p>
                  <button onClick={() => setIsModalOpen(true)} className="px-3.5 py-1.5 rounded-xl bg-white text-black font-semibold text-xs hover:bg-neutral-200 transition-all shadow-sm mt-2 inline-flex items-center space-x-1">
                    <Plus className="w-3.5 h-3.5" />
                    <span>Record First Bill</span>
                  </button>
                </td>
              </tr>
            ) : (
              filteredBills.map((bill) => (
                <tr
                  key={bill.id}
                  onClick={() => setDetailBill(bill)}
                  className="hover:bg-white/[0.04] cursor-pointer transition-colors"
                >
                  <td className="p-3.5 font-mono font-medium text-emerald-400 whitespace-nowrap">
                    {bill.billNumber}
                  </td>
                  <td className="p-3.5 font-semibold text-white">{bill.supplierName}</td>
                  <td className="p-3.5 text-neutral-300">
                    {bill.lines[0]?.description || "General Expense"}
                  </td>
                  <td className="p-3.5 text-neutral-400 font-mono whitespace-nowrap">
                    {bill.dueDate}
                  </td>
                  <td className="p-3.5 text-right font-mono text-neutral-300">
                    {formatGBP(bill.subtotal)}
                  </td>
                  <td className="p-3.5 text-right font-mono text-neutral-300">
                    {formatGBP(bill.totalTax)}
                  </td>
                  <td className="p-3.5 text-right font-mono font-bold text-white">
                    {formatGBP(bill.totalAmount)}
                  </td>
                  <td className="p-3.5 text-center whitespace-nowrap">
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                        bill.status === "paid"
                          ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                          : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                      }`}
                    >
                      {bill.status.toUpperCase()}
                    </span>
                  </td>
                  <td
                    className="p-3.5 text-right whitespace-nowrap space-x-1.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {bill.receiptName && (
                      <button
                        onClick={() => setPreviewBill(bill)}
                        title={`View attached receipt: ${bill.receiptName}`}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-emerald-400 border border-white/10 transition-colors inline-flex items-center min-h-[36px] min-w-[36px] justify-center"
                      >
                        <FileText className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {bill.status !== "paid" ? (
                      <button
                        onClick={() => markBillPaid(bill.id)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-medium transition-colors min-h-[36px]"
                      >
                        Settle &amp; Clear
                      </button>
                    ) : (
                      <span className="text-neutral-500 text-xs font-mono mr-1">Cleared</span>
                    )}
                    <button
                      onClick={() => deleteBill(bill.id)}
                      title="Delete Bill & Reverse Ledger"
                      aria-label={`Delete bill ${bill.billNumber}`}
                      className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 transition-colors inline-flex items-center min-h-[36px] min-w-[36px] justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Record Bill Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0c0c0c] border border-white/15 p-5 sm:p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div>
                <h3 className="text-base font-bold text-white">Record Supplier Bill</h3>
                <p className="text-xs text-neutral-400">
                  Accounts Payable posting for {activeEntity.name}
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-white/5 min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateBill} className="space-y-4 mt-4">
              {/* Interactive PDF / Receipt Upload Dropzone */}
              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleReceiptFileUpload(file);
                    e.target.value = "";
                  }}
                />
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleReceiptFileUpload(file);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className="border border-dashed border-emerald-500/40 hover:border-emerald-400 bg-emerald-500/[0.04] hover:bg-emerald-500/[0.08] rounded-xl p-4 text-center cursor-pointer transition-all"
                >
                  <div className="flex flex-col items-center space-y-1.5">
                    <UploadCloud className="w-6 h-6 text-emerald-400" />
                    <span className="text-xs font-semibold text-white">
                      {isParsingPdf
                        ? "Extracting invoice fields from PDF..."
                        : uploadedReceiptName
                        ? `Attached: ${uploadedReceiptName}`
                        : "Upload Supplier Invoice / Receipt (PDF, PNG, JPG)"}
                    </span>
                    <span className="text-[11px] text-neutral-400">
                      {extractionNote || "Drop file here or tap to browse — auto-extracts supplier, ref & amount"}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-neutral-400 mb-1">
                  Supplier Name *
                </label>
                <input
                  type="text"
                  required
                  value={supplierName}
                  onChange={(e) => setSupplierName(e.target.value)}
                  placeholder="e.g. AWS, British Gas, Plumber..."
                  className="w-full px-3 py-2 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 items-end">
                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">
                    Invoice/Bill Reference
                  </label>
                  <input
                    type="text"
                    value={billNumber}
                    onChange={(e) => setBillNumber(e.target.value)}
                    placeholder="INV-99281"
                    className="w-full px-3 py-2 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">
                    Net Amount (£) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={amount || ""}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    placeholder="0.00"
                    className="w-full px-3 py-2 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-neutral-400 mb-1">
                  Nominal Expense Category
                </label>
                <select
                  value={accountCode}
                  onChange={(e) => setAccountCode(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white focus:outline-none"
                >
                  {accounts
                    .filter(
                      (a) =>
                        a.classification === "OperatingExpense" ||
                        a.classification === "CostOfSales" ||
                        a.classification === "FixedAsset"
                    )
                    .map((a) => (
                      <option key={a.code} value={a.code} className="bg-[#0c0c0c]">
                        {a.code} - {a.name}
                      </option>
                    ))}
                </select>
              </div>

              {isSpv && (
                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">
                    Assign to SPV Property (Optional)
                  </label>
                  <select
                    value={propertyId}
                    onChange={(e) => setPropertyId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white focus:outline-none"
                  >
                    <option value="">General Corporate Expense</option>
                    {properties.map((p) => (
                      <option key={p.id} value={p.id} className="bg-[#0c0c0c]">
                        {p.addressLine1} ({p.city})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-mono text-neutral-400 mb-1">
                  VAT Treatment (UK MTD)
                </label>
                <select
                  value={taxType}
                  onChange={(e) => setTaxType(e.target.value as UKTaxType)}
                  className="w-full px-3 py-2 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white focus:outline-none"
                >
                  <option value="INPUT2" className="bg-[#0c0c0c]">20% Standard Rate Input VAT (Reclaimable)</option>
                  <option value="ZERORATEDINPUT" className="bg-[#0c0c0c]">0% Zero Rated Input</option>
                  <option value="EXEMPTEXPENSES" className="bg-[#0c0c0c]">VAT Exempt (Insurance / Bank Fees)</option>
                  <option value="NONE" className="bg-[#0c0c0c]">No VAT / Out of Scope</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-neutral-400 mb-1">
                  Description / Item Breakdown
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Details of expense..."
                  className="w-full px-3 py-2 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold shadow-sm"
                >
                  Post to Accounts Payable
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dedicated Multi-PDF Bill Import Modal (Paid / Historic & Unpaid Bills) */}
      <PdfImportModal
        isOpen={isPdfImportOpen}
        onClose={() => {
          setIsPdfImportOpen(false);
          setImportInitialFiles(null);
        }}
        defaultMode="bill"
        initialFiles={importInitialFiles}
      />

      {/* Attached PDF / Receipt Preview Modal */}
      {previewBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="relative w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl bg-[#0c0c0c] border border-white/15 p-4 sm:p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 gap-2">
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-bold text-white truncate">
                  {previewBill.receiptName || "Attached Receipt"}
                </h3>
                <p className="text-xs text-neutral-400 font-mono truncate">
                  {previewBill.billNumber} &bull; {previewBill.supplierName} &bull; {formatGBP(previewBill.totalAmount)}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {previewBill.receiptDataUrl && (
                  <a
                    href={previewBill.receiptDataUrl}
                    download={previewBill.receiptName || `${previewBill.billNumber}.pdf`}
                    className="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </a>
                )}
                <button
                  onClick={() => setPreviewBill(null)}
                  className="p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-white/5"
                  aria-label="Close preview"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="mt-4 flex-1 overflow-auto rounded-xl bg-black border border-white/10 min-h-[280px] flex items-center justify-center">
              <PdfPreviewViewer
                dataUrl={previewBill.receiptDataUrl}
                fileName={previewBill.receiptName || `${previewBill.billNumber}.pdf`}
                mimeType={previewBill.receiptMimeType}
                subtitle={`${previewBill.billNumber} • ${previewBill.supplierName} • ${formatGBP(previewBill.totalAmount)}`}
                emptyMessage="File metadata verified and archived on this bill record (files larger than 2.5 MB store metadata only in browser local storage)."
              />
            </div>
          </div>
        </div>
      )}

      {/* Clickable Supplier Bill Interactive Edit & Detail Modal */}
      {detailBill && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => setDetailBill(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90dvh] flex flex-col rounded-2xl bg-[#0c0c0c] border border-white/15 shadow-2xl overflow-hidden"
          >
            <div className="p-4 sm:p-5 border-b border-white/10 flex items-start justify-between gap-2 flex-shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-emerald-400">
                    {detailBill.billNumber}
                  </span>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                      detailBill.status === "paid"
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                        : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                    }`}
                  >
                    {detailBill.status.toUpperCase()}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white mt-1">Edit Supplier Bill</h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailBill(null)}
                className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-white/5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                    Supplier Name
                  </label>
                  <input
                    type="text"
                    value={detailBill.supplierName}
                    onChange={(e) =>
                      setDetailBill({ ...detailBill, supplierName: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                    Bill Reference #
                  </label>
                  <input
                    type="text"
                    value={detailBill.billNumber}
                    onChange={(e) =>
                      setDetailBill({ ...detailBill, billNumber: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-xs font-mono text-white focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={detailBill.dueDate}
                    onChange={(e) => setDetailBill({ ...detailBill, dueDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                    Status
                  </label>
                  <select
                    value={detailBill.status}
                    onChange={(e) =>
                      setDetailBill({
                        ...detailBill,
                        status: e.target.value as SupplierBill["status"],
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none"
                  >
                    <option value="approved">Approved (Unpaid)</option>
                    <option value="paid">Paid (Cleared)</option>
                    <option value="overdue">Overdue</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                    Net (£)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={detailBill.subtotal}
                    onChange={(e) => {
                      const sub = Number(e.target.value) || 0;
                      setDetailBill({
                        ...detailBill,
                        subtotal: sub,
                        totalAmount: Number((sub + detailBill.totalTax).toFixed(2)),
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-xs font-mono text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                    VAT (£)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={detailBill.totalTax}
                    onChange={(e) => {
                      const vat = Number(e.target.value) || 0;
                      setDetailBill({
                        ...detailBill,
                        totalTax: vat,
                        totalAmount: Number((detailBill.subtotal + vat).toFixed(2)),
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-xs font-mono text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-emerald-300 mb-1">
                    Total (£)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={detailBill.totalAmount}
                    onChange={(e) =>
                      setDetailBill({ ...detailBill, totalAmount: Number(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-mono font-bold text-emerald-300 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 sm:p-5 border-t border-white/10 flex items-center justify-between gap-2 flex-wrap flex-shrink-0">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(
                      `${detailBill.billNumber} — ${detailBill.supplierName} — ${formatGBP(detailBill.totalAmount)}`
                    );
                    showToast(`Copied supplier bill ${detailBill.billNumber} reference.`, "info");
                  }}
                  className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-neutral-200 inline-flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Ref</span>
                </button>
                {detailBill.receiptName && (
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewBill(detailBill);
                      setDetailBill(null);
                    }}
                    className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-white inline-flex items-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Receipt</span>
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    updateBill(detailBill.id, {
                      supplierName: detailBill.supplierName,
                      billNumber: detailBill.billNumber,
                      dueDate: detailBill.dueDate,
                      status: detailBill.status,
                      subtotal: detailBill.subtotal,
                      totalTax: detailBill.totalTax,
                      totalAmount: detailBill.totalAmount,
                    });
                    setDetailBill(null);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteBill(detailBill.id);
                    setDetailBill(null);
                  }}
                  className="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30"
                  title="Delete bill"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
