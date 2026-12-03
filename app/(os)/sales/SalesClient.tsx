"use client";

import React, { useState, useEffect, useRef } from "react";
import { useAccounting } from "@/lib/store";
import { formatGBP } from "@/lib/accounting/doubleEntryEngine";
import { generateInvoicePDF } from "@/lib/accounting/pdfEngine";
import { SalesInvoice, UKTaxType } from "@/lib/types/accounting";
import PdfImportModal from "@/components/shared/PdfImportModal";
import PdfPreviewViewer from "@/components/shared/PdfPreviewViewer";
import GeneratedPdfPreviewModal, { PreviewPdfPayload } from "@/components/shared/GeneratedPdfPreviewModal";
import {
  Receipt,
  Plus,
  Download,
  CheckCircle2,
  Clock,
  Search,
  X,
  Building2,
  Trash2,
  UploadCloud,
  FileText,
  Eye,
  Copy,
} from "lucide-react";

export default function SalesPage() {
  const { activeEntity, invoices, createInvoice, updateInvoice, markInvoicePaid, deleteInvoice, showToast } = useAccounting();

  const [activeTab, setActiveTab] = useState<"all" | "issued" | "paid">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPdfImportOpen, setIsPdfImportOpen] = useState(false);
  const [generatedPdfPreview, setGeneratedPdfPreview] = useState<PreviewPdfPayload | null>(null);

  const openInvoicePdfPreview = (inv: SalesInvoice) => {
    const res = generateInvoicePDF(inv, activeEntity, { previewOnly: true });
    setGeneratedPdfPreview({
      blobUrl: res.blobUrl,
      fileName: res.fileName,
      subtitle: `${inv.invoiceNumber} • ${inv.customerName} • Preview before saving`,
    });
  };
  const [importInitialFiles, setImportInitialFiles] = useState<File[] | null>(null);
  const [previewInvoice, setPreviewInvoice] = useState<SalesInvoice | null>(null);
  const [detailInvoice, setDetailInvoice] = useState<SalesInvoice | null>(null);

  const pdfInputRef = useRef<HTMLInputElement>(null);
  const quickPdfRef = useRef<HTMLInputElement>(null);
  const [isParsingPdf, setIsParsingPdf] = useState(false);
  const [customInvoiceNumber, setCustomInvoiceNumber] = useState("");
  const [uploadedPdfName, setUploadedPdfName] = useState("");
  const [uploadedPdfDataUrl, setUploadedPdfDataUrl] = useState<string | undefined>(undefined);
  const [extractionNote, setExtractionNote] = useState("");

  useEffect(() => {
    if (isModalOpen || previewInvoice) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [isModalOpen, previewInvoice]);

  // Form State for New Invoice
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split("T")[0]);
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [lines, setLines] = useState<
    { description: string; quantity: number; unitAmount: number; taxType: UKTaxType }[]
  >([
    {
      description: "Monthly Enterprise Automation Architecture Retainer",
      quantity: 1,
      unitAmount: 3500,
      taxType: activeEntity.vatRegistered ? "OUTPUT2" : "NONE",
    },
  ]);

  const entityInvoices = invoices.filter((i) => i.entityId === activeEntity.id);
  const filteredInvoices = entityInvoices.filter((inv) => {
    if (activeTab === "issued" && inv.status !== "issued") return false;
    if (activeTab === "paid" && inv.status !== "paid") return false;
    if (
      searchQuery &&
      !inv.customerName.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase())
    )
      return false;
    return true;
  });

  const totalOutstanding = entityInvoices
    .filter((i) => i.status === "issued")
    .reduce((sum, i) => sum + i.balanceDue, 0);

  const totalInvoiced = entityInvoices
    .filter((i) => i.status !== "voided")
    .reduce((sum, i) => sum + i.totalAmount, 0);

  const totalCollected = entityInvoices
    .filter((i) => i.status === "paid")
    .reduce((sum, i) => sum + i.totalAmount, 0);

  const addLine = () => {
    setLines((prev) => [
      ...prev,
      {
        description: "",
        quantity: 1,
        unitAmount: 0,
        taxType: activeEntity.vatRegistered ? "OUTPUT2" : "NONE",
      },
    ]);
  };

  const removeLine = (idx: number) => {
    if (lines.length > 1) {
      setLines((prev) => prev.filter((_, i) => i !== idx));
    }
  };

  const handleInvoicePdfUpload = async (file: File) => {
    setIsParsingPdf(true);
    setExtractionNote("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("entityId", activeEntity.id);
      formData.append("docType", "invoice");
      formData.append("vatRegistered", String(activeEntity.vatRegistered));

      const res = await fetch("/api/documents/parse", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        showToast(data?.error || "Failed to upload invoice PDF.", "error");
        return;
      }

      const parsed = data.parsed;
      setUploadedPdfName(file.name);
      setUploadedPdfDataUrl(data.previewDataUrl);

      if (parsed?.counterpartyName) setCustomerName(parsed.counterpartyName);
      if (parsed?.counterpartyEmail) setCustomerEmail(parsed.counterpartyEmail);
      if (parsed?.counterpartyAddress) setCustomerAddress(parsed.counterpartyAddress);
      if (parsed?.referenceNumber) setCustomInvoiceNumber(parsed.referenceNumber);
      if (parsed?.issueDate) setIssueDate(parsed.issueDate);
      if (parsed?.dueDate) setDueDate(parsed.dueDate);

      if (Array.isArray(parsed?.lineItems) && parsed.lineItems.length > 0) {
        setLines(parsed.lineItems);
      } else {
        const extractedUnit =
          parsed?.subtotal && parsed.subtotal > 0
            ? parsed.subtotal
            : parsed?.totalAmount && parsed.totalAmount > 0
            ? parsed.totalAmount
            : 0;

        if (extractedUnit > 0 || parsed?.description) {
          setLines([
            {
              description: parsed?.description || `Imported from ${file.name}`,
              quantity: 1,
              unitAmount: extractedUnit,
              taxType: parsed?.taxType || (activeEntity.vatRegistered ? "OUTPUT2" : "NONE"),
            },
          ]);
        }
      }

      setExtractionNote(
        parsed?.hasSelectableText
          ? `Extracted invoice details from ${file.name}. Review & confirm before posting.`
          : `Attached ${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB). Confirm client & amount below.`
      );
      showToast(`Uploaded ${file.name} and auto-populated invoice fields.`, "success");
    } catch (err) {
      console.error("Sales invoice PDF upload failed:", err);
      showToast("Error uploading invoice PDF. Please retry.", "error");
    } finally {
      setIsParsingPdf(false);
    }
  };

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName) return;

    let subtotal = 0;
    let totalTax = 0;

    const formattedLines = lines.map((l, idx) => {
      const net = l.quantity * l.unitAmount;
      const tax = l.taxType === "OUTPUT2" ? net * 0.2 : 0;
      subtotal += net;
      totalTax += tax;

      return {
        id: `line_${Date.now()}_${idx}`,
        description: l.description || "Services rendered",
        quantity: l.quantity,
        unitAmount: l.unitAmount,
        accountCode: "5000",
        taxType: l.taxType,
        netAmount: net,
        taxAmount: tax,
        totalAmount: net + tax,
      };
    });

    const totalAmount = subtotal + totalTax;
    const invoiceNumber = customInvoiceNumber.trim() || `INV-${Date.now().toString().slice(-4)}`;

    createInvoice({
      entityId: activeEntity.id,
      invoiceNumber,
      customerName,
      customerEmail,
      customerAddress,
      issueDate,
      dueDate,
      status: "issued",
      lineAmountTypes: "Exclusive",
      lines: formattedLines,
      subtotal,
      totalTax,
      totalAmount,
      amountPaid: 0,
      balanceDue: totalAmount,
      notes: "Payment terms: Net 14. Thank you for your business.",
      uploadedPdfName: uploadedPdfName || undefined,
      uploadedPdfDataUrl,
    });

    setIsModalOpen(false);
    setCustomerName("");
    setCustomerEmail("");
    setCustomInvoiceNumber("");
    setUploadedPdfName("");
    setUploadedPdfDataUrl(undefined);
    setExtractionNote("");
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Hidden Quick Multi-PDF Import Input (Opens Paid/Historic Import Modal — NOT Create Invoice!) */}
      <input
        type="file"
        ref={quickPdfRef}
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
              Sales Ledger &amp; Accounts Receivable
            </span>
            <span className="text-xs text-neutral-400 font-mono">
              {activeEntity.vatRegistered ? "VAT Box 1 & 6" : "SA103F Box 15 • Non-VAT"}
            </span>
          </div>
          <h1 className="text-xl sm:text-3xl font-cinzel font-bold tracking-tight text-white mt-2">
            Sales Invoices &amp; Billing
          </h1>
          <p className="text-xs text-neutral-400 mt-1 font-sans">
            {activeEntity.vatRegistered
              ? `Upload PDF invoices, issue vector A4 VAT invoices & track HMRC receivables for ${activeEntity.name}`
              : `Upload paid or unpaid PDF invoices, issue A4 client invoices & track SA103F turnover for ${activeEntity.name}`}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-5 pt-3 lg:pt-0 border-t border-white/10 lg:border-t-0 w-full lg:w-auto">
          <div className="grid grid-cols-2 sm:flex sm:items-center gap-4 sm:gap-5">
            <div className="flex flex-col sm:items-end">
              <span className="text-[10px] text-neutral-400 font-mono uppercase tracking-wider">Total Invoiced</span>
              <div className="text-xl sm:text-2xl font-bold text-emerald-400 font-mono">
                {formatGBP(totalInvoiced)}
              </div>
              <span className="text-[10px] text-neutral-500 font-mono">
                Paid: {formatGBP(totalCollected)}
              </span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[10px] text-neutral-400 font-mono uppercase tracking-wider">Outstanding AR</span>
              <div className="text-xl sm:text-2xl font-bold text-white font-mono">
                {formatGBP(totalOutstanding)}
              </div>
              <span className="text-[10px] text-neutral-500 font-mono">
                {entityInvoices.length} {entityInvoices.length === 1 ? "Invoice" : "Invoices"}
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
              <span>Import Paid PDFs</span>
            </button>
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center justify-center space-x-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs transition-colors shadow-sm whitespace-nowrap min-h-[44px]"
            >
              <Plus className="w-4 h-4 flex-shrink-0" />
              <span>Create Invoice</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search */}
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
            All Invoices
          </button>
          <button
            onClick={() => setActiveTab("issued")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeTab === "issued"
                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            Unpaid / Issued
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
            placeholder="Search client or invoice #..."
            className="pl-9 pr-4 py-1.5 rounded-xl bg-[#0c0c0c] border border-white/10 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500/50 w-full sm:w-64"
          />
        </div>
      </div>

      {/* Mobile Invoice Cards (< md) */}
      <div className="md:hidden space-y-3">
        {filteredInvoices.length === 0 ? (
          <div className="p-8 text-center text-neutral-400 text-xs rounded-2xl border border-white/10 bg-[#0c0c0c] space-y-2">
            <div className="font-cinzel text-sm text-neutral-300 font-bold">No sales invoices recorded yet</div>
            <p className="text-xs text-neutral-500">Create an invoice to bill clients, calculate standard UK 20% VAT, and generate vector A4 PDFs.</p>
            <button onClick={() => setIsModalOpen(true)} className="px-3.5 py-2 rounded-xl bg-white text-black font-semibold text-xs hover:bg-neutral-200 transition-all shadow-sm mt-2 inline-flex items-center space-x-1 min-h-[44px]">
              <Plus className="w-3.5 h-3.5" />
              <span>Create First Invoice</span>
            </button>
          </div>
        ) : (
          filteredInvoices.map((inv) => (
            <div
              key={inv.id}
              className="p-4 rounded-xl bg-[#0c0c0c] border border-white/10 space-y-3 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-emerald-400 text-sm">
                  {inv.invoiceNumber}
                </span>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded font-medium ${
                    inv.status === "paid"
                      ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                      : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                  }`}
                >
                  {inv.status.toUpperCase()}
                </span>
              </div>

              <div>
                <div className="font-semibold text-sm text-white">{inv.customerName}</div>
                {inv.customerEmail && (
                  <div className="text-xs text-neutral-400 font-mono mt-0.5">{inv.customerEmail}</div>
                )}
              </div>

              <div className="flex items-center justify-between text-xs font-mono text-neutral-400 pt-1">
                <span>Issue: {inv.issueDate}</span>
                <span>Due: {inv.dueDate}</span>
              </div>

              <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between font-mono">
                <div>
                  <span className="text-[10px] text-neutral-400 block uppercase">Net + VAT</span>
                  <span className="text-xs text-neutral-300">
                    {formatGBP(inv.subtotal)} + {formatGBP(inv.totalTax)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-neutral-400 block uppercase">Gross Total</span>
                  <span className="text-base font-bold text-white">
                    {formatGBP(inv.totalAmount)}
                  </span>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-2">
                {inv.uploadedPdfName && (
                  <button
                    onClick={() => setPreviewInvoice(inv)}
                    className="py-2.5 px-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-mono transition-colors flex items-center justify-center space-x-1.5 min-h-[44px]"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Uploaded</span>
                  </button>
                )}
                <button
                  onClick={() => generateInvoicePDF(inv, activeEntity)}
                  className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/10 text-xs font-mono transition-colors flex items-center justify-center space-x-1.5 min-h-[44px]"
                >
                  <Download className="w-3.5 h-3.5 text-neutral-300" />
                  <span>Download PDF</span>
                </button>
                {inv.status !== "paid" && (
                  <button
                    onClick={() => markInvoicePaid(inv.id)}
                    className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs transition-colors shadow-sm flex items-center justify-center min-h-[44px]"
                  >
                    Mark Paid
                  </button>
                )}
                <button
                  onClick={() => deleteInvoice(inv.id)}
                  title="Delete Invoice & Reverse Ledger"
                  aria-label={`Delete invoice ${inv.invoiceNumber}`}
                  className="p-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 transition-colors flex items-center justify-center min-h-[44px] min-w-[44px] flex-shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Invoices Table (>= md) */}
      <div className="hidden md:block overflow-x-auto rounded-2xl border border-white/10 bg-[#0c0c0c]">
        <table className="w-full text-left text-xs min-w-[920px]">
          <thead className="bg-[#16231d] border-b border-white/10 text-neutral-400 font-mono text-[10px] uppercase">
            <tr>
              <th className="p-3.5 whitespace-nowrap w-28">Invoice #</th>
              <th className="p-3.5 min-w-[200px]">Client Contact</th>
              <th className="p-3.5 whitespace-nowrap w-24">Issue Date</th>
              <th className="p-3.5 whitespace-nowrap w-24">Due Date</th>
              <th className="p-3.5 text-right whitespace-nowrap w-28">Net Subtotal</th>
              <th className="p-3.5 text-right whitespace-nowrap w-24">VAT</th>
              <th className="p-3.5 text-right whitespace-nowrap w-28">Gross Total</th>
              <th className="p-3.5 text-center whitespace-nowrap w-24">Status</th>
              <th className="p-3.5 text-right whitespace-nowrap w-36">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filteredInvoices.length === 0 ? (
              <tr>
                <td colSpan={9} className="p-12 text-center space-y-2">
                  <div className="font-cinzel text-sm text-neutral-300 font-bold">No sales invoices recorded yet</div>
                  <p className="text-xs text-neutral-500 max-w-sm mx-auto">Create an invoice to bill clients, calculate standard UK 20% VAT, and generate vector A4 PDFs.</p>
                  <button onClick={() => setIsModalOpen(true)} className="px-3.5 py-1.5 rounded-xl bg-white text-black font-semibold text-xs hover:bg-neutral-200 transition-all shadow-sm mt-2 inline-flex items-center space-x-1">
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create First Invoice</span>
                  </button>
                </td>
              </tr>
            ) : (
              filteredInvoices.map((inv) => (
                <tr
                  key={inv.id}
                  onClick={() => setDetailInvoice(inv)}
                  className="hover:bg-white/[0.04] cursor-pointer transition-colors"
                >
                  <td className="p-3.5 font-mono font-medium text-emerald-400 whitespace-nowrap">
                    {inv.invoiceNumber}
                  </td>
                  <td className="p-3.5">
                    <div className="font-semibold text-white">{inv.customerName}</div>
                    <div className="text-[11px] text-neutral-400">{inv.customerEmail}</div>
                  </td>
                  <td className="p-3.5 text-neutral-400 font-mono whitespace-nowrap">
                    {inv.issueDate}
                  </td>
                  <td className="p-3.5 text-neutral-400 font-mono whitespace-nowrap">
                    {inv.dueDate}
                  </td>
                  <td className="p-3.5 text-right font-mono text-neutral-300">
                    {formatGBP(inv.subtotal)}
                  </td>
                  <td className="p-3.5 text-right font-mono text-neutral-300">
                    {formatGBP(inv.totalTax)}
                  </td>
                  <td className="p-3.5 text-right font-mono font-bold text-white">
                    {formatGBP(inv.totalAmount)}
                  </td>
                  <td className="p-3.5 text-center whitespace-nowrap">
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                        inv.status === "paid"
                          ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                          : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                      }`}
                    >
                      {inv.status.toUpperCase()}
                    </span>
                  </td>
                  <td
                    className="p-3.5 text-right whitespace-nowrap space-x-1.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {inv.uploadedPdfName && (
                      <button
                        onClick={() => setPreviewInvoice(inv)}
                        title={`View Uploaded PDF: ${inv.uploadedPdfName}`}
                        className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 transition-colors inline-flex items-center min-h-[36px] min-w-[36px] justify-center"
                      >
                        <FileText className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={() => openInvoicePdfPreview(inv)}
                      title="Download Vector A4 PDF"
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white border border-white/10 transition-colors inline-flex items-center min-h-[36px] min-w-[36px] justify-center"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    {inv.status !== "paid" && (
                      <button
                        onClick={() => markInvoicePaid(inv.id)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-medium transition-colors min-h-[36px]"
                      >
                        Mark Paid
                      </button>
                    )}
                    <button
                      onClick={() => deleteInvoice(inv.id)}
                      title="Delete Invoice & Reverse Ledger"
                      aria-label={`Delete invoice ${inv.invoiceNumber}`}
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

      {/* Create Invoice Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="relative w-full max-w-2xl rounded-2xl bg-[#0c0c0c] border border-white/15 p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div>
                <h3 className="text-base font-bold text-white">Create New VAT Invoice</h3>
                <p className="text-xs text-neutral-400">
                  Issued under {activeEntity.legalName}
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-neutral-400 hover:text-white rounded-lg hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} className="space-y-4 mt-4">
              {/* Interactive PDF Invoice Upload Dropzone */}
              <div>
                <input
                  type="file"
                  ref={pdfInputRef}
                  className="hidden"
                  accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleInvoicePdfUpload(file);
                    e.target.value = "";
                  }}
                />
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleInvoicePdfUpload(file);
                  }}
                  onClick={() => pdfInputRef.current?.click()}
                  className="border border-dashed border-emerald-500/40 hover:border-emerald-400 bg-emerald-500/[0.04] hover:bg-emerald-500/[0.08] rounded-xl p-4 text-center cursor-pointer transition-all"
                >
                  <div className="flex flex-col items-center space-y-1.5">
                    <UploadCloud className="w-6 h-6 text-emerald-400" />
                    <span className="text-xs font-semibold text-white">
                      {isParsingPdf
                        ? "Extracting client & figures from PDF..."
                        : uploadedPdfName
                        ? `Attached PDF: ${uploadedPdfName}`
                        : "Upload Existing Invoice PDF (Optional — Auto-Fills Form)"}
                    </span>
                    <span className="text-[11px] text-neutral-400">
                      {extractionNote || "Drop PDF/image invoice here or tap to browse"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">
                    Client Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Apex Enterprise Ltd"
                    className="w-full px-3 py-2 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">
                    Client Email
                  </label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="billing@client.co.uk"
                    className="w-full px-3 py-2 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-neutral-400 mb-1">
                  Billing Address
                </label>
                <input
                  type="text"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  placeholder="Street, City, Postcode, UK"
                  className="w-full px-3 py-2 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">
                    Issue Date
                  </label>
                  <input
                    type="date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">
                    Due Date (Net 14)
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
              </div>

              {/* Line Items */}
              <div className="pt-2">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono uppercase text-neutral-400">
                    Line Items
                  </span>
                  <button
                    type="button"
                    onClick={addLine}
                    className="text-xs text-emerald-400 hover:text-emerald-300 font-medium"
                  >
                    + Add Line Item
                  </button>
                </div>

                <div className="space-y-2">
                  {lines.map((line, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-[#16231d] border border-white/10 grid grid-cols-12 gap-2 items-center"
                    >
                      <div className="col-span-6">
                        <input
                          type="text"
                          required
                          value={line.description}
                          onChange={(e) => {
                            const val = e.target.value;
                            setLines((prev) =>
                              prev.map((l, i) =>
                                i === idx ? { ...l, description: val } : l
                              )
                            );
                          }}
                          placeholder="Description of service..."
                          className="w-full px-2 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-white focus:outline-none"
                        />
                      </div>
                      <div className="col-span-2">
                        <input
                          type="number"
                          min="1"
                          value={line.quantity}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setLines((prev) =>
                              prev.map((l, i) =>
                                i === idx ? { ...l, quantity: val } : l
                              )
                            );
                          }}
                          className="w-full px-2 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-white text-center focus:outline-none"
                        />
                      </div>
                      <div className="col-span-3">
                        <input
                          type="number"
                          step="0.01"
                          value={line.unitAmount}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setLines((prev) =>
                              prev.map((l, i) =>
                                i === idx ? { ...l, unitAmount: val } : l
                              )
                            );
                          }}
                          className="w-full px-2 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-white text-right font-mono focus:outline-none"
                        />
                      </div>
                      <div className="col-span-1 text-center">
                        <button
                          type="button"
                          onClick={() => removeLine(idx)}
                          className="text-neutral-500 hover:text-red-400"
                        >
                          <Trash2 className="w-3.5 h-3.5 mx-auto" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total Summary */}
              <div className="pt-3 border-t border-white/10 flex justify-between items-center text-xs">
                <span className="text-neutral-400">
                  VAT Treatment: {activeEntity.vatRegistered ? "20% Standard Rate" : "Exempt / Non-VAT"}
                </span>
                <div className="text-right font-mono">
                  <span className="text-neutral-400 mr-2">Estimated Total:</span>
                  <span className="text-base font-bold text-emerald-400">
                    {formatGBP(
                      lines.reduce(
                        (sum, l) =>
                          sum +
                          l.quantity * l.unitAmount * (l.taxType === "OUTPUT2" ? 1.2 : 1),
                        0
                      )
                    )}
                  </span>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end space-x-2 pt-4">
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
                  Issue & Post Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dedicated Multi-PDF Import Modal (Paid / Historic & Unpaid Invoices) */}
      <PdfImportModal
        isOpen={isPdfImportOpen}
        onClose={() => {
          setIsPdfImportOpen(false);
          setImportInitialFiles(null);
        }}
        defaultMode="invoice"
        initialFiles={importInitialFiles}
      />

      {/* Uploaded Invoice PDF Preview Modal */}
      {previewInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="relative w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl bg-[#0c0c0c] border border-white/15 p-4 sm:p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 gap-2">
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-bold text-white truncate">
                  {previewInvoice.uploadedPdfName || "Uploaded Invoice PDF"}
                </h3>
                <p className="text-xs text-neutral-400 font-mono truncate">
                  {previewInvoice.invoiceNumber} &bull; {previewInvoice.customerName} &bull; {formatGBP(previewInvoice.totalAmount)}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {previewInvoice.uploadedPdfDataUrl && (
                  <a
                    href={previewInvoice.uploadedPdfDataUrl}
                    download={previewInvoice.uploadedPdfName || `${previewInvoice.invoiceNumber}.pdf`}
                    className="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </a>
                )}
                <button
                  onClick={() => setPreviewInvoice(null)}
                  className="p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-white/5"
                  aria-label="Close preview"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="mt-4 flex-1 overflow-auto rounded-xl bg-black border border-white/10 min-h-[280px] flex items-center justify-center">
              <PdfPreviewViewer
                dataUrl={previewInvoice.uploadedPdfDataUrl}
                fileName={previewInvoice.uploadedPdfName || `${previewInvoice.invoiceNumber}.pdf`}
                subtitle={`${previewInvoice.invoiceNumber} • ${previewInvoice.customerName} • ${formatGBP(previewInvoice.totalAmount)}`}
                emptyMessage="Uploaded PDF metadata archived on this invoice record. You can also generate a fresh Mercian A4 PDF anytime."
              />
            </div>
          </div>
        </div>
      )}
      {/* Generated Invoice PDF Live Preview Modal */}
      <GeneratedPdfPreviewModal
        pdf={generatedPdfPreview}
        onClose={() => setGeneratedPdfPreview(null)}
      />

      {/* Clickable Sales Invoice Interactive Edit & Detail Modal */}
      {detailInvoice && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => setDetailInvoice(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90dvh] flex flex-col rounded-2xl bg-[#0c0c0c] border border-white/15 shadow-2xl overflow-hidden"
          >
            <div className="p-4 sm:p-5 border-b border-white/10 flex items-start justify-between gap-2 flex-shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-emerald-400">
                    {detailInvoice.invoiceNumber}
                  </span>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                      detailInvoice.status === "paid"
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                        : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                    }`}
                  >
                    {detailInvoice.status.toUpperCase()}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white mt-1">
                  Edit Sales Invoice
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailInvoice(null)}
                className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-white/5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                    Client Name
                  </label>
                  <input
                    type="text"
                    value={detailInvoice.customerName}
                    onChange={(e) =>
                      setDetailInvoice({ ...detailInvoice, customerName: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                    Invoice #
                  </label>
                  <input
                    type="text"
                    value={detailInvoice.invoiceNumber}
                    onChange={(e) =>
                      setDetailInvoice({ ...detailInvoice, invoiceNumber: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-xs font-mono text-white focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                    Issue Date
                  </label>
                  <input
                    type="date"
                    value={detailInvoice.issueDate}
                    onChange={(e) =>
                      setDetailInvoice({ ...detailInvoice, issueDate: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={detailInvoice.dueDate}
                    onChange={(e) =>
                      setDetailInvoice({ ...detailInvoice, dueDate: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                    Status
                  </label>
                  <select
                    value={detailInvoice.status}
                    onChange={(e) =>
                      setDetailInvoice({
                        ...detailInvoice,
                        status: e.target.value as SalesInvoice["status"],
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none"
                  >
                    <option value="issued">Issued (Unpaid)</option>
                    <option value="paid">Paid (Settled)</option>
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
                    value={detailInvoice.subtotal}
                    onChange={(e) => {
                      const sub = Number(e.target.value) || 0;
                      setDetailInvoice({
                        ...detailInvoice,
                        subtotal: sub,
                        totalAmount: Number((sub + detailInvoice.totalTax).toFixed(2)),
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
                    value={detailInvoice.totalTax}
                    onChange={(e) => {
                      const vat = Number(e.target.value) || 0;
                      setDetailInvoice({
                        ...detailInvoice,
                        totalTax: vat,
                        totalAmount: Number((detailInvoice.subtotal + vat).toFixed(2)),
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-xs font-mono text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-emerald-300 mb-1">
                    Gross Total (£)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={detailInvoice.totalAmount}
                    onChange={(e) =>
                      setDetailInvoice({ ...detailInvoice, totalAmount: Number(e.target.value) || 0 })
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
                      `${detailInvoice.invoiceNumber} — ${detailInvoice.customerName} — ${formatGBP(detailInvoice.totalAmount)}`
                    );
                    showToast(`Copied invoice ${detailInvoice.invoiceNumber} summary.`, "info");
                  }}
                  className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-neutral-200 inline-flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Ref</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    openInvoicePdfPreview(detailInvoice);
                    showToast(`Opened A4 PDF preview for ${detailInvoice.invoiceNumber}.`, "info");
                  }}
                  className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-white inline-flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>PDF</span>
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    updateInvoice(detailInvoice.id, {
                      customerName: detailInvoice.customerName,
                      invoiceNumber: detailInvoice.invoiceNumber,
                      issueDate: detailInvoice.issueDate,
                      dueDate: detailInvoice.dueDate,
                      status: detailInvoice.status,
                      subtotal: detailInvoice.subtotal,
                      totalTax: detailInvoice.totalTax,
                      totalAmount: detailInvoice.totalAmount,
                    });
                    setDetailInvoice(null);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteInvoice(detailInvoice.id);
                    setDetailInvoice(null);
                  }}
                  className="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30"
                  title="Delete invoice"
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
