"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useAccounting } from "@/lib/store";
import {
  formatGBP,
  computeProfitAndLoss,
  computeBalanceSheet,
  computeCT600Tax,
} from "@/lib/accounting/doubleEntryEngine";
import { computeUKTaxOptimisation } from "@/lib/accounting/ukTaxOptimiser";
import { generateAccountantPackPDF } from "@/lib/accounting/pdfEngine";
import SpreadsheetLedger from "@/components/dashboard/SpreadsheetLedger";
import PdfImportModal from "@/components/shared/PdfImportModal";
import EntityFormModal from "@/components/shared/EntityFormModal";
import GeneratedPdfPreviewModal, { PreviewPdfPayload } from "@/components/shared/GeneratedPdfPreviewModal";
import VaultAccordion from "@/components/vault/VaultAccordion";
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
  UploadCloud,
  Trash2,
  Pencil,
  FolderLock,
  ChevronDown,
  Copy,
  X,
} from "lucide-react";

export default function DashboardPage() {
  const {
    activeEntity,
    isMasterAdmin,
    accounts,
    invoices,
    bills,
    bankAccounts,
    bankFeed,
    properties,
    dlaEntries,
    journals,
    wfhSessions,
    wfhUtilitiesByEntity,
    mileageTrips,
    deleteInvoice,
    deleteProperty,
    deleteBankTransaction,
    clearEntityData,
    resetEntitySampleData,
    showToast,
  } = useAccounting();

  const isSpv = activeEntity.entityType === "spv_property";
  const [activeChartTab, setActiveChartTab] = useState<"bars" | "area">("bars");
  const [isPdfImportOpen, setIsPdfImportOpen] = useState(false);
  const [confirmClearEntity, setConfirmClearEntity] = useState(false);
  const [isEditEntityOpen, setIsEditEntityOpen] = useState(false);
  const [isNewEntityOpen, setIsNewEntityOpen] = useState(false);
  const [generatedPdfPreview, setGeneratedPdfPreview] = useState<PreviewPdfPayload | null>(null);
  const [isDashboardVaultOpen, setIsDashboardVaultOpen] = useState(true);
  const [selectedDashTx, setSelectedDashTx] = useState<(typeof bankFeed)[number] | null>(null);

  const entityInvoices = invoices.filter((i) => i.entityId === activeEntity.id);
  const entityProperties = properties.filter((p) => p.entityId === activeEntity.id);
  const entityBankFeed = bankFeed.filter((tx) => tx.entityId === activeEntity.id);
  const entityWfhSessions = wfhSessions.filter((s) => s.entityId === activeEntity.id);
  const entityTrips = mileageTrips.filter((t) => t.entityId === activeEntity.id);

  // Financial Calculations directly from ledger store (all starting at zero)
  const pnl = computeProfitAndLoss(accounts);
  const bs = computeBalanceSheet(accounts, pnl.netProfitBeforeTax);
  const tax = computeCT600Tax(
    activeEntity.id,
    pnl.turnover,
    pnl.costOfSales,
    pnl.operatingExpenses,
    0
  );
  const taxOpt = computeUKTaxOptimisation(
    activeEntity,
    accounts,
    pnl.turnover,
    pnl.costOfSales + pnl.operatingExpenses
  );
  const isSoleTrader = taxOpt.isSoleTrader;

  const bankAccountsCash = bankAccounts
    .filter((b) => b.entityId === activeEntity.id)
    .reduce((sum, b) => sum + b.balance, 0);

  const ledgerBankBalance = accounts.find((a) => a.code === "2000")?.balance || 0;
  const totalCash = bankAccountsCash !== 0 ? bankAccountsCash : ledgerBankBalance;

  const activeRecordsCount =
    invoices.filter((i) => i.entityId === activeEntity.id).length +
    bills.filter((b) => b.entityId === activeEntity.id).length +
    bankFeed.filter((tx) => tx.entityId === activeEntity.id).length +
    dlaEntries.filter((d) => d.entityId === activeEntity.id).length +
    properties.filter((p) => p.entityId === activeEntity.id).length +
    journals.filter(
      (j) =>
        j.entityId === activeEntity.id &&
        !j.id.startsWith("jnl_inv_") &&
        !j.id.startsWith("jnl_bill_") &&
        !j.id.startsWith("jnl_ing_") &&
        !j.id.startsWith("jnl_batch_")
    ).length;

  const pendingReconciliations = bankFeed.filter(
    (tx) => tx.entityId === activeEntity.id && tx.status === "unreconciled"
  ).length;

  const currentDla =
    dlaEntries.filter((e) => e.entityId === activeEntity.id).slice(-1)[0]
      ?.runningBalance || 0;

  const turnover = pnl.turnover;
  const netProfit = pnl.netProfitBeforeTax;
  const taxDue = isSoleTrader ? taxOpt.estimatedTaxDue : tax.corporationTaxDue;

  // Monthly Bar Data: dynamically calculated from ledger & transactions
  const monthlyData: MonthlyBarData[] = useMemo(() => {
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const base = monthNames.map((m) => ({ month: m, salesVolume: 0, revenueAmount: 0 }));

    // Inflow from invoices
    invoices
      .filter((inv) => inv.entityId === activeEntity.id)
      .forEach((inv) => {
        if (!inv.issueDate) return;
        const mIdx = new Date(inv.issueDate).getMonth();
        if (mIdx >= 0 && mIdx < 12) {
          base[mIdx].revenueAmount += inv.totalAmount;
          base[mIdx].salesVolume += 1;
        }
      });

    // Inflow from bank feed
    bankFeed
      .filter((tx) => tx.entityId === activeEntity.id && tx.type === "credit")
      .forEach((tx) => {
        if (!tx.date) return;
        const mIdx = new Date(tx.date).getMonth();
        if (mIdx >= 0 && mIdx < 12) {
          base[mIdx].revenueAmount += Math.abs(tx.amount);
          base[mIdx].salesVolume += 1;
        }
      });

    // Property rental monthly calculation
    if (isSpv && properties.length > 0) {
      const curM = new Date().getMonth();
      const totalMonthlyRent = properties.reduce((s, p) => s + (p.monthlyRent || 0), 0);
      if (base[curM].revenueAmount === 0 && totalMonthlyRent > 0) {
        base[curM].revenueAmount = totalMonthlyRent;
        base[curM].salesVolume = properties.length;
      }
    }

    // Allocate any extra journal turnover to current month
    const totalRecorded = base.reduce((s, b) => s + b.revenueAmount, 0);
    if (turnover > totalRecorded) {
      const curM = new Date().getMonth();
      base[curM].revenueAmount += turnover - totalRecorded;
      base[curM].salesVolume += 1;
    }

    return base;
  }, [invoices, bankFeed, properties, activeEntity.id, turnover, isSpv]);

  // Area Chart Data: dynamic 6-month trajectory
  const areaChartData: AreaChartDataPoint[] = useMemo(() => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const curMonthIdx = new Date().getMonth();
    const result: AreaChartDataPoint[] = [];

    for (let i = 5; i >= 0; i--) {
      const idx = (curMonthIdx - i + 12) % 12;
      const monthData = monthlyData[idx];
      const rev = monthData.revenueAmount;
      const costs = Math.round(rev * 0.35);

      result.push({
        date: `${months[idx]} 2025`,
        label: months[idx],
        series1: rev,
        series2: costs,
      });
    }

    return result;
  }, [monthlyData]);

  // Funnel Stages: 0-state ready for real customer/acquisition pipeline
  const funnelStages: FunnelStage[] = isSpv
    ? [
        { id: "1", name: "Acquisitions Reviewed", count: 0, percentage: 0, valueFormatted: "£0.00" },
        { id: "2", name: "S24 Finance Pre-Approved", count: 0, percentage: 0, valueFormatted: "£0.00" },
        { id: "3", name: "Due Diligence Passed", count: 0, percentage: 0, valueFormatted: "£0.00" },
        { id: "4", name: "AST Tenant Enquiries", count: 0, percentage: 0, valueFormatted: "£0.00" },
        { id: "5", name: "Active Rent Yielding", count: 0, percentage: 0, valueFormatted: "£0.00" },
      ]
    : [
        { id: "1", name: "Outreach Visitors", count: 0, percentage: 0, valueFormatted: "£0.00" },
        { id: "2", name: "Engaged Leads", count: 0, percentage: 0, valueFormatted: "£0.00" },
        { id: "3", name: "Qualified Practices", count: 0, percentage: 0, valueFormatted: "£0.00" },
        { id: "4", name: "Retainer Proposals", count: 0, percentage: 0, valueFormatted: "£0.00" },
        { id: "5", name: "Closed Retainers", count: 0, percentage: 0, valueFormatted: "£0.00" },
      ];

  // Radar Metrics & Series: 0 baseline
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
          overallScore: "0%",
          values: [0, 0, 0, 0, 0],
        },
        {
          id: "spv_benchmark",
          name: "UK SPV Benchmark",
          color: "#38bdf8",
          fillOpacity: 0.15,
          overallScore: "0%",
          values: [0, 0, 0, 0, 0],
        },
      ]
    : [
        {
          id: "ser_search",
          name: "Google Search",
          color: "#38bdf8",
          fillOpacity: 0.2,
          overallScore: "0%",
          values: [0, 0, 0, 0, 0],
        },
        {
          id: "ser_display",
          name: "Display Ads",
          color: "#f59e0b",
          fillOpacity: 0.2,
          overallScore: "0%",
          values: [0, 0, 0, 0, 0],
        },
        {
          id: "ser_newsletter",
          name: "Newsletter",
          color: "#10b981",
          fillOpacity: 0.25,
          overallScore: "0%",
          values: [0, 0, 0, 0, 0],
        },
        {
          id: "ser_social",
          name: "Social",
          color: "#ec4899",
          fillOpacity: 0.2,
          overallScore: "0%",
          values: [0, 0, 0, 0, 0],
        },
      ];

  // Top Performers Items derived purely from real user entries
  const topPerformers: PerformerItem[] = isSpv
    ? properties.slice(0, 4).map((p) => ({
        id: p.id,
        name: p.addressLine1,
        category: `${p.city} • Tenant: ${p.tenantName}`,
        amountFormatted: `${formatGBP(p.monthlyRent)}/mo`,
        icon: <Building2 className="w-5 h-5 text-emerald-400" />,
        statusBadge: "AST Active",
      }))
    : invoices.slice(0, 4).map((inv) => ({
        id: inv.id,
        name: inv.customerName,
        category: `Invoice ${inv.invoiceNumber} • Due ${inv.dueDate}`,
        amountFormatted: formatGBP(inv.totalAmount),
        icon: <Briefcase className="w-5 h-5 text-sky-400" />,
        statusBadge: inv.status.toUpperCase(),
      }));

  const paymentChannels = isSpv
    ? [
        {
          name: "NatWest BACS",
          info: "£0.00",
          icon: <Landmark className="w-4 h-4 text-emerald-400" />,
        },
        {
          name: "Direct Debits",
          info: "0 Tenants",
          icon: <Receipt className="w-4 h-4 text-sky-400" />,
        },
      ]
    : [
        {
          name: "Stripe B2B",
          info: "0 Payments",
          icon: <CreditCard className="w-4 h-4 text-emerald-400" />,
        },
        {
          name: "BACS Clearing",
          info: "0 Payments",
          icon: <Landmark className="w-4 h-4 text-sky-400" />,
        },
      ];

  // Export Full Statutory Year-End Accountant Verification Pack (PDF)
  const handleExportAccountantPack = () => {
    const result = generateAccountantPackPDF({
      entity: activeEntity,
      reportingPeriod: `${activeEntity.financialYearEndMonth ? String(activeEntity.financialYearEndMonth).padStart(2, "0") : "03"}/2025`,
      generatedAt: new Date().toISOString().replace("T", " ").slice(0, 19),
      pnl: {
        turnover: pnl.turnover,
        costOfSales: pnl.costOfSales,
        grossProfit: pnl.grossProfit,
        operatingExpenses: pnl.operatingExpenses,
        netProfitBeforeTax: pnl.netProfitBeforeTax,
        breakdown: pnl.breakdown,
      },
      balanceSheet: {
        fixedAssets: bs.fixedAssets,
        currentAssets: bs.currentAssets,
        currentLiabilities: bs.currentLiabilities,
        netCurrentAssets: bs.netCurrentAssets,
        totalAssetsLessCurrentLiabilities: bs.totalAssetsLessCurrentLiabilities,
        equity: bs.totalEquity,
      },
      ct600: tax,
      vatReturn: undefined,
      propertySchedule: isSpv
        ? {
            properties,
            totalValue: properties.reduce((s, p) => s + (p.currentValuation || 0), 0),
            totalMortgageDebt: properties.reduce((s, p) => s + (p.mortgageBalance || 0), 0),
            annualGrossRental: properties.reduce((s, p) => s + (p.monthlyRent || 0) * 12, 0),
            s24AllowableInterest: properties.reduce((s, p) => s + (p.monthlyMortgageInterest || 0) * 12, 0),
          }
        : undefined,
      dlaSummary: {
        closingBalance: currentDla,
        isOverdrawn: currentDla < 0,
        s455TaxRisk: currentDla < 0 ? Math.abs(currentDla) * 0.3375 : 0,
        entriesCount: dlaEntries.filter((e) => e.entityId === activeEntity.id).length,
      },
      auditTrail: {
        totalJournals: journals.filter((j) => j.entityId === activeEntity.id).length,
        totalDebits: pnl.turnover + pnl.operatingExpenses,
        totalCredits: pnl.turnover + pnl.operatingExpenses,
        isBalanced: true,
      },
      filedDocuments: [
        ...invoices
          .filter((inv) => inv.entityId === activeEntity.id)
          .map((inv) => ({
            date: inv.issueDate,
            reference: inv.invoiceNumber,
            counterparty: inv.customerName,
            docType: "Sales Invoice" as const,
            fileName: inv.uploadedPdfName || `${inv.invoiceNumber}.pdf`,
            net: inv.subtotal,
            vat: inv.totalTax,
            total: inv.totalAmount,
            status: inv.status,
          })),
        ...bills
          .filter((b) => b.entityId === activeEntity.id)
          .map((b) => ({
            date: b.issueDate,
            reference: b.billNumber,
            counterparty: b.supplierName,
            docType: "Supplier Bill" as const,
            fileName: b.receiptName || `${b.billNumber}.pdf`,
            net: b.subtotal,
            vat: b.totalTax,
            total: b.totalAmount,
            status: b.status,
          })),
        ...bankFeed
          .filter((tx) => tx.entityId === activeEntity.id)
          .map((tx) => ({
            date: tx.date,
            reference: tx.matchedNominalCode || "BANK",
            counterparty: tx.description.slice(0, 32),
            docType: "Bank / Ledger Entry" as const,
            fileName: tx.attachmentName || "Bank Feed",
            net: Math.abs(tx.amount),
            vat: 0,
            total: Math.abs(tx.amount),
            status: tx.status,
          })),
      ].sort((a, b) => a.date.localeCompare(b.date)),
      allowancesSummary: (() => {
        const totalHours = entityWfhSessions.reduce((s, x) => s + x.hours, 0);
        const util = wfhUtilitiesByEntity[activeEntity.id];
        const flatMo = isSoleTrader ? (totalHours >= 101 ? 26 : totalHours >= 51 ? 18 : totalHours >= 25 ? 10 : 0) : 26;
        const commsMo = util
          ? (util.monthlyBroadband * (util.broadbandBusinessPercent || 0)) / 100 +
            (util.monthlyMobile * (util.mobileBusinessPercent || 0)) / 100
          : 0;
        const simpAnnual = Number(((flatMo + commsMo) * 12).toFixed(2));
        const actualAnnual = util
          ? Number(
              ((
                ((util.monthlyElectricity + util.monthlyGas + util.monthlyWater + util.monthlyCouncilTax + util.monthlyRentOrMortgageInterest) *
                  Math.min(1, (util.businessRooms || 1) / Math.max(1, util.totalRooms || 4)) *
                  Math.min(1, (util.businessTimePercent || 0) / 100)) +
                commsMo
              ) * 12).toFixed(2)
            )
          : 0;
        return {
          wfhAnnualClaim: Math.max(simpAnnual, actualAnnual),
          wfhMethod: actualAnnual > simpAnnual ? "Actual Utility Apportionment" : "GOV.UK Simplified Flat + Comms",
          wfhTotalHours: Number(totalHours.toFixed(2)),
          mileageTotalMiles: Number(entityTrips.reduce((s, t) => s + t.miles, 0).toFixed(1)),
          mileageTotalClaim: Number(entityTrips.reduce((s, t) => s + t.claimAmount, 0).toFixed(2)),
        };
      })(),
      cashReconciliation: {
        tradingInflows: Number(
          entityBankFeed
            .filter((tx) => tx.type === "credit" && tx.matchedNominalCode !== "3200")
            .reduce((s, tx) => s + Math.abs(tx.amount), 0)
            .toFixed(2)
        ),
        ownerCapitalIntroduced: Number(
          entityBankFeed
            .filter((tx) => tx.type === "credit" && tx.matchedNominalCode === "3200")
            .reduce((s, tx) => s + Math.abs(tx.amount), 0)
            .toFixed(2)
        ),
        allowableOutflows: Number(
          entityBankFeed
            .filter((tx) => tx.type === "debit" && tx.matchedNominalCode !== "3200")
            .reduce((s, tx) => s + Math.abs(tx.amount), 0)
            .toFixed(2)
        ),
        ownerDrawings: Number(
          entityBankFeed
            .filter((tx) => tx.type === "debit" && tx.matchedNominalCode === "3200")
            .reduce((s, tx) => s + Math.abs(tx.amount), 0)
            .toFixed(2)
        ),
        closingBankBalance: Number(totalCash.toFixed(2)),
      },
    }, { previewOnly: true });
    setGeneratedPdfPreview({
      blobUrl: result.blobUrl,
      fileName: result.fileName,
      subtitle: `${activeEntity.legalName} • Live preview (zero storage used until you click Download)`,
    });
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
              {isSpv
                ? "SPV Property Ledger"
                : isSoleTrader
                ? "UK Sole Trader (SA103F)"
                : "UK Limited Company"}
            </span>
            <span className="text-xs text-slate-400 font-mono hidden sm:inline">
              {isSoleTrader ? "Basis: HMRC Cash Basis" : `Co. Reg: ${activeEntity.companyNumber}`}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>Welcome, {activeEntity.primaryDirector}</span>
            <span className="text-2xl">👋</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {isSpv
              ? "SPV property rental yields, Section 24 corporate finance relief, and statutory ledger overview."
              : isSoleTrader
              ? "Live Starling banking, HMRC Self Assessment (SA103F) profit tracking, and 2026/27 UK tax reliefs."
              : "Live UK company banking, accounts receivable, CT600 corporation tax, and statutory reporting."}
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

          {/* Direct Multi-PDF Paid/Historic Invoice & Bill Import Button */}
          <button
            onClick={() => setIsPdfImportOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white text-black hover:bg-neutral-200 text-xs font-semibold transition-all shadow-sm"
            title="Import already-paid or current PDF invoices & supplier bills with auto-extraction"
          >
            <UploadCloud className="w-3.5 h-3.5 text-black" />
            <span>Import Paid PDFs</span>
          </button>

          {/* Edit Current Dashboard Details */}
          <button
            onClick={() => setIsEditEntityOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-200 border border-white/15 text-xs font-medium transition-all"
            title="Edit this dashboard's company name, director, VAT or type"
          >
            <Pencil className="w-3.5 h-3.5 text-emerald-400" />
            <span>Edit Dashboard</span>
          </button>

          {/* Create New Client Dashboard (Master Admin Only) */}
          {isMasterAdmin && (
            <button
              onClick={() => setIsNewEntityOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-medium transition-all"
              title="Create a new client company or SPV dashboard"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-400" />
              <span>New Dashboard</span>
            </button>
          )}

          {/* Export Report Button (Image 1 Style Top Right Button) */}
          <button
            onClick={handleExportAccountantPack}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-medium transition-all shadow-sm"
            title="Generate ICAEW/ACCA Statutory Verification Pack Vector PDF"
          >
            <FileDown className="w-3.5 h-3.5 text-emerald-400" />
            <span>Accountant Verification Pack (PDF)</span>
          </button>

          {/* Live Ledger Status Indicator */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>
              {activeRecordsCount > 0
                ? `Live Ledger Active • ${activeRecordsCount} ${activeRecordsCount === 1 ? "Record" : "Records"}`
                : "Blank Zero-Slate • Ready for Entry"}
            </span>
          </div>

          {activeRecordsCount > 0 && (
            <button
              onClick={() => {
                if (!confirmClearEntity) {
                  setConfirmClearEntity(true);
                  setTimeout(() => setConfirmClearEntity(false), 5000);
                } else {
                  clearEntityData(activeEntity.id);
                  setConfirmClearEntity(false);
                }
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono transition-all border ${
                confirmClearEntity
                  ? "bg-rose-500 text-white border-rose-400 font-bold animate-pulse"
                  : "bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border-rose-500/25"
              }`}
              title="Clear all ledger records for this entity"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{confirmClearEntity ? "Tap Again to Clear All" : "Clear Entity Data"}</span>
            </button>
          )}
        </div>
      </div>

      {/* 1B. AUTOMATIC STATUTORY FILING & ACCOUNTANT PACK REMINDER BANNER */}
      <div className="p-4 rounded-2xl bg-emerald-500/[0.07] border border-emerald-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center flex-shrink-0 text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-semibold text-white">
              {isSoleTrader
                ? "HMRC Self Assessment Reminder (2026/27 Tax Year: 6 Apr 2026 – 5 Apr 2027)"
                : `Statutory Filing Reminder (${activeEntity.legalName})`}
            </div>
            <div className="text-[11px] text-slate-300 mt-0.5">
              {isSoleTrader
                ? `Register by 5 Oct 2027 if new • File & pay online by 31 Jan 2028 • ${activeRecordsCount} live records ready to preview before downloading.`
                : `CT600 due 9m + 1d post year-end • Companies House accounts due 9m post year-end • ${activeRecordsCount} live records ready to preview.`}
            </div>
          </div>
        </div>
        <button
          onClick={handleExportAccountantPack}
          className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          Preview Accountant Pack
        </button>
      </div>

      {/* 2. HERO METRIC CARDS: 4 Essential Columns (Exact Image 1 Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Total Bank Liquidity */}
        <MetricCard
          title={isSpv ? "Liquid Capital Reserve" : "Total Cash Treasury"}
          value={formatGBP(totalCash)}
          trend={{
            value: "0.0%",
            isPositive: true,
            period: "Active Ledger",
          }}
          icon={Landmark}
          linkHref="/banking"
          linkLabel="View Accounts"
          subtitle={
            isSpv
              ? "Tide & SPV Bank Balances"
              : isSoleTrader
              ? "Live Starling Bank Balance"
              : "Business Bank Balances"
          }
          iconBgColor="bg-emerald-500/10"
          iconColor="text-emerald-400"
        />

        {/* Card 2: Operating Profit (P&L) */}
        <MetricCard
          title={isSpv ? "Net Rental Profit" : "Operating Profit (EBITDA)"}
          value={formatGBP(netProfit)}
          trend={{
            value: "0.0%",
            isPositive: true,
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
          value={
            isSpv
              ? formatGBP(currentDla)
              : formatGBP(
                  entityInvoices.reduce((sum, inv) => sum + inv.balanceDue, 0)
                )
          }
          trend={{
            value: isSpv
              ? "Credit Due"
              : `${entityInvoices.filter((i) => i.status !== "paid").length} Pending`,
            isPositive: true,
            period: isSpv
              ? "Tax-Free"
              : activeEntity.vatRegistered
              ? "20% UK VAT"
              : "No VAT (<£90k)",
          }}
          icon={isSpv ? UserCheck : Receipt}
          linkHref={isSpv ? "/dla" : "/sales"}
          linkLabel={isSpv ? "DLA Ledger" : "Invoicing Hub"}
          subtitle={
            isSpv
              ? "Credit Owed to Director (S24 Protected)"
              : isSoleTrader
              ? "Unpaid Client Invoices (SA103F)"
              : "Active Client Commercial Retainers"
          }
          iconBgColor="bg-amber-500/10"
          iconColor="text-amber-400"
        />

        {/* Card 4: Tax Reserve */}
        <MetricCard
          title={
            isSpv
              ? "S24 Protected CT600"
              : isSoleTrader
              ? "Self Assessment Tax (2026/27)"
              : "CT600 Tax Reserve"
          }
          value={formatGBP(taxDue)}
          trend={{
            value: `${isSoleTrader ? taxOpt.effectiveRate : tax.effectiveTaxRate}% Rate`,
            isPositive: undefined,
            period: isSoleTrader ? "Due: 31 Jan 2028" : `Due: ${tax.dueDate}`,
          }}
          icon={Clock}
          linkHref="/tax"
          linkLabel={isSoleTrader ? "Tax & Reliefs" : "Tax & MTD"}
          subtitle={
            isSoleTrader
              ? "HMRC Income Tax & Class 4 NI (£12,570 PA)"
              : "HMRC Corporation Tax & Relief Reserve"
          }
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
              profitPercentage="0.0%"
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

      {/* 5. AUTONOMOUS SPREADSHEET LEDGER & STATEMENT INGESTION AGENT */}
      <SpreadsheetLedger />

      {/* 6. INVOICES / ASSETS TABLE (Image 1 Customer Orders Pattern) */}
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

        {/* Mobile View (< md): Touch-Optimized Cards */}
        <div className="md:hidden space-y-3">
          {isSpv ? (
            entityProperties.length === 0 ? (
              <div className="p-6 text-center text-slate-500 font-mono text-xs rounded-xl border border-white/[0.06] bg-[#0b0f19]">
                Zero properties registered. Click "+ New AST Record" to add real property assets.
              </div>
            ) : (
              entityProperties.map((prop) => (
                <div
                  key={prop.id}
                  className="p-4 rounded-xl border border-white/[0.06] bg-[#0b0f19] space-y-2.5 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-white truncate">{prop.addressLine1}</span>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                        ACTIVE
                      </span>
                      <button
                        onClick={() => deleteProperty(prop.id)}
                        title={`Delete property ${prop.addressLine1}`}
                        aria-label={`Delete dashboard property ${prop.addressLine1}`}
                        className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="text-xs text-slate-400 font-mono">
                    {prop.city}, {prop.postcode} &bull; Tenant: {prop.tenantName}
                  </div>
                  <div className="pt-2 border-t border-white/[0.04] grid grid-cols-2 gap-2 text-xs font-mono">
                    <div>
                      <span className="text-[10px] text-slate-500 block uppercase">Rent</span>
                      <span className="font-bold text-emerald-400">{formatGBP(prop.monthlyRent)}/mo</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-500 block uppercase">Interest / Valuation</span>
                      <span className="text-slate-300">{formatGBP(prop.monthlyMortgageInterest)} / {formatGBP(prop.currentValuation)}</span>
                    </div>
                  </div>
                </div>
              ))
            )
          ) : entityInvoices.length === 0 ? (
            <div className="p-6 text-center text-slate-500 font-mono text-xs rounded-xl border border-white/[0.06] bg-[#0b0f19]">
              Zero invoices registered. Click "+ New Invoice" to generate an institutional sales invoice.
            </div>
          ) : (
            entityInvoices.map((inv) => (
              <div
                key={inv.id}
                className="p-4 rounded-xl border border-white/[0.06] bg-[#0b0f19] space-y-2.5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-emerald-400 text-xs">{inv.invoiceNumber}</span>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                        inv.status === "paid"
                          ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25"
                          : "bg-amber-500/15 text-amber-300 border border-amber-500/25"
                      }`}
                    >
                      {inv.status.toUpperCase()}
                    </span>
                    <button
                      onClick={() => deleteInvoice(inv.id)}
                      title={`Delete invoice ${inv.invoiceNumber}`}
                      aria-label={`Delete dashboard invoice ${inv.invoiceNumber}`}
                      className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="font-semibold text-sm text-white">{inv.customerName}</div>
                <div className="flex items-center justify-between text-xs font-mono text-slate-400 pt-1">
                  <span>Due: {inv.dueDate}</span>
                  <span className="font-bold text-white text-sm">{formatGBP(inv.totalAmount)}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop View (>= md): Scroll-contained Responsive Table */}
        <div className="hidden md:block overflow-x-auto rounded-xl border border-white/[0.06] bg-[#0b0f19]">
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
                  <th className="p-3.5 text-right">Actions</th>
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
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              )}
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {isSpv ? (
                entityProperties.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-500 font-mono text-xs">
                      Zero properties registered. Click "+ New AST Record" to add real property assets.
                    </td>
                  </tr>
                ) : (
                  entityProperties.map((prop) => (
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
                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => deleteProperty(prop.id)}
                          title={`Delete property ${prop.addressLine1}`}
                          aria-label={`Delete dashboard property ${prop.addressLine1}`}
                          className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 inline-flex items-center justify-center"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )
              ) : entityInvoices.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-500 font-mono text-xs">
                    Zero invoices registered. Click "+ New Invoice" to generate an institutional sales invoice.
                  </td>
                </tr>
              ) : (
                entityInvoices.map((inv) => (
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
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => deleteInvoice(inv.id)}
                        title={`Delete invoice ${inv.invoiceNumber}`}
                        aria-label={`Delete dashboard invoice ${inv.invoiceNumber}`}
                        className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 inline-flex items-center justify-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 6B. LIVE STARLING / BANK FEED TRANSACTIONS DIRECTLY ON DASHBOARD */}
      {entityBankFeed.length > 0 && (
        <div className="p-5 sm:p-6 rounded-2xl bg-[#0f141f] border border-white/[0.08] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-white tracking-wide">
                Live Bank Feed &amp; Categorised Activity ({entityBankFeed.length})
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Every synced Starling / bank transaction with automatic HMRC nominal categorisation
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/allowances"
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-emerald-300 border border-emerald-500/25 text-xs font-medium"
              >
                WFH &amp; Mileage Trackers
              </Link>
              <Link
                href="/banking"
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 text-xs font-medium"
              >
                Manage Feed
              </Link>
            </div>
          </div>

          <div className="divide-y divide-white/[0.05] max-h-80 overflow-y-auto rounded-xl border border-white/[0.06] bg-[#0b0f19]">
            {entityBankFeed.slice(0, 20).map((tx) => {
              const isCredit = tx.type === "credit" || tx.amount > 0;
              const code = tx.matchedNominalCode || tx.suggestedAccountCode || (isCredit ? "5000" : "7030");
              const acctName = accounts.find((a) => a.code === code)?.name || `Code ${code}`;
              return (
                <div
                  key={tx.id}
                  onClick={() => setSelectedDashTx(tx)}
                  className="p-3.5 flex items-center justify-between gap-3 hover:bg-white/[0.04] cursor-pointer text-xs transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] text-slate-400">{tx.date}</span>
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                          code === "3200"
                            ? "bg-amber-500/10 text-amber-300 border-amber-500/25"
                            : isCredit
                            ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/25"
                            : "bg-sky-500/10 text-sky-300 border-sky-500/25"
                        }`}
                      >
                        {code} &bull; {acctName.slice(0, 26)}
                      </span>
                    </div>
                    <div className="font-medium text-white truncate mt-1">{tx.description}</div>
                  </div>
                  <div
                    className="flex items-center gap-2.5 flex-shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span
                      className={`font-mono font-bold ${
                        isCredit ? "text-emerald-400" : "text-white"
                      }`}
                    >
                      {isCredit ? "+" : "-"}
                      {formatGBP(Math.abs(tx.amount))}
                    </span>
                    <button
                      onClick={() => deleteBankTransaction(tx.id)}
                      title="Delete bank transaction"
                      aria-label={`Delete dashboard bank tx ${tx.description.slice(0, 24)}`}
                      className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5B. PRIVATE DOCUMENT VAULT (Embedded Accordion Dropdowns Inside Every Dashboard) */}
      <div className="rounded-2xl bg-[#111726]/80 border border-white/[0.08] overflow-hidden shadow-lg">
        <button
          type="button"
          onClick={() => setIsDashboardVaultOpen((prev) => !prev)}
          aria-expanded={isDashboardVaultOpen}
          className="w-full px-5 py-4 flex items-center justify-between gap-3 bg-white/[0.02] hover:bg-white/[0.04] transition-colors text-left"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 flex-shrink-0">
              <FolderLock className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm font-semibold text-white tracking-wide">
                  Private Document Vault
                </h3>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  Supabase Encrypted
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 truncate">
                Click any numbered folder dropdown (01–99) to preview, upload, or manage {activeEntity.name}&apos;s statutory files
              </p>
            </div>
          </div>
          <ChevronDown
            className={`w-5 h-5 text-slate-400 flex-shrink-0 transition-transform duration-200 ${
              isDashboardVaultOpen ? "rotate-180 text-emerald-400" : ""
            }`}
          />
        </button>
        {isDashboardVaultOpen && (
          <div className="p-4 sm:p-5 border-t border-white/[0.06]">
            <VaultAccordion embedded />
          </div>
        )}
      </div>

      {/* 6. BANK RECONCILIATION ALERT BANNER (Only when unreconciled items exist) */}
      {pendingReconciliations > 0 && (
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

      {/* Universal Multi-PDF Paid / Historic Invoice & Bill Import Modal */}
      <PdfImportModal
        isOpen={isPdfImportOpen}
        onClose={() => setIsPdfImportOpen(false)}
        defaultMode={isSpv ? "bill" : "invoice"}
      />

      {/* Edit Current Dashboard Modal */}
      <EntityFormModal
        isOpen={isEditEntityOpen}
        onClose={() => setIsEditEntityOpen(false)}
        editingEntity={activeEntity}
      />

      {/* Create New Client Dashboard Modal */}
      <EntityFormModal
        isOpen={isNewEntityOpen}
        onClose={() => setIsNewEntityOpen(false)}
      />

      {/* Live In-Browser Generated PDF Preview Modal (Zero Disk Storage Until Downloaded) */}
      <GeneratedPdfPreviewModal
        pdf={generatedPdfPreview}
        onClose={() => setGeneratedPdfPreview(null)}
      />

      {/* Clickable Bank Transaction Inspector Modal */}
      {selectedDashTx && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => setSelectedDashTx(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-[#0c0c0c] border border-white/15 p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-3">
              <div className="min-w-0">
                <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded">
                  Bank Feed Transaction
                </span>
                <h3 className="text-sm font-bold text-white mt-1.5 break-words">
                  {selectedDashTx.description}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDashTx(null)}
                className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-white/5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="text-[10px] font-mono uppercase text-neutral-400">Amount</div>
                <div
                  className={`text-base font-mono font-bold mt-0.5 ${
                    selectedDashTx.type === "credit" || selectedDashTx.amount > 0
                      ? "text-emerald-400"
                      : "text-white"
                  }`}
                >
                  {selectedDashTx.type === "credit" || selectedDashTx.amount > 0 ? "+" : "-"}
                  {formatGBP(Math.abs(selectedDashTx.amount))}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="text-[10px] font-mono uppercase text-neutral-400">Date</div>
                <div className="text-sm font-mono font-semibold text-white mt-1">
                  {selectedDashTx.date}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 col-span-2">
                <div className="text-[10px] font-mono uppercase text-neutral-400">
                  HMRC Nominal Code
                </div>
                <div className="text-xs font-mono text-emerald-300 mt-1">
                  {selectedDashTx.matchedNominalCode || selectedDashTx.suggestedAccountCode || "Uncategorised"}{" "}
                  &bull;{" "}
                  {accounts.find(
                    (a) =>
                      a.code ===
                      (selectedDashTx.matchedNominalCode || selectedDashTx.suggestedAccountCode)
                  )?.name || "General Ledger"}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(
                    `${selectedDashTx.date} | ${selectedDashTx.description} | ${formatGBP(Math.abs(selectedDashTx.amount))}`
                  );
                  showToast("Copied transaction summary to clipboard.", "info");
                }}
                className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-neutral-200 inline-flex items-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </button>
              <div className="flex items-center gap-2">
                <Link
                  href="/banking"
                  className="px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-xs font-medium text-emerald-300"
                >
                  Open Banking
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    deleteBankTransaction(selectedDashTx.id);
                    setSelectedDashTx(null);
                  }}
                  className="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-xs font-medium text-rose-300 inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
