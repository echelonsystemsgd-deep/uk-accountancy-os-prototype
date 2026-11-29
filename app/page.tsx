"use client";

import React, { useState } from "react";
import Link from "next/link";
import HeroCanvas from "@/components/canvas/HeroCanvas";
import { formatGBP } from "@/lib/accounting/doubleEntryEngine";
import {
  ArrowRight,
  ShieldCheck,
  Building,
  Cpu,
  Layers,
  FileCheck2,
  Lock,
  ChevronRight,
  Calculator,
  Landmark,
  Scale,
  Sparkles,
  CheckCircle2,
  Terminal,
} from "lucide-react";

export default function LandingPage() {
  const [activePreviewTab, setActivePreviewTab] = useState<"spv" | "agency" | "ledger">("spv");
  const [demoPortfolioVal, setDemoPortfolioVal] = useState<number>(1280000);
  const [demoRent, setDemoRent] = useState<number>(75600);

  // Quick S24 demo calculation
  const demoMortgageInterest = (demoPortfolioVal * 0.65 * 0.052);
  const demoTaxSaved = Math.round(demoMortgageInterest * 0.20); // 20% diff for higher-rate taxpayer

  return (
    <div className="relative min-h-screen bg-black text-white selection:bg-white/20 selection:text-white font-sans overflow-x-hidden">
      {/* Three.js Interactive WebGL Particle Background */}
      <HeroCanvas />

      {/* Subtle Radial Glow / Background Grid (Resend signature) */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[550px] pointer-events-none opacity-25"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 0%, rgba(255, 255, 255, 0.2), transparent 70%)",
        }}
      />

      {/* Global Navigation Bar (Resend Style) */}
      <nav className="relative z-20 w-full border-b border-white/[0.08] backdrop-blur-md bg-black/60 sticky top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center font-cinzel font-bold text-sm tracking-wider text-white group-hover:border-white/50 transition-colors">
              MW
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-cinzel font-bold tracking-wider text-white">
                MERCIAN WEALTH
              </span>
              <span className="text-[9px] uppercase font-mono tracking-widest text-neutral-400">
                Accounting OS
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-6 text-xs text-neutral-400 font-medium">
            <a href="#dual-entities" className="hover:text-white transition-colors">
              Dual Entities
            </a>
            <a href="#s24-engine" className="hover:text-white transition-colors">
              Section 24 SPV
            </a>
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <Link href="/simulator" className="hover:text-white transition-colors">
              Tax Simulator
            </Link>
          </div>

          {/* CTA Buttons */}
          <div className="flex items-center space-x-3">
            <Link
              href="/login"
              className="text-xs font-mono text-neutral-300 hover:text-white px-3 py-1.5 rounded-lg hover:bg-white/5 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/dashboard"
              className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-white text-black font-semibold text-xs hover:bg-neutral-200 transition-all shadow-[0_0_20px_rgba(255,255,255,0.15)]"
            >
              <span>Launch OS</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 pb-20">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          {/* Status Badge */}
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-neutral-300 text-xs font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Next-Gen Accounting for UK SPVs & Automation Agencies</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.08] font-cinzel">
            The Accounting OS for Sovereign Operators.
          </h1>

          {/* Subheading */}
          <p className="text-sm sm:text-base text-neutral-400 max-w-2xl mx-auto leading-relaxed">
            Institutional multi-entity platform purpose-built for property SPV portfolios and high-ticket tech agencies. Strict double-entry general ledger, automated Section 24 corporate mortgage relief, real-time banking feeds, and HMRC MTD VAT.
          </p>

          {/* Primary Action Row */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/login"
              className="flex items-center space-x-2 px-5 py-3 rounded-xl bg-white text-black font-semibold text-xs sm:text-sm hover:bg-neutral-200 transition-all shadow-[0_0_25px_rgba(255,255,255,0.2)]"
            >
              <span>Enter Accounting Portal</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/simulator"
              className="flex items-center space-x-2 px-5 py-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-white border border-white/15 text-xs sm:text-sm transition-all"
            >
              <Calculator className="w-4 h-4 text-neutral-400" />
              <span>Section 24 Tax Simulator</span>
            </Link>
          </div>
        </div>

        {/* Resend-Style Interactive Product Mockup */}
        <div className="mt-14 sm:mt-20 max-w-5xl mx-auto">
          <div className="rounded-2xl border border-white/15 bg-gradient-to-b from-white/[0.06] to-black/80 backdrop-blur-xl p-2 sm:p-4 shadow-2xl relative resend-card">
            {/* Top Bar with Window Dots & Tabs */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10 px-2 pt-1">
              <div className="flex items-center space-x-2">
                <div className="w-2.5 h-2.5 rounded-full bg-neutral-700" />
                <div className="w-2.5 h-2.5 rounded-full bg-neutral-700" />
                <div className="w-2.5 h-2.5 rounded-full bg-neutral-700" />
                <span className="text-[11px] font-mono text-neutral-400 ml-2">
                  mercianwealth-os://live-console
                </span>
              </div>

              {/* Mockup Tabs */}
              <div className="flex items-center space-x-1 p-1 bg-white/5 rounded-xl border border-white/10 self-start sm:self-auto">
                <button
                  onClick={() => setActivePreviewTab("spv")}
                  className={`px-3 py-1 rounded-lg text-xs font-mono transition-all ${
                    activePreviewTab === "spv"
                      ? "bg-white text-black font-bold"
                      : "text-neutral-400 hover:text-white"
                  }`}
                >
                  Sukhpreet SPV (Property)
                </button>
                <button
                  onClick={() => setActivePreviewTab("agency")}
                  className={`px-3 py-1 rounded-lg text-xs font-mono transition-all ${
                    activePreviewTab === "agency"
                      ? "bg-white text-black font-bold"
                      : "text-neutral-400 hover:text-white"
                  }`}
                >
                  Mercian Automation (Agency)
                </button>
                <button
                  onClick={() => setActivePreviewTab("ledger")}
                  className={`px-3 py-1 rounded-lg text-xs font-mono transition-all ${
                    activePreviewTab === "ledger"
                      ? "bg-white text-black font-bold"
                      : "text-neutral-400 hover:text-white"
                  }`}
                >
                  Double-Entry Ledger
                </button>
              </div>
            </div>

            {/* Mockup Dynamic Content */}
            <div className="p-4 sm:p-6 space-y-4">
              {activePreviewTab === "spv" && (
                <div className="space-y-4 animate-in fade-in">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div>
                      <span className="text-xs font-mono text-neutral-400">
                        ENTITY: SUKHPREET KAUR LEGACY WEALTH LIMITED &bull; CO. REG: 15984210
                      </span>
                      <h3 className="text-lg font-cinzel font-bold text-white mt-0.5">
                        Freehold SPV Portfolio & Section 24 Relief
                      </h3>
                    </div>
                    <div className="text-right font-mono">
                      <span className="text-[10px] text-neutral-500 uppercase">Portfolio Valuation</span>
                      <div className="text-xl font-bold text-white">&pound;1,280,000.00</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
                    <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
                      <span className="text-neutral-400 text-[10px] uppercase">Mortgage Borrowing</span>
                      <div className="text-base font-bold text-amber-400 mt-1">&pound;775,000.00</div>
                      <span className="text-[10px] text-neutral-500">60.5% Average LTV</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
                      <span className="text-neutral-400 text-[10px] uppercase">Annual Rent Roll</span>
                      <div className="text-base font-bold text-white mt-1">&pound;75,600.00/yr</div>
                      <span className="text-[10px] text-neutral-500">3 AST Tenancies Active</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
                      <span className="text-neutral-400 text-[10px] uppercase">S24 Allowable Interest</span>
                      <div className="text-base font-bold text-emerald-400 mt-1">&pound;40,300.00/yr</div>
                      <span className="text-[10px] text-emerald-400">100% Tax Deductible in SPV</span>
                    </div>
                  </div>
                </div>
              )}

              {activePreviewTab === "agency" && (
                <div className="space-y-4 animate-in fade-in">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div>
                      <span className="text-xs font-mono text-neutral-400">
                        ENTITY: MERCIAN WEALTH AUTOMATION &bull; VAT: GB 482 9102 73
                      </span>
                      <h3 className="text-lg font-cinzel font-bold text-white mt-0.5">
                        Client Retainers & Standard 20% MTD VAT
                      </h3>
                    </div>
                    <div className="text-right font-mono">
                      <span className="text-[10px] text-neutral-500 uppercase">Monthly Recurring AR</span>
                      <div className="text-xl font-bold text-white">&pound;28,500.00</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
                    <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
                      <span className="text-neutral-400 text-[10px] uppercase">Box 1 Output VAT</span>
                      <div className="text-base font-bold text-white mt-1">&pound;5,700.00</div>
                      <span className="text-[10px] text-neutral-500">20% Standard Rate</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
                      <span className="text-neutral-400 text-[10px] uppercase">Subcontractor COS</span>
                      <div className="text-base font-bold text-rose-400 mt-1">&pound;7,200.00</div>
                      <span className="text-[10px] text-neutral-500">Direct Delivery Costs</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
                      <span className="text-neutral-400 text-[10px] uppercase">Net Operating Margin</span>
                      <div className="text-base font-bold text-emerald-400 mt-1">68.4%</div>
                      <span className="text-[10px] text-neutral-500">Post-Contractor P&amp;L</span>
                    </div>
                  </div>
                </div>
              )}

              {activePreviewTab === "ledger" && (
                <div className="space-y-4 animate-in fade-in">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div>
                      <span className="text-xs font-mono text-neutral-400">
                        AUDIT ENGINE: STRICT DOUBLE-ENTRY GENERAL LEDGER
                      </span>
                      <h3 className="text-lg font-cinzel font-bold text-white mt-0.5">
                        Mathematical Parity Check &bull; FRS 102/105
                      </h3>
                    </div>
                    <div className="text-right font-mono">
                      <span className="text-[10px] text-neutral-500 uppercase">Delta Variance</span>
                      <div className="text-xl font-bold text-emerald-400">&Delta; &pound;0.00</div>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-black/50 border border-white/10 font-mono text-xs space-y-1.5">
                    <div className="flex justify-between text-neutral-400">
                      <span>Total General Ledger Debits:</span>
                      <span className="text-white font-bold">&pound;1,348,750.00</span>
                    </div>
                    <div className="flex justify-between text-neutral-400">
                      <span>Total General Ledger Credits:</span>
                      <span className="text-white font-bold">&pound;1,348,750.00</span>
                    </div>
                    <div className="flex justify-between text-emerald-400 border-t border-white/10 pt-1.5">
                      <span>Engine Status:</span>
                      <span className="font-bold">100% BALANCED &bull; READY FOR STATUTORY FILING</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Interactive Quick S24 Tax Calculator Preview */}
        <div id="s24-engine" className="mt-24 max-w-4xl mx-auto p-6 sm:p-8 rounded-2xl border border-white/15 bg-gradient-to-b from-white/[0.04] to-black resend-card">
          <div className="text-center max-w-2xl mx-auto space-y-2 mb-6">
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400">
              Interactive Section 24 Forecaster
            </span>
            <h2 className="text-2xl sm:text-3xl font-cinzel font-bold text-white">
              See How Much Tax You Save Holding via SPV
            </h2>
            <p className="text-xs text-neutral-400">
              Under UK Section 24 (Finance Act 2015), personal landlords pay tax on gross rent without mortgage interest deduction. Corporate SPVs deduct 100% of mortgage interest as a business expense.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            {/* Sliders */}
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span className="text-neutral-400">Portfolio Value:</span>
                  <span className="font-bold text-white">{formatGBP(demoPortfolioVal)}</span>
                </div>
                <input
                  type="range"
                  min="300000"
                  max="3000000"
                  step="50000"
                  value={demoPortfolioVal}
                  onChange={(e) => setDemoPortfolioVal(Number(e.target.value))}
                  className="w-full accent-white cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span className="text-neutral-400">Gross Annual Rent:</span>
                  <span className="font-bold text-white">{formatGBP(demoRent)}/yr</span>
                </div>
                <input
                  type="range"
                  min="20000"
                  max="200000"
                  step="5000"
                  value={demoRent}
                  onChange={(e) => setDemoRent(Number(e.target.value))}
                  className="w-full accent-white cursor-pointer"
                />
              </div>

              <div className="text-[11px] font-mono text-neutral-500 pt-1">
                Assuming standard 65% LTV mortgage debt and 5.2% commercial interest rate.
              </div>
            </div>

            {/* Calculated Result Card */}
            <div className="p-5 rounded-xl bg-white/[0.04] border border-white/10 space-y-3 text-center">
              <span className="text-xs font-mono uppercase tracking-wider text-neutral-400 block">
                Estimated Annual Tax Saved via SPV
              </span>
              <div className="text-3xl sm:text-4xl font-bold font-mono text-emerald-400">
                {formatGBP(demoTaxSaved)}/yr
              </div>
              <div className="text-xs text-neutral-400 font-mono">
                5-Year Cumulative Wealth Saved:{" "}
                <span className="text-white font-bold">{formatGBP(demoTaxSaved * 5)}</span>
              </div>
              <Link
                href="/simulator"
                className="inline-flex items-center space-x-1.5 text-xs text-neutral-300 hover:text-white font-mono pt-2"
              >
                <span>Open Full Multi-Tier Simulator</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Dual Entities Section */}
        <div id="dual-entities" className="mt-24 space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-400">
              Multi-Entity Sovereignty
            </span>
            <h2 className="text-2xl sm:text-3xl font-cinzel font-bold text-white">
              Engineered for Your Two Core UK Businesses
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {/* Entity 1 Card */}
            <div className="p-6 rounded-2xl border border-white/10 bg-white/[0.02] hover:border-white/20 transition-all space-y-4 resend-card">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white">
                  <Building className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-cinzel font-bold text-base text-white">
                    Sukhpreet Kaur Legacy Wealth Ltd
                  </h3>
                  <span className="text-[10px] font-mono text-neutral-400">
                    Company No: 15984210 &bull; Property SPV
                  </span>
                </div>
              </div>

              <p className="text-xs text-neutral-400 leading-relaxed">
                Dedicated FRS 105 property investment ledger with automated AST tenancy registries, deposit protection escrows, Section 24 corporate mortgage relief, and Capital vs Revenue repair apportionment.
              </p>

              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs font-mono text-neutral-300">
                <span>Director: Sukhpreet Kaur</span>
                <Link href="/login" className="text-white hover:underline flex items-center space-x-1">
                  <span>Access SPV</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Entity 2 Card */}
            <div className="p-6 rounded-2xl border border-white/10 bg-white/[0.02] hover:border-white/20 transition-all space-y-4 resend-card">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white">
                  <Cpu className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-cinzel font-bold text-base text-white">
                    Mercian Wealth Automation
                  </h3>
                  <span className="text-[10px] font-mono text-neutral-400">
                    Trading Entity &bull; Technology &amp; AI Agency
                  </span>
                </div>
              </div>

              <p className="text-xs text-neutral-400 leading-relaxed">
                Active commercial agency ledger with client retainer invoicing, automated 20% standard UK MTD VAT Box 1-9 filing, subcontractor cost tracking, and real-time P&amp;L margin analysis.
              </p>

              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs font-mono text-neutral-300">
                <span>VAT Scheme: Standard 20%</span>
                <Link href="/login" className="text-white hover:underline flex items-center space-x-1">
                  <span>Access Agency</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Grid (Resend Style) */}
        <div id="features" className="mt-24 space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-400">
              Technical Capabilities
            </span>
            <h2 className="text-2xl sm:text-3xl font-cinzel font-bold text-white">
              Built Beyond QuickBooks and Xero
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-6xl mx-auto">
            <div className="p-5 rounded-xl border border-white/10 bg-white/[0.02] space-y-2 resend-card">
              <Scale className="w-5 h-5 text-white" />
              <h4 className="font-bold text-sm text-white">Double-Entry Core</h4>
              <p className="text-xs text-neutral-400">
                Mathematical balance enforcement ensuring zero unallocated variances across all nominal codes.
              </p>
            </div>
            <div className="p-5 rounded-xl border border-white/10 bg-white/[0.02] space-y-2 resend-card">
              <Landmark className="w-5 h-5 text-white" />
              <h4 className="font-bold text-sm text-white">Bank Feeds & Match</h4>
              <p className="text-xs text-neutral-400">
                Automated multi-account transaction matching for NatWest Commercial and Starling Business accounts.
              </p>
            </div>
            <div className="p-5 rounded-xl border border-white/10 bg-white/[0.02] space-y-2 resend-card">
              <ShieldCheck className="w-5 h-5 text-white" />
              <h4 className="font-bold text-sm text-white">HMRC MTD Ready</h4>
              <p className="text-xs text-neutral-400">
                Compliant Box 1-9 calculations with instant XML schema generation and digital audit trail.
              </p>
            </div>
            <div className="p-5 rounded-xl border border-white/10 bg-white/[0.02] space-y-2 resend-card">
              <FileCheck2 className="w-5 h-5 text-white" />
              <h4 className="font-bold text-sm text-white">A4 Vector PDF Engine</h4>
              <p className="text-xs text-neutral-400">
                Client-side generation of HMRC-compliant sales invoices and official DLA board minute certificates.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom CTA Banner */}
        <div className="mt-28 p-8 sm:p-12 rounded-3xl border border-white/15 bg-gradient-to-b from-white/[0.06] to-black text-center space-y-6 max-w-4xl mx-auto resend-card">
          <h2 className="text-3xl sm:text-4xl font-cinzel font-bold text-white">
            Experience the Mercian Wealth Standard.
          </h2>
          <p className="text-sm text-neutral-400 max-w-xl mx-auto">
            Log in to manage Sukhpreet Kaur Legacy Wealth Limited or Mercian Wealth Automation with sovereign control.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/login"
              className="px-6 py-3 rounded-xl bg-white text-black font-semibold text-sm hover:bg-neutral-200 transition-all shadow-[0_0_30px_rgba(255,255,255,0.25)]"
            >
              Client Login Portal
            </Link>
            <Link
              href="/dashboard"
              className="px-6 py-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-white border border-white/15 text-sm transition-all"
            >
              Direct Ledger Console
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/[0.08] py-8 text-center text-xs text-neutral-500 font-mono">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>&copy; 2026 Mercian Wealth &bull; Accounting Operating System</span>
          <span className="text-neutral-400">
            Sister Platform to{" "}
            <a href="https://mercianwealth.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-white">
              mercianwealth.com
            </a>
          </span>
          <span>FRS 102 (1A) &bull; FRS 105 &bull; HMRC MTD</span>
        </div>
      </footer>
    </div>
  );
}
