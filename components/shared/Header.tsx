"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useAccounting } from "@/lib/store";
import { EntityId } from "@/lib/types/accounting";
import CommandPalette from "@/components/ui/CommandPalette";
import EntityFormModal from "@/components/shared/EntityFormModal";
import {
  ChevronDown,
  Building2,
  Cpu,
  Menu,
  ShieldCheck,
  Check,
  Search,
  Command,
  Activity,
  Calculator,
  Globe,
  ArrowUpRight,
  LogOut,
  Plus,
  Trash2,
  Pencil,
} from "lucide-react";

export default function Header() {
  const { visibleEntities, isMasterAdmin, activeEntityId, activeEntity, switchEntity, deleteEntity, toggleMobileMenu, currentUser, logoutUser } = useAccounting();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [isNewEntityOpen, setIsNewEntityOpen] = useState(false);
  const [isEditEntityOpen, setIsEditEntityOpen] = useState(false);
  const [utcTime, setUtcTime] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Live UTC Clock for institutional ledger timestamps
  useEffect(() => {
    function updateClock() {
      const now = new Date();
      setUtcTime(
        now.toTimeString().split(" ")[0] + " UTC"
      );
    }
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  // Global Command Palette Shortcut (⌘K / Ctrl+K)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-black border-b border-white/[0.08] transition-all">
        <div className="w-full px-3 sm:px-4 lg:px-6 h-16 flex items-center justify-between gap-2">
          {/* Left: Brand & Sister Identity */}
          <div className="flex items-center gap-2 sm:gap-3 lg:gap-4 min-w-0">
            <button
              onClick={toggleMobileMenu}
              className="lg:hidden p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors flex-shrink-0 h-10 w-10 flex items-center justify-center"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link href="/dashboard" className="flex items-center gap-2 sm:gap-3 group min-w-0">
              <div className="relative w-8 h-8 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center text-white font-cinzel font-bold text-xs sm:text-sm tracking-wider group-hover:border-white/40 transition-all shadow-[0_0_12px_rgba(255,255,255,0.1)] flex-shrink-0">
                <span className="hud-bracket hud-bracket-tl !w-1.5 !h-1.5" />
                <span className="hud-bracket hud-bracket-br !w-1.5 !h-1.5" />
                MW
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs sm:text-sm font-cinzel font-bold tracking-wider text-white flex items-center gap-1.5 sm:gap-2">
                  <span className="hidden sm:inline">MERCIAN WEALTH</span>
                  <span className="sm:hidden font-cinzel text-[11px] font-bold tracking-widest">MERCIAN</span>
                  <span className="hidden sm:inline-block text-[9px] uppercase tracking-widest text-neutral-300 font-mono font-medium px-1.5 py-0.5 rounded bg-white/10 border border-white/20">
                    OS
                  </span>
                </span>
                <span className="hidden xl:block text-[10px] text-neutral-400 tracking-wider font-mono truncate">
                  sister platform &bull; mercianwealth.com
                </span>
              </div>
            </Link>
          </div>

          {/* Center: Command Palette Trigger & Entity Switcher */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
            {/* Quick Search / Command Trigger - Desktop */}
            <button
              onClick={() => setCommandPaletteOpen(true)}
              className="hidden md:flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-white/30 text-neutral-400 hover:text-white text-xs transition-all"
            >
              <Search className="w-3.5 h-3.5 text-neutral-300" />
              <span className="text-neutral-400 text-xs">Search...</span>
              <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-neutral-300 border border-white/10 ml-2">
                Ctrl K
              </kbd>
            </button>

            {/* Quick Search Trigger - Mobile */}
            <button
              onClick={() => setCommandPaletteOpen(true)}
              className="md:hidden p-2 rounded-xl bg-white/[0.04] border border-white/10 text-neutral-400 hover:text-white h-9 w-9 flex items-center justify-center transition-colors flex-shrink-0"
              aria-label="Search ledger"
            >
              <Search className="w-4 h-4 text-neutral-300" />
            </button>

            {/* Mobile Public Website Shortcut */}
            <Link
              href="/"
              className="lg:hidden flex items-center justify-center gap-1 px-2 sm:px-2.5 rounded-xl bg-sky-500/10 border border-sky-500/25 text-sky-400 text-xs font-mono h-9 min-w-[36px] flex-shrink-0"
              title="Return to Public Website"
              aria-label="Return to Public Website"
            >
              <Globe className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Site</span>
            </Link>

            {/* Global Multi-Entity Switcher */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 rounded-xl bg-[#0c0c0c] border border-white/15 hover:border-white/30 text-neutral-200 hover:text-white text-xs transition-all shadow-sm group max-w-[128px] sm:max-w-none h-9 sm:h-10"
                aria-expanded={dropdownOpen}
                aria-haspopup="menu"
              >
                <div className="w-5 h-5 rounded-md bg-white/10 flex items-center justify-center text-emerald-400 border border-white/20 flex-shrink-0">
                  {activeEntity.entityType === "spv_property" ? (
                    <Building2 className="w-3 h-3" />
                  ) : (
                    <Cpu className="w-3 h-3" />
                  )}
                </div>
                <div className="flex flex-col text-left min-w-0">
                  <span className="text-[9px] uppercase font-mono text-neutral-400 hidden sm:block leading-none mb-0.5">
                    Active Entity
                  </span>
                  <span className="font-medium text-[11px] sm:text-xs text-white max-w-[66px] sm:max-w-[160px] md:max-w-[220px] truncate leading-tight">
                    {activeEntity.name}
                  </span>
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-neutral-400 group-hover:text-white transition-transform duration-200 flex-shrink-0 ${
                    dropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Mobile Backdrop Scrim */}
              {dropdownOpen && (
                <div
                  onClick={() => setDropdownOpen(false)}
                  className="sm:hidden fixed inset-0 top-16 bg-black/70 backdrop-blur-sm z-40"
                  aria-hidden="true"
                />
              )}

              {/* Switcher Dropdown — Fixed directly below header on mobile, absolute on sm+ */}
              {dropdownOpen && (
                <div className="fixed top-[72px] left-3 right-3 sm:absolute sm:top-full sm:left-auto sm:right-0 sm:mt-2 sm:w-80 rounded-xl bg-[#0b0b0c] border border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.95)] p-2.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <span className="hud-bracket hud-bracket-tl" />
                  <span className="hud-bracket hud-bracket-tr" />
                  <span className="hud-bracket hud-bracket-bl" />
                  <span className="hud-bracket hud-bracket-br" />

                  <div className="px-3 py-2 text-[10px] font-mono uppercase tracking-wider text-neutral-400 border-b border-white/10 mb-1 flex items-center justify-between">
                    <span>{isMasterAdmin ? "Client Dashboards" : "Active Client Portal"}</span>
                    <span className="text-emerald-400">
                      {isMasterAdmin ? `${Object.keys(visibleEntities).length} Active` : "Isolated"}
                    </span>
                  </div>

                  <div className="max-h-60 overflow-y-auto space-y-1">
                    {Object.values(visibleEntities).map((entity) => {
                      const id = entity.id;
                      const isSelected = id === activeEntityId;
                      const canDelete = isMasterAdmin && Object.keys(visibleEntities).length > 1;

                      return (
                        <div
                          key={id}
                          className={`w-full rounded-lg flex items-center justify-between gap-1 transition-colors ${
                            isSelected
                              ? "bg-emerald-500/10 border border-emerald-500/30 text-white"
                              : "hover:bg-white/5 text-neutral-300 hover:text-white border border-transparent"
                          }`}
                        >
                          <button
                            onClick={() => {
                              switchEntity(id);
                              setDropdownOpen(false);
                            }}
                            className="flex-1 text-left p-2.5 flex items-start space-x-2.5 min-w-0"
                          >
                            <div
                              className={`w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5 ${
                                isSelected
                                  ? "bg-emerald-500/20 text-emerald-400"
                                  : "bg-white/5 text-neutral-400"
                              }`}
                            >
                              {entity.entityType === "spv_property" ? (
                                <Building2 className="w-4 h-4" />
                              ) : (
                                <Cpu className="w-4 h-4" />
                              )}
                            </div>
                            <div className="flex flex-col min-w-0">
                              <span className="text-xs font-semibold leading-tight truncate">
                                {entity.name}
                              </span>
                              <span className="text-[10px] text-neutral-400 mt-0.5 font-mono truncate">
                                Co: {entity.companyNumber} &bull;{" "}
                                {entity.entityType === "spv_property"
                                  ? "SPV Property"
                                  : "Trading"}
                              </span>
                            </div>
                          </button>
                          <div className="flex items-center gap-1 pr-2 flex-shrink-0">
                            {isSelected && (
                              <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                            )}
                            {canDelete && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteEntity(id);
                                }}
                                title={`Delete dashboard: ${entity.name}`}
                                aria-label={`Delete dashboard ${entity.name}`}
                                className="p-1.5 rounded-md bg-rose-500/10 hover:bg-rose-500/25 text-rose-400 border border-rose-500/20 transition-colors"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Edit Active Entity Details */}
                  <div className="pt-2 mt-2 border-t border-white/10 space-y-1.5">
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        setIsEditEntityOpen(true);
                      }}
                      className="w-full p-2.5 rounded-lg flex items-center justify-center gap-1.5 bg-white/5 hover:bg-white/10 text-neutral-200 hover:text-white border border-white/10 text-xs font-medium transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Edit Business &amp; Statutory Details</span>
                    </button>

                    {/* Create New Client Dashboard (Master Admin Only) */}
                    {isMasterAdmin && (
                      <button
                        onClick={() => {
                          setDropdownOpen(false);
                          setIsNewEntityOpen(true);
                        }}
                        className="w-full p-2.5 rounded-lg flex items-center justify-center gap-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-semibold transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Create New Dashboard</span>
                      </button>
                    )}
                  </div>

                  {/* Return to Public Website */}
                  <div className="pt-2 mt-2 border-t border-white/10 space-y-1">
                    <Link
                      href="/"
                      onClick={() => setDropdownOpen(false)}
                      className="w-full text-left p-2.5 rounded-lg flex items-center justify-between text-xs text-neutral-300 hover:text-white hover:bg-white/5 transition-colors group"
                    >
                      <div className="flex items-center space-x-2">
                        <Globe className="w-4 h-4 text-sky-400 group-hover:scale-110 transition-transform" />
                        <span className="font-medium">Return to Public Website</span>
                      </div>
                      <ArrowUpRight className="w-3.5 h-3.5 text-neutral-500 group-hover:text-white" />
                    </Link>

                    {/* Sovereign Sign Out */}
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        logoutUser();
                      }}
                      className="w-full text-left p-2.5 rounded-lg flex items-center justify-between text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors group"
                    >
                      <div className="flex items-center space-x-2">
                        <LogOut className="w-4 h-4 text-rose-400 group-hover:scale-110 transition-transform" />
                        <span className="font-medium">Sign Out ({currentUser?.name || "Director"})</span>
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Tactical Cerbo-Grade HUD Telemetry */}
          <div className="hidden lg:flex items-center space-x-2 xl:space-x-3 text-xs font-mono">
            {/* Live UTC Ticker */}
            <div className="px-2 py-1 rounded-lg bg-black/40 border border-white/10 text-neutral-400 flex items-center space-x-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>{utcTime || "UTC"}</span>
            </div>

            {/* Double-Entry Balanced Status */}
            <div className="flex items-center space-x-1.5 px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Activity className="w-3.5 h-3.5" />
              <span>DE: BALANCED</span>
            </div>

            {/* Public Website / Landing Page Link */}
            <Link
              href="/"
              className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/25 text-sky-300 hover:text-white transition-all shadow-sm"
              title="Return to Public Website & 3D Overview"
            >
              <Globe className="w-3.5 h-3.5 text-sky-400" />
              <span className="font-semibold">WEBSITE</span>
            </Link>

            {/* Statutory Compliance Badge - show only on xl+ */}
            <div className="hidden xl:flex items-center space-x-1 px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-neutral-400">
              <ShieldCheck className="w-3.5 h-3.5 text-neutral-400" />
              <span>HMRC MTD</span>
            </div>

            {/* Director Sign Out */}
            <button
              onClick={logoutUser}
              className="flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-300 hover:text-white transition-all shadow-sm"
              title="Sign Out of Private OS"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-400" />
              <span className="font-semibold">LOGOUT</span>
            </button>
          </div>
        </div>
      </header>

      {/* Global Command Palette Modal */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
      />

      {/* Create New Client Dashboard Modal */}
      <EntityFormModal
        isOpen={isNewEntityOpen}
        onClose={() => setIsNewEntityOpen(false)}
      />

      {/* Edit Active Entity Details Modal */}
      <EntityFormModal
        isOpen={isEditEntityOpen}
        onClose={() => setIsEditEntityOpen(false)}
        editingEntity={activeEntity}
      />
    </>
  );
}
