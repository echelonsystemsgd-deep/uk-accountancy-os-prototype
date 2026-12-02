import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifySessionToken, AUTHORIZED_DIRECTORS } from "@/lib/auth";
import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STORAGE_BUCKET = "client-vault";

const SPV_FOLDER_LABELS: Record<string, string> = {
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

const TRADING_FOLDER_LABELS: Record<string, string> = {
  "01-hmrc-self-assessment": "01 • HMRC Self Assessment, UTR & SA103F",
  "02-bank-statements": "02 • Starling Bank & Business Statements",
  "03-sales-invoices-and-contracts": "03 • Client Invoices & Service Agreements",
  "04-business-expenses-and-receipts": "04 • Business Expenses & Supplier Receipts",
  "05-allowances-wfh-and-mileage": "05 • WFH, Utilities & 55p/mi Mileage Evidence",
  "06-accountant-packs": "06 • Accountant Packs (Pritpal Chaggar)",
  "99-kyc-id-restricted": "99 • Restricted KYC & ID (Private — Do Not Share)",
};

interface VaultContext {
  allowed: boolean;
  entityId?: string;
  storagePrefix?: string;
  localRoot?: string;
  folderLabels?: Record<string, string>;
}

function getVaultConfigForEntity(entityId: string) {
  if (entityId === "legacy_wealth") {
    const storagePrefix = "sukhpreet-kaur-legacy-wealth-limited";
    return {
      storagePrefix,
      localRoot: path.resolve(process.cwd(), "private-vault", storagePrefix),
      folderLabels: SPV_FOLDER_LABELS,
    };
  }
  if (entityId === "mercian_automation") {
    const storagePrefix = "mercian-wealth-automation";
    return {
      storagePrefix,
      localRoot: path.resolve(process.cwd(), "private-vault", storagePrefix),
      folderLabels: TRADING_FOLDER_LABELS,
    };
  }
  const safeSlug = entityId.replace(/[^a-z0-9_-]/gi, "-").toLowerCase() || "client-entity";
  return {
    storagePrefix: safeSlug,
    localRoot: path.resolve(process.cwd(), "private-vault", safeSlug),
    folderLabels: TRADING_FOLDER_LABELS,
  };
}

function checkVaultAccess(requestedEntityId?: string | null): VaultContext {
  const session = cookies().get("mw_session")?.value;
  const v = verifySessionToken(session);
  if (!v.isValid || !v.email) return { allowed: false };
  const dir = AUTHORIZED_DIRECTORS[v.email.toLowerCase()];
  if (!dir) return { allowed: false };

  // Strictly lock non-admin clients to their own entityId
  const effectiveEntityId =
    dir.isMasterAdmin && requestedEntityId ? requestedEntityId : dir.entityId;

  const cfg = getVaultConfigForEntity(effectiveEntityId);
  return {
    allowed: true,
    entityId: effectiveEntityId,
    ...cfg,
  };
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
    case ".csv":
      return "text/csv";
    case ".json":
      return "application/json";
    default:
      return "application/octet-stream";
  }
}

function sanitizeFileName(raw: string): string {
  return raw
    .replace(/£/g, "GBP ")
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/[/\\?%*:|"<>]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const access = checkVaultAccess(searchParams.get("entityId"));
  if (!access.allowed || !access.storagePrefix || !access.localRoot || !access.folderLabels) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const relFile = searchParams.get("file");
  const sb = getSupabaseAdmin();

  // 1. Stream a specific file inline (Local disk first if present, else Private Supabase Storage)
  if (relFile) {
    const safeRel = relFile.replace(/\\/g, "/").replace(/^\/+/, "");
    if (safeRel.includes("..")) {
      return NextResponse.json({ error: "Invalid path" }, { status: 400 });
    }

    const localResolved = path.resolve(access.localRoot, safeRel);
    if (localResolved.startsWith(access.localRoot + path.sep) && fs.existsSync(localResolved)) {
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
      const storagePath = `${access.storagePrefix}/${safeRel}`;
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

  // 2. List all organised folders & files (Merge Supabase cloud + local disk if running locally)
  const localExists = fs.existsSync(access.localRoot);
  if (sb) {
    const folders = await Promise.all(
      Object.entries(access.folderLabels).map(async ([folderKey, label]) => {
        const fileMap = new Map<string, { name: string; relPath: string; sizeKB: number; ext: string }>();

        // Local disk files (if present)
        if (localExists) {
          const dirPath = path.join(access.localRoot!, folderKey);
          if (fs.existsSync(dirPath)) {
            for (const name of fs.readdirSync(dirPath)) {
              if (name === ".gitkeep" || name.startsWith(".")) continue;
              const full = path.join(dirPath, name);
              const st = fs.statSync(full);
              if (st.isFile()) {
                fileMap.set(name, {
                  name,
                  relPath: `${folderKey}/${name}`,
                  sizeKB: Math.round((st.size / 1024) * 10) / 10,
                  ext: path.extname(name).toLowerCase(),
                });
              }
            }
          }
        }

        // Supabase private storage files
        const { data } = await sb.storage
          .from(STORAGE_BUCKET)
          .list(`${access.storagePrefix}/${folderKey}`, { limit: 200 });
        for (const item of data || []) {
          if (!item.name || item.name === ".gitkeep" || item.name.startsWith(".")) continue;
          if (!fileMap.has(item.name)) {
            fileMap.set(item.name, {
              name: item.name,
              relPath: `${folderKey}/${item.name}`,
              sizeKB: Math.round(((item.metadata?.size || 0) / 1024) * 10) / 10,
              ext: path.extname(item.name).toLowerCase(),
            });
          }
        }

        const files = Array.from(fileMap.values()).sort((a, b) => a.name.localeCompare(b.name));
        return { key: folderKey, label, count: files.length, files };
      })
    );
    return NextResponse.json({
      ok: true,
      available: true,
      entityId: access.entityId,
      source: localExists ? "hybrid" : "supabase",
      folders,
    });
  }

  if (localExists) {
    const folders = Object.entries(access.folderLabels).map(([folderKey, label]) => {
      const dirPath = path.join(access.localRoot!, folderKey);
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
    return NextResponse.json({
      ok: true,
      available: true,
      entityId: access.entityId,
      source: "local",
      folders,
    });
  }

  // Always return the entity's numbered folder structure even if empty
  const emptyFolders = Object.entries(access.folderLabels).map(([folderKey, label]) => ({
    key: folderKey,
    label,
    count: 0,
    files: [],
  }));
  return NextResponse.json({
    ok: true,
    available: true,
    entityId: access.entityId,
    source: "empty",
    folders: emptyFolders,
  });
}

export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  const access = checkVaultAccess(searchParams.get("entityId"));
  if (!access.allowed || !access.storagePrefix || !access.localRoot || !access.folderLabels) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const folder = String(formData.get("folder") || "").trim();
    const file = formData.get("file");

    if (!folder || !access.folderLabels[folder]) {
      return NextResponse.json({ error: "Invalid destination folder" }, { status: 400 });
    }
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "Missing file upload" }, { status: 400 });
    }

    const safeName = sanitizeFileName(file.name);
    if (!safeName) {
      return NextResponse.json({ error: "Invalid file name" }, { status: 400 });
    }

    const buf = Buffer.from(await file.arrayBuffer());
    const ext = path.extname(safeName).toLowerCase();
    const contentType = file.type || getMime(ext);
    const relPath = `${folder}/${safeName}`;
    const storagePath = `${access.storagePrefix}/${relPath}`;

    const sb = getSupabaseAdmin();
    let uploadedCloud = false;
    if (sb) {
      const { error } = await sb.storage.from(STORAGE_BUCKET).upload(storagePath, buf, {
        contentType,
        upsert: true,
      });
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      uploadedCloud = true;
    }

    // Mirror locally if private-vault parent exists on localhost
    const vaultBase = path.resolve(process.cwd(), "private-vault");
    if (fs.existsSync(vaultBase)) {
      const destDir = path.join(access.localRoot, folder);
      fs.mkdirSync(destDir, { recursive: true });
      fs.writeFileSync(path.join(destDir, safeName), buf);
    }

    if (!uploadedCloud && !fs.existsSync(vaultBase)) {
      return NextResponse.json(
        { error: "Supabase storage is not configured on this environment." },
        { status: 503 }
      );
    }

    return NextResponse.json({
      ok: true,
      file: {
        name: safeName,
        relPath,
        sizeKB: Math.round((buf.length / 1024) * 10) / 10,
        ext,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const access = checkVaultAccess(searchParams.get("entityId"));
  if (!access.allowed || !access.storagePrefix || !access.localRoot) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const relFile = searchParams.get("file");
  if (!relFile) {
    return NextResponse.json({ error: "Missing file path" }, { status: 400 });
  }

  const safeRel = relFile.replace(/\\/g, "/").replace(/^\/+/, "");
  if (safeRel.includes("..")) {
    return NextResponse.json({ error: "Invalid path" }, { status: 400 });
  }

  const sb = getSupabaseAdmin();
  if (sb) {
    const storagePath = `${access.storagePrefix}/${safeRel}`;
    await sb.storage.from(STORAGE_BUCKET).remove([storagePath]);
  }

  const localResolved = path.resolve(access.localRoot, safeRel);
  if (localResolved.startsWith(access.localRoot + path.sep) && fs.existsSync(localResolved)) {
    fs.unlinkSync(localResolved);
  }

  return NextResponse.json({ ok: true, deleted: safeRel });
}
