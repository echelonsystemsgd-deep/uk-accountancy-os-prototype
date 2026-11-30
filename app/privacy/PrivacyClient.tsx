"use client";

import React from "react";
import Link from "next/link";
import PublicSiteHeader from "@/components/shared/PublicSiteHeader";
import PublicSiteFooter from "@/components/shared/PublicSiteFooter";
import PublicSiteHUD from "@/components/shared/PublicSiteHUD";
import { ShieldCheck, ArrowUpRight } from "lucide-react";

export default function PrivacyClient() {
  return (
    <div className="relative min-h-screen bg-black text-[#EDEDED] selection:bg-white/20 selection:text-white overflow-x-hidden">
      {/* Reticles & Viewport HUD */}
      <PublicSiteHUD totalSections={6} currentSection="06" />

      {/* Global Fixed Header */}
      <PublicSiteHeader />

      <main className="relative z-10 pt-32 pb-24 px-6 sm:px-12 max-w-4xl mx-auto">
        <section className="mb-16">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400 block mb-3">
            LEGAL DISCLOSURE & SOVEREIGN PRIVACY
          </span>
          <h1 className="font-cinzel text-4xl sm:text-6xl font-normal tracking-tight text-white mb-6">
            PRIVACY NOTICE
          </h1>
          <p className="font-sans text-neutral-400 text-sm sm:text-base font-light leading-relaxed">
            How Mercian Wealth Accounting OS handles your data: who the legal controllers are, why we use it, how financial ledgers are protected, and what your statutory rights are under UK GDPR.
          </p>
        </section>

        <div className="space-y-12 font-sans text-neutral-300 font-light text-sm sm:text-base leading-relaxed border-t border-white/[0.08] pt-12">
          {/* Section 01 */}
          <div>
            <h2 className="font-cinzel text-xl sm:text-2xl text-white font-normal mb-3">
              1. WHO THE DATA CONTROLLER IS
            </h2>
            <p>
              The data controllers for this platform are{" "}
              <strong className="text-white font-medium">Sukhpreet Kaur Legacy Wealth Limited</strong> (Company Registration No: 15984210) and{" "}
              <strong className="text-white font-medium">Mercian Wealth Automation Limited</strong> (Company Registration No: 16029415), registered in England & Wales.
            </p>
            <p className="mt-2 text-neutral-400">
              For any questions regarding your data or to exercise your statutory rights:{" "}
              <a href="mailto:office@mercianwealth.com" className="text-emerald-400 hover:underline">
                office@mercianwealth.com
              </a>.
            </p>
          </div>

          {/* Section 02 */}
          <div>
            <h2 className="font-cinzel text-xl sm:text-2xl text-white font-normal mb-3">
              2. ZERO TRACKING COOKIES & PROFILING
            </h2>
            <p>
              This website uses <strong className="text-white font-medium">zero tracking cookies</strong> and zero third-party marketing or profiling pixels (no Google Analytics, no Facebook Pixels, no Hotjar scripts).
            </p>
            <p className="mt-2 text-neutral-400">
              During your visit, your browser only utilizes local storage memory (`localStorage`) to remember your authenticated session, your active client context (switching between Legacy Wealth SPV and Mercian Wealth Automation), and your audio preference. No consent banner is required under UK PECR because these storage elements are strictly necessary for the operation of the software.
            </p>
          </div>

          {/* Section 03 */}
          <div>
            <h2 className="font-cinzel text-xl sm:text-2xl text-white font-normal mb-3">
              3. ASSETS & SOUND GENERATION
            </h2>
            <p>
              While you browse, the website loads nothing from external ad networks: all fonts, vector images, and Three.js canvas shaders are self-hosted directly on our dedicated edge deployment.
            </p>
            <p className="mt-2 text-neutral-400">
              The ambient audio synthesizer is not an audio file stream: it is generated directly in your browser using the standard Web Audio API oscillators. It can be toggled on or off at any moment using the Audio button in the top navigation.
            </p>
          </div>

          {/* Section 04 */}
          <div>
            <h2 className="font-cinzel text-xl sm:text-2xl text-white font-normal mb-3">
              4. FINANCIAL LEDGER DATA & SECURITY
            </h2>
            <p>
              When you use the Accounting OS (invoices, supplier bills, bank feeds, tenant rent rolls, and general journals), your records are stored in a dedicated Supabase PostgreSQL instance protected by Row-Level Security (RLS) policies and encrypted at rest with AES-256.
            </p>
            <p className="mt-2 text-neutral-400">
              Your financial records are never sold, analyzed for advertising, or shared with third parties, except where explicitly required by UK statute (such as filing your quarterly MTD VAT return directly to HMRC).
            </p>
          </div>

          {/* Section 05 */}
          <div>
            <h2 className="font-cinzel text-xl sm:text-2xl text-white font-normal mb-3">
              5. YOUR STATUTORY RIGHTS
            </h2>
            <p>
              Under the UK Data Protection Act 2018 and UK GDPR, you have the right to access the personal data held about you, request rectification of any inaccurate information, request erasure of your data (subject to statutory statutory accounting retention periods under the Companies Act 2006), and request data portability.
            </p>
          </div>
        </div>

        <div className="pt-16 mt-16 border-t border-white/[0.08] flex items-center justify-between">
          <Link
            href="/"
            className="font-mono text-xs uppercase tracking-widest text-emerald-400 hover:text-emerald-300"
          >
            ← Return to Homepage
          </Link>
          <Link
            href="/dashboard"
            className="cerbo-pill"
          >
            <span>Launch Accounting OS</span>
            <span className="cerbo-pill__dot" />
          </Link>
        </div>
      </main>

      {/* Global Footer */}
      <PublicSiteFooter />
    </div>
  );
}
