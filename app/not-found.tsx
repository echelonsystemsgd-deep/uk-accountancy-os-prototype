import Link from "next/link";
import { ArrowLeft, Home, KeyRound } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "404 - Ledger Route Not Found | Mercian Wealth Accounting",
  description:
    "The requested accounting ledger or portal route could not be found. Return to Mercian Wealth Accounting operating system homepage or client portal.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center px-6 selection:bg-white/20 selection:text-white">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-neutral-400">
          <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
          <span>STATUTORY LEDGER EXCEPTION 404</span>
        </div>

        <div className="space-y-2">
          <h1 className="text-4xl sm:text-5xl font-cinzel font-bold tracking-tight text-white">
            Route Not Found
          </h1>
          <p className="text-sm font-sans text-neutral-400 leading-relaxed">
            The ledger transaction, portal directory, or statutory resource you requested does not exist or has been relocated.
          </p>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-full bg-white text-black font-semibold text-xs tracking-wider uppercase hover:bg-neutral-200 transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Return Home</span>
          </Link>

          <Link
            href="/login"
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-full bg-white/5 border border-white/15 text-white font-mono text-xs tracking-wider uppercase hover:bg-white/10 transition-colors"
          >
            <KeyRound className="w-4 h-4 text-neutral-400" />
            <span>Client Portal</span>
          </Link>
        </div>

        <div className="text-[11px] font-mono text-neutral-600 pt-8 border-t border-white/5">
          Mercian Wealth Accounting OS · Statutory Double-Entry General Ledger
        </div>
      </div>
    </div>
  );
}
