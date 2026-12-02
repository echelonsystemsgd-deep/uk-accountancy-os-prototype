"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useAccounting } from "@/lib/store";
import { formatGBP } from "@/lib/accounting/doubleEntryEngine";
import { WfhUtilityConfig } from "@/lib/types/accounting";
import {
  Clock,
  Play,
  Square,
  Zap,
  Car,
  Trash2,
  Plus,
  ShieldCheck,
  ArrowUpRight,
  Sparkles,
  Home,
} from "lucide-react";

const DEFAULT_UTILITIES: WfhUtilityConfig = {
  totalRooms: 4,
  businessRooms: 1,
  businessTimePercent: 50,
  monthlyElectricity: 0,
  monthlyGas: 0,
  monthlyWater: 0,
  monthlyCouncilTax: 0,
  monthlyRentOrMortgageInterest: 0,
  monthlyBroadband: 0,
  broadbandBusinessPercent: 50,
  monthlyMobile: 0,
  mobileBusinessPercent: 50,
};

export default function AllowancesClient() {
  const {
    activeEntity,
    wfhSessions,
    addWfhSession,
    deleteWfhSession,
    wfhUtilitiesByEntity,
    updateWfhUtilities,
    mileageTrips,
    addMileageTrip,
    deleteMileageTrip,
  } = useAccounting();

  const isSpv = activeEntity.entityType === "spv_property";
  const isSoleTrader =
    !isSpv &&
    (activeEntity.companyNumber.toUpperCase().includes("SOLE") ||
      (!activeEntity.legalName.toUpperCase().includes("LIMITED") &&
        !activeEntity.legalName.toUpperCase().includes("LTD")));

  const entitySessions = wfhSessions.filter((s) => s.entityId === activeEntity.id);
  const entityTrips = mileageTrips.filter((t) => t.entityId === activeEntity.id);
  const utilities: WfhUtilityConfig = {
    ...DEFAULT_UTILITIES,
    ...(wfhUtilitiesByEntity[activeEntity.id] || {}),
  };

  // Live WFH Stopwatch
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerStartedAt, setTimerStartedAt] = useState<Date | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [sessionNote, setSessionNote] = useState("");

  // Manual WFH Session Form
  const [manualDate, setManualDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [manualStart, setManualStart] = useState("09:00");
  const [manualEnd, setManualEnd] = useState("17:00");
  const [manualNote, setManualNote] = useState("");

  // Mileage Form
  const [tripDate, setTripDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [fromLoc, setFromLoc] = useState("");
  const [toLoc, setToLoc] = useState("");
  const [tripPurpose, setTripPurpose] = useState("");
  const [vehicleType, setVehicleType] = useState<"car_van" | "motorcycle">("car_van");
  const [miles, setMiles] = useState("");

  useEffect(() => {
    if (!timerRunning || !timerStartedAt) return;
    const id = setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - timerStartedAt.getTime()) / 1000));
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, timerStartedAt]);

  const handleStartTimer = () => {
    setTimerStartedAt(new Date());
    setElapsedSec(0);
    setTimerRunning(true);
  };

  const handleStopTimer = () => {
    if (!timerStartedAt) return;
    const end = new Date();
    const hours = Math.max(0.25, Number(((end.getTime() - timerStartedAt.getTime()) / 3600000).toFixed(2)));
    const fmt = (d: Date) => d.toTimeString().slice(0, 5);
    addWfhSession({
      entityId: activeEntity.id,
      date: end.toISOString().split("T")[0],
      startTime: fmt(timerStartedAt),
      endTime: fmt(end),
      hours,
      note: sessionNote.trim() || "Home office business operations",
    });
    setTimerRunning(false);
    setTimerStartedAt(null);
    setElapsedSec(0);
    setSessionNote("");
  };

  const handleAddManualSession = (e: React.FormEvent) => {
    e.preventDefault();
    const [sh, sm] = manualStart.split(":").map(Number);
    const [eh, em] = manualEnd.split(":").map(Number);
    let diffMins = eh * 60 + em - (sh * 60 + sm);
    if (diffMins <= 0) diffMins = 60;
    const hours = Number((diffMins / 60).toFixed(2));
    addWfhSession({
      entityId: activeEntity.id,
      date: manualDate,
      startTime: manualStart,
      endTime: manualEnd,
      hours,
      note: manualNote.trim() || "Home office work session",
    });
    setManualNote("");
  };

  const handleAddTrip = (e: React.FormEvent) => {
    e.preventDefault();
    const m = parseFloat(miles);
    if (!fromLoc.trim() || !toLoc.trim() || isNaN(m) || m <= 0) return;
    addMileageTrip({
      entityId: activeEntity.id,
      date: tripDate,
      fromLocation: fromLoc.trim(),
      toLocation: toLoc.trim(),
      purpose: tripPurpose.trim() || (isSpv ? "Property inspection / maintenance" : "Client business travel"),
      vehicleType,
      miles: m,
    });
    setFromLoc("");
    setToLoc("");
    setTripPurpose("");
    setMiles("");
  };

  // Live GOV.UK WFH Calculations (Accrued Monthly Tiers + Simplified Flat Rate vs Actual Utility Apportionment)
  const wfhStats = useMemo(() => {
    const hoursByMonth: Record<string, number> = {};
    entitySessions.forEach((s) => {
      const ym = s.date.slice(0, 7);
      hoursByMonth[ym] = (hoursByMonth[ym] || 0) + s.hours;
    });
    const monthKeys = Object.keys(hoursByMonth).sort();
    const totalLoggedHours = entitySessions.reduce((sum, s) => sum + s.hours, 0);

    // Sum exact GOV.UK flat rate for every logged month (25-50h £10, 51-100h £18, 101+h £26)
    let accruedFlatToDate = 0;
    let qualifyingMonths = 0;
    for (const ym of monthKeys) {
      const hrs = hoursByMonth[ym];
      const tier = isSoleTrader
        ? hrs >= 101
          ? 26
          : hrs >= 51
          ? 18
          : hrs >= 25
          ? 10
          : 0
        : 26;
      if (tier > 0) qualifyingMonths++;
      accruedFlatToDate += tier;
    }

    const avgMonthlyHours =
      monthKeys.length > 0 ? totalLoggedHours / monthKeys.length : 0;

    const flatRateMonthly = isSoleTrader
      ? avgMonthlyHours >= 101
        ? 26
        : avgMonthlyHours >= 51
        ? 18
        : avgMonthlyHours >= 25
        ? 10
        : 0
      : 26;

    const broadbandMonthlyClaim =
      (utilities.monthlyBroadband * (utilities.broadbandBusinessPercent || 0)) / 100;
    const mobileMonthlyClaim =
      (utilities.monthlyMobile * (utilities.mobileBusinessPercent || 0)) / 100;

    // Simplified total = Flat rate + separate broadband & mobile business %
    const simplifiedAnnual = Number(
      ((flatRateMonthly + broadbandMonthlyClaim + mobileMonthlyClaim) * 12).toFixed(2)
    );

    // Actual Apportionment = (Household Bills * (businessRooms / totalRooms) * businessTime%) + broadband% + mobile%
    const roomRatio =
      utilities.totalRooms > 0
        ? Math.min(1, (utilities.businessRooms || 1) / utilities.totalRooms)
        : 0.25;
    const timeRatio = Math.min(1, Math.max(0, (utilities.businessTimePercent || 0) / 100));
    const householdMonthly =
      (utilities.monthlyElectricity || 0) +
      (utilities.monthlyGas || 0) +
      (utilities.monthlyWater || 0) +
      (utilities.monthlyCouncilTax || 0) +
      (utilities.monthlyRentOrMortgageInterest || 0);
    const actualMonthly =
      householdMonthly * roomRatio * timeRatio + broadbandMonthlyClaim + mobileMonthlyClaim;
    const actualAnnual = Number((actualMonthly * 12).toFixed(2));

    const bestMethod =
      actualAnnual > simplifiedAnnual
        ? "Actual Utility & Room Apportionment"
        : isSoleTrader
        ? "GOV.UK Simplified Flat Rate + Broadband/Mobile"
        : "Director Homeworking (£6/wk) + Broadband/Mobile";
    const bestAnnualClaim = Math.max(simplifiedAnnual, actualAnnual);

    return {
      monthHours: Number(avgMonthlyHours.toFixed(1)),
      totalLoggedHours: Number(totalLoggedHours.toFixed(1)),
      qualifyingMonths,
      accruedFlatToDate: Number(accruedFlatToDate.toFixed(2)),
      flatRateMonthly,
      simplifiedAnnual,
      actualAnnual,
      bestMethod,
      bestAnnualClaim,
    };
  }, [entitySessions, utilities, isSoleTrader]);

  const totalMiles = entityTrips.reduce((s, t) => s + t.miles, 0);
  const totalMileageClaim = Number(
    entityTrips.reduce((s, t) => s + t.claimAmount, 0).toFixed(2)
  );
  const combinedAnnualDeductions = Number(
    (wfhStats.bestAnnualClaim + totalMileageClaim).toFixed(2)
  );

  const formatTimer = (sec: number) => {
    const h = String(Math.floor(sec / 3600)).padStart(2, "0");
    const m = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${h}:${m}:${s}`;
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Banner */}
      <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-5 sm:p-6 rounded-2xl bg-[#0c0c0c] border border-white/10 hud-panel">
        <span className="hud-bracket hud-bracket-tl" />
        <span className="hud-bracket hud-bracket-tr" />
        <span className="hud-bracket hud-bracket-bl" />
        <span className="hud-bracket hud-bracket-br" />
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              GOV.UK 2026/27 Allowable Expense Trackers
            </span>
            <span className="text-xs text-neutral-400 font-mono">
              {isSpv ? "Property SPV Deductions" : isSoleTrader ? "SA103F Cash Basis" : "CT600 Deductions"}
            </span>
          </div>
          <h1 className="text-xl sm:text-3xl font-cinzel font-bold tracking-tight text-white mt-1.5">
            WFH, Electricity &amp; Mileage Trackers
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            Contemporaneous HMRC audit logs for {activeEntity.name} — automatically included in your Accountant Verification Pack PDF.
          </p>
        </div>

        <div className="flex flex-col sm:items-end gap-1 pt-3 lg:pt-0 border-t border-white/10 lg:border-t-0">
          <span className="text-[10px] font-mono uppercase text-neutral-400">
            Total Claimable Annual Reliefs
          </span>
          <span className="text-2xl sm:text-3xl font-bold font-mono text-emerald-400">
            {formatGBP(combinedAnnualDeductions)}
          </span>
          <span className="text-[10px] font-mono text-neutral-500">
            WFH: {formatGBP(wfhStats.bestAnnualClaim)} • Mileage: {formatGBP(totalMileageClaim)}
          </span>
        </div>
      </div>

      {/* SECTION 1: WORK FROM HOME TIME TRACKER + ELECTRICITY / UTILITY APPORTIONMENT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Live Stopwatch & Session Log */}
        <div className="lg:col-span-6 p-5 rounded-2xl bg-[#0c0c0c] border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-400" />
                <span>Work-From-Home Time Tracker</span>
              </h2>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                {isSoleTrader
                  ? "Proves GOV.UK tiers: 25–50h (£10/mo), 51–100h (£18/mo), 101+h (£26/mo)"
                  : "Proves regular director homeworking (£6/week = £312/yr flat rate)"}
              </p>
            </div>
            <div className="text-right font-mono">
              <div className="text-[10px] text-neutral-400 uppercase">
                {wfhStats.qualifyingMonths} Qualifying Months
              </div>
              <div className="text-base font-bold text-emerald-400">
                {wfhStats.totalLoggedHours.toLocaleString()} hrs ({formatGBP(wfhStats.accruedFlatToDate)} accrued)
              </div>
            </div>
          </div>

          {/* Live Start / Stop Timer */}
          <div className="p-4 rounded-xl bg-[#111916] border border-emerald-500/25 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase text-emerald-400">
                {timerRunning ? "● Session Recording" : "Live Work Timer"}
              </span>
              <span className="text-xl font-mono font-bold text-white">
                {formatTimer(elapsedSec)}
              </span>
            </div>
            <input
              type="text"
              value={sessionNote}
              onChange={(e) => setSessionNote(e.target.value)}
              placeholder="What are you working on? (e.g. Client automation build, bookkeeping)"
              className="w-full px-3 py-2 rounded-lg bg-black border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500/50"
            />
            {!timerRunning ? (
              <button
                onClick={handleStartTimer}
                className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold inline-flex items-center justify-center gap-1.5 min-h-[42px]"
              >
                <Play className="w-4 h-4" />
                <span>Start Work Session</span>
              </button>
            ) : (
              <button
                onClick={handleStopTimer}
                className="w-full py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 min-h-[42px]"
              >
                <Square className="w-4 h-4" />
                <span>Stop &amp; Save Session</span>
              </button>
            )}
          </div>

          {/* Manual Past Session Entry */}
          <form onSubmit={handleAddManualSession} className="space-y-2.5 pt-2 border-t border-white/10">
            <div className="text-[10px] font-mono uppercase text-neutral-400">Log Past Session Manually</div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="date"
                value={manualDate}
                onChange={(e) => setManualDate(e.target.value)}
                className="px-2.5 py-2 rounded-lg bg-black border border-white/10 text-xs text-white font-mono"
              />
              <input
                type="time"
                value={manualStart}
                onChange={(e) => setManualStart(e.target.value)}
                className="px-2.5 py-2 rounded-lg bg-black border border-white/10 text-xs text-white font-mono"
              />
              <input
                type="time"
                value={manualEnd}
                onChange={(e) => setManualEnd(e.target.value)}
                className="px-2.5 py-2 rounded-lg bg-black border border-white/10 text-xs text-white font-mono"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={manualNote}
                onChange={(e) => setManualNote(e.target.value)}
                placeholder="Work note (optional)"
                className="flex-1 px-3 py-2 rounded-lg bg-black border border-white/10 text-xs text-white"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-lg bg-white text-black font-semibold text-xs hover:bg-neutral-200 inline-flex items-center gap-1 min-h-[38px]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Log</span>
              </button>
            </div>
          </form>

          {/* Session Log List */}
          <div className="space-y-2 max-h-56 overflow-y-auto pt-2">
            {entitySessions.length === 0 ? (
              <div className="p-4 text-center text-xs text-neutral-500 font-mono rounded-xl border border-white/5">
                No home office sessions logged yet. Start the timer or log a past day above.
              </div>
            ) : (
              entitySessions.map((s) => (
                <div
                  key={s.id}
                  className="p-3 rounded-xl bg-white/[0.02] border border-white/10 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-[11px] text-emerald-400">
                      {s.date} &bull; {s.startTime}–{s.endTime} ({s.hours} hrs)
                    </div>
                    <div className="text-white truncate">{s.note}</div>
                  </div>
                  <button
                    onClick={() => deleteWfhSession(s.id)}
                    aria-label={`Delete WFH session ${s.date}`}
                    className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 flex-shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Electricity, Gas, Broadband & Actual vs Simplified Comparator */}
        <div className="lg:col-span-6 p-5 rounded-2xl bg-[#0c0c0c] border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Electricity, Utilities &amp; Broadband Calculator</span>
              </h2>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                Compares GOV.UK Simplified Flat Rate vs Actual Household Utility Apportionment
              </p>
            </div>
            <a
              href="https://www.gov.uk/simpler-income-tax-simplified-expenses/working-from-home"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] font-mono text-sky-400 hover:text-sky-300 inline-flex items-center gap-1"
            >
              <span>GOV.UK</span>
              <ArrowUpRight className="w-3 h-3" />
            </a>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-xs">
            <div>
              <label className="block text-[10px] font-mono text-neutral-400 mb-1">Total Rooms</label>
              <input
                type="number"
                min={1}
                value={utilities.totalRooms}
                onChange={(e) => updateWfhUtilities(activeEntity.id, { totalRooms: Number(e.target.value) || 1 })}
                className="w-full px-2.5 py-2 rounded-lg bg-[#16231d] border border-white/10 text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono text-neutral-400 mb-1">Office Rooms</label>
              <input
                type="number"
                min={1}
                value={utilities.businessRooms}
                onChange={(e) => updateWfhUtilities(activeEntity.id, { businessRooms: Number(e.target.value) || 1 })}
                className="w-full px-2.5 py-2 rounded-lg bg-[#16231d] border border-white/10 text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono text-neutral-400 mb-1">Work Time %</label>
              <input
                type="number"
                min={0}
                max={100}
                value={utilities.businessTimePercent}
                onChange={(e) => updateWfhUtilities(activeEntity.id, { businessTimePercent: Number(e.target.value) || 0 })}
                className="w-full px-2.5 py-2 rounded-lg bg-[#16231d] border border-white/10 text-white font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
            {[
              { key: "monthlyElectricity", label: "Electricity (£/mo)" },
              { key: "monthlyGas", label: "Gas / Heating (£/mo)" },
              { key: "monthlyWater", label: "Water (£/mo)" },
              { key: "monthlyCouncilTax", label: "Council Tax (£/mo)" },
              { key: "monthlyRentOrMortgageInterest", label: "Rent / Mortgage (£/mo)" },
              { key: "monthlyBroadband", label: "Broadband (£/mo)" },
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-[10px] font-mono text-neutral-400 mb-1">
                  {field.label}
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={(utilities as any)[field.key] || ""}
                  placeholder="0.00"
                  onChange={(e) =>
                    updateWfhUtilities(activeEntity.id, {
                      [field.key]: parseFloat(e.target.value) || 0,
                    } as Partial<WfhUtilityConfig>)
                  }
                  className="w-full px-2.5 py-2 rounded-lg bg-black border border-white/10 text-white font-mono"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div>
              <label className="block text-[10px] font-mono text-neutral-400 mb-1">
                Mobile Phone (£/mo)
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={utilities.monthlyMobile || ""}
                placeholder="0.00"
                onChange={(e) =>
                  updateWfhUtilities(activeEntity.id, { monthlyMobile: parseFloat(e.target.value) || 0 })
                }
                className="w-full px-2.5 py-2 rounded-lg bg-black border border-white/10 text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono text-neutral-400 mb-1">
                Broadband &amp; Mobile Biz %
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={utilities.broadbandBusinessPercent}
                onChange={(e) => {
                  const pct = Number(e.target.value) || 0;
                  updateWfhUtilities(activeEntity.id, {
                    broadbandBusinessPercent: pct,
                    mobileBusinessPercent: pct,
                  });
                }}
                className="w-full px-2.5 py-2 rounded-lg bg-black border border-white/10 text-white font-mono"
              />
            </div>
          </div>

          {/* Side-by-Side Optimal Comparison */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 font-mono">
              <div className="text-[10px] text-neutral-400 uppercase">Simplified Flat + Comms</div>
              <div className="text-lg font-bold text-white mt-0.5">
                {formatGBP(wfhStats.simplifiedAnnual)}/yr
              </div>
              <div className="text-[10px] text-neutral-500">
                Flat tier: £{wfhStats.flatRateMonthly}/mo
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 font-mono">
              <div className="text-[10px] text-neutral-400 uppercase">Actual Utility Split</div>
              <div className="text-lg font-bold text-white mt-0.5">
                {formatGBP(wfhStats.actualAnnual)}/yr
              </div>
              <div className="text-[10px] text-neutral-500">
                Room &times; Time % + Comms
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              <Sparkles className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <div>
                <div className="font-bold text-emerald-300">Recommended Legal Method</div>
                <div className="text-[11px] text-neutral-300">{wfhStats.bestMethod}</div>
              </div>
            </div>
            <div className="text-base font-mono font-bold text-emerald-400 whitespace-nowrap">
              {formatGBP(wfhStats.bestAnnualClaim)}/yr
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: 2026/27 HMRC BUSINESS MILEAGE TRACKER (55p / mile) */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[#0c0c0c] border border-white/10 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <Car className="w-4 h-4 text-emerald-400" />
              <span>
                {isSpv
                  ? "Property Inspection & Maintenance Mileage Log (55p/mile)"
                  : "HMRC 2026/27 Business Mileage Log (55p/mile)"}
              </span>
            </h2>
            <p className="text-xs text-neutral-400 mt-0.5">
              {isSpv
                ? "Claim 55p/mile tax-free from the SPV for property viewings, tenant check-ins, and B&Q/Screwfix maintenance runs (100% CT600 deductible)."
                : "GOV.UK 2026/27 Simplified Rate: 55p/mile first 10,000 miles (25p over 10k; 24p motorcycles) — covers fuel, insurance & wear."}
            </p>
          </div>
          <div className="text-left sm:text-right font-mono">
            <div className="text-[10px] text-neutral-400 uppercase">{totalMiles.toFixed(1)} Total Business Miles</div>
            <div className="text-lg font-bold text-emerald-400">{formatGBP(totalMileageClaim)}</div>
          </div>
        </div>

        <form onSubmit={handleAddTrip} className="grid grid-cols-1 sm:grid-cols-6 gap-2.5">
          <input
            type="date"
            value={tripDate}
            onChange={(e) => setTripDate(e.target.value)}
            className="px-3 py-2 rounded-xl bg-black border border-white/10 text-xs text-white font-mono"
          />
          <input
            type="text"
            required
            value={fromLoc}
            onChange={(e) => setFromLoc(e.target.value)}
            placeholder="From (e.g. Home Office)"
            className="px-3 py-2 rounded-xl bg-black border border-white/10 text-xs text-white"
          />
          <input
            type="text"
            required
            value={toLoc}
            onChange={(e) => setToLoc(e.target.value)}
            placeholder={isSpv ? "To (e.g. 14 High St / B&Q)" : "To (e.g. Client Site)"}
            className="px-3 py-2 rounded-xl bg-black border border-white/10 text-xs text-white"
          />
          <input
            type="text"
            value={tripPurpose}
            onChange={(e) => setTripPurpose(e.target.value)}
            placeholder="Business Purpose"
            className="px-3 py-2 rounded-xl bg-black border border-white/10 text-xs text-white"
          />
          <div className="flex gap-1.5">
            <input
              type="number"
              required
              min="0.1"
              step="0.1"
              value={miles}
              onChange={(e) => setMiles(e.target.value)}
              placeholder="Miles"
              className="w-full px-3 py-2 rounded-xl bg-black border border-white/10 text-xs text-white font-mono"
            />
            <select
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value as "car_van" | "motorcycle")}
              className="px-2 py-2 rounded-xl bg-black border border-white/10 text-[11px] text-white font-mono"
            >
              <option value="car_van">55p</option>
              <option value="motorcycle">24p</option>
            </select>
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs inline-flex items-center justify-center gap-1 min-h-[40px]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Trip</span>
          </button>
        </form>

        <div className="space-y-2">
          {entityTrips.length === 0 ? (
            <div className="p-6 text-center text-xs text-neutral-500 font-mono rounded-xl border border-white/5">
              No business journeys logged yet. Add a journey above to calculate your 2026/27 HMRC mileage claim.
            </div>
          ) : (
            entityTrips.map((t) => (
              <div
                key={t.id}
                className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="font-mono text-[11px] text-neutral-400">
                    {t.date} &bull; {t.miles} miles @ {t.ratePence}p/mile
                  </div>
                  <div className="font-semibold text-white">
                    {t.fromLocation} &rarr; {t.toLocation}
                  </div>
                  <div className="text-[11px] text-neutral-400">{t.purpose}</div>
                </div>
                <div className="flex items-center gap-3 self-end sm:self-center">
                  <span className="font-mono font-bold text-emerald-400 text-sm">
                    {formatGBP(t.claimAmount)}
                  </span>
                  <button
                    onClick={() => deleteMileageTrip(t.id)}
                    aria-label={`Delete mileage trip ${t.toLocation}`}
                    className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* GOV.UK Record-Keeping Note */}
      <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 flex items-start gap-3 text-xs text-neutral-400">
        <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-white">HMRC Audit Compliance:</strong> Keep digital copies of utility bills and mileage logs for at least 5 years after the 31 January Self Assessment deadline (6 years for Limited Companies). All figures logged here automatically flow into your 5-page Accountant Verification Pack PDF.
        </p>
      </div>
    </div>
  );
}
