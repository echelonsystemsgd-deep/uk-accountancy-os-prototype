"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";

export interface AreaChartDataPoint {
  date: string;
  label: string;
  series1: number; // e.g., Revenue / Turnover
  series2: number; // e.g., Costs / Mortgage Interest
}

interface BklitAreaChartProps {
  title?: string;
  subtitle?: string;
  data: AreaChartDataPoint[];
  series1Name?: string;
  series2Name?: string;
  currencyPrefix?: string;
}

export default function BklitAreaChart({
  title = "Cash Flow & Performance Dynamics",
  subtitle = "Composable dual-series area trajectory with gradient fills and hover inspection",
  data = [],
  series1Name = "Revenue",
  series2Name = "Costs",
  currencyPrefix = "£",
}: BklitAreaChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(
    data.length > 2 ? Math.floor(data.length / 2) : 0
  );

  // SVG Geometry Constants
  const width = 640;
  const height = 240;
  const paddingX = 40;
  const paddingTop = 28;
  const paddingBottom = 42;

  const chartWidth = width - paddingX * 2;
  const chartHeight = height - paddingTop - paddingBottom;

  // Max scale calculation
  const maxVal = Math.max(
    ...data.map((d) => Math.max(d.series1, d.series2)),
    1 // Prevents division by zero
  );

  // Helper: map data point to SVG coordinates
  const getCoordinates = (val: number, index: number) => {
    const x =
      data.length > 1
        ? paddingX + (index / (data.length - 1)) * chartWidth
        : paddingX + chartWidth / 2;
    const y = paddingTop + chartHeight - (val / maxVal) * chartHeight;
    return { x, y };
  };

  // Helper: Create smooth SVG path using cubic bezier curves
  const createSplinePath = (seriesKey: "series1" | "series2") => {
    if (data.length === 0) return "";
    const points = data.map((d, i) => getCoordinates(d[seriesKey], i));
    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const midX = (p0.x + p1.x) / 2;
      path += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return path;
  };

  const pathSeries1 = createSplinePath("series1");
  const pathSeries2 = createSplinePath("series2");

  // Closed area paths for gradient fills
  const firstPt = data.length > 0 ? getCoordinates(0, 0) : { x: paddingX, y: 0 };
  const lastPt =
    data.length > 0
      ? getCoordinates(0, data.length - 1)
      : { x: paddingX + chartWidth, y: 0 };
  const bottomY = paddingTop + chartHeight;

  const areaSeries1 = `${pathSeries1} L ${lastPt.x} ${bottomY} L ${firstPt.x} ${bottomY} Z`;
  const areaSeries2 = `${pathSeries2} L ${lastPt.x} ${bottomY} L ${firstPt.x} ${bottomY} Z`;

  const activePoint =
    hoveredIndex !== null && data[hoveredIndex] ? data[hoveredIndex] : null;
  const activeCoord1 =
    activePoint && hoveredIndex !== null
      ? getCoordinates(activePoint.series1, hoveredIndex)
      : null;
  const activeCoord2 =
    activePoint && hoveredIndex !== null
      ? getCoordinates(activePoint.series2, hoveredIndex)
      : null;

  return (
    <div
      className="relative p-6 rounded-2xl bg-[#0f141f] border border-white/[0.08] transition-all duration-200"
      style={{
        boxShadow:
          "0 4px 20px -2px rgba(0, 0, 0, 0.5), 0 2px 6px -1px rgba(0, 0, 0, 0.3), inset 0 1px 0 0 rgba(255, 255, 255, 0.08)",
      }}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h3 className="text-base font-semibold text-white tracking-tight">
            {title}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            <span className="text-slate-300">{series1Name}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
            <span className="text-slate-300">{series2Name}</span>
          </div>
        </div>
      </div>

      {/* SVG Canvas */}
      <div className="relative w-full overflow-hidden select-none">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto"
          style={{ minHeight: "200px" }}
        >
          <defs>
            {/* Gradient 1 (Emerald) */}
            <linearGradient id="areaGradient1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.32" />
              <stop offset="60%" stopColor="#10b981" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
            </linearGradient>

            {/* Gradient 2 (Sky) */}
            <linearGradient id="areaGradient2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.25" />
              <stop offset="60%" stopColor="#38bdf8" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid lines */}
          {[0, 0.33, 0.66, 1].map((pct, idx) => {
            const y = paddingTop + chartHeight * (1 - pct);
            return (
              <line
                key={idx}
                x1={paddingX}
                y1={y}
                x2={paddingX + chartWidth}
                y2={y}
                stroke="rgba(255, 255, 255, 0.06)"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
            );
          })}

          {/* Area Gradients */}
          <motion.path
            d={areaSeries1}
            fill="url(#areaGradient1)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          />
          <motion.path
            d={areaSeries2}
            fill="url(#areaGradient2)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          />

          {/* Stroke Lines */}
          <path
            d={pathSeries2}
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.85"
          />
          <path
            d={pathSeries1}
            fill="none"
            stroke="#10b981"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Hover Column Bands & Touch Handlers */}
          {data.map((_, i) => {
            const x =
              data.length > 1
                ? paddingX + (i / (data.length - 1)) * chartWidth
                : paddingX + chartWidth / 2;
            const colWidth = chartWidth / Math.max(data.length, 1);
            return (
              <rect
                key={i}
                x={x - colWidth / 2}
                y={paddingTop}
                width={colWidth}
                height={chartHeight + paddingBottom}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIndex(i)}
                onClick={() => setHoveredIndex(i)}
              />
            );
          })}

          {/* Active Hover Indicators */}
          {activeCoord1 && activeCoord2 && (
            <g>
              {/* Vertical guideline */}
              <line
                x1={activeCoord1.x}
                y1={paddingTop}
                x2={activeCoord1.x}
                y2={bottomY}
                stroke="rgba(255, 255, 255, 0.25)"
                strokeDasharray="2 2"
                strokeWidth="1.5"
              />

              {/* Snap dots */}
              <circle
                cx={activeCoord2.x}
                cy={activeCoord2.y}
                r="4.5"
                fill="#38bdf8"
                stroke="#0f141f"
                strokeWidth="2"
              />
              <circle
                cx={activeCoord1.x}
                cy={activeCoord1.y}
                r="5"
                fill="#10b981"
                stroke="#0f141f"
                strokeWidth="2"
              />
            </g>
          )}

          {/* X-Axis Labels */}
          {data.map((d, i) => {
            const coord = getCoordinates(0, i);
            const isHovered = hoveredIndex === i;
            return (
              <g key={i}>
                {isHovered && (
                  <rect
                    x={coord.x - 30}
                    y={bottomY + 12}
                    width="60"
                    height="20"
                    rx="10"
                    fill="#1e293b"
                    stroke="rgba(255, 255, 255, 0.15)"
                  />
                )}
                <text
                  x={coord.x}
                  y={bottomY + 26}
                  textAnchor="middle"
                  className={`text-[11px] font-mono transition-colors ${
                    isHovered
                      ? "fill-white font-bold"
                      : "fill-slate-400 font-normal"
                  }`}
                >
                  {d.label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Floating Tooltip Card (Exact bklit style) */}
        {activePoint && activeCoord1 && (
          <div
            className="absolute pointer-events-none transition-all duration-150 transform -translate-x-1/2 rounded-xl bg-[#1e293b]/95 border border-white/20 p-3 shadow-xl backdrop-blur-md"
            style={{
              left: `${(activeCoord1.x / width) * 100}%`,
              top: `${Math.max(10, (Math.min(activeCoord1.y, activeCoord2?.y || activeCoord1.y) / height) * 100 - 35)}%`,
              minWidth: "140px",
            }}
          >
            <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1.5 border-b border-white/10 pb-1">
              {activePoint.date}
            </div>
            <div className="space-y-1 text-xs font-mono">
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span>{series1Name}</span>
                </span>
                <span className="font-bold text-white">
                  {currencyPrefix}
                  {activePoint.series1.toLocaleString("en-GB")}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <span className="w-2 h-2 rounded-full bg-sky-400" />
                  <span>{series2Name}</span>
                </span>
                <span className="font-bold text-slate-300">
                  {currencyPrefix}
                  {activePoint.series2.toLocaleString("en-GB")}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
