"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, MoreHorizontal } from "lucide-react";

export interface MonthlyBarData {
  month: string;
  salesVolume: number;
  revenueAmount: number;
}

interface BklitProfitBarChartProps {
  title?: string;
  totalProfit: string;
  profitPercentage?: string;
  channels?: { name: string; info: string; icon?: React.ReactNode }[];
  monthlyData: MonthlyBarData[];
  currencyPrefix?: string;
}

export default function BklitProfitBarChart({
  title = "Total Profit Overview",
  totalProfit,
  profitPercentage = "+8.4%",
  channels = [],
  monthlyData = [],
  currencyPrefix = "£",
}: BklitProfitBarChartProps) {
  const [activeMonthIdx, setActiveMonthIdx] = useState<number>(
    monthlyData.length > 4 ? 4 : 0
  );

  // SVG Geometry
  const width = 640;
  const height = 240;
  const paddingX = 30;
  const paddingTop = 30;
  const paddingBottom = 40;
  const chartWidth = width - paddingX * 2;
  const chartHeight = height - paddingTop - paddingBottom;

  const maxVal = Math.max(
    ...monthlyData.map((d) => d.revenueAmount),
    1
  );

  const numBars = monthlyData.length;
  const slotWidth = chartWidth / Math.max(numBars, 1);
  const barWidth = Math.min(32, slotWidth * 0.6);

  const activeData = monthlyData[activeMonthIdx];

  return (
    <div
      className="relative p-6 rounded-2xl bg-[#0f141f] border border-white/[0.08] transition-all duration-200"
      style={{
        boxShadow:
          "0 4px 20px -2px rgba(0, 0, 0, 0.5), 0 2px 6px -1px rgba(0, 0, 0, 0.3), inset 0 1px 0 0 rgba(255, 255, 255, 0.08)",
      }}
    >
      {/* Card Header (Rexora Image 1 Top Row) */}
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

      {/* Figures & Payment Badges */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-mono">
              {totalProfit}
            </span>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-xs font-mono font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
              <ArrowUpRight className="w-3 h-3" />
              <span>{profitPercentage}</span>
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono text-slate-400 mt-2">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-slate-500" />
              <span>Turnover</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>Net Profit</span>
            </span>
          </div>
        </div>

        {/* Source Badges (e.g. Shopify, Amazon / Stripe, BACS) */}
        {channels.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {channels.map((ch, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-xs font-mono"
              >
                {ch.icon}
                <div>
                  <div className="text-[10px] text-slate-400 uppercase">
                    {ch.name}
                  </div>
                  <div className="font-bold text-white text-[11px]">
                    {ch.info}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Monthly Bar Chart SVG */}
      <div className="relative w-full overflow-hidden select-none">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto"
          style={{ minHeight: "190px" }}
        >
          {/* Subtle horizontal grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((pct, idx) => {
            const y = paddingTop + chartHeight * (1 - pct);
            return (
              <line
                key={idx}
                x1={paddingX}
                y1={y}
                x2={paddingX + chartWidth}
                y2={y}
                stroke="rgba(255, 255, 255, 0.05)"
                strokeDasharray="2 2"
                strokeWidth="1"
              />
            );
          })}

          {/* Bar Columns */}
          {monthlyData.map((d, i) => {
            const x = paddingX + i * slotWidth + (slotWidth - barWidth) / 2;
            const barH = (d.revenueAmount / maxVal) * chartHeight;
            const y = paddingTop + chartHeight - barH;
            const isActive = activeMonthIdx === i;

            return (
              <g
                key={d.month}
                className="cursor-pointer"
                onClick={() => setActiveMonthIdx(i)}
                onMouseEnter={() => setActiveMonthIdx(i)}
              >
                {/* Background column slot for easy hovering */}
                <rect
                  x={paddingX + i * slotWidth}
                  y={paddingTop}
                  width={slotWidth}
                  height={chartHeight}
                  fill="transparent"
                />

                {/* Vertical Ghost Bar (Light Grey Base) */}
                <rect
                  x={x}
                  y={paddingTop}
                  width={barWidth}
                  height={chartHeight}
                  rx="6"
                  fill="rgba(255, 255, 255, 0.03)"
                />

                {/* Actual Filled Bar */}
                <motion.rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={Math.max(barH, 4)}
                  rx="6"
                  fill={isActive ? "#10b981" : "rgba(255, 255, 255, 0.15)"}
                  initial={{ height: 0, y: paddingTop + chartHeight }}
                  animate={{ height: Math.max(barH, 4), y }}
                  transition={{ duration: 0.4 }}
                />

                {/* Month Label below */}
                <text
                  x={x + barWidth / 2}
                  y={paddingTop + chartHeight + 22}
                  textAnchor="middle"
                  className={`text-[11px] font-mono transition-colors ${
                    isActive ? "fill-white font-bold" : "fill-slate-400"
                  }`}
                >
                  {d.month}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Floating Tooltip Pill (matching Image 1 May/August tooltip) */}
        {activeData && (
          <div
            className="absolute pointer-events-none transition-all duration-200 transform -translate-x-1/2 rounded-xl bg-[#1e293b]/95 border border-white/20 px-3 py-2 shadow-xl backdrop-blur-md"
            style={{
              left: `${
                ((paddingX +
                  activeMonthIdx * slotWidth +
                  slotWidth / 2) /
                  width) *
                100
              }%`,
              top: `${Math.max(
                5,
                ((paddingTop +
                  chartHeight -
                  (activeData.revenueAmount / maxVal) * chartHeight) /
                  height) *
                  100 -
                  32
              )}%`,
            }}
          >
            <div className="text-[10px] font-mono text-slate-300 font-medium">
              {activeData.month}
            </div>
            <div className="text-xs font-mono font-bold text-emerald-400 mt-0.5">
              {currencyPrefix}
              {activeData.revenueAmount.toLocaleString("en-GB")}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
