import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifySessionToken, AUTHORIZED_DIRECTORS } from "@/lib/auth";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const VAULT_ROOT = path.resolve(
  process.cwd(),
  "private-vault",
  "sukhpreet-kaur-legacy-wealth-limited"
);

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
  // Strictly allow ONLY Sukhpreet (legacy_wealth) or Master Admin
  if (dir.entityId !== "legacy_wealth" && !dir.isMasterAdmin) {
    return { allowed: false };
  }
  return { allowed: true };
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

  // Stream a specific file inline (with strict path traversal protection)
  if (relFile) {
    const resolved = path.resolve(VAULT_ROOT, relFile);
    if (!resolved.startsWith(VAULT_ROOT + path.sep) || !fs.existsSync(resolved)) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }
    const stat = fs.statSync(resolved);
    if (!stat.isFile()) {
      return NextResponse.json({ error: "Invalid document" }, { status: 400 });
    }
    const buf = fs.readFileSync(resolved);
    const mime = getMime(path.extname(resolved));
    return new NextResponse(buf, {
      status: 200,
      headers: {
        "Content-Type": mime,
        "Content-Disposition": `inline; filename="${path.basename(resolved).replace(/"/g, "")}"`,
        "Cache-Control": "private, no-store",
      },
    });
  }

  // Otherwise list all organised folders & files
  if (!fs.existsSync(VAULT_ROOT)) {
    return NextResponse.json({ ok: true, available: false, folders: [] });
  }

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

  return NextResponse.json({ ok: true, available: true, folders });
}
