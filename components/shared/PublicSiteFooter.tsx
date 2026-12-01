import React from "react";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";

export default function PublicSiteFooter() {
  return (
    <footer className="relative bg-black border-t border-white/[0.08] pt-16 pb-12 px-6 sm:px-12 text-[#EDEDED] z-10">
      <div className="max-w-7xl mx-auto">
        {/* Top Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between pb-12 border-b border-white/[0.08] gap-8">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400 block mb-2">
              Statutory UK Accountancy Infrastructure
            </span>
            <h2 className="font-cinzel text-3xl sm:text-5xl tracking-tight text-white font-normal">
              MERCIAN <span className="text-emerald-400">ACCOUNTING</span>
            </h2>
            <p className="font-sans text-neutral-400 text-sm max-w-md mt-2 font-light">
              Precision double-entry UK accountancy software engineered for property SPVs, commercial limited companies, and modern chartered practices.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-8 gap-y-3 font-mono text-xs tracking-widest uppercase text-neutral-400">
            <Link href="/custom-software" className="hover:text-white transition-colors">
              Software
            </Link>
            <Link href="/work" className="hover:text-white transition-colors">
              Work
            </Link>
            <Link href="/about" className="hover:text-white transition-colors">
              About
            </Link>
            <Link href="/simulator" className="hover:text-emerald-400 transition-colors">
              Simulator
            </Link>
            <Link href="/contact" className="hover:text-white transition-colors">
              Contact
            </Link>
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy
            </Link>
          </div>
        </div>

        {/* Middle Section: Direct Inquiries & Mercian Wealth Accreditation */}
        <div className="py-8 border-b border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-6 font-mono text-xs text-neutral-400">
          <div>
            <span className="text-neutral-500 uppercase tracking-widest block mb-1">
              Practice &amp; Software Enquiries
            </span>
            <a
              href="mailto:office@mercianwealth.com"
              className="text-white hover:text-emerald-400 text-base font-sans tracking-wide transition-colors"
            >
              office@mercianwealth.com
            </a>
          </div>

          <div className="md:text-center">
            <span className="text-neutral-500 uppercase tracking-widest block mb-1">
              Statutory Standards
            </span>
            <span className="text-neutral-300">FRS 102 (1A) · FRS 105 · HMRC MTD · CT600</span>
          </div>

          {/* Credibility & Attribution Badge Button to mercianwealth.com */}
          <div className="md:text-right">
            <a
              href="https://mercianwealth.com"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white/[0.03] hover:bg-emerald-500/10 border border-white/15 hover:border-emerald-400/50 transition-all shadow-sm"
              aria-label="Designed and Built by Mercian Wealth — visit mercianwealth.com"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981] flex-shrink-0" />
              <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-neutral-300 group-hover:text-white">
                Designed &amp; Built by{" "}
                <strong className="text-emerald-400 font-semibold">Mercian Wealth</strong>
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-emerald-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform flex-shrink-0" />
            </a>
          </div>
        </div>

        {/* Bottom Section: Clean Public Legal Disclosures */}
        <div className="pt-8 flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono text-[11px] text-neutral-500 leading-relaxed">
          <p>
            © {new Date().getFullYear()} Mercian Accounting Operating System. Engineered for UK Companies Act 2006, FRS 102/105 &amp; HMRC Making Tax Digital compliance.
          </p>
          <div className="flex items-center space-x-6 flex-shrink-0">
            <Link href="/privacy" className="hover:text-neutral-300 transition-colors">
              Privacy Notice
            </Link>
            <Link href="/contact" className="hover:text-neutral-300 transition-colors">
              Direct Correspondence
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
