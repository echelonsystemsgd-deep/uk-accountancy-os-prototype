"use client";

import React, { useState } from "react";
import Link from "next/link";
import PublicSiteHeader from "@/components/shared/PublicSiteHeader";
import PublicSiteFooter from "@/components/shared/PublicSiteFooter";
import PublicSiteHUD from "@/components/shared/PublicSiteHUD";
import {
  ShieldCheck,
  Building2,
  Cpu,
  Layers,
  Sparkles,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Lock,
} from "lucide-react";

export default function WorkClient() {
  const [activeTab, setActiveTab] = useState<"all" | "property" | "automation" | "accounting">("all");

  const websites = [
    {
      id: "01",
      title: "Mercian Sovereign Portal",
      category: "3D Brand & WebGL",
      sector: "property",
      desc: "Institutional 3D client portal with real-time financial telemetry, procedural Three.js shader landscapes, and instantaneous client context switching.",
      tags: ["Three.js", "WebGL", "TypeScript", "TailwindCSS"],
      status: "LIVE PRODUCTION",
      href: "/custom-software",
    },
    {
      id: "02",
      title: "Property SPV Rent Roll Hub",
      category: "Property SPV",
      sector: "property",
      desc: "AST tenancy matrix tracking gross annual rental collections, Section 24 corporate interest relief, and deposit protection references.",
      tags: ["Property SPV", "Section 24", "Rent Roll", "FRS 105"],
      status: "PRODUCTION MODULE",
      href: "#spv-vehicle",
    },
    {
      id: "03",
      title: "Mercian AI Token Pipeline",
      category: "Autonomous Agency",
      sector: "automation",
      desc: "Live cost-of-sales classifier matching API token usage from OpenAI and Anthropic against client retainer deliverables and MTD VAT Box 4.",
      tags: ["AI Tokens", "Cost of Sales", "MTD VAT", "AWS VPC"],
      status: "ACTIVE CLIENT",
      href: "#trading-agency",
    },
    {
      id: "04",
      title: "Section 24 Forecaster Studio",
      category: "Tax Simulation",
      sector: "accounting",
      desc: "High-precision interactive mathematical simulator comparing personal 40% higher rate tax against 19% corporate SPV tax retention.",
      tags: ["Tax Simulator", "CTA 2009", "Marginal Relief", "CT600"],
      status: "PUBLIC TOOL",
      href: "/simulator",
    },
    {
      id: "05",
      title: "Director Loan Account (DLA) Escrow",
      category: "Equity Management",
      sector: "accounting",
      desc: "Real-time director equity ledger monitoring loan injections, tax-free capital repayments, and statutory Section 455 tax exposure.",
      tags: ["DLA", "Section 455", "Equity", "Double-Entry"],
      status: "ACTIVE CLIENT",
      href: "#s455-monitor",
    },
    {
      id: "06",
      title: "General Ledger Trial Balance Studio",
      category: "Statutory Reporting",
      sector: "accounting",
      desc: "Synchronous double-entry audit sheet enforcing Debits = Credits equilibrium across FRS 102 (1A) and FRS 105 nominal accounts.",
      tags: ["Trial Balance", "FRS 102", "Audit Sheet", "P&L"],
      status: "ACTIVE CLIENT",
      href: "#statutory-engine",
    },
  ];

  const systems = [
    {
      id: "01",
      anchor: "statutory-engine",
      title: "Unified Multi-Entity Accounting OS",
      subtitle: "Custom Software · Multi-Client Practice",
      desc: "One system for both property investment vehicles and commercial software agencies: sales ledger, accounts payable, banking feeds, and tax engines communicate in real time.",
      impact: "Zero monthly per-user licensing fees. Zero page reloads when switching operating entities.",
      badge: "Flagship OS",
      href: "/custom-software",
    },
    {
      id: "02",
      anchor: "spv-vehicle",
      title: "SPV Property Portfolio Accounting Engine",
      subtitle: "Section 24 Corporate Property Suite · England & Wales",
      desc: "Specialized statutory vehicle architecture engineered for UK property investment companies. 100% corporate mortgage interest deduction automatically posted to statutory CT600 Corporation Tax records.",
      impact: "Eliminates personal Section 24 finance-cost restrictions while automating AST rent rolls and capital-vs-revenue schedules.",
      badge: "Property SPV",
      href: "/simulator",
    },
    {
      id: "03",
      anchor: "trading-agency",
      title: "Commercial Trading & Retainer Accounting Suite",
      subtitle: "UK Limited Company & Agency Engine · HMRC MTD VAT",
      desc: "High-throughput commercial accounting software managing client retainer invoicing, automated PDF supplier invoice capture, and quarterly HMRC Making Tax Digital (MTD) Box 1–9 VAT returns.",
      impact: "Cuts weekly manual bookkeeping time from 6 hours down to sub-5 minutes with accountant-ready PDF filing packs.",
      badge: "Commercial Agency",
      href: "/custom-software#calculator",
    },
    {
      id: "04",
      anchor: "s455-monitor",
      title: "Director Extraction & S455 Monitor",
      subtitle: "Corporate Treasury & Equity Architecture",
      desc: "Real-time director loan tracking preventing accidental 33.75% Section 455 HMRC penalty charges. Models tax-free capital repayments against dividends and salary.",
      impact: "100% statutory compliance with Companies House and HMRC disclosure standards.",
      badge: "Treasury Hub",
      href: "/contact",
    },
  ];

  const filteredWebsites =
    activeTab === "all"
      ? websites
      : websites.filter((w) => w.sector === activeTab);

  return (
    <div className="relative min-h-screen bg-black text-[#EDEDED] selection:bg-white/20 selection:text-white overflow-x-hidden">
      {/* Reticles & Viewport HUD */}
      <PublicSiteHUD totalSections={7} currentSection="03" />

      {/* Global Fixed Header */}
      <PublicSiteHeader />

      <main className="relative z-10 pt-32 pb-24 px-6 sm:px-12 max-w-7xl mx-auto">
        {/* Page Hero */}
        <section className="mb-20 sm:mb-28">
          <div className="max-w-4xl">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400 block mb-3">
              03 — PORTFOLIO & WORK
            </span>
            <h1 className="font-cinzel text-4xl sm:text-6xl md:text-7xl font-normal tracking-tight text-white leading-[1.08] mb-8">
              <span className="text-emerald-400 italic">WORK</span> AND <br />
              SYSTEMS
            </h1>
            <p className="font-sans text-neutral-400 text-lg sm:text-xl font-light leading-relaxed max-w-2xl">
              Two disciplines, two sections: bespoke 3D client portals engineered for institutional presence, and custom accounting operating systems actively powering real UK companies every day.
            </p>
          </div>
        </section>

        {/* Section 01: Client Websites & Interfaces */}
        <section className="mb-24 sm:mb-32 pt-16 border-t border-white/[0.08]">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-neutral-500 block mb-2">
                01 · CLIENT EXPERIENCES
              </span>
              <h2 className="font-cinzel text-3xl sm:text-4xl text-white font-normal">
                PORTALS & INTERFACES
              </h2>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-2">
              {[
                { id: "all", label: "All Works" },
                { id: "property", label: "Property SPV" },
                { id: "automation", label: "Automation Agency" },
                { id: "accounting", label: "Statutory Accounting" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-4 py-2 rounded-full font-mono text-xs tracking-wider uppercase transition-all ${
                    activeTab === tab.id
                      ? "bg-white text-black font-semibold"
                      : "bg-white/5 text-neutral-400 hover:text-white border border-white/10"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWebsites.map((item) => (
              <div
                key={item.id}
                className="group border border-white/10 bg-neutral-950/60 rounded-xl p-6 sm:p-8 flex flex-col justify-between hover:border-white/30 transition-all hover:bg-neutral-900/40"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-mono text-neutral-500 mb-4">
                    <span>{item.id} / {item.category}</span>
                    <span className="text-emerald-400 bg-emerald-950/40 border border-emerald-500/20 px-2 py-0.5 rounded text-[10px] tracking-wider">
                      {item.status}
                    </span>
                  </div>
                  <h3 className="font-cinzel text-xl text-white group-hover:text-emerald-400 transition-colors mb-3">
                    {item.title}
                  </h3>
                  <p className="font-sans text-neutral-400 text-xs sm:text-sm font-light leading-relaxed mb-6">
                    {item.desc}
                  </p>
                </div>

                <div>
                  <div className="flex flex-wrap gap-1.5 mb-6">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded text-[10px] font-mono tracking-wide bg-white/5 border border-white/10 text-neutral-400"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-2 text-xs font-mono text-white group-hover:text-emerald-400 uppercase tracking-widest transition-colors"
                  >
                    <span>Launch Module</span>
                    <ArrowUpRight className="w-4 h-4 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 02: Software and Operating Systems */}
        <section className="mb-24 sm:mb-32 pt-16 border-t border-white/[0.08]">
          <div className="mb-12">
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-emerald-400 block mb-2">
              02 · PRODUCTION SYSTEMS
            </span>
            <h2 className="font-cinzel text-3xl sm:text-4xl text-white font-normal">
              SOFTWARE & OPERATING SYSTEMS
            </h2>
            <p className="font-sans text-neutral-400 text-sm sm:text-base font-light mt-2 max-w-xl">
              Custom business infrastructure actively executing statutory double-entry accounting, tenant rent rolls, and automated UK tax compliance.
            </p>
          </div>

          <div className="space-y-8">
            {systems.map((sys) => (
              <div
                key={sys.id}
                id={sys.anchor}
                className="scroll-mt-28 border border-white/10 bg-neutral-950/80 rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center hover:border-white/20 transition-all"
              >
                <div className="lg:col-span-8 space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-neutral-500 font-bold">
                      SYSTEM {sys.id}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono tracking-wider bg-white/10 border border-white/15 text-neutral-300">
                      {sys.badge}
                    </span>
                  </div>

                  <h3 className="font-cinzel text-2xl sm:text-3xl text-white">
                    {sys.title}
                  </h3>
                  <p className="font-mono text-xs text-emerald-400 tracking-wide">
                    {sys.subtitle}
                  </p>
                  <p className="font-sans text-neutral-300 text-sm sm:text-base font-light leading-relaxed">
                    {sys.desc}
                  </p>

                  <div className="p-3.5 rounded-lg bg-emerald-950/20 border border-emerald-500/20 text-xs font-sans text-neutral-200">
                    <span className="font-mono text-[10.5px] uppercase tracking-wider text-emerald-400 block mb-0.5">
                      Operational Dividend
                    </span>
                    {sys.impact}
                  </div>
                </div>

                <div className="lg:col-span-4 flex lg:justify-end">
                  <Link
                    href={sys.href}
                    className="cerbo-pill"
                  >
                    <span>Inspect System</span>
                    <span className="cerbo-pill__dot" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA Block */}
        <section className="pt-16 pb-12 border-t border-white/[0.08] text-center">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400 block mb-3">
            NEXT UP
          </span>
          <h2 className="font-cinzel text-3xl sm:text-5xl text-white font-normal mb-6">
            YOUR SYSTEM?
          </h2>
          <p className="font-sans text-neutral-400 text-base max-w-xl mx-auto mb-8 font-light">
            Tell us in a couple of lines what your business needs: we reply personally within one business day with exact architectural recommendations.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/contact"
              className="cerbo-pill"
            >
              <span>Commission Custom OS</span>
              <span className="cerbo-pill__dot" />
            </Link>
            <Link
              href="/simulator"
              className="inline-flex items-center space-x-2 text-xs font-mono tracking-widest text-neutral-400 hover:text-white uppercase transition-colors px-4 py-2"
            >
              <span>Try Tax Simulator</span>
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
