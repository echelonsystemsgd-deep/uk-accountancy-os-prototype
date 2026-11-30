import {
  JournalEntry,
  NominalAccount,
  EntityId,
  CT600Computation,
  VatReturnBoxReport,
  SalesInvoice,
  SupplierBill,
} from '@/lib/types/accounting';

/**
 * Format currency with UK Pound symbol, commas, and 2 decimal places.
 */
export function formatGBP(amount: number): string {
  const isNegative = amount < 0;
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(abs);

  return isNegative ? `-${formatted}` : formatted;
}

/**
 * Validates a double-entry journal entry to ensure sum of debits == sum of credits.
 */
export function validateJournalBalance(lines: { debit: number; credit: number }[]): {
  isValid: boolean;
  totalDebit: number;
  totalCredit: number;
  imbalance: number;
} {
  const totalDebit = lines.reduce((acc, l) => acc + (Number(l.debit) || 0), 0);
  const totalCredit = lines.reduce((acc, l) => acc + (Number(l.credit) || 0), 0);
  const imbalance = Math.abs(Math.round(totalDebit * 100) - Math.round(totalCredit * 100)) / 100;

  return {
    isValid: imbalance === 0,
    totalDebit,
    totalCredit,
    imbalance,
  };
}

/**
 * Computes live Profit and Loss metrics from nominal accounts and active transactions.
 */
export function computeProfitAndLoss(accounts: NominalAccount[]): {
  turnover: number;
  costOfSales: number;
  grossProfit: number;
  operatingExpenses: number;
  netProfitBeforeTax: number;
  breakdown: Array<{ code: string; name: string; amount: number }>;
} {
  let turnover = 0;
  let costOfSales = 0;
  let operatingExpenses = 0;
  const breakdown: Array<{ code: string; name: string; amount: number }> = [];

  for (const acct of accounts) {
    if (acct.classification === 'Revenue') {
      turnover += acct.balance;
      if (acct.balance !== 0) {
        breakdown.push({ code: acct.code, name: acct.name, amount: acct.balance });
      }
    } else if (acct.classification === 'CostOfSales') {
      costOfSales += acct.balance;
      if (acct.balance !== 0) {
        breakdown.push({ code: acct.code, name: acct.name, amount: acct.balance });
      }
    } else if (acct.classification === 'OperatingExpense') {
      operatingExpenses += acct.balance;
      if (acct.balance !== 0) {
        breakdown.push({ code: acct.code, name: acct.name, amount: acct.balance });
      }
    }
  }

  const grossProfit = turnover - costOfSales;
  const netProfitBeforeTax = grossProfit - operatingExpenses;

  return {
    turnover,
    costOfSales,
    grossProfit,
    operatingExpenses,
    netProfitBeforeTax,
    breakdown,
  };
}

/**
 * Computes live Balance Sheet totals: Assets, Liabilities, and Equity.
 */
export function computeBalanceSheet(accounts: NominalAccount[], currentYearProfit: number): {
  fixedAssets: number;
  currentAssets: number;
  totalAssets: number;
  currentLiabilities: number;
  longTermLiabilities: number;
  totalLiabilities: number;
  netCurrentAssets: number;
  totalAssetsLessCurrentLiabilities: number;
  netAssets: number;
  totalEquity: number;
  isBalanced: boolean;
} {
  let fixedAssets = 0;
  let currentAssets = 0;
  let currentLiabilities = 0;
  let longTermLiabilities = 0;
  let shareCapitalAndReserves = 0;

  for (const acct of accounts) {
    if (acct.classification === 'FixedAsset') fixedAssets += acct.balance;
    else if (acct.classification === 'CurrentAsset') currentAssets += acct.balance;
    else if (acct.classification === 'CurrentLiability') currentLiabilities += acct.balance;
    else if (acct.classification === 'LongTermLiability') longTermLiabilities += acct.balance;
    else if (acct.classification === 'Equity') shareCapitalAndReserves += acct.balance;
  }

  const totalAssets = fixedAssets + currentAssets;
  const totalLiabilities = currentLiabilities + longTermLiabilities;
  const netCurrentAssets = currentAssets - currentLiabilities;
  const totalAssetsLessCurrentLiabilities = fixedAssets + netCurrentAssets;
  const netAssets = totalAssets - totalLiabilities;
  const totalEquity = shareCapitalAndReserves + currentYearProfit;

  // Balance Sheet Equation: Net Assets === Total Equity
  const diff = Math.abs(Math.round(netAssets * 100) - Math.round(totalEquity * 100)) / 100;

  return {
    fixedAssets,
    currentAssets,
    totalAssets,
    currentLiabilities,
    longTermLiabilities,
    totalLiabilities,
    netCurrentAssets,
    totalAssetsLessCurrentLiabilities,
    netAssets,
    totalEquity,
    isBalanced: diff < 1.0, // within £1 rounding variance
  };
}

/**
 * Computes UK Corporation Tax (CT600) with small profits rate (19%) & marginal relief up to main rate (25%).
 */
export function computeCT600Tax(
  entityId: EntityId,
  turnover: number,
  costOfSales: number,
  operatingExpenses: number,
  allowableMortgageInterest: number = 0
): CT600Computation {
  const grossProfit = turnover - costOfSales;
  // In SPV property companies, corporate mortgage interest is an allowable deduction
  const taxableProfit = Math.max(0, grossProfit - operatingExpenses - (allowableMortgageInterest || 0));

  let smallProfitsTaxRate = 0.19;
  let mainTaxRate = 0.25;
  let corporationTaxDue = 0;
  let marginalReliefApplied = 0;

  if (taxableProfit <= 50000) {
    // 19% small profits rate
    corporationTaxDue = taxableProfit * 0.19;
  } else if (taxableProfit <= 250000) {
    // Main rate 25% minus marginal relief fraction 3/200 * (250,000 - Profit)
    const standardMain = taxableProfit * 0.25;
    marginalReliefApplied = (3 / 200) * (250000 - taxableProfit);
    corporationTaxDue = Math.max(0, standardMain - marginalReliefApplied);
  } else {
    // Full 25% main rate
    corporationTaxDue = taxableProfit * 0.25;
  }

  const effectiveTaxRate = taxableProfit > 0 ? (corporationTaxDue / taxableProfit) * 100 : 0;

  return {
    entityId,
    financialYear: '2026/2027',
    turnover,
    costOfSales,
    grossProfit,
    operatingExpenses,
    allowableMortgageInterest,
    taxableProfit,
    smallProfitsTaxRate,
    mainTaxRate,
    marginalReliefApplied,
    corporationTaxDue,
    effectiveTaxRate: Number(effectiveTaxRate.toFixed(2)),
    dueDate: '2027-11-30',
    paymentDeadline: '2027-09-01 (9 months and 1 day post year-end)',
  };
}

/**
 * Computes HMRC Making Tax Digital (MTD) VAT Return (Boxes 1-9).
 */
export function computeVatReturn(
  invoices: SalesInvoice[],
  bills: SupplierBill[],
  entityId: EntityId
): VatReturnBoxReport {
  let box1VatDueOnSales = 0;
  let box6TotalSalesExVat = 0;

  for (const inv of invoices.filter((i) => i.entityId === entityId && i.status !== 'voided')) {
    box1VatDueOnSales += inv.totalTax;
    box6TotalSalesExVat += inv.subtotal;
  }

  let box4VatReclaimedOnPurchases = 0;
  let box7TotalPurchasesExVat = 0;

  for (const bill of bills.filter((b) => b.entityId === entityId)) {
    box4VatReclaimedOnPurchases += bill.totalTax;
    box7TotalPurchasesExVat += bill.subtotal;
  }

  const box2VatDueOnAcquisitions = 0;
  const box3TotalVatDue = box1VatDueOnSales + box2VatDueOnAcquisitions;
  const box5NetVatPayable = Math.round((box3TotalVatDue - box4VatReclaimedOnPurchases) * 100) / 100;

  return {
    entityId,
    period: 'Quarter Ending 31 Dec 2026',
    box1VatDueOnSales: Math.round(box1VatDueOnSales * 100) / 100,
    box2VatDueOnAcquisitions,
    box3TotalVatDue: Math.round(box3TotalVatDue * 100) / 100,
    box4VatReclaimedOnPurchases: Math.round(box4VatReclaimedOnPurchases * 100) / 100,
    box5NetVatPayable,
    box6TotalSalesExVat: Math.round(box6TotalSalesExVat),
    box7TotalPurchasesExVat: Math.round(box7TotalPurchasesExVat),
    box8TotalSuppliesExVat: 0,
    box9TotalAcquisitionsExVat: 0,
    dueDate: '2027-02-07',
    status: 'ready_to_file',
  };
}
