import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifySessionToken } from "@/lib/auth";
import { Client } from "pg";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getAuthorizedEmail(): string | null {
  const session = cookies().get("mw_session")?.value;
  const v = verifySessionToken(session);
  return v.isValid && v.email ? v.email : null;
}

async function withDb<T>(fn: (client: Client) => Promise<T>): Promise<T | null> {
  const conn = process.env.DATABASE_URL || process.env.DIRECT_URL;
  if (!conn) return null;
  const client = new Client({
    connectionString: conn,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 3500,
  });
  try {
    await client.connect();
    await client.query(`
      CREATE TABLE IF NOT EXISTS os_workspace_state (
        workspace_key TEXT PRIMARY KEY,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    return await fn(client);
  } catch {
    return null;
  } finally {
    await client.end().catch(() => {});
  }
}

export async function GET() {
  const email = getAuthorizedEmail();
  if (!email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const row = await withDb(async (client) => {
    const res = await client.query(
      "SELECT payload, updated_at FROM os_workspace_state WHERE workspace_key = $1",
      ["shared_practice_ledger"]
    );
    return res.rows[0] || null;
  });

  if (row === null) {
    return NextResponse.json({ ok: true, cloudAvailable: false, payload: null });
  }

  return NextResponse.json({
    ok: true,
    cloudAvailable: true,
    payload: row.payload || null,
    updatedAt: row.updated_at || null,
  });
}

export async function POST(request: Request) {
  const email = getAuthorizedEmail();
  if (!email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const saved = await withDb(async (client) => {
    await client.query(
      `INSERT INTO os_workspace_state (workspace_key, payload, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (workspace_key)
       DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`,
      ["shared_practice_ledger", JSON.stringify(body)]
    );
    return true;
  });

  return NextResponse.json({ ok: true, cloudAvailable: Boolean(saved) });
}
