"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { RefreshCw, Home, AlertOctagon, KeyRound } from "lucide-react";
import ErrorAnomalyCanvas from "@/components/canvas/ErrorAnomalyCanvas";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log exception for audit tracing
    console.error("Mercian OS Runtime Ledger Exception:", error);
  }, [error]);

  return (
    <div className="relative min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center px-6 overflow-hidden selection:bg-red-500/20 selection:text-red-200">
      {/* 3D WebGL Three.js Anomaly Background */}
      <ErrorAnomalyCanvas />

      {/* Subtle radial vignette gradient overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#050505]/60 to-[#050505] pointer-events-none z-0" />

      {/* Main Glass HUD Card */}
      <div className="relative z-10 max-w-lg w-full text-center space-y-7 p-8 sm:p-10 rounded-3xl bg-neutral-950/80 border border-white/10 backdrop-blur-2xl shadow-[0_20px_70px_rgba(0,0,0,0.85)]">
        {/* Error Badge */}
        <div className="inline-flex items-center space-x-2.5 px-3.5 py-1.5 rounded-full bg-red-500/10 border border-red-500/20 text-xs font-mono text-red-400">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="tracking-widest uppercase">SYSTEM RUNTIME EXCEPTION 500</span>
        </div>

        {/* Headline & Description */}
        <div className="space-y-3">
          <h1 className="text-4xl sm:text-5xl font-cinzel font-bold tracking-tight text-white">
            System Exception
          </h1>
          <p className="text-sm font-sans text-neutral-400 leading-relaxed max-w-md mx-auto">
            An unexpected runtime interrupt occurred while evaluating statutory accounting data. Your local double-entry state and ledger databases remain secured.
          </p>
          {error?.digest && (
            <p className="text-[11px] font-mono text-neutral-500 bg-white/5 py-1 px-2 rounded-md max-w-xs mx-auto truncate">
              Digest: {error.digest}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => reset()}
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3 rounded-full bg-white text-black font-semibold text-xs tracking-wider uppercase hover:bg-neutral-200 transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:scale-[1.02] active:scale-[0.98]"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Reset Engine</span>
          </button>

          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3 rounded-full bg-white/5 border border-white/15 text-white font-mono text-xs tracking-wider uppercase hover:bg-white/10 hover:border-white/25 transition-all"
          >
            <Home className="w-4 h-4 text-neutral-300" />
            <span>Landing Page</span>
          </Link>

          <Link
            href="/login"
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-4 py-3 rounded-full bg-transparent border border-white/10 text-neutral-400 font-mono text-xs hover:text-white hover:border-white/20 transition-all"
          >
            <KeyRound className="w-3.5 h-3.5 text-amber-400" />
            <span>Portal</span>
          </Link>
        </div>

        {/* Security Footnote */}
        <div className="pt-6 border-t border-white/5 flex flex-col items-center space-y-1.5">
          <div className="flex items-center space-x-2 text-[11px] font-mono text-neutral-500">
            <AlertOctagon className="w-3.5 h-3.5 text-red-400/80" />
            <span>Cerbo Safe-Mode Guard & Ledger Integrity Protected</span>
          </div>
          <div className="text-[10px] font-mono text-neutral-600">
            Mercian Wealth OS · Statutory Double-Entry Accounting
          </div>
        </div>
      </div>
    </div>
  );
}
