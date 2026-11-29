import { NextRequest, NextResponse } from "next/server";
import { validateJournalBalance } from "@/lib/accounting/doubleEntryEngine";
import { getAccountByCode } from "@/lib/accounting/chartOfAccounts";
import { EntityId, UKTaxType } from "@/lib/types/accounting";

export const dynamic = "force-dynamic";

interface JournalLineInput {
  accountCode: string;
  description: string;
  debit: number;
  credit: number;
  taxType?: UKTaxType;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      entityId = "legacy_wealth",
      date,
      narration,
      docNumber,
      lines,
    } = body;

    // Validate entityId
    if (entityId !== "legacy_wealth" && entityId !== "mercian_automation") {
      return NextResponse.json(
        {
          error: "Invalid entityId. Must be 'legacy_wealth' or 'mercian_automation'.",
        },
        { status: 400 }
      );
    }

    if (!date || typeof date !== "string") {
      return NextResponse.json(
        {
          error: "A valid ISO date string is required (YYYY-MM-DD).",
        },
        { status: 400 }
      );
    }

    if (!narration || typeof narration !== "string" || narration.trim().length === 0) {
      return NextResponse.json(
        {
          error: "A descriptive journal narration is required.",
        },
        { status: 400 }
      );
    }

    if (!Array.isArray(lines) || lines.length < 2) {
      return NextResponse.json(
        {
          error: "A double-entry journal requires at least two lines (one debit and one credit).",
        },
        { status: 400 }
      );
    }

    const typedLines = lines as JournalLineInput[];
    const validationErrors: string[] = [];

    // Verify account codes & values
    typedLines.forEach((line, idx) => {
      if (!line.accountCode) {
        validationErrors.push(`Line ${idx + 1}: Missing accountCode.`);
        return;
      }
      const account = getAccountByCode(line.accountCode, entityId as EntityId);
      if (!account) {
        validationErrors.push(
          `Line ${idx + 1}: Account code '${line.accountCode}' does not exist in Chart of Accounts.`
        );
      }
      const debit = Number(line.debit) || 0;
      const credit = Number(line.credit) || 0;
      if (debit < 0 || credit < 0) {
        validationErrors.push(`Line ${idx + 1}: Negative debit or credit amounts are not permitted.`);
      }
      if (debit === 0 && credit === 0) {
        validationErrors.push(`Line ${idx + 1}: Line must have either a debit or credit amount.`);
      }
    });

    if (validationErrors.length > 0) {
      return NextResponse.json(
        {
          error: "Journal line validation failed.",
          details: validationErrors,
        },
        { status: 400 }
      );
    }

    // Check balance
    const balanceCheck = validateJournalBalance(typedLines);

    if (!balanceCheck.isValid) {
      return NextResponse.json(
        {
          error: "Double-entry imbalance: Total debits must equal total credits.",
          totalDebit: balanceCheck.totalDebit,
          totalCredit: balanceCheck.totalCredit,
          imbalance: balanceCheck.imbalance,
          rule: "FRS 102 Double-Entry Equilibrium Principle",
        },
        { status: 400 }
      );
    }

    const journalId = `jnl_${Date.now()}`;
    const generatedDocNumber =
      docNumber || `MJ-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const journalEntry = {
      id: journalId,
      entityId,
      docNumber: generatedDocNumber,
      date,
      narration: narration.trim(),
      status: "posted",
      totalDebit: balanceCheck.totalDebit,
      totalCredit: balanceCheck.totalCredit,
      createdAt: new Date().toISOString(),
      lines: typedLines.map((l, idx) => {
        const acct = getAccountByCode(l.accountCode, entityId as EntityId);
        return {
          id: `jl_${Date.now()}_${idx}`,
          accountCode: l.accountCode,
          accountName: acct ? acct.name : "Nominal Account",
          classification: acct ? acct.classification : "General",
          description: l.description || narration,
          debit: Number(l.debit) || 0,
          credit: Number(l.credit) || 0,
          taxType: l.taxType || "NONE",
        };
      }),
    };

    return NextResponse.json(
      {
        success: true,
        message: `Journal entry ${generatedDocNumber} successfully validated and posted.`,
        journal: journalEntry,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      {
        error: "Failed to process manual journal",
        details: message,
      },
      { status: 500 }
    );
  }
}
