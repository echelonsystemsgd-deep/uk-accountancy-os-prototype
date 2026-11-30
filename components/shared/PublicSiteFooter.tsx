import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function PublicSiteFooter() {
  return (
    <footer className="relative bg-black border-t border-white/[0.08] pt-16 pb-12 px-6 sm:px-12 text-[#EDEDED] z-10">
      <div className="max-w-7xl mx-auto">
        {/* Top Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between pb-12 border-b border-white/[0.08] gap-8">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400 block mb-2">
              Sovereign Practice Infrastructure
            </span>
            <h2 className="font-cinzel text-3xl sm:text-5xl tracking-tight text-white font-normal">
              MERCIAN WEALTH
            </h2>
            <p className="font-sans text-neutral-400 text-sm max-w-md mt-2 font-light">
              Autonomous multi-entity accountancy operating system engineered for UK property SPVs and commercial automation agencies.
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
            <Link href="/contact" className="hover:text-white transition-colors">
              Contact
            </Link>
            <Link href="/dashboard" className="text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1">
              <span>Accounting OS</span>
              <ArrowUpRight className="w-3 h-3" />
            </Link>
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy
            </Link>
          </div>
        </div>

        {/* Middle Section: Direct Inquiries */}
        <div className="py-8 border-b border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono text-xs text-neutral-400">
          <div>
            <span className="text-neutral-500 uppercase tracking-widest block mb-1">Practice Inquiries</span>
            <a
              href="mailto:office@mercianwealth.com"
              className="text-white hover:text-emerald-400 text-base font-sans tracking-wide transition-colors"
            >
              office@mercianwealth.com
            </a>
          </div>
          <div className="sm:text-right">
            <span className="text-neutral-500 uppercase tracking-widest block mb-1">Statutory Standards</span>
            <span className="text-neutral-300">FRS 102 (1A) · FRS 105 · HMRC MTD · CT600</span>
          </div>
        </div>

        {/* Bottom Section: Legal & Corporate Entity Disclosures */}
        <div className="pt-8 flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono text-[11px] text-neutral-500 leading-relaxed">
          <p>
            © {new Date().getFullYear()} Mercian Wealth Accounting OS. Operating vehicles:{" "}
            <span className="text-neutral-400">Sukhpreet Kaur Legacy Wealth Limited</span> (Co. Reg: 15984210) &{" "}
            <span className="text-neutral-400">Mercian Wealth Automation Limited</span> (Co. Reg: 16029415). Registered in England & Wales.
          </p>
          <div className="flex items-center space-x-6 flex-shrink-0">
            <Link href="/privacy" className="hover:text-neutral-300 transition-colors">
              Privacy Notice
            </Link>
            <Link href="/login" className="hover:text-neutral-300 transition-colors">
              Staff & Director Sign In
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
