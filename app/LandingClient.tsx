"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import PublicSiteHeader from "@/components/shared/PublicSiteHeader";
import PublicSiteFooter from "@/components/shared/PublicSiteFooter";
import CerboWorldCanvas from "@/components/canvas/CerboWorldCanvas";
import {
  ShieldCheck,
  Building2,
  Cpu,
  ArrowRight,
  TrendingUp,
  Receipt,
  CheckCircle2,
  Landmark,
  Scale,
  Sparkles,
  ChevronRight,
} from "lucide-react";

export default function LandingPage() {
  // HUD Real-time Metrics
  const [hudSec, setHudSec] = useState("01");
  const [hudPct, setHudPct] = useState("000");
  const [hudFps, setHudFps] = useState(60);
  const [clockTime, setClockTime] = useState("12:00:00");
  const [scrollProgress, setScrollProgress] = useState(0);

  // Live Section 24 Interactive Calculator state
  const [mortgageInterest, setMortgageInterest] = useState<number>(14000);
  const [rentalProfit, setRentalProfit] = useState<number>(36000);

  // Section 24 Tax Comparison
  // Personal ownership: Taxed on total rental profit without interest deduction, minus 20% basic rate reducer
  const personalTaxableProfit = rentalProfit + mortgageInterest;
  const personalGrossTax = personalTaxableProfit * 0.40; // Higher rate 40%
  const personalTaxReducer = mortgageInterest * 0.20;
  const personalNetTax = Math.max(0, personalGrossTax - personalTaxReducer);
  const spvTaxableProfit = rentalProfit; // 100% mortgage interest deducted
  const spvNetTax = spvTaxableProfit * 0.19; // 19% small profits rate
  const annualSavings = Math.max(0, personalNetTax - spvNetTax);

  // Listen to custom HUD events from Three.js scene
  useEffect(() => {
    const handleHud = (e: any) => {
      if (e.detail) {
        setHudSec(String(e.detail.sec).padStart(2, "0"));
        setHudPct(String(e.detail.pct).padStart(3, "0"));
        setHudFps(e.detail.fps || 60);
      }
    };
    window.addEventListener("cerbo-hud", handleHud);

    const timer = setInterval(() => {
      const now = new Date();
      setClockTime(
        now.toLocaleTimeString("en-GB", {
          timeZone: "Europe/London",
          hour12: false,
        })
      );
    }, 1000);

    const handleScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setScrollProgress(pct);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("cerbo-hud", handleHud);
      window.removeEventListener("scroll", handleScroll);
      clearInterval(timer);
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-black text-[#EDEDED] selection:bg-white/20 selection:text-white overflow-x-hidden">
      {/* 1. Full-Screen Procedural Three.js 3D WebGL Canvas */}
      <CerboWorldCanvas />

      {/* 2. Fixed Viewport HUD Reticles, Crosshairs & Progress */}
      <div className="hud" aria-hidden="true">
        <span className="hud__corner hud__corner--tl" />
        <span className="hud__corner hud__corner--tr" />
        <span className="hud__corner hud__corner--bl" />
        <span className="hud__corner hud__corner--br" />

        <span className="hud__cross hud__cross--a" />
        <span className="hud__cross hud__cross--b" />
        <span className="hud__cross hud__cross--c" />
        <span className="hud__cross hud__cross--d" />

        <p className="hud__read hud__read--l">
          <span className="text-neutral-400">SEC</span> <b className="text-emerald-400">{hudSec}</b>/<span className="text-neutral-400">08</span> · <b className="text-white">{hudPct}</b>%
        </p>

        <p className="hud__read hud__read--r">
          <span className="text-neutral-400">LONDON</span> <b className="text-white">{clockTime}</b> · <span className="text-emerald-400 font-semibold">{hudFps} FPS</span>
        </p>

        <div className="hud__bar">
          <span style={{ transform: `scaleY(${scrollProgress})` }} />
        </div>
      </div>

      {/* 3. Global Fixed Navigation Header */}
      <PublicSiteHeader />

      {/* 4. Sequential Scrollable Page Sections */}
      <main className="relative z-10">
        {/* SEC 01 — HERO */}
        <section
          id="hero"
          className="relative min-h-[100svh] min-h-[560px] flex items-center px-4 sm:px-12 lg:px-16 pt-24 sm:pt-32 pb-16 sm:pb-20 w-full"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center w-full max-w-7xl mx-auto">
            <div className="lg:col-span-7 space-y-6">
              <div className="cerbo-label">
                <span>
                  <span className="text-emerald-400 font-bold mr-1.5">◆</span>
                  <span className="hidden sm:inline">SEC 01 — Property SPV · Trading Agency · Double-Entry OS</span>
                  <span className="sm:hidden">SEC 01 — SPV Property & Trading OS</span>
                </span>
              </div>

              <h1 className="cerbo-title max-w-4xl text-white">
                <span className="cerbo-line">
                  <span className="cerbo-line__in">
                    <span className="text-emerald-400">ACCOUNTING</span> PEOPLE TRUST,
                  </span>
                </span>
                <span className="cerbo-line">
                  <span className="cerbo-line__in">
                    <span className="text-emerald-400">SYSTEMS</span> THAT BUILD
                  </span>
                </span>
                <span className="cerbo-line">
                  <span className="cerbo-line__in">
                    WEALTH FOR YOU
                  </span>
                </span>
              </h1>

              <p className="text-neutral-300 max-w-xl text-sm sm:text-base font-light leading-relaxed font-sans bg-black/60 backdrop-blur-md p-3.5 rounded-lg border border-white/10">
                Statutory UK accountancy software engineered to exceed QuickBooks and Xero. Built specifically for high-growth Special Purpose Property Vehicles and trading automation agencies with real-time FRS 102/105 balanced double-entry compliance.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-3 w-full sm:w-auto">
                <Link
                  href="/custom-software"
                  className="cerbo-pill cerbo-pill--solid !text-black !bg-white justify-center hover:!bg-neutral-200 transition-all shadow-[0_0_20px_rgba(255,255,255,0.15)]"
                >
                  <span className="!text-black font-semibold">Explore Architecture</span>
                  <span className="cerbo-pill__dot !bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                </Link>

                <Link
                  href="/simulator"
                  className="cerbo-pill justify-center border-white/20 hover:border-emerald-400 hover:text-emerald-300 transition-all"
                >
                  <span>Interactive Simulator</span>
                  <span className="cerbo-pill__dot !bg-emerald-400 shadow-[0_0_8px_#10b981]" />
                </Link>
              </div>
            </div>

            {/* Right Stage: Dedicated space for the 3D WebGL Hologram */}
            <div className="hidden lg:block lg:col-span-5 pointer-events-none" />
          </div>

          <div className="absolute right-8 bottom-12 hidden md:flex items-center space-x-3 text-neutral-500 font-mono text-[10px] uppercase tracking-widest">
            <span className="w-12 h-px bg-white/20" />
            <span>Scroll Down to Explore</span>
          </div>
        </section>

        {/* SEC 02 — APPROACH */}
        <section
          id="approach"
          className="relative min-h-screen flex items-center px-4 sm:px-12 lg:px-16 pt-24 sm:pt-32 pb-16 sm:pb-20 w-full"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center w-full max-w-7xl mx-auto">
            <div className="lg:col-span-7 space-y-6">
              <div className="cerbo-label">
                <span><span className="text-emerald-400 font-bold">◆</span> SEC 02 — Statutory Mandate & FRS Compliance</span>
              </div>

              <h2 className="cerbo-title text-white">
                <span className="cerbo-line">
                  <span className="cerbo-line__in">
                    First the rules,
                  </span>
                </span>
                <span className="cerbo-line">
                  <span className="cerbo-line__in">
                    <span className="text-emerald-400 italic">then the ledger</span>
                  </span>
                </span>
              </h2>

              <p className="text-neutral-300 max-w-2xl text-base font-light leading-relaxed bg-black/50 backdrop-blur-sm p-3 rounded-xl border border-white/10">
                Before writing code or reconciling bank feeds, we build around statutory reality: Section 24 ITTOIA 2005 corporate mortgage interest relief, FRS 105 micro-entity balance sheets, and HMRC MTD quarterly VAT thresholds. Every pound is verified through authentic double-entry debit and credit journals.
              </p>

              {/* Interactive Section 24 Calculator */}
              <div className="mt-6 p-4 sm:p-6 rounded-2xl bg-black/60 border border-white/10 backdrop-blur-md max-w-2xl space-y-6">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center space-x-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    <h3 className="font-cinzel font-bold text-white text-base">
                      Section 24 Corporate Tax Relief Simulator
                    </h3>
                  </div>
                  <span className="text-[10px] font-mono uppercase bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20">
                    ITTOIA 2005 vs CTA 2010
                  </span>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs font-mono text-neutral-400 mb-2">
                      <span>Annual Mortgage Interest Paid:</span>
                      <span className="text-white font-bold">£{mortgageInterest.toLocaleString()}</span>
                    </div>
                    <input
                      type="range"
                      min={4000}
                      max={50000}
                      step={1000}
                      value={mortgageInterest}
                      onChange={(e) => setMortgageInterest(Number(e.target.value))}
                      className="w-full accent-emerald-400 bg-neutral-800 rounded-lg cursor-pointer h-1.5"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-mono text-neutral-400 mb-2">
                      <span>Net Annual Rental Profit (Before Interest):</span>
                      <span className="text-white font-bold">£{rentalProfit.toLocaleString()}</span>
                    </div>
                    <input
                      type="range"
                      min={10000}
                      max={120000}
                      step={2000}
                      value={rentalProfit}
                      onChange={(e) => setRentalProfit(Number(e.target.value))}
                      className="w-full accent-emerald-400 bg-neutral-800 rounded-lg cursor-pointer h-1.5"
                    />
                  </div>

                  {/* Savings Metric */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-white/10 font-mono text-xs">
                    <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                      <span className="text-neutral-500 text-[10px] block">Personal Ownership Tax</span>
                      <span className="text-rose-400 font-bold text-sm">£{Math.round(personalNetTax).toLocaleString()}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                      <span className="text-neutral-500 text-[10px] block">SPV Corporate Tax (19%)</span>
                      <span className="text-emerald-400 font-bold text-sm">£{Math.round(spvNetTax).toLocaleString()}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                      <span className="text-emerald-300 text-[10px] block font-semibold">Annual Tax Saved in SPV</span>
                      <span className="text-emerald-400 font-bold text-base">£{Math.round(annualSavings).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Stage: Dedicated space for the 3D Compass Hologram */}
            <div className="hidden lg:block lg:col-span-5 pointer-events-none" />
          </div>
        </section>

        {/* SEC 03 — SPV PROPERTY (Stage: browser) */}
        <section
          id="spv"
          className="relative min-h-screen flex items-center px-4 sm:px-12 lg:px-16 pt-24 sm:pt-32 pb-16 sm:pb-20 w-full"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center w-full max-w-7xl mx-auto">
            <div className="lg:col-span-7 space-y-6">
              <div className="cerbo-label">
                <span><span className="text-emerald-400 font-bold">◆</span> SEC 03 — SPV Property & Asset Architecture</span>
              </div>

              <h2 className="cerbo-title text-white">
                <span className="cerbo-line">
                  <span className="cerbo-line__in">
                    Turn rental assets into
                  </span>
                </span>
                <span className="cerbo-line">
                  <span className="cerbo-line__in">
                    <span className="text-emerald-400 italic">tax-free wealth</span>
                  </span>
                </span>
              </h2>

              <p className="text-neutral-300 text-base font-light leading-relaxed bg-black/60 backdrop-blur-sm p-3.5 rounded-xl border border-white/10">
                Purpose-built for <b>UK Property SPV Holding Companies</b>. Full multi-unit AST rent roll tracking, tenancy deposit scheme indexing, HMO compliance schedules, and clear HMRC separation between structural capital additions and allowable revenue repairs.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-5 rounded-2xl bg-black/75 border border-white/10 backdrop-blur-md space-y-2">
                  <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold">Section 24 Shield</span>
                  <h4 className="text-sm font-bold text-white">100% Mortgage Finance Relief</h4>
                  <p className="text-xs text-neutral-400">
                    Deduct all commercial & SPV buy-to-let mortgage interest payments directly from trading profits before Corporation Tax.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-black/75 border border-white/10 backdrop-blur-md space-y-2">
                  <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold">Capital Additions vs Repairs</span>
                  <h4 className="text-sm font-bold text-white">HMRC Distinctions Built-In</h4>
                  <p className="text-xs text-neutral-400">
                    Automatically separate refurbishment capital improvements from allowable repairs to protect Capital Gains & CT600 audit trails.
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <Link href="/work#spv-vehicle" className="cerbo-pill">
                  <span>Explore SPV Architecture</span>
                  <span className="cerbo-pill__dot !bg-emerald-400" />
                </Link>
              </div>
            </div>

            {/* Right Stage: Dedicated space for the 3D Asset Contract Hologram */}
            <div className="hidden lg:block lg:col-span-5 pointer-events-none" />
          </div>
        </section>

        {/* SEC 04 — AUTOMATION (Stage: gears) */}
        <section
          id="automation"
          className="relative min-h-screen flex items-center px-4 sm:px-12 lg:px-16 pt-24 sm:pt-32 pb-16 sm:pb-20 w-full"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center w-full max-w-7xl mx-auto">
            <div className="lg:col-span-7 space-y-6">
              <div className="cerbo-label">
                <span><span className="text-emerald-400 font-bold">◆</span> SEC 04 — Automation & Trading Agency</span>
              </div>

              <h2 className="cerbo-title text-white">
                <span className="cerbo-line">
                  <span className="cerbo-line__in">
                    Repetitive work;
                  </span>
                </span>
                <span className="cerbo-line">
                  <span className="cerbo-line__in">
                    <span className="text-emerald-400 italic">done</span> by the computer
                  </span>
                </span>
              </h2>

              <p className="text-neutral-300 text-base font-light leading-relaxed bg-black/60 backdrop-blur-sm p-3.5 rounded-xl border border-white/10">
                Purpose-built for <b>UK Trading Limited Companies &amp; Agencies</b>. Live UK bank feeds reconciled in real time, PDF invoices and supplier bills automatically ordered and classified, and quarterly HMRC MTD Box 1–9 VAT returns computed with 20% Standard Rate validation.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-5 rounded-2xl bg-black/75 border border-white/10 backdrop-blur-md space-y-2">
                  <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold">Open Banking Auto-Match</span>
                  <h4 className="text-sm font-bold text-white">Confidence Scored Ingestion</h4>
                  <p className="text-xs text-neutral-400">
                    Direct feed matching against invoices, standing orders, and supplier bills with 98% accuracy confidence tags.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-black/75 border border-white/10 backdrop-blur-md space-y-2">
                  <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold">HMRC Making Tax Digital</span>
                  <h4 className="text-sm font-bold text-white">Live Box 1–9 Computation</h4>
                  <p className="text-xs text-neutral-400">
                    Instant calculation of Output Tax on client billings and allowable Input Tax on software architecture subscriptions.
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <Link href="/custom-software#calculator" className="cerbo-pill">
                  <span>Explore Automation Engine</span>
                  <span className="cerbo-pill__dot !bg-emerald-400" />
                </Link>
              </div>
            </div>

            {/* Right Stage: Dedicated space for the 3D Gears Hologram */}
            <div className="hidden lg:block lg:col-span-5 pointer-events-none" />
          </div>
        </section>

        {/* SEC 05 — ARTIFICIAL INTELLIGENCE & MACHINE LEDGER (Stage: spark) */}
        <section
          id="ai"
          className="relative min-h-screen flex items-center px-4 sm:px-12 lg:px-16 pt-24 sm:pt-32 pb-16 sm:pb-20 w-full"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center w-full max-w-7xl mx-auto">
            <div className="lg:col-span-7 space-y-6">
              <div className="cerbo-label">
                <span><span className="text-emerald-400 font-bold">◆</span> SEC 05 — AI & Machine General Ledger</span>
              </div>

              <h2 className="cerbo-title text-white">
                <span className="cerbo-line">
                  <span className="cerbo-line__in">
                    Accounting engine
                  </span>
                </span>
                <span className="cerbo-line">
                  <span className="cerbo-line__in">
                    <span className="text-emerald-400 italic">that knows</span> your numbers
                  </span>
                </span>
              </h2>

              <p className="text-neutral-300 text-base font-light leading-relaxed bg-black/60 backdrop-blur-sm p-3.5 rounded-xl border border-white/10">
                Every invoice and receipt is verified against balanced double-entry equations. The engine continuously watches the Director&apos;s Loan Account (DLA) to prevent illegal dividends and Section 455 CTA 2010 33.75% tax penalty traps.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-black/75 border border-white/10 backdrop-blur-md">
                  <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold block mb-1">Double Entry</span>
                  <span className="text-white font-mono font-bold text-sm block">DR = CR Balanced</span>
                  <span className="text-xs text-neutral-400 mt-1 block">Mathematical balance across 30+ nominal codes.</span>
                </div>

                <div className="p-4 rounded-xl bg-black/75 border border-white/10 backdrop-blur-md">
                  <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold block mb-1">DLA Protection</span>
                  <span className="text-white font-mono font-bold text-sm block">Section 455 Guard</span>
                  <span className="text-xs text-neutral-400 mt-1 block">Guards against overdrawn director loan tax penalties.</span>
                </div>

                <div className="p-4 rounded-xl bg-black/75 border border-white/10 backdrop-blur-md">
                  <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold block mb-1">CT600 Estimation</span>
                  <span className="text-white font-mono font-bold text-sm block">Marginal Relief Rate</span>
                  <span className="text-xs text-neutral-400 mt-1 block">Calculated dynamically between 19% and 25%.</span>
                </div>
              </div>

              <div className="pt-2">
                <Link href="/about" className="cerbo-pill">
                  <span>Inspect Statutory Standards</span>
                  <span className="cerbo-pill__dot !bg-emerald-400" />
                </Link>
              </div>
            </div>

            {/* Right Stage: Dedicated space for the 3D Pyramid Hologram */}
            <div className="hidden lg:block lg:col-span-5 pointer-events-none" />
          </div>
        </section>

        {/* SEC 06 — 3D PERSPECTIVE TILTED CARDS (Stage: ring) */}
        <section
          id="systems"
          className="relative min-h-screen flex flex-col justify-center px-4 sm:px-12 lg:px-16 pt-24 sm:pt-32 pb-16 sm:pb-20 max-w-7xl mx-auto w-full"
        >
          <div className="max-w-5xl space-y-4 mb-10">
            <div className="cerbo-label">
              <span><span className="text-emerald-400 font-bold">◆</span> SEC 06 — Proven Production Architecture</span>
            </div>
            <h2 className="cerbo-title text-white">
              <span className="cerbo-line">
                <span className="cerbo-line__in">
                  Tools that
                </span>
              </span>
              <span className="cerbo-line">
                <span className="cerbo-line__in">
                  <span className="text-emerald-400 italic">really work</span>
                </span>
              </span>
            </h2>
            <p className="text-neutral-300 max-w-xl text-base font-light bg-black/60 backdrop-blur-sm p-3.5 rounded-xl border border-white/10">
              Enterprise software in daily use across property investments and automation agencies. Inspect the active consoles below.
            </p>
          </div>

          {/* 3 Perspective-Tilted 3D Cards Hovering Above the Lake */}
          <div className="tcard-perspective grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl w-full">
            {/* Card 1: UK Property SPV Suite */}
            <Link href="/work#spv-vehicle" className="tcard tcard--left rounded-2xl p-6 sm:p-7 space-y-4 cursor-pointer block">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
                  SPV Property Vehicle
                </span>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  Section 24 Shield
                </span>
              </div>

              <h3 className="font-cinzel font-bold text-lg text-white">
                Property SPV Portfolio Ledger
              </h3>

              <div className="space-y-2 text-xs font-mono text-neutral-300">
                <div className="flex justify-between">
                  <span className="text-neutral-500">Tax Regime:</span>
                  <span className="text-white font-bold">CTA 2010 / CT600</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Mortgage Relief:</span>
                  <span className="text-emerald-400 font-bold">100% Deductible</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Tenancy Engine:</span>
                  <span className="text-white font-bold">AST &amp; Deposit Index</span>
                </div>
              </div>

              <p className="text-xs text-neutral-400 pt-2 border-t border-white/5 font-sans">
                Complete property portfolio accounting with AST rent rolls, 100% finance relief, and capital additions vs repairs tracking.
              </p>
            </Link>

            {/* Card 2: General Ledger Architecture */}
            <Link href="/work#statutory-engine" className="tcard rounded-2xl p-6 sm:p-7 space-y-4 cursor-pointer z-10 block">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
                  General Ledger Core
                </span>
                <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                  FRS 102 / 105
                </span>
              </div>

              <h3 className="font-cinzel font-bold text-lg text-white">
                Double-Entry Statutory Engine
              </h3>

              <div className="space-y-2 text-xs font-mono text-neutral-300">
                <div className="flex justify-between">
                  <span className="text-neutral-500">Nominal Codes:</span>
                  <span className="text-white font-bold">30+ UK Standard</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">PDF Ingestion:</span>
                  <span className="text-white font-bold">Auto-Order &amp; File</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Audit Trail:</span>
                  <span className="text-cyan-400 font-bold">Accountant Pack PDF</span>
                </div>
              </div>

              <p className="text-xs text-neutral-400 pt-2 border-t border-white/5 font-sans">
                Full chart of accounts, trial balance generation, automated PDF invoice filing, and year-end statutory packs for your accountant.
              </p>
            </Link>

            {/* Card 3: UK Trading & VAT Suite */}
            <Link href="/work#trading-agency" className="tcard tcard--right rounded-2xl p-6 sm:p-7 space-y-4 cursor-pointer block">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
                  Commercial Trading
                </span>
                <span className="text-[10px] font-mono text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
                  HMRC MTD VAT
                </span>
              </div>

              <h3 className="font-cinzel font-bold text-lg text-white">
                Trading &amp; Retainer Accounting Suite
              </h3>

              <div className="space-y-2 text-xs font-mono text-neutral-300">
                <div className="flex justify-between">
                  <span className="text-neutral-500">VAT Status:</span>
                  <span className="text-purple-400 font-bold">20% Standard Rate</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Invoicing:</span>
                  <span className="text-white font-bold">Vector A4 PDFs</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Bank Feeds:</span>
                  <span className="text-emerald-400 font-bold">Open Banking Live</span>
                </div>
              </div>

              <p className="text-xs text-neutral-400 pt-2 border-t border-white/5 font-sans">
                Client billing, automated supplier PDF capture, quarterly MTD Box 1–9 VAT returns, and live corporation tax provisioning.
              </p>
            </Link>
          </div>

          <div className="mt-10 flex justify-start">
            <Link href="/work" className="cerbo-pill">
              <span>See All Systems</span>
              <span className="cerbo-pill__dot !bg-emerald-400" />
            </Link>
          </div>
        </section>

        {/* SEC 07 — METHOD (Stage: board) */}
        <section
          id="method"
          className="relative min-h-screen flex flex-col justify-center px-4 sm:px-12 lg:px-16 pt-24 sm:pt-32 pb-16 sm:pb-20 max-w-7xl mx-auto w-full"
        >
          <div className="space-y-4 mb-10">
            <div className="cerbo-label">
              <span><span className="text-emerald-400 font-bold">◆</span> SEC 07 — Operating Methodology</span>
            </div>
            <h2 className="cerbo-title text-white">
              <span className="cerbo-line">
                <span className="cerbo-line__in">
                  <span className="text-emerald-400 italic">One move</span> at a time
                </span>
              </span>
            </h2>
            <p className="text-neutral-300 max-w-xl text-base font-light bg-black/60 backdrop-blur-sm p-3.5 rounded-xl border border-white/10">
              Four disciplined statutory steps from initial transaction ingest to HMRC CT600 & Companies House compliance.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="method-card rounded-2xl space-y-3">
              <span className="font-mono text-xs font-bold text-neutral-500 block">01</span>
              <h4 className="font-cinzel font-bold text-white text-base">Ingest</h4>
              <ul className="text-xs text-neutral-400 space-y-1.5 font-sans">
                <li>• Live Open Banking feeds</li>
                <li>• OCR invoice data capture</li>
                <li>• AST rental income log</li>
              </ul>
            </div>

            <div className="method-card rounded-2xl space-y-3">
              <span className="font-mono text-xs font-bold text-neutral-500 block">02</span>
              <h4 className="font-cinzel font-bold text-white text-base">Classify</h4>
              <ul className="text-xs text-neutral-400 space-y-1.5 font-sans">
                <li>• Standard UK nominal code matching</li>
                <li>• 20% Standard Rate vs Exempt VAT</li>
                <li>• Repairs vs Capital improvements</li>
              </ul>
            </div>

            <div className="method-card rounded-2xl space-y-3">
              <span className="font-mono text-xs font-bold text-neutral-500 block">03</span>
              <h4 className="font-cinzel font-bold text-white text-base">Reconcile</h4>
              <ul className="text-xs text-neutral-400 space-y-1.5 font-sans">
                <li>• Director Loan Account balancing</li>
                <li>• Section 24 interest deductions</li>
                <li>• Automatic DR=CR ledger verification</li>
              </ul>
            </div>

            <div className="method-card rounded-2xl space-y-3">
              <span className="font-mono text-xs font-bold text-neutral-500 block">04</span>
              <h4 className="font-cinzel font-bold text-white text-base">Comply</h4>
              <ul className="text-xs text-neutral-400 space-y-1.5 font-sans">
                <li>• CT600 Marginal Relief (19-25%)</li>
                <li>• MTD quarterly VAT Box 1–9 returns</li>
                <li>• One-click statutory A4 PDF export</li>
              </ul>
            </div>
          </div>
        </section>

        {/* SEC 08 — CALL TO ACTION (Stage: knight) */}
        <section
          id="cta"
          className="relative min-h-screen flex items-center px-4 sm:px-12 lg:px-16 pt-24 sm:pt-32 pb-16 sm:pb-20 w-full"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center w-full max-w-7xl mx-auto">
            <div className="lg:col-span-7 space-y-6">
              <div className="cerbo-label">
                <span><span className="text-emerald-400 font-bold">◆</span> SEC 08 — Commission Your System</span>
              </div>

              <h2 className="cerbo-title text-white">
                <span className="cerbo-line">
                  <span className="cerbo-line__in">
                    Build your
                  </span>
                </span>
                <span className="cerbo-line">
                  <span className="cerbo-line__in">
                    <span className="text-emerald-400 italic">operating system</span>
                  </span>
                </span>
              </h2>

              <p className="text-neutral-300 max-w-xl text-base font-light leading-relaxed bg-black/60 backdrop-blur-sm p-3.5 rounded-xl border border-white/10">
                Tell us which accounting software you pay for today and how many UK entities you operate. We design sovereign statutory systems with zero per-seat licensing rent.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4 w-full sm:w-auto">
                <Link
                  href="/contact"
                  className="cerbo-pill cerbo-pill--solid !text-black !bg-white justify-center hover:!bg-neutral-200 transition-all shadow-[0_0_20px_rgba(255,255,255,0.15)]"
                >
                  <span className="!text-black font-semibold">Write to Us</span>
                  <span className="cerbo-pill__dot !bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                </Link>

                <Link
                  href="/simulator"
                  className="cerbo-pill justify-center border-white/20 hover:border-emerald-400 hover:text-emerald-300 transition-all"
                >
                  <span>Try Section 24 Simulator</span>
                  <span className="cerbo-pill__dot !bg-emerald-400 shadow-[0_0_8px_#10b981]" />
                </Link>
              </div>

              <div className="pt-2">
                <a
                  href="mailto:office@mercianwealth.com"
                  className="font-mono text-xs uppercase tracking-[0.16em] text-neutral-400 hover:text-emerald-400 transition-colors"
                >
                  office@mercianwealth.com &rarr;
                </a>
              </div>
            </div>

            {/* Right Stage: Dedicated space for the 3D Cube Hologram */}
            <div className="hidden lg:block lg:col-span-5 pointer-events-none" />
          </div>
        </section>
      </main>

      {/* 5. Clean Institutional Footer */}
      <PublicSiteFooter />
    </div>
  );
}
