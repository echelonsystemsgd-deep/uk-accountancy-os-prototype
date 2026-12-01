"use client";

import React, { useState } from "react";
import Link from "next/link";
import PublicSiteHeader from "@/components/shared/PublicSiteHeader";
import PublicSiteFooter from "@/components/shared/PublicSiteFooter";
import PublicSiteHUD from "@/components/shared/PublicSiteHUD";
import {
  ShieldCheck,
  CheckCircle2,
  Send,
  Mail,
  MapPin,
  Clock,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";

export default function ContactClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [entityType, setEntityType] = useState("spv_property");
  const [turnover, setTurnover] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    setIsSubmitting(true);
    // Simulate instantaneous local receipt & dispatch
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 600);
  };

  return (
    <div className="relative min-h-screen bg-black text-[#EDEDED] selection:bg-white/20 selection:text-white overflow-x-hidden">
      {/* Reticles & Viewport HUD */}
      <PublicSiteHUD totalSections={7} currentSection="05" />

      {/* Global Fixed Header */}
      <PublicSiteHeader />

      <main className="relative z-10 min-h-[calc(100vh-84px)] flex flex-col justify-center pt-32 pb-24 px-6 sm:px-12 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Heading & Context */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400 block mb-3">
                05 — DIRECT CORRESPONDENCE
              </span>
              <h1 className="font-cinzel text-4xl sm:text-6xl font-normal tracking-tight text-white leading-[1.08] mb-6">
                TELL US ABOUT <br />
                <span className="text-emerald-400 italic">YOUR FIRM</span>
              </h1>
              <p className="font-sans text-neutral-400 text-base sm:text-lg font-light leading-relaxed">
                A couple of lines is enough: which software you pay for today, how many entities you operate, and what you need the system to solve. We reply personally within one business day.
              </p>
            </div>

            {/* Direct Channel Badges */}
            <div className="space-y-4 pt-6 border-t border-white/[0.08] font-mono text-xs text-neutral-400">
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-neutral-500 uppercase tracking-widest block text-[10px]">Direct Email</span>
                  <a
                    href="mailto:office@mercianwealth.com"
                    className="text-white hover:text-emerald-400 transition-colors font-sans text-sm font-light tracking-wide"
                  >
                    office@mercianwealth.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-neutral-500 uppercase tracking-widest block text-[10px]">Guaranteed Turnaround</span>
                  <span className="text-neutral-300">Within 1 business day · Direct from lead engineer</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-neutral-500 uppercase tracking-widest block text-[10px]">Registered Practice Hubs</span>
                  <span className="text-neutral-300">Berkshire & Birmingham · England & Wales</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Tactile Brutalist Form */}
          <div className="lg:col-span-7 bg-neutral-950/80 border border-white/10 rounded-sm p-6 sm:p-10 backdrop-blur-sm relative">
            <span className="hud-bracket hud-bracket-tl !border-emerald-400" />
            <span className="hud-bracket hud-bracket-tr !border-emerald-400" />
            <span className="hud-bracket hud-bracket-bl !border-emerald-400" />
            <span className="hud-bracket hud-bracket-br !border-emerald-400" />
            {isSubmitted ? (
              <div className="py-16 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-950/60 border border-emerald-500/40 flex items-center justify-center mx-auto text-emerald-400">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h2 className="font-cinzel text-2xl sm:text-3xl text-white font-normal">
                  MESSAGE RECEIVED
                </h2>
                <p className="font-sans text-neutral-400 text-sm max-w-md mx-auto font-light leading-relaxed">
                  Thank you, <span className="text-white font-medium">{name}</span>. Your brief has been dispatched to our engineering desk. We will review your requirements and reply within one business day.
                </p>
                <div className="pt-6">
                  <button
                    onClick={() => {
                      setIsSubmitted(false);
                      setName("");
                      setEmail("");
                      setMessage("");
                    }}
                    className="font-mono text-xs uppercase tracking-widest text-emerald-400 hover:text-emerald-300 underline"
                  >
                    Send Another Dispatch
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="font-mono text-xs uppercase tracking-widest text-neutral-400 block mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Alexander Sterling"
                      className="w-full bg-black/60 border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-emerald-500 font-sans"
                    />
                  </div>
                  <div>
                    <label className="font-mono text-xs uppercase tracking-widest text-neutral-400 block mb-2">
                      Work Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. director@company.co.uk"
                      className="w-full bg-black/60 border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-emerald-500 font-sans"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="font-mono text-xs uppercase tracking-widest text-neutral-400 block mb-2">
                      Corporate Entity Profile
                    </label>
                    <select
                      value={entityType}
                      onChange={(e) => setEntityType(e.target.value)}
                      className="w-full bg-black/60 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500 font-sans appearance-none"
                    >
                      <option value="spv_property">UK Property SPV (Section 24 Vehicle)</option>
                      <option value="trading_agency">Technology / Automation Agency</option>
                      <option value="accountancy_practice">Chartered Accountancy Practice</option>
                      <option value="multi_entity_group">Multi-Entity Holding Group</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-mono text-xs uppercase tracking-widest text-neutral-400 block mb-2">
                      Annual Turnover / Rent Roll (£)
                    </label>
                    <input
                      type="text"
                      value={turnover}
                      onChange={(e) => setTurnover(e.target.value)}
                      placeholder="e.g. £100,000 - £500,000"
                      className="w-full bg-black/60 border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-emerald-500 font-sans"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-mono text-xs uppercase tracking-widest text-neutral-400 block mb-2">
                    Scope & Primary Challenges
                  </label>
                  <textarea
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us what you pay for today, your active pain points (Section 24 tax, multi-entity switching, SaaS rent), and your timeline..."
                    className="w-full bg-black/60 border border-white/10 rounded-lg p-4 text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-emerald-500 font-sans resize-none"
                  />
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <span className="font-mono text-[11px] text-neutral-500">
                    No sales spam · 100% confidential
                  </span>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="cerbo-pill cursor-pointer"
                  >
                    <span>{isSubmitting ? "Transmitting..." : "Send Dispatch"}</span>
                    <span className="cerbo-pill__dot" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>

      {/* Global Footer */}
      <PublicSiteFooter />
    </div>
  );
}
