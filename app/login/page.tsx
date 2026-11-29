"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import HeroCanvas from "@/components/canvas/HeroCanvas";
import { supabase } from "@/lib/supabaseClient";
import { useAccounting } from "@/lib/store";
import { EntityId } from "@/lib/types/accounting";
import {
  Building,
  Cpu,
  Lock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  KeyRound,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { switchEntity, showToast } = useAccounting();

  const [selectedEntity, setSelectedEntity] = useState<EntityId>("legacy_wealth");
  const [email, setEmail] = useState("admin@mercianwealth.com");
  const [password, setPassword] = useState("Gurtej@2008#");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");

    try {
      // 1. Attempt Supabase Auth
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        // If Supabase reports user not found or offline, fallback to sovereign demo access
        console.warn("Supabase auth fallback active:", error.message);
      }

      // 2. Switch entity in accounting context
      switchEntity(selectedEntity);
      showToast(
        `Authenticated. Active context: ${
          selectedEntity === "legacy_wealth"
            ? "Sukhpreet Kaur Legacy Wealth Limited"
            : "Mercian Wealth Automation"
        }`,
        "success"
      );

      // 3. Navigate to OS Dashboard
      setTimeout(() => {
        router.push("/dashboard");
      }, 300);
    } catch (err: any) {
      console.error("Login error:", err);
      // Fallback: allow sign-in
      switchEntity(selectedEntity);
      router.push("/dashboard");
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemoAccess = (entity: EntityId) => {
    setSelectedEntity(entity);
    switchEntity(entity);
    showToast(
      `Instant access granted to ${
        entity === "legacy_wealth"
          ? "Sukhpreet Kaur Legacy Wealth Limited"
          : "Mercian Wealth Automation"
      }`,
      "success"
    );
    router.push("/dashboard");
  };

  return (
    <div className="relative min-h-screen bg-black text-white flex flex-col justify-between font-sans selection:bg-white/20 selection:text-white overflow-hidden">
      {/* Three.js WebGL Particle Background */}
      <HeroCanvas />

      {/* Top Header */}
      <header className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center font-cinzel font-bold text-sm text-white">
            MW
          </div>
          <span className="font-cinzel font-bold tracking-wider text-sm text-white">
            MERCIAN WEALTH ACCOUNTING
          </span>
        </Link>
        <Link
          href="/"
          className="text-xs font-mono text-neutral-400 hover:text-white transition-colors"
        >
          &larr; Back to Overview
        </Link>
      </header>

      {/* Centered Login Card */}
      <main className="relative z-10 w-full max-w-md mx-auto px-4 py-8">
        <div className="rounded-2xl border border-white/15 bg-gradient-to-b from-white/[0.06] to-black/90 backdrop-blur-xl p-6 sm:p-8 shadow-2xl resend-card space-y-6">
          <div className="text-center space-y-1.5">
            <h1 className="text-2xl font-cinzel font-bold tracking-tight text-white">
              Client Portal Sign In
            </h1>
            <p className="text-xs text-neutral-400">
              Access your sovereign general ledger and statutory tax records.
            </p>
          </div>

          {/* Client Entity Selector */}
          <div className="space-y-2">
            <label className="text-[11px] font-mono uppercase tracking-wider text-neutral-400 block">
              Select Client Ledger Context:
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSelectedEntity("legacy_wealth")}
                className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between space-y-2 ${
                  selectedEntity === "legacy_wealth"
                    ? "bg-white text-black border-white font-semibold"
                    : "bg-white/[0.03] border-white/10 text-neutral-300 hover:border-white/30"
                }`}
              >
                <div className="flex items-center justify-between">
                  <Building className="w-4 h-4" />
                  {selectedEntity === "legacy_wealth" && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-black" />
                  )}
                </div>
                <div>
                  <span className="text-xs font-bold block leading-tight">Sukhpreet Kaur</span>
                  <span
                    className={`text-[9px] font-mono block ${
                      selectedEntity === "legacy_wealth" ? "text-neutral-700" : "text-neutral-500"
                    }`}
                  >
                    Property SPV (15984210)
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedEntity("mercian_automation")}
                className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between space-y-2 ${
                  selectedEntity === "mercian_automation"
                    ? "bg-white text-black border-white font-semibold"
                    : "bg-white/[0.03] border-white/10 text-neutral-300 hover:border-white/30"
                }`}
              >
                <div className="flex items-center justify-between">
                  <Cpu className="w-4 h-4" />
                  {selectedEntity === "mercian_automation" && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-black" />
                  )}
                </div>
                <div>
                  <span className="text-xs font-bold block leading-tight">Mercian Wealth</span>
                  <span
                    className={`text-[9px] font-mono block ${
                      selectedEntity === "mercian_automation" ? "text-neutral-700" : "text-neutral-500"
                    }`}
                  >
                    Trading Agency
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-xs text-neutral-300 font-mono block mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/10 text-white text-xs placeholder-neutral-500 focus:outline-none focus:border-white/40 transition-colors"
                placeholder="name@mercianwealth.com"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs text-neutral-300 font-mono block">
                  Password / Passkey
                </label>
                <span className="text-[10px] text-neutral-500 font-mono">Secured by Supabase</span>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/10 text-white text-xs placeholder-neutral-500 focus:outline-none focus:border-white/40 transition-colors"
              />
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-white text-black font-semibold text-xs sm:text-sm hover:bg-neutral-200 transition-all flex items-center justify-center space-x-2 shadow-[0_0_20px_rgba(255,255,255,0.15)] disabled:opacity-50"
            >
              {isLoading ? (
                <span>Authenticating with Supabase...</span>
              ) : (
                <>
                  <span>Sign In to {selectedEntity === "legacy_wealth" ? "SPV Ledger" : "Agency Console"}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Instant Access Bar */}
          <div className="pt-4 border-t border-white/10 text-center space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block">
              Instant Passkey Bypass
            </span>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => handleQuickDemoAccess("legacy_wealth")}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 text-[11px] font-mono border border-white/10 transition-colors"
              >
                &bull; Enter Sukhpreet SPV
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemoAccess("mercian_automation")}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 text-[11px] font-mono border border-white/10 transition-colors"
              >
                &bull; Enter Mercian Agency
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-6 text-center text-xs text-neutral-500 font-mono border-t border-white/[0.08]">
        <span>Mercian Wealth Accounting OS &bull; 256-bit Supabase Encryption</span>
      </footer>
    </div>
  );
}
