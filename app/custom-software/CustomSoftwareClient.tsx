"use client";

import React, { useState } from "react";
import Link from "next/link";
import PublicSiteHeader from "@/components/shared/PublicSiteHeader";
import PublicSiteFooter from "@/components/shared/PublicSiteFooter";
import PublicSiteHUD from "@/components/shared/PublicSiteHUD";
import {
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Calculator,
  Building2,
  Cpu,
  Layers,
  Sparkles,
  ChevronDown,
  Lock,
  ArrowUpRight,
} from "lucide-react";

export default function CustomSoftwareClient() {
  // 5-Year SaaS Calculator State
  const [selectedTool, setSelectedTool] = useState<"quickbooks" | "xero" | "sage" | "bespoke">("quickbooks");
  const [teamSize, setTeamSize] = useState<number>(4);
  const [entitiesCount, setEntitiesCount] = useState<number>(2);

  // FAQ Accordion State
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Industry Switcher State
  const [activeIndustry, setActiveIndustry] = useState<number>(0);

  // Calculate SaaS 5-Year Costs
  const toolPrices: Record<string, { perUser: number; perEntity: number; name: string }> = {
    quickbooks: { perUser: 32, perEntity: 45, name: "QuickBooks Online Advanced" },
    xero: { perUser: 28, perEntity: 55, name: "Xero Comprehensive / Ultimate" },
    sage: { perUser: 35, perEntity: 60, name: "Sage Business Cloud" },
    bespoke: { perUser: 40, perEntity: 70, name: "Multi-Tool Fragmented Stack" },
  };

  const currentTool = toolPrices[selectedTool];
  const monthlyCost = (teamSize * currentTool.perUser) + (entitiesCount * currentTool.perEntity);
  const annualCost = monthlyCost * 12;
  const fiveYearCost = annualCost * 5;

  const industries = [
    {
      title: "Property SPVs & Landlord Portfolios",
      subtitle: "Section 24 Asset Holding Vehicles",
      today: "3 fragmented spreadsheets, separate bank apps, manual Section 24 interest calculations, and high accountancy catch-up fees.",
      tailormade: "100% allowable corporate mortgage interest deductions, live AST rent roll with deposit tracking, and automated CT600 tax provisioning.",
      features: [
        "Section 24 100% corporate interest deduction",
        "Tenancy AST schedule & arrears monitor",
        "Capital improvements vs revenue repair apportionment",
        "Director Loan Account (DLA) equity audit",
      ],
    },
    {
      title: "AI & Automation Agencies",
      subtitle: "Technology & Software Consultancies",
      today: "Separate invoicing tools, Stripe reconciliations lost in spreadsheet tabs, and untracked cloud/OpenAI API consumption.",
      tailormade: "Unified sales ledger with client vector A4 PDF invoices, automated OpenAI and AWS token expense classification, and MTD Box 1-9 VAT calculations.",
      features: [
        "Automated client retainer invoicing",
        "AI token & cloud infrastructure expense matching",
        "Making Tax Digital (MTD) quarterly VAT engine",
        "Multi-currency reconciliation",
      ],
    },
    {
      title: "Chartered Accountancy Practices",
      subtitle: "Bespoke Multi-Client Portals",
      today: "Paying £50+ per client monthly software rent across multiple platforms, with tedious logins and disparate data formats.",
      tailormade: "Central practice cockpit with instant entity switching, FRS 102 (1A) / FRS 105 compliance, and ready-to-file statutory reports.",
      features: [
        "Instant zero-reload entity switcher",
        "General ledger trial balance & journal entries",
        "Direct export to statutory filing formats",
        "Custom practice branding and client portals",
      ],
    },
    {
      title: "Family Offices & Holding Companies",
      subtitle: "Multi-Tier Corporate Groups",
      today: "Massive annual SaaS overhead, lack of consolidated balance sheets, and reliance on fragile external vendor uptime.",
      tailormade: "Sovereign cloud deployment on your private Supabase PostgreSQL database with complete code ownership and unlimited entities.",
      features: [
        "Zero monthly per-seat licensing fees",
        "Consolidated group trial balance",
        "Inter-company loan accounting",
        "100% private and sovereign data sovereignty",
      ],
    },
  ];

  const faqs = [
    {
      q: "How does custom accounting software compare in cost to QuickBooks or Xero?",
      a: "With commercial SaaS, you pay perpetual monthly rent that increases every year as your team and entity count grow (£3,000 to £10,000+ annually for multi-entity firms). With custom software, you commission the system once, deploy it on your dedicated cloud infrastructure, and own the source code outright. Ongoing costs are limited strictly to standard cloud compute (£10–£30/month) with zero per-user seat penalties.",
    },
    {
      q: "How do we transition our historic accounting data without downtime?",
      a: "Your existing accounting software remains active and operational while the custom OS is deployed and tested. We ingest your historic Chart of Accounts, opening trial balances, and active ledgers. You run parallel reconciliations until you are 100% confident in the mathematical equilibrium, then cut over with zero operational disruption.",
    },
    {
      q: "Is the software compliant with HMRC Making Tax Digital (MTD) and UK Corporation Tax?",
      a: "Yes. The core calculation engines are built to statutory UK accounting standards, including FRS 102 Section 1A, FRS 105 (Micro-entities), HMRC Making Tax Digital (MTD) 9-box VAT returns, and UK Corporation Tax CT600 small profits (19%) and marginal relief taper rules.",
    },
    {
      q: "Where is our financial data stored, and who owns the software?",
      a: "You retain 100% ownership of both the source code and the database. Data is stored in your private Supabase PostgreSQL instance (located in London/EU data centers with AES-256 encryption at rest). Nobody outside your authorized directors and staff can access your financial records.",
    },
  ];

  return (
    <div className="relative min-h-screen bg-black text-[#EDEDED] selection:bg-white/20 selection:text-white overflow-x-hidden">
      {/* Reticles & Viewport HUD */}
      <PublicSiteHUD totalSections={7} currentSection="02" />

      {/* Global Fixed Header */}
      <PublicSiteHeader />

      <main className="relative z-10 pt-32 pb-24 px-6 sm:px-12 max-w-7xl mx-auto">
        {/* Page Hero */}
        <section className="mb-24 sm:mb-32">
          <div className="max-w-4xl">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400 block mb-3">
              02 — BESPOKE ARCHITECTURE
            </span>
            <h1 className="font-cinzel text-4xl sm:text-6xl md:text-7xl font-normal tracking-tight text-white leading-[1.08] mb-8">
              STOP PAYING <br />
              <span className="text-emerald-400 italic">RENT</span> ON YOUR <br />
              ACCOUNTING SOFTWARE
            </h1>
            <p className="font-sans text-neutral-400 text-lg sm:text-xl font-light leading-relaxed max-w-2xl mb-10">
              A licence for every person, modules sold separately, price rises every year. In their place we build your firm’s sovereign accounting system: it executes exactly what you need, fits how you operate, and charges zero per-user seat fees.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#calculator"
                className="cerbo-pill"
              >
                <span>Run the Numbers</span>
                <span className="cerbo-pill__dot" />
              </a>
              <Link
                href="/simulator"
                className="inline-flex items-center space-x-2 text-xs font-mono tracking-widest text-neutral-400 hover:text-white uppercase transition-colors px-4 py-2"
              >
                <span>Try S24 Tax Simulator</span>
                <ArrowUpRight className="w-4 h-4 text-emerald-400" />
              </Link>
            </div>
          </div>
        </section>

        {/* Section 01: The Problem */}
        <section className="mb-24 sm:mb-32 pt-16 border-t border-white/[0.08]">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-4">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-neutral-500 block mb-2">
                01 — THE PROBLEM
              </span>
              <h2 className="font-cinzel text-2xl sm:text-3xl text-white font-normal leading-snug">
                PAY FOR IT ALL, <br />
                USE A FRACTION
              </h2>
            </div>
            <div className="md:col-span-8 space-y-6 font-sans text-neutral-300 font-light text-base sm:text-lg leading-relaxed">
              <p>
                Standard software companies want one thing: recurring monthly revenue from every single person on your team. To get multi-company support or basic inventory, you are forced into expensive enterprise tiers.
              </p>
              <p className="text-neutral-400">
                Yet for UK property investors and specialized automation agencies, generic accounting tools fail completely: they cannot model Section 24 corporate interest relief, they cannot automatically reconcile AI API token bills, and they break when switching client contexts on a smartphone.
              </p>
            </div>
          </div>
        </section>

        {/* Section 02: 5-Year SaaS Calculator */}
        <section id="calculator" className="mb-24 sm:mb-32 pt-16 border-t border-white/[0.08]">
          <div className="mb-10">
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-emerald-400 block mb-2">
              02 — RUN THE NUMBERS
            </span>
            <h2 className="font-cinzel text-3xl sm:text-4xl text-white font-normal">
              WHAT YOU SPEND ON LICENCES
            </h2>
            <p className="font-sans text-neutral-400 text-sm sm:text-base font-light mt-2 max-w-xl">
              Select your current accounting subscription stack and team size. See how much capital leaks into recurring software rent over 5 years.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-neutral-950/80 border border-white/10 rounded-2xl p-6 sm:p-10 backdrop-blur-sm">
            {/* Left Controls */}
            <div className="lg:col-span-7 space-y-8">
              <div>
                <label className="font-mono text-xs uppercase tracking-widest text-neutral-400 block mb-3">
                  Current Software Stack
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {(["quickbooks", "xero", "sage", "bespoke"] as const).map((key) => (
                    <button
                      key={key}
                      onClick={() => setSelectedTool(key)}
                      className={`p-3 rounded-lg text-left border transition-all text-xs font-mono ${
                        selectedTool === key
                          ? "bg-white text-black border-white font-semibold"
                          : "bg-white/5 text-neutral-400 border-white/10 hover:border-white/30"
                      }`}
                    >
                      {key === "quickbooks" && "QuickBooks"}
                      {key === "xero" && "Xero"}
                      {key === "sage" && "Sage"}
                      {key === "bespoke" && "Mixed Stack"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Slider 1: Team Size */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="font-mono text-xs uppercase tracking-widest text-neutral-400">
                    Team Members / Users
                  </span>
                  <span className="font-mono text-emerald-400 text-sm font-bold">
                    {teamSize} Users
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="25"
                  value={teamSize}
                  onChange={(e) => setTeamSize(Number(e.target.value))}
                  className="w-full accent-emerald-500 bg-neutral-800 h-1.5 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              {/* Slider 2: Number of Entities */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="font-mono text-xs uppercase tracking-widest text-neutral-400">
                    Operating Entities / Companies
                  </span>
                  <span className="font-mono text-emerald-400 text-sm font-bold">
                    {entitiesCount} Companies
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={entitiesCount}
                  onChange={(e) => setEntitiesCount(Number(e.target.value))}
                  className="w-full accent-emerald-500 bg-neutral-800 h-1.5 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>

            {/* Right Result Card */}
            <div className="relative lg:col-span-5 flex flex-col justify-between bg-black/80 border border-white/10 rounded-sm p-6 sm:p-8">
              <span className="hud-bracket hud-bracket-tl !border-emerald-400" />
              <span className="hud-bracket hud-bracket-tr !border-emerald-400" />
              <span className="hud-bracket hud-bracket-bl !border-emerald-400" />
              <span className="hud-bracket hud-bracket-br !border-emerald-400" />

              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-neutral-500 block mb-1">
                  Estimated 5-Year Capital Leak
                </span>
                <div className="font-cinzel text-4xl sm:text-5xl font-normal text-white my-3 tracking-tight">
                  £{fiveYearCost.toLocaleString()}
                </div>
                <p className="font-mono text-xs text-neutral-400">
                  Approx. £{monthlyCost.toLocaleString()}/month or £{annualCost.toLocaleString()}/year paid in non-equity subscription fees.
                </p>

                {/* Visual Comparison Bar Chart */}
                <div className="my-6 space-y-3 font-mono text-xs pt-4 border-t border-white/10">
                  <div>
                    <div className="flex justify-between text-[11px] text-neutral-400 mb-1">
                      <span>Commercial SaaS ({currentTool.name})</span>
                      <span className="text-rose-400 font-semibold">£{fiveYearCost.toLocaleString()}</span>
                    </div>
                    <div className="w-full h-2 bg-neutral-800 rounded-sm overflow-hidden">
                      <div className="h-full bg-rose-500 rounded-sm w-full" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-neutral-400 mb-1">
                      <span>Mercian Wealth Sovereign OS</span>
                      <span className="text-emerald-400 font-semibold">£0 Per-Seat Rent</span>
                    </div>
                    <div className="w-full h-2 bg-neutral-800 rounded-sm overflow-hidden">
                      <div className="h-full bg-emerald-400 rounded-sm w-[6%]" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-white/10 space-y-3 font-sans text-xs text-neutral-300 font-light leading-relaxed">
                <p className="flex items-center gap-2 text-emerald-400 font-mono text-[11px] uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>Custom OS Cost: £0 Per-Seat Fees</span>
                </p>
                <p>
                  With your own sovereign software, licence costs disappear completely. What remains is a permanent bespoke asset, paid in structured phases, running on your own secure cloud instance.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 03: What Can Be Replaced */}
        <section className="mb-24 sm:mb-32 pt-16 border-t border-white/[0.08]">
          <div className="mb-12">
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-neutral-500 block mb-2">
              03 — WHAT CAN BE REPLACED
            </span>
            <h2 className="font-cinzel text-3xl sm:text-4xl text-white font-normal">
              FROM RENTED TO TAILOR-MADE
            </h2>
            <p className="font-sans text-neutral-400 text-sm sm:text-base font-light mt-2 max-w-xl">
              Each of these separate subscriptions becomes one integrated module within your sovereign operating system.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="border border-white/10 bg-neutral-950/60 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-neutral-500 block mb-2">
                  INSTEAD OF
                </span>
                <h3 className="font-cinzel text-lg text-white mb-3">
                  Per-Company Accounting Subscriptions
                </h3>
                <p className="font-sans text-neutral-400 text-xs sm:text-sm font-light leading-relaxed mb-6">
                  Logging out and back in to switch between holding vehicles, paying £40–£60/month for each legal entity.
                </p>
              </div>
              <div className="pt-4 border-t border-white/10">
                <span className="font-mono text-[11px] uppercase tracking-wider text-emerald-400 block mb-1">
                  TAILOR-MADE
                </span>
                <p className="font-sans text-white text-xs sm:text-sm font-normal">
                  Instant zero-reload entity switcher across unlimited SPVs and trading entities.
                </p>
              </div>
            </div>

            <div className="border border-white/10 bg-neutral-950/60 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-neutral-500 block mb-2">
                  INSTEAD OF
                </span>
                <h3 className="font-cinzel text-lg text-white mb-3">
                  Manual Section 24 Landlord Spreadsheets
                </h3>
                <p className="font-sans text-neutral-400 text-xs sm:text-sm font-light leading-relaxed mb-6">
                  Endless spreadsheets trying to model mortgage finance interest deductions and capital improvements.
                </p>
              </div>
              <div className="pt-4 border-t border-white/10">
                <span className="font-mono text-[11px] uppercase tracking-wider text-emerald-400 block mb-1">
                  TAILOR-MADE
                </span>
                <p className="font-sans text-white text-xs sm:text-sm font-normal">
                  100% corporate mortgage interest deduction automatically posted to statutory CT600 reports.
                </p>
              </div>
            </div>

            <div className="border border-white/10 bg-neutral-950/60 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-neutral-500 block mb-2">
                  INSTEAD OF
                </span>
                <h3 className="font-cinzel text-lg text-white mb-3">
                  Third-Party Receipt Scanning Addons
                </h3>
                <p className="font-sans text-neutral-400 text-xs sm:text-sm font-light leading-relaxed mb-6">
                  Separate apps charging per document scan, with fragile OCR that fails on digital cloud invoices.
                </p>
              </div>
              <div className="pt-4 border-t border-white/10">
                <span className="font-mono text-[11px] uppercase tracking-wider text-emerald-400 block mb-1">
                  TAILOR-MADE
                </span>
                <p className="font-sans text-white text-xs sm:text-sm font-normal">
                  Automated nominal matching for AI tokens, hosting, and utilities with full VAT Box 1-9 calculations.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 04: Examples by Industry */}
        <section className="mb-24 sm:mb-32 pt-16 border-t border-white/[0.08]">
          <div className="mb-10">
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-neutral-500 block mb-2">
              04 — EXAMPLES BY INDUSTRY
            </span>
            <h2 className="font-cinzel text-3xl sm:text-4xl text-white font-normal">
              MANY SUBSCRIPTIONS, ONE SYSTEM
            </h2>
          </div>

          {/* Industry Tabs */}
          <div className="flex flex-wrap gap-2 mb-8">
            {industries.map((ind, i) => (
              <button
                key={ind.title}
                onClick={() => setActiveIndustry(i)}
                className={`px-4 py-2 rounded-full font-mono text-xs tracking-wider uppercase transition-all ${
                  activeIndustry === i
                    ? "bg-white text-black font-semibold"
                    : "bg-white/5 text-neutral-400 hover:text-white border border-white/10"
                }`}
              >
                {ind.subtitle}
              </button>
            ))}
          </div>

          {/* Active Industry Card */}
          <div className="bg-neutral-950 border border-white/10 rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 space-y-6">
              <div>
                <span className="font-mono text-xs text-emerald-400 uppercase tracking-widest block mb-1">
                  {industries[activeIndustry].subtitle}
                </span>
                <h3 className="font-cinzel text-2xl sm:text-3xl text-white">
                  {industries[activeIndustry].title}
                </h3>
              </div>

              <div className="space-y-4 font-sans text-sm font-light">
                <div className="p-4 rounded-lg bg-red-950/20 border border-red-500/20">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-red-400 block mb-1">
                    TODAY · FRAGMENTED STACK
                  </span>
                  <p className="text-neutral-300">
                    {industries[activeIndustry].today}
                  </p>
                </div>

                <div className="p-4 rounded-lg bg-emerald-950/20 border border-emerald-500/20">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-emerald-400 block mb-1">
                    TAILOR-MADE · ONE SOVEREIGN SYSTEM
                  </span>
                  <p className="text-neutral-200">
                    {industries[activeIndustry].tailormade}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center">
              <span className="font-mono text-xs uppercase tracking-widest text-neutral-400 block mb-4">
                Core System Modules Included:
              </span>
              <ul className="space-y-3 font-sans text-sm text-neutral-300">
                {industries[activeIndustry].features.map((feat) => (
                  <li key={feat} className="flex items-center gap-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Section 05: The Switch */}
        <section className="mb-24 sm:mb-32 pt-16 border-t border-white/[0.08]">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-4">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-neutral-500 block mb-2">
                05 — THE SWITCH
              </span>
              <h2 className="font-cinzel text-2xl sm:text-3xl text-white font-normal leading-snug">
                SWITCH OVER, <br />
                NO DOWNTIME
              </h2>
            </div>
            <div className="md:col-span-8 space-y-6 font-sans text-neutral-300 font-light text-base leading-relaxed">
              <p>
                The old accounting program stays on until the new one is deployed, connected to your accounts, and verified against your real historic data.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 font-mono text-xs">
                <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                  <span className="text-emerald-400 block mb-1">01 / AUDIT</span>
                  <span>How you operate today, entity by entity</span>
                </div>
                <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                  <span className="text-emerald-400 block mb-1">02 / DEPLOY</span>
                  <span>Dedicated cloud setup on your private DB</span>
                </div>
                <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                  <span className="text-emerald-400 block mb-1">03 / VERIFY</span>
                  <span>Live parallel testing with zero downtime</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 06: Truly Yours */}
        <section className="mb-24 sm:mb-32 pt-16 border-t border-white/[0.08]">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-4">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-neutral-500 block mb-2">
                06 — TRULY YOURS
              </span>
              <h2 className="font-cinzel text-2xl sm:text-3xl text-white font-normal leading-snug">
                THE KEYS <br />
                STAY WITH YOU
              </h2>
            </div>
            <div className="md:col-span-8 space-y-4 font-sans text-neutral-300 font-light text-base leading-relaxed">
              <p>
                When we finish building your software, you own the repository, the database, and the intellectual property. There are no proprietary lock-ins or closed file formats.
              </p>
              <p className="text-neutral-400 text-sm">
                If you ever want another engineering team to extend the platform, they can clone the code and pick up immediately. Your company’s data remains in your control.
              </p>
            </div>
          </div>
        </section>

        {/* Section 07: FAQ Accordion */}
        <section className="mb-24 sm:mb-32 pt-16 border-t border-white/[0.08]">
          <div className="mb-10">
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-neutral-500 block mb-2">
              FREQUENTLY ASKED QUESTIONS
            </span>
            <h2 className="font-cinzel text-3xl sm:text-4xl text-white font-normal">
              BEFORE YOU SWITCH
            </h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  key={faq.q}
                  className="border border-white/10 rounded-xl overflow-hidden bg-neutral-950/60 transition-colors"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 font-cinzel text-base sm:text-lg text-white hover:text-emerald-400 transition-colors"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 flex-shrink-0 text-neutral-400 transition-transform ${
                        isOpen ? "transform rotate-180 text-emerald-400" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="p-5 sm:p-6 pt-0 font-sans text-neutral-300 text-sm font-light leading-relaxed border-t border-white/5">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom CTA Block */}
        <section className="pt-16 pb-12 border-t border-white/[0.08] text-center">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400 block mb-3">
            COMMISSION YOUR SYSTEM
          </span>
          <h2 className="font-cinzel text-3xl sm:text-5xl text-white font-normal mb-6">
            LET’S TALK
          </h2>
          <p className="font-sans text-neutral-400 text-base max-w-xl mx-auto mb-8 font-light">
            Tell us which software you pay for today and how many companies you manage: we will show you what is worth replacing and the exact 5-year capital saved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/contact"
              className="cerbo-pill"
            >
              <span>Book Discovery Call</span>
              <span className="cerbo-pill__dot" />
            </Link>
            <Link
              href="/work"
              className="inline-flex items-center space-x-2 text-xs font-mono tracking-widest text-neutral-400 hover:text-white uppercase transition-colors px-4 py-2"
            >
              <span>See Production Systems</span>
              <ArrowUpRight className="w-4 h-4 text-emerald-400" />
            </Link>
          </div>
        </section>
      </main>

      {/* Global Footer */}
      <PublicSiteFooter />
    </div>
  );
}
