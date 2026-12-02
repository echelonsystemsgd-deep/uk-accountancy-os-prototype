"use client";

import React, { useState, useEffect } from "react";
import { useAccounting } from "@/lib/store";
import { formatGBP } from "@/lib/accounting/doubleEntryEngine";
import { AccountClassification } from "@/lib/types/accounting";
import SpreadsheetLedger from "@/components/dashboard/SpreadsheetLedger";
import {
  BookOpen,
  Search,
  Scale,
  Plus,
  X,
  FileSpreadsheet,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Trash2,
} from "lucide-react";

export default function LedgerPage() {
  const { activeEntity, accounts, journals, postManualJournal, deleteJournal } = useAccounting();

  const [activeTab, setActiveTab] = useState<"accounts" | "journals" | "spreadsheet">("accounts");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClass, setSelectedClass] = useState<string>("all");
  const [isJournalModalOpen, setIsJournalModalOpen] = useState(false);

  // Journal form state
  const [journalDate, setJournalDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [journalDocNumber, setJournalDocNumber] = useState("");
  const [journalNarration, setJournalNarration] = useState("");
  const [debitCode, setDebitCode] = useState(accounts[0]?.code || "7030");
  const [creditCode, setCreditCode] = useState(accounts[accounts.length - 1]?.code || "3050");
  const [journalAmount, setJournalAmount] = useState<string>("");

  // Modal scroll lock
  useEffect(() => {
    if (isJournalModalOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isJournalModalOpen]);

  const entityJournals = journals.filter((j) => j.entityId === activeEntity.id);

  const filteredAccounts = accounts.filter((acct) => {
    if (selectedClass !== "all" && acct.classification !== selectedClass) return false;
    if (
      searchQuery &&
      !acct.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !acct.code.includes(searchQuery)
    )
      return false;
    return true;
  });

  const totalAssets = accounts
    .filter((a) => a.classification === "FixedAsset" || a.classification === "CurrentAsset")
    .reduce((s, a) => s + a.balance, 0);

  const totalLiabilities = accounts
    .filter((a) => a.classification === "CurrentLiability" || a.classification === "LongTermLiability")
    .reduce((s, a) => s + a.balance, 0);

  const totalEquity = accounts
    .filter((a) => a.classification === "Equity")
    .reduce((s, a) => s + a.balance, 0);

  const getClassBadge = (cls: AccountClassification) => {
    switch (cls) {
      case "FixedAsset":
      case "CurrentAsset":
        return "bg-cyan-500/10 text-cyan-400 border-cyan-500/20";
      case "CurrentLiability":
      case "LongTermLiability":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      case "Equity":
        return "bg-purple-500/10 text-purple-400 border-purple-500/20";
      case "Revenue":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      case "CostOfSales":
      case "OperatingExpense":
        return "bg-rose-500/10 text-rose-400 border-rose-500/20";
      default:
        return "bg-white/10 text-white";
    }
  };

  const handleSubmitJournal = (e: React.FormEvent) => {
    e.preventDefault();
    const amountVal = parseFloat(journalAmount);
    if (isNaN(amountVal) || amountVal <= 0) return;
    if (debitCode === creditCode) return;

    postManualJournal({
      docNumber: journalDocNumber || undefined,
      date: journalDate,
      narration: journalNarration || "Statutory General Ledger Manual Journal",
      lines: [
        {
          accountCode: debitCode,
          description: journalNarration || "Journal Debit Entry",
          debit: amountVal,
          credit: 0,
          taxType: "NONE",
        },
        {
          accountCode: creditCode,
          description: journalNarration || "Journal Credit Entry",
          debit: 0,
          credit: amountVal,
          taxType: "NONE",
        },
      ],
    });

    setIsJournalModalOpen(false);
    setJournalAmount("");
    setJournalNarration("");
    setJournalDocNumber("");
  };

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
              General Ledger Architecture
            </span>
            <span className="text-xs text-neutral-400 font-mono">
              {activeEntity.companyNumber.toUpperCase().includes("SOLE")
                ? "HMRC Cash Basis / SA103F"
                : "FRS 102 / 105"}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-cinzel font-bold tracking-tight text-white mt-1">
            Chart of Accounts & Journals
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5 font-sans">
            Standard UK nominal code ledger & double-entry journal vouchers for {activeEntity.name}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Double Entry Status Badge */}
          <div className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-white/[0.03] border border-white/10 text-emerald-400 text-xs font-mono">
            <Scale className="w-4 h-4" />
            <span>DOUBLE ENTRY BALANCED</span>
          </div>

          <button
            onClick={() => setIsJournalModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-white text-black hover:bg-neutral-200 text-xs font-semibold font-mono transition-all shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Post Manual Journal</span>
          </button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[#0c0c0c] border border-white/10">
          <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
            Total Ledger Assets
          </span>
          <div className="text-xl font-bold text-cyan-400 font-mono mt-1">
            {formatGBP(totalAssets)}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-[#0c0c0c] border border-white/10">
          <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
            Total Ledger Liabilities
          </span>
          <div className="text-xl font-bold text-amber-400 font-mono mt-1">
            {formatGBP(totalLiabilities)}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-[#0c0c0c] border border-white/10">
          <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
            Capital & Reserves (Equity)
          </span>
          <div className="text-xl font-bold text-purple-400 font-mono mt-1">
            {formatGBP(totalEquity)}
          </div>
        </div>
      </div>

      {/* View Switcher Tabs */}
      <div className="flex items-center space-x-3 border-b border-white/10 pb-3">
        <button
          onClick={() => setActiveTab("accounts")}
          className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-mono font-medium transition-colors ${
            activeTab === "accounts"
              ? "bg-white text-black"
              : "bg-[#0c0c0c] border border-white/10 text-neutral-400 hover:text-white"
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Nominal Accounts ({filteredAccounts.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("journals")}
          className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-mono font-medium transition-colors ${
            activeTab === "journals"
              ? "bg-white text-black"
              : "bg-[#0c0c0c] border border-white/10 text-neutral-400 hover:text-white"
          }`}
        >
          <FileSpreadsheet className="w-3.5 h-3.5" />
          <span>Posted Journals ({entityJournals.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("spreadsheet")}
          className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-mono font-medium transition-colors ${
            activeTab === "spreadsheet"
              ? "bg-emerald-400 text-black font-semibold"
              : "bg-[#0c0c0c] border border-white/10 text-neutral-400 hover:text-white"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Statement Ingestion Spreadsheet</span>
        </button>
      </div>

      {activeTab === "accounts" && (
        <div className="space-y-4">
          {/* Filter & Search Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
              {[
                { id: "all", label: "All Accounts" },
                { id: "FixedAsset", label: "Fixed Assets (1000)" },
                { id: "CurrentAsset", label: "Current Assets (2000)" },
                { id: "CurrentLiability", label: "Liabilities (3000)" },
                { id: "Equity", label: "Equity (4000)" },
                { id: "Revenue", label: "Turnover (5000)" },
                { id: "OperatingExpense", label: "Expenses (7000)" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setSelectedClass(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors min-h-[36px] ${
                    selectedClass === tab.id
                      ? "bg-white/20 text-white border border-white/30"
                      : "bg-[#0c0c0c] border border-white/10 text-neutral-400 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search code or account name..."
                className="pl-9 pr-4 py-2 rounded-xl bg-[#0c0c0c] border border-white/10 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-white/40 w-full sm:w-64 font-mono min-h-[38px]"
              />
            </div>
          </div>

          {/* Mobile Nominal Accounts Cards (< md) */}
          <div className="md:hidden space-y-2.5">
            {filteredAccounts.length === 0 ? (
              <div className="text-center py-12 px-4 rounded-2xl border border-white/10 bg-[#0c0c0c]">
                <BookOpen className="w-8 h-8 text-neutral-600 mx-auto mb-2" />
                <h3 className="text-sm font-semibold text-white">No accounts match query</h3>
                <p className="text-xs text-neutral-400 mt-1 max-w-sm mx-auto">
                  Try adjusting your search terms or classification filters.
                </p>
              </div>
            ) : (
              filteredAccounts.map((acct) => (
                <div
                  key={acct.code}
                  className="p-3.5 rounded-xl bg-[#0c0c0c] border border-white/10 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono font-bold text-white text-xs bg-white/10 px-2 py-0.5 rounded border border-white/15">
                        {acct.code}
                      </span>
                      <span className="font-semibold text-xs text-white">
                        {acct.name}
                      </span>
                    </div>
                    <span
                      className={`text-[9px] font-mono px-2 py-0.5 rounded border ${getClassBadge(
                        acct.classification
                      )}`}
                    >
                      {acct.classification}
                    </span>
                  </div>
                  {acct.description && (
                    <p className="text-[11px] text-neutral-400 line-clamp-2">
                      {acct.description}
                    </p>
                  )}
                  <div className="flex items-center justify-between pt-1 border-t border-white/[0.06] text-xs font-mono">
                    <span className="text-[10px] text-neutral-500">
                      Tax: {acct.defaultTaxType}
                    </span>
                    <div className="text-right">
                      <span className="text-xs font-bold text-white">
                        {formatGBP(acct.balance)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop Nominal Accounts Table (>= md) */}
          <div className="hidden md:block overflow-x-auto rounded-2xl border border-white/10 bg-[#0c0c0c]">
            {filteredAccounts.length === 0 ? (
              <div className="text-center py-16 px-4">
                <BookOpen className="w-10 h-10 text-neutral-600 mx-auto mb-3" />
                <h3 className="text-base font-semibold text-white">No accounts match query</h3>
                <p className="text-xs text-neutral-400 mt-1 max-w-sm mx-auto">
                  Try adjusting your search terms or classification filters.
                </p>
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-white/[0.03] border-b border-white/10 text-neutral-400 font-mono text-[10px] uppercase">
                  <tr>
                    <th className="p-3.5">Code</th>
                    <th className="p-3.5">Account Name</th>
                    <th className="p-3.5">Classification</th>
                    <th className="p-3.5">Default Tax Type</th>
                    <th className="p-3.5">Statutory Description</th>
                    <th className="p-3.5 text-right">Ledger Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredAccounts.map((acct) => (
                    <tr key={acct.code} className="hover:bg-white/[0.02] transition-colors">
                      <td className="p-3.5 font-mono font-bold text-white whitespace-nowrap">
                        {acct.code}
                      </td>
                      <td className="p-3.5 font-semibold text-neutral-200 whitespace-nowrap">
                        {acct.name}
                      </td>
                      <td className="p-3.5 whitespace-nowrap">
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded border ${getClassBadge(
                            acct.classification
                          )}`}
                        >
                          {acct.classification}
                        </span>
                      </td>
                      <td className="p-3.5 font-mono text-neutral-400 text-[11px] whitespace-nowrap">
                        {acct.defaultTaxType}
                      </td>
                      <td className="p-3.5 text-neutral-400 text-xs max-w-sm truncate">
                        {acct.description}
                      </td>
                      <td className="p-3.5 text-right font-mono font-bold text-white whitespace-nowrap">
                        {formatGBP(acct.balance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {activeTab === "journals" && (
        <div className="space-y-4">
          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0c0c0c]">
            {entityJournals.length === 0 ? (
              <div className="text-center py-16 px-4">
                <FileSpreadsheet className="w-10 h-10 text-neutral-600 mx-auto mb-3" />
                <h3 className="text-base font-semibold text-white">No manual journals recorded</h3>
                <p className="text-xs text-neutral-400 mt-1 max-w-sm mx-auto">
                  Click &quot;Post Manual Journal&quot; above to record year-end adjustments, accruals, or asset reclassifications.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-white/10">
                {entityJournals.map((j) => (
                  <div key={j.id} className="p-5 hover:bg-white/[0.01] transition-colors">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
                      <div className="flex items-center space-x-3">
                        <span className="font-mono text-xs font-bold text-white px-2 py-0.5 rounded bg-white/10 border border-white/10">
                          {j.docNumber}
                        </span>
                        <span className="text-xs text-neutral-400 font-mono">{j.date}</span>
                        <span className="text-xs font-medium text-neutral-200">{j.narration}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                          POSTED
                        </span>
                        <span className="text-xs font-mono font-bold text-white">
                          Total: {formatGBP(j.totalDebit)}
                        </span>
                        <button
                          onClick={() => deleteJournal(j.id)}
                          title={`Delete journal ${j.docNumber}`}
                          aria-label={`Delete journal ${j.docNumber}`}
                          className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 transition-colors inline-flex items-center justify-center min-h-[32px] min-w-[32px]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/5 bg-black/40 overflow-x-auto">
                      <table className="w-full text-left text-xs font-mono">
                        <thead className="bg-white/[0.02] border-b border-white/5 text-[10px] text-neutral-400 uppercase">
                          <tr>
                            <th className="p-2.5">Account Code</th>
                            <th className="p-2.5">Description</th>
                            <th className="p-2.5 text-right">Debit (£)</th>
                            <th className="p-2.5 text-right">Credit (£)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {j.lines.map((l) => (
                            <tr key={l.id}>
                              <td className="p-2.5 text-neutral-300 font-semibold">{l.accountCode}</td>
                              <td className="p-2.5 text-neutral-400">{l.description}</td>
                              <td className="p-2.5 text-right text-cyan-400">
                                {l.debit > 0 ? formatGBP(l.debit) : "—"}
                              </td>
                              <td className="p-2.5 text-right text-amber-400">
                                {l.credit > 0 ? formatGBP(l.credit) : "—"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "spreadsheet" && (
        <SpreadsheetLedger />
      )}

      {/* Manual Journal Modal */}
      {isJournalModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150"
          onClick={() => setIsJournalModalOpen(false)}
        >
          <div
            className="relative w-full max-w-lg rounded-2xl bg-[#0c0c0c] border border-white/10 p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 className="text-lg font-semibold text-white">Post Manual Journal Voucher</h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Balanced double-entry journal for {activeEntity.name}
                </p>
              </div>
              <button
                onClick={() => setIsJournalModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10 text-neutral-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitJournal} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                    Journal Date
                  </label>
                  <input
                    type="date"
                    required
                    value={journalDate}
                    onChange={(e) => setJournalDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black border border-white/10 text-xs text-white focus:outline-none focus:border-white/40 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                    Voucher Ref (Optional)
                  </label>
                  <input
                    type="text"
                    value={journalDocNumber}
                    onChange={(e) => setJournalDocNumber(e.target.value)}
                    placeholder="e.g. MJ-2026-003"
                    className="w-full px-3 py-2 rounded-xl bg-black border border-white/10 text-xs text-white focus:outline-none focus:border-white/40 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                  Journal Narration / Statutory Reason
                </label>
                <input
                  type="text"
                  required
                  value={journalNarration}
                  onChange={(e) => setJournalNarration(e.target.value)}
                  placeholder="e.g. Property management fee accrual or asset transfer"
                  className="w-full px-3 py-2 rounded-xl bg-black border border-white/10 text-xs text-white focus:outline-none focus:border-white/40"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-cyan-400 mb-1">
                    Debit Account (DR)
                  </label>
                  <select
                    value={debitCode}
                    onChange={(e) => setDebitCode(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black border border-white/10 text-xs text-white focus:outline-none focus:border-white/40 font-mono"
                  >
                    {accounts.map((a) => (
                      <option key={a.code} value={a.code} className="bg-neutral-900 text-white">
                        {a.code} - {a.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase text-amber-400 mb-1">
                    Credit Account (CR)
                  </label>
                  <select
                    value={creditCode}
                    onChange={(e) => setCreditCode(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black border border-white/10 text-xs text-white focus:outline-none focus:border-white/40 font-mono"
                  >
                    {accounts.map((a) => (
                      <option key={a.code} value={a.code} className="bg-neutral-900 text-white">
                        {a.code} - {a.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                  Journal Amount (£ GBP)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={journalAmount}
                  onChange={(e) => setJournalAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-3 py-2 rounded-xl bg-black border border-white/10 text-sm font-mono text-white focus:outline-none focus:border-white/40"
                />
              </div>

              {/* Double-entry balance preview */}
              <div className="p-3 rounded-xl bg-black/60 border border-white/5 space-y-2 font-mono text-xs">
                <div className="flex items-center justify-between text-neutral-400">
                  <span>Debit Total:</span>
                  <span className="text-cyan-400 font-bold">
                    £{parseFloat(journalAmount || "0").toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex items-center justify-between text-neutral-400">
                  <span>Credit Total:</span>
                  <span className="text-amber-400 font-bold">
                    £{parseFloat(journalAmount || "0").toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex items-center space-x-1.5 text-emerald-400 text-[11px] pt-1 border-t border-white/5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Double-entry verified (DR = CR)</span>
                </div>
              </div>

              {debitCode === creditCode && (
                <div className="flex items-center space-x-2 text-rose-400 text-xs p-2 rounded-lg bg-rose-500/10 border border-rose-500/20">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Debit and Credit accounts must be distinct nominal codes.</span>
                </div>
              )}

              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsJournalModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-white/10 text-xs font-mono text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={debitCode === creditCode || !journalAmount || parseFloat(journalAmount) <= 0}
                  className="px-4 py-2 rounded-xl bg-white text-black hover:bg-neutral-200 text-xs font-semibold font-mono transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Post Journal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
