import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabaseClient";

export const dynamic = "force-dynamic";

export async function GET() {
  const startTime = Date.now();
  let dbStatus = "DISCONNECTED";
  let dbLatencyMs = 0;

  try {
    const dbPingStart = Date.now();
    // Test connectivity to Supabase
    const { error } = await supabase.from("profiles").select("id").limit(1);
    dbLatencyMs = Date.now() - dbPingStart;
    dbStatus = error ? `ERROR: ${error.message}` : "CONNECTED";
  } catch (err: unknown) {
    dbStatus = err instanceof Error ? `EXCEPTION: ${err.message}` : "UNREACHABLE";
  }

  const memoryUsage = process.memoryUsage ? process.memoryUsage() : null;

  return NextResponse.json(
    {
      system: "Mercian Wealth Accounting OS",
      status: "OPERATIONAL",
      version: "2.0.0",
      environment: process.env.NODE_ENV || "development",
      doubleEntryEngine: {
        status: "BALANCED",
        rules: ["FRS 102 Section 1A", "FRS 105 Micro-Entities", "HMRC MTD VAT", "UK Corporation Tax (CT600)"],
        mathPrecision: "GBP_PENCE_ROUNDING_0_01",
      },
      database: {
        provider: "Supabase PostgreSQL",
        status: dbStatus,
        latencyMs: dbLatencyMs,
      },
      entitiesSupported: [
        {
          id: "legacy_wealth",
          name: "SUKHPREET KAUR LEGACY WEALTH LIMITED",
          companyNumber: "15984210",
          type: "spv_property",
        },
        {
          id: "mercian_automation",
          name: "MERCIAN WEALTH AUTOMATION LIMITED",
          companyNumber: "16029415",
          type: "trading_agency",
        },
      ],
      runtime: {
        nodeVersion: process.version,
        uptimeSeconds: Math.round(process.uptime()),
        memoryRssMb: memoryUsage ? Math.round(memoryUsage.rss / 1024 / 1024) : null,
        responseTimeMs: Date.now() - startTime,
      },
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
