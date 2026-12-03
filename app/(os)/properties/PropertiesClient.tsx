"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAccounting } from "@/lib/store";
import { formatGBP } from "@/lib/accounting/doubleEntryEngine";
import { PropertyAsset, PropertyRecurringExpense } from "@/lib/types/accounting";
import {
  Building,
  Plus,
  X,
  Trash2,
  Pencil,
  Copy,
  FolderLock,
  Landmark,
  Users,
  Receipt,
  Check,
} from "lucide-react";

type EditorTab = "title" | "mortgage" | "tenancy" | "expenses";

function monthlyiseExpense(amount: number, frequency: "monthly" | "quarterly" | "annual"): number {
  const val = Number(amount) || 0;
  if (frequency === "annual") return val / 12;
  if (frequency === "quarterly") return val / 3;
  return val;
}

function computePropertyMetrics(prop: PropertyAsset) {
  const monthlyRent = Number(prop.monthlyRent) || 0;
  const annualRent = monthlyRent * 12;
  const valuation = Number(prop.currentValuation || prop.purchasePrice) || 0;
  const mortgageBal = Number(prop.mortgageBalance) || 0;
  const netEquity = valuation - mortgageBal;
  const ltv = valuation > 0 ? (mortgageBal / valuation) * 100 : 0;

  const feePct = Number(prop.lettingAgentFeePercent) || 0;
  const effectiveFeePct = prop.lettingAgentVatApplicable ? feePct * 1.2 : feePct;
  const monthlyLettingFee = (monthlyRent * effectiveFeePct) / 100;

  const monthlyGroundRent = (Number(prop.groundRentAnnual) || 0) / 12;
  const monthlyServiceCharge = (Number(prop.serviceChargeAnnual) || 0) / 12;
  const monthlyInsurance = (Number(prop.insuranceAnnual) || 0) / 12;
  const monthlyMaintenance = Number(prop.maintenanceReserveMonthly) || 0;
  const monthlyCustom = (prop.customExpenses || []).reduce(
    (sum, item) => sum + monthlyiseExpense(item.amount, item.frequency),
    0
  );

  const monthlyOperatingExpenses =
    monthlyLettingFee +
    monthlyGroundRent +
    monthlyServiceCharge +
    monthlyInsurance +
    monthlyMaintenance +
    monthlyCustom;

  const monthlyMortgageOutflow =
    Number(prop.monthlyMortgagePayment) || Number(prop.monthlyMortgageInterest) || 0;

  const monthlyNetCashflow = monthlyRent - monthlyOperatingExpenses - monthlyMortgageOutflow;
  const annualNetOperatingIncome = (monthlyRent - monthlyOperatingExpenses) * 12;

  const grossYield = valuation > 0 ? (annualRent / valuation) * 100 : 0;
  const netYield = valuation > 0 ? (annualNetOperatingIncome / valuation) * 100 : 0;

  return {
    annualRent,
    netEquity,
    ltv,
    effectiveFeePct,
    monthlyLettingFee,
    monthlyOperatingExpenses,
    monthlyMortgageOutflow,
    monthlyNetCashflow,
    grossYield,
    netYield,
  };
}

function buildEmptyDraft(entityId: string): Omit<PropertyAsset, "id"> {
  const today = new Date().toISOString().split("T")[0];
  const nextYear = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
  return {
    entityId,
    addressLine1: "",
    city: "",
    postcode: "",
    purchaseDate: today,
    purchasePrice: 0,
    currentValuation: 0,
    monthlyRent: 0,
    mortgageLender: "",
    mortgageAccountRef: "",
    mortgageType: "interest_only",
    mortgageInterestRate: 0,
    mortgageBalance: 0,
    monthlyMortgagePayment: 0,
    monthlyMortgageInterest: 0,
    tenantName: "",
    tenancyStart: today,
    tenancyEnd: nextYear,
    depositSchemeRef: "",
    rentStatus: "current",
    capitalAdditionsTotal: 0,
    tenure: "Freehold",
    leaseYearsRemaining: undefined,
    titleNumber: "",
    lettingAgentName: "",
    lettingAgentFeePercent: 0,
    lettingAgentVatApplicable: true,
    groundRentAnnual: 0,
    serviceChargeAnnual: 0,
    insuranceAnnual: 0,
    maintenanceReserveMonthly: 0,
    customExpenses: [],
    notes: "",
  };
}

export default function PropertiesPage() {
  const { activeEntity, properties, createProperty, updateProperty, deleteProperty, showToast } =
    useAccounting();

  const [editorMode, setEditorMode] = useState<"create" | "edit" | null>(null);
  const [editingPropertyId, setEditingPropertyId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<EditorTab>("title");
  const [draft, setDraft] = useState<Omit<PropertyAsset, "id">>(() =>
    buildEmptyDraft(activeEntity.id)
  );

  // Quick custom expense input row
  const [newExpLabel, setNewExpLabel] = useState("");
  const [newExpAmount, setNewExpAmount] = useState("");
  const [newExpFreq, setNewExpFreq] = useState<"monthly" | "quarterly" | "annual">("annual");

  useEffect(() => {
    if (editorMode) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [editorMode]);

  const entityProperties = properties.filter((p) => p.entityId === activeEntity.id);

  // Portfolio-wide aggregated KPIs (all dynamically computed from live property records)
  const totalValuation = entityProperties.reduce((s, p) => s + (p.currentValuation || 0), 0);
  const totalMortgages = entityProperties.reduce((s, p) => s + (p.mortgageBalance || 0), 0);
  const netEquity = totalValuation - totalMortgages;
  const averageLtv = totalValuation > 0 ? (totalMortgages / totalValuation) * 100 : 0;
  const totalMonthlyRent = entityProperties.reduce((s, p) => s + (p.monthlyRent || 0), 0);
  const totalAllowableInterest = entityProperties.reduce(
    (s, p) => s + (p.monthlyMortgageInterest || 0),
    0
  );
  const portfolioGrossYield = totalValuation > 0 ? ((totalMonthlyRent * 12) / totalValuation) * 100 : 0;
  const portfolioMonthlyNetCashflow = entityProperties.reduce(
    (s, p) => s + computePropertyMetrics(p).monthlyNetCashflow,
    0
  );
  const portfolioAnnualNoi = entityProperties.reduce((s, p) => {
    const m = computePropertyMetrics(p);
    return s + (p.monthlyRent - m.monthlyOperatingExpenses) * 12;
  }, 0);
  const portfolioNetYield = totalValuation > 0 ? (portfolioAnnualNoi / totalValuation) * 100 : 0;

  const openCreateModal = () => {
    setDraft(buildEmptyDraft(activeEntity.id));
    setEditingPropertyId(null);
    setActiveTab("title");
    setEditorMode("create");
  };

  const openEditModal = (prop: PropertyAsset, initialTab: EditorTab = "title") => {
    const { id, ...rest } = prop;
    setEditingPropertyId(id);
    setDraft({
      ...buildEmptyDraft(prop.entityId),
      ...rest,
      customExpenses: [...(prop.customExpenses || [])],
    });
    setActiveTab(initialTab);
    setEditorMode("edit");
  };

  const handleAddCustomExpense = () => {
    const label = newExpLabel.trim();
    const amount = Number(newExpAmount);
    if (!label || isNaN(amount) || amount <= 0) {
      showToast("Enter a valid expense label and amount.", "error");
      return;
    }
    const nextItem: PropertyRecurringExpense = {
      id: `pexp_${Date.now()}`,
      label,
      amount,
      frequency: newExpFreq,
    };
    setDraft((prev) => ({
      ...prev,
      customExpenses: [...(prev.customExpenses || []), nextItem],
    }));
    setNewExpLabel("");
    setNewExpAmount("");
    showToast(`Added "${label}" to property expenses.`, "info");
  };

  const handleRemoveCustomExpense = (expId: string) => {
    setDraft((prev) => ({
      ...prev,
      customExpenses: (prev.customExpenses || []).filter((e) => e.id !== expId),
    }));
  };

  const handleSaveProperty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.addressLine1.trim() || !draft.postcode.trim()) {
      showToast("Property address and postcode are required.", "error");
      setActiveTab("title");
      return;
    }

    const cleaned: Omit<PropertyAsset, "id"> = {
      ...draft,
      entityId: activeEntity.id,
      addressLine1: draft.addressLine1.trim(),
      city: draft.city.trim() || "United Kingdom",
      postcode: draft.postcode.trim().toUpperCase(),
      purchasePrice: Number(draft.purchasePrice) || 0,
      currentValuation: Number(draft.currentValuation || draft.purchasePrice) || 0,
      monthlyRent: Number(draft.monthlyRent) || 0,
      mortgageBalance: Number(draft.mortgageBalance) || 0,
      monthlyMortgagePayment: Number(draft.monthlyMortgagePayment) || 0,
      monthlyMortgageInterest: Number(draft.monthlyMortgageInterest) || 0,
      mortgageInterestRate: Number(draft.mortgageInterestRate) || 0,
      capitalAdditionsTotal: Number(draft.capitalAdditionsTotal) || 0,
      lettingAgentFeePercent: Number(draft.lettingAgentFeePercent) || 0,
      groundRentAnnual: Number(draft.groundRentAnnual) || 0,
      serviceChargeAnnual: Number(draft.serviceChargeAnnual) || 0,
      insuranceAnnual: Number(draft.insuranceAnnual) || 0,
      maintenanceReserveMonthly: Number(draft.maintenanceReserveMonthly) || 0,
      leaseYearsRemaining:
        draft.tenure === "Leasehold" ? Number(draft.leaseYearsRemaining) || undefined : undefined,
    };

    if (editorMode === "edit" && editingPropertyId) {
      updateProperty(editingPropertyId, cleaned);
    } else {
      createProperty(cleaned);
    }

    setEditorMode(null);
    setEditingPropertyId(null);
  };

  const draftLiveMetrics = computePropertyMetrics({ id: "preview", ...draft });

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-5 sm:p-6 rounded-2xl bg-[#0c0c0c] border border-white/10 hud-panel">
        <span className="hud-bracket hud-bracket-tl" />
        <span className="hud-bracket hud-bracket-tr" />
        <span className="hud-bracket hud-bracket-bl" />
        <span className="hud-bracket hud-bracket-br" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              SPV Property Capital Portfolio
            </span>
            <span className="text-xs text-neutral-400 font-mono">
              Co. Reg: {activeEntity.companyNumber}
              {activeEntity.utrNumber ? ` • UTR: ${activeEntity.utrNumber}` : ""}
            </span>
          </div>
          <h1 className="text-xl sm:text-3xl font-cinzel font-bold tracking-tight text-white mt-2">
            Property Portfolio Hub
          </h1>
          <p className="text-xs text-neutral-400 mt-1 font-sans">
            Click any property card to edit tenure, rental yield, mortgage, letting fees, ground rent, service charge &amp; custom expenses.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center justify-center space-x-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs transition-colors shadow-sm self-start md:self-auto flex-shrink-0 min-h-[42px]"
        >
          <Plus className="w-4 h-4" />
          <span>Add Property Asset</span>
        </button>
      </div>

      {/* Symmetrical 6-Card Portfolio KPI Grid (1 col mobile -> 2x3 tablet -> 3x2 desktop) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-[#0c0c0c] border border-white/10">
          <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider">
            Portfolio Valuation
          </span>
          <div className="text-xl sm:text-2xl font-bold font-mono text-white mt-1">
            {formatGBP(totalValuation)}
          </div>
          <span className="text-[11px] text-neutral-400 mt-1 block">
            {entityProperties.length} Registered {entityProperties.length === 1 ? "Title" : "Titles"}
          </span>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#0c0c0c] border border-white/10">
          <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider">
            Mortgage Debt &amp; LTV
          </span>
          <div className="text-xl sm:text-2xl font-bold font-mono text-amber-400 mt-1">
            {formatGBP(totalMortgages)}
          </div>
          <span className="text-[11px] text-neutral-400 mt-1 block font-mono">
            Portfolio LTV: {averageLtv.toFixed(1)}%
          </span>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#0c0c0c] border border-white/10">
          <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider">
            Net SPV Equity
          </span>
          <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-400 mt-1">
            {formatGBP(netEquity)}
          </div>
          <span className="text-[11px] text-emerald-400/80 mt-1 block font-mono">
            {totalValuation > 0 ? ((netEquity / totalValuation) * 100).toFixed(1) : "0.0"}% Equity Ratio
          </span>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#0c0c0c] border border-white/10">
          <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider">
            Monthly Rent &amp; Gross Yield
          </span>
          <div className="text-xl sm:text-2xl font-bold font-mono text-white mt-1">
            {formatGBP(totalMonthlyRent)}
            <span className="text-xs font-normal text-neutral-400">/mo</span>
          </div>
          <span className="text-[11px] text-emerald-300 mt-1 block font-mono">
            {formatGBP(totalMonthlyRent * 12)}/yr &bull; {portfolioGrossYield.toFixed(2)}% Gross Yield
          </span>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#0c0c0c] border border-white/10">
          <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider">
            Net Cashflow &amp; Net Yield
          </span>
          <div
            className={`text-xl sm:text-2xl font-bold font-mono mt-1 ${
              portfolioMonthlyNetCashflow >= 0 ? "text-emerald-400" : "text-rose-400"
            }`}
          >
            {portfolioMonthlyNetCashflow >= 0 ? "+" : "-"}
            {formatGBP(Math.abs(portfolioMonthlyNetCashflow))}
            <span className="text-xs font-normal text-neutral-400">/mo</span>
          </div>
          <span className="text-[11px] text-cyan-300 mt-1 block font-mono">
            {portfolioNetYield.toFixed(2)}% Net Yield (after fees &amp; running costs)
          </span>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#0c0c0c] border border-white/10">
          <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider">
            S24 / CT600 Allowable Interest
          </span>
          <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-400 mt-1">
            {formatGBP(totalAllowableInterest)}
            <span className="text-xs font-normal text-neutral-400">/mo</span>
          </div>
          <span className="text-[11px] text-emerald-400/80 mt-1 block font-mono">
            {formatGBP(totalAllowableInterest * 12)}/yr &bull; 100% CT600 Deductible
          </span>
        </div>
      </div>

      {/* Property Cards */}
      <div className="space-y-4">
        {entityProperties.length === 0 ? (
          <div className="p-10 text-center rounded-2xl border border-white/10 bg-[#0c0c0c] space-y-3">
            <Building className="w-8 h-8 text-emerald-400/60 mx-auto" />
            <div className="font-cinzel text-sm text-neutral-200 font-bold">
              No property assets registered for {activeEntity.name}
            </div>
            <p className="text-xs text-neutral-400 max-w-md mx-auto">
              Register your buy-to-let titles to track tenure, rental yield, mortgage interest, ground rent, service charge, and custom running expenses.
            </p>
            <button
              onClick={openCreateModal}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs transition-all inline-flex items-center space-x-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Register First Property</span>
            </button>
          </div>
        ) : (
          entityProperties.map((prop) => {
            const m = computePropertyMetrics(prop);
            const tenureBadge =
              prop.tenure === "Leasehold"
                ? `LEASEHOLD${prop.leaseYearsRemaining ? ` • ${prop.leaseYearsRemaining} YRS` : ""}`
                : (prop.tenure || "FREEHOLD").toUpperCase();

            return (
              <div
                key={prop.id}
                onClick={() => openEditModal(prop)}
                className="p-4 sm:p-5 rounded-2xl bg-[#0c0c0c] border border-white/10 hover:border-emerald-500/40 cursor-pointer transition-all flex flex-col lg:flex-row justify-between gap-5"
              >
                <div className="space-y-3.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                          prop.tenure === "Leasehold"
                            ? "bg-amber-500/10 text-amber-300 border-amber-500/25"
                            : "bg-emerald-500/10 text-emerald-400 border-emerald-500/25"
                        }`}
                      >
                        {tenureBadge}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-neutral-300 border border-white/10">
                        {prop.titleNumber ? `TITLE: ${prop.titleNumber}` : `DPS: ${prop.depositSchemeRef || "N/A"}`}
                      </span>
                      {m.grossYield > 0 && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/25">
                          {m.grossYield.toFixed(2)}% Gross / {m.netYield.toFixed(2)}% Net Yield
                        </span>
                      )}
                    </div>

                    <div
                      className="flex items-center gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => openEditModal(prop)}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-medium inline-flex items-center gap-1.5 transition-colors min-h-[34px]"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProperty(prop.id)}
                        title={`Delete property ${prop.addressLine1}`}
                        aria-label={`Delete property ${prop.addressLine1}`}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 text-xs font-medium inline-flex items-center gap-1.5 transition-colors min-h-[34px]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Delete</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-white break-words">
                      {prop.addressLine1}
                    </h2>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      {prop.city}, {prop.postcode} &bull; Acquired: {prop.purchaseDate}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-white/10 text-xs">
                    <div>
                      <span className="text-neutral-500 text-[11px] block">Purchase / Valuation</span>
                      <span className="font-mono font-bold text-emerald-400">
                        {formatGBP(prop.currentValuation)}
                      </span>
                    </div>
                    <div>
                      <span className="text-neutral-500 text-[11px] block">Mortgage Balance</span>
                      <span className="font-mono text-neutral-200">
                        {formatGBP(prop.mortgageBalance)}
                      </span>
                    </div>
                    <div>
                      <span className="text-neutral-500 text-[11px] block">Monthly Costs</span>
                      <span className="font-mono text-amber-300">
                        {formatGBP(m.monthlyOperatingExpenses)}/mo
                      </span>
                    </div>
                    <div>
                      <span className="text-neutral-500 text-[11px] block">Net Cashflow</span>
                      <span
                        className={`font-mono font-bold ${
                          m.monthlyNetCashflow >= 0 ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {m.monthlyNetCashflow >= 0 ? "+" : "-"}
                        {formatGBP(Math.abs(m.monthlyNetCashflow))}/mo
                      </span>
                    </div>
                  </div>
                </div>

                {/* Tenancy & Finance Column */}
                <div className="p-4 rounded-xl bg-[#16231d] border border-white/10 flex flex-col justify-between lg:w-[310px] flex-shrink-0">
                  <div>
                    <div className="flex items-center justify-between pb-2 border-b border-white/10">
                      <span className="text-[10px] font-mono uppercase text-neutral-400">
                        Tenancy &amp; Finance
                      </span>
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded uppercase">
                        {prop.rentStatus === "vacant"
                          ? "VACANT"
                          : prop.rentStatus === "arrears"
                          ? "ARREARS"
                          : "ACTIVE AST"}
                      </span>
                    </div>
                    <div className="mt-2.5 space-y-1.5 text-xs">
                      <div className="flex justify-between gap-2">
                        <span className="text-neutral-400 flex-shrink-0">Agent / Tenant:</span>
                        <span className="font-semibold text-white text-right truncate">
                          {prop.lettingAgentName
                            ? `${prop.lettingAgentName} (${m.effectiveFeePct.toFixed(1)}%)`
                            : prop.tenantName || "Self-Managed"}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-neutral-400">Monthly Rent:</span>
                        <span className="font-bold font-mono text-emerald-400">
                          {formatGBP(prop.monthlyRent)}/mo
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-neutral-400 flex-shrink-0">Lender:</span>
                        <span className="text-neutral-200 text-right truncate">
                          {prop.mortgageLender || "Unencumbered"}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-neutral-400">Ground Rent / Service:</span>
                        <span className="font-mono text-neutral-200">
                          {formatGBP((prop.groundRentAnnual || 0) + (prop.serviceChargeAnnual || 0))}/yr
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-neutral-400 font-mono">
                    <span>AST: {prop.tenancyStart} &rarr; {prop.tenancyEnd}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Interactive 4-Tab Property Editor & Yield Calculator Modal (Sticky Header + Scrollable Body + Sticky Footer) */}
      {editorMode && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => setEditorMode(null)}
        >
          <form
            onSubmit={handleSaveProperty}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90dvh] flex flex-col rounded-2xl bg-[#0c0c0c] border border-white/15 shadow-2xl overflow-hidden"
          >
            {/* Sticky Modal Header */}
            <div className="p-4 sm:p-5 border-b border-white/10 bg-[#0c0c0c] flex-shrink-0 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded">
                    {editorMode === "edit" ? "Edit Property Asset" : "Register Property Asset"}
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-white mt-1 truncate">
                    {draft.addressLine1 || "New SPV Property"}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setEditorMode(null)}
                  className="p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-white/5"
                  aria-label="Close property editor"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Live Yield & Cashflow Strip */}
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="px-3 py-2 rounded-xl bg-white/[0.03] border border-white/10">
                  <div className="text-[10px] font-mono text-neutral-400 uppercase">Gross Yield</div>
                  <div className="font-mono font-bold text-emerald-400">
                    {draftLiveMetrics.grossYield.toFixed(2)}%
                  </div>
                </div>
                <div className="px-3 py-2 rounded-xl bg-white/[0.03] border border-white/10">
                  <div className="text-[10px] font-mono text-neutral-400 uppercase">Net Yield</div>
                  <div className="font-mono font-bold text-cyan-300">
                    {draftLiveMetrics.netYield.toFixed(2)}%
                  </div>
                </div>
                <div className="px-3 py-2 rounded-xl bg-white/[0.03] border border-white/10">
                  <div className="text-[10px] font-mono text-neutral-400 uppercase">Net Cashflow</div>
                  <div
                    className={`font-mono font-bold ${
                      draftLiveMetrics.monthlyNetCashflow >= 0 ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {draftLiveMetrics.monthlyNetCashflow >= 0 ? "+" : "-"}
                    {formatGBP(Math.abs(draftLiveMetrics.monthlyNetCashflow))}/mo
                  </div>
                </div>
              </div>

              {/* 4 Interactive Tabs */}
              <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-black border border-white/10">
                {(
                  [
                    { id: "title", label: "Title", icon: Building },
                    { id: "mortgage", label: "Mortgage", icon: Landmark },
                    { id: "tenancy", label: "Tenancy", icon: Users },
                    { id: "expenses", label: "Expenses", icon: Receipt },
                  ] as const
                ).map((t) => {
                  const Icon = t.icon;
                  const active = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveTab(t.id)}
                      className={`py-2 px-2 rounded-lg text-[11px] font-medium flex items-center justify-center gap-1.5 transition-colors ${
                        active
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/35 font-semibold"
                          : "text-neutral-400 hover:text-white border border-transparent"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                      <span className="truncate">{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Internally Scrollable Tab Body */}
            <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4">
              {activeTab === "title" && (
                <div className="space-y-3.5">
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-neutral-400 mb-1">
                      Property Address Line 1 *
                    </label>
                    <input
                      type="text"
                      required
                      value={draft.addressLine1}
                      onChange={(e) => setDraft({ ...draft, addressLine1: e.target.value })}
                      placeholder="e.g. 28 Longwood Avenue (Flat & Parking Space 15)"
                      className="w-full px-3 py-2.5 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-neutral-400 mb-1">
                        City / Town
                      </label>
                      <input
                        type="text"
                        value={draft.city}
                        onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                        placeholder="Slough"
                        className="w-full px-3 py-2.5 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-neutral-400 mb-1">
                        Postcode *
                      </label>
                      <input
                        type="text"
                        required
                        value={draft.postcode}
                        onChange={(e) => setDraft({ ...draft, postcode: e.target.value })}
                        placeholder="SL3 8GB"
                        className="w-full px-3 py-2.5 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-neutral-400 mb-1">
                        Acquisition Date
                      </label>
                      <input
                        type="date"
                        value={draft.purchaseDate}
                        onChange={(e) => setDraft({ ...draft, purchaseDate: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-neutral-400 mb-1">
                        Tenure
                      </label>
                      <select
                        value={draft.tenure || "Freehold"}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            tenure: e.target.value as PropertyAsset["tenure"],
                          })
                        }
                        className="w-full px-3 py-2.5 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                      >
                        <option value="Freehold">Freehold</option>
                        <option value="Leasehold">Leasehold</option>
                        <option value="Share of Freehold">Share of Freehold</option>
                        <option value="Commercial">Commercial</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-neutral-400 mb-1">
                        Lease Years Left
                      </label>
                      <input
                        type="number"
                        min="0"
                        disabled={draft.tenure !== "Leasehold"}
                        value={draft.leaseYearsRemaining ?? ""}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            leaseYearsRemaining: e.target.value ? Number(e.target.value) : undefined,
                          })
                        }
                        placeholder={draft.tenure === "Leasehold" ? "e.g. 102" : "N/A"}
                        className="w-full px-3 py-2.5 rounded-xl bg-black border border-white/15 text-xs text-white disabled:opacity-40 focus:outline-none focus:border-emerald-500/50"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-neutral-400 mb-1">
                        HM Land Registry Title #
                      </label>
                      <input
                        type="text"
                        value={draft.titleNumber || ""}
                        onChange={(e) => setDraft({ ...draft, titleNumber: e.target.value })}
                        placeholder="e.g. BK390146"
                        className="w-full px-3 py-2.5 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-neutral-400 mb-1">
                        Purchase Price (£)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={draft.purchasePrice}
                        onChange={(e) =>
                          setDraft({ ...draft, purchasePrice: Number(e.target.value) })
                        }
                        className="w-full px-3 py-2.5 rounded-xl bg-black border border-white/15 text-xs font-mono text-white focus:outline-none focus:border-emerald-500/50"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-neutral-400 mb-1">
                        Current Valuation (£)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={draft.currentValuation}
                        onChange={(e) =>
                          setDraft({ ...draft, currentValuation: Number(e.target.value) })
                        }
                        className="w-full px-3 py-2.5 rounded-xl bg-black border border-white/15 text-xs font-mono text-white focus:outline-none focus:border-emerald-500/50"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-neutral-400 mb-1">
                        Capital Improvements (£)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={draft.capitalAdditionsTotal}
                        onChange={(e) =>
                          setDraft({ ...draft, capitalAdditionsTotal: Number(e.target.value) })
                        }
                        className="w-full px-3 py-2.5 rounded-xl bg-black border border-white/15 text-xs font-mono text-white focus:outline-none focus:border-emerald-500/50"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "mortgage" && (
                <div className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-neutral-400 mb-1">
                        Mortgage Lender
                      </label>
                      <input
                        type="text"
                        value={draft.mortgageLender}
                        onChange={(e) => setDraft({ ...draft, mortgageLender: e.target.value })}
                        placeholder="e.g. Birmingham Midshires"
                        className="w-full px-3 py-2.5 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-neutral-400 mb-1">
                        Roll / Account Reference
                      </label>
                      <input
                        type="text"
                        value={draft.mortgageAccountRef || ""}
                        onChange={(e) =>
                          setDraft({ ...draft, mortgageAccountRef: e.target.value })
                        }
                        placeholder="e.g. Roll 60/30015390-3"
                        className="w-full px-3 py-2.5 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-neutral-400 mb-1">
                        Mortgage Type
                      </label>
                      <select
                        value={draft.mortgageType || "interest_only"}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            mortgageType: e.target.value as PropertyAsset["mortgageType"],
                          })
                        }
                        className="w-full px-3 py-2.5 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                      >
                        <option value="interest_only">Interest-Only</option>
                        <option value="repayment">Capital &amp; Interest</option>
                        <option value="unencumbered">Unencumbered (Cash)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-neutral-400 mb-1">
                        Mortgage Balance (£)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={draft.mortgageBalance}
                        onChange={(e) =>
                          setDraft({ ...draft, mortgageBalance: Number(e.target.value) })
                        }
                        className="w-full px-3 py-2.5 rounded-xl bg-black border border-white/15 text-xs font-mono text-white focus:outline-none focus:border-emerald-500/50"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-neutral-400 mb-1">
                        Interest Rate (%)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={draft.mortgageInterestRate ?? 0}
                        onChange={(e) =>
                          setDraft({ ...draft, mortgageInterestRate: Number(e.target.value) })
                        }
                        className="w-full px-3 py-2.5 rounded-xl bg-black border border-white/15 text-xs font-mono text-white focus:outline-none focus:border-emerald-500/50"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-neutral-400 mb-1">
                        Monthly Mortgage Payment (£)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={draft.monthlyMortgagePayment}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setDraft({
                            ...draft,
                            monthlyMortgagePayment: val,
                            monthlyMortgageInterest:
                              draft.mortgageType === "interest_only"
                                ? val
                                : draft.monthlyMortgageInterest,
                          });
                        }}
                        className="w-full px-3 py-2.5 rounded-xl bg-black border border-white/15 text-xs font-mono text-white focus:outline-none focus:border-emerald-500/50"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-emerald-400 mb-1">
                        Monthly S24 / CT600 Allowable Interest (£)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={draft.monthlyMortgageInterest}
                        onChange={(e) =>
                          setDraft({ ...draft, monthlyMortgageInterest: Number(e.target.value) })
                        }
                        className="w-full px-3 py-2.5 rounded-xl bg-black border border-emerald-500/30 text-xs font-mono text-emerald-300 focus:outline-none focus:border-emerald-400"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "tenancy" && (
                <div className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-emerald-400 mb-1">
                        Monthly Gross Rent (£)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={draft.monthlyRent}
                        onChange={(e) =>
                          setDraft({ ...draft, monthlyRent: Number(e.target.value) })
                        }
                        className="w-full px-3 py-2.5 rounded-xl bg-black border border-emerald-500/30 text-xs font-mono text-emerald-300 focus:outline-none focus:border-emerald-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-neutral-400 mb-1">
                        Occupancy / Rent Status
                      </label>
                      <select
                        value={draft.rentStatus}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            rentStatus: e.target.value as PropertyAsset["rentStatus"],
                          })
                        }
                        className="w-full px-3 py-2.5 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                      >
                        <option value="current">Active AST (Current)</option>
                        <option value="vacant">Vacant / Void</option>
                        <option value="arrears">In Arrears</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-neutral-400 mb-1">
                        Tenant Name(s)
                      </label>
                      <input
                        type="text"
                        value={draft.tenantName}
                        onChange={(e) => setDraft({ ...draft, tenantName: e.target.value })}
                        placeholder="e.g. Tenant Name or Oakwood Estates Managed"
                        className="w-full px-3 py-2.5 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-neutral-400 mb-1">
                        DPS Deposit Reference
                      </label>
                      <input
                        type="text"
                        value={draft.depositSchemeRef}
                        onChange={(e) => setDraft({ ...draft, depositSchemeRef: e.target.value })}
                        placeholder="e.g. DPS-123456"
                        className="w-full px-3 py-2.5 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-neutral-400 mb-1">
                        AST Start Date
                      </label>
                      <input
                        type="date"
                        value={draft.tenancyStart}
                        onChange={(e) => setDraft({ ...draft, tenancyStart: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-neutral-400 mb-1">
                        AST End Date
                      </label>
                      <input
                        type="date"
                        value={draft.tenancyEnd}
                        onChange={(e) => setDraft({ ...draft, tenancyEnd: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                      />
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-3">
                    <div className="text-[11px] font-mono uppercase text-emerald-300">
                      Letting Agent Management Fee
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                      <div>
                        <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                          Agent Name
                        </label>
                        <input
                          type="text"
                          value={draft.lettingAgentName || ""}
                          onChange={(e) =>
                            setDraft({ ...draft, lettingAgentName: e.target.value })
                          }
                          placeholder="e.g. Oakwood Estates"
                          className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                          Base Fee (%)
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="0.1"
                          value={draft.lettingAgentFeePercent ?? 0}
                          onChange={(e) =>
                            setDraft({ ...draft, lettingAgentFeePercent: Number(e.target.value) })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-black border border-white/15 text-xs font-mono text-white focus:outline-none"
                        />
                      </div>
                      <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-black border border-white/15 text-xs text-neutral-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!!draft.lettingAgentVatApplicable}
                          onChange={(e) =>
                            setDraft({ ...draft, lettingAgentVatApplicable: e.target.checked })
                          }
                          className="accent-emerald-500"
                        />
                        <span>+20% VAT ({draftLiveMetrics.effectiveFeePct.toFixed(1)}%)</span>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "expenses" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-neutral-400 mb-1">
                        Ground Rent (£ / year)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={draft.groundRentAnnual ?? 0}
                        onChange={(e) =>
                          setDraft({ ...draft, groundRentAnnual: Number(e.target.value) })
                        }
                        className="w-full px-3 py-2.5 rounded-xl bg-black border border-white/15 text-xs font-mono text-white focus:outline-none focus:border-emerald-500/50"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-neutral-400 mb-1">
                        Service Charge (£ / year)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={draft.serviceChargeAnnual ?? 0}
                        onChange={(e) =>
                          setDraft({ ...draft, serviceChargeAnnual: Number(e.target.value) })
                        }
                        className="w-full px-3 py-2.5 rounded-xl bg-black border border-white/15 text-xs font-mono text-white focus:outline-none focus:border-emerald-500/50"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-neutral-400 mb-1">
                        Landlord / Buildings Insurance (£ / year)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={draft.insuranceAnnual ?? 0}
                        onChange={(e) =>
                          setDraft({ ...draft, insuranceAnnual: Number(e.target.value) })
                        }
                        className="w-full px-3 py-2.5 rounded-xl bg-black border border-white/15 text-xs font-mono text-white focus:outline-none focus:border-emerald-500/50"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-neutral-400 mb-1">
                        Maintenance Reserve (£ / month)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={draft.maintenanceReserveMonthly ?? 0}
                        onChange={(e) =>
                          setDraft({ ...draft, maintenanceReserveMonthly: Number(e.target.value) })
                        }
                        className="w-full px-3 py-2.5 rounded-xl bg-black border border-white/15 text-xs font-mono text-white focus:outline-none focus:border-emerald-500/50"
                      />
                    </div>
                  </div>

                  {/* Dynamic Custom Expenses List */}
                  <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono uppercase text-emerald-300">
                        Custom Property Expenses ({(draft.customExpenses || []).length})
                      </span>
                      <span className="text-[10px] font-mono text-neutral-400">
                        Total Running Costs: {formatGBP(draftLiveMetrics.monthlyOperatingExpenses)}/mo
                      </span>
                    </div>

                    {(draft.customExpenses || []).length > 0 && (
                      <div className="space-y-1.5">
                        {(draft.customExpenses || []).map((exp) => (
                          <div
                            key={exp.id}
                            className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-black border border-white/10 text-xs"
                          >
                            <div className="min-w-0">
                              <span className="font-medium text-white">{exp.label}</span>
                              <span className="text-[10px] font-mono text-neutral-400 ml-2 uppercase">
                                ({exp.frequency})
                              </span>
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <span className="font-mono text-amber-300">
                                {formatGBP(exp.amount)}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleRemoveCustomExpense(exp.id)}
                                className="p-1 rounded bg-rose-500/15 hover:bg-rose-500/25 text-rose-300"
                                title="Remove custom expense"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                      <input
                        type="text"
                        value={newExpLabel}
                        onChange={(e) => setNewExpLabel(e.target.value)}
                        placeholder="e.g. Gas Safety / EICR / Parking Levy"
                        className="sm:col-span-5 px-3 py-2 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none"
                      />
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={newExpAmount}
                        onChange={(e) => setNewExpAmount(e.target.value)}
                        placeholder="£ Amount"
                        className="sm:col-span-3 px-3 py-2 rounded-xl bg-black border border-white/15 text-xs font-mono text-white focus:outline-none"
                      />
                      <select
                        value={newExpFreq}
                        onChange={(e) =>
                          setNewExpFreq(e.target.value as "monthly" | "quarterly" | "annual")
                        }
                        className="sm:col-span-2 px-2 py-2 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none"
                      >
                        <option value="monthly">/mo</option>
                        <option value="quarterly">/qtr</option>
                        <option value="annual">/yr</option>
                      </select>
                      <button
                        type="button"
                        onClick={handleAddCustomExpense}
                        className="sm:col-span-2 px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/35 text-xs font-semibold inline-flex items-center justify-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Sticky Modal Footer */}
            <div className="p-4 sm:p-5 border-t border-white/10 bg-[#0c0c0c] flex-shrink-0 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {editorMode === "edit" && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(
                          `${draft.addressLine1}, ${draft.city}, ${draft.postcode}`
                        );
                        showToast("Copied property address to clipboard.", "info");
                      }}
                      className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-neutral-200 inline-flex items-center gap-1.5"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Copy Address</span>
                    </button>
                    <Link
                      href="/vault"
                      onClick={() => setEditorMode(null)}
                      className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-emerald-300 inline-flex items-center gap-1.5"
                    >
                      <FolderLock className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Vault Pack</span>
                    </Link>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => setEditorMode(null)}
                  className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
                >
                  <Check className="w-4 h-4" />
                  <span>{editorMode === "edit" ? "Save Property Changes" : "Register Property"}</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
