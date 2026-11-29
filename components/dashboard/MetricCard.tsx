"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string;
  trend?: {
    value: string;
    isPositive?: boolean;
    period?: string;
  };
  icon: React.ComponentType<{ className?: string }>;
  linkHref?: string;
  linkLabel?: string;
  subtitle?: string;
  iconBgColor?: string;
  iconColor?: string;
}

export default function MetricCard({
  title,
  value,
  trend,
  icon: Icon,
  linkHref,
  linkLabel = "View Details",
  subtitle,
  iconBgColor = "bg-white/[0.05]",
  iconColor = "text-white",
}: MetricCardProps) {
  return (
    <div
      className="relative flex flex-col justify-between p-6 rounded-2xl bg-[#0f141f] border border-white/[0.08] transition-all duration-200 hover:border-white/[0.16] hover:bg-[#121927]"
      style={{
        boxShadow:
          "0 4px 20px -2px rgba(0, 0, 0, 0.5), 0 2px 6px -1px rgba(0, 0, 0, 0.3), inset 0 1px 0 0 rgba(255, 255, 255, 0.08)",
      }}
    >
      {/* Top Header: Label + Right Icon Badge */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <span className="text-xs font-medium text-slate-400 tracking-wide">
          {title}
        </span>
        <div
          className={`w-9 h-9 rounded-xl ${iconBgColor} border border-white/[0.08] flex items-center justify-center flex-shrink-0 shadow-inner`}
        >
          <Icon className={`w-4 h-4 ${iconColor}`} />
        </div>
      </div>

      {/* Main Metric Value */}
      <div className="my-1">
        <div className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-mono">
          {value}
        </div>
        {subtitle && (
          <p className="text-[11px] text-slate-400 font-sans mt-1 line-clamp-1">
            {subtitle}
          </p>
        )}
      </div>

      {/* Bottom Footer: Trend Pill & Action Link */}
      <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs">
        {trend ? (
          <div className="flex items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-medium font-mono ${
                trend.isPositive
                  ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25"
                  : trend.isPositive === false
                  ? "bg-rose-500/15 text-rose-400 border border-rose-500/25"
                  : "bg-slate-500/15 text-slate-300 border border-slate-500/25"
              }`}
            >
              {trend.isPositive ? (
                <ArrowUpRight className="w-3 h-3" />
              ) : trend.isPositive === false ? (
                <ArrowDownRight className="w-3 h-3" />
              ) : null}
              <span>{trend.value}</span>
            </span>
            {trend.period && (
              <span className="text-[11px] text-slate-400 font-sans hidden sm:inline">
                {trend.period}
              </span>
            )}
          </div>
        ) : (
          <span className="text-[11px] text-slate-500 font-sans">Active Ledger</span>
        )}

        {linkHref && (
          <Link
            href={linkHref}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-white transition-colors group"
          >
            <span>{linkLabel}</span>
            <ArrowUpRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
