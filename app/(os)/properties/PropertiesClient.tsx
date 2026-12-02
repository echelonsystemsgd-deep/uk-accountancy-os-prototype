"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAccounting } from "@/lib/store";
import { formatGBP } from "@/lib/accounting/doubleEntryEngine";
import {
  Building,
  Plus,
  ShieldCheck,
  TrendingUp,
  Landmark,
  FileText,
  Key,
  X,
  Trash2,
  Copy,
  FolderLock,
} from "lucide-react";

export default function PropertiesPage() {
  const { activeEntity, properties, createProperty, deleteProperty, showToast } = useAccounting();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<(typeof properties)[number] | null>(null);

  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [isModalOpen]);

  // New Property Form State
  const [addressLine1, setAddressLine1] = useState("");
  const [city, setCity] = useState("");
  const [postcode, setPostcode] = useState("");
  const [purchasePrice, setPurchasePrice] = useState(0);
  const [currentValuation, setCurrentValuation] = useState(0);
  const [monthlyRent, setMonthlyRent] = useState(0);
  const [mortgageLender, setMortgageLender] = useState("");
  const [mortgageBalance, setMortgageBalance] = useState(0);
  const [monthlyMortgagePayment, setMonthlyMortgagePayment] = useState(0);
  const [monthlyMortgageInterest, setMonthlyMortgageInterest] = useState(0);
  const [tenantName, setTenantName] = useState("");
  const [depositSchemeRef, setDepositSchemeRef] = useState("");

  const entityProperties = properties.filter((p) => p.entityId === activeEntity.id);
  const totalValuation = entityProperties.reduce((s, p) => s + p.currentValuation, 0);
  const totalMortgages = entityProperties.reduce((s, p) => s + p.mortgageBalance, 0);
  const netEquity = totalValuation - totalMortgages;
  const totalMonthlyRent = entityProperties.reduce((s, p) => s + p.monthlyRent, 0);
  const totalAllowableInterest = entityProperties.reduce((s, p) => s + p.monthlyMortgageInterest, 0);

  const averageLtv = totalValuation > 0 ? (totalMortgages / totalValuation) * 100 : 0;

  const handleCreateProperty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressLine1 || !postcode) return;

    createProperty({
      entityId: activeEntity.id,
      addressLine1,
      city: city || "United Kingdom",
      postcode,
      purchaseDate: new Date().toISOString().split("T")[0],
      purchasePrice: Number(purchasePrice),
      currentValuation: Number(currentValuation || purchasePrice),
      monthlyRent: Number(monthlyRent),
      mortgageLender: mortgageLender || "Commercial SPV Lender",
      mortgageBalance: Number(mortgageBalance),
      monthlyMortgagePayment: Number(monthlyMortgagePayment),
      monthlyMortgageInterest: Number(monthlyMortgageInterest),
      tenantName: tenantName || "New Tenant",
      tenancyStart: new Date().toISOString().split("T")[0],
      tenancyEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0],
      depositSchemeRef: depositSchemeRef || "DPS-PENDING",
      rentStatus: "current",
      capitalAdditionsTotal: 0,
    });

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Banner */}
      <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 rounded-2xl bg-[#0c0c0c] border border-white/10 hud-panel">
        <span className="hud-bracket hud-bracket-tl" />
        <span className="hud-bracket hud-bracket-tr" />
        <span className="hud-bracket hud-bracket-bl" />
        <span className="hud-bracket hud-bracket-br" />
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              SPV Property Capital Portfolio
            </span>
            <span className="text-xs text-neutral-400 font-mono">
              Co. Reg: {activeEntity.companyNumber}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-cinzel font-bold tracking-tight text-white mt-1">
            Property Portfolio Hub
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5 font-sans">
            Section 24 corporate tax indexing, AST tenancy registers & capital enhancement ledger
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center justify-center space-x-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs transition-colors shadow-sm min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>Add Property Asset</span>
          </button>
        </div>
      </div>

      {/* Portfolio Financial Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="p-3.5 sm:p-4 rounded-xl bg-[#0c0c0c] border border-white/10 min-w-0">
          <span className="text-[10px] font-mono uppercase text-neutral-400">
            Portfolio Valuation
          </span>
          <div className="text-base sm:text-lg xl:text-xl font-bold text-white font-mono mt-1 truncate">
            {formatGBP(totalValuation)}
          </div>
          <span className="text-[10px] text-neutral-500">
            {entityProperties.length} Registered {entityProperties.length === 1 ? "Title" : "Titles"}
          </span>
        </div>
        <div className="p-3.5 sm:p-4 rounded-xl bg-[#0c0c0c] border border-white/10 min-w-0">
          <span className="text-[10px] font-mono uppercase text-neutral-400">
            Mortgage Debt
          </span>
          <div className="text-base sm:text-lg xl:text-xl font-bold text-amber-400 font-mono mt-1 truncate">
            {formatGBP(totalMortgages)}
          </div>
          <span className="text-[10px] text-neutral-500">
            LTV: {averageLtv.toFixed(1)}%
          </span>
        </div>
        <div className="p-3.5 sm:p-4 rounded-xl bg-[#0c0c0c] border border-white/10 min-w-0">
          <span className="text-[10px] font-mono uppercase text-neutral-400">
            Net SPV Equity
          </span>
          <div className="text-base sm:text-lg xl:text-xl font-bold text-emerald-400 font-mono mt-1 truncate">
            {formatGBP(netEquity)}
          </div>
          <span className="text-[10px] text-emerald-500 font-mono">
            {totalValuation > 0 ? ((netEquity / totalValuation) * 100).toFixed(1) : "0.0"}% Equity Ratio
          </span>
        </div>
        <div className="p-3.5 sm:p-4 rounded-xl bg-[#0c0c0c] border border-white/10 min-w-0">
          <span className="text-[10px] font-mono uppercase text-neutral-400">
            Monthly Rent Roll
          </span>
          <div className="text-base sm:text-lg xl:text-xl font-bold text-white font-mono mt-1 truncate">
            {formatGBP(totalMonthlyRent)}
          </div>
          <span className="text-[10px] text-neutral-500">
            {formatGBP(totalMonthlyRent * 12)}/yr gross
          </span>
        </div>
        <div className="p-3.5 sm:p-4 rounded-xl bg-[#0c0c0c] border border-white/10 col-span-2 lg:col-span-1 min-w-0">
          <span className="text-[10px] font-mono uppercase text-emerald-400">
            S24 Allowable Interest
          </span>
          <div className="text-base sm:text-lg xl:text-xl font-bold text-emerald-400 font-mono mt-1 truncate">
            {formatGBP(totalAllowableInterest)}/mo
          </div>
          <span className="text-[10px] text-emerald-500">
            100% CT600 Deductible
          </span>
        </div>
      </div>

      {/* Property Cards */}
      <div className="space-y-4">
        {entityProperties.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-[#0c0c0c] border border-white/10 space-y-3">
            <Building className="w-8 h-8 text-neutral-500 mx-auto" />
            <h3 className="font-cinzel text-base font-bold text-white">No Properties Registered Yet</h3>
            <p className="text-xs text-neutral-400 max-w-md mx-auto font-sans">
              Add your first SPV freehold or leasehold asset to track Section 24 corporate mortgage relief, AST tenancy agreements, and capital additions.
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-white text-black font-semibold text-xs hover:bg-neutral-200 transition-all shadow-sm inline-flex items-center space-x-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Your First Property</span>
            </button>
          </div>
        ) : (
          entityProperties.map((prop) => (
          <div
            key={prop.id}
            onClick={() => setSelectedProperty(prop)}
            className="p-5 rounded-2xl bg-[#0c0c0c] border border-white/10 hover:border-emerald-500/40 cursor-pointer transition-all flex flex-col lg:flex-row justify-between gap-6"
          >
            <div className="space-y-3 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    FREEHOLD TITLE
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-neutral-300 border border-white/10">
                    DPS: {prop.depositSchemeRef}
                  </span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteProperty(prop.id);
                  }}
                  title={`Delete property ${prop.addressLine1}`}
                  aria-label={`Delete property ${prop.addressLine1}`}
                  className="px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 text-xs font-medium inline-flex items-center gap-1.5 transition-colors min-h-[34px]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>

              <div>
                <h2 className="text-lg font-bold text-white">
                  {prop.addressLine1}
                </h2>
                <p className="text-xs text-neutral-400">
                  {prop.city}, {prop.postcode} • Acquired: {prop.purchaseDate}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-white/10 text-xs">
                <div>
                  <span className="text-neutral-500 text-[11px] block">Purchase Price</span>
                  <span className="font-mono font-medium text-white">
                    {formatGBP(prop.purchasePrice)}
                  </span>
                </div>
                <div>
                  <span className="text-neutral-500 text-[11px] block">Current Valuation</span>
                  <span className="font-mono font-bold text-emerald-400">
                    {formatGBP(prop.currentValuation)}
                  </span>
                </div>
                <div>
                  <span className="text-neutral-500 text-[11px] block">Mortgage Balance</span>
                  <span className="font-mono text-neutral-300">
                    {formatGBP(prop.mortgageBalance)}
                  </span>
                </div>
                <div>
                  <span className="text-neutral-500 text-[11px] block">Capital Improvements</span>
                  <span className="font-mono text-cyan-400 font-medium">
                    +{formatGBP(prop.capitalAdditionsTotal)}
                  </span>
                </div>
              </div>
            </div>

            {/* Tenancy & Finance Column */}
            <div className="p-4 rounded-xl bg-[#16231d] border border-white/10 flex flex-col justify-between min-w-[260px]">
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-white/10">
                  <span className="text-[10px] font-mono uppercase text-neutral-400">
                    Tenancy Status
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                    ACTIVE AST
                  </span>
                </div>
                <div className="mt-2 space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Tenant:</span>
                    <span className="font-semibold text-white">{prop.tenantName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Monthly Rent:</span>
                    <span className="font-bold font-mono text-emerald-400">
                      {formatGBP(prop.monthlyRent)}/mo
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Lender:</span>
                    <span className="text-neutral-300">{prop.mortgageLender}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Section 24 Interest:</span>
                    <span className="font-mono text-emerald-400">
                      {formatGBP(prop.monthlyMortgageInterest)}/mo
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-white/10 text-[11px] text-neutral-400 font-mono text-right">
                AST: {prop.tenancyStart} &rarr; {prop.tenancyEnd}
              </div>
            </div>
          </div>
        )))}
      </div>

      {/* Add Property Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="relative w-full max-w-xl rounded-2xl bg-[#0c0c0c] border border-white/15 p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div>
                <h3 className="text-base font-bold text-white">Register SPV Property Title</h3>
                <p className="text-xs text-neutral-400">
                  Add asset to {activeEntity.legalName}
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-neutral-400 hover:text-white rounded-lg hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProperty} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-mono text-neutral-400 mb-1">
                  Property Address Line 1 *
                </label>
                <input
                  type="text"
                  required
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  placeholder="e.g. 52 Albert Road"
                  className="w-full px-3 py-2 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Reading"
                    className="w-full px-3 py-2 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">
                    Postcode *
                  </label>
                  <input
                    type="text"
                    required
                    value={postcode}
                    onChange={(e) => setPostcode(e.target.value)}
                    placeholder="RG1 1AA"
                    className="w-full px-3 py-2 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">
                    Purchase Price (£)
                  </label>
                  <input
                    type="number"
                    value={purchasePrice || ""}
                    onChange={(e) => setPurchasePrice(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white font-mono focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">
                    Current Valuation (£)
                  </label>
                  <input
                    type="number"
                    value={currentValuation || ""}
                    onChange={(e) => setCurrentValuation(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">
                    Mortgage Lender
                  </label>
                  <input
                    type="text"
                    value={mortgageLender}
                    onChange={(e) => setMortgageLender(e.target.value)}
                    placeholder="e.g. Paragon Bank"
                    className="w-full px-3 py-2 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">
                    Monthly S24 Mortgage Interest (£)
                  </label>
                  <input
                    type="number"
                    value={monthlyMortgageInterest || ""}
                    onChange={(e) => setMonthlyMortgageInterest(Number(e.target.value))}
                    placeholder="Allowable corporate interest..."
                    className="w-full px-3 py-2 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">
                    Tenant Name
                  </label>
                  <input
                    type="text"
                    value={tenantName}
                    onChange={(e) => setTenantName(e.target.value)}
                    placeholder="Tenant Full Name"
                    className="w-full px-3 py-2 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">
                    Contractual Rent (£/mo)
                  </label>
                  <input
                    type="number"
                    value={monthlyRent || ""}
                    onChange={(e) => setMonthlyRent(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold shadow-sm"
                >
                  Register Title & Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Clickable Property Asset Dossier Modal */}
      {selectedProperty && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => setSelectedProperty(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-2xl bg-[#0c0c0c] border border-white/15 p-5 sm:p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-3">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded">
                  SPV Property Dossier
                </span>
                <h3 className="text-base sm:text-lg font-bold text-white mt-1.5">
                  {selectedProperty.addressLine1}
                </h3>
                <p className="text-xs text-neutral-400">
                  {selectedProperty.city}, {selectedProperty.postcode} &bull; Acquired {selectedProperty.purchaseDate}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProperty(null)}
                className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="text-[10px] font-mono uppercase text-neutral-400">Purchase Price</div>
                <div className="font-mono font-bold text-white mt-1">
                  {formatGBP(selectedProperty.purchasePrice)}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="text-[10px] font-mono uppercase text-neutral-400">Valuation</div>
                <div className="font-mono font-bold text-emerald-400 mt-1">
                  {formatGBP(selectedProperty.currentValuation)}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="text-[10px] font-mono uppercase text-neutral-400">Net Equity</div>
                <div className="font-mono font-bold text-cyan-300 mt-1">
                  {formatGBP(selectedProperty.currentValuation - selectedProperty.mortgageBalance)}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="text-[10px] font-mono uppercase text-neutral-400">Lender</div>
                <div className="font-medium text-white mt-1 truncate">
                  {selectedProperty.mortgageLender}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="text-[10px] font-mono uppercase text-neutral-400">Monthly Rent</div>
                <div className="font-mono font-bold text-emerald-400 mt-1">
                  {formatGBP(selectedProperty.monthlyRent)}/mo
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="text-[10px] font-mono uppercase text-neutral-400">DPS / Title Ref</div>
                <div className="font-mono text-white mt-1 truncate">
                  {selectedProperty.depositSchemeRef || "N/A"}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(
                    `${selectedProperty.addressLine1}, ${selectedProperty.city}, ${selectedProperty.postcode}`
                  );
                  showToast("Copied property address to clipboard.", "info");
                }}
                className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-neutral-200 inline-flex items-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Address</span>
              </button>
              <Link
                href="/vault"
                onClick={() => showToast("Opening Private Document Vault for property pack...", "info")}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold inline-flex items-center gap-1.5"
              >
                <FolderLock className="w-3.5 h-3.5" />
                <span>Open Property Vault Pack</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
