"use client";

import React from "react";
import Link from "next/link";
import { MoreHorizontal, ArrowUpRight } from "lucide-react";

export interface PerformerItem {
  id: string;
  name: string;
  category: string;
  amountFormatted: string;
  icon?: React.ReactNode;
  statusBadge?: string;
}

interface TopPerformersCardProps {
  title: string;
  items: PerformerItem[];
  viewAllHref?: string;
  viewAllLabel?: string;
}

export default function TopPerformersCard({
  title,
  items = [],
  viewAllHref,
  viewAllLabel = "View All",
}: TopPerformersCardProps) {
  return (
    <div
      className="relative p-6 rounded-2xl bg-[#0f141f] border border-white/[0.08] flex flex-col justify-between transition-all duration-200"
      style={{
        boxShadow:
          "0 4px 20px -2px rgba(0, 0, 0, 0.5), 0 2px 6px -1px rgba(0, 0, 0, 0.3), inset 0 1px 0 0 rgba(255, 255, 255, 0.08)",
      }}
    >
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-slate-400 tracking-wide">
            {title}
          </h3>
          <button
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
            aria-label="Options"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>

        {/* List of performers */}
        <div className="divide-y divide-white/[0.06]">
          {items.length === 0 ? (
            <div className="py-8 text-center text-xs font-mono text-slate-500">
              No active records in this ledger.
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="py-3.5 flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center flex-shrink-0 text-slate-300 group-hover:text-emerald-400 transition-colors">
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold text-white tracking-tight truncate group-hover:text-emerald-300 transition-colors">
                      {item.name}
                    </h4>
                    <p className="text-[11px] text-slate-400 font-sans truncate">
                      {item.category}
                    </p>
                  </div>
                </div>

                <div className="text-right flex-shrink-0 font-mono">
                  <div className="text-sm font-bold text-white">
                    {item.amountFormatted}
                  </div>
                  {item.statusBadge && (
                    <span className="text-[10px] text-emerald-400 font-medium">
                      {item.statusBadge}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {viewAllHref && (
        <div className="mt-4 pt-3 border-t border-white/[0.06]">
          <Link
            href={viewAllHref}
            className="flex items-center justify-between text-xs font-medium text-slate-400 hover:text-white transition-colors group"
          >
            <span>{viewAllLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
