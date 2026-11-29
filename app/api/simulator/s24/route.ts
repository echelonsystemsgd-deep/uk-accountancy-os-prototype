import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      portfolioValue = 1280000,
      annualRent = 75600,
      mortgageDebt = 775000,
      mortgageRate = 5.2,
      otherPersonalIncome = 65000,
      allowableExpenses = 7500,
    } = body;

    // Validate inputs
    const rent = Number(annualRent);
    const debt = Number(mortgageDebt);
    const rate = Number(mortgageRate);
    const otherIncome = Number(otherPersonalIncome);
    const expenses = Number(allowableExpenses);
    const portVal = Number(portfolioValue);

    if (isNaN(rent) || rent < 0 || isNaN(debt) || debt < 0 || isNaN(rate) || rate < 0) {
      return NextResponse.json(
        {
          error: "Invalid numeric inputs for rent, debt, or rate.",
        },
        { status: 400 }
      );
    }

    // Calculations
    const annualMortgageInterest = (debt * rate) / 100;
    const netRentalCashflow = rent - expenses - annualMortgageInterest;

    // 1. Personal Ownership Calculation (Section 24 Restricted)
    // Mortgage interest disallowed from gross taxable profit
    const personalTaxableRentalProfit = Math.max(0, rent - expenses);
    const isHigherRate = otherIncome > 50270 && otherIncome <= 125140;
    const isAdditionalRate = otherIncome > 125140;
    const personalMarginalRate = isAdditionalRate ? 0.45 : isHigherRate ? 0.40 : 0.20;

    const grossPersonalTax = personalTaxableRentalProfit * personalMarginalRate;
    // S24 Tax Credit: 20% basic rate reducer on finance costs
    const s24TaxCredit = annualMortgageInterest * 0.20;
    const finalPersonalTax = Math.max(0, grossPersonalTax - s24TaxCredit);
    const personalNetCashRetained = netRentalCashflow - finalPersonalTax;
    const personalEffectiveTaxRate =
      netRentalCashflow > 0 ? (finalPersonalTax / netRentalCashflow) * 100 : 0;

    // 2. Corporate SPV Ownership Calculation (100% Interest Deduction)
    const spvTaxableProfit = Math.max(0, rent - expenses - annualMortgageInterest);
    let spvCorporationTax = 0;
    let marginalReliefApplied = 0;

    if (spvTaxableProfit <= 50000) {
      spvCorporationTax = spvTaxableProfit * 0.19;
    } else if (spvTaxableProfit >= 250000) {
      spvCorporationTax = spvTaxableProfit * 0.25;
    } else {
      const standardMainRate = spvTaxableProfit * 0.25;
      marginalReliefApplied = (3 / 200) * (250000 - spvTaxableProfit);
      spvCorporationTax = Math.max(0, standardMainRate - marginalReliefApplied);
    }

    const spvNetCashRetained = netRentalCashflow - spvCorporationTax;
    const spvEffectiveTaxRate =
      spvTaxableProfit > 0 ? (spvCorporationTax / spvTaxableProfit) * 100 : 19;

    const annualTaxSavedViaSpv = Math.max(0, finalPersonalTax - spvCorporationTax);
    const fiveYearTaxSavings = annualTaxSavedViaSpv * 5;
    const tenYearTaxSavings = annualTaxSavedViaSpv * 10;

    return NextResponse.json(
      {
        success: true,
        inputs: {
          portfolioValue: portVal,
          annualRent: rent,
          mortgageDebt: debt,
          mortgageRatePercent: rate,
          otherPersonalIncome: otherIncome,
          allowableExpenses: expenses,
        },
        financials: {
          annualMortgageInterest: Math.round(annualMortgageInterest * 100) / 100,
          grossOperatingCashflow: Math.round(netRentalCashflow * 100) / 100,
        },
        personalOwnershipSection24: {
          restriction: "Finance costs disallowed as an expense (Section 24 Income Tax Act 2007)",
          taxableProfit: Math.round(personalTaxableRentalProfit * 100) / 100,
          taxBracket: isAdditionalRate ? "45% (Additional Rate)" : isHigherRate ? "40% (Higher Rate)" : "20% (Basic Rate)",
          grossTax: Math.round(grossPersonalTax * 100) / 100,
          basicRateFinanceCostReducer: Math.round(s24TaxCredit * 100) / 100,
          netTaxPayable: Math.round(finalPersonalTax * 100) / 100,
          netCashRetained: Math.round(personalNetCashRetained * 100) / 100,
          effectiveTaxRateOnNetCashflow: Number(personalEffectiveTaxRate.toFixed(2)),
        },
        spvCorporateOwnership: {
          rule: "100% mortgage interest deduction as loan relationship expense (CTA 2009)",
          taxableProfit: Math.round(spvTaxableProfit * 100) / 100,
          corporationTaxDue: Math.round(spvCorporationTax * 100) / 100,
          marginalReliefApplied: Math.round(marginalReliefApplied * 100) / 100,
          effectiveTaxRate: Number(spvEffectiveTaxRate.toFixed(2)),
          netCashRetained: Math.round(spvNetCashRetained * 100) / 100,
        },
        comparativeAnalysis: {
          annualTaxSaving: Math.round(annualTaxSavedViaSpv * 100) / 100,
          fiveYearTaxSaving: Math.round(fiveYearTaxSavings * 100) / 100,
          tenYearTaxSaving: Math.round(tenYearTaxSavings * 100) / 100,
          recommendation:
            annualTaxSavedViaSpv > 1000
              ? "STRONG_ADVANTAGE_SPV: Corporate holding saves substantial tax due to full mortgage interest deductibility."
              : "NEUTRAL_OR_MARGINAL: Tax impact is comparable at current debt levels.",
        },
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      {
        error: "Failed to run Section 24 tax simulation",
        details: message,
      },
      { status: 500 }
    );
  }
}
