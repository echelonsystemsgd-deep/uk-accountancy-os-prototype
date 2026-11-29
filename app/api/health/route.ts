import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    system: "Mercian Wealth Accounting OS",
    status: "OPERATIONAL",
    version: "2.0.0",
    doubleEntryEngine: "BALANCED",
    entitiesSupported: [
      "SUKHPREET KAUR LEGACY WEALTH LIMITED",
      "MERCIAN WEALTH AUTOMATION",
    ],
    standards: ["FRS 102 (1A)", "FRS 105", "HMRC MTD VAT", "CT600"],
    timestamp: new Date().toISOString(),
  });
}
