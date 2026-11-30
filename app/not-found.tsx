import Link from "next/link";
import { ArrowLeft, Home, KeyRound, ShieldAlert, Compass } from "lucide-react";
import type { Metadata } from "next";
import ErrorAnomalyCanvas from "@/components/canvas/ErrorAnomalyCanvas";

export const metadata: Metadata = {
  title: "404 - Ledger Route Not Found | Mercian Wealth Accounting",
  description:
    "The requested accounting ledger or portal route could not be found. Return to Mercian Wealth Accounting operating system homepage or director portal.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <div className="relative min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center px-6 overflow-hidden selection:bg-amber-500/20 selection:text-amber-200">
      {/* 3D WebGL Three.js Anomaly Background */}
      <ErrorAnomalyCanvas />

      {/* Subtle radial vignette gradient overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#050505]/60 to-[#050505] pointer-events-none z-0" />

      {/* Main Glass HUD Card */}
      <div className="relative z-10 max-w-lg w-full text-center space-y-7 p-8 sm:p-10 rounded-3xl bg-neutral-950/75 border border-white/10 backdrop-blur-2xl shadow-[0_20px_70px_rgba(0,0,0,0.85)]">
        {/* Anomaly Badge */}
        <div className="inline-flex items-center space-x-2.5 px-3.5 py-1.5 rounded-full bg-red-500/10 border border-red-500/20 text-xs font-mono text-red-400">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="tracking-widest uppercase">STATUTORY LEDGER EXCEPTION 404</span>
        </div>

        {/* Headline & Description */}
        <div className="space-y-3">
          <h1 className="text-4xl sm:text-5xl font-cinzel font-bold tracking-tight text-white">
            Route Anomaly
          </h1>
          <p className="text-sm font-sans text-neutral-400 leading-relaxed max-w-md mx-auto">
            The requested general ledger transaction, statutory filing vector, or director console path does not exist or has been relocated within the double-entry audit trail.
          </p>
        </div>

        {/* Redirection Actions */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3 rounded-full bg-white text-black font-semibold text-xs tracking-wider uppercase hover:bg-neutral-200 transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:scale-[1.02] active:scale-[0.98]"
          >
            <Home className="w-4 h-4" />
            <span>Return to Landing Page</span>
          </Link>

          <Link
            href="/login"
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3 rounded-full bg-white/5 border border-white/15 text-white font-mono text-xs tracking-wider uppercase hover:bg-white/10 hover:border-white/25 transition-all"
          >
            <KeyRound className="w-4 h-4 text-amber-400" />
            <span>Director Portal</span>
          </Link>
        </div>

        {/* Security Footnote */}
        <div className="pt-6 border-t border-white/5 flex flex-col items-center space-y-1.5">
          <div className="flex items-center space-x-2 text-[11px] font-mono text-neutral-500">
            <ShieldAlert className="w-3.5 h-3.5 text-neutral-600" />
            <span>Cryptographic Double-Entry Safeguard Active</span>
          </div>
          <div className="text-[10px] font-mono text-neutral-600">
            Mercian Wealth OS · Statutory Double-Entry Accounting
          </div>
        </div>
      </div>
    </div>
  );
}
