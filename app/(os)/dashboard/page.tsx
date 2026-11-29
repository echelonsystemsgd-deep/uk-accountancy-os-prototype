"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAccounting } from "@/lib/store";
import {
  formatGBP,
  computeProfitAndLoss,
  computeBalanceSheet,
  computeCT600Tax,
} from "@/lib/accounting/doubleEntryEngine";
import MetricCard from "@/components/dashboard/MetricCard";
import BklitAreaChart, {
  AreaChartDataPoint,
} from "@/components/dashboard/BklitAreaChart";
import BklitFunnelChart, {
  FunnelStage,
} from "@/components/dashboard/BklitFunnelChart";
import BklitRadarChart, {
  RadarMetric,
  RadarSeries,
} from "@/components/dashboard/BklitRadarChart";
import BklitProfitBarChart, {
  MonthlyBarData,
} from "@/components/dashboard/BklitProfitBarChart";
import TopPerformersCard, {
  PerformerItem,
} from "@/components/dashboard/TopPerformersCard";
import {
  Landmark,
  TrendingUp,
  Receipt,
  Clock,
  UserCheck,
  Building2,
  FileDown,
  Plus,
  CreditCard,
  Layers,
  BarChart3,
  Sparkles,
  RefreshCw,
  FolderPlus,
  ShieldCheck,
  Briefcase,
  Users,
  Compass,
  Globe,
  ArrowLeft,
} from "lucide-react";

export default function DashboardPage() {
  const {
    activeEntity,
    accounts,
    invoices,
    bills,
    bankAccounts,
    bankFeed,
    properties,
    dlaEntries,
    clearEntityData,
    resetEntitySampleData,
  } = useAccounting();

  // Mode state: defaulted to zero-state as requested so user can immediately add live data
  const [isZeroState, setIsZeroState] = useState<boolean>(true);
  const [activeChartTab, setActiveChartTab] = useState<"bars" | "area">("bars");

  const isSpv = activeEntity.entityType === "spv_property";

  // Financial Calculations (with zero-state safety)
  const pnl = computeProfitAndLoss(accounts);
  const bs = computeBalanceSheet(accounts, pnl.netProfitBeforeTax);
  const tax = computeCT600Tax(
    activeEntity.id,
    pnl.turnover,
    pnl.costOfSales,
    pnl.operatingExpenses,
    isSpv ? 23400 : 0
  );

  const rawTotalCash = bankAccounts
    .filter((b) => b.entityId === activeEntity.id)
    .reduce((sum, b) => sum + b.balance, 0);

  const rawPendingReconciliations = bankFeed.filter(
    (tx) => tx.entityId === activeEntity.id && tx.status === "unreconciled"
  ).length;

  const rawCurrentDla =
    dlaEntries.filter((e) => e.entityId === activeEntity.id).slice(-1)[0]
      ?.runningBalance || 0;

  // Zero-State Normalized Figures
  const totalCash = isZeroState ? 0 : rawTotalCash;
  const turnover = isZeroState ? 0 : pnl.turnover;
  const netProfit = isZeroState ? 0 : pnl.netProfitBeforeTax;
  const currentDla = isZeroState ? 0 : rawCurrentDla;
  const taxDue = isZeroState ? 0 : tax.corporationTaxDue;
  const pendingReconciliations = isZeroState ? 0 : rawPendingReconciliations;

  // Monthly Bar Data (Image 1 Rexora style)
  const monthlyData: MonthlyBarData[] = [
    { month: "Jan", salesVolume: isZeroState ? 0 : 42, revenueAmount: isZeroState ? 0 : 28000 },
    { month: "Feb", salesVolume: isZeroState ? 0 : 58, revenueAmount: isZeroState ? 0 : 34500 },
    { month: "Mar", salesVolume: isZeroState ? 0 : 64, revenueAmount: isZeroState ? 0 : 42000 },
    { month: "Apr", salesVolume: isZeroState ? 0 : 71, revenueAmount: isZeroState ? 0 : 49000 },
    { month: "May", salesVolume: isZeroState ? 0 : 98, revenueAmount: isZeroState ? 0 : 68837 },
    { month: "Jun", salesVolume: isZeroState ? 0 : 82, revenueAmount: isZeroState ? 0 : 54000 },
    { month: "Jul", salesVolume: isZeroState ? 0 : 88, revenueAmount: isZeroState ? 0 : 58000 },
    { month: "Aug", salesVolume: isZeroState ? 0 : 105, revenueAmount: isZeroState ? 0 : 73940 },
    { month: "Sep", salesVolume: isZeroState ? 0 : 92, revenueAmount: isZeroState ? 0 : 61000 },
    { month: "Oct", salesVolume: isZeroState ? 0 : 110, revenueAmount: isZeroState ? 0 : 78000 },
    { month: "Nov", salesVolume: isZeroState ? 0 : 115, revenueAmount: isZeroState ? 0 : 84000 },
    { month: "Dec", salesVolume: isZeroState ? 0 : 130, revenueAmount: isZeroState ? 0 : 98643 },
  ];

  // Area Chart Data Points (Image 2 Bklit style)
  const areaChartData: AreaChartDataPoint[] = isSpv
    ? [
        { date: "Oct 2024", label: "Oct", series1: isZeroState ? 0 : 3200, series2: isZeroState ? 0 : 1480 },
        { date: "Nov 2024", label: "Nov", series1: isZeroState ? 0 : 4950, series2: isZeroState ? 0 : 2270 },
        { date: "Dec 2024", label: "Dec", series1: isZeroState ? 0 : 4950, series2: isZeroState ? 0 : 2270 },
        { date: "Jan 2025", label: "Jan", series1: isZeroState ? 0 : 6400, series2: isZeroState ? 0 : 2960 },
        { date: "Feb 2025", label: "Feb", series1: isZeroState ? 0 : 6400, series2: isZeroState ? 0 : 2960 },
        { date: "Mar 2025", label: "Mar", series1: isZeroState ? 0 : 8200, series2: isZeroState ? 0 : 3750 },
        { date: "Apr 2025", label: "Apr", series1: isZeroState ? 0 : 8200, series2: isZeroState ? 0 : 3750 },
      ]
    : [
        { date: "Aug 17", label: "Aug 17", series1: isZeroState ? 0 : 12400, series2: isZeroState ? 0 : 7800 },
        { date: "Aug 24", label: "Aug 24", series1: isZeroState ? 0 : 15200, series2: isZeroState ? 0 : 9200 },
        { date: "Aug 28", label: "Aug 28", series1: isZeroState ? 0 : 17500, series2: isZeroState ? 0 : 12400 },
        { date: "Sep 01", label: "Sep 1", series1: isZeroState ? 0 : 19800, series2: isZeroState ? 0 : 11300 },
        { date: "Sep 08", label: "Sep 8", series1: isZeroState ? 0 : 22400, series2: isZeroState ? 0 : 13800 },
        { date: "Sep 15", label: "Sep 15", series1: isZeroState ? 0 : 24600, series2: isZeroState ? 0 : 14200 },
      ];

  // Funnel Stages (Image 3 Bklit style)
  const funnelStages: FunnelStage[] = isSpv
    ? [
        { id: "1", name: "Acquisitions Reviewed", count: isZeroState ? 0 : 124, percentage: isZeroState ? 0 : 100, valueFormatted: "£3.2M" },
        { id: "2", name: "S24 Finance Pre-Approved", count: isZeroState ? 0 : 68, percentage: isZeroState ? 0 : 55, valueFormatted: "£1.8M" },
        { id: "3", name: "Due Diligence Passed", count: isZeroState ? 0 : 32, percentage: isZeroState ? 0 : 26, valueFormatted: "£850k" },
        { id: "4", name: "AST Tenant Enquiries", count: isZeroState ? 0 : 15, percentage: isZeroState ? 0 : 12, valueFormatted: "£42k/yr" },
        { id: "5", name: "Active Rent Yielding", count: isZeroState ? 0 : 6, percentage: isZeroState ? 0 : 5, valueFormatted: "£19.6k/yr" },
      ]
    : [
        { id: "1", name: "Outreach Visitors", count: isZeroState ? 0 : 12400, percentage: isZeroState ? 0 : 100, valueFormatted: "£2.4M Pipeline" },
        { id: "2", name: "Engaged Leads", count: isZeroState ? 0 : 6800, percentage: isZeroState ? 0 : 55, valueFormatted: "£1.2M" },
        { id: "3", name: "Qualified Practices", count: isZeroState ? 0 : 3200, percentage: isZeroState ? 0 : 26, valueFormatted: "£640k" },
        { id: "4", name: "Retainer Proposals", count: isZeroState ? 0 : 1500, percentage: isZeroState ? 0 : 12, valueFormatted: "£320k" },
        { id: "5", name: "Closed Retainers", count: isZeroState ? 0 : 620, percentage: isZeroState ? 0 : 5, valueFormatted: "£145k/mo" },
      ];

  // Radar Metrics & Series (Image 4 Bklit style)
  const radarMetrics: RadarMetric[] = isSpv
    ? [
        { name: "Rental Yield", max: 100 },
        { name: "S24 Shield", max: 100 },
        { name: "LTV Solvency", max: 100 },
        { name: "Occupancy", max: 100 },
        { name: "Liquidity", max: 100 },
      ]
    : [
        { name: "Engagement", max: 100 },
        { name: "Pages/Session", max: 100 },
        { name: "Session Duration", max: 100 },
        { name: "Conversion", max: 100 },
        { name: "Retention", max: 100 },
      ];

  const radarSeries: RadarSeries[] = isSpv
    ? [
        {
          id: "spv_current",
          name: "Portfolio Actuals",
          color: "#10b981",
          fillOpacity: 0.25,
          overallScore: isZeroState ? "0%" : "84%",
          values: isZeroState ? [0, 0, 0, 0, 0] : [85, 95, 78, 92, 80],
        },
        {
          id: "spv_benchmark",
          name: "UK SPV Benchmark",
          color: "#38bdf8",
          fillOpacity: 0.15,
          overallScore: isZeroState ? "0%" : "72%",
          values: isZeroState ? [0, 0, 0, 0, 0] : [70, 75, 65, 80, 70],
        },
      ]
    : [
        {
          id: "ser_search",
          name: "Google Search",
          color: "#38bdf8",
          fillOpacity: 0.2,
          overallScore: isZeroState ? "0%" : "70%",
          values: isZeroState ? [0, 0, 0, 0, 0] : [75, 85, 70, 65, 80],
        },
        {
          id: "ser_display",
          name: "Display Ads",
          color: "#f59e0b",
          fillOpacity: 0.2,
          overallScore: isZeroState ? "0%" : "58%",
          values: isZeroState ? [0, 0, 0, 0, 0] : [60, 50, 45, 55, 65],
        },
        {
          id: "ser_newsletter",
          name: "Newsletter",
          color: "#10b981",
          fillOpacity: 0.25,
          overallScore: isZeroState ? "0%" : "71%",
          values: isZeroState ? [0, 0, 0, 0, 0] : [80, 70, 75, 85, 60],
        },
        {
          id: "ser_social",
          name: "Social",
          color: "#ec4899",
          fillOpacity: 0.2,
          overallScore: isZeroState ? "0%" : "58%",
          values: isZeroState ? [0, 0, 0, 0, 0] : [65, 60, 55, 50, 70],
        },
      ];

  // Top Performers Items (Image 1 Rexora style)
  const topPerformers: PerformerItem[] = isSpv
    ? isZeroState
      ? []
      : properties.slice(0, 4).map((p) => ({
          id: p.id,
          name: p.addressLine1,
          category: `${p.city} • Tenant: ${p.tenantName}`,
          amountFormatted: `${formatGBP(p.monthlyRent)}/mo`,
          icon: <Building2 className="w-5 h-5 text-emerald-400" />,
          statusBadge: "AST Active",
        }))
    : isZeroState
    ? []
    : [
        {
          id: "c1",
          name: "Vanguard Systems UK",
          category: "Tier-1 Autonomous Ledger AI Retainer",
          amountFormatted: "£4,800/mo",
          icon: <Briefcase className="w-5 h-5 text-sky-400" />,
          statusBadge: "Active",
        },
        {
          id: "c2",
          name: "Apex Practice Management",
          category: "Double-Entry Orchestration Workflow",
          amountFormatted: "£3,600/mo",
          icon: <Users className="w-5 h-5 text-emerald-400" />,
          statusBadge: "Active",
        },
        {
          id: "c3",
          name: "Sterling Accountancy Partners",
          category: "MTD VAT & Automated Bank Feeds",
          amountFormatted: "£2,950/mo",
          icon: <Briefcase className="w-5 h-5 text-amber-400" />,
          statusBadge: "Active",
        },
        {
          id: "c4",
          name: "Cotswold Property Group",
          category: "Section 24 SPV Corporate Structuring",
          amountFormatted: "£2,400/mo",
          icon: <Compass className="w-5 h-5 text-purple-400" />,
          statusBadge: "Active",
        },
      ];

  const paymentChannels = isSpv
    ? [
        {
          name: "NatWest BACS",
          info: isZeroState ? "£0.00" : "£4,650 /mo",
          icon: <Landmark className="w-4 h-4 text-emerald-400" />,
        },
        {
          name: "Direct Debits",
          info: isZeroState ? "0 active" : "3 Tenants",
          icon: <Receipt className="w-4 h-4 text-sky-400" />,
        },
      ]
    : [
        {
          name: "Stripe B2B",
          info: isZeroState ? "0 Payments" : "206 Payments",
          icon: <CreditCard className="w-4 h-4 text-emerald-400" />,
        },
        {
          name: "BACS Clearing",
          info: isZeroState ? "0 Transferred" : "400 Payments",
          icon: <Landmark className="w-4 h-4 text-sky-400" />,
        },
      ];

  // Quick CSV / Data Export
  const handleExportSummary = () => {
    const summary = [
      ["Metric", "Value"],
      ["Entity", activeEntity.name],
      ["Company Number", activeEntity.companyNumber],
      ["Total Liquid Cash", formatGBP(totalCash)],
      ["Turnover", formatGBP(turnover)],
      ["Operating Profit", formatGBP(netProfit)],
      ["Director Loan Balance", formatGBP(currentDla)],
      ["CT600 Reserve", formatGBP(taxDue)],
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([summary], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `${activeEntity.id}_financial_summary_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* 1. TOP HEADER: Welcoming Greeting & Clean Navigation Tabs (Exact Image 1 Rexora Architecture) */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 pb-2 border-b border-white/[0.06]">
        {/* Left: Greeting & Subtitle */}
        <div>
          <div className="flex items-center gap-3 mb-1.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400 hover:text-white transition-colors group"
              title="Return to Public 3D Overview"
            >
              <ArrowLeft className="w-3 h-3 group-hover:-translate-x-0.5 transition-transform" />
              <span>Public Website</span>
            </Link>
            <span className="text-slate-600 font-mono text-[10px]">•</span>
            <span className="text-[11px] font-mono font-medium text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
              {isSpv ? "SPV Property Ledger" : "Trading Practice Agency"}
            </span>
            <span className="text-xs text-slate-400 font-mono hidden sm:inline">
              Co. Reg: {activeEntity.companyNumber}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>Welcome, {activeEntity.primaryDirector}</span>
            <span className="text-2xl">👋</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            An institutional overview of customer insights, sales performance, and revenue analytics.
          </p>
        </div>

        {/* Center/Right: Image 1 Style Navigation Tabs & Action Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Main Module Tabs (Rexora Image 1 Top Tabs) */}
          <div className="hidden md:flex items-center p-1 rounded-xl bg-white/[0.04] border border-white/[0.08] text-xs font-mono">
            <span className="px-3 py-1.5 rounded-lg bg-emerald-500 text-black font-bold shadow-sm">
              Dashboard
            </span>
            <Link
              href="/banking"
              className="px-3 py-1.5 text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
            >
              Banking
            </Link>
            <Link
              href="/sales"
              className="px-3 py-1.5 text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
            >
              Sales
            </Link>
            <Link
              href="/expenses"
              className="px-3 py-1.5 text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
            >
              Expenses
            </Link>
            <Link
              href="/tax"
              className="px-3 py-1.5 text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
            >
              Tax & VAT
            </Link>
            <Link
              href="/reporting"
              className="px-3 py-1.5 text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
            >
              Reports
            </Link>
            <Link
              href="/"
              className="flex items-center gap-1.5 px-3 py-1.5 text-sky-400 hover:text-white hover:bg-sky-500/10 rounded-lg transition-colors border-l border-white/10 ml-0.5"
              title="Return to Public Website"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Website</span>
            </Link>
          </div>

          {/* Export Report Button (Image 1 Style Top Right Button) */}
          <button
            onClick={handleExportSummary}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/10 text-white border border-white/[0.1] text-xs font-medium transition-all shadow-sm"
          >
            <FileDown className="w-3.5 h-3.5 text-slate-300" />
            <span>Export Report</span>
          </button>

          {/* Ledger State Toggle: Zero Slate vs Sample Demo Data */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/[0.04] border border-white/[0.08]">
            <button
              onClick={() => setIsZeroState(false)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                !isZeroState
                  ? "bg-white/15 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
              title="View full demo prototype metrics"
            >
              Demo View
            </button>
            <button
              onClick={() => setIsZeroState(true)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                isZeroState
                  ? "bg-emerald-500 text-black font-bold shadow-sm"
                  : "text-slate-400 hover:text-emerald-400"
              }`}
              title="Set all values to zero for immediate live data entry"
            >
              Blank Slate (0)
            </button>
          </div>
        </div>
      </div>

      {/* 2. HERO METRIC CARDS: 4 Essential Columns (Exact Image 1 Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Total Bank Liquidity */}
        <MetricCard
          title={isSpv ? "Liquid Capital Reserve" : "Total Cash Treasury"}
          value={formatGBP(totalCash)}
          trend={{
            value: isZeroState ? "0.0%" : "+12.4%",
            isPositive: !isZeroState,
            period: "vs Last Month",
          }}
          icon={Landmark}
          linkHref="/banking"
          linkLabel="View Accounts"
          subtitle="NatWest & Starling Balances"
          iconBgColor="bg-emerald-500/10"
          iconColor="text-emerald-400"
        />

        {/* Card 2: Operating Profit (P&L) */}
        <MetricCard
          title={isSpv ? "Net Rental Profit" : "Operating Profit (EBITDA)"}
          value={formatGBP(netProfit)}
          trend={{
            value: isZeroState ? "0.0%" : "+18.2%",
            isPositive: !isZeroState,
            period: "Net Margin",
          }}
          icon={TrendingUp}
          linkHref="/reporting"
          linkLabel="View P&L"
          subtitle={`Turnover: ${formatGBP(turnover)}`}
          iconBgColor="bg-sky-500/10"
          iconColor="text-sky-400"
        />

        {/* Card 3: Receivables / DLA */}
        <MetricCard
          title={isSpv ? "Director Loan (DLA)" : "Accounts Receivable"}
          value={isSpv ? formatGBP(currentDla) : formatGBP(isZeroState ? 0 : 32450)}
          trend={{
            value: isSpv ? "Credit Due" : isZeroState ? "0 Pending" : "4 Active Invoices",
            isPositive: true,
            period: isSpv ? "Tax-Free" : "20% UK VAT",
          }}
          icon={isSpv ? UserCheck : Receipt}
          linkHref={isSpv ? "/dla" : "/sales"}
          linkLabel={isSpv ? "DLA Ledger" : "Invoicing Hub"}
          subtitle={
            isSpv
              ? "Credit Owed to Director (S24 Protected)"
              : "Active Client Commercial Retainers"
          }
          iconBgColor="bg-amber-500/10"
          iconColor="text-amber-400"
        />

        {/* Card 4: CT600 Tax Reserve */}
        <MetricCard
          title={isSpv ? "S24 Protected CT600" : "CT600 Tax Reserve"}
          value={formatGBP(taxDue)}
          trend={{
            value: isZeroState ? "0.0%" : `${tax.effectiveTaxRate}% Rate`,
            isPositive: undefined,
            period: `Due: ${tax.dueDate}`,
          }}
          icon={Clock}
          linkHref="/tax"
          linkLabel="Tax & MTD"
          subtitle="HMRC Corporation Tax & Relief Reserve"
          iconBgColor="bg-rose-500/10"
          iconColor="text-rose-400"
        />
      </div>

      {/* 3. MIDDLE ROW: Main Financial Performance & Top Contributors (Image 1 2-Column Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (Span 8): Total Profit Overview & Chart Switcher */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                Financial Visualisation
              </span>
            </div>
            {/* View Mode Toggle: Bar Overview vs Bklit Composable Area Chart */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.08]">
              <button
                onClick={() => setActiveChartTab("bars")}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-mono transition-all ${
                  activeChartTab === "bars"
                    ? "bg-white/15 text-white font-medium shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Monthly Bars</span>
              </button>
              <button
                onClick={() => setActiveChartTab("area")}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-mono transition-all ${
                  activeChartTab === "area"
                    ? "bg-emerald-500 text-black font-bold shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Area Gradient</span>
              </button>
            </div>
          </div>

          {activeChartTab === "bars" ? (
            <BklitProfitBarChart
              title="Total Profit Overview"
              totalProfit={formatGBP(netProfit)}
              profitPercentage={isZeroState ? "0.0%" : "+8.4%"}
              channels={paymentChannels}
              monthlyData={monthlyData}
              currencyPrefix="£"
            />
          ) : (
            <BklitAreaChart
              title={isSpv ? "Rental Income vs Debt Service" : "Gross Revenue vs Operating Costs"}
              subtitle="Dual-series gradient area trajectory with hover inspection"
              data={areaChartData}
              series1Name={isSpv ? "Rental Inflow" : "Gross Revenue"}
              series2Name={isSpv ? "Mortgage & Costs" : "Operating Costs"}
              currencyPrefix="£"
            />
          )}
        </div>

        {/* Right Column (Span 4): Top Performers / Retainers (Image 1 Right Card) */}
        <div className="lg:col-span-4">
          <TopPerformersCard
            title={isSpv ? "Top Yielding Properties" : "Top Retainer Clients"}
            items={topPerformers}
            viewAllHref={isSpv ? "/properties" : "/sales"}
            viewAllLabel={isSpv ? "Manage All Properties" : "View All Retainers"}
          />
        </div>
      </div>

      {/* 4. VISUAL PIPELINE & GRAPHICS ROW (Bklit Funnel & Radar Charts from Image 3 & 4) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <div>
            <h2 className="text-base font-semibold text-white tracking-tight flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>Outreach Pipeline & Practice Operational Matrix</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              High-resolution graphic analytics illustrating the current state of outreach and operational efficiency.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Funnel Chart (Image 3) - Span 7 */}
          <div className="lg:col-span-7">
            <BklitFunnelChart
              title={isSpv ? "Property Tenancy & Acquisition Funnel" : "Commercial Outreach & Acquisition Funnel"}
              subtitle="Staged pipeline conversion with halo rings and velocity indicators"
              stages={funnelStages}
            />
          </div>

          {/* Right: Radar Chart (Image 4) - Span 5 */}
          <div className="lg:col-span-5">
            <BklitRadarChart
              title={isSpv ? "SPV Asset Health Matrix" : "Performance Radar"}
              subtitle="Multi-axis operational health and efficiency vectors"
              metrics={radarMetrics}
              series={radarSeries}
            />
          </div>
        </div>
      </div>

      {/* 5. INVOICES / ASSETS TABLE (Image 1 Customer Orders Pattern) */}
      <div
        className="relative p-6 rounded-2xl bg-[#0f141f] border border-white/[0.08]"
        style={{
          boxShadow:
            "0 4px 20px -2px rgba(0, 0, 0, 0.5), 0 2px 6px -1px rgba(0, 0, 0, 0.3), inset 0 1px 0 0 rgba(255, 255, 255, 0.08)",
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div>
            <h3 className="text-sm font-semibold text-white tracking-wide">
              {isSpv ? "Active Tenancy AST Contracts" : "Customer Orders & Sales Invoices"}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {isSpv
                ? "Residential Assured Shorthold Tenancies and rent collection ledger"
                : "Accounts receivable tracking and 20% standard UK VAT collection"}
            </p>
          </div>
          <Link
            href={isSpv ? "/properties" : "/sales"}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs transition-colors self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isSpv ? "New AST Record" : "New Invoice"}</span>
          </Link>
        </div>

        {/* Scroll-contained Responsive Table */}
        <div className="overflow-x-auto rounded-xl border border-white/[0.06] bg-[#0b0f19]">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/[0.03] border-b border-white/[0.06] text-slate-400 font-mono text-[10px] uppercase">
              {isSpv ? (
                <tr>
                  <th className="p-3.5">Property</th>
                  <th className="p-3.5">City / Postcode</th>
                  <th className="p-3.5">Tenant Name</th>
                  <th className="p-3.5 text-right">Monthly Rent</th>
                  <th className="p-3.5 text-right">Mortgage Interest</th>
                  <th className="p-3.5 text-right">Valuation</th>
                  <th className="p-3.5 text-center">Status</th>
                </tr>
              ) : (
                <tr>
                  <th className="p-3.5">Invoice #</th>
                  <th className="p-3.5">Client / Account</th>
                  <th className="p-3.5">Issue Date</th>
                  <th className="p-3.5">Due Date</th>
                  <th className="p-3.5 text-right">Net</th>
                  <th className="p-3.5 text-right">VAT (20%)</th>
                  <th className="p-3.5 text-right">Total</th>
                  <th className="p-3.5 text-center">Status</th>
                </tr>
              )}
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {isSpv ? (
                isZeroState || properties.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-500 font-mono text-xs">
                      Zero properties registered. Click "+ New AST Record" to add real property assets.
                    </td>
                  </tr>
                ) : (
                  properties.map((prop) => (
                    <tr key={prop.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="p-3.5 font-semibold text-white">{prop.addressLine1}</td>
                      <td className="p-3.5 text-slate-400 font-mono">
                        {prop.city}, {prop.postcode}
                      </td>
                      <td className="p-3.5 text-slate-300">{prop.tenantName}</td>
                      <td className="p-3.5 text-right font-mono font-bold text-emerald-400">
                        {formatGBP(prop.monthlyRent)}
                      </td>
                      <td className="p-3.5 text-right font-mono text-slate-300">
                        {formatGBP(prop.monthlyMortgageInterest)}
                      </td>
                      <td className="p-3.5 text-right font-mono text-white font-medium">
                        {formatGBP(prop.currentValuation)}
                      </td>
                      <td className="p-3.5 text-center">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                          ACTIVE
                        </span>
                      </td>
                    </tr>
                  ))
                )
              ) : isZeroState || invoices.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-500 font-mono text-xs">
                    Zero invoices registered. Click "+ New Invoice" to generate an institutional sales invoice.
                  </td>
                </tr>
              ) : (
                invoices
                  .filter((inv) => inv.entityId === activeEntity.id)
                  .map((inv) => (
                    <tr key={inv.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="p-3.5 font-mono font-bold text-emerald-400">
                        {inv.invoiceNumber}
                      </td>
                      <td className="p-3.5 font-medium text-white">{inv.customerName}</td>
                      <td className="p-3.5 text-slate-400 font-mono">{inv.issueDate}</td>
                      <td className="p-3.5 text-slate-400 font-mono">{inv.dueDate}</td>
                      <td className="p-3.5 text-right font-mono text-slate-300">
                        {formatGBP(inv.subtotal)}
                      </td>
                      <td className="p-3.5 text-right font-mono text-slate-300">
                        {formatGBP(inv.totalTax)}
                      </td>
                      <td className="p-3.5 text-right font-mono font-bold text-white">
                        {formatGBP(inv.totalAmount)}
                      </td>
                      <td className="p-3.5 text-center">
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                            inv.status === "paid"
                              ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25"
                              : "bg-amber-500/15 text-amber-300 border border-amber-500/25"
                          }`}
                        >
                          {inv.status.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 6. BANK RECONCILIATION ALERT BANNER (Only when unreconciled items exist) */}
      {pendingReconciliations > 0 && !isZeroState && (
        <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 flex items-center justify-center flex-shrink-0 text-amber-400">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-semibold text-white">
                {pendingReconciliations} Unreconciled Bank Feed Transactions Detected
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Match incoming payments against invoices or assign nominal codes to balance your institutional general ledger.
              </div>
            </div>
          </div>
          <Link
            href="/banking"
            className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-bold transition-colors shadow-sm self-start sm:self-auto"
          >
            Reconcile Now
          </Link>
        </div>
      )}
    </div>
  );
}
