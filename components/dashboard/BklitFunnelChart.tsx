"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";

export interface FunnelStage {
  id: string;
  name: string;
  count: number;
  percentage: number; // 0 to 100
  valueFormatted?: string;
}

interface BklitFunnelChartProps {
  title?: string;
  subtitle?: string;
  stages: FunnelStage[];
}

export default function BklitFunnelChart({
  title = "Commercial Pipeline Funnel",
  subtitle = "Multi-layer staged conversion with halo rings and velocity metrics",
  stages = [],
}: BklitFunnelChartProps) {
  const [hoveredStage, setHoveredStage] = useState<string | null>(null);

  // Fallback if stages are empty
  const activeStages =
    stages.length > 0
      ? stages
      : [
          { id: "1", name: "Prospects", count: 0, percentage: 0 },
          { id: "2", name: "Contacted", count: 0, percentage: 0 },
          { id: "3", name: "Audited", count: 0, percentage: 0 },
          { id: "4", name: "Proposals", count: 0, percentage: 0 },
          { id: "5", name: "Retained", count: 0, percentage: 0 },
        ];

  // SVG Geometry
  const width = 760;
  const height = 260;
  const topOffset = 48;
  const bottomOffset = 48;
  const funnelHeight = height - topOffset - bottomOffset;
  const centerY = topOffset + funnelHeight / 2;

  const numStages = activeStages.length;
  const stageWidth = width / numStages;

  // Compute profile radii along the horizontal axis (cubic smooth constriction)
  // Stage 0 is widest, stage 4 is narrowest
  const getRadiusAtX = (x: number) => {
    const t = Math.max(0, Math.min(1, x / width));
    // Smooth ease-in-out profile
    const minR = 12;
    const maxR = funnelHeight / 2 - 8;
    const curve = Math.pow(1 - t, 1.8);
    return minR + (maxR - minR) * curve;
  };

  // Generate outer and halo concentric paths
  const generateLayerPath = (scale: number) => {
    const steps = 30;
    const topPoints: string[] = [];
    const bottomPoints: string[] = [];

    for (let i = 0; i <= steps; i++) {
      const x = (i / steps) * width;
      const r = getRadiusAtX(x) * scale;
      topPoints.push(`${x},${centerY - r}`);
      bottomPoints.unshift(`${x},${centerY + r}`);
    }

    return `M ${topPoints.join(" L ")} L ${bottomPoints.join(" L ")} Z`;
  };

  return (
    <div
      className="relative p-6 rounded-2xl bg-[#0f141f] border border-white/[0.08] transition-all duration-200"
      style={{
        boxShadow:
          "0 4px 20px -2px rgba(0, 0, 0, 0.5), 0 2px 6px -1px rgba(0, 0, 0, 0.3), inset 0 1px 0 0 rgba(255, 255, 255, 0.08)",
      }}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
        <div>
          <h3 className="text-base font-semibold text-white tracking-tight">
            {title}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
        </div>
        <div className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20 self-start sm:self-auto">
          Outreach & Acquisition
        </div>
      </div>

      {/* Funnel Visualisation */}
      <div className="relative w-full overflow-hidden select-none">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto"
          style={{ minHeight: "220px" }}
        >
          <defs>
            {/* Dark Halo Gradients matching Image 3 */}
            <linearGradient id="funnelHaloOuter" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#2c3445" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#1a202c" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id="funnelHaloMid" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#374151" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#1f2937" stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id="funnelCore" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#4b5563" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#374151" stopOpacity="0.8" />
            </linearGradient>
          </defs>

          {/* Concentric Halo Ring 1 (Outermost ring) */}
          <path d={generateLayerPath(1.18)} fill="url(#funnelHaloOuter)" />

          {/* Concentric Halo Ring 2 (Middle halo) */}
          <path d={generateLayerPath(1.08)} fill="url(#funnelHaloMid)" />

          {/* Concentric Core Funnel Body */}
          <path
            d={generateLayerPath(0.96)}
            fill="url(#funnelCore)"
            stroke="rgba(255, 255, 255, 0.12)"
            strokeWidth="1"
          />

          {/* Stage Separator Vertical Dividers & Interactive Stage Columns */}
          {activeStages.map((st, i) => {
            const xLeft = i * stageWidth;
            const xMid = xLeft + stageWidth / 2;
            const xRight = (i + 1) * stageWidth;
            const isHovered = hoveredStage === st.id;

            // Height bounds at mid and borders
            const rMid = getRadiusAtX(xMid);
            const rRight = getRadiusAtX(xRight);

            return (
              <g
                key={st.id}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredStage(st.id)}
                onMouseLeave={() => setHoveredStage(null)}
              >
                {/* Vertical Divider line between stages (except after last stage) */}
                {i < numStages - 1 && (
                  <line
                    x1={xRight}
                    y1={centerY - rRight * 1.15}
                    x2={xRight}
                    y2={centerY + rRight * 1.15}
                    stroke="rgba(255, 255, 255, 0.3)"
                    strokeWidth="1.5"
                  />
                )}

                {/* Interactive Highlight Overlay */}
                {isHovered && (
                  <rect
                    x={xLeft}
                    y={topOffset}
                    width={stageWidth}
                    height={funnelHeight}
                    fill="rgba(16, 185, 129, 0.08)"
                    rx="8"
                  />
                )}

                {/* Top Number: Metric Count */}
                <text
                  x={xMid}
                  y={topOffset - 14}
                  textAnchor="middle"
                  className={`text-xs font-mono font-bold transition-colors ${
                    isHovered ? "fill-emerald-400" : "fill-white"
                  }`}
                >
                  {st.count >= 1000
                    ? `${(st.count / 1000).toFixed(1)}k`
                    : st.count.toLocaleString("en-GB")}
                </text>

                {/* Center Badge: Percentage Pill (Exact Image 3 style) */}
                <rect
                  x={xMid - 24}
                  y={centerY - 11}
                  width="48"
                  height="22"
                  rx="11"
                  fill="#0b0f19"
                  stroke={isHovered ? "#10b981" : "rgba(255, 255, 255, 0.2)"}
                  strokeWidth="1"
                />
                <text
                  x={xMid}
                  y={centerY + 4}
                  textAnchor="middle"
                  className="text-[11px] font-mono font-bold fill-white"
                >
                  {st.percentage}%
                </text>

                {/* Bottom Label: Stage Name */}
                <text
                  x={xMid}
                  y={topOffset + funnelHeight + 28}
                  textAnchor="middle"
                  className={`text-xs font-mono transition-colors ${
                    isHovered
                      ? "fill-white font-medium"
                      : "fill-slate-400 font-normal"
                  }`}
                >
                  {st.name}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Mobile Stage Progression Pills (< sm) */}
        <div className="sm:hidden grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-white/[0.06]">
          {activeStages.map((st) => (
            <div key={st.id} className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-xs font-mono">
              <div className="flex items-center justify-between text-slate-400 text-[10px]">
                <span className="truncate">{st.name}</span>
                <span className="text-emerald-400 font-bold">{st.percentage}%</span>
              </div>
              <div className="text-sm font-bold text-white mt-1">
                {st.count.toLocaleString("en-GB")}
              </div>
            </div>
          ))}
        </div>

        {/* Hover Stage Summary Bar */}
        {hoveredStage && (
          <div className="mt-2 pt-2 border-t border-white/[0.08] flex items-center justify-between text-xs font-mono">
            {(() => {
              const active = activeStages.find((s) => s.id === hoveredStage);
              if (!active) return null;
              return (
                <>
                  <span className="text-slate-300">
                    Stage: <span className="text-white font-bold">{active.name}</span>
                  </span>
                  <span className="text-slate-300">
                    Volume:{" "}
                    <span className="text-emerald-400 font-bold">
                      {active.count.toLocaleString("en-GB")}
                    </span>{" "}
                    ({active.percentage}% pipeline conversion)
                  </span>
                  {active.valueFormatted && (
                    <span className="text-slate-300">
                      Value:{" "}
                      <span className="text-white font-bold">
                        {active.valueFormatted}
                      </span>
                    </span>
                  )}
                </>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
}
