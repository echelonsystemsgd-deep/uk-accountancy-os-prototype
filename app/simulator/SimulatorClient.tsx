"use client";

import React, { useState } from "react";
import { useAccounting } from "@/lib/store";
import { formatGBP } from "@/lib/accounting/doubleEntryEngine";
import PublicSiteHeader from "@/components/shared/PublicSiteHeader";
import PublicSiteFooter from "@/components/shared/PublicSiteFooter";
import Header from "@/components/shared/Header";
import Sidebar from "@/components/shared/Sidebar";
import MobileBottomDock from "@/components/mobile/MobileBottomDock";
import MobileSlideMenu from "@/components/mobile/MobileSlideMenu";
import ToastContainer from "@/components/shared/ToastContainer";
import {
  Calculator,
  Building,
  TrendingUp,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Sliders,
  DollarSign,
  Percent,
  Info,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

export default function SimulatorPage() {
  const { activeEntity, isAuthenticated } = useAccounting();

  // Active Simulator Tab
  const [activeTab, setActiveTab] = useState<"s24" | "ct600" | "extraction">("s24");

  // Tab 1: Section 24 Forecaster Inputs
  const [portfolioValue, setPortfolioValue] = useState<number>(1280000);
  const [annualRent, setAnnualRent] = useState<number>(75600);
  const [mortgageDebt, setMortgageDebt] = useState<number>(775000);
  const [mortgageRate, setMortgageRate] = useState<number>(5.2);
  const [otherPersonalIncome, setOtherPersonalIncome] = useState<number>(65000); // Higher rate default
  const [allowableExpenses, setAllowableExpenses] = useState<number>(7500); // repairs, insurance, agent

  // Tab 2: CT600 Marginal Relief Curve Inputs
  const [taxableProfit, setTaxableProfit] = useState<number>(115000);

  // Tab 3: Extraction Strategy Inputs
  const [extractionAmount, setExtractionAmount] = useState<number>(30000);
  const [hasDlaCredit, setHasDlaCredit] = useState<boolean>(true);

  // --- S24 CALCULATIONS ---
  const annualMortgageInterest = (mortgageDebt * mortgageRate) / 100;
  const netRentalCashflow = annualRent - allowableExpenses - annualMortgageInterest;

  // 1. Personal Ownership Calculation (Section 24 Restricted):
  // Taxed on Rent minus Allowable Expenses (mortgage interest is disallowed)
  const personalTaxableRentalProfit = annualRent - allowableExpenses;
  // Determine marginal personal tax rate based on other income
  const isHigherRate = otherPersonalIncome > 50270 && otherPersonalIncome <= 125140;
  const isAdditionalRate = otherPersonalIncome > 125140;
  const personalMarginalRate = isAdditionalRate ? 0.45 : isHigherRate ? 0.40 : 0.20;

  const grossPersonalTax = personalTaxableRentalProfit * personalMarginalRate;
  // S24 Tax Credit: 20% basic rate reducer on finance costs
  const s24TaxCredit = annualMortgageInterest * 0.20;
  const finalPersonalTax = Math.max(0, grossPersonalTax - s24TaxCredit);
  const personalNetCashRetained = netRentalCashflow - finalPersonalTax;

  // 2. SPV Corporate Ownership Calculation (Sukhpreet Kaur Legacy Wealth Limited):
  // 100% Mortgage interest is deductible as a corporate financing cost
  const spvTaxableProfit = Math.max(0, annualRent - allowableExpenses - annualMortgageInterest);
  // Corporation Tax rate (19% if <= 50k, 25% if >= 250k, marginal relief in between)
  let spvCtRate = 0.19;
  let spvCorporationTax = 0;
  if (spvTaxableProfit <= 50000) {
    spvCorporationTax = spvTaxableProfit * 0.19;
  } else if (spvTaxableProfit >= 250000) {
    spvCorporationTax = spvTaxableProfit * 0.25;
  } else {
    // Marginal relief formula
    const fullTax = spvTaxableProfit * 0.25;
    const relief = (3 / 200) * (250000 - spvTaxableProfit);
    spvCorporationTax = fullTax - relief;
  }
  spvCtRate = spvTaxableProfit > 0 ? (spvCorporationTax / spvTaxableProfit) * 100 : 19;
  const spvNetCashRetained = netRentalCashflow - spvCorporationTax;

  const annualTaxSavedViaSpv = Math.max(0, finalPersonalTax - spvCorporationTax);
  const fiveYearTaxSavings = annualTaxSavedViaSpv * 5;

  // --- CT600 MARGINAL RELIEF CURVE CALCULATIONS ---
  let ctDue = 0;
  let effectiveCtRate = 19;
  let marginalBandStatus = "Small Profits Rate (19%)";

  if (taxableProfit <= 50000) {
    ctDue = taxableProfit * 0.19;
    effectiveCtRate = 19;
    marginalBandStatus = "Small Profits Rate (19% Flat)";
  } else if (taxableProfit >= 250000) {
    ctDue = taxableProfit * 0.25;
    effectiveCtRate = 25;
    marginalBandStatus = "Main Corporation Tax Rate (25% Flat)";
  } else {
    const fullRateTax = taxableProfit * 0.25;
    const marginalReliefAmount = (3 / 200) * (250000 - taxableProfit);
    ctDue = fullRateTax - marginalReliefAmount;
    effectiveCtRate = (ctDue / taxableProfit) * 100;
    marginalBandStatus = "Marginal Relief Taper Band (19% - 25%)";
  }

  // --- EXTRACTION STRATEGY CALCULATIONS ---
  // Option A: DLA Repayment
  const dlaNet = extractionAmount;
  const dlaPersonalTax = 0;
  const dlaCompanyCtImpact = 0;

  // Option B: Dividend Extraction (Higher Rate 33.75% after £500 allowance)
  const taxableDividend = Math.max(0, extractionAmount - 500);
  const dividendPersonalTax = taxableDividend * 0.3375;
  const dividendNet = extractionAmount - dividendPersonalTax;

  // Option C: Salary Extraction (Deductible for CT at 25%, but Employee NI 8% + Income Tax 40% + Employer NI 13.8%)
  const ctDeductionOnSalary = extractionAmount * 0.25;
  const employerNi = extractionAmount * 0.138;
  const incomeTaxAndEeNi = extractionAmount * 0.48; // combined approx 48% higher rate + NI
  const salaryNet = Math.max(0, extractionAmount - incomeTaxAndEeNi);

  const simulatorContent = (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Banner with HUD Branding */}
      <div className="relative p-5 sm:p-6 rounded-2xl bg-[#0c0c0c] border border-white/10 hud-panel">
        <span className="hud-bracket hud-bracket-tl" />
        <span className="hud-bracket hud-bracket-tr" />
        <span className="hud-bracket hud-bracket-bl" />
        <span className="hud-bracket hud-bracket-br" />

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                Institutional Financial Modeling
              </span>
              <span className="text-xs text-neutral-400 font-mono">
                {isAuthenticated ? `Active Entity: ${activeEntity.name}` : "HMRC 2026/27 Statutory Engine"}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-cinzel font-bold tracking-tight text-white mt-1">
              UK Tax & Capital Structure Simulator
            </h1>
            <p className="text-xs text-neutral-400 mt-1 max-w-2xl font-sans">
              Dynamic HMRC Section 24 corporate mortgage relief forecaster, CT600 marginal relief curve visualizer, and director extraction tax optimization engine.
            </p>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex items-center p-1 rounded-xl bg-black/40 border border-white/10 self-start md:self-auto max-w-full overflow-x-auto no-scrollbar">
            <button
              onClick={() => setActiveTab("s24")}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition-all min-h-[36px] ${
                activeTab === "s24"
                  ? "bg-emerald-500 text-black font-semibold shadow-sm"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              Section 24 SPV
            </button>
            <button
              onClick={() => setActiveTab("ct600")}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition-all min-h-[36px] ${
                activeTab === "ct600"
                  ? "bg-emerald-500 text-black font-semibold shadow-sm"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              CT600 Marginal Relief
            </button>
            <button
              onClick={() => setActiveTab("extraction")}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition-all min-h-[36px] ${
                activeTab === "extraction"
                  ? "bg-emerald-500 text-black font-semibold shadow-sm"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              DLA vs Dividend
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* TAB 1: SECTION 24 CORPORATE SPV FORECASTER                     */}
      {/* ============================================================== */}
      {activeTab === "s24" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls Column (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-xl bg-[#0c0c0c] border border-white/10 hud-panel space-y-4">
              <span className="hud-bracket hud-bracket-tl !w-2 !h-2" />
              <span className="hud-bracket hud-bracket-br !w-2 !h-2" />

              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                  <Sliders className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Portfolio Variables</span>
                </span>
                <span className="text-[10px] font-mono text-neutral-400">Live Engine</span>
              </div>

              {/* Slider 1: Portfolio Valuation */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-neutral-400">Portfolio Valuation</span>
                  <span className="font-mono font-bold text-white">
                    {formatGBP(portfolioValue)}
                  </span>
                </div>
                <input
                  type="range"
                  min="200000"
                  max="5000000"
                  step="25000"
                  value={portfolioValue}
                  onChange={(e) => setPortfolioValue(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              {/* Slider 2: Gross Annual Rent */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-neutral-400">Gross Annual Rent</span>
                  <span className="font-mono font-bold text-emerald-400">
                    {formatGBP(annualRent)}/yr
                  </span>
                </div>
                <input
                  type="range"
                  min="12000"
                  max="300000"
                  step="2000"
                  value={annualRent}
                  onChange={(e) => setAnnualRent(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              {/* Slider 3: Total Mortgage Debt */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-neutral-400">Mortgage Borrowing</span>
                  <span className="font-mono font-bold text-amber-400">
                    {formatGBP(mortgageDebt)} ({((mortgageDebt / portfolioValue) * 100).toFixed(0)}% LTV)
                  </span>
                </div>
                <input
                  type="range"
                  min="50000"
                  max={portfolioValue * 0.85}
                  step="10000"
                  value={mortgageDebt}
                  onChange={(e) => setMortgageDebt(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              {/* Slider 4: Mortgage Interest Rate */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-neutral-400">Mortgage Interest Rate</span>
                  <span className="font-mono font-bold text-white">{mortgageRate}%</span>
                </div>
                <input
                  type="range"
                  min="2.0"
                  max="9.0"
                  step="0.1"
                  value={mortgageRate}
                  onChange={(e) => setMortgageRate(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
                <span className="text-[10px] text-neutral-500 font-mono">
                  Annual Interest Cost: {formatGBP(annualMortgageInterest)}
                </span>
              </div>

              {/* Selector: Personal Tax Bracket */}
              <div>
                <span className="text-xs text-neutral-400 block mb-1.5">
                  Landlord Personal Income Tax Band
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setOtherPersonalIncome(35000)}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-mono border transition-all ${
                      otherPersonalIncome <= 50270
                        ? "bg-emerald-500/20 border-emerald-500 text-white font-bold"
                        : "bg-white/5 border-white/10 text-neutral-400"
                    }`}
                  >
                    Basic (20%)
                  </button>
                  <button
                    onClick={() => setOtherPersonalIncome(75000)}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-mono border transition-all ${
                      isHigherRate
                        ? "bg-emerald-500/20 border-emerald-500 text-white font-bold"
                        : "bg-white/5 border-white/10 text-neutral-400"
                    }`}
                  >
                    Higher (40%)
                  </button>
                  <button
                    onClick={() => setOtherPersonalIncome(150000)}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-mono border transition-all ${
                      isAdditionalRate
                        ? "bg-emerald-500/20 border-emerald-500 text-white font-bold"
                        : "bg-white/5 border-white/10 text-neutral-400"
                    }`}
                  >
                    Top (45%)
                  </button>
                </div>
              </div>
            </div>

            {/* Statutory Legal Disclaimer */}
            <div className="p-4 rounded-xl bg-black/40 border border-white/5 text-[11px] text-neutral-400 space-y-1 font-mono">
              <span className="text-neutral-300 font-semibold flex items-center space-x-1">
                <Info className="w-3.5 h-3.5 text-emerald-400" />
                <span>Finance Act 2015 (Section 24)</span>
              </span>
              <p>
                In personal ownership, mortgage interest is 0% tax-deductible as an expense. It is replaced by a 20% basic rate tax reducer. In an SPV corporate limited company, mortgage interest is 100% tax-deductible.
              </p>
            </div>
          </div>

          {/* Results Comparison Column (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Master Saving Hero Badge */}
            <div className="p-6 rounded-xl bg-gradient-to-br from-emerald-950/40 via-[#0a140f] to-[#080e0b] border border-emerald-500/30 hud-panel">
              <span className="hud-bracket hud-bracket-tl" />
              <span className="hud-bracket hud-bracket-tr" />
              <span className="hud-bracket hud-bracket-bl" />
              <span className="hud-bracket hud-bracket-br" />

              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">
                    Annual Tax Saving via SPV Holding
                  </span>
                  <div className="text-3xl sm:text-4xl font-bold font-mono text-emerald-400 mt-1">
                    {formatGBP(annualTaxSavedViaSpv)}/yr
                  </div>
                  <div className="text-xs text-neutral-300 mt-1 font-mono">
                    5-Year Projected Tax Saving:{" "}
                    <span className="text-emerald-300 font-bold">
                      {formatGBP(fiveYearTaxSavings)}
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hidden sm:block">
                  <Building className="w-8 h-8" />
                </div>
              </div>
            </div>

            {/* Head-to-Head Comparison Table */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Card 1: Personal Ownership (Section 24 Hit) */}
              <div className="p-5 rounded-xl bg-[#0c0c0c] border border-ruby-500/30 hud-panel space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="text-xs font-bold text-ruby-400 uppercase font-mono">
                    Personal Name Ownership
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-ruby-500/10 text-ruby-400 border border-ruby-500/20">
                    S24 Restricted
                  </span>
                </div>

                <div className="space-y-2 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Gross Rental Income:</span>
                    <span className="text-white">{formatGBP(annualRent)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Allowable Maintenance:</span>
                    <span className="text-neutral-300">-{formatGBP(allowableExpenses)}</span>
                  </div>
                  <div className="flex justify-between border-t border-white/5 pt-1">
                    <span className="text-neutral-400">Deemed Taxable Profit:</span>
                    <span className="text-amber-400 font-bold">
                      {formatGBP(personalTaxableRentalProfit)}
                    </span>
                  </div>
                  <div className="flex justify-between text-neutral-400">
                    <span>Tax at {(personalMarginalRate * 100).toFixed(0)}%:</span>
                    <span>{formatGBP(grossPersonalTax)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-400">
                    <span>Less 20% S24 Reducer:</span>
                    <span>-{formatGBP(s24TaxCredit)}</span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-bold">
                    <span className="text-ruby-400">Total HMRC Tax Bill:</span>
                    <span className="text-ruby-400">{formatGBP(finalPersonalTax)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-neutral-300 pt-1 border-t border-white/5">
                    <span>Cash Retained in Pocket:</span>
                    <span className="font-bold">{formatGBP(personalNetCashRetained)}</span>
                  </div>
                </div>
              </div>

              {/* Card 2: SPV Corporate Ownership */}
              <div className="p-5 rounded-xl bg-[#0c0c0c] border border-emerald-500/30 hud-panel space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="text-xs font-bold text-emerald-400 uppercase font-mono">
                    SPV Limited Company
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    100% S24 Relief
                  </span>
                </div>

                <div className="space-y-2 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Gross Rental Income:</span>
                    <span className="text-white">{formatGBP(annualRent)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Allowable Maintenance:</span>
                    <span className="text-neutral-300">-{formatGBP(allowableExpenses)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-400">
                    <span>100% Mortgage Interest Deducted:</span>
                    <span>-{formatGBP(annualMortgageInterest)}</span>
                  </div>
                  <div className="flex justify-between border-t border-white/5 pt-1">
                    <span className="text-neutral-400">Net Taxable Profit:</span>
                    <span className="text-emerald-400 font-bold">
                      {formatGBP(spvTaxableProfit)}
                    </span>
                  </div>
                  <div className="flex justify-between text-neutral-400">
                    <span>CT Rate (Effective):</span>
                    <span>{spvCtRate.toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-bold">
                    <span className="text-emerald-400">Total Corporation Tax:</span>
                    <span className="text-emerald-400">{formatGBP(spvCorporationTax)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-neutral-300 pt-1 border-t border-white/5">
                    <span>Cash Retained in SPV:</span>
                    <span className="font-bold text-emerald-400">
                      {formatGBP(spvNetCashRetained)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: CT600 MARGINAL RELIEF DYNAMIC CURVE                     */}
      {/* ============================================================== */}
      {activeTab === "ct600" && (
        <div className="space-y-6">
          <div className="p-6 rounded-xl bg-[#0c0c0c] border border-white/10 hud-panel space-y-5">
            <span className="hud-bracket hud-bracket-tl" />
            <span className="hud-bracket hud-bracket-tr" />
            <span className="hud-bracket hud-bracket-bl" />
            <span className="hud-bracket hud-bracket-br" />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">
                  Interactive Corporation Tax Curve Engine
                </span>
                <h3 className="text-lg font-bold text-white mt-0.5">
                  Finance Act UK Corporation Tax (19% &bull; Marginal Relief &bull; 25%)
                </h3>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono text-neutral-400 uppercase">
                  Effective Tax Rate
                </span>
                <div className="text-2xl font-bold font-mono text-emerald-400">
                  {effectiveCtRate.toFixed(2)}%
                </div>
              </div>
            </div>

            {/* Slider */}
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-neutral-300 font-medium">Annual Taxable Company Profit:</span>
                <span className="font-mono font-bold text-xl text-white">
                  {formatGBP(taxableProfit)}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="400000"
                step="2500"
                value={taxableProfit}
                onChange={(e) => setTaxableProfit(Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer h-2 bg-neutral-800 rounded-lg"
              />
            </div>

            {/* Visual Taper Threshold Track */}
            <div className="space-y-2">
              <div className="flex justify-between text-[11px] font-mono text-neutral-400">
                <span>&pound;0 (19% Small Profits)</span>
                <span>&pound;50,000 (Taper Threshold)</span>
                <span>&pound;250,000 (25% Main Rate)</span>
                <span>&pound;400k+</span>
              </div>
              <div className="w-full h-3 rounded-full bg-neutral-800 overflow-hidden flex relative">
                {/* 0 - 50k region (19%) */}
                <div className="w-[12.5%] bg-emerald-500/40 border-r border-white/20" />
                {/* 50k - 250k region (marginal relief taper) */}
                <div className="w-[50%] bg-gradient-to-r from-emerald-500/40 via-amber-500/40 to-ruby-500/40 border-r border-white/20" />
                {/* 250k+ region (25%) */}
                <div className="flex-1 bg-ruby-500/40" />

                {/* Marker for current position */}
                <div
                  className="absolute top-0 bottom-0 w-2 bg-white shadow-lg rounded-full -ml-1 transition-all"
                  style={{
                    left: `${Math.min(100, (taxableProfit / 400000) * 100)}%`,
                  }}
                />
              </div>
            </div>

            {/* Readout Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-white/10">
              <div className="p-4 rounded-xl bg-black/40 border border-white/5 font-mono">
                <span className="text-[10px] uppercase text-neutral-400">Active Tax Band</span>
                <div className="text-sm font-bold text-white mt-1">{marginalBandStatus}</div>
              </div>
              <div className="p-4 rounded-xl bg-black/40 border border-white/5 font-mono">
                <span className="text-[10px] uppercase text-neutral-400">Total CT600 Tax Due</span>
                <div className="text-xl font-bold text-emerald-400 mt-1">
                  {formatGBP(ctDue)}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-black/40 border border-white/5 font-mono">
                <span className="text-[10px] uppercase text-neutral-400">Net Post-Tax Profit</span>
                <div className="text-xl font-bold text-white mt-1">
                  {formatGBP(taxableProfit - ctDue)}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 3: DLA VS DIVIDEND VS PAYE EXTRACTION OPTIMIZER           */}
      {/* ============================================================== */}
      {activeTab === "extraction" && (
        <div className="space-y-6">
          <div className="p-6 rounded-xl bg-[#0c0c0c] border border-white/10 hud-panel space-y-5">
            <span className="hud-bracket hud-bracket-tl" />
            <span className="hud-bracket hud-bracket-tr" />
            <span className="hud-bracket hud-bracket-bl" />
            <span className="hud-bracket hud-bracket-br" />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">
                  Director Extraction Efficiency Matrix
                </span>
                <h3 className="text-lg font-bold text-white mt-0.5">
                  Tax-Free DLA Repayment vs. Dividend Distribution vs. PAYE Salary
                </h3>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-neutral-400 font-mono">Extraction Target:</span>
                <span className="text-lg font-mono font-bold text-emerald-400">
                  {formatGBP(extractionAmount)}
                </span>
              </div>
            </div>

            {/* Slider */}
            <div>
              <div className="flex justify-between text-xs mb-1 font-mono text-neutral-400">
                <span>Withdrawal Amount: {formatGBP(extractionAmount)}</span>
                <span>Max: &pound;100,000</span>
              </div>
              <input
                type="range"
                min="5000"
                max="100000"
                step="2500"
                value={extractionAmount}
                onChange={(e) => setExtractionAmount(Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer h-2 bg-neutral-800 rounded-lg"
              />
            </div>

            {/* Three Extraction Pathways */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Option 1: DLA Repayment (Clear Winner) */}
              <div className="p-5 rounded-xl bg-gradient-to-b from-emerald-950/30 to-[#0a140f] border-2 border-emerald-500/50 hud-panel space-y-3 relative">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-400 font-mono">
                    1. DLA REPAYMENT
                  </span>
                  <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500 text-black font-bold">
                    RECOMMENDED
                  </span>
                </div>

                <div className="space-y-2 text-xs font-mono pt-2">
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Withdrawal Gross:</span>
                    <span className="text-white">{formatGBP(extractionAmount)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-400">
                    <span>Personal Income Tax:</span>
                    <span>&pound;0.00 (0%)</span>
                  </div>
                  <div className="flex justify-between text-emerald-400">
                    <span>National Insurance:</span>
                    <span>&pound;0.00 (0%)</span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-bold">
                    <span className="text-emerald-400">Net in Director Pocket:</span>
                    <span className="text-emerald-400 font-mono">{formatGBP(dlaNet)}</span>
                  </div>
                </div>

                <p className="text-[11px] text-neutral-400 border-t border-white/5 pt-2">
                  If the director lent funds to the company (e.g. property deposit), repayments are 100% tax-free capital return.
                </p>
              </div>

              {/* Option 2: Dividends */}
              <div className="p-5 rounded-xl bg-[#0c0c0c] border border-white/10 hud-panel space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white font-mono">2. DIVIDENDS</span>
                  <span className="text-[10px] font-mono text-neutral-400">Post-Tax</span>
                </div>

                <div className="space-y-2 text-xs font-mono pt-2">
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Gross Dividend:</span>
                    <span className="text-white">{formatGBP(extractionAmount)}</span>
                  </div>
                  <div className="flex justify-between text-ruby-400">
                    <span>Higher Rate Tax (33.75%):</span>
                    <span>-{formatGBP(dividendPersonalTax)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-400">
                    <span>National Insurance:</span>
                    <span>&pound;0.00</span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-bold">
                    <span className="text-white">Net in Director Pocket:</span>
                    <span className="text-white font-mono">{formatGBP(dividendNet)}</span>
                  </div>
                </div>

                <p className="text-[11px] text-neutral-400 border-t border-white/5 pt-2">
                  Paid from profits after Corporation Tax. Subject to personal dividend tax of 33.75% for higher-rate taxpayers.
                </p>
              </div>

              {/* Option 3: PAYE Salary */}
              <div className="p-5 rounded-xl bg-[#0c0c0c] border border-white/10 hud-panel space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white font-mono">3. PAYE SALARY</span>
                  <span className="text-[10px] font-mono text-neutral-400">Employment</span>
                </div>

                <div className="space-y-2 text-xs font-mono pt-2">
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Gross Salary:</span>
                    <span className="text-white">{formatGBP(extractionAmount)}</span>
                  </div>
                  <div className="flex justify-between text-ruby-400">
                    <span>Income Tax + EE NI:</span>
                    <span>-{formatGBP(incomeTaxAndEeNi)}</span>
                  </div>
                  <div className="flex justify-between text-ruby-400">
                    <span>Employer NI (13.8%):</span>
                    <span>-{formatGBP(employerNi)}</span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-bold">
                    <span className="text-white">Net in Director Pocket:</span>
                    <span className="text-white font-mono">{formatGBP(salaryNet)}</span>
                  </div>
                </div>

                <p className="text-[11px] text-neutral-400 border-t border-white/5 pt-2">
                  High combined tax and National Insurance burden once exceeding the personal allowance threshold.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (isAuthenticated) {
    return (
      <div className="min-h-screen bg-black text-neutral-100 flex flex-col font-sans selection:bg-white/20 selection:text-white">
        <Header />
        <div className="flex flex-1 w-full max-w-[1600px] mx-auto">
          <Sidebar />
          <main className="flex-1 min-w-0 p-3 sm:p-6 lg:p-8 pb-32 lg:pb-12 overflow-x-hidden">
            {simulatorContent}
          </main>
        </div>
        <MobileBottomDock />
        <MobileSlideMenu />
        <ToastContainer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-neutral-100 flex flex-col font-sans selection:bg-white/20 selection:text-white overflow-x-hidden">
      <PublicSiteHeader />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pt-24 sm:pt-28 pb-16">
        {simulatorContent}
      </main>
      <PublicSiteFooter />
    </div>
  );
}
