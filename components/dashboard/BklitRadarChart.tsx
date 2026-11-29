"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";

export interface RadarMetric {
  name: string;
  max: number;
}

export interface RadarSeries {
  id: string;
  name: string;
  color: string;
  fillOpacity: number;
  overallScore: string;
  values: number[]; // 0 to 100 for each metric
}

interface BklitRadarChartProps {
  title?: string;
  subtitle?: string;
  metrics: RadarMetric[];
  series: RadarSeries[];
}

export default function BklitRadarChart({
  title = "Performance Radar",
  subtitle = "Multi-axis operational health and efficiency matrix",
  metrics = [
    { name: "Liquidity", max: 100 },
    { name: "Profitability", max: 100 },
    { name: "Tax Shield", max: 100 },
    { name: "Debtor Days", max: 100 },
    { name: "Pipeline", max: 100 },
  ],
  series = [],
}: BklitRadarChartProps) {
  const [hoveredSeriesId, setHoveredSeriesId] = useState<string | null>(null);

  // SVG Geometry
  const size = 320;
  const center = size / 2;
  const radius = size * 0.38;
  const numAxes = metrics.length;
  const angleStep = (Math.PI * 2) / numAxes;

  // Calculate coordinates for a given axis index and normalized value (0 - 1)
  const getVertexCoords = (axisIdx: number, normalizedValue: number) => {
    // Start from top (- PI / 2)
    const angle = -Math.PI / 2 + axisIdx * angleStep;
    const r = radius * Math.max(0, Math.min(1, normalizedValue));
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  };

  // Generate concentric polygon grid rings (20%, 40%, 60%, 80%, 100%)
  const gridLevels = [0.2, 0.4, 0.6, 0.8, 1.0];

  const createPolygonPath = (values: number[]) => {
    const points = values.map((val, idx) => {
      const normalized = val / (metrics[idx]?.max || 100);
      const coord = getVertexCoords(idx, normalized);
      return `${coord.x},${coord.y}`;
    });
    return `M ${points.join(" L ")} Z`;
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
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left: Radar SVG Display (Span 7) */}
        <div className="lg:col-span-7 flex justify-center relative select-none">
          <svg
            viewBox={`0 0 ${size} ${size}`}
            className="w-full max-w-[340px] h-auto overflow-visible"
          >
            {/* Concentric Grid Polygons */}
            {gridLevels.map((lvl, lvlIdx) => {
              const points = metrics.map((_, i) => {
                const c = getVertexCoords(i, lvl);
                return `${c.x},${c.y}`;
              });
              return (
                <polygon
                  key={lvlIdx}
                  points={points.join(" ")}
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.08)"
                  strokeWidth="1"
                />
              );
            })}

            {/* Radial Axis Lines */}
            {metrics.map((_, i) => {
              const outer = getVertexCoords(i, 1.0);
              return (
                <line
                  key={i}
                  x1={center}
                  y1={center}
                  x2={outer.x}
                  y2={outer.y}
                  stroke="rgba(255, 255, 255, 0.1)"
                  strokeWidth="1"
                />
              );
            })}

            {/* Metric Labels at Vertices */}
            {metrics.map((m, i) => {
              const outer = getVertexCoords(i, 1.18);
              return (
                <text
                  key={i}
                  x={outer.x}
                  y={outer.y + 4}
                  textAnchor="middle"
                  className="text-[10px] font-mono fill-slate-300 font-medium"
                >
                  {m.name}
                </text>
              );
            })}

            {/* Series Polygons */}
            {series.map((s) => {
              const isHovered = hoveredSeriesId === s.id;
              const isDimmed = hoveredSeriesId !== null && !isHovered;
              const polygonPath = createPolygonPath(s.values);

              return (
                <g key={s.id} className="transition-opacity duration-200">
                  <motion.path
                    d={polygonPath}
                    fill={s.color}
                    fillOpacity={isHovered ? 0.45 : isDimmed ? 0.08 : s.fillOpacity}
                    stroke={s.color}
                    strokeWidth={isHovered ? 3 : 2}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.5 }}
                  />

                  {/* Vertex Points */}
                  {s.values.map((val, idx) => {
                    const norm = val / (metrics[idx]?.max || 100);
                    const coord = getVertexCoords(idx, norm);
                    return (
                      <circle
                        key={idx}
                        cx={coord.x}
                        cy={coord.y}
                        r={isHovered ? 4.5 : 3}
                        fill={s.color}
                        stroke="#0f141f"
                        strokeWidth="1.5"
                      />
                    );
                  })}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Right: Legend Panel (Span 5) - Exact Image 4 Layout */}
        <div className="lg:col-span-5 flex flex-col justify-center space-y-3">
          <div className="text-xs font-mono uppercase tracking-wider text-slate-400 font-medium mb-1">
            Campaign Performance
          </div>

          <div className="space-y-2">
            {series.map((s) => {
              const isHovered = hoveredSeriesId === s.id;
              return (
                <div
                  key={s.id}
                  onMouseEnter={() => setHoveredSeriesId(s.id)}
                  onMouseLeave={() => setHoveredSeriesId(null)}
                  className={`flex items-center justify-between p-2.5 rounded-xl border transition-all cursor-pointer ${
                    isHovered
                      ? "bg-white/[0.08] border-white/20 shadow-md"
                      : "bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.04]"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: s.color }}
                    />
                    <span className="text-xs font-medium text-white">
                      {s.name}
                    </span>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-300">
                    {s.overallScore}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
