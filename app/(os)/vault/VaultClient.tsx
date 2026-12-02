"use client";

import React from "react";
import { useAccounting } from "@/lib/store";
import VaultAccordion from "@/components/vault/VaultAccordion";
import { ShieldCheck, Lock } from "lucide-react";

export default function VaultClient() {
  const { activeEntity } = useAccounting();
  const isSpv = activeEntity.entityType === "spv_property";

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-5 sm:p-6 rounded-2xl bg-[#0c0c0c] border border-white/10 hud-panel">
        <span className="hud-bracket hud-bracket-tl" />
        <span className="hud-bracket hud-bracket-tr" />
        <span className="hud-bracket hud-bracket-bl" />
        <span className="hud-bracket hud-bracket-br" />
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 inline-flex items-center gap-1">
              <Lock className="w-3 h-3" />
              <span>Private Authenticated Vault</span>
            </span>
            <span className="text-xs text-neutral-400 font-mono">
              Co. Reg: {activeEntity.companyNumber}
              {activeEntity.utrNumber ? ` • UTR: ${activeEntity.utrNumber}` : ""}
            </span>
          </div>
          <h1 className="text-xl sm:text-3xl font-cinzel font-bold tracking-tight text-white mt-1.5">
            Accountant Document Vault
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            {isSpv
              ? "28 Longwood Avenue (SL3 8GB) • Organised statutory pack for Pritpal Chaggar — zero public web access."
              : `${activeEntity.legalName} • Private UK Self Assessment & business document vault — zero public web access.`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-mono">
            Supabase Encrypted Storage
          </span>
        </div>
      </div>

      {/* Collapsible Dropdown Vault */}
      <VaultAccordion />

      {/* Privacy Notice */}
      <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 flex items-start gap-3 text-xs text-neutral-400">
        <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
        <p>
          All files in this vault are stored privately in Supabase Storage (<code className="text-neutral-200">client-vault</code>,{" "}
          <code className="text-neutral-200">public = false</code>) strictly isolated to{" "}
          <span className="text-neutral-200 font-medium">{activeEntity.name}</span>. Click any numbered folder header to expand, preview, upload, or manage documents.
        </p>
      </div>
    </div>
  );
}
