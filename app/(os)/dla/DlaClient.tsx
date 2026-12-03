"use client";

import React, { useState, useEffect } from "react";
import { useAccounting } from "@/lib/store";
import { formatGBP } from "@/lib/accounting/doubleEntryEngine";
import { generateDLAStatementPDF } from "@/lib/accounting/pdfEngine";
import GeneratedPdfPreviewModal, { PreviewPdfPayload } from "@/components/shared/GeneratedPdfPreviewModal";
import {
  UserCheck,
  ShieldCheck,
  AlertTriangle,
  Plus,
  Download,
  ArrowUpRight,
  ArrowDownLeft,
  X,
  Trash2,
} from "lucide-react";

export default function DLAPage() {
  const { activeEntity, dlaEntries, createDLAEntry, updateDLAEntry, deleteDLAEntry } = useAccounting();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<(typeof dlaEntries)[number] | null>(null);
  const [generatedPdfPreview, setGeneratedPdfPreview] = useState<PreviewPdfPayload | null>(null);

  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [isModalOpen]);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState(0);
  const [type, setType] = useState<"injection" | "repayment" | "personal_expense_paid">("injection");

  const entityDla = dlaEntries.filter((e) => e.entityId === activeEntity.id);
  const currentBalance = entityDla.slice(-1)[0]?.runningBalance || 0;
  const isHealthy = currentBalance >= 0;
  const isSoleTrader =
    activeEntity.entityType !== "spv_property" &&
    (activeEntity.companyNumber.toUpperCase().includes("SOLE") ||
      (!activeEntity.legalName.toUpperCase().includes("LIMITED") &&
        !activeEntity.legalName.toUpperCase().includes("LTD")));

  const handlePostDla = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || amount <= 0) return;

    createDLAEntry({
      entityId: activeEntity.id,
      date: new Date().toISOString().split("T")[0],
      description,
      type,
      amount: Number(amount),
      direction:
        type === "injection" || type === "personal_expense_paid"
          ? "inflow_to_company"
          : "outflow_to_director",
      reference: `DLA-TX-${Date.now().toString().slice(-4)}`,
    });

    setIsModalOpen(false);
    setDescription("");
    setAmount(0);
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
              {isSoleTrader ? "Owner Capital & Drawings (Code 3200)" : "Equity & Director Capital Ledger"}
            </span>
            <span className="text-xs text-neutral-400 font-mono">
              {isSoleTrader ? "HMRC Non-Taxable Capital" : "CTA 2010 Section 455"}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-cinzel font-bold tracking-tight text-white mt-1">
            {isSoleTrader ? "Owner Capital & Drawings" : "Director's Loan Account (DLA)"}
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5 font-sans">
            {isSoleTrader
              ? `Personal funds introduced & cash drawings excluded from taxable profit for ${activeEntity.name}`
              : `Director capital injections, tax-free loan repayments & Section 455 tax compliance for ${activeEntity.name}`}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
          <button
            onClick={() => {
              const res = generateDLAStatementPDF(entityDla, activeEntity, { previewOnly: true });
              setGeneratedPdfPreview({
                blobUrl: res.blobUrl,
                fileName: res.fileName,
                subtitle: `${activeEntity.legalName} • Preview before saving`,
              });
            }}
            className="flex items-center justify-center space-x-1.5 px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/10 text-xs font-mono transition-colors min-h-[44px]"
          >
            <Download className="w-3.5 h-3.5 text-neutral-400" />
            <span>Preview Statement PDF</span>
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center justify-center space-x-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs transition-colors shadow-sm min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>Record DLA Entry</span>
          </button>
        </div>
      </div>

      {/* DLA Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Net Running Balance */}
        <div className="p-5 rounded-xl bg-[#0c0c0c] border border-white/10 flex flex-col justify-between">
          <div className="flex items-center justify-between text-neutral-400 text-xs">
            <span className="font-mono uppercase tracking-wider text-[10px]">
              Current DLA Balance
            </span>
            <UserCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="my-3">
            <div
              className={`text-3xl font-bold font-mono ${
                isHealthy ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {formatGBP(currentBalance)}
            </div>
            <div className="text-xs text-neutral-300 mt-1">
              {isHealthy
                ? `Company owes Director (${activeEntity.primaryDirector})`
                : "Director Overdrawn (Section 455 Alert!)"}
            </div>
          </div>
          <div className="text-[11px] text-neutral-400 border-t border-white/10 pt-2">
            {isHealthy
              ? "Tax-free extraction available via company bank transfer."
              : "Must be settled within 9 months of year-end to avoid 33.75% tax."}
          </div>
        </div>

        {/* Section 455 Tax Monitor */}
        <div className="p-5 rounded-xl bg-[#0c0c0c] border border-white/10 flex flex-col justify-between">
          <div className="flex items-center justify-between text-neutral-400 text-xs">
            <span className="font-mono uppercase tracking-wider text-[10px]">
              HMRC Section 455 Status
            </span>
            {isHealthy ? (
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-400" />
            )}
          </div>
          <div className="my-3">
            <div className="text-2xl font-bold text-white font-mono">
              {isHealthy ? "COMPLIANT (0.00% S455)" : "33.75% PENALTY AT RISK"}
            </div>
            <div className="text-xs text-neutral-300 mt-1">
              {isHealthy
                ? "Zero overdrawn balance. No HMRC S455 corporation tax charge."
                : "Overdrawn director loan attracts 33.75% temporary tax charge."}
            </div>
          </div>
          <div className="text-[11px] text-neutral-400 border-t border-white/10 pt-2">
            CTA / FRS 102 statutory director disclosure requirement.
          </div>
        </div>

        {/* Total Historical Injections */}
        <div className="p-5 rounded-xl bg-[#0c0c0c] border border-white/10 flex flex-col justify-between">
          <div className="flex items-center justify-between text-neutral-400 text-xs">
            <span className="font-mono uppercase tracking-wider text-[10px]">
              Cumulative Capital Injected
            </span>
            <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="my-3">
            <div className="text-2xl font-bold text-white font-mono">
              {formatGBP(
                entityDla
                  .filter((e) => e.direction === "inflow_to_company")
                  .reduce((s, e) => s + e.amount, 0)
              )}
            </div>
            <div className="text-xs text-neutral-400 mt-1">
              Equity loans introduced by director since incorporation
            </div>
          </div>
          <div className="text-[11px] text-neutral-400 border-t border-white/10 pt-2">
            Repayable tax-free before dividend distributions.
          </div>
        </div>
      </div>

      {/* DLA Ledger Table */}
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0c0c0c]">
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <h2 className="text-sm font-bold text-white">Statutory DLA Transaction Log</h2>
          <span className="text-xs font-mono text-neutral-400">
            {entityDla.length} Transactions Recorded
          </span>
        </div>
        {/* Mobile DLA Cards (< md) */}
        <div className="md:hidden divide-y divide-white/5 p-3 space-y-3">
          {entityDla.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <div className="font-cinzel text-sm text-neutral-300 font-bold">No Director Loan transactions recorded</div>
              <p className="text-xs text-neutral-500 max-w-sm mx-auto">Record initial seed funding introduced by the director or tax-free capital repayments.</p>
              <button onClick={() => setIsModalOpen(true)} className="px-3.5 py-2 rounded-xl bg-white text-black font-semibold text-xs hover:bg-neutral-200 transition-all shadow-sm mt-2 inline-flex items-center space-x-1 min-h-[44px]">
                <Plus className="w-3.5 h-3.5" />
                <span>Record DLA Entry</span>
              </button>
            </div>
          ) : (
            entityDla.map((entry) => {
              const isInflow = entry.direction === "inflow_to_company";
              return (
                <div
                  key={entry.id}
                  onClick={() => setEditingEntry(entry)}
                  className="p-3.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] cursor-pointer border border-white/5 space-y-2.5 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-neutral-400">{entry.date}</span>
                    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      <span className="font-mono text-[11px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        {entry.reference}
                      </span>
                      <button
                        onClick={() => deleteDLAEntry(entry.id)}
                        title="Delete DLA Entry"
                        aria-label={`Delete DLA entry ${entry.reference}`}
                        className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 transition-colors inline-flex items-center justify-center min-h-[32px] min-w-[32px]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="font-medium text-sm text-white">{entry.description}</div>
                  <div className="flex items-center justify-between pt-1 font-mono text-xs">
                    <div>
                      <span className="text-[10px] text-neutral-400 block uppercase">
                        {isInflow ? "Capital Injected" : "Repayment / Drawn"}
                      </span>
                      <span className={`font-bold ${isInflow ? "text-emerald-400" : "text-amber-400"}`}>
                        {formatGBP(entry.amount)}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-neutral-400 block uppercase">Running Balance</span>
                      <span className="font-bold text-white">{formatGBP(entry.runningBalance)}</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table (>= md) */}
        <div className="hidden md:block">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#16231d] border-b border-white/10 text-neutral-400 font-mono text-[10px] uppercase">
              <tr>
                <th className="p-3.5">Date</th>
                <th className="p-3.5">Reference</th>
                <th className="p-3.5">Transaction Description</th>
                <th className="p-3.5 text-right">Injected (Credit)</th>
                <th className="p-3.5 text-right">Repaid / Withdrawn (Debit)</th>
                <th className="p-3.5 text-right">Net Running Balance</th>
                <th className="p-3.5 text-right w-20">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {entityDla.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center space-y-2">
                    <div className="font-cinzel text-sm text-neutral-300 font-bold">No Director Loan transactions recorded</div>
                    <p className="text-xs text-neutral-500 max-w-sm mx-auto">Record initial seed funding introduced by the director or tax-free capital repayments.</p>
                    <button onClick={() => setIsModalOpen(true)} className="px-3.5 py-1.5 rounded-xl bg-white text-black font-semibold text-xs hover:bg-neutral-200 transition-all shadow-sm mt-2 inline-flex items-center space-x-1">
                      <Plus className="w-3.5 h-3.5" />
                      <span>Record DLA Entry</span>
                    </button>
                  </td>
                </tr>
              ) : (
                entityDla.map((entry) => {
                  const isInflow = entry.direction === "inflow_to_company";

                  return (
                    <tr
                      key={entry.id}
                      onClick={() => setEditingEntry(entry)}
                      className="hover:bg-white/[0.04] cursor-pointer transition-colors"
                    >
                      <td className="p-3.5 font-mono text-neutral-400 whitespace-nowrap">
                        {entry.date}
                      </td>
                      <td className="p-3.5 font-mono text-[11px] text-emerald-400 whitespace-nowrap">
                        {entry.reference}
                      </td>
                      <td className="p-3.5 font-medium text-white max-w-md">
                        {entry.description}
                      </td>
                      <td className="p-3.5 text-right font-mono font-medium text-emerald-400 whitespace-nowrap">
                        {isInflow ? formatGBP(entry.amount) : "-"}
                      </td>
                      <td className="p-3.5 text-right font-mono font-medium text-neutral-300 whitespace-nowrap">
                        {!isInflow ? formatGBP(entry.amount) : "-"}
                      </td>
                      <td className="p-3.5 text-right font-mono font-bold text-white whitespace-nowrap">
                        {formatGBP(entry.runningBalance)}
                      </td>
                      <td className="p-3.5 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => deleteDLAEntry(entry.id)}
                          title="Delete DLA Entry"
                          aria-label={`Delete DLA entry ${entry.reference}`}
                          className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 transition-colors inline-flex items-center justify-center min-h-[34px] min-w-[34px]"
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
      </div>

      {/* Record DLA Entry Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0c0c0c] border border-white/15 p-5 sm:p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div>
                <h3 className="text-base font-bold text-white">Record Director Loan Entry</h3>
                <p className="text-xs text-neutral-400">
                  Post to Nominal Code 3200 (DLA)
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

            <form onSubmit={handlePostDla} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-mono text-neutral-400 mb-1">
                  Movement Type
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white focus:outline-none"
                >
                  <option value="injection">
                    Capital Introduced (Director injected funds into company)
                  </option>
                  <option value="repayment">
                    Loan Repayment (Company repaid director personal account)
                  </option>
                  <option value="personal_expense_paid">
                    Business Expense Paid Personally by Director
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-neutral-400 mb-1">
                  Amount (£) *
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

              <div>
                <label className="block text-xs font-mono text-neutral-400 mb-1">
                  Description / Narrative *
                </label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Deposit funds injected for property purchase..."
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
                  Post Journal Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <GeneratedPdfPreviewModal
        pdf={generatedPdfPreview}
        onClose={() => setGeneratedPdfPreview(null)}
      />

      {/* Clickable Edit DLA / Owner Capital Entry Modal */}
      {editingEntry && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => setEditingEntry(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90dvh] flex flex-col rounded-2xl bg-[#0c0c0c] border border-white/15 shadow-2xl overflow-hidden"
          >
            <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between flex-shrink-0">
              <div>
                <span className="text-[10px] font-mono uppercase text-emerald-300">
                  {editingEntry.reference}
                </span>
                <h3 className="text-base font-bold text-white">
                  Edit {isSoleTrader ? "Owner Capital / Drawings" : "Director's Loan"} Entry
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingEntry(null)}
                className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-white/5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-3 text-xs">
              <div>
                <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={editingEntry.description}
                  onChange={(e) =>
                    setEditingEntry({ ...editingEntry, description: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={editingEntry.date}
                    onChange={(e) => setEditingEntry({ ...editingEntry, date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                    Amount (£)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editingEntry.amount}
                    onChange={(e) =>
                      setEditingEntry({ ...editingEntry, amount: Number(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-xs font-mono text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                    Direction
                  </label>
                  <select
                    value={editingEntry.direction}
                    onChange={(e) =>
                      setEditingEntry({
                        ...editingEntry,
                        direction: e.target.value as "inflow_to_company" | "outflow_to_director",
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none"
                  >
                    <option value="inflow_to_company">Capital Injected (Inflow)</option>
                    <option value="outflow_to_director">Repayment / Drawing (Outflow)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-neutral-400 mb-1">
                    Reference
                  </label>
                  <input
                    type="text"
                    value={editingEntry.reference}
                    onChange={(e) =>
                      setEditingEntry({ ...editingEntry, reference: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-xs font-mono text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 sm:p-5 border-t border-white/10 flex items-center justify-between gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => {
                  deleteDLAEntry(editingEntry.id);
                  setEditingEntry(null);
                }}
                className="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-medium inline-flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingEntry(null)}
                  className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateDLAEntry(editingEntry.id, {
                      description: editingEntry.description,
                      date: editingEntry.date,
                      amount: editingEntry.amount,
                      direction: editingEntry.direction,
                      reference: editingEntry.reference,
                    });
                    setEditingEntry(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
