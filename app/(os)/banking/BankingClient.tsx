"use client";

import React, { useState, useEffect } from "react";
import { useAccounting } from "@/lib/store";
import { formatGBP } from "@/lib/accounting/doubleEntryEngine";
import {
  Landmark,
  CheckCircle2,
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  RefreshCw,
  Sparkles,
  Search,
  Plus,
  X,
} from "lucide-react";

export default function BankingPage() {
  const {
    activeEntity,
    bankAccounts,
    bankFeed,
    reconcileFeedTransaction,
    createBankTransaction,
    accounts,
  } = useAccounting();

  const [activeTab, setActiveTab] = useState<"all" | "unreconciled" | "reconciled">("unreconciled");
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New Transaction Form State
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState<number>(0);
  const [txType, setTxType] = useState<"credit" | "debit">("credit");
  const [selectedBankId, setSelectedBankId] = useState("");

  const entityBankAccounts = bankAccounts.filter((b) => b.entityId === activeEntity.id);
  const totalCash = entityBankAccounts.reduce((sum, b) => sum + b.balance, 0);

  useEffect(() => {
    if (entityBankAccounts.length > 0 && !selectedBankId) {
      setSelectedBankId(entityBankAccounts[0].id);
    }
  }, [entityBankAccounts, selectedBankId]);

  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [isModalOpen]);

  const handleCreateTx = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || amount <= 0) return;

    createBankTransaction({
      bankAccountId: selectedBankId || entityBankAccounts[0]?.id || "bank_1",
      entityId: activeEntity.id,
      date: new Date().toISOString().split("T")[0],
      description,
      amount: txType === "credit" ? Math.abs(amount) : -Math.abs(amount),
      type: txType,
      status: "unreconciled",
      suggestedAccountCode: txType === "credit" ? "5000" : "7020",
      confidenceScore: 0.95,
    });

    setIsModalOpen(false);
    setDescription("");
    setAmount(0);
  };

  const entityFeed = bankFeed.filter((tx) => tx.entityId === activeEntity.id);
  const filteredFeed = entityFeed.filter((tx) => {
    if (activeTab === "unreconciled" && tx.status !== "unreconciled") return false;
    if (activeTab === "reconciled" && tx.status !== "reconciled") return false;
    if (searchQuery && !tx.description.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const unreconciledCount = entityFeed.filter((tx) => tx.status === "unreconciled").length;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header & Accounts Overview */}
      <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 rounded-2xl bg-[#0c0c0c] border border-white/10 hud-panel">
        <span className="hud-bracket hud-bracket-tl" />
        <span className="hud-bracket hud-bracket-tr" />
        <span className="hud-bracket hud-bracket-bl" />
        <span className="hud-bracket hud-bracket-br" />
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              Live Bank Ingestion & Treasury Matching
            </span>
            <span className="text-xs text-neutral-400 font-mono">
              Open Banking API
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-cinzel font-bold tracking-tight text-white mt-1">
            Bank Feeds & Treasury
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5 font-sans">
            Real-time multi-account double-entry ledger for {activeEntity.name}
          </p>
        </div>

        <div className="flex items-center space-x-4">
          <div className="text-right flex items-center md:flex-col md:items-end justify-between">
            <span className="text-xs text-neutral-400 font-mono">Consolidated Cash</span>
            <span className="text-2xl sm:text-3xl font-bold text-emerald-400 font-mono">
              {formatGBP(totalCash)}
            </span>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-1.5 px-3.5 py-2.5 rounded-xl bg-white text-black font-semibold text-xs hover:bg-neutral-200 transition-all shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Record Transaction</span>
          </button>
        </div>
      </div>

      {/* Bank Account Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {entityBankAccounts.map((acct) => (
          <div
            key={acct.id}
            className="relative p-5 rounded-xl bg-[#0c0c0c] border border-white/10 flex flex-col justify-between hud-panel"
          >
            <span className="hud-bracket hud-bracket-tl !w-1.5 !h-1.5" />
            <span className="hud-bracket hud-bracket-br !w-1.5 !h-1.5" />
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-neutral-300 border border-white/10">
                  {acct.bankName}
                </span>
                <Landmark className="w-4 h-4 text-emerald-400" />
              </div>
              <h3 className="font-cinzel font-bold text-sm text-white">{acct.name}</h3>
              <div className="mt-2 text-xs font-mono text-neutral-400 space-x-2">
                <span>SC: {acct.sortCode}</span>
                <span>•</span>
                <span>AN: {acct.accountNumber}</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between font-mono">
              <span className="text-xs text-neutral-400">Available:</span>
              <span className="text-xl font-bold text-white">
                {formatGBP(acct.balance)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Feed Filters & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-1 p-1 bg-[#0c0c0c] rounded-xl border border-white/10 self-start">
          <button
            onClick={() => setActiveTab("unreconciled")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center space-x-1.5 ${
              activeTab === "unreconciled"
                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            <span>Unreconciled</span>
            {unreconciledCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-emerald-400 text-black text-[10px] font-bold">
                {unreconciledCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("reconciled")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeTab === "reconciled"
                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            Reconciled
          </button>
          <button
            onClick={() => setActiveTab("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeTab === "all"
                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            All Transactions
          </button>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search bank description..."
            className="pl-9 pr-4 py-1.5 rounded-xl bg-[#0c0c0c] border border-white/10 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500/50 w-full sm:w-64"
          />
        </div>
      </div>

      {/* Mobile Feed Cards (< md) */}
      <div className="md:hidden space-y-3">
        {filteredFeed.length === 0 ? (
          <div className="p-8 text-center text-neutral-400 text-xs rounded-2xl border border-white/10 bg-[#0c0c0c]">
            No bank transactions found matching filter criteria.
          </div>
        ) : (
          filteredFeed.map((tx) => {
            const isCredit = tx.type === "credit";
            const isReconciled = tx.status === "reconciled";
            const suggestedNominal = accounts.find(
              (a) => a.code === tx.suggestedAccountCode
            );

            return (
              <div
                key={tx.id}
                className="p-4 rounded-xl bg-[#0c0c0c] border border-white/10 space-y-3 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-neutral-400">
                    {tx.date}
                  </span>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded font-medium ${
                      isReconciled
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                        : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                    }`}
                  >
                    {tx.status.toUpperCase()}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <div className="font-medium text-sm text-white leading-snug">
                    {tx.description}
                  </div>
                  <div
                    className={`text-right font-mono font-bold text-base whitespace-nowrap flex-shrink-0 ${
                      isCredit ? "text-emerald-400" : "text-neutral-200"
                    }`}
                  >
                    {formatGBP(tx.amount)}
                  </div>
                </div>

                {/* Match Suggestion */}
                <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-xs">
                  {isReconciled ? (
                    <span className="text-[11px] text-neutral-400 font-mono flex items-center space-x-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      <span>Matched to General Ledger</span>
                    </span>
                  ) : tx.suggestedAccountCode ? (
                    <div className="flex items-center space-x-2 min-w-0">
                      <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-mono truncate">
                        <Sparkles className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate">
                          {tx.suggestedAccountCode} - {suggestedNominal?.name || "Expense"}
                        </span>
                      </span>
                      <span className="text-[10px] text-neutral-400 font-mono flex-shrink-0">
                        {Math.round((tx.confidenceScore || 0.9) * 100)}%
                      </span>
                    </div>
                  ) : (
                    <span className="text-neutral-500 text-[11px]">Unmapped</span>
                  )}
                </div>

                {!isReconciled && (
                  <button
                    onClick={() =>
                      reconcileFeedTransaction(
                        tx.id,
                        tx.suggestedAccountCode || "7010"
                      )
                    }
                    className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs transition-colors shadow-sm flex items-center justify-center min-h-[44px]"
                  >
                    Confirm & Post to Ledger
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Reconciliation Table (>= md) */}
      <div className="hidden md:block overflow-x-auto rounded-2xl border border-white/10 bg-[#0c0c0c]">
        <table className="w-full text-left text-xs min-w-[850px]">
          <thead className="bg-[#16231d] border-b border-white/10 text-neutral-400 font-mono text-[10px] uppercase">
            <tr>
              <th className="p-3.5 whitespace-nowrap w-24">Date</th>
              <th className="p-3.5 min-w-[220px]">Transaction Description</th>
              <th className="p-3.5 text-right whitespace-nowrap w-32">Inflow / Outflow</th>
              <th className="p-3.5 min-w-[260px]">Double-Entry Match / Suggestion</th>
              <th className="p-3.5 text-center whitespace-nowrap w-28">Status</th>
              <th className="p-3.5 text-right whitespace-nowrap w-36">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filteredFeed.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-neutral-400 text-xs">
                  No bank transactions found matching filter criteria.
                </td>
              </tr>
            ) : (
              filteredFeed.map((tx) => {
                const isCredit = tx.type === "credit";
                const isReconciled = tx.status === "reconciled";
                const suggestedNominal = accounts.find(
                  (a) => a.code === tx.suggestedAccountCode
                );

                return (
                  <tr key={tx.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="p-3.5 font-mono text-neutral-400 whitespace-nowrap">
                      {tx.date}
                    </td>
                    <td className="p-3.5 font-medium text-white max-w-sm">
                      {tx.description}
                    </td>
                    <td
                      className={`p-3.5 text-right font-mono font-bold whitespace-nowrap ${
                        isCredit ? "text-emerald-400" : "text-neutral-200"
                      }`}
                    >
                      {formatGBP(tx.amount)}
                    </td>
                    <td className="p-3.5">
                      {isReconciled ? (
                        <span className="text-[11px] text-neutral-400 font-mono flex items-center space-x-1 whitespace-nowrap">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Matched to General Ledger</span>
                        </span>
                      ) : tx.suggestedAccountCode ? (
                        <div className="flex items-center space-x-2">
                          <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-mono whitespace-nowrap">
                            <Sparkles className="w-3 h-3 flex-shrink-0" />
                            <span>
                              {tx.suggestedAccountCode} - {suggestedNominal?.name || "Expense"}
                            </span>
                          </div>
                          <span className="text-[10px] text-neutral-400 font-mono whitespace-nowrap">
                            {Math.round((tx.confidenceScore || 0.9) * 100)}% match
                          </span>
                        </div>
                      ) : (
                        <span className="text-neutral-500 text-[11px]">Unmapped</span>
                      )}
                    </td>
                    <td className="p-3.5 text-center whitespace-nowrap">
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                          isReconciled
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                            : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                        }`}
                      >
                        {tx.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-3.5 text-right whitespace-nowrap">
                      {!isReconciled ? (
                        <button
                          onClick={() =>
                            reconcileFeedTransaction(
                              tx.id,
                              tx.suggestedAccountCode || "7010"
                            )
                          }
                          className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs transition-colors shadow-sm whitespace-nowrap min-h-[36px]"
                        >
                          Confirm & Post
                        </button>
                      ) : (
                        <span className="text-neutral-500 text-xs font-mono">Locked</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {/* Record Bank Transaction Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto p-5 sm:p-6 rounded-2xl bg-[#0c0c0c] border border-white/15 shadow-2xl resend-card space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="font-cinzel font-bold text-base sm:text-lg text-white">Record Bank Transaction</h3>
                <p className="text-xs text-neutral-400">Manual statement ingestion & feed sync</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-white/5 min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTx} className="space-y-4">
              <div>
                <label className="text-xs font-mono text-neutral-300 block mb-1">
                  Destination Bank Account
                </label>
                <select
                  value={selectedBankId}
                  onChange={(e) => setSelectedBankId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.05] border border-white/10 text-white text-xs focus:outline-none"
                >
                  {entityBankAccounts.map((b) => (
                    <option key={b.id} value={b.id} className="bg-neutral-900 text-white">
                      {b.bankName} - {b.name} ({b.accountNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-mono text-neutral-300 block mb-1">
                  Transaction Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTxType("credit")}
                    className={`py-2 rounded-xl text-xs font-mono border transition-all ${
                      txType === "credit"
                        ? "bg-white text-black border-white font-bold"
                        : "bg-white/5 border-white/10 text-neutral-400"
                    }`}
                  >
                    + Money In (Receipt)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTxType("debit")}
                    className={`py-2 rounded-xl text-xs font-mono border transition-all ${
                      txType === "debit"
                        ? "bg-white text-black border-white font-bold"
                        : "bg-white/5 border-white/10 text-neutral-400"
                    }`}
                  >
                    - Money Out (Payment)
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-mono text-neutral-300 block mb-1">
                  Description / Payee
                </label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Tenant Rent Transfer, Direct Debit, Supplier Settlement"
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.05] border border-white/10 text-white text-xs placeholder-neutral-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-mono text-neutral-300 block mb-1">
                  Amount (&pound; GBP)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={amount || ""}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  placeholder="0.00"
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.05] border border-white/10 text-white text-xs font-mono focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-white text-black font-semibold text-xs hover:bg-neutral-200 transition-all shadow-sm"
                >
                  Save to Feed
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
