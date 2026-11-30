"use client";

import React, { useState } from "react";
import Link from "next/link";
import PublicSiteHeader from "@/components/shared/PublicSiteHeader";
import PublicSiteFooter from "@/components/shared/PublicSiteFooter";
import PublicSiteHUD from "@/components/shared/PublicSiteHUD";
import {
  ShieldCheck,
  CheckCircle2,
  ChevronDown,
  ArrowUpRight,
  Layers,
  Sparkles,
  Scale,
  Cpu,
} from "lucide-react";

export default function AboutClient() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const pillars = [
    {
      num: "01",
      title: "Sovereign Code Ownership",
      desc: "We do not believe in perpetual monthly SaaS rent. When we build your firm's operating system, you own the code, the infrastructure, and the underlying database.",
    },
    {
      num: "02",
      title: "Mathematical Equilibrium",
      desc: "Every transaction, invoice, bill, and journal adheres to strict double-entry ledger mechanics: Debits equal Credits to the penny under UK FRS 102 (1A) and FRS 105 standards.",
    },
    {
      num: "03",
      title: "Zero Hand-Offs",
      desc: "No outsourced call centers or generic tier-1 support. The engineers who architect your system understand both full-stack software and UK Corporation Tax legislation.",
    },
    {
      num: "04",
      title: "Sub-300ms Performance",
      desc: "Zero bloated UI libraries or hydration lag. Clean monospace figures, high-density tabular data, and instant mobile responsiveness tailored to sovereign operators.",
    },
  ];

  const faqs = [
    {
      q: "Who is Mercian Wealth Accounting built for?",
      a: "It is specifically engineered for UK high-performance business operators: Special Purpose Vehicle (SPV) property holding companies requiring Section 24 corporate mortgage relief, commercial automation/tech agencies needing automated token and cloud expense tracking, and chartered practices managing multiple distinct client ledgers.",
    },
    {
      q: "How does the platform ensure data security and compliance?",
      a: "The entire system runs on your dedicated cloud infrastructure and private Supabase PostgreSQL instance with Row-Level Security (RLS) and AES-256 encryption at rest. It adheres to UK GDPR, Making Tax Digital (MTD) digital link requirements, and Companies House electronic filing formats.",
    },
    {
      q: "Can this system integrate with our UK business bank accounts?",
      a: "Yes. The system supports direct open-banking feed ingestion as well as automated CSV/OFX statement parsing, complete with intelligent nominal account matching and VAT classification.",
    },
  ];

  return (
    <div className="relative min-h-screen bg-black text-[#EDEDED] selection:bg-white/20 selection:text-white overflow-x-hidden">
      {/* Reticles & Viewport HUD */}
      <PublicSiteHUD totalSections={7} currentSection="04" />

      {/* Global Fixed Header */}
      <PublicSiteHeader />

      <main className="relative z-10 pt-32 pb-24 px-6 sm:px-12 max-w-7xl mx-auto">
        {/* Page Hero */}
        <section className="mb-24 sm:mb-32">
          <div className="max-w-4xl">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400 block mb-3">
              04 — INSTITUTIONAL PHILOSOPHY
            </span>
            <h1 className="font-cinzel text-4xl sm:text-6xl md:text-7xl font-normal tracking-tight text-white leading-[1.08] mb-8">
              <span className="text-emerald-400 italic">ONE DISCIPLINE</span>, <br />
              ZERO HAND-OFFS
            </h1>
            <p className="font-sans text-neutral-400 text-lg sm:text-xl font-light leading-relaxed max-w-2xl">
              We design and build bespoke accounting operating systems for UK property investment vehicles and commercial software agencies. No sales intermediaries: the engineers who architect your system understand UK statutory taxation down to the penny.
            </p>
          </div>
        </section>

        {/* Section 01: Two Crafts */}
        <section className="mb-24 sm:mb-32 pt-16 border-t border-white/[0.08]">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-4">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-neutral-500 block mb-2">
                TWO DISCIPLINES
              </span>
              <h2 className="font-cinzel text-2xl sm:text-3xl text-white font-normal leading-snug">
                ACCOUNTING MATHEMATICS & <br />
                SOFTWARE ENGINEERING, <br />
                IN THE SAME SYSTEM
              </h2>
            </div>
            <div className="md:col-span-8 space-y-6 font-sans text-neutral-300 font-light text-base sm:text-lg leading-relaxed">
              <p>
                An accounting system is not an isolated spreadsheet: it collects tenant payments, classifies AI API token consumption, enforces Section 24 mortgage deductions, and reconciles general ledger accounts in real time.
              </p>
              <p className="text-neutral-400">
                That is why we keep software architecture and UK accounting statute unified: as we structure your interface, we already know the exact double-entry postings, VAT Box 1–9 calculations, and Corporation Tax marginal relief rules executing behind the scenes.
              </p>
            </div>
          </div>
        </section>

        {/* Section 02: 4 Core Pillars */}
        <section className="mb-24 sm:mb-32 pt-16 border-t border-white/[0.08]">
          <div className="mb-12">
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-emerald-400 block mb-2">
              FOUNDATIONAL STANDARDS
            </span>
            <h2 className="font-cinzel text-3xl sm:text-4xl text-white font-normal">
              OUR COMMITMENTS
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pillars.map((pillar) => (
              <div
                key={pillar.num}
                className="border border-white/10 bg-neutral-950/60 rounded-xl p-8 hover:border-white/20 transition-all"
              >
                <span className="font-mono text-xs text-emerald-400 tracking-widest block mb-3">
                  {pillar.num} / STANDARD
                </span>
                <h3 className="font-cinzel text-2xl text-white mb-3">
                  {pillar.title}
                </h3>
                <p className="font-sans text-neutral-400 text-sm font-light leading-relaxed">
                  {pillar.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 03: How We Work */}
        <section className="mb-24 sm:mb-32 pt-16 border-t border-white/[0.08]">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-4">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-neutral-500 block mb-2">
                THE METHOD
              </span>
              <h2 className="font-cinzel text-2xl sm:text-3xl text-white font-normal leading-snug">
                FIRST WE LEARN, <br />
                THEN WE CODE
              </h2>
            </div>
            <div className="md:col-span-8 space-y-6 font-sans text-neutral-300 font-light text-base leading-relaxed">
              <p>
                Before we write a single line of TypeScript or SQL, we study your exact corporate structure: your Companies House filings, Section 24 exposure, tenant AST lease terms, contractor payments, and historic trial balances.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 font-mono text-xs">
                <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                  <span className="text-emerald-400 block mb-1">STAGE 01</span>
                  <span className="text-white font-cinzel text-sm block mb-1">Corporate Ledger Audit</span>
                  <span className="text-neutral-400">Analysis of nominal accounts, VAT registrations, and mortgage loan books.</span>
                </div>
                <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                  <span className="text-emerald-400 block mb-1">STAGE 02</span>
                  <span className="text-white font-cinzel text-sm block mb-1">System Architecture</span>
                  <span className="text-neutral-400">Tailoring the multi-entity switcher, banking feeds, and custom reports.</span>
                </div>
                <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                  <span className="text-emerald-400 block mb-1">STAGE 03</span>
                  <span className="text-white font-cinzel text-sm block mb-1">Parallel Ingestion</span>
                  <span className="text-neutral-400">Running alongside your existing software to verify double-entry balance.</span>
                </div>
                <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                  <span className="text-emerald-400 block mb-1">STAGE 04</span>
                  <span className="text-white font-cinzel text-sm block mb-1">Sovereign Deployment</span>
                  <span className="text-neutral-400">Cutting over to your dedicated cloud instance with zero SaaS rent.</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 04: Frequently Asked Questions */}
        <section className="mb-24 sm:mb-32 pt-16 border-t border-white/[0.08]">
          <div className="mb-10">
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-neutral-500 block mb-2">
              FREQUENTLY ASKED QUESTIONS
            </span>
            <h2 className="font-cinzel text-3xl sm:text-4xl text-white font-normal">
              THE QUESTIONS EVERYONE ASKS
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
            Tell us in a couple of lines what you need: we reply personally within one business day.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/contact"
              className="cerbo-pill"
            >
              <span>Get in Touch</span>
              <span className="cerbo-pill__dot" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center space-x-2 text-xs font-mono tracking-widest text-neutral-400 hover:text-white uppercase transition-colors px-4 py-2"
            >
              <span>Explore Live OS</span>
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
