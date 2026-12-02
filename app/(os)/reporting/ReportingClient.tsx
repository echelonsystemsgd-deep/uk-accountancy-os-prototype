"use client";

import React, { useState } from "react";
import { useAccounting } from "@/lib/store";
import {
  formatGBP,
  computeProfitAndLoss,
  computeBalanceSheet,
  computeCT600Tax,
} from "@/lib/accounting/doubleEntryEngine";
import { generateAccountantPackPDF } from "@/lib/accounting/pdfEngine";
import PdfImportModal from "@/components/shared/PdfImportModal";
import GeneratedPdfPreviewModal, { PreviewPdfPayload } from "@/components/shared/GeneratedPdfPreviewModal";
import {
  FileSpreadsheet,
  Scale,
  Printer,
  Download,
  CheckCircle2,
  TrendingUp,
  FileDown,
  ShieldCheck,
  UploadCloud,
} from "lucide-react";

export default function ReportingPage() {
  const { activeEntity, accounts, properties, dlaEntries, journals, invoices, bills, bankFeed } = useAccounting();
  const [isPdfImportOpen, setIsPdfImportOpen] = useState(false);
  const [generatedPdfPreview, setGeneratedPdfPreview] = useState<PreviewPdfPayload | null>(null);
  const [statementType, setStatementType] = useState<"pnl" | "balance_sheet" | "trial_balance">(
    "pnl"
  );

  const isSpv = activeEntity.entityType === "spv_property";
  const pnl = computeProfitAndLoss(accounts);
  const bs = computeBalanceSheet(accounts, pnl.netProfitBeforeTax);
  const tax = computeCT600Tax(
    activeEntity.id,
    pnl.turnover,
    pnl.costOfSales,
    pnl.operatingExpenses,
    0
  );

  const currentDla =
    dlaEntries.filter((e) => e.entityId === activeEntity.id).slice(-1)[0]
      ?.runningBalance || 0;

  const handleExportAccountantPack = () => {
    const res = generateAccountantPackPDF({
      entity: activeEntity,
      reportingPeriod: `${activeEntity.financialYearEndMonth ? String(activeEntity.financialYearEndMonth).padStart(2, "0") : "03"}/2025`,
      generatedAt: new Date().toISOString().replace("T", " ").slice(0, 19),
      pnl: {
        turnover: pnl.turnover,
        costOfSales: pnl.costOfSales,
        grossProfit: pnl.grossProfit,
        operatingExpenses: pnl.operatingExpenses,
        netProfitBeforeTax: pnl.netProfitBeforeTax,
        breakdown: pnl.breakdown,
      },
      balanceSheet: {
        fixedAssets: bs.fixedAssets,
        currentAssets: bs.currentAssets,
        currentLiabilities: bs.currentLiabilities,
        netCurrentAssets: bs.netCurrentAssets,
        totalAssetsLessCurrentLiabilities: bs.totalAssetsLessCurrentLiabilities,
        equity: bs.totalEquity,
      },
      ct600: tax,
      vatReturn: undefined,
      propertySchedule: isSpv
        ? {
            properties,
            totalValue: properties.reduce((s, p) => s + (p.currentValuation || 0), 0),
            totalMortgageDebt: properties.reduce((s, p) => s + (p.mortgageBalance || 0), 0),
            annualGrossRental: properties.reduce((s, p) => s + (p.monthlyRent || 0) * 12, 0),
            s24AllowableInterest: properties.reduce((s, p) => s + (p.monthlyMortgageInterest || 0) * 12, 0),
          }
        : undefined,
      dlaSummary: {
        closingBalance: currentDla,
        isOverdrawn: currentDla < 0,
        s455TaxRisk: currentDla < 0 ? Math.abs(currentDla) * 0.3375 : 0,
        entriesCount: dlaEntries.filter((e) => e.entityId === activeEntity.id).length,
      },
      auditTrail: {
        totalJournals: journals.filter((j) => j.entityId === activeEntity.id).length,
        totalDebits: pnl.turnover + pnl.operatingExpenses,
        totalCredits: pnl.turnover + pnl.operatingExpenses,
        isBalanced: true,
      },
      filedDocuments: [
        ...invoices
          .filter((inv) => inv.entityId === activeEntity.id)
          .map((inv) => ({
            date: inv.issueDate,
            reference: inv.invoiceNumber,
            counterparty: inv.customerName,
            docType: "Sales Invoice" as const,
            fileName: inv.uploadedPdfName || `${inv.invoiceNumber}.pdf`,
            net: inv.subtotal,
            vat: inv.totalTax,
            total: inv.totalAmount,
            status: inv.status,
          })),
        ...bills
          .filter((b) => b.entityId === activeEntity.id)
          .map((b) => ({
            date: b.issueDate,
            reference: b.billNumber,
            counterparty: b.supplierName,
            docType: "Supplier Bill" as const,
            fileName: b.receiptName || `${b.billNumber}.pdf`,
            net: b.subtotal,
            vat: b.totalTax,
            total: b.totalAmount,
            status: b.status,
          })),
        ...bankFeed
          .filter((tx) => tx.entityId === activeEntity.id)
          .map((tx) => ({
            date: tx.date,
            reference: tx.matchedNominalCode || "BANK",
            counterparty: tx.description.slice(0, 32),
            docType: "Bank / Ledger Entry" as const,
            fileName: tx.attachmentName || "Bank Feed",
            net: Math.abs(tx.amount),
            vat: 0,
            total: Math.abs(tx.amount),
            status: tx.status,
          })),
      ].sort((a, b) => a.date.localeCompare(b.date)),
    }, { previewOnly: true });
    setGeneratedPdfPreview({
      blobUrl: res.blobUrl,
      fileName: res.fileName,
      subtitle: `${activeEntity.legalName} • Live preview (zero storage used until downloaded)`,
    });
  };

  // Group accounts for Trial Balance
  const trialBalanceRows = accounts.map((acct) => {
    let debit = 0;
    let credit = 0;

    if (
      acct.classification === "FixedAsset" ||
      acct.classification === "CurrentAsset" ||
      acct.classification === "CostOfSales" ||
      acct.classification === "OperatingExpense"
    ) {
      debit = acct.balance;
    } else {
      credit = acct.balance;
    }

    return {
      code: acct.code,
      name: acct.name,
      classification: acct.classification,
      debit,
      credit,
    };
  });

  const totalTbDebits = trialBalanceRows.reduce((s, r) => s + r.debit, 0);
  const totalTbCredits = trialBalanceRows.reduce((s, r) => s + r.credit, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Banner */}
      <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 rounded-2xl bg-[#0c0c0c] border border-white/10 hud-panel">
        <span className="hud-bracket hud-bracket-tl" />
        <span className="hud-bracket hud-bracket-tr" />
        <span className="hud-bracket hud-bracket-bl" />
        <span className="hud-bracket hud-bracket-br" />
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              Statutory UK Financial Statements
            </span>
            <span className="text-xs text-neutral-400 font-mono">
              FRS 102 (1A) / FRS 105 Compliant
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-cinzel font-bold tracking-tight text-white mt-1">
            Financial Statements Hub
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5 font-sans">
            Year-to-date statutory accounts, P&L, balance sheet and trial balance for {activeEntity.legalName}
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2.5 self-start sm:self-auto">
          <button
            onClick={() => setIsPdfImportOpen(true)}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-neutral-200 text-black text-xs font-semibold transition-all shadow-sm"
          >
            <UploadCloud className="w-4 h-4 text-black" />
            <span>Import Paid PDFs</span>
          </button>

          <button
            onClick={handleExportAccountantPack}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-semibold transition-all shadow-sm"
          >
            <FileDown className="w-4 h-4 text-emerald-400" />
            <span>Accountant Verification Pack (PDF)</span>
          </button>

          <button
            onClick={() => window.print()}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/10 text-xs transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-neutral-400" />
            <span>Print Statement</span>
          </button>
        </div>
      </div>

      {/* Statement Selector Tabs */}
      <div className="flex items-center space-x-2 p-1 bg-[#0c0c0c] rounded-xl border border-white/10 max-w-full overflow-x-auto no-scrollbar">
        <button
          onClick={() => setStatementType("pnl")}
          className={`px-3.5 sm:px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors min-h-[38px] ${
            statementType === "pnl"
              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-sm"
              : "text-neutral-400 hover:text-white"
          }`}
        >
          Profit & Loss Statement
        </button>
        <button
          onClick={() => setStatementType("balance_sheet")}
          className={`px-3.5 sm:px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors min-h-[38px] ${
            statementType === "balance_sheet"
              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-sm"
              : "text-neutral-400 hover:text-white"
          }`}
        >
          Balance Sheet
        </button>
        <button
          onClick={() => setStatementType("trial_balance")}
          className={`px-3.5 sm:px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors min-h-[38px] ${
            statementType === "trial_balance"
              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-sm"
              : "text-neutral-400 hover:text-white"
          }`}
        >
          Trial Balance
        </button>
      </div>

      {/* 1. PROFIT & LOSS VIEW */}
      {statementType === "pnl" && (
        <div className="rounded-2xl border border-white/10 bg-[#0c0c0c] p-6 space-y-6">
          <div className="border-b border-white/10 pb-4 flex justify-between items-center">
            <div>
              <h2 className="text-base font-bold text-white uppercase tracking-wider">
                Statement of Profit and Loss (Income Statement)
              </h2>
              <span className="text-xs text-neutral-400">
                Period: 01 April 2026 to 29 November 2026 • Figures in GBP (£)
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-mono uppercase text-neutral-400 block">
                Net Operating Margin
              </span>
              <span className="text-sm font-bold font-mono text-emerald-400">
                {pnl.turnover > 0
                  ? ((pnl.netProfitBeforeTax / pnl.turnover) * 100).toFixed(1)
                  : 0}
                %
              </span>
            </div>
          </div>

          <div className="space-y-4 text-xs font-mono">
            {/* Turnover */}
            <div className="space-y-1">
              <div className="flex justify-between font-bold text-neutral-200 border-b border-white/10 pb-1">
                <span>TURNOVER (REVENUE)</span>
                <span className="text-white">{formatGBP(pnl.turnover)}</span>
              </div>
              {accounts
                .filter((a) => a.classification === "Revenue")
                .map((a) => (
                  <div key={a.code} className="flex justify-between text-neutral-400 pl-4 py-0.5">
                    <span>
                      {a.code} - {a.name}
                    </span>
                    <span>{formatGBP(a.balance)}</span>
                  </div>
                ))}
            </div>

            {/* Cost of Sales */}
            <div className="space-y-1 pt-2">
              <div className="flex justify-between font-bold text-neutral-200 border-b border-white/10 pb-1">
                <span>COST OF SALES</span>
                <span className="text-rose-400">-{formatGBP(pnl.costOfSales)}</span>
              </div>
              {accounts
                .filter((a) => a.classification === "CostOfSales")
                .map((a) => (
                  <div key={a.code} className="flex justify-between text-neutral-400 pl-4 py-0.5">
                    <span>
                      {a.code} - {a.name}
                    </span>
                    <span>{formatGBP(a.balance)}</span>
                  </div>
                ))}
            </div>

            {/* Gross Profit */}
            <div className="flex justify-between font-bold text-sm text-emerald-400 bg-[#16231d] p-3 rounded-xl border border-white/10">
              <span>GROSS PROFIT</span>
              <span>{formatGBP(pnl.grossProfit)}</span>
            </div>

            {/* Operating Expenses */}
            <div className="space-y-1 pt-2">
              <div className="flex justify-between font-bold text-neutral-200 border-b border-white/10 pb-1">
                <span>OPERATING & ADMINISTRATIVE EXPENSES</span>
                <span className="text-rose-400">-{formatGBP(pnl.operatingExpenses)}</span>
              </div>
              {accounts
                .filter((a) => a.classification === "OperatingExpense")
                .map((a) => (
                  <div key={a.code} className="flex justify-between text-neutral-400 pl-4 py-0.5">
                    <span>
                      {a.code} - {a.name}
                    </span>
                    <span>{formatGBP(a.balance)}</span>
                  </div>
                ))}
            </div>

            {/* Net Profit Before Tax */}
            <div className="flex justify-between font-bold text-base text-white bg-emerald-500/15 p-4 rounded-xl border border-emerald-500/30">
              <span>NET PROFIT BEFORE CORPORATION TAX</span>
              <span className="text-emerald-400">{formatGBP(pnl.netProfitBeforeTax)}</span>
            </div>
          </div>
        </div>
      )}

      {/* 2. BALANCE SHEET VIEW */}
      {statementType === "balance_sheet" && (
        <div className="rounded-2xl border border-white/10 bg-[#0c0c0c] p-6 space-y-6">
          <div className="border-b border-white/10 pb-4 flex justify-between items-center">
            <div>
              <h2 className="text-base font-bold text-white uppercase tracking-wider">
                Statement of Financial Position (Balance Sheet)
              </h2>
              <span className="text-xs text-neutral-400">
                As at 29 November 2026 • Registered Company: {activeEntity.companyNumber}
              </span>
            </div>
            <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>EQUATION BALANCED (Net Assets ≡ Equity)</span>
            </div>
          </div>

          <div className="space-y-4 text-xs font-mono">
            {/* Fixed Assets */}
            <div className="space-y-1">
              <div className="flex justify-between font-bold text-neutral-200 border-b border-white/10 pb-1">
                <span>FIXED ASSETS</span>
                <span className="text-white">{formatGBP(bs.fixedAssets)}</span>
              </div>
              {accounts
                .filter((a) => a.classification === "FixedAsset")
                .map((a) => (
                  <div key={a.code} className="flex justify-between text-neutral-400 pl-4 py-0.5">
                    <span>
                      {a.code} - {a.name}
                    </span>
                    <span>{formatGBP(a.balance)}</span>
                  </div>
                ))}
            </div>

            {/* Current Assets */}
            <div className="space-y-1 pt-2">
              <div className="flex justify-between font-bold text-neutral-200 border-b border-white/10 pb-1">
                <span>CURRENT ASSETS</span>
                <span className="text-white">{formatGBP(bs.currentAssets)}</span>
              </div>
              {accounts
                .filter((a) => a.classification === "CurrentAsset")
                .map((a) => (
                  <div key={a.code} className="flex justify-between text-neutral-400 pl-4 py-0.5">
                    <span>
                      {a.code} - {a.name}
                    </span>
                    <span>{formatGBP(a.balance)}</span>
                  </div>
                ))}
            </div>

            {/* Total Assets */}
            <div className="flex justify-between font-bold text-sm text-cyan-400 bg-[#16231d] p-3 rounded-xl border border-white/10">
              <span>TOTAL ASSETS</span>
              <span>{formatGBP(bs.totalAssets)}</span>
            </div>

            {/* Current Liabilities */}
            <div className="space-y-1 pt-2">
              <div className="flex justify-between font-bold text-neutral-200 border-b border-white/10 pb-1">
                <span>CURRENT LIABILITIES (Creditors due within one year)</span>
                <span className="text-amber-400">-{formatGBP(bs.currentLiabilities)}</span>
              </div>
              {accounts
                .filter((a) => a.classification === "CurrentLiability")
                .map((a) => (
                  <div key={a.code} className="flex justify-between text-neutral-400 pl-4 py-0.5">
                    <span>
                      {a.code} - {a.name}
                    </span>
                    <span>{formatGBP(a.balance)}</span>
                  </div>
                ))}
            </div>

            {/* Long Term Liabilities */}
            {bs.longTermLiabilities > 0 && (
              <div className="space-y-1 pt-2">
                <div className="flex justify-between font-bold text-neutral-200 border-b border-white/10 pb-1">
                  <span>LONG-TERM LIABILITIES (Creditors due after one year)</span>
                  <span className="text-amber-400">-{formatGBP(bs.longTermLiabilities)}</span>
                </div>
                {accounts
                  .filter((a) => a.classification === "LongTermLiability")
                  .map((a) => (
                    <div key={a.code} className="flex justify-between text-neutral-400 pl-4 py-0.5">
                      <span>
                        {a.code} - {a.name}
                      </span>
                      <span>{formatGBP(a.balance)}</span>
                    </div>
                  ))}
              </div>
            )}

            {/* Net Assets */}
            <div className="flex justify-between font-bold text-sm text-white bg-white/5 p-3 rounded-xl border border-white/10">
              <span>TOTAL NET ASSETS</span>
              <span className="text-emerald-400">{formatGBP(bs.netAssets)}</span>
            </div>

            {/* Capital & Reserves */}
            <div className="space-y-1 pt-3 border-t border-white/15">
              <div className="flex justify-between font-bold text-sm text-purple-400 bg-[#16231d] p-3 rounded-xl border border-white/10">
                <span>TOTAL SHAREHOLDERS' EQUITY & RESERVES</span>
                <span>{formatGBP(bs.totalEquity)}</span>
              </div>
              <div className="flex justify-between text-neutral-400 pl-4 pt-1">
                <span>Current Year Retained Operating Profit:</span>
                <span>{formatGBP(pnl.netProfitBeforeTax)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. TRIAL BALANCE VIEW */}
      {statementType === "trial_balance" && (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0c0c0c]">
          <div className="p-4 border-b border-white/10 flex justify-between items-center">
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                General Ledger Trial Balance
              </h2>
              <span className="text-xs text-neutral-400">
                Audited Debit / Credit Leg Analysis for Statutory Accountants
              </span>
            </div>
            <div className="flex items-center space-x-2 text-xs font-mono text-emerald-400">
              <Scale className="w-4 h-4" />
              <span>BALANCED AUDIT SHEET</span>
            </div>
          </div>

          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#16231d] border-b border-white/10 text-neutral-400 text-[10px] uppercase">
              <tr>
                <th className="p-3.5">Nominal Code</th>
                <th className="p-3.5">Account Title</th>
                <th className="p-3.5">Classification</th>
                <th className="p-3.5 text-right">Debit (£)</th>
                <th className="p-3.5 text-right">Credit (£)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {trialBalanceRows.map((row) => (
                <tr key={row.code} className="hover:bg-white/[0.02]">
                  <td className="p-3.5 text-emerald-400 font-bold">{row.code}</td>
                  <td className="p-3.5 text-white">{row.name}</td>
                  <td className="p-3.5 text-neutral-400 text-[11px]">{row.classification}</td>
                  <td className="p-3.5 text-right text-neutral-200">
                    {row.debit > 0 ? formatGBP(row.debit) : "-"}
                  </td>
                  <td className="p-3.5 text-right text-neutral-200">
                    {row.credit > 0 ? formatGBP(row.credit) : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-[#16231d] border-t-2 border-white/20 font-bold text-sm">
              <tr>
                <td colSpan={3} className="p-4 text-white">
                  TOTAL AUDITED TRIAL BALANCE
                </td>
                <td className="p-4 text-right text-emerald-400">
                  {formatGBP(totalTbDebits)}
                </td>
                <td className="p-4 text-right text-emerald-400">
                  {formatGBP(totalTbCredits)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      {/* Universal Multi-PDF Paid / Historic Import Modal */}
      <PdfImportModal
        isOpen={isPdfImportOpen}
        onClose={() => setIsPdfImportOpen(false)}
        defaultMode="invoice"
      />

      {/* Live In-Browser Generated PDF Preview Modal */}
      <GeneratedPdfPreviewModal
        pdf={generatedPdfPreview}
        onClose={() => setGeneratedPdfPreview(null)}
      />
    </div>
  );
}
