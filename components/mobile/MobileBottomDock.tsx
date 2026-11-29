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
  Menu,
} from "lucide-react";

export default function MobileBottomDock() {
  const pathname = usePathname();
  const { toggleMobileMenu } = useAccounting();

  const dockItems = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Banking", href: "/banking", icon: Landmark },
    { label: "Invoices", href: "/sales", icon: Receipt },
    { label: "Bills", href: "/expenses", icon: CreditCard },
  ];

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-black/95 backdrop-blur-xl border-t border-white/10 px-2 py-1.5 safe-area-pb">
      <div className="grid grid-cols-5 gap-1 items-center max-w-md mx-auto">
        {dockItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[10px] transition-all min-h-[44px] ${
                isActive
                  ? "text-white font-semibold"
                  : "text-neutral-400 hover:text-neutral-200"
              }`}
            >
              <div
                className={`p-1.5 rounded-lg mb-0.5 transition-colors ${
                  isActive ? "bg-white/15 text-white border border-white/20" : ""
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}

        {/* Menu / Drawer Trigger */}
        <button
          onClick={toggleMobileMenu}
          className="flex flex-col items-center justify-center py-1 px-1 rounded-xl text-[10px] text-neutral-400 hover:text-white"
        >
          <div className="p-1 rounded-lg mb-0.5">
            <Menu className="w-4 h-4" />
          </div>
          <span>More</span>
        </button>
      </div>
    </div>
  );
}
