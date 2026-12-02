import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";

function loadEnv() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  const map = {};
  for (const line of lines) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.+)\s*$/);
    if (m) map[m[1]] = m[2].trim();
  }
  return map;
}

const env = loadEnv();
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const sb = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const BUCKET = "client-vault";
const PREFIX = "sukhpreet-kaur-legacy-wealth-limited";
const VAULT_ROOT = path.resolve(process.cwd(), "private-vault", PREFIX);

const { error: bucketErr } = await sb.storage.createBucket(BUCKET, { public: false });
if (bucketErr && !String(bucketErr.message).toLowerCase().includes("already exists")) {
  console.error("Bucket creation note:", bucketErr.message);
}

const folders = fs
  .readdirSync(VAULT_ROOT)
  .filter((name) => name !== "28 Longwood Avenue" && fs.statSync(path.join(VAULT_ROOT, name)).isDirectory());

let uploaded = 0;
let failed = 0;

for (const folder of folders) {
  const dir = path.join(VAULT_ROOT, folder);
  const files = fs.readdirSync(dir).filter((f) => f !== ".gitkeep" && !f.startsWith("."));
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const buf = fs.readFileSync(fullPath);
    const destPath = `${PREFIX}/${folder}/${file}`;
    const ext = path.extname(file).toLowerCase();
    const contentType =
      ext === ".pdf"
        ? "application/pdf"
        : ext === ".png"
        ? "image/png"
        : ext === ".jpg" || ext === ".jpeg"
        ? "image/jpeg"
        : "application/octet-stream";

    const { error } = await sb.storage
      .from(BUCKET)
      .upload(destPath, buf, { contentType, upsert: true });

    if (error) {
      console.error(`FAIL | ${destPath} — ${error.message}`);
      failed++;
    } else {
      uploaded++;
    }
  }
}

console.log(`Supabase Private Vault Upload Complete: ${uploaded} uploaded, ${failed} failed.`);
if (failed > 0) process.exit(1);
