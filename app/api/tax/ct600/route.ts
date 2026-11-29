import { NextRequest, NextResponse } from "next/server";
import { computeCT600Tax } from "@/lib/accounting/doubleEntryEngine";
import { EntityId } from "@/lib/types/accounting";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      entityId = "legacy_wealth",
      turnover,
      costOfSales = 0,
      operatingExpenses = 0,
      allowableMortgageInterest = 0,
    } = body;

    // Validate entityId
    if (entityId !== "legacy_wealth" && entityId !== "mercian_automation") {
      return NextResponse.json(
        {
          error: "Invalid entityId. Must be either 'legacy_wealth' or 'mercian_automation'.",
        },
        { status: 400 }
      );
    }

    // Validate numeric values
    if (typeof turnover !== "number" || isNaN(turnover) || turnover < 0) {
      return NextResponse.json(
        {
          error: "turnover is required and must be a non-negative number.",
        },
        { status: 400 }
      );
    }

    const cos = typeof costOfSales === "number" && !isNaN(costOfSales) ? costOfSales : 0;
    const opex = typeof operatingExpenses === "number" && !isNaN(operatingExpenses) ? operatingExpenses : 0;
    const interest =
      typeof allowableMortgageInterest === "number" && !isNaN(allowableMortgageInterest)
        ? allowableMortgageInterest
        : 0;

    const computation = computeCT600Tax(
      entityId as EntityId,
      turnover,
      cos,
      opex,
      interest
    );

    let marginalReliefDetails = null;
    if (computation.taxableProfit > 50000 && computation.taxableProfit < 250000) {
      marginalReliefDetails = {
        standardMainRateTax: computation.taxableProfit * 0.25,
        marginalReliefFraction: "3/200",
        upperLimit: 250000,
        profitDifference: 250000 - computation.taxableProfit,
        reliefDeduction: computation.marginalReliefApplied,
        statutoryReference: "Corporation Tax Act 2010 Part 3 Chapter 3A",
      };
    }

    return NextResponse.json(
      {
        success: true,
        entityId,
        financialYear: computation.financialYear,
        computation: {
          turnover: computation.turnover,
          costOfSales: computation.costOfSales,
          grossProfit: computation.grossProfit,
          operatingExpenses: computation.operatingExpenses,
          allowableMortgageInterest: computation.allowableMortgageInterest,
          taxableProfit: computation.taxableProfit,
          corporationTaxDue: computation.corporationTaxDue,
          effectiveTaxRatePercent: computation.effectiveTaxRate,
          marginalReliefApplied: computation.marginalReliefApplied,
          marginalReliefDetails,
          dueDate: computation.dueDate,
          paymentDeadline: computation.paymentDeadline,
        },
        statutoryNotes: [
          entityId === "legacy_wealth"
            ? "SPV corporate mortgage interest is 100% tax deductible as loan relationship financing costs (CTA 2009 Part 5)."
            : "Mercian Wealth Automation Corporation Tax computed under Small Profits & Marginal Relief rules.",
          "Payment of Corporation Tax is legally due 9 months and 1 day after the end of your accounting period.",
        ],
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      {
        error: "Failed to compute CT600 tax computation",
        details: message,
      },
      { status: 500 }
    );
  }
}
