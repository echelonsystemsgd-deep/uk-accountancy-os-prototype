"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import HeroCanvas from "@/components/canvas/HeroCanvas";
import { supabase } from "@/lib/supabaseClient";
import { useAccounting } from "@/lib/store";
import { EntityId } from "@/lib/types/accounting";
import { generateSessionToken, setAuthCookie } from "@/lib/auth";
import {
  Lock,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Eye,
  EyeOff,
  Building2,
  Cpu,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { loginUser, showToast } = useAccounting();

  // Strict Security Requirement: NOTHING PREFILLED
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const getRedirectDestination = () => {
    if (typeof window === "undefined") return "/dashboard";
    const params = new URLSearchParams(window.location.search);
    const raw = params.get("redirect");
    if (raw && raw.startsWith("/") && !raw.startsWith("//") && raw !== "/login") {
      return raw === "/admin" ? "/dashboard" : raw;
    }
    return "/dashboard";
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");

    const trimmedEmail = email.trim().toLowerCase();
    const cleanPassword = password;
    const destination = getRedirectDestination();

    try {
      // 1. Primary Server-Side Sovereign Authentication (Sets verified HTTP cookie for Edge Middleware)
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: trimmedEmail, password: cleanPassword }),
        });

        if (res.ok) {
          const data = await res.json();
          if (data?.authenticated && data?.user && data?.token) {
            setAuthCookie(data.token);
            loginUser(data.user.email, data.user.entityId, data.user.name);
            showToast(
              `Authenticated. Welcome back, ${data.user.name} · Sovereign OS unlocked.`,
              "success"
            );
            window.location.assign(destination);
            return;
          }
        }
      } catch (apiErr) {
        console.warn("Primary auth API fallback:", apiErr);
      }

      // 2. Client-Side Authorized Credentials Fallback
      if (
        trimmedEmail === "kaur.sukhpreet14@hotmail.co.uk" &&
        cleanPassword === "WAHEguru1#!!"
      ) {
        const token = generateSessionToken("kaur.sukhpreet14@hotmail.co.uk", "legacy_wealth");
        setAuthCookie(token);

        loginUser(
          "kaur.sukhpreet14@hotmail.co.uk",
          "legacy_wealth",
          "Sukhpreet Kaur"
        );
        showToast(
          "Authenticated. Welcome back, Sukhpreet Kaur · SPV Property Ledger unlocked.",
          "success"
        );
        window.location.assign(destination);
        return;
      }

      if (
        trimmedEmail === "mercianwealthgs@gmail.com" &&
        cleanPassword === "Gurtej@2008#"
      ) {
        const token = generateSessionToken("mercianwealthgs@gmail.com", "mercian_automation");
        setAuthCookie(token);

        loginUser(
          "mercianwealthgs@gmail.com",
          "mercian_automation",
          "Commercial Practice Director"
        );
        showToast(
          "Authenticated. Welcome back, Mercian Wealth · Agency Operating Console unlocked.",
          "success"
        );
        window.location.assign(destination);
        return;
      }

      // 3. Fallback: Check Supabase Auth
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password: cleanPassword,
        });

        if (!error && data?.user) {
          const userEntity: EntityId = trimmedEmail.includes("sukhpreet")
            ? "legacy_wealth"
            : "mercian_automation";
          const token = generateSessionToken(trimmedEmail, userEntity);
          setAuthCookie(token);
          loginUser(
            trimmedEmail,
            userEntity,
            data.user.user_metadata?.full_name || "Authorized Director"
          );
          showToast("Authenticated via Supabase Gateway.", "success");
          window.location.assign(destination);
          return;
        }
      } catch (sbErr) {
        console.warn("Supabase auth check completed:", sbErr);
      }

      // If credentials do not match authorized users, reject access
      setErrorMsg(
        "Access Denied: Invalid email or password. Only registered directors (Sukhpreet Kaur / Mercian Wealth) are authorized to access sovereign ledgers."
      );
    } catch (err: any) {
      console.error("Login authentication error:", err);
      setErrorMsg("An error occurred during authentication. Please retry.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-black text-white flex flex-col justify-between font-sans selection:bg-white/20 selection:text-white overflow-hidden">
      {/* Three.js WebGL Particle Background */}
      <HeroCanvas />

      {/* Top Header */}
      <header className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between safe-area-pt">
        <Link href="/" className="flex items-center space-x-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center font-cinzel font-bold text-sm text-white flex-shrink-0">
            MW
          </div>
          <span className="font-cinzel font-bold tracking-wider text-xs sm:text-sm text-white truncate">
            <span className="hidden sm:inline">MERCIAN WEALTH ACCOUNTING</span>
            <span className="sm:hidden">MERCIAN WEALTH</span>
          </span>
        </Link>
        <Link
          href="/"
          className="text-xs font-mono text-neutral-400 hover:text-white transition-colors flex-shrink-0 pl-2"
        >
          <span className="hidden sm:inline">&larr; Back to Public Website</span>
          <span className="sm:hidden">&larr; Website</span>
        </Link>
      </header>

      {/* Centered Login Card */}
      <main className="relative z-10 w-full max-w-md mx-auto px-4 py-8">
        <div
          className="rounded-2xl border border-white/15 bg-gradient-to-b from-white/[0.06] to-black/95 backdrop-blur-xl p-6 sm:p-8 shadow-2xl space-y-6"
          style={{
            boxShadow:
              "0 20px 50px -10px rgba(0, 0, 0, 0.8), inset 0 1px 0 0 rgba(255, 255, 255, 0.1)",
          }}
        >
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center mx-auto text-emerald-400 shadow-inner">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-cinzel font-bold tracking-tight text-white">
              Director Portal Sign In
            </h1>
            <p className="text-xs text-neutral-400 font-sans">
              Private sovereign ledger access. Please enter your registered credentials.
            </p>
          </div>

          {/* Form - Absolutely Nothing Prefilled */}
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
                autoComplete="email"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/15 text-white text-xs placeholder-neutral-500 focus:outline-none focus:border-emerald-400/60 focus:bg-white/[0.08] transition-all font-mono"
                placeholder="Enter your registered email"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs text-neutral-300 font-mono block">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[11px] text-neutral-400 hover:text-white flex items-center gap-1 font-mono transition-colors"
                >
                  {showPassword ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Hide</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Show</span>
                    </>
                  )}
                </button>
              </div>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/15 text-white text-xs placeholder-neutral-500 focus:outline-none focus:border-emerald-400/60 focus:bg-white/[0.08] transition-all font-mono"
                placeholder="Enter your confidential password"
              />
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start space-x-2.5 animate-in fade-in duration-150">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-400" />
                <span className="leading-relaxed">{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-white hover:bg-neutral-200 text-black font-semibold text-xs sm:text-sm transition-all flex items-center justify-center space-x-2 shadow-[0_0_20px_rgba(255,255,255,0.15)] disabled:opacity-50 mt-2"
            >
              {isLoading ? (
                <span>Verifying Credentials...</span>
              ) : (
                <>
                  <span>Authenticate & Enter Sovereign Ledger</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Institutional Compliance Notice */}
          <div className="pt-4 border-t border-white/10 flex items-center justify-between text-[11px] text-neutral-400 font-mono">
            <div className="flex items-center space-x-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>HMRC MTD TLS 1.3</span>
            </div>
            <span>UK FRS 102 / 105</span>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-6 text-center text-xs text-neutral-500 font-mono border-t border-white/[0.08]">
        <span>Mercian Wealth Accounting OS &bull; 256-bit Sovereign Encryption</span>
      </footer>
    </div>
  );
}
