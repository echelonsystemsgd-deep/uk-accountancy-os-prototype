"use client";

import React, { useState, useEffect } from "react";
import { useAccounting } from "@/lib/store";
import { formatGBP } from "@/lib/accounting/doubleEntryEngine";
import { UK_BANKS } from "@/lib/accounting/ingestionAgent";
import { UKBankCode } from "@/lib/types/accounting";
import SpreadsheetLedger from "@/components/dashboard/SpreadsheetLedger";
import PdfImportModal from "@/components/shared/PdfImportModal";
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
  CreditCard,
  Building2,
  Cpu,
  UploadCloud,
  Trash2,
  Pencil,
  Check,
  Copy,
} from "lucide-react";

export default function BankingPage() {
  const {
    activeEntity,
    bankAccounts,
    addBankAccount,
    updateBankAccount,
    deleteBankAccount,
    syncStarlingAccounts,
    showToast,
    bankFeed,
    reconcileFeedTransaction,
    updateBankTransaction,
    deleteBankTransaction,
    createBankTransaction,
    accounts,
  } = useAccounting();

  const [detailTx, setDetailTx] = useState<(typeof bankFeed)[number] | null>(null);
  const [detailNominalCode, setDetailNominalCode] = useState("7030");

  const [activeTab, setActiveTab] = useState<"all" | "unreconciled" | "reconciled">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAddBankModalOpen, setIsAddBankModalOpen] = useState(false);
  const [isPdfImportOpen, setIsPdfImportOpen] = useState(false);

  // New Bank Form State
  const [newBankCode, setNewBankCode] = useState<UKBankCode>(
    activeEntity.entityType === "spv_property" ? "tide" : "starling"
  );
  const [newAccName, setNewAccName] = useState("");
  const [newSortCode, setNewSortCode] = useState("04-06-05");
  const [newAccNum, setNewAccNum] = useState("");
  const [newAccType, setNewAccType] = useState<"current" | "reserve" | "clearing">("current");
  const [newBalance, setNewBalance] = useState<number>(0);

  // New Transaction Form State
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState<number>(0);
  const [txType, setTxType] = useState<"credit" | "debit">("credit");
  const [selectedBankId, setSelectedBankId] = useState("");

  const entityBankAccounts = bankAccounts.filter((b) => b.entityId === activeEntity.id);
  const totalCash = entityBankAccounts.reduce((sum, b) => sum + b.balance, 0);

  // Bank account inline edit state
  const [editingBankId, setEditingBankId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editBalance, setEditBalance] = useState("");

  const startEditBank = (id: string, name: string, balance: number) => {
    setEditingBankId(id);
    setEditName(name);
    setEditBalance(String(balance));
  };

  const saveEditBank = () => {
    if (!editingBankId) return;
    const parsed = parseFloat(editBalance);
    updateBankAccount(editingBankId, {
      name: editName.trim() || "Bank Account",
      balance: isNaN(parsed) ? 0 : Number(parsed.toFixed(2)),
    });
    setEditingBankId(null);
  };

  // Starling live sync state
  const [isStarlingOpen, setIsStarlingOpen] = useState(false);
  const [starlingToken, setStarlingToken] = useState("");
  const [starlingDays, setStarlingDays] = useState(90);
  const [isSyncing, setIsSyncing] = useState(false);
  const [serverTokenConfigured, setServerTokenConfigured] = useState<boolean | null>(null);
  const [starlingError, setStarlingError] = useState("");

  useEffect(() => {
    if (!isStarlingOpen) return;
    setStarlingError("");
    fetch("/api/banking/starling", { method: "GET", credentials: "same-origin" })
      .then((r) => r.json())
      .then((d) => setServerTokenConfigured(Boolean(d?.serverTokenConfigured)))
      .catch(() => setServerTokenConfigured(false));
  }, [isStarlingOpen]);

  const handleStarlingSync = async () => {
    setIsSyncing(true);
    setStarlingError("");
    try {
      const res = await fetch("/api/banking/starling", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: starlingToken.trim() || undefined,
          daysBack: starlingDays,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setStarlingError(data?.error || `Starling sync failed (${res.status}).`);
        return;
      }
      if (!Array.isArray(data.accounts) || data.accounts.length === 0) {
        setStarlingError("Token accepted, but Starling returned no accounts.");
        return;
      }
      syncStarlingAccounts(data.accounts);
      setStarlingToken("");
      setIsStarlingOpen(false);
      setActiveTab("all");
    } catch (err: any) {
      setStarlingError(err?.message || "Could not reach Starling Bank.");
      showToast("Starling sync failed.", "error");
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    if (entityBankAccounts.length > 0 && !selectedBankId) {
      setSelectedBankId(entityBankAccounts[0].id);
    }
  }, [entityBankAccounts, selectedBankId]);

  useEffect(() => {
    if (isModalOpen || isAddBankModalOpen || isStarlingOpen) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [isModalOpen, isAddBankModalOpen, isStarlingOpen]);

  const handleAddBank = (e: React.FormEvent) => {
    e.preventDefault();
    const bankOpt = UK_BANKS.find((b) => b.code === newBankCode);
    addBankAccount({
      entityId: activeEntity.id,
      name: newAccName || `${bankOpt?.name || "UK"} Business Account`,
      bankName: bankOpt?.name || "UK Bank Plc",
      sortCode: newSortCode || bankOpt?.defaultSortCode || "00-00-00",
      accountNumber: newAccNum || "10000000",
      type: newAccType,
      balance: Number(newBalance) || 0,
      currency: "GBP",
    });
    setIsAddBankModalOpen(false);
    setNewAccName("");
    setNewAccNum("");
    setNewBalance(0);
  };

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
      <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-4 sm:p-6 rounded-2xl bg-[#0c0c0c] border border-white/10 hud-panel">
        <span className="hud-bracket hud-bracket-tl" />
        <span className="hud-bracket hud-bracket-tr" />
        <span className="hud-bracket hud-bracket-bl" />
        <span className="hud-bracket hud-bracket-br" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              Live Bank Ingestion & Treasury
            </span>
            <span className="text-[11px] text-neutral-400 font-mono">
              Open Banking API
            </span>
          </div>
          <h1 className="text-xl sm:text-3xl font-cinzel font-bold tracking-tight text-white mt-2">
            Bank Feeds & Treasury
          </h1>
          <p className="text-xs text-neutral-400 mt-1 font-sans">
            Real-time multi-account double-entry ledger for {activeEntity.name}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-5 pt-3 lg:pt-0 border-t border-white/10 lg:border-t-0 w-full lg:w-auto">
          <div className="flex items-baseline justify-between sm:flex-col sm:items-end gap-1">
            <span className="text-xs text-neutral-400 font-mono uppercase tracking-wider">Consolidated Cash</span>
            <span className="text-2xl sm:text-3xl font-bold text-emerald-400 font-mono">
              {formatGBP(totalCash)}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => setIsStarlingOpen(true)}
              className="col-span-2 sm:col-span-1 flex items-center justify-center space-x-1.5 px-3 py-2.5 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 text-violet-200 font-medium text-xs border border-violet-400/30 transition-all shadow-sm whitespace-nowrap min-h-[44px]"
            >
              <RefreshCw className="w-4 h-4 text-violet-300 flex-shrink-0" />
              <span>Sync Live Starling</span>
            </button>
            <button
              onClick={() => setIsPdfImportOpen(true)}
              className="col-span-2 sm:col-span-1 flex items-center justify-center space-x-1.5 px-3 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 font-medium text-xs border border-emerald-500/30 transition-all shadow-sm whitespace-nowrap min-h-[44px]"
            >
              <UploadCloud className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>Import Paid PDFs</span>
            </button>
            <button
              onClick={() => setIsAddBankModalOpen(true)}
              className="flex items-center justify-center space-x-1.5 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium text-xs border border-white/15 transition-all shadow-sm whitespace-nowrap min-h-[44px]"
            >
              <Landmark className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>Add UK Bank</span>
            </button>
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center justify-center space-x-1.5 px-3.5 py-2.5 rounded-xl bg-white text-black font-semibold text-xs hover:bg-neutral-200 transition-all shadow-sm whitespace-nowrap min-h-[44px]"
            >
              <Plus className="w-4 h-4 flex-shrink-0" />
              <span>Record Tx</span>
            </button>
          </div>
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
                <div className="flex items-center gap-1.5">
                  <Landmark className="w-4 h-4 text-emerald-400" />
                  <button
                    onClick={() => startEditBank(acct.id, acct.name, acct.balance)}
                    title={`Edit bank account: ${acct.name}`}
                    aria-label={`Edit bank account ${acct.name}`}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 border border-white/15 transition-colors inline-flex items-center justify-center min-h-[30px] min-w-[30px]"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => deleteBankAccount(acct.id)}
                    title={`Delete bank account: ${acct.name}`}
                    aria-label={`Delete bank account ${acct.name}`}
                    className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 transition-colors inline-flex items-center justify-center min-h-[30px] min-w-[30px]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              {editingBankId === acct.id ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    aria-label="Account name"
                    className="w-full px-3 py-2 rounded-lg bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                  />
                  <input
                    type="number"
                    step="0.01"
                    value={editBalance}
                    onChange={(e) => setEditBalance(e.target.value)}
                    aria-label="Account balance"
                    className="w-full px-3 py-2 rounded-lg bg-black border border-white/15 text-xs text-white font-mono focus:outline-none focus:border-emerald-500/50"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={saveEditBank}
                      className="flex-1 px-3 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold inline-flex items-center justify-center gap-1 min-h-[36px]"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Save</span>
                    </button>
                    <button
                      onClick={() => setEditingBankId(null)}
                      className="flex-1 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 text-xs min-h-[36px]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <h3 className="font-cinzel font-bold text-sm text-white">{acct.name}</h3>
              )}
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

      {/* Autonomous Spreadsheet Statement Ingestion */}
      <SpreadsheetLedger />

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
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-neutral-400">
                    {tx.date}
                  </span>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded font-medium ${
                        isReconciled
                          ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                          : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                      }`}
                    >
                      {tx.status.toUpperCase()}
                    </span>
                    <button
                      onClick={() => deleteBankTransaction(tx.id)}
                      title="Delete Transaction & Reverse Balance"
                      aria-label="Delete bank transaction"
                      className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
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
                  <tr
                    key={tx.id}
                    onClick={() => {
                      setDetailTx(tx);
                      setDetailNominalCode(
                        tx.matchedNominalCode || tx.suggestedAccountCode || (isCredit ? "5000" : "7030")
                      );
                    }}
                    className="hover:bg-white/[0.04] cursor-pointer transition-colors"
                  >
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
                    <td className="p-3.5 text-right whitespace-nowrap space-x-1.5">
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
                          Confirm &amp; Post
                        </button>
                      ) : (
                        <span className="text-neutral-500 text-xs font-mono mr-1">Reconciled</span>
                      )}
                      <button
                        onClick={() => deleteBankTransaction(tx.id)}
                        title="Delete Transaction & Reverse Balance"
                        aria-label="Delete bank transaction"
                        className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 transition-colors inline-flex items-center min-h-[36px] min-w-[36px] justify-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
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
      {/* Add Bank Account Modal */}
      {isAddBankModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="relative w-full max-w-md bg-[#0c0c0c] border border-white/15 rounded-2xl p-6 shadow-2xl space-y-4 hud-panel">
            <span className="hud-bracket hud-bracket-tl" />
            <span className="hud-bracket hud-bracket-tr" />
            <span className="hud-bracket hud-bracket-bl" />
            <span className="hud-bracket hud-bracket-br" />

            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center space-x-2">
                <Landmark className="w-5 h-5 text-emerald-400" />
                <h3 className="font-cinzel font-bold text-base text-white">Add UK Bank Account</h3>
              </div>
              <button
                onClick={() => setIsAddBankModalOpen(false)}
                className="p-1 text-neutral-400 hover:text-white rounded-lg hover:bg-white/5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddBank} className="space-y-3.5">
              <div>
                <label className="text-xs font-mono text-neutral-300 block mb-1">
                  Select UK Clearing Bank
                </label>
                <select
                  value={newBankCode}
                  onChange={(e) => {
                    const code = e.target.value as UKBankCode;
                    setNewBankCode(code);
                    const opt = UK_BANKS.find((b) => b.code === code);
                    if (opt) {
                      setNewSortCode(opt.defaultSortCode);
                      if (!newAccName) setNewAccName(`${opt.name} Business Account`);
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.05] border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-emerald-400"
                >
                  {UK_BANKS.map((b) => (
                    <option key={b.code} value={b.code}>
                      {b.name} ({b.clearingHouse})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-mono text-neutral-300 block mb-1">
                  Account Name / Ledger Label
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Tide Operating Account or Starling Reserve"
                  value={newAccName}
                  onChange={(e) => setNewAccName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.05] border border-white/10 text-white text-xs placeholder-neutral-500 focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-mono text-neutral-300 block mb-1">
                    Sort Code
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="XX-XX-XX"
                    value={newSortCode}
                    onChange={(e) => setNewSortCode(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.05] border border-white/10 text-white text-xs font-mono placeholder-neutral-500 focus:outline-none focus:border-emerald-400"
                  />
                </div>
                <div>
                  <label className="text-xs font-mono text-neutral-300 block mb-1">
                    Account Number
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="8 digits"
                    value={newAccNum}
                    onChange={(e) => setNewAccNum(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.05] border border-white/10 text-white text-xs font-mono placeholder-neutral-500 focus:outline-none focus:border-emerald-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-mono text-neutral-300 block mb-1">
                    Account Purpose
                  </label>
                  <select
                    value={newAccType}
                    onChange={(e) => setNewAccType(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.05] border border-white/10 text-white text-xs font-mono focus:outline-none"
                  >
                    <option value="current">Current / Operating</option>
                    <option value="reserve">Tax / Sinking Reserve</option>
                    <option value="clearing">Deposit / Escrow Clearing</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-mono text-neutral-300 block mb-1">
                    Initial Balance (£)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={newBalance || ""}
                    onChange={(e) => setNewBalance(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.05] border border-white/10 text-white text-xs font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsAddBankModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs transition-all shadow-sm"
                >
                  Add Bank Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Universal Multi-PDF Paid / Historic Import Modal */}
      <PdfImportModal
        isOpen={isPdfImportOpen}
        onClose={() => setIsPdfImportOpen(false)}
        defaultMode="bill"
      />

      {/* Starling Bank Live Sync Modal */}
      {isStarlingOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0c0c0c] border border-white/15 p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10">
              <div>
                <h3 className="text-base font-bold text-white">Sync Live Starling Bank</h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Pulls your real balance &amp; transactions into {activeEntity.name}
                </p>
              </div>
              <button
                onClick={() => setIsStarlingOpen(false)}
                className="p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-white/5 min-h-[40px] min-w-[40px] flex items-center justify-center"
                aria-label="Close Starling sync"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              className={`text-xs rounded-xl px-3 py-2.5 border ${
                serverTokenConfigured
                  ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-300"
                  : "bg-amber-500/10 border-amber-500/25 text-amber-200"
              }`}
            >
              {serverTokenConfigured === null
                ? "Checking for a saved Starling token on the server..."
                : serverTokenConfigured
                ? "✓ A Starling token is saved securely on the server. Just press Sync."
                : "No server token saved yet. Paste your Personal Access Token below (used once, never stored), or add STARLING_PERSONAL_ACCESS_TOKEN in Vercel."}
            </div>

            <div>
              <label className="block text-xs font-mono text-neutral-400 mb-1">
                Personal Access Token {serverTokenConfigured ? "(optional override)" : ""}
              </label>
              <input
                type="password"
                autoComplete="off"
                value={starlingToken}
                onChange={(e) => setStarlingToken(e.target.value)}
                placeholder="eyJhbGciOi..."
                className="w-full px-3 py-2 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-violet-400/50"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-neutral-400 mb-1">
                Transaction history to import
              </label>
              <select
                value={starlingDays}
                onChange={(e) => setStarlingDays(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white focus:outline-none"
              >
                <option value={30}>Last 30 days</option>
                <option value={90}>Last 90 days</option>
                <option value={180}>Last 6 months</option>
                <option value={365}>Last 12 months</option>
              </select>
            </div>

            {starlingError && (
              <div className="flex items-start gap-2 text-xs text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3 py-2.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{starlingError}</span>
              </div>
            )}

            <p className="text-[11px] text-neutral-500 leading-relaxed">
              Matching accounts (same sort code &amp; account number) have their balance updated; new
              transactions land in <span className="text-neutral-300">Unreconciled</span> for you to
              categorise. Re-syncing never duplicates transactions.
            </p>

            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setIsStarlingOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 text-xs font-medium min-h-[42px]"
              >
                Cancel
              </button>
              <button
                onClick={handleStarlingSync}
                disabled={isSyncing || (!serverTokenConfigured && !starlingToken.trim())}
                className="px-4 py-2.5 rounded-xl bg-violet-400 hover:bg-violet-300 text-black text-xs font-bold disabled:opacity-40 inline-flex items-center gap-1.5 min-h-[42px]"
              >
                <RefreshCw className={`w-4 h-4 ${isSyncing ? "animate-spin" : ""}`} />
                <span>{isSyncing ? "Syncing..." : "Sync Now"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clickable Bank Transaction Inspector & Re-Categorisation Modal */}
      {detailTx && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => setDetailTx(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-[#0c0c0c] border border-white/15 p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded">
                    {detailTx.status.toUpperCase()}
                  </span>
                  <span className="text-[11px] font-mono text-neutral-400">{detailTx.date}</span>
                </div>
                <h3 className="text-sm font-bold text-white mt-1.5 break-words">
                  {detailTx.description}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailTx(null)}
                className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-white/5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={detailTx.description}
                  onChange={(e) => setDetailTx({ ...detailTx, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={detailTx.date}
                    onChange={(e) => setDetailTx({ ...detailTx, date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                    Amount (£)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={detailTx.amount}
                    onChange={(e) =>
                      setDetailTx({
                        ...detailTx,
                        amount: Number(e.target.value) || 0,
                        type: Number(e.target.value) >= 0 ? "credit" : "debit",
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-xs font-mono text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                  Assign / Reconcile HMRC Nominal Code
                </label>
                <select
                  value={detailNominalCode}
                  onChange={(e) => setDetailNominalCode(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                >
                  {accounts.map((acc) => (
                    <option key={acc.code} value={acc.code}>
                      {acc.code} — {acc.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(
                    `${detailTx.date} | ${detailTx.description} | ${formatGBP(Math.abs(detailTx.amount))}`
                  );
                  showToast("Copied transaction details to clipboard.", "info");
                }}
                className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-neutral-200 inline-flex items-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    updateBankTransaction(detailTx.id, {
                      description: detailTx.description,
                      date: detailTx.date,
                      amount: detailTx.amount,
                      type: detailTx.type,
                      matchedNominalCode: detailNominalCode,
                      status: "reconciled",
                    });
                    setDetailTx(null);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold"
                >
                  Save &amp; Reconcile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteBankTransaction(detailTx.id);
                    setDetailTx(null);
                  }}
                  className="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30"
                  title="Delete transaction"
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
