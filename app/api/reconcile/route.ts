import { NextRequest, NextResponse } from "next/server";
import { getAccountByCode, getChartOfAccounts } from "@/lib/accounting/chartOfAccounts";
import { EntityId, UKTaxType } from "@/lib/types/accounting";

export const dynamic = "force-dynamic";

interface ReconcileRule {
  pattern: RegExp;
  code: string;
  defaultTaxType: UKTaxType;
  confidence: number;
  reason: string;
}

const RECONCILE_RULES_LEGACY_WEALTH: ReconcileRule[] = [
  {
    pattern: /rent|tenant|letting|standing\s*order|ast\b/i,
    code: "4000",
    defaultTaxType: "EXEMPTOUTPUT",
    confidence: 0.95,
    reason: "Residential rent received from tenant (VAT exempt under VATA 1994 Sch 9).",
  },
  {
    pattern: /mortgage|paragon|aldermore|shawbrook|barclays\s*mortgage|interest/i,
    code: "7100",
    defaultTaxType: "NONE",
    confidence: 0.98,
    reason: "SPV corporate mortgage interest payment (100% CTA 2009 deductible).",
  },
  {
    pattern: /plumb|electric|boiler|repair|maintenance|handyman|roof/i,
    code: "7010",
    defaultTaxType: "INPUT2",
    confidence: 0.92,
    reason: "Property repairs and general maintenance expense.",
  },
  {
    pattern: /insurance|direct\s*line|zurich|aviva|property\s*protect/i,
    code: "7050",
    defaultTaxType: "EXEMPTEXPENSES",
    confidence: 0.95,
    reason: "Landlord buildings and public liability insurance (IPT exempt from VAT).",
  },
  {
    pattern: /director|sukhpreet|dla|drawings|loan|transfer\s*to\s*personal/i,
    code: "3200",
    defaultTaxType: "NONE",
    confidence: 0.9,
    reason: "Director Loan Account (DLA) transfer/advance.",
  },
  {
    pattern: /accountan|audit|companies\s*house|hmrc|tax/i,
    code: "7040",
    defaultTaxType: "INPUT2",
    confidence: 0.9,
    reason: "Statutory accountancy and compliance fee.",
  },
];

const RECONCILE_RULES_MERCIAN: ReconcileRule[] = [
  {
    pattern: /openai|anthropic|claude|gemini|chatgpt|deepseek/i,
    code: "7010",
    defaultTaxType: "INPUT2",
    confidence: 0.98,
    reason: "AI Model API token consumption for autonomous agent workflows.",
  },
  {
    pattern: /aws|amazon\s*web|cloudflare|digitalocean|azure|hetzner|vercel/i,
    code: "7020",
    defaultTaxType: "INPUT2",
    confidence: 0.96,
    reason: "Cloud infrastructure and edge computing hosting.",
  },
  {
    pattern: /stripe|gocardless|paddle|merchant|interchange|processing\s*fee/i,
    code: "6010",
    defaultTaxType: "EXEMPTEXPENSES",
    confidence: 0.97,
    reason: "Merchant processing and payment gateway settlement fees.",
  },
  {
    pattern: /subcontract|developer|freelance|engineering|contractor/i,
    code: "6000",
    defaultTaxType: "INPUT2",
    confidence: 0.92,
    reason: "Specialist software developer subcontractor costs.",
  },
  {
    pattern: /github|linear|figma|slack|notion|atlassian|google\s*workspace/i,
    code: "7030",
    defaultTaxType: "INPUT2",
    confidence: 0.95,
    reason: "Software SaaS tooling and developer licenses.",
  },
  {
    pattern: /retainer|client\s*payment|invoice|platform\s*fee|automation\s*build/i,
    code: "4000",
    defaultTaxType: "OUTPUT2",
    confidence: 0.94,
    reason: "Client AI workflow engineering and retainer income (Standard 20% VAT).",
  },
];

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      description = "",
      amount = 0,
      payee = "",
      entityId = "legacy_wealth",
    } = body;

    if (!description && !payee) {
      return NextResponse.json(
        {
          error: "Either description or payee is required to run automated reconciliation.",
        },
        { status: 400 }
      );
    }

    const rules =
      entityId === "legacy_wealth" ? RECONCILE_RULES_LEGACY_WEALTH : RECONCILE_RULES_MERCIAN;

    const textToMatch = `${description} ${payee}`.trim();
    let bestMatch: ReconcileRule | null = null;

    for (const rule of rules) {
      if (rule.pattern.test(textToMatch)) {
        bestMatch = rule;
        break;
      }
    }

    if (bestMatch) {
      const account = getAccountByCode(bestMatch.code, entityId as EntityId);
      return NextResponse.json(
        {
          success: true,
          matched: true,
          suggestion: {
            nominalCode: bestMatch.code,
            accountName: account ? account.name : "Matched Account",
            classification: account ? account.classification : "General",
            recommendedTaxType: bestMatch.defaultTaxType,
            confidence: bestMatch.confidence,
            reasoning: bestMatch.reason,
          },
          transaction: {
            description,
            payee,
            amount,
            entityId,
          },
        },
        { status: 200 }
      );
    }

    // Default fallback based on amount sign
    const isCredit = Number(amount) > 0;
    const defaultCode = isCredit ? "4000" : "7040";
    const fallbackAccount = getAccountByCode(defaultCode, entityId as EntityId);

    return NextResponse.json(
      {
        success: true,
        matched: false,
        suggestion: {
          nominalCode: defaultCode,
          accountName: fallbackAccount ? fallbackAccount.name : "General Suspense",
          classification: fallbackAccount ? fallbackAccount.classification : "General",
          recommendedTaxType: entityId === "mercian_automation" ? (isCredit ? "OUTPUT2" : "INPUT2") : "NONE",
          confidence: 0.5,
          reasoning: "Unrecognized payee/description; defaulted to standard general category pending manual review.",
        },
        transaction: {
          description,
          payee,
          amount,
          entityId,
        },
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      {
        error: "Failed to reconcile bank transaction",
        details: message,
      },
      { status: 500 }
    );
  }
}
