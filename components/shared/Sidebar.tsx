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
  ArrowRightLeft,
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
  const { activeEntity } = useAccounting();
  const isSpv = activeEntity.entityType === "spv_property";

  const coreNav: NavItem[] = [
    { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { title: "Banking & Feeds", href: "/banking", icon: Landmark, badge: "Live" },
    { title: "Sales Invoices (AR)", href: "/sales", icon: Receipt },
    { title: "Supplier Bills (AP)", href: "/expenses", icon: CreditCard },
  ];

  const assetNav: NavItem[] = [
    { title: "Chart of Accounts", href: "/ledger", icon: BookOpen },
    { title: "Director Loan (DLA)", href: "/dla", icon: UserCheck },
    ...(isSpv
      ? [
          {
            title: "Property Portfolio",
            href: "/properties",
            icon: Building,
            badge: "SPV Hub",
          },
        ]
      : []),
  ];

  const statutoryNav: NavItem[] = [
    { title: "Financial Reports", href: "/reporting", icon: FileSpreadsheet },
    { title: "Tax & VAT Engine", href: "/tax", icon: Scale, badge: "MTD" },
    { title: "Tax & S24 Simulator", href: "/simulator", icon: Calculator, badge: "New" },
  ];

  const renderSection = (title: string, items: NavItem[]) => (
    <div className="mb-6">
      <div className="px-3 mb-2 text-[10px] font-mono uppercase tracking-widest text-neutral-400">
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
                  ? "bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 shadow-sm"
                  : "text-neutral-400 hover:text-white hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              {isActive && (
                <>
                  <span className="hud-bracket hud-bracket-tl !w-1 !h-1" />
                  <span className="hud-bracket hud-bracket-br !w-1 !h-1" />
                </>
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
                      ? "bg-emerald-400/20 text-emerald-300"
                      : "bg-white/5 text-neutral-400 border border-white/5"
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
      {renderSection("Core Operations", coreNav)}
      {renderSection("Ledgers & Assets", assetNav)}
      {renderSection("Statutory & Tax", statutoryNav)}

      {/* Footer System Status */}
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
      </div>
    </aside>
  );
}
