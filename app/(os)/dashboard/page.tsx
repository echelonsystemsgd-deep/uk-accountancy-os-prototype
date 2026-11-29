"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAccounting } from "@/lib/store";
import {
  formatGBP,
  computeProfitAndLoss,
  computeBalanceSheet,
  computeCT600Tax,
} from "@/lib/accounting/doubleEntryEngine";
import {
  TrendingUp,
  Landmark,
  Receipt,
  CreditCard,
  Building,
  ShieldAlert,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Plus,
  FileText,
  UserCheck,
} from "lucide-react";

export default function DashboardPage() {
  const {
    activeEntity,
    accounts,
    invoices,
    bills,
    bankAccounts,
    bankFeed,
    properties,
    dlaEntries,
    clearEntityData,
    resetEntitySampleData,
  } = useAccounting();

  const isSpv = activeEntity.entityType === "spv_property";

  // Financial Calculations
  const pnl = computeProfitAndLoss(accounts);
  const bs = computeBalanceSheet(accounts, pnl.netProfitBeforeTax);
  const tax = computeCT600Tax(
    activeEntity.id,
    pnl.turnover,
    pnl.costOfSales,
    pnl.operatingExpenses,
    isSpv ? 23400 : 0
  );

  const totalCash = bankAccounts
    .filter((b) => b.entityId === activeEntity.id)
    .reduce((sum, b) => sum + b.balance, 0);

  const pendingReconciliations = bankFeed.filter(
    (tx) => tx.entityId === activeEntity.id && tx.status === "unreconciled"
  ).length;

  const currentDla =
    dlaEntries.filter((e) => e.entityId === activeEntity.id).slice(-1)[0]
      ?.runningBalance || 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Banner: Entity Header & Quick Stats */}
      <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 rounded-2xl bg-[#0c0c0c] border border-white/10 hud-panel">
        <span className="hud-bracket hud-bracket-tl" />
        <span className="hud-bracket hud-bracket-tr" />
        <span className="hud-bracket hud-bracket-bl" />
        <span className="hud-bracket hud-bracket-br" />

        <div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              {isSpv ? "SPV Property Capital Ledger" : "Commercial Agency Ledger"}
            </span>
            <span className="text-xs text-neutral-400 font-mono">
              Co. Reg: {activeEntity.companyNumber}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-cinzel font-bold tracking-tight text-white mt-1">
            {activeEntity.name}
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5 font-sans">
            {activeEntity.tagline}
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/simulator"
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 font-medium text-xs transition-colors shadow-sm"
          >
            <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
            <span>Tax Simulator</span>
          </Link>
          <Link
            href="/sales"
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#080e0b] font-semibold text-xs transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Invoice</span>
          </Link>
          <Link
            href="/expenses"
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/10 text-xs transition-colors"
          >
            <CreditCard className="w-3.5 h-3.5 text-neutral-400" />
            <span>Record Bill</span>
          </Link>
          <Link
            href="/banking"
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/10 text-xs transition-colors"
          >
            <Landmark className="w-3.5 h-3.5 text-neutral-400" />
            <span>Banking</span>
            {pendingReconciliations > 0 && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse ml-1" />
            )}
          </Link>
          <button
            onClick={() => clearEntityData(activeEntity.id)}
            className="flex items-center space-x-1 px-2.5 py-2 rounded-xl bg-white/5 hover:bg-rose-500/20 text-neutral-400 hover:text-rose-300 border border-white/10 text-xs transition-colors"
            title="Clear sample data for this entity to start with a blank ledger"
          >
            <span>Clear Data</span>
          </button>
          <button
            onClick={() => resetEntitySampleData(activeEntity.id)}
            className="flex items-center space-x-1 px-2.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white border border-white/10 text-xs transition-colors"
            title="Restore standard sample data"
          >
            <span>Restore Demo</span>
          </button>
        </div>
      </div>

      {/* KPI Cards: 4 Essential Columns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Total Bank Liquidity */}
        <div className="relative p-5 rounded-xl bg-[#0c0c0c] border border-white/10 flex flex-col justify-between hud-panel">
          <span className="hud-bracket hud-bracket-tl !w-1.5 !h-1.5" />
          <span className="hud-bracket hud-bracket-br !w-1.5 !h-1.5" />
          <div className="flex items-center justify-between text-neutral-400 text-xs">
            <span className="font-mono uppercase tracking-wider text-[10px]">
              Bank Treasury
            </span>
            <Landmark className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="my-2">
            <div className="text-2xl font-bold tracking-tight text-white font-mono">
              {formatGBP(totalCash)}
            </div>
            <div className="text-[11px] text-neutral-400 flex items-center space-x-1 mt-0.5 font-mono">
              <span>NatWest & Starling Balances</span>
            </div>
          </div>
          <Link
            href="/banking"
            className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center space-x-1 font-medium mt-1"
          >
            <span>View Bank Feeds</span>
            <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>

        {/* 2. P&L Net Operating Profit */}
        <div className="relative p-5 rounded-xl bg-[#0c0c0c] border border-white/10 flex flex-col justify-between hud-panel">
          <span className="hud-bracket hud-bracket-tl !w-1.5 !h-1.5" />
          <span className="hud-bracket hud-bracket-br !w-1.5 !h-1.5" />
          <div className="flex items-center justify-between text-neutral-400 text-xs">
            <span className="font-mono uppercase tracking-wider text-[10px]">
              Operating Profit (P&L)
            </span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="my-2">
            <div className="text-2xl font-bold tracking-tight text-emerald-400 font-mono">
              {formatGBP(pnl.netProfitBeforeTax)}
            </div>
            <div className="text-[11px] text-neutral-400 mt-0.5 font-mono">
              Turnover: {formatGBP(pnl.turnover)}
            </div>
          </div>
          <Link
            href="/reporting"
            className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center space-x-1 font-medium mt-1"
          >
            <span>Statement of Profit & Loss</span>
            <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>

        {/* 3. Director Loan Account (DLA) */}
        <div className="relative p-5 rounded-xl bg-[#0c0c0c] border border-white/10 flex flex-col justify-between hud-panel">
          <span className="hud-bracket hud-bracket-tl !w-1.5 !h-1.5" />
          <span className="hud-bracket hud-bracket-br !w-1.5 !h-1.5" />
          <div className="flex items-center justify-between text-neutral-400 text-xs">
            <span className="font-mono uppercase tracking-wider text-[10px]">
              Director's Loan (DLA)
            </span>
            <UserCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="my-2">
            <div className="text-2xl font-bold tracking-tight text-white font-mono">
              {formatGBP(currentDla)}
            </div>
            <div className="text-[11px] text-emerald-400 mt-0.5 flex items-center space-x-1 font-mono">
              <span>Credit Due to Director (Tax-Free)</span>
            </div>
          </div>
          <Link
            href="/dla"
            className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center space-x-1 font-medium mt-1"
          >
            <span>View DLA Ledger</span>
            <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>

        {/* 4. Corporation Tax Accrual (CT600) */}
        <div className="relative p-5 rounded-xl bg-[#0c0c0c] border border-white/10 flex flex-col justify-between hud-panel">
          <span className="hud-bracket hud-bracket-tl !w-1.5 !h-1.5" />
          <span className="hud-bracket hud-bracket-br !w-1.5 !h-1.5" />
          <div className="flex items-center justify-between text-neutral-400 text-xs">
            <span className="font-mono uppercase tracking-wider text-[10px]">
              CT600 Tax Reserve
            </span>
            <Clock className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="my-2">
            <div className="text-2xl font-bold tracking-tight text-white font-mono">
              {formatGBP(tax.corporationTaxDue)}
            </div>
            <div className="text-[11px] text-neutral-400 mt-0.5 font-mono">
              Effective Rate: {tax.effectiveTaxRate}% • Due: {tax.dueDate}
            </div>
          </div>
          <Link
            href="/tax"
            className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center space-x-1 font-medium mt-1"
          >
            <span>Tax Engine & MTD VAT</span>
            <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Entity-Specific Detailed Modules */}
      {isSpv ? (
        /* SUKHPREET KAUR LEGACY WEALTH LIMITED: Property Portfolio Matrix */
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white flex items-center space-x-2">
                <Building className="w-4 h-4 text-emerald-400" />
                <span>SPV Property Portfolio Ledger</span>
              </h2>
              <p className="text-xs text-neutral-400">
                100% Section 24 Corporate Mortgage Relief & Asset Valuation Tracking
              </p>
            </div>
            <Link
              href="/properties"
              className="text-xs text-emerald-400 hover:text-emerald-300 font-medium"
            >
              Full Portfolio & AST Hub &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {properties.map((prop) => (
              <div
                key={prop.id}
                className="relative p-5 rounded-xl bg-[#0c0c0c] border border-white/10 flex flex-col justify-between hover:border-emerald-500/40 transition-all hud-panel"
              >
                <span className="hud-bracket hud-bracket-tl !w-1.5 !h-1.5" />
                <span className="hud-bracket hud-bracket-br !w-1.5 !h-1.5" />
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      AST ACTIVE
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-400">
                      {formatGBP(prop.monthlyRent)}/mo
                    </span>
                  </div>
                  <h3 className="font-cinzel font-bold text-sm text-white line-clamp-1">
                    {prop.addressLine1}
                  </h3>
                  <p className="text-xs text-neutral-400 font-mono mt-0.5">{prop.city}, {prop.postcode}</p>

                  <div className="mt-3 pt-3 border-t border-white/10 space-y-1.5 text-xs text-neutral-300 font-mono">
                    <div className="flex justify-between items-center">
                      <span className="text-neutral-400">Tenant:</span>
                      <span className="font-medium text-right truncate ml-2 text-white">{prop.tenantName}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-neutral-400">Lender:</span>
                      <span className="text-right truncate ml-2 text-neutral-300">{prop.mortgageLender}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-neutral-400">S24 Allowable Interest:</span>
                      <span className="text-emerald-400 font-medium">
                        {formatGBP(prop.monthlyMortgageInterest)}/mo
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono">
                  <span className="text-neutral-400">Current Valuation:</span>
                  <span className="font-bold text-white">
                    {formatGBP(prop.currentValuation)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* MERCIAN WEALTH AUTOMATION: Agency Operations & Invoices */
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white flex items-center space-x-2">
                <Receipt className="w-4 h-4 text-emerald-400" />
                <span>Commercial Retainers & Client Accounts Receivable</span>
              </h2>
              <p className="text-xs text-neutral-400">
                Active Client Invoicing & 20% Standard UK VAT Collections
              </p>
            </div>
            <Link
              href="/sales"
              className="text-xs text-emerald-400 hover:text-emerald-300 font-medium"
            >
              Sales Invoicing Studio &rarr;
            </Link>
          </div>

          <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#0c0c0c]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#141414] border-b border-white/10 text-neutral-400 font-mono text-[10px] uppercase">
                <tr>
                  <th className="p-3">Invoice #</th>
                  <th className="p-3">Client</th>
                  <th className="p-3">Issue Date</th>
                  <th className="p-3">Due Date</th>
                  <th className="p-3 text-right">Net</th>
                  <th className="p-3 text-right">VAT (20%)</th>
                  <th className="p-3 text-right">Total</th>
                  <th className="p-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {invoices
                  .filter((inv) => inv.entityId === activeEntity.id)
                  .map((inv) => (
                    <tr key={inv.id} className="hover:bg-white/[0.02]">
                      <td className="p-3 font-mono font-medium text-emerald-400">
                        {inv.invoiceNumber}
                      </td>
                      <td className="p-3 font-medium text-white">{inv.customerName}</td>
                      <td className="p-3 text-neutral-400">{inv.issueDate}</td>
                      <td className="p-3 text-neutral-400">{inv.dueDate}</td>
                      <td className="p-3 text-right font-mono text-neutral-300">
                        {formatGBP(inv.subtotal)}
                      </td>
                      <td className="p-3 text-right font-mono text-neutral-300">
                        {formatGBP(inv.totalTax)}
                      </td>
                      <td className="p-3 text-right font-mono font-bold text-white">
                        {formatGBP(inv.totalAmount)}
                      </td>
                      <td className="p-3 text-center">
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
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Unreconciled Banking Alert Banner */}
      {pendingReconciliations > 0 && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <ShieldAlert className="w-5 h-5 text-amber-400 flex-shrink-0" />
            <div>
              <div className="text-xs font-semibold text-white">
                {pendingReconciliations} Unreconciled Bank Feed Transactions Detected
              </div>
              <div className="text-[11px] text-neutral-400">
                Match incoming payments against invoices or assign nominal codes to keep your general ledger balanced.
              </div>
            </div>
          </div>
          <Link
            href="/banking"
            className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-black text-xs font-bold transition-colors"
          >
            Reconcile Now
          </Link>
        </div>
      )}
    </div>
  );
}
