import { NextResponse } from "next/server";
import { ENTITY_PROFILES } from "@/lib/accounting/entities";

export const dynamic = "force-dynamic";

export async function GET() {
  const entities = Object.values(ENTITY_PROFILES);

  return NextResponse.json(
    {
      success: true,
      count: entities.length,
      data: entities,
      supportedFrameworks: {
        legacy_wealth: {
          framework: "FRS 105 (Micro-entities Regime)",
          section24Status: "Exempt (Full Corporate Interest Deduction)",
          vatStatus: "Exempt (Residential Lettings)",
          ct600Filing: "Annual CT600 with Company Accounts",
        },
        mercian_automation: {
          framework: "FRS 102 Section 1A (Small Entities)",
          vatStatus: "Standard 20% Making Tax Digital (Quarterly)",
          ct600Filing: "Annual CT600 with Corporation Tax Computations",
        },
      },
    },
    { status: 200 }
  );
}
