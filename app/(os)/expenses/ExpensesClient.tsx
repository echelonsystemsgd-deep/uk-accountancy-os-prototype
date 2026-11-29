"use client";

import React, { useState, useEffect } from "react";
import { useAccounting } from "@/lib/store";
import { formatGBP } from "@/lib/accounting/doubleEntryEngine";
import { UKTaxType } from "@/lib/types/accounting";
import {
  CreditCard,
  Plus,
  CheckCircle2,
  Clock,
  Search,
  X,
  Building,
  UploadCloud,
} from "lucide-react";

export default function ExpensesPage() {
  const { activeEntity, bills, createBill, markBillPaid, accounts, properties } =
    useAccounting();

  const [activeTab, setActiveTab] = useState<"all" | "approved" | "paid">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [isModalOpen]);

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
      receiptName: "verified_receipt.pdf",
    });

    setIsModalOpen(false);
    setSupplierName("");
    setBillNumber("");
    setAmount(0);
    setDescription("");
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
              Purchase Ledger & Accounts Payable
            </span>
            <span className="text-xs text-neutral-400 font-mono">
              VAT Box 4 & 7
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-cinzel font-bold tracking-tight text-white mt-1">
            Supplier Bills & Expenses
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5 font-sans">
            Operational expenses, contractor costs & receipt tracking for {activeEntity.name}
          </p>
        </div>

        <div className="flex items-center space-x-4">
          <div className="text-right">
            <span className="text-xs text-neutral-400 font-mono">Outstanding AP</span>
            <div className="text-xl sm:text-2xl font-bold text-white font-mono">
              {formatGBP(totalPayable)}
            </div>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Record Bill</span>
          </button>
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

              {bill.status !== "paid" && (
                <div className="pt-2">
                  <button
                    onClick={() => markBillPaid(bill.id)}
                    className="w-full py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-medium transition-colors min-h-[44px] flex items-center justify-center shadow-sm"
                  >
                    Settle & Clear Bill
                  </button>
                </div>
              )}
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
                <tr key={bill.id} className="hover:bg-white/[0.02] transition-colors">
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
                  <td className="p-3.5 text-right whitespace-nowrap">
                    {bill.status !== "paid" ? (
                      <button
                        onClick={() => markBillPaid(bill.id)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-medium transition-colors min-h-[36px]"
                      >
                        Settle & Clear
                      </button>
                    ) : (
                      <span className="text-neutral-500 text-xs font-mono">Cleared</span>
                    )}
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

              <div className="grid grid-cols-2 gap-3">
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
    </div>
  );
}
