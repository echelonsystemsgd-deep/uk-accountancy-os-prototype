import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifySessionToken } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getServerToken(): string {
  return String(
    process.env.STARLING_PERSONAL_ACCESS_TOKEN || process.env.STARLING_ACCESS_TOKEN || ""
  ).trim();
}

function isAuthorized(): boolean {
  const session = cookies().get("mw_session")?.value;
  return verifySessionToken(session).isValid;
}

/** Lets the Banking UI know whether a server-side token is configured (never returns the token). */
export async function GET() {
  if (!isAuthorized()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ ok: true, serverTokenConfigured: getServerToken().length > 0 });
}

/**
 * Official Starling Bank Developer API v2 Live Sync Route
 * Docs: https://developer.starlingbank.com/docs
 *
 * Uses a Personal Access Token (PAT) with scopes:
 * - account:read
 * - balance:read
 * - transaction:read
 * - account-identifier:read (optional, for sort code / account number)
 */
export async function POST(request: Request) {
  if (!isAuthorized()) {
    return NextResponse.json(
      { error: "Unauthorized. Please sign in to the Client Portal first." },
      { status: 401 }
    );
  }
  try {
    const body = await request.json().catch(() => ({}));
    const token = String(body?.token || getServerToken()).trim();
    const environment = body?.sandbox ? "sandbox" : "live";
    const daysBack = Math.min(365, Math.max(1, Number(body?.daysBack || 90)));

    if (!token) {
      return NextResponse.json(
        {
          error:
            "Missing Starling Bank Personal Access Token. Generate one at developer.starlingbank.com under Personal Access with account:read, balance:read, and transaction:read scopes.",
        },
        { status: 400 }
      );
    }

    const baseUrl =
      environment === "sandbox"
        ? "https://api-sandbox.starlingbank.com"
        : "https://api.starlingbank.com";

    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      "User-Agent": "MercianWealthAccountancyOS/1.0",
    };

    // 1. Fetch Accounts
    const accountsRes = await fetch(`${baseUrl}/api/v2/accounts`, { headers });
    if (!accountsRes.ok) {
      const errText = await accountsRes.text();
      return NextResponse.json(
        {
          error: `Starling API rejected token (${accountsRes.status}). Verify token is valid and has account:read, balance:read, transaction:read scopes.`,
          details: errText.slice(0, 300),
        },
        { status: accountsRes.status }
      );
    }

    const accountsData = await accountsRes.json();
    const accountsList = Array.isArray(accountsData?.accounts) ? accountsData.accounts : [];

    const sinceDate = new Date(Date.now() - daysBack * 24 * 60 * 60 * 1000).toISOString();
    const enrichedAccounts: Array<{
      accountUid: string;
      name: string;
      currency: string;
      accountType: string;
      sortCode: string;
      accountNumber: string;
      clearedBalance: number;
      effectiveBalance: number;
      transactions: Array<{
        feedItemUid: string;
        date: string;
        description: string;
        counterparty: string;
        amount: number;
        type: "credit" | "debit";
        source: string;
        status: string;
        reference?: string;
      }>;
    }> = [];

    for (const acct of accountsList) {
      const accountUid = acct.accountUid;
      const defaultCategory = acct.defaultCategory;

      // 2. Fetch Balance
      let clearedBalance = 0;
      let effectiveBalance = 0;
      const balRes = await fetch(`${baseUrl}/api/v2/accounts/${accountUid}/balance`, { headers });
      if (balRes.ok) {
        const bal = await balRes.json();
        clearedBalance = Number(((bal?.clearedBalance?.minorUnits || 0) / 100).toFixed(2));
        effectiveBalance = Number(((bal?.effectiveBalance?.minorUnits || 0) / 100).toFixed(2));
      }

      // 3. Fetch Account Identifiers (Sort Code & Account Number)
      let sortCode = "60-83-71";
      let accountNumber = accountUid.slice(0, 8).toUpperCase();
      const idRes = await fetch(`${baseUrl}/api/v2/accounts/${accountUid}/identifiers`, { headers });
      if (idRes.ok) {
        const idData = await idRes.json();
        if (idData?.bankIdentifier) {
          const rawSc = String(idData.bankIdentifier).replace(/\D/g, "");
          sortCode =
            rawSc.length === 6
              ? `${rawSc.slice(0, 2)}-${rawSc.slice(2, 4)}-${rawSc.slice(4, 6)}`
              : idData.bankIdentifier;
        }
        if (idData?.accountIdentifier) {
          accountNumber = String(idData.accountIdentifier);
        }
      }

      // 4. Fetch Transaction Feed for defaultCategory
      const transactions: (typeof enrichedAccounts)[number]["transactions"] = [];
      if (defaultCategory) {
        const feedUrl = `${baseUrl}/api/v2/feed/account/${accountUid}/category/${defaultCategory}?changesSince=${encodeURIComponent(sinceDate)}`;
        const feedRes = await fetch(feedUrl, { headers });
        if (feedRes.ok) {
          const feedData = await feedRes.json();
          const items = Array.isArray(feedData?.feedItems) ? feedData.feedItems : [];
          for (const item of items) {
            if (item.status === "DECLINED" || item.status === "REVERSED") continue;
            const minor = Number(item?.amount?.minorUnits || 0);
            const gbp = Number((minor / 100).toFixed(2));
            const isCredit = item.direction === "IN";
            const txTime = item.transactionTime || item.settlementTime || new Date().toISOString();
            const counterparty = item.counterPartyName || item.source || "Starling Counterparty";
            const ref = item.reference ? ` — ${item.reference}` : "";

            transactions.push({
              feedItemUid: item.feedItemUid,
              date: String(txTime).split("T")[0],
              description: `${counterparty}${ref}`,
              counterparty,
              amount: isCredit ? gbp : -gbp,
              type: isCredit ? "credit" : "debit",
              source: item.source || "STARLING",
              status: item.status || "SETTLED",
              reference: item.reference || undefined,
            });
          }
        }
      }

      enrichedAccounts.push({
        accountUid,
        name: acct.name || "Starling Business Account",
        currency: acct.currency || "GBP",
        accountType: acct.accountType || "PRIMARY",
        sortCode,
        accountNumber,
        clearedBalance,
        effectiveBalance,
        transactions,
      });
    }

    return NextResponse.json({
      ok: true,
      environment,
      syncedAt: new Date().toISOString(),
      accounts: enrichedAccounts,
    });
  } catch (err: any) {
    console.error("Starling API sync error:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to connect to Starling Bank API." },
      { status: 500 }
    );
  }
}
