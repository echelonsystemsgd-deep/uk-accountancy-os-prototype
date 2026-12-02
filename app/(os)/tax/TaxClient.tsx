"use client";

import React from "react";
import Link from "next/link";
import { useAccounting } from "@/lib/store";
import {
  formatGBP,
  computeProfitAndLoss,
  computeCT600Tax,
  computeVatReturn,
} from "@/lib/accounting/doubleEntryEngine";
import { computeUKTaxOptimisation } from "@/lib/accounting/ukTaxOptimiser";
import {
  Calculator,
  ShieldCheck,
  Calendar,
  AlertCircle,
  FileCheck2,
  Clock,
  ArrowUpRight,
  TrendingUp,
  Sparkles,
} from "lucide-react";

export default function TaxPage() {
  const { activeEntity, accounts, invoices, bills, properties } = useAccounting();
  const isSpv = activeEntity.entityType === "spv_property";

  const pnl = computeProfitAndLoss(accounts);
  const s24MortgageInterest = isSpv
    ? (accounts.find((a) => a.code === "8000")?.balance ||
       properties
         .filter((p) => p.entityId === activeEntity.id)
         .reduce((s, p) => s + (p.monthlyMortgageInterest || 0) * 12, 0))
    : 0;

  const ct600 = computeCT600Tax(
    activeEntity.id,
    pnl.turnover,
    pnl.costOfSales,
    pnl.operatingExpenses,
    s24MortgageInterest
  );
  const vatReturn = computeVatReturn(invoices, bills, activeEntity.id);
  const taxOpt = computeUKTaxOptimisation(
    activeEntity,
    accounts,
    pnl.turnover,
    pnl.costOfSales + pnl.operatingExpenses
  );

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
              HMRC Compliance & Statutory Tax Engines
            </span>
            <span className="text-xs text-neutral-400 font-mono">
              Making Tax Digital (MTD) Protocol
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-cinzel font-bold tracking-tight text-white mt-1">
            {taxOpt.isSoleTrader
              ? "UK Self Assessment & Tax Optimiser"
              : "UK Corporate Tax & VAT Center"}
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5 font-sans">
            {taxOpt.isSoleTrader
              ? `2026/27 HMRC Self Assessment (SA103F), Class 4 NI & allowable tax reliefs for ${activeEntity.legalName}`
              : `CT600 Corporation Tax calculations & MTD quarterly VAT return schedules for ${activeEntity.legalName}`}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
          {isSpv && (
            <Link
              href="/simulator"
              className="flex items-center justify-center space-x-1.5 px-3.5 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-mono transition-colors shadow-sm min-h-[44px]"
            >
              <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
              <span>S24 Property Simulator</span>
            </Link>
          )}
          <div className="flex items-center justify-center space-x-2 px-3.5 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono min-h-[44px]">
            <ShieldCheck className="w-4 h-4" />
            <span>HMRC 2026/27 RULES</span>
          </div>
        </div>
      </div>

      {/* 1. PRIMARY TAX LIABILITY ENGINE (Self Assessment for Sole Trader | CT600 for Ltd/SPV) */}
      <div className="p-6 rounded-2xl bg-[#0c0c0c] border border-white/10 space-y-6">
        <div className="border-b border-white/10 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-white flex items-center space-x-2">
              <Calculator className="w-4 h-4 text-emerald-400" />
              <span>
                {taxOpt.isSoleTrader
                  ? "Self Assessment (SA103F) Income Tax & Class 4 NI Forecaster"
                  : "Corporation Tax (CT600) Liability Forecaster"}
              </span>
            </h2>
            <p className="text-xs text-neutral-400">
              {taxOpt.isSoleTrader
                ? "Tax Year 2026/27 (GOV.UK) • £12,570 Personal Allowance (0%) | Basic 20% + Class 4 NI 6% | Higher 40% + 2%"
                : "Tax Year 2026/27 • Rates: 19.0% Small Profits ≤ £50k | Marginal Relief ≤ £250k | Main Rate 25.0%"}
            </p>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-mono uppercase text-neutral-400 block">
              {taxOpt.isSoleTrader ? "Estimated Self Assessment Tax" : "Accrued Corporate Tax"}
            </span>
            <span className="text-xl font-bold font-mono text-emerald-400">
              {formatGBP(taxOpt.isSoleTrader ? taxOpt.estimatedTaxDue : ct600.corporationTaxDue)}
            </span>
          </div>
        </div>

        {/* Computation Breakdown Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono">
          <div className="p-3.5 rounded-xl bg-[#16231d] border border-white/10">
            <span className="text-neutral-400 text-[10px] uppercase block">Gross Turnover</span>
            <span className="text-sm font-bold text-white mt-0.5 block">
              {formatGBP(ct600.turnover)}
            </span>
            <span className="text-[10px] text-neutral-500">
              {taxOpt.isSoleTrader ? "SA103F Box 15 / Sales" : "Box 145 / Sales"}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#16231d] border border-white/10">
            <span className="text-neutral-400 text-[10px] uppercase block">
              {taxOpt.useTradingAllowance ? "Trading Allowance Used" : "Allowable Expenses"}
            </span>
            <span className="text-sm font-bold text-rose-400 mt-0.5 block">
              -{formatGBP(taxOpt.isSoleTrader ? taxOpt.effectiveDeductionUsed : ct600.costOfSales + ct600.operatingExpenses)}
            </span>
            <span className="text-[10px] text-neutral-500">
              {isSpv
                ? "Includes 100% S24 Mortgage Interest"
                : taxOpt.useTradingAllowance
                ? "£1,000 GOV.UK Trading Allowance"
                : "Direct & Operating Costs"}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#16231d] border border-white/10">
            <span className="text-neutral-400 text-[10px] uppercase block">Taxable Profit</span>
            <span className="text-sm font-bold text-white mt-0.5 block">
              {formatGBP(taxOpt.isSoleTrader ? taxOpt.netTaxableProfit : ct600.taxableProfit)}
            </span>
            <span className="text-[10px] text-neutral-500">
              {taxOpt.isSoleTrader ? "SA103F Box 47 (Net Profit)" : "Subject to CT600"}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
            <span className="text-emerald-400 text-[10px] uppercase block">
              Effective Tax Rate
            </span>
            <span className="text-sm font-bold text-emerald-300 mt-0.5 block">
              {taxOpt.isSoleTrader ? taxOpt.effectiveRate : ct600.effectiveTaxRate}%
            </span>
            <span className="text-[10px] text-emerald-500 font-mono">
              {taxOpt.isSoleTrader
                ? taxOpt.netTaxableProfit <= 12570
                  ? "0% Personal Allowance Band"
                  : "Income Tax + Class 4 NI"
                : ct600.taxableProfit <= 50000
                ? "Small Profits Rate (19%)"
                : ct600.taxableProfit <= 250000
                ? "Marginal Relief Rate (19%-25%)"
                : "Main Rate (25%)"}
            </span>
          </div>
        </div>

        {/* S24 Highlight for SPV */}
        {isSpv && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-neutral-300">
            <div className="font-semibold text-emerald-400 mb-1 flex items-center space-x-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>Section 24 Corporate Tax Relief Protection Active</span>
            </div>
            <p className="text-[11px] text-neutral-400 leading-relaxed">
              As an incorporated SPV Limited Company ({activeEntity.companyNumber}), 100% of mortgage loan interest ({formatGBP(ct600.allowableMortgageInterest)}) is fully deductible against gross rental income as a corporate finance expense, saving approximately <strong>{formatGBP(ct600.allowableMortgageInterest * 0.19)}</strong> in annual tax compared to individual personal property ownership.
            </p>
          </div>
        )}

        {/* Payment Deadline Details */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-neutral-400 border-t border-white/10 pt-4">
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4 text-emerald-400" />
            <span>Statutory Payment Deadline: <strong>{ct600.paymentDeadline}</strong></span>
          </div>
          <span>CT600 Return Filing Deadline: <strong>{ct600.dueDate}</strong></span>
        </div>
      </div>

      {/* 2. MAKING TAX DIGITAL (MTD) VAT RETURN */}
      {activeEntity.vatRegistered ? (
        <div className="p-6 rounded-2xl bg-[#0c0c0c] border border-white/10 space-y-6">
          <div className="border-b border-white/10 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-white flex items-center space-x-2">
                <FileCheck2 className="w-4 h-4 text-emerald-400" />
                <span>Making Tax Digital (MTD) Quarterly VAT Return</span>
              </h2>
              <p className="text-xs text-neutral-400">
                VAT Registration No: {activeEntity.vatNumber} • {vatReturn.period}
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-mono uppercase text-neutral-400 block">
                Net VAT Payable (Box 5)
              </span>
              <span className="text-xl font-bold font-mono text-emerald-400">
                {formatGBP(vatReturn.box5NetVatPayable)}
              </span>
            </div>
          </div>

          {/* 9-Box Standard HMRC Grid */}
          <div className="space-y-2 font-mono text-xs">
            <div className="p-3 rounded-xl bg-[#16231d] border border-white/10 flex justify-between items-center">
              <div>
                <span className="font-bold text-white mr-2">BOX 1:</span>
                <span className="text-neutral-300">VAT due on sales and other outputs</span>
              </div>
              <span className="font-bold text-white">
                {formatGBP(vatReturn.box1VatDueOnSales)}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-[#16231d] border border-white/10 flex justify-between items-center">
              <div>
                <span className="font-bold text-white mr-2">BOX 2:</span>
                <span className="text-neutral-300">VAT due on acquisitions from EU member states</span>
              </div>
              <span className="text-neutral-400">
                {formatGBP(vatReturn.box2VatDueOnAcquisitions)}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-[#16231d] border border-white/10 flex justify-between items-center">
              <div>
                <span className="font-bold text-emerald-400 mr-2">BOX 3:</span>
                <span className="text-neutral-200">TOTAL VAT DUE (Sum of Boxes 1 and 2)</span>
              </div>
              <span className="font-bold text-emerald-400">
                {formatGBP(vatReturn.box3TotalVatDue)}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-[#16231d] border border-white/10 flex justify-between items-center">
              <div>
                <span className="font-bold text-white mr-2">BOX 4:</span>
                <span className="text-neutral-300">VAT reclaimed on purchases and other inputs</span>
              </div>
              <span className="text-rose-400 font-bold">
                -{formatGBP(vatReturn.box4VatReclaimedOnPurchases)}
              </span>
            </div>

            {/* Box 5 Final Net */}
            <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex justify-between items-center">
              <div>
                <span className="font-bold text-emerald-400 text-sm mr-2">BOX 5:</span>
                <span className="font-bold text-white text-sm">
                  NET VAT PAYABLE TO HMRC
                </span>
              </div>
              <span className="font-bold text-lg text-emerald-400">
                {formatGBP(vatReturn.box5NetVatPayable)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
              <div className="p-3 rounded-xl bg-[#16231d] border border-white/10 flex justify-between items-center">
                <span className="text-neutral-300">BOX 6: Total sales (excl. VAT)</span>
                <span className="font-bold text-white">
                  {formatGBP(vatReturn.box6TotalSalesExVat)}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#16231d] border border-white/10 flex justify-between items-center">
                <span className="text-neutral-300">BOX 7: Total purchases (excl. VAT)</span>
                <span className="font-bold text-white">
                  {formatGBP(vatReturn.box7TotalPurchasesExVat)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center text-xs text-neutral-400 border-t border-white/10 pt-4">
            <span>Submission Due Date: <strong>{vatReturn.dueDate}</strong></span>
            <span className="text-emerald-400 font-mono">STATUS: READY TO SUBMIT VIA MTD API</span>
          </div>
        </div>
      ) : (
        <div className="p-5 rounded-2xl bg-[#0c0c0c] border border-white/10 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            <div>
              <div className="text-xs font-semibold text-white">
                {isSpv
                  ? "VAT Exempt Entity Profile (Residential Property SPV)"
                  : "Not VAT Registered (Below £90,000 UK Threshold)"}
              </div>
              <div className="text-[11px] text-neutral-400">
                {isSpv
                  ? `${activeEntity.name} operates exempt residential property lettings under Item 1, Group 1, Schedule 9 VATA 1994. No quarterly VAT return required.`
                  : `${activeEntity.name} is currently below HMRC's £90,000 rolling 12-month VAT registration threshold (headroom: ${formatGBP(taxOpt.vatThresholdHeadroom)}). Toggle VAT ON anytime in Edit Dashboard.`}
              </div>
            </div>
          </div>
          <span className="text-[10px] font-mono px-2 py-1 rounded bg-white/5 border border-white/10 text-neutral-400 whitespace-nowrap">
            EXEMPT FROM VAT
          </span>
        </div>
      )}

      {/* 2B. UK TAX OPTIMISATION & LEGAL RELIEF ENGINE (2026/27 HMRC RULES) */}
      <div className="p-6 rounded-2xl bg-[#0c0c0c] border border-emerald-500/25 space-y-5">
        <div className="border-b border-white/10 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-white flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>UK Tax Optimisation &amp; Allowable Reliefs Engine</span>
            </h2>
            <p className="text-xs text-neutral-400 mt-0.5">
              {taxOpt.taxLabel} • Live calculations from your categorised Starling &amp; ledger data
            </p>
          </div>
          <div className="text-left sm:text-right">
            <span className="text-[10px] font-mono uppercase text-emerald-400 block">
              Estimated Tax Liability ({taxOpt.isSoleTrader ? "Self Assessment" : "CT600"})
            </span>
            <span className="text-xl font-bold font-mono text-white">
              {formatGBP(taxOpt.estimatedTaxDue)}
            </span>
            <span className="text-[10px] font-mono text-emerald-400 block">
              Potential Relief Identified: {formatGBP(taxOpt.totalEstimatedSavings)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {taxOpt.strategies.map((s) => (
            <div
              key={s.id}
              className="p-4 rounded-xl bg-[#111916] border border-white/10 flex flex-col justify-between gap-2"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] font-mono uppercase text-neutral-400">
                    {s.hmrcRule}
                  </span>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                      s.status === "active"
                        ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                        : s.status === "opportunity"
                        ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                        : "bg-white/5 text-neutral-400 border-white/10"
                    }`}
                  >
                    {s.status === "active"
                      ? "ACTIVE"
                      : s.status === "opportunity"
                      ? "ACTIONABLE RELIEF"
                      : "MONITORING"}
                  </span>
                </div>
                <div className="text-xs font-bold text-white">{s.title}</div>
                <p className="text-[11px] text-neutral-400 mt-1 leading-relaxed">
                  {s.summary}
                </p>
              </div>
              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs font-mono">
                <a
                  href={s.govUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sky-400 hover:text-sky-300 inline-flex items-center gap-1 text-[11px]"
                >
                  <span>GOV.UK Source</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
                {s.estimatedTaxSaved > 0 ? (
                  <span className="font-bold text-emerald-400">
                    Est. Relief: {formatGBP(s.estimatedTaxSaved)}
                  </span>
                ) : (
                  <span className="text-neutral-500 text-[10px]">Statutory Rule</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. STATUTORY COMPLIANCE CALENDAR (Tailored to Sole Trader vs Limited Company per GOV.UK) */}
      <div className="p-6 rounded-2xl bg-[#0c0c0c] border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-white flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-emerald-400" />
            <span>
              {taxOpt.isSoleTrader
                ? "Statutory HMRC Self Assessment & MTD Deadlines (2026/27)"
                : "Statutory UK Companies House & HMRC Deadlines"}
            </span>
          </h2>
          <a
            href="https://www.gov.uk/browse/business/business-tax-returns"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-mono text-sky-400 hover:text-sky-300 inline-flex items-center gap-1"
          >
            <span>Official GOV.UK Tax Returns Guide</span>
            <ArrowUpRight className="w-3 h-3" />
          </a>
        </div>

        {taxOpt.isSoleTrader ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#16231d] border border-white/10 space-y-1">
              <span className="text-[10px] font-mono uppercase text-neutral-400">HMRC Registration</span>
              <div className="font-semibold text-white">Self Assessment Registration</div>
              <div className="text-emerald-400 font-mono text-[11px]">Due: 05 October following tax year</div>
              <p className="text-[10px] text-neutral-500">Required if gross trading income exceeds £1,000</p>
            </div>

            <div className="p-4 rounded-xl bg-[#16231d] border border-white/10 space-y-1">
              <span className="text-[10px] font-mono uppercase text-neutral-400">HMRC Self Assessment</span>
              <div className="font-semibold text-white">Online Tax Return &amp; Payment</div>
              <div className="text-emerald-400 font-mono text-[11px]">Due: 31 January 2028 (for 2026/27)</div>
              <p className="text-[10px] text-neutral-500">Income Tax + Class 4 NI balancing payment</p>
            </div>

            <div className="p-4 rounded-xl bg-[#16231d] border border-white/10 space-y-1">
              <span className="text-[10px] font-mono uppercase text-neutral-400">Making Tax Digital (ITSA)</span>
              <div className="font-semibold text-white">Quarterly Digital Updates</div>
              <div className="text-emerald-400 font-mono text-[11px]">£50k Apr 2026 • £30k Apr 2027 • £20k Apr 2028</div>
              <p className="text-[10px] text-neutral-500">{taxOpt.mtdItsaStatus}</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#16231d] border border-white/10 space-y-1">
              <span className="text-[10px] font-mono uppercase text-neutral-400">Companies House</span>
              <div className="font-semibold text-white">Annual Confirmation Statement</div>
              <div className="text-emerald-400 font-mono text-[11px]">Due: Within 14 days of review period</div>
              <p className="text-[10px] text-neutral-500">Directors, shareholdings and PSC verification</p>
            </div>

            <div className="p-4 rounded-xl bg-[#16231d] border border-white/10 space-y-1">
              <span className="text-[10px] font-mono uppercase text-neutral-400">HMRC Corporation Tax</span>
              <div className="font-semibold text-white">CT600 Return &amp; Payment</div>
              <div className="text-emerald-400 font-mono text-[11px]">Pay: 9m + 1d • File: 12m post year-end</div>
              <p className="text-[10px] text-neutral-500">19% Small Profits (&le;£50k) / 25% Main (&gt;£250k)</p>
            </div>

            <div className="p-4 rounded-xl bg-[#16231d] border border-white/10 space-y-1">
              <span className="text-[10px] font-mono uppercase text-neutral-400">Companies House</span>
              <div className="font-semibold text-white">Statutory Annual Accounts</div>
              <div className="text-emerald-400 font-mono text-[11px]">Due: 9 months after accounting year-end</div>
              <p className="text-[10px] text-neutral-500">FRS 102 Section 1A / FRS 105 filing</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
