import { AccountingEntity, NominalAccount } from "@/lib/types/accounting";

export interface TaxOptimisationStrategy {
  id: string;
  title: string;
  hmrcRule: string;
  status: "active" | "opportunity" | "monitor";
  estimatedTaxSaved: number;
  summary: string;
}

export interface UKTaxOptimisationReport {
  isSoleTrader: boolean;
  taxableTurnover: number;
  allowableExpenses: number;
  nonTaxableOwnerTransfers: number;
  netTaxableProfit: number;
  effectiveDeductionUsed: number;
  useTradingAllowance: boolean;
  estimatedTaxDue: number;
  taxLabel: string;
  vatThresholdHeadroom: number;
  totalEstimatedSavings: number;
  strategies: TaxOptimisationStrategy[];
}

/**
 * Computes real, legal 2026/27 UK HMRC tax liabilities and allowable tax-saving
 * optimisations directly from the live double-entry nominal ledger.
 */
export function computeUKTaxOptimisation(
  entity: AccountingEntity,
  accounts: NominalAccount[],
  turnover: number,
  allowableExpenses: number
): UKTaxOptimisationReport {
  const isSoleTrader =
    entity.entityType !== "spv_property" &&
    (entity.companyNumber.toUpperCase().includes("SOLE") ||
      !entity.legalName.toUpperCase().includes("LIMITED") &&
      !entity.legalName.toUpperCase().includes("LTD"));

  const ownerTransfersBal = Math.abs(
    accounts.find((a) => a.code === "3200")?.balance || 0
  );
  const fuelExpenses = Math.abs(
    accounts.find((a) => a.code === "7050")?.balance || 0
  );
  const charityDonations = Math.abs(
    accounts.find((a) => a.code === "7070")?.balance || 0
  );
  const hardwareAssets = Math.abs(
    accounts.find((a) => a.code === "1050")?.balance || 0
  );

  // 1. Trading Allowance (£1,000) vs Actual Allowable Expenses (Sole Traders)
  const useTradingAllowance = isSoleTrader && turnover > 0 && allowableExpenses < 1000;
  const effectiveDeductionUsed = useTradingAllowance
    ? Math.min(1000, turnover)
    : allowableExpenses;

  const netTaxableProfit = Math.max(0, Number((turnover - effectiveDeductionUsed).toFixed(2)));

  // 2. Real UK Tax Estimation (2026/27 HMRC Thresholds)
  let estimatedTaxDue = 0;
  let taxLabel = "UK Corporation Tax (CT600 — 19% Small Profits)";

  if (isSoleTrader) {
    taxLabel = "UK Self Assessment Income Tax & Class 4 NI (2026/27)";
    // Personal Allowance £12,570 @ 0%; Basic Rate 20% (£12,571–£50,270); Higher 40% (>£50,270)
    // Class 4 NI: 6% between £12,570 and £50,270; 2% above £50,270
    if (netTaxableProfit > 12570) {
      const basicBand = Math.min(netTaxableProfit, 50270) - 12570;
      const higherBand = Math.max(0, netTaxableProfit - 50270);
      const incomeTax = basicBand * 0.2 + higherBand * 0.4;
      const class4NI = basicBand * 0.06 + higherBand * 0.02;
      estimatedTaxDue = Number((incomeTax + class4NI).toFixed(2));
    }
  } else {
    // Limited Company CT600 (19% <= £50k, Marginal Relief £50k-£250k, 25% > £250k)
    if (netTaxableProfit <= 50000) {
      estimatedTaxDue = Number((netTaxableProfit * 0.19).toFixed(2));
    } else if (netTaxableProfit <= 250000) {
      const marginalRelief = (3 / 200) * (250000 - netTaxableProfit);
      estimatedTaxDue = Number(Math.max(0, netTaxableProfit * 0.25 - marginalRelief).toFixed(2));
    } else {
      estimatedTaxDue = Number((netTaxableProfit * 0.25).toFixed(2));
    }
  }

  const marginalRate = isSoleTrader ? 0.26 : 0.19;
  const vatThresholdHeadroom = Math.max(0, Number((90000 - turnover).toFixed(2)));

  const strategies: TaxOptimisationStrategy[] = [];

  // Strategy 1: Owner Transfers / Drawings Shield
  if (ownerTransfersBal > 0) {
    strategies.push({
      id: "owner_shield",
      title: "Non-Taxable Owner Transfers & Drawings Shield (Code 3200)",
      hmrcRule: "HMRC BIM / Capital Account Exclusion",
      status: "active",
      estimatedTaxSaved: Number((ownerTransfersBal * marginalRate).toFixed(2)),
      summary: `Excluded £${ownerTransfersBal.toFixed(2)} of personal/owner transfers & ATM withdrawals from taxable turnover so you are not taxed on your own money.`,
    });
  }

  // Strategy 2: Trading Allowance vs Actual Expenses (Sole Trader)
  if (isSoleTrader) {
    const extraAllowance = useTradingAllowance ? Math.max(0, Math.min(1000, turnover) - allowableExpenses) : 0;
    strategies.push({
      id: "trading_allowance",
      title: useTradingAllowance
        ? "£1,000 UK Trading Allowance Beats Actual Expenses"
        : "Actual Allowable Expenses Exceed £1,000 Trading Allowance",
      hmrcRule: "ITTOIA 2005 s.783A (£1,000 Trading Allowance)",
      status: useTradingAllowance ? "active" : "monitor",
      estimatedTaxSaved: Number((extraAllowance * marginalRate).toFixed(2)),
      summary: useTradingAllowance
        ? `Your logged expenses (£${allowableExpenses.toFixed(2)}) are below £1,000 — claiming HMRC's £1,000 Trading Allowance reduces taxable profit by an extra £${extraAllowance.toFixed(2)} with zero receipts required.`
        : `Your actual allowable business expenses (£${allowableExpenses.toFixed(2)}) exceed £1,000, so deducting actual expenses saves more tax than the flat allowance.`,
    });

    // Personal Allowance
    const paProtected = Math.min(12570, netTaxableProfit);
    strategies.push({
      id: "personal_allowance",
      title: "£12,570 UK Personal Allowance (0% Tax Band)",
      hmrcRule: "Income Tax Act 2007 (2026/27 Tax Year)",
      status: "active",
      estimatedTaxSaved: Number((paProtected * 0.2).toFixed(2)),
      summary:
        netTaxableProfit <= 12570
          ? `Your current net profit (£${netTaxableProfit.toFixed(2)}) sits inside the £12,570 tax-free Personal Allowance (assuming no other PAYE income uses it) — £0.00 Income Tax & Class 4 NI due.`
          : `First £12,570 of profit is sheltered at 0% Income Tax & 0% Class 4 NI.`,
    });
  }

  // Strategy 3: Home Office Flat Rate (£312/yr)
  strategies.push({
    id: "home_office",
    title: "Use of Home as Office Allowance (£312/yr Flat Rate)",
    hmrcRule: "HMRC Simplified Expenses / ITEPA s.316A",
    status: "opportunity",
    estimatedTaxSaved: Number((312 * marginalRate).toFixed(2)),
    summary:
      "Claim £6/week (£312/year) flat-rate home office deduction without apportioning household bills — or claim actual % of rent/utilities/broadband if higher.",
  });

  // Strategy 4: 45p/mile Business Mileage vs Actual Fuel
  strategies.push({
    id: "mileage_45p",
    title: "HMRC 45p/Mile Approved Business Mileage Rate",
    hmrcRule: "HMRC AMAP (45p/mile first 10,000 miles)",
    status: fuelExpenses > 0 ? "opportunity" : "monitor",
    estimatedTaxSaved: Number((450 * marginalRate).toFixed(2)),
    summary:
      fuelExpenses > 0
        ? `Detected £${fuelExpenses.toFixed(2)} in fuel receipts (Code 7050). Logging business miles at HMRC's 45p/mile rate (e.g. 1,000 business miles = £450 deduction) typically saves significantly more tax than fuel-only receipts.`
        : "Log business journeys in a mileage sheet to claim 45p/mile (first 10,000 miles) + 25p/mile thereafter.",
  });

  // Strategy 5: 100% Annual Investment Allowance (Equipment/Hardware)
  strategies.push({
    id: "aia_equipment",
    title: "100% Annual Investment Allowance (Laptops, AI Hardware & Desk)",
    hmrcRule: "CAA 2001 s.51A (AIA up to £1,000,000)",
    status: hardwareAssets > 0 ? "active" : "opportunity",
    estimatedTaxSaved: Number(((hardwareAssets || 1500) * marginalRate).toFixed(2)),
    summary:
      hardwareAssets > 0
        ? `£${hardwareAssets.toFixed(2)} of qualifying computing hardware (Code 1050) qualifies for 100% Year-1 deduction under AIA.`
        : "Any laptops, phones, monitors, or workstations purchased wholly for business are 100% deductible in Year 1 under AIA.",
  });

  // Strategy 6: VAT £90,000 Threshold Monitor
  if (!entity.vatRegistered) {
    strategies.push({
      id: "vat_headroom",
      title: "UK VAT Registration Threshold Headroom (£90,000)",
      hmrcRule: "VATA 1994 Schedule 1 (2026/27 Threshold)",
      status: "monitor",
      estimatedTaxSaved: 0,
      summary: `Not VAT registered. You have £${vatThresholdHeadroom.toLocaleString(undefined, { minimumFractionDigits: 2 })} of rolling 12-month turnover headroom before mandatory VAT registration — keeping client pricing 20% more competitive.`,
    });
  }

  // Strategy 7: Gift Aid / Charity Relief
  if (charityDonations > 0) {
    strategies.push({
      id: "gift_aid",
      title: "UK Charitable Donations & Gift Aid Relief (Code 7070)",
      hmrcRule: "CTA 2010 Part 6 / ITA 2007 s.414",
      status: "active",
      estimatedTaxSaved: Number((charityDonations * 0.2).toFixed(2)),
      summary: `Detected £${charityDonations.toFixed(2)} in charitable donations. Ensure Gift Aid declarations are recorded (extends basic-rate band for sole traders; 100% CT deductible for Ltd companies).`,
    });
  }

  const totalEstimatedSavings = Number(
    strategies
      .filter((s) => s.status === "active" || s.status === "opportunity")
      .reduce((acc, s) => acc + s.estimatedTaxSaved, 0)
      .toFixed(2)
  );

  return {
    isSoleTrader,
    taxableTurnover: turnover,
    allowableExpenses,
    nonTaxableOwnerTransfers: ownerTransfersBal,
    netTaxableProfit,
    effectiveDeductionUsed,
    useTradingAllowance,
    estimatedTaxDue,
    taxLabel,
    vatThresholdHeadroom,
    totalEstimatedSavings,
    strategies,
  };
}
