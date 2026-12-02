"use client";

import React, { useState, useEffect } from "react";
import { AccountingEntity } from "@/lib/types/accounting";
import { useAccounting } from "@/lib/store";
import { Building2, Cpu, X, Check } from "lucide-react";

interface EntityFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingEntity?: AccountingEntity | null;
}

export default function EntityFormModal({
  isOpen,
  onClose,
  editingEntity = null,
}: EntityFormModalProps) {
  const { createEntity, updateEntity } = useAccounting();

  const [name, setName] = useState("");
  const [legalName, setLegalName] = useState("");
  const [companyNumber, setCompanyNumber] = useState("");
  const [utrNumber, setUtrNumber] = useState("");
  const [accountingBasis, setAccountingBasis] = useState<"cash" | "accruals">("cash");
  const [primaryDirector, setPrimaryDirector] = useState("");
  const [entityType, setEntityType] = useState<"trading_agency" | "spv_property">("trading_agency");
  const [vatRegistered, setVatRegistered] = useState(false);
  const [vatNumber, setVatNumber] = useState("");
  const [registeredOffice, setRegisteredOffice] = useState("United Kingdom");
  const [tagline, setTagline] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    if (editingEntity) {
      setName(editingEntity.name);
      setLegalName(editingEntity.legalName);
      setCompanyNumber(editingEntity.companyNumber);
      setUtrNumber(editingEntity.utrNumber || "");
      setAccountingBasis(editingEntity.accountingBasis || "cash");
      setPrimaryDirector(editingEntity.primaryDirector);
      setEntityType(editingEntity.entityType);
      setVatRegistered(editingEntity.vatRegistered);
      setVatNumber(editingEntity.vatNumber || "");
      setRegisteredOffice(editingEntity.registeredOffice || "United Kingdom");
      setTagline(editingEntity.tagline || "");
    } else {
      setName("");
      setLegalName("");
      setCompanyNumber("");
      setUtrNumber("");
      setAccountingBasis("cash");
      setPrimaryDirector("");
      setEntityType("trading_agency");
      setVatRegistered(false);
      setVatNumber("");
      setRegisteredOffice("United Kingdom");
      setTagline("");
    }
  }, [isOpen, editingEntity]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) return;

    const payload: Omit<AccountingEntity, "id"> = {
      name: cleanName,
      legalName: (legalName.trim() || cleanName).toUpperCase(),
      companyNumber: companyNumber.trim() || "SOLE-TRADER",
      utrNumber: utrNumber.trim() || undefined,
      accountingBasis,
      entityType,
      tagline:
        tagline.trim() ||
        (entityType === "spv_property"
          ? "SPV Property Investment & Section 24 Asset Holding Vehicle"
          : "UK Commercial Operations & Statutory Accounting Ledger"),
      vatRegistered,
      vatNumber: vatRegistered ? vatNumber.trim() || undefined : undefined,
      vatScheme: vatRegistered ? "standard_20" : "exempt",
      currency: "GBP",
      financialYearEndMonth: 3,
      incorporationDate:
        editingEntity?.incorporationDate || new Date().toISOString().split("T")[0],
      registeredOffice: registeredOffice.trim() || "United Kingdom",
      primaryDirector: primaryDirector.trim() || "Director",
    };

    if (editingEntity) {
      updateEntity(editingEntity.id, payload);
    } else {
      createEntity(payload);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0c0c0c] border border-white/15 p-5 sm:p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10">
          <div>
            <h3 className="text-base font-bold text-white">
              {editingEntity ? "Edit Dashboard Details" : "Create New Client Dashboard"}
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              {editingEntity
                ? "Update entity profile, VAT settings, and director details"
                : "New dashboards automatically include Delete, Edit, PDF Import, Starling Sync & Full UK Ledger"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-white/5 min-h-[40px] min-w-[40px] flex items-center justify-center"
            aria-label="Close dashboard dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Entity Type Selector */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setEntityType("trading_agency")}
              className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 ${
                entityType === "trading_agency"
                  ? "bg-emerald-500/15 border-emerald-500/40 text-white"
                  : "bg-white/[0.02] border-white/10 text-neutral-400 hover:text-white"
              }`}
            >
              <Cpu className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-xs font-bold">Trading / Agency</div>
                <div className="text-[10px] text-neutral-400 mt-0.5">
                  Invoices, Bills, VAT, Starling
                </div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setEntityType("spv_property")}
              className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 ${
                entityType === "spv_property"
                  ? "bg-emerald-500/15 border-emerald-500/40 text-white"
                  : "bg-white/[0.02] border-white/10 text-neutral-400 hover:text-white"
              }`}
            >
              <Building2 className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-xs font-bold">SPV Property</div>
                <div className="text-[10px] text-neutral-400 mt-0.5">
                  Properties, S24, DLA, Rent
                </div>
              </div>
            </button>
          </div>

          <div>
            <label className="block text-xs font-mono text-neutral-400 mb-1">
              Dashboard / Business Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Gurtej Deep Consulting Ltd"
              className="w-full px-3 py-2.5 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500/50"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-neutral-400 mb-1">
                Director / Owner Name
              </label>
              <input
                type="text"
                value={primaryDirector}
                onChange={(e) => setPrimaryDirector(e.target.value)}
                placeholder="e.g. Gurtej Deep"
                className="w-full px-3 py-2.5 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500/50"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-neutral-400 mb-1">
                Company Number (or Sole Trader)
              </label>
              <input
                type="text"
                value={companyNumber}
                onChange={(e) => setCompanyNumber(e.target.value)}
                placeholder="e.g. 16123456"
                className="w-full px-3 py-2.5 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-emerald-500/50"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-neutral-400 mb-1">
                HMRC UTR (Self Assessment — Optional)
              </label>
              <input
                type="text"
                value={utrNumber}
                onChange={(e) => setUtrNumber(e.target.value)}
                placeholder="10-digit UTR"
                className="w-full px-3 py-2.5 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-emerald-500/50"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-neutral-400 mb-1">
                Accounting Basis (GOV.UK)
              </label>
              <select
                value={accountingBasis}
                onChange={(e) => setAccountingBasis(e.target.value as "cash" | "accruals")}
                className="w-full px-3 py-2.5 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500/50"
              >
                <option value="cash">HMRC Cash Basis (Default Sole Trader)</option>
                <option value="accruals">Traditional Accruals (FRS 105 / 102)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-neutral-400 mb-1">
              Registered Office / Location
            </label>
            <input
              type="text"
              value={registeredOffice}
              onChange={(e) => setRegisteredOffice(e.target.value)}
              placeholder="e.g. Birmingham, United Kingdom"
              className="w-full px-3 py-2.5 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500/50"
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/10">
            <div>
              <div className="text-xs font-semibold text-white">UK VAT Registered</div>
              <div className="text-[11px] text-neutral-400">
                Enable 20% standard UK VAT &amp; MTD Box 1-9 tracking
              </div>
            </div>
            <button
              type="button"
              onClick={() => setVatRegistered((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-colors ${
                vatRegistered
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                  : "bg-white/5 text-neutral-400 border-white/10"
              }`}
            >
              {vatRegistered ? "VAT ON" : "VAT OFF"}
            </button>
          </div>

          {vatRegistered && (
            <div>
              <label className="block text-xs font-mono text-neutral-400 mb-1">
                VAT Registration Number
              </label>
              <input
                type="text"
                value={vatNumber}
                onChange={(e) => setVatNumber(e.target.value)}
                placeholder="GB 000 0000 00"
                className="w-full px-3 py-2.5 rounded-xl bg-[#16231d] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-emerald-500/50"
              />
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 text-xs font-medium min-h-[42px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold inline-flex items-center gap-1.5 min-h-[42px]"
            >
              <Check className="w-4 h-4" />
              <span>{editingEntity ? "Save Changes" : "Create Dashboard"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
