"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAccounting } from "@/lib/store";
import EntityFormModal from "@/components/shared/EntityFormModal";
import {
  X,
  LayoutDashboard,
  Landmark,
  Receipt,
  CreditCard,
  BookOpen,
  UserCheck,
  Building,
  FileSpreadsheet,
  Calculator,
  Building2,
  Cpu,
  Check,
  ShieldCheck,
  Globe,
  ArrowUpRight,
  LogOut,
  Plus,
  Trash2,
} from "lucide-react";

export default function MobileSlideMenu() {
  const pathname = usePathname();
  const [isNewEntityOpen, setIsNewEntityOpen] = useState(false);
  const {
    isMobileMenuOpen,
    closeMobileMenu,
    visibleEntities,
    isMasterAdmin,
    activeEntityId,
    activeEntity,
    switchEntity,
    deleteEntity,
    currentUser,
    logoutUser,
  } = useAccounting();

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [isMobileMenuOpen]);

  if (!isMobileMenuOpen) return null;

  const isSpv = activeEntity.entityType === "spv_property";
  const isSoleTrader =
    !isSpv &&
    (activeEntity.companyNumber.toUpperCase().includes("SOLE") ||
      (!activeEntity.legalName.toUpperCase().includes("LIMITED") &&
        !activeEntity.legalName.toUpperCase().includes("LTD")));

  const allNav = [
    { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { title: "Banking & Feeds", href: "/banking", icon: Landmark },
    { title: "Sales Invoices (AR)", href: "/sales", icon: Receipt },
    { title: "Supplier Bills (AP)", href: "/expenses", icon: CreditCard },
    { title: "Chart of Accounts", href: "/ledger", icon: BookOpen },
    {
      title: isSoleTrader ? "Owner Capital & Drawings" : "Director's Loan (DLA)",
      href: "/dla",
      icon: UserCheck,
    },
    { title: "WFH & Mileage Trackers", href: "/allowances", icon: Calculator },
    ...(isSpv
      ? [
          {
            title: "Property Portfolio",
            href: "/properties",
            icon: Building,
          },
          {
            title: "Document Vault",
            href: "/vault",
            icon: FileSpreadsheet,
          },
        ]
      : []),
    { title: "Financial Reports", href: "/reporting", icon: FileSpreadsheet },
    {
      title: isSoleTrader ? "Self Assessment & Tax" : "UK Tax & Optimiser",
      href: "/tax",
      icon: Calculator,
    },
  ];

  return (
    <div className="lg:hidden fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={closeMobileMenu}
      />

      {/* Drawer */}
      <div className="relative flex flex-col w-full max-w-xs bg-[#0a0a0c] border-r border-white/10 h-full p-5 safe-area-pt safe-area-pb overflow-y-auto z-10 animate-in slide-in-from-left duration-200">
        {/* Drawer Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center space-x-2">
            <div className="w-7 h-7 rounded-lg bg-white/10 text-white font-bold text-xs flex items-center justify-center border border-white/20">
              MW
            </div>
            <span className="font-semibold text-sm text-white">Mercian Wealth OS</span>
          </div>
          <button
            onClick={closeMobileMenu}
            className="p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-white/5 min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Entity Switcher Cards on Mobile (Strictly Isolated for Client Accounts) */}
        <div className="my-5">
          <div className="flex items-center justify-between mb-2">
            <div className="text-[10px] font-mono uppercase tracking-widest text-neutral-400">
              {isMasterAdmin
                ? `Client Dashboards (${Object.keys(visibleEntities).length})`
                : "Active Client Portal"}
            </div>
            {isMasterAdmin && (
              <button
                onClick={() => setIsNewEntityOpen(true)}
                className="text-[10px] font-mono text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/25"
              >
                <Plus className="w-3 h-3" />
                <span>New</span>
              </button>
            )}
          </div>
          <div className="space-y-2">
            {Object.values(visibleEntities).map((ent) => {
              const id = ent.id;
              const isSelected = id === activeEntityId;
              const canDelete = isMasterAdmin && Object.keys(visibleEntities).length > 1;

              return (
                <div
                  key={id}
                  className={`w-full rounded-xl border flex items-center justify-between transition-colors min-h-[44px] ${
                    isSelected
                      ? "bg-white/15 border-white/30 text-white shadow-sm"
                      : "bg-[#0c0c0e] border-white/10 text-neutral-300 hover:bg-white/5"
                  }`}
                >
                  <button
                    onClick={() => switchEntity(id)}
                    className="flex-1 text-left p-3 flex items-center space-x-2.5 min-w-0"
                  >
                    {ent.entityType === "spv_property" ? (
                      <Building2 className="w-4 h-4 text-white flex-shrink-0" />
                    ) : (
                      <Cpu className="w-4 h-4 text-white flex-shrink-0" />
                    )}
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-semibold truncate">{ent.name}</span>
                      <span className="text-[10px] text-neutral-400 truncate">
                        Co: {ent.companyNumber}
                      </span>
                    </div>
                  </button>
                  <div className="flex items-center gap-1 pr-2.5 flex-shrink-0">
                    {isSelected && <Check className="w-4 h-4 text-emerald-400" />}
                    {canDelete && (
                      <button
                        onClick={() => deleteEntity(id)}
                        title={`Delete dashboard ${ent.name}`}
                        aria-label={`Delete dashboard ${ent.name}`}
                        className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/25 text-rose-400 border border-rose-500/20"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <EntityFormModal
          isOpen={isNewEntityOpen}
          onClose={() => setIsNewEntityOpen(false)}
        />

        {/* Navigation Links */}
        <div className="space-y-1 my-2 flex-1">
          <div className="mb-3">
            <Link
              href="/"
              onClick={closeMobileMenu}
              className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold bg-sky-500/10 border border-sky-500/25 text-sky-300 hover:text-white transition-colors min-h-[44px]"
            >
              <div className="flex items-center space-x-2.5">
                <Globe className="w-4 h-4 text-sky-400" />
                <span>Return to Public Website</span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-sky-400/80" />
            </Link>
          </div>

          <div className="text-[10px] font-mono uppercase tracking-widest text-neutral-400 mb-2">
            Ledger Navigation
          </div>
          {allNav.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMobileMenu}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors min-h-[44px] ${
                  isActive
                    ? "bg-white/15 text-white border border-white/25 shadow-sm"
                    : "text-neutral-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.title}</span>
              </Link>
            );
          })}
        </div>

        {/* Compliance Footer & Sign Out */}
        <div className="pt-4 border-t border-white/10 mt-auto space-y-3">
          <button
            onClick={() => {
              closeMobileMenu();
              logoutUser();
            }}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold bg-rose-500/10 border border-rose-500/25 text-rose-300 hover:text-white transition-colors min-h-[44px]"
          >
            <div className="flex items-center space-x-2.5">
              <LogOut className="w-4 h-4 text-rose-400" />
              <span>Sign Out ({currentUser?.name || "Director"})</span>
            </div>
          </button>

          <div className="flex items-center space-x-2 text-[11px] text-neutral-400 font-mono px-1">
            <ShieldCheck className="w-4 h-4 text-white" />
            <span>HMRC MTD & FRS 102/105</span>
          </div>
        </div>
      </div>
    </div>
  );
}
