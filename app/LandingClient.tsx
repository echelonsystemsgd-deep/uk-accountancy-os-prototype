"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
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
  X,
} from "lucide-react";

export default function LandingPage() {
  // Mobile Navigation Drawer state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // HUD Real-time Metrics
  const [hudSec, setHudSec] = useState("01");
  const [hudPct, setHudPct] = useState("000");
  const [hudFps, setHudFps] = useState(60);
  const [clockTime, setClockTime] = useState("12:00:00");
  const [scrollProgress, setScrollProgress] = useState(0);

  // Live Section 24 Interactive Calculator state
  const [mortgageInterest, setMortgageInterest] = useState<number>(14000);
  const [rentalProfit, setRentalProfit] = useState<number>(36000);

  // Prevent background body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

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
          <span>SEC</span> <b>{hudSec}</b>/<span>08</span> · <b>{hudPct}</b>%
        </p>

        <p className="hud__read hud__read--r">
          <span>LONDON</span> <b>{clockTime}</b> · <span>{hudFps}</span> FPS
        </p>

        <div className="hud__bar">
          <span style={{ transform: `scaleY(${scrollProgress})` }} />
        </div>
      </div>

      {/* 3. Global Fixed Navigation Header */}
      <header className="fixed top-0 left-0 right-0 z-40 h-[76px] sm:h-[84px] px-5 sm:px-12 flex items-center justify-between pointer-events-none backdrop-blur-md bg-black/40 border-b border-white/[0.06]">
        {/* Logo / Brand Mark */}
        <Link
          href="/"
          className="pointer-events-auto flex items-center space-x-3 group"
          aria-label="Mercian Wealth Accounting Home"
        >
          <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center group-hover:bg-white group-hover:text-black transition-all">
            <span className="font-cinzel font-bold text-sm">M</span>
          </div>
          <span className="font-display tracking-[0.14em] text-sm text-white font-light">
            <b className="font-bold">MERCIAN</b> WEALTH
          </span>
        </Link>

        {/* Center Navigation Links (Desktop) */}
        <nav className="pointer-events-auto hidden md:flex items-center space-x-8 font-mono text-[11.5px] uppercase tracking-[0.12em] text-neutral-400">
          <a href="#approach" className="hover:text-white transition-colors">
            Architecture
          </a>
          <a href="#spv" className="hover:text-white transition-colors">
            SPV Property
          </a>
          <a href="#automation" className="hover:text-white transition-colors">
            Automation
          </a>
          <a href="#systems" className="hover:text-white transition-colors">
            Systems
          </a>
          <a href="#method" className="hover:text-white transition-colors">
            Method
          </a>
        </nav>

        {/* Right CTA (Desktop) & Cerbo Mobile Burger Button */}
        <div className="pointer-events-auto flex items-center space-x-3">
          <Link
            href="/login"
            className="cerbo-pill hidden md:inline-flex"
          >
            <span>Client Login</span>
            <span className="cerbo-pill__dot" />
          </Link>

          {/* Cerbo Burger Toggle */}
          <button
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className={`cerbo-burger md:hidden flex-shrink-0 ${mobileMenuOpen ? "is-open" : ""}`}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      {/* Cerbo Full-Screen Mobile Drawer Menu */}
      <div
        className={`cerbo-mobile-menu md:hidden ${
          mobileMenuOpen ? "is-open" : ""
        }`}
      >
        <div className="space-y-6 pt-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <span className="text-[10px] font-mono tracking-widest text-neutral-400 uppercase">
              Operating System Index
            </span>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="p-1.5 text-neutral-400 hover:text-white rounded-full bg-white/5 border border-white/10 min-h-[36px] min-w-[36px] flex items-center justify-center transition-colors"
              aria-label="Close menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="flex flex-col space-y-3">
            {[
              { label: "01 Architecture & Rules", href: "#approach" },
              { label: "02 SPV Property Architecture", href: "#spv" },
              { label: "03 Autonomous Workflows", href: "#automation" },
              { label: "04 General Ledger & COA", href: "#ledger" },
              { label: "05 Production Systems", href: "#systems" },
              { label: "06 4-Step Method", href: "#method" },
              { label: "07 Practice Dashboard", href: "/dashboard" },
              { label: "08 Tax & S24 Simulator", href: "/simulator" },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-cinzel text-neutral-300 hover:text-white tracking-wider flex items-center justify-between py-2 border-b border-white/[0.04] transition-colors"
              >
                <span>{link.label}</span>
                <ChevronRight className="w-4 h-4 text-neutral-500" />
              </a>
            ))}
          </nav>
        </div>

        <div className="pt-6 border-t border-white/10 space-y-3">
          <Link
            href="/login"
            onClick={() => setMobileMenuOpen(false)}
            className="cerbo-pill cerbo-pill--solid !bg-white !text-black w-full justify-center"
          >
            <span className="!text-black font-semibold">Access Client Portal</span>
            <span className="cerbo-pill__dot !bg-black" />
          </Link>

          <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 pt-1">
            <span>MERCIAN WEALTH OS</span>
            <span>HMRC MTD COMPLIANT</span>
          </div>
        </div>
      </div>

      {/* 4. Sequential Scrollable Page Sections */}
      <main className="relative z-10">
        {/* SEC 01 — HERO */}
        <section
          id="hero"
          className="relative min-h-screen flex flex-col justify-center px-6 sm:px-16 pt-28 pb-16 max-w-6xl"
        >
          <div className="space-y-6">
            <div className="cerbo-label">
              <span>SEC 01 — Property SPV · Trading Agency · Double-Entry OS</span>
            </div>

            <h1 className="cerbo-title max-w-4xl text-white">
              <span className="cerbo-line">
                <span className="cerbo-line__in">
                  <em>Accounting</em> people trust,
                </span>
              </span>
              <span className="cerbo-line">
                <span className="cerbo-line__in">
                  <em>systems</em> that build
                </span>
              </span>
              <span className="cerbo-line">
                <span className="cerbo-line__in">
                  wealth for you
                </span>
              </span>
            </h1>

            <p className="text-neutral-300 max-w-xl text-base sm:text-lg font-light leading-relaxed font-sans bg-black/40 backdrop-blur-sm p-2 rounded-xl">
              Statutory UK accountancy software engineered to exceed QuickBooks and Xero. Built specifically for high-growth Special Purpose Property Vehicles and trading automation agencies with real-time FRS 102/105 balanced double-entry compliance.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-4 w-full sm:w-auto">
              <Link
                href="/login"
                className="cerbo-pill cerbo-pill--solid !text-black !bg-white justify-center"
              >
                <span className="!text-black font-semibold">Launch Operating System</span>
                <span className="cerbo-pill__dot !bg-black" />
              </Link>

              <Link
                href="/simulator"
                className="cerbo-pill justify-center"
              >
                <span>Interactive Simulator</span>
                <span className="cerbo-pill__dot" />
              </Link>
            </div>
          </div>

          <div className="absolute right-8 bottom-12 hidden md:flex items-center space-x-3 text-neutral-500 font-mono text-[10px] uppercase tracking-widest">
            <span className="w-12 h-px bg-white/20" />
            <span>Scroll Down to Explore</span>
          </div>
        </section>

        {/* SEC 02 — APPROACH */}
        <section
          id="approach"
          className="relative min-h-screen flex flex-col justify-center px-6 sm:px-16 py-24 max-w-5xl"
        >
          <div className="space-y-6">
            <div className="cerbo-label">
              <span>SEC 02 — Statutory Mandate & FRS Compliance</span>
            </div>

            <h2 className="cerbo-title text-white">
              <span className="cerbo-line">
                <span className="cerbo-line__in">
                  <em>First the rules,</em>
                </span>
              </span>
              <span className="cerbo-line">
                <span className="cerbo-line__in">
                  then the ledger
                </span>
              </span>
            </h2>

            <p className="text-neutral-300 max-w-2xl text-base font-light leading-relaxed bg-black/50 backdrop-blur-sm p-3 rounded-xl">
              Before writing code or reconciling bank feeds, we build around statutory reality: Section 24 ITTOIA 2005 corporate mortgage interest relief, FRS 105 micro-entity balance sheets, and HMRC MTD quarterly VAT thresholds. Every pound is verified through authentic double-entry debit and credit journals.
            </p>

            {/* Interactive Section 24 Calculator */}
            <div className="mt-8 p-4 sm:p-8 rounded-2xl bg-black/60 border border-white/10 backdrop-blur-md max-w-2xl space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-5 h-5 text-white" />
                  <h3 className="font-cinzel font-bold text-white text-base">
                    Section 24 Corporate Tax Relief Simulator
                  </h3>
                </div>
                <span className="text-[10px] font-mono uppercase bg-white/10 text-white px-2 py-0.5 rounded border border-white/20">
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
                    className="w-full accent-white bg-neutral-800 rounded-lg cursor-pointer h-1.5"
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
                    className="w-full accent-white bg-neutral-800 rounded-lg cursor-pointer h-1.5"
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
                  <div className="p-3 rounded-xl bg-white/10 border border-white/20">
                    <span className="text-white text-[10px] block font-semibold">Annual Tax Saved in SPV</span>
                    <span className="text-white font-bold text-base">£{Math.round(annualSavings).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SEC 03 — SPV PROPERTY (Stage: browser) */}
        <section
          id="spv"
          className="relative min-h-screen flex flex-col justify-center px-6 sm:px-16 py-24 max-w-5xl"
        >
          <div className="space-y-6 max-w-2xl">
            <div className="cerbo-label">
              <span>SEC 03 — SPV Property & Asset Architecture</span>
            </div>

            <h2 className="cerbo-title text-white">
              <span className="cerbo-line">
                <span className="cerbo-line__in">
                  Turn rental assets into
                </span>
              </span>
              <span className="cerbo-line">
                <span className="cerbo-line__in">
                  <em>tax-free wealth</em>
                </span>
              </span>
            </h2>

            <p className="text-neutral-300 text-base font-light leading-relaxed bg-black/40 backdrop-blur-sm p-3 rounded-xl">
              Purpose-built for <b>Sukhpreet Kaur Legacy Wealth Limited</b> (Company Reg: 15984210). Full multi-unit AST collection, deposit scheme indexing, HMO licensing management, and separate structural capital additions tracking versus deductible repairs.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-5 rounded-2xl bg-black/75 border border-white/10 backdrop-blur-md space-y-2">
                <span className="text-[10px] font-mono uppercase text-neutral-400">Section 24 Shield</span>
                <h4 className="text-sm font-bold text-white">100% Mortgage Finance Relief</h4>
                <p className="text-xs text-neutral-400">
                  Deduct all commercial & SPV buy-to-let mortgage interest payments directly from trading profits before Corporation Tax.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-black/75 border border-white/10 backdrop-blur-md space-y-2">
                <span className="text-[10px] font-mono uppercase text-neutral-400">Capital Additions vs Repairs</span>
                <h4 className="text-sm font-bold text-white">HMRC Distinctions Built-In</h4>
                <p className="text-xs text-neutral-400">
                  Automatically separate refurbishment capital improvements from allowable repairs to protect Capital Gains & CT600 audit trails.
                </p>
              </div>
            </div>

            <div className="pt-2">
              <Link href="/properties" className="cerbo-pill">
                <span>View SPV Property Portfolio</span>
                <span className="cerbo-pill__dot" />
              </Link>
            </div>
          </div>
        </section>

        {/* SEC 04 — AUTOMATION (Stage: gears) */}
        <section
          id="automation"
          className="relative min-h-screen flex flex-col justify-center px-6 sm:px-16 py-24 max-w-5xl"
        >
          <div className="space-y-6 max-w-2xl">
            <div className="cerbo-label">
              <span>SEC 04 — Automation & Trading Agency</span>
            </div>

            <h2 className="cerbo-title text-white">
              <span className="cerbo-line">
                <span className="cerbo-line__in">
                  Repetitive work,
                </span>
              </span>
              <span className="cerbo-line">
                <span className="cerbo-line__in">
                  <em>done</em> by the computer
                </span>
              </span>
            </h2>

            <p className="text-neutral-300 text-base font-light leading-relaxed bg-black/40 backdrop-blur-sm p-3 rounded-xl">
              Purpose-built for <b>Mercian Wealth Automation</b> (Company Reg: 16091244). Bank feeds reconciled in real-time, client recurring retainers dispatched with zero manual entry, and quarterly MTD Box 1–9 calculations updated live with 20% Standard Rate VAT validation.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-5 rounded-2xl bg-black/75 border border-white/10 backdrop-blur-md space-y-2">
                <span className="text-[10px] font-mono uppercase text-neutral-400">Open Banking Auto-Match</span>
                <h4 className="text-sm font-bold text-white">Confidence Scored Ingestion</h4>
                <p className="text-xs text-neutral-400">
                  Direct feed matching against invoices, standing orders, and supplier bills with 98% accuracy confidence tags.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-black/75 border border-white/10 backdrop-blur-md space-y-2">
                <span className="text-[10px] font-mono uppercase text-neutral-400">HMRC Making Tax Digital</span>
                <h4 className="text-sm font-bold text-white">Live Box 1–9 Computation</h4>
                <p className="text-xs text-neutral-400">
                  Instant calculation of Output Tax on client billings and allowable Input Tax on software architecture subscriptions.
                </p>
              </div>
            </div>

            <div className="pt-2">
              <Link href="/banking" className="cerbo-pill">
                <span>Explore Live Bank Feeds</span>
                <span className="cerbo-pill__dot" />
              </Link>
            </div>
          </div>
        </section>

        {/* SEC 05 — ARTIFICIAL INTELLIGENCE & MACHINE LEDGER (Stage: spark) */}
        <section
          id="ai"
          className="relative min-h-screen flex flex-col justify-center px-6 sm:px-16 py-24 max-w-5xl"
        >
          <div className="space-y-6 max-w-2xl">
            <div className="cerbo-label">
              <span>SEC 05 — AI & Machine General Ledger</span>
            </div>

            <h2 className="cerbo-title text-white">
              <span className="cerbo-line">
                <span className="cerbo-line__in">
                  An accounting engine
                </span>
              </span>
              <span className="cerbo-line">
                <span className="cerbo-line__in">
                  <em>that knows</em> your numbers
                </span>
              </span>
            </h2>

            <p className="text-neutral-300 text-base font-light leading-relaxed bg-black/40 backdrop-blur-sm p-3 rounded-xl">
              Every invoice and receipt is verified against balanced double-entry equations. The engine continuously watches the Director&apos;s Loan Account (DLA) to prevent illegal dividends and Section 455 CTA 2010 33.75% tax penalty traps.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-black/75 border border-white/10 backdrop-blur-md">
                <span className="text-[10px] font-mono uppercase text-neutral-400 block mb-1">Double Entry</span>
                <span className="text-white font-mono font-bold text-sm block">DR = CR Balanced</span>
                <span className="text-xs text-neutral-400 mt-1 block">Mathematical balance across 30+ nominal codes.</span>
              </div>

              <div className="p-4 rounded-xl bg-black/75 border border-white/10 backdrop-blur-md">
                <span className="text-[10px] font-mono uppercase text-neutral-400 block mb-1">DLA Protection</span>
                <span className="text-white font-mono font-bold text-sm block">Section 455 Guard</span>
                <span className="text-xs text-neutral-400 mt-1 block">Guards against overdrawn director loan tax penalties.</span>
              </div>

              <div className="p-4 rounded-xl bg-black/75 border border-white/10 backdrop-blur-md">
                <span className="text-[10px] font-mono uppercase text-neutral-400 block mb-1">CT600 Estimation</span>
                <span className="text-white font-mono font-bold text-sm block">Marginal Relief Rate</span>
                <span className="text-xs text-neutral-400 mt-1 block">Calculated dynamically between 19% and 25%.</span>
              </div>
            </div>

            <div className="pt-2">
              <Link href="/ledger" className="cerbo-pill">
                <span>Inspect Chart of Accounts</span>
                <span className="cerbo-pill__dot" />
              </Link>
            </div>
          </div>
        </section>

        {/* SEC 06 — 3D PERSPECTIVE TILTED CARDS (Stage: ring) */}
        <section
          id="systems"
          className="relative min-h-screen flex flex-col justify-center px-6 sm:px-16 py-24"
        >
          <div className="max-w-5xl space-y-4 mb-10">
            <div className="cerbo-label">
              <span>SEC 06 — Proven Production Architecture</span>
            </div>
            <h2 className="cerbo-title text-white">
              <span className="cerbo-line">
                <span className="cerbo-line__in">
                  <em>Tools</em> that
                </span>
              </span>
              <span className="cerbo-line">
                <span className="cerbo-line__in">
                  really work
                </span>
              </span>
            </h2>
            <p className="text-neutral-300 max-w-xl text-base font-light bg-black/40 backdrop-blur-sm p-3 rounded-xl">
              Enterprise software in daily use across property investments and automation agencies. Inspect the active consoles below.
            </p>
          </div>

          {/* 3 Perspective-Tilted 3D Cards Hovering Above the Lake */}
          <div className="tcard-perspective grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl w-full">
            {/* Card 1: Sukhpreet Kaur SPV */}
            <div className="tcard tcard--left rounded-2xl p-6 sm:p-7 space-y-4 cursor-pointer">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
                  SPV Property Vehicle
                </span>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  Co Reg: 15984210
                </span>
              </div>

              <h3 className="font-cinzel font-bold text-lg text-white">
                Sukhpreet Kaur Legacy Wealth Limited
              </h3>

              <div className="space-y-2 text-xs font-mono text-neutral-300">
                <div className="flex justify-between">
                  <span className="text-neutral-500">Asset Base:</span>
                  <span className="text-white font-bold">£850,000</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Monthly Rent:</span>
                  <span className="text-emerald-400 font-bold">£5,650</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Mortgage Relief:</span>
                  <span className="text-white font-bold">100% Deductible</span>
                </div>
              </div>

              <p className="text-xs text-neutral-400 pt-2 border-t border-white/5 font-sans">
                Property portfolio management with AST tenancies, Section 24 shielding, and capital additions registry.
              </p>
            </div>

            {/* Card 2: General Ledger Architecture */}
            <div className="tcard rounded-2xl p-6 sm:p-7 space-y-4 cursor-pointer z-10">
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
                  <span className="text-neutral-500">Manual Journals:</span>
                  <span className="text-white font-bold">Vouchers Supported</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Audit Trail:</span>
                  <span className="text-cyan-400 font-bold">HMRC Ready</span>
                </div>
              </div>

              <p className="text-xs text-neutral-400 pt-2 border-t border-white/5 font-sans">
                Full chart of accounts, trial balance generation, and real-time P&L statement export.
              </p>
            </div>

            {/* Card 3: Mercian Wealth Automation */}
            <div className="tcard tcard--right rounded-2xl p-6 sm:p-7 space-y-4 cursor-pointer">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
                  Trading Agency
                </span>
                <span className="text-[10px] font-mono text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
                  Co Reg: 16091244
                </span>
              </div>

              <h3 className="font-cinzel font-bold text-lg text-white">
                Mercian Wealth Automation
              </h3>

              <div className="space-y-2 text-xs font-mono text-neutral-300">
                <div className="flex justify-between">
                  <span className="text-neutral-500">VAT Status:</span>
                  <span className="text-purple-400 font-bold">20% Standard Rate</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Invoicing:</span>
                  <span className="text-white font-bold">Automated Retainers</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Bank Feeds:</span>
                  <span className="text-emerald-400 font-bold">Open Banking Live</span>
                </div>
              </div>

              <p className="text-xs text-neutral-400 pt-2 border-t border-white/5 font-sans">
                Client retainers, software subscriptions, quarterly VAT Box 1–9 calculations, and expense tracking.
              </p>
            </div>
          </div>
        </section>

        {/* SEC 07 — METHOD (Stage: board) */}
        <section
          id="method"
          className="relative min-h-screen flex flex-col justify-center px-6 sm:px-16 py-24 max-w-6xl"
        >
          <div className="space-y-4 mb-10">
            <div className="cerbo-label">
              <span>SEC 07 — Operating Methodology</span>
            </div>
            <h2 className="cerbo-title text-white">
              <span className="cerbo-line">
                <span className="cerbo-line__in">
                  <em>One move</em> at a time
                </span>
              </span>
            </h2>
            <p className="text-neutral-300 max-w-xl text-base font-light bg-black/40 backdrop-blur-sm p-3 rounded-xl">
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
          className="relative min-h-[85vh] flex flex-col justify-center items-center text-center px-6 sm:px-16 py-24 max-w-4xl mx-auto"
        >
          <div className="space-y-6">
            <div className="cerbo-label justify-center">
              <span className="bg-black/60 px-3 py-1 rounded-full border border-white/10 backdrop-blur-md">SEC 08 — Direct Client Gateway</span>
            </div>

            <h2 className="cerbo-title text-white">
              <span className="cerbo-line">
                <span className="cerbo-line__in">
                  <em>Enter the</em> operating system
                </span>
              </span>
            </h2>

            <p className="text-neutral-300 max-w-lg mx-auto text-base font-light leading-relaxed bg-black/40 backdrop-blur-sm p-3 rounded-xl">
              Login to access the active ledgers for Sukhpreet Kaur Legacy Wealth Limited and Mercian Wealth Automation.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 pt-4 w-full sm:w-auto">
              <Link
                href="/login"
                className="cerbo-pill cerbo-pill--solid !text-black !bg-white justify-center"
              >
                <span className="!text-black font-semibold">Access Client Portal</span>
                <span className="cerbo-pill__dot !bg-black" />
              </Link>

              <Link
                href="/dashboard"
                className="cerbo-pill justify-center"
              >
                <span>Practice Dashboard</span>
                <span className="cerbo-pill__dot" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* 5. Clean Institutional Footer */}
      <footer className="relative z-20 border-t border-white/10 bg-black/80 backdrop-blur-md px-6 sm:px-16 py-12 pb-28 sm:pb-12">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-3">
            <div className="w-7 h-7 rounded bg-white/10 border border-white/20 flex items-center justify-center">
              <span className="font-cinzel font-bold text-xs text-white">M</span>
            </div>
            <span className="font-display tracking-widest text-xs uppercase text-neutral-300">
              <b>MERCIAN WEALTH</b> ACCOUNTING OS
            </span>
          </div>

          <div className="flex items-center space-x-6 text-xs font-mono text-neutral-400">
            <Link href="/login" className="hover:text-white transition-colors">
              Portal
            </Link>
            <Link href="/ledger" className="hover:text-white transition-colors">
              General Ledger
            </Link>
            <Link href="/tax" className="hover:text-white transition-colors">
              Tax & CT600
            </Link>
            <Link href="/reporting" className="hover:text-white transition-colors">
              Statements
            </Link>
          </div>

          <div className="text-[11px] font-mono text-neutral-500">
            © 2026 Mercian Wealth · London, United Kingdom
          </div>
        </div>
      </footer>
    </div>
  );
}
