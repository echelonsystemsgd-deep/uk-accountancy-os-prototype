"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAccounting } from "@/lib/store";
import {
  LayoutDashboard,
  Landmark,
  Receipt,
  CreditCard,
  BookOpen,
  UserCheck,
  Building,
  FileSpreadsheet,
  Scale,
  Calculator,
  Globe,
  ArrowUpRight,
  Building2,
  Cpu,
  LogIn,
  LogOut,
} from "lucide-react";

interface NavItem {
  title: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
  onlyForSpv?: boolean;
}

export default function Sidebar() {
  const pathname = usePathname();
  const { activeEntity, currentUser, logoutUser } = useAccounting();
  const isSpv = activeEntity.entityType === "spv_property";
  const isSoleTrader =
    !isSpv &&
    (activeEntity.companyNumber.toUpperCase().includes("SOLE") ||
      (!activeEntity.legalName.toUpperCase().includes("LIMITED") &&
        !activeEntity.legalName.toUpperCase().includes("LTD")));

  const coreNav: NavItem[] = [
    { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { title: "Banking & Feeds", href: "/banking", icon: Landmark, badge: "Live" },
    { title: "Sales Invoices (AR)", href: "/sales", icon: Receipt },
    { title: "Supplier Bills (AP)", href: "/expenses", icon: CreditCard },
  ];

  const assetNav: NavItem[] = [
    { title: "Chart of Accounts", href: "/ledger", icon: BookOpen },
    {
      title: isSoleTrader ? "Owner Capital & Drawings" : "Director Loan (DLA)",
      href: "/dla",
      icon: UserCheck,
    },
    {
      title: "WFH & Mileage Trackers",
      href: "/allowances",
      icon: Calculator,
      badge: "55p",
    },
    ...(isSpv
      ? [
          {
            title: "Property Portfolio",
            href: "/properties",
            icon: Building,
            badge: "SPV Hub",
          },
          {
            title: "Document Vault",
            href: "/vault",
            icon: FileSpreadsheet,
            badge: "Private",
          },
        ]
      : []),
  ];

  const statutoryNav: NavItem[] = [
    { title: "Financial Reports", href: "/reporting", icon: FileSpreadsheet },
    {
      title: isSoleTrader ? "Self Assessment & Tax" : "Tax & VAT Engine",
      href: "/tax",
      icon: Scale,
      badge: isSoleTrader ? "2026/27" : "MTD",
    },
  ];

  const renderSection = (title: string, items: NavItem[]) => (
    <div className="mb-6">
      <div className="px-3 mb-2 text-[10px] font-mono uppercase tracking-widest text-neutral-400 font-semibold">
        {title}
      </div>
      <div className="space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all group ${
                isActive
                  ? "bg-white/10 border border-white/20 text-white shadow-sm font-semibold"
                  : "text-neutral-400 hover:text-white hover:bg-white/[0.05] border border-transparent"
              }`}
            >
              {isActive && (
                <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
              )}
              <div className="flex items-center space-x-2.5">
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive ? "text-emerald-400" : "text-neutral-400 group-hover:text-white"
                  }`}
                />
                <span>{item.title}</span>
              </div>

              {item.badge && (
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                    isActive
                      ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold"
                      : "bg-white/5 text-neutral-400 border border-white/10"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );

  return (
    <aside className="hidden lg:flex flex-col w-64 h-[calc(100vh-4rem)] sticky top-16 bg-black border-r border-white/[0.08] p-4 select-none overflow-y-auto">
      {/* 1. Return to Public Website Card */}
      <div className="mb-3">
        <Link
          href="/"
          className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium text-neutral-200 hover:text-white bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/25 hover:border-sky-500/40 transition-all group shadow-sm"
          title="Return to Public 3D Overview & Landing Page"
        >
          <div className="flex items-center space-x-2.5">
            <Globe className="w-4 h-4 text-sky-400 group-hover:scale-110 transition-transform" />
            <span className="font-semibold text-sky-300 group-hover:text-white">Public Website</span>
          </div>
          <ArrowUpRight className="w-3.5 h-3.5 text-sky-400 group-hover:text-white transition-colors" />
        </Link>
      </div>

      {/* 2. Active Entity Context Card */}
      <div className="mb-5 p-3 rounded-xl bg-white/[0.03] border border-white/[0.08]">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[9px] font-mono uppercase tracking-wider text-neutral-400">
            Active Ledger
          </span>
          <span className="inline-flex items-center gap-1 text-[9px] font-mono text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>ONLINE</span>
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 rounded-md bg-white/10 flex items-center justify-center text-white flex-shrink-0">
            {isSpv ? <Building2 className="w-3.5 h-3.5" /> : <Cpu className="w-3.5 h-3.5" />}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate">
              {activeEntity.name}
            </div>
            <div className="text-[10px] font-mono text-neutral-400 truncate">
              Co: {activeEntity.companyNumber}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Navigation Sections */}
      {renderSection("Core Operations", coreNav)}
      {renderSection("Ledgers & Assets", assetNav)}
      {renderSection("Statutory & Tax", statutoryNav)}

      {/* 4. Footer System Status & Portal Access */}
      <div className="mt-auto pt-4 border-t border-white/[0.08] flex flex-col space-y-2 text-[11px] text-neutral-400">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase">Engine Status</span>
          <span className="flex items-center space-x-1.5 text-emerald-400 font-mono text-[10px]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>OPERATIONAL</span>
          </span>
        </div>
        <div className="text-[10px] text-neutral-400 leading-tight">
          Double-Entry Balanced • Sub-300ms
        </div>
        <div className="pt-2">
          <button
            onClick={() => {
              logoutUser();
              window.location.href = "/login";
            }}
            className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-[10px] font-mono text-rose-300 hover:text-white transition-colors"
          >
            <span className="flex items-center gap-1.5 truncate">
              <LogOut className="w-3 h-3 text-rose-400 flex-shrink-0" />
              <span className="truncate">Sign Out ({currentUser?.name?.split(" ")[0] || "Director"})</span>
            </span>
            <ArrowUpRight className="w-3 h-3 flex-shrink-0" />
          </button>
        </div>
      </div>
    </aside>
  );
}
