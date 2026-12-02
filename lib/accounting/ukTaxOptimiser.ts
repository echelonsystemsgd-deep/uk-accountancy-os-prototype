import { AccountingEntity, NominalAccount } from "@/lib/types/accounting";

export interface TaxOptimisationStrategy {
  id: string;
  title: string;
  hmrcRule: string;
  govUrl: string;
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
  incomeTaxDue: number;
  class4NiDue: number;
  estimatedTaxDue: number;
  effectiveRate: number;
  taxLabel: string;
  vatThresholdHeadroom: number;
  mtdItsaStatus: string;
  totalEstimatedSavings: number;
  strategies: TaxOptimisationStrategy[];
}

/**
 * Exact 2026/27 UK Income Tax & Class 4 NIC calculation (England, Wales & NI)
 * Source: https://www.gov.uk/income-tax-rates & https://www.gov.uk/self-employed-national-insurance-rates
 * - Personal Allowance: £12,570 (tapers £1 per £2 above £100,000; £0 at £125,140)
 * - Basic Rate 20%: £12,571 to £50,270 (basic band width £37,700)
 * - Higher Rate 40%: £50,271 to £125,140
 * - Additional Rate 45%: over £125,140
 * - Class 4 NI: 6% (£12,570–£50,270) + 2% (>£50,270); Class 2 compulsory payment abolished (SPT £7,105 gives State Pension credit)
 */
export function computeSelfAssessment2026(netProfit: number): {
  personalAllowance: number;
  incomeTax: number;
  class4NI: number;
  totalTax: number;
} {
  const profit = Math.max(0, netProfit);
  const paReduction = profit > 100000 ? Math.floor((profit - 100000) / 2) : 0;
  const personalAllowance = Math.max(0, 12570 - paReduction);

  const taxableIncome = Math.max(0, profit - personalAllowance);
  const basicBand = Math.min(taxableIncome, 37700);
  const higherBand = Math.min(Math.max(0, taxableIncome - 37700), 125140 - 37700);
  const additionalBand = Math.max(0, profit - 125140);

  const incomeTax = Number((basicBand * 0.2 + higherBand * 0.4 + additionalBand * 0.45).toFixed(2));

  const niBasic = Math.max(0, Math.min(profit, 50270) - 12570);
  const niUpper = Math.max(0, profit - 50270);
  const class4NI = Number((niBasic * 0.06 + niUpper * 0.02).toFixed(2));

  return {
    personalAllowance,
    incomeTax,
    class4NI,
    totalTax: Number((incomeTax + class4NI).toFixed(2)),
  };
}

/**
 * Computes real, legal 2026/27 UK HMRC tax liabilities and allowable tax-saving
 * optimisations directly from the live double-entry nominal ledger using official GOV.UK rules.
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
      (!entity.legalName.toUpperCase().includes("LIMITED") &&
        !entity.legalName.toUpperCase().includes("LTD")));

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

  // 1. Trading Allowance (£1,000 for 2026/27; rising to £3,000 from April 2027) vs Actual Allowable Expenses
  const useTradingAllowance = isSoleTrader && turnover > 0 && allowableExpenses < 1000;
  const effectiveDeductionUsed = useTradingAllowance
    ? Math.min(1000, turnover)
    : allowableExpenses;

  const netTaxableProfit = Math.max(0, Number((turnover - effectiveDeductionUsed).toFixed(2)));

  // 2. Real 2026/27 UK Tax Estimation
  let incomeTaxDue = 0;
  let class4NiDue = 0;
  let estimatedTaxDue = 0;
  let taxLabel = "UK Corporation Tax (CT600 — 2026/27 Rates)";

  if (isSoleTrader) {
    taxLabel = "UK Self Assessment Income Tax & Class 4 NI (2026/27)";
    const sa = computeSelfAssessment2026(netTaxableProfit);
    incomeTaxDue = sa.incomeTax;
    class4NiDue = sa.class4NI;
    estimatedTaxDue = sa.totalTax;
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

  const effectiveRate =
    netTaxableProfit > 0 ? Number(((estimatedTaxDue / netTaxableProfit) * 100).toFixed(1)) : 0;

  const marginalRate = isSoleTrader
    ? netTaxableProfit > 50270
      ? 0.42
      : 0.26
    : netTaxableProfit > 50000
    ? 0.265
    : 0.19;

  const vatThresholdHeadroom = Math.max(0, Number((90000 - turnover).toFixed(2)));

  // MTD for Income Tax rollout status (GOV.UK official phased thresholds)
  const mtdItsaStatus =
    turnover > 50000
      ? "In Scope Now (6 April 2026 — >£50k Gross Qualifying Income)"
      : turnover > 30000
      ? "In Scope from 6 April 2027 (>£30k Gross Qualifying Income)"
      : turnover > 20000
      ? "In Scope from 6 April 2028 (>£20k Gross Qualifying Income)"
      : "Below MTD ITSA Threshold (£50k Apr 2026 / £30k Apr 2027 / £20k Apr 2028)";

  const strategies: TaxOptimisationStrategy[] = [];

  // Strategy 1: Owner Transfers / Drawings Shield
  if (ownerTransfersBal > 0) {
    strategies.push({
      id: "owner_shield",
      title: "Non-Taxable Owner Transfers & Drawings Shield (Code 3200)",
      hmrcRule: "HMRC BIM — Capital & Drawings Exclusion",
      govUrl: "https://www.gov.uk/expenses-if-youre-self-employed",
      status: "active",
      estimatedTaxSaved: Number((ownerTransfersBal * marginalRate).toFixed(2)),
      summary: `Excluded £${ownerTransfersBal.toFixed(2)} of personal/owner transfers & ATM withdrawals from taxable turnover so you are never taxed on your own money.`,
    });
  }

  // Strategy 2: Trading Allowance vs Actual Expenses (Sole Trader)
  if (isSoleTrader) {
    const extraAllowance = useTradingAllowance
      ? Math.max(0, Math.min(1000, turnover) - allowableExpenses)
      : 0;
    strategies.push({
      id: "trading_allowance",
      title: useTradingAllowance
        ? "£1,000 UK Trading Allowance Beats Actual Expenses"
        : "Actual Allowable Expenses Exceed £1,000 Trading Allowance",
      hmrcRule: "ITTOIA 2005 s.783A (£1,000 Trading Allowance, 2026/27)",
      govUrl: "https://www.gov.uk/guidance/tax-free-allowances-on-property-and-trading-income",
      status: useTradingAllowance ? "active" : "monitor",
      estimatedTaxSaved: Number((extraAllowance * marginalRate).toFixed(2)),
      summary: useTradingAllowance
        ? `Your logged expenses (£${allowableExpenses.toFixed(2)}) are under £1,000 — claiming HMRC's £1,000 Trading Allowance reduces taxable profit by an extra £${extraAllowance.toFixed(2)} with no receipts needed (reporting threshold rises to £3,000 from April 2027).`
        : `Your actual allowable business expenses (£${allowableExpenses.toFixed(2)}) exceed £1,000, so deducting actual expenses saves more tax than the flat allowance.`,
    });

    // Personal Allowance + Class 2 SPT
    const paProtected = Math.min(12570, netTaxableProfit);
    strategies.push({
      id: "personal_allowance",
      title: "£12,570 Personal Allowance & Class 4 NI Threshold (0% Band)",
      hmrcRule: "Income Tax Act 2007 • 2026/27 HMRC Rates",
      govUrl: "https://www.gov.uk/income-tax-rates",
      status: "active",
      estimatedTaxSaved: Number((paProtected * 0.26).toFixed(2)),
      summary:
        netTaxableProfit <= 12570
          ? `Your current net profit (£${netTaxableProfit.toFixed(2)}) sits inside the £12,570 Personal Allowance (assuming no other PAYE income uses it) — £0.00 Income Tax & £0.00 Class 4 NI. Profits above £7,105 automatically earn State Pension credit without compulsory Class 2 NI.`
          : `First £12,570 is sheltered at 0% Income Tax & 0% Class 4 NI (tapers £1 per £2 above £100,000).`,
    });
  }

  // Strategy 3: Home Office Simplified Expenses (GOV.UK exact tiered rate for Sole Traders vs £6/wk for Ltd)
  strategies.push({
    id: "home_office",
    title: isSoleTrader
      ? "HMRC Simplified Working From Home Flat Rate (£10 / £18 / £26 per month)"
      : "Director Homeworking Allowance (£6/week = £312/yr)",
    hmrcRule: isSoleTrader
      ? "GOV.UK Simplified Expenses (25–50h: £10 | 51–100h: £18 | 101+h: £26/mo)"
      : "ITEPA 2003 s.316A (£6/week Flat Rate)",
    govUrl: isSoleTrader
      ? "https://www.gov.uk/simpler-income-tax-simplified-expenses/working-from-home"
      : "https://www.gov.uk/expenses-and-benefits-homeworking",
    status: "opportunity",
    estimatedTaxSaved: Number((312 * marginalRate).toFixed(2)),
    summary: isSoleTrader
      ? "Sole traders working 101+ hrs/month from home can claim £26/month (£312/yr) flat rate for heating/power — PLUS claim the actual business % of broadband & mobile phone separately."
      : "Limited company directors working from home can claim £6/week (£312/yr) tax-free without receipts, or apportion actual household costs via a rental agreement.",
  });

  // Strategy 4: Official 2026/27 HMRC Business Mileage Rate (55p/mile first 10,000 miles, 25p thereafter)
  strategies.push({
    id: "mileage_55p",
    title: "HMRC 2026/27 Approved Business Mileage Rate (55p / mile)",
    hmrcRule: "GOV.UK Simplified Vehicle Expenses (55p first 10k miles, 25p over)",
    govUrl: "https://www.gov.uk/simpler-income-tax-simplified-expenses/vehicles-",
    status: fuelExpenses > 0 ? "opportunity" : "monitor",
    estimatedTaxSaved: Number((550 * marginalRate).toFixed(2)),
    summary:
      fuelExpenses > 0
        ? `Detected £${fuelExpenses.toFixed(2)} in fuel receipts (Code 7050). Logging business journeys at HMRC's 2026/27 55p/mile rate (e.g. 1,000 business miles = £550 deduction; 24p/mile for motorcycles) covers fuel, insurance & wear and typically beats fuel-only receipts.`
        : "Log business journeys in a mileage log to claim 55p/mile for the first 10,000 miles (25p/mile thereafter) instead of tracking actual vehicle costs.",
  });

  // Strategy 5: 100% Annual Investment Allowance (Equipment/Hardware)
  strategies.push({
    id: "aia_equipment",
    title: "100% Annual Investment Allowance (Laptops, Phones & AI Hardware)",
    hmrcRule: "CAA 2001 s.51A (AIA up to £1,000,000)",
    govUrl: "https://www.gov.uk/capital-allowances/annual-investment-allowance",
    status: hardwareAssets > 0 ? "active" : "opportunity",
    estimatedTaxSaved: Number(((hardwareAssets || 1500) * marginalRate).toFixed(2)),
    summary:
      hardwareAssets > 0
        ? `£${hardwareAssets.toFixed(2)} of qualifying computing hardware (Code 1050) qualifies for 100% Year-1 deduction under AIA.`
        : "Laptops, monitors, phones, and workstations bought wholly for business qualify for 100% Year-1 deduction under AIA (or cash basis for sole traders).",
  });

  // Strategy 6: VAT £90,000 Threshold & MTD ITSA Monitor
  if (!entity.vatRegistered) {
    strategies.push({
      id: "vat_headroom",
      title: "UK VAT Registration Threshold (£90,000) & MTD Monitor",
      hmrcRule: "VATA 1994 Schedule 1 (Threshold £90k | Deregister £88k)",
      govUrl: "https://www.gov.uk/register-for-vat",
      status: "monitor",
      estimatedTaxSaved: 0,
      summary: `Not VAT registered. You have £${vatThresholdHeadroom.toLocaleString(undefined, { minimumFractionDigits: 2 })} of rolling 12-month turnover headroom before mandatory VAT registration. MTD ITSA: ${mtdItsaStatus}.`,
    });
  }

  // Strategy 7: Gift Aid / Charity Relief
  if (charityDonations > 0) {
    strategies.push({
      id: "gift_aid",
      title: "UK Charitable Donations & Gift Aid Relief (Code 7070)",
      hmrcRule: "ITA 2007 s.414 / CTA 2010 Part 6",
      govUrl: "https://www.gov.uk/donating-to-charity/gift-aid",
      status: "active",
      estimatedTaxSaved: Number((charityDonations * 0.2).toFixed(2)),
      summary: `Detected £${charityDonations.toFixed(2)} in charitable donations. Keep Gift Aid declarations (extends your basic-rate band if higher-rate taxpayer; 100% CT deductible for Ltd companies).`,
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
    incomeTaxDue,
    class4NiDue,
    estimatedTaxDue,
    effectiveRate,
    taxLabel,
    vatThresholdHeadroom,
    mtdItsaStatus,
    totalEstimatedSavings,
    strategies,
  };
}
