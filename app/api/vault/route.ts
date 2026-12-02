import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifySessionToken, AUTHORIZED_DIRECTORS } from "@/lib/auth";
import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const VAULT_ROOT = path.resolve(
  process.cwd(),
  "private-vault",
  "sukhpreet-kaur-legacy-wealth-limited"
);
const STORAGE_BUCKET = "client-vault";
const STORAGE_PREFIX = "sukhpreet-kaur-legacy-wealth-limited";

const FOLDER_LABELS: Record<string, string> = {
  "01-company-statutory": "01 • Company Statutory & Personal Guarantee",
  "02-bank-statements": "02 • Bank Statements (Tide & Historical)",
  "03-property-purchases-and-capital-costs": "03 • 28 Longwood Ave Purchase, TR1 & SDLT",
  "04-mortgages-and-finance": "04 • Birmingham Midshires Mortgage & Finance",
  "05-rental-income-and-tenancies": "05 • Tenancies & Oakwood Estates (8% + VAT)",
  "06-repairs-and-maintenance": "06 • Property Repairs & Maintenance",
  "07-directors-loan-account-dla": "07 • Director's Loan (DLA) & Source of Funds",
  "08-insurance-and-utilities": "08 • Insurance & Utilities",
  "09-professional-and-admin-fees": "09 • Solicitor, Accountant & Admin Fees",
  "10-hmrc-and-tax-filings": "10 • HMRC Tax Returns, P60 & Payslips",
  "99-kyc-id-restricted": "99 • Restricted KYC & ID (Private — Do Not Share)",
};

function checkVaultAccess() {
  const session = cookies().get("mw_session")?.value;
  const v = verifySessionToken(session);
  if (!v.isValid || !v.email) return { allowed: false };
  const dir = AUTHORIZED_DIRECTORS[v.email.toLowerCase()];
  if (!dir) return { allowed: false };
  if (dir.entityId !== "legacy_wealth" && !dir.isMasterAdmin) {
    return { allowed: false };
  }
  return { allowed: true };
}

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function getMime(ext: string): string {
  switch (ext.toLowerCase()) {
    case ".pdf":
      return "application/pdf";
    case ".png":
      return "image/png";
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".webp":
      return "image/webp";
    case ".json":
      return "application/json";
    default:
      return "application/octet-stream";
  }
}

export async function GET(request: Request) {
  const access = checkVaultAccess();
  if (!access.allowed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const relFile = searchParams.get("file");
  const sb = getSupabaseAdmin();

  // 1. Stream a specific file inline (Local disk first if present, else Private Supabase Storage)
  if (relFile) {
    const safeRel = relFile.replace(/\\/g, "/").replace(/^\/+/, "");
    if (safeRel.includes("..")) {
      return NextResponse.json({ error: "Invalid path" }, { status: 400 });
    }

    const localResolved = path.resolve(VAULT_ROOT, safeRel);
    if (localResolved.startsWith(VAULT_ROOT + path.sep) && fs.existsSync(localResolved)) {
      const stat = fs.statSync(localResolved);
      if (stat.isFile()) {
        const buf = fs.readFileSync(localResolved);
        const mime = getMime(path.extname(localResolved));
        return new NextResponse(buf, {
          status: 200,
          headers: {
            "Content-Type": mime,
            "Content-Disposition": `inline; filename="${path.basename(localResolved).replace(/"/g, "")}"`,
            "Cache-Control": "private, no-store",
          },
        });
      }
    }

    if (sb) {
      const storagePath = `${STORAGE_PREFIX}/${safeRel}`;
      const { data, error } = await sb.storage.from(STORAGE_BUCKET).download(storagePath);
      if (!error && data) {
        const buf = Buffer.from(await data.arrayBuffer());
        const mime = getMime(path.extname(safeRel));
        return new NextResponse(buf, {
          status: 200,
          headers: {
            "Content-Type": mime,
            "Content-Disposition": `inline; filename="${path.basename(safeRel).replace(/"/g, "")}"`,
            "Cache-Control": "private, no-store",
          },
        });
      }
    }

    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  // 2. List all organised folders & files (Local disk on localhost, Private Supabase Storage on Vercel)
  if (fs.existsSync(VAULT_ROOT)) {
    const folders = Object.entries(FOLDER_LABELS).map(([folderKey, label]) => {
      const dirPath = path.join(VAULT_ROOT, folderKey);
      let files: Array<{ name: string; relPath: string; sizeKB: number; ext: string }> = [];
      if (fs.existsSync(dirPath)) {
        files = fs
          .readdirSync(dirPath)
          .filter((f) => f !== ".gitkeep" && !f.startsWith("."))
          .map((name) => {
            const full = path.join(dirPath, name);
            const st = fs.statSync(full);
            return {
              name,
              relPath: `${folderKey}/${name}`,
              sizeKB: Math.round((st.size / 1024) * 10) / 10,
              ext: path.extname(name).toLowerCase(),
            };
          })
          .sort((a, b) => a.name.localeCompare(b.name));
      }
      return { key: folderKey, label, count: files.length, files };
    });
    return NextResponse.json({ ok: true, available: true, source: "local", folders });
  }

  if (sb) {
    const folders = await Promise.all(
      Object.entries(FOLDER_LABELS).map(async ([folderKey, label]) => {
        const { data } = await sb.storage
          .from(STORAGE_BUCKET)
          .list(`${STORAGE_PREFIX}/${folderKey}`, { limit: 200 });
        const files = (data || [])
          .filter((item) => item.name && item.name !== ".gitkeep" && !item.name.startsWith("."))
          .map((item) => ({
            name: item.name,
            relPath: `${folderKey}/${item.name}`,
            sizeKB: Math.round(((item.metadata?.size || 0) / 1024) * 10) / 10,
            ext: path.extname(item.name).toLowerCase(),
          }))
          .sort((a, b) => a.name.localeCompare(b.name));
        return { key: folderKey, label, count: files.length, files };
      })
    );
    return NextResponse.json({ ok: true, available: true, source: "supabase", folders });
  }

  return NextResponse.json({ ok: true, available: false, folders: [] });
}
