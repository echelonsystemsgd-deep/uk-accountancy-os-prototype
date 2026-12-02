"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAccounting } from "@/lib/store";
import {
  Search,
  LayoutDashboard,
  Landmark,
  Receipt,
  CreditCard,
  BookOpen,
  UserCheck,
  Building,
  FileSpreadsheet,
  FolderLock,
  Calculator,
  ArrowRight,
  Plus,
  Repeat,
  FileDown,
  X,
  Command,
  Globe,
} from "lucide-react";

interface CommandItem {
  id: string;
  title: string;
  category: "Navigation" | "Actions" | "Entities" | "HMRC & Tax";
  icon: React.ReactNode;
  action: () => void;
  shortcut?: string;
}

export default function CommandPalette({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const { activeEntityId, isMasterAdmin, switchEntity, showToast } = useAccounting();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery("");
      setSelectedIndex(0);
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [isOpen]);

  const commands: CommandItem[] = [
    {
      id: "nav-landing",
      title: "Public Website / 3D Landing Page",
      category: "Navigation",
      icon: <Globe className="w-4 h-4 text-sky-400" />,
      action: () => router.push("/"),
      shortcut: "HOME",
    },
    {
      id: "nav-dash",
      title: "Overview Dashboard",
      category: "Navigation",
      icon: <LayoutDashboard className="w-4 h-4 text-emerald-400" />,
      action: () => router.push("/dashboard"),
    },
    {
      id: "nav-banking",
      title: "Bank Treasury & Live Feeds",
      category: "Navigation",
      icon: <Landmark className="w-4 h-4 text-emerald-400" />,
      action: () => router.push("/banking"),
    },
    {
      id: "nav-sales",
      title: "Sales Invoices & Receivables",
      category: "Navigation",
      icon: <Receipt className="w-4 h-4 text-emerald-400" />,
      action: () => router.push("/sales"),
    },
    {
      id: "nav-expenses",
      title: "Bills & Expense Outflows",
      category: "Navigation",
      icon: <CreditCard className="w-4 h-4 text-emerald-400" />,
      action: () => router.push("/expenses"),
    },
    {
      id: "nav-vault",
      title: "Private Document Vault",
      category: "Navigation",
      icon: <FolderLock className="w-4 h-4 text-emerald-400" />,
      action: () => router.push("/vault"),
      shortcut: "VAULT",
    },
    {
      id: "nav-allowances",
      title: "WFH & Mileage Trackers (55p/mi)",
      category: "Navigation",
      icon: <Calculator className="w-4 h-4 text-emerald-400" />,
      action: () => router.push("/allowances"),
      shortcut: "WFH",
    },
    {
      id: "nav-properties",
      title: "SPV Property Portfolio Hub",
      category: "Navigation",
      icon: <Building className="w-4 h-4 text-emerald-400" />,
      action: () => router.push("/properties"),
    },
    {
      id: "nav-dla",
      title: "Director's Loan Account (DLA)",
      category: "Navigation",
      icon: <UserCheck className="w-4 h-4 text-emerald-400" />,
      action: () => router.push("/dla"),
    },
    {
      id: "nav-tax",
      title: "HMRC MTD VAT & Corporation Tax",
      category: "HMRC & Tax",
      icon: <FileSpreadsheet className="w-4 h-4 text-emerald-400" />,
      action: () => router.push("/tax"),
    },
    {
      id: "nav-ledger",
      title: "General Ledger & Trial Balance",
      category: "Navigation",
      icon: <BookOpen className="w-4 h-4 text-emerald-400" />,
      action: () => router.push("/ledger"),
    },
    {
      id: "act-new-invoice",
      title: "Create New Sales Invoice",
      category: "Actions",
      icon: <Plus className="w-4 h-4 text-emerald-400" />,
      action: () => router.push("/sales"),
      shortcut: "INV",
    },
    {
      id: "act-new-bill",
      title: "Record Operating Expense / Bill",
      category: "Actions",
      icon: <Plus className="w-4 h-4 text-amber-400" />,
      action: () => router.push("/expenses"),
      shortcut: "EXP",
    },
    ...(isMasterAdmin
      ? ([
          {
            id: "ent-spv",
            title: "Switch to Sukhpreet Kaur Legacy Wealth (SPV)",
            category: "Entities",
            icon: <Building className="w-4 h-4 text-emerald-400" />,
            action: () => {
              switchEntity("legacy_wealth");
              showToast("Switched context to Sukhpreet Kaur Legacy Wealth Limited", "success");
            },
          },
          {
            id: "ent-mwa",
            title: "Switch to Mercian Wealth Automation (Sole Trader)",
            category: "Entities",
            icon: <Repeat className="w-4 h-4 text-emerald-400" />,
            action: () => {
              switchEntity("mercian_automation");
              showToast("Switched context to Mercian Wealth Automation", "success");
            },
          },
        ] as CommandItem[])
      : []),
  ];

  const filtered = query.trim()
    ? commands.filter(
        (c) =>
          c.title.toLowerCase().includes(query.toLowerCase()) ||
          c.category.toLowerCase().includes(query.toLowerCase())
      )
    : commands;

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (!isOpen) return;

      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % filtered.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      } else if (e.key === "Enter" && filtered[selectedIndex]) {
        e.preventDefault();
        filtered[selectedIndex].action();
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, filtered, selectedIndex, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-8 sm:pt-24 px-3 sm:px-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150 safe-area-pt">
      <div
        className="relative w-full max-w-xl rounded-2xl bg-[#0c0c0c] border border-white/15 shadow-2xl overflow-hidden hud-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="hud-bracket hud-bracket-tl" />
        <div className="hud-bracket hud-bracket-tr" />
        <div className="hud-bracket hud-bracket-bl" />
        <div className="hud-bracket hud-bracket-br" />

        {/* Input Bar */}
        <div className="flex items-center px-4 py-2.5 sm:py-3.5 border-b border-white/10">
          <Search className="w-4 h-4 text-emerald-400 mr-3 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Type a command, route, or accounting action..."
            className="w-full bg-transparent text-base sm:text-sm text-white placeholder-neutral-500 focus:outline-none font-sans py-1"
          />
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-white/5 transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
            aria-label="Close search"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-[60vh] sm:max-h-80 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-xs text-neutral-500 font-mono">
              No matching ledger commands or modules found.
            </div>
          ) : (
            filtered.map((item, index) => {
              const isSelected = index === selectedIndex;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    item.action();
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-colors text-xs ${
                    isSelected
                      ? "bg-emerald-500/15 text-white border border-emerald-500/30"
                      : "text-neutral-300 hover:bg-white/5 border border-transparent"
                  }`}
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <div
                      className={`p-1.5 rounded-lg ${
                        isSelected
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-white/5 text-neutral-400"
                      }`}
                    >
                      {item.icon}
                    </div>
                    <div className="truncate">
                      <span className="font-medium">{item.title}</span>
                      <span className="text-[10px] text-neutral-500 font-mono ml-2">
                        {item.category}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    {item.shortcut && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-neutral-400">
                        {item.shortcut}
                      </span>
                    )}
                    {isSelected && (
                      <ArrowRight className="w-3.5 h-3.5 text-emerald-400 animate-in fade-in" />
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Navigation Hints */}
        <div className="px-4 py-2.5 bg-black border-t border-white/5 flex items-center justify-between text-[11px] text-neutral-500 font-mono">
          <div className="flex items-center space-x-3">
            <span>&uarr;&darr; Navigate</span>
            <span>&crarr; Select</span>
            <span>ESC Close</span>
          </div>
          <span className="text-emerald-500 font-medium">Mercian Wealth OS</span>
        </div>
      </div>
    </div>
  );
}
