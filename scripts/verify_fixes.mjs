import puppeteer from "puppeteer-core";
import fs from "fs";
import path from "path";

const CHROME_PATH = fs.existsSync("C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe")
  ? "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
  : "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

const BASE_URL = "http://localhost:3000";
const OUT_DIR = path.resolve("public", "audit-evidence");
if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

// Minimal valid PDF containing realistic UK supplier invoice text
function buildSampleInvoicePdf() {
  const lines = [
    "BT",
    "/F1 12 Tf",
    "50 750 Td",
    "(British Gas Commercial Services Ltd) Tj",
    "0 -20 Td",
    "(Invoice No: INV-88421) Tj",
    "0 -20 Td",
    "(Invoice Date: 14/03/2026) Tj",
    "0 -20 Td",
    "(Due Date: 28/03/2026) Tj",
    "0 -20 Td",
    "(Annual Boiler Service & Gas Safety Certificate CP12) Tj",
    "0 -20 Td",
    "(Subtotal: £250.00) Tj",
    "0 -20 Td",
    "(VAT 20%: £50.00) Tj",
    "0 -20 Td",
    "(Total Due: £300.00) Tj",
    "ET",
  ].join("\n");

  const objects = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
    `4 0 obj\n<< /Length ${Buffer.byteLength(lines, "latin1")} >>\nstream\n${lines}\nendstream\nendobj\n`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "latin1"));
    pdf += obj;
  }
  const xrefOffset = Buffer.byteLength(pdf, "latin1");
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(pdf, "latin1");
}

async function run() {
  const results = [];
  const check = (name, pass, detail = "") => {
    results.push({ name, pass, detail });
    console.log(`${pass ? "PASS" : "FAIL"} | ${name}${detail ? " — " + detail : ""}`);
  };

  // 1. Middleware Protection Check (Unauthenticated HTTP)
  const adminRes = await fetch(`${BASE_URL}/admin`, { redirect: "manual" });
  check(
    "Unauthenticated /admin blocked & redirected to /login",
    adminRes.status === 307 && (adminRes.headers.get("location") || "").includes("/login"),
    `status=${adminRes.status} location=${adminRes.headers.get("location")}`
  );

  const dashRes = await fetch(`${BASE_URL}/dashboard`, { redirect: "manual" });
  check(
    "Unauthenticated /dashboard blocked & redirected to /login",
    dashRes.status === 307 && (dashRes.headers.get("location") || "").includes("/login"),
    `status=${dashRes.status} location=${dashRes.headers.get("location")}`
  );

  // 2. Public Simulator, Subpages & Zero Private Client Leak Check
  const forbiddenPublicStrings = [
    "sukhpreet",
    "legacy wealth",
    "15984210",
    "16091244",
    "16029415",
    "mercian wealth automation",
  ];
  for (const route of ["/", "/simulator", "/custom-software", "/work", "/about", "/contact", "/privacy", "/login"]) {
    const r = await fetch(`${BASE_URL}${route}`, { redirect: "manual" });
    const html = (await r.text()).toLowerCase();
    const leaked = forbiddenPublicStrings.filter((s) => html.includes(s));
    check(
      `Public route ${route} accessible (200) with 0 private client entity leaks`,
      r.status === 200 && leaked.length === 0,
      `status=${r.status}, leaked=${JSON.stringify(leaked)}`
    );
    if (route === "/") {
      check(
        "Public footer includes mercianwealth.com attribution button",
        html.includes("https://mercianwealth.com") && html.includes("designed"),
        "checked mercianwealth.com link"
      );
    }
  }

  // 2b. Verify BOTH Client Director Logins via /api/auth/login
  const loginA = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "mercianwealthgs@gmail.com",
      password: "Gurtej@2008#!!",
    }),
  });
  const loginAJson = await loginA.json();
  check(
    "Client Login #1 (mercianwealthgs@gmail.com / Gurtej@2008#!!) authenticates cleanly",
    loginA.ok && loginAJson.authenticated === true && loginAJson.user?.entityId === "mercian_automation",
    `status=${loginA.status}, entity=${loginAJson.user?.entityId}`
  );

  const loginB = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "kaur.sukhpreet14@hotmail.co.uk",
      password: "WAHEguru1#!!",
    }),
  });
  const loginBJson = await loginB.json();
  check(
    "Client Login #2 (kaur.sukhpreet14@hotmail.co.uk / WAHEguru1#!!) authenticates cleanly",
    loginB.ok && loginBJson.authenticated === true && loginBJson.user?.entityId === "legacy_wealth",
    `status=${loginB.status}, entity=${loginBJson.user?.entityId}`
  );

  // 3. Server-Side PDF Upload & Parsing API Check
  const samplePdfBuf = buildSampleInvoicePdf();
  const samplePdfPath = path.join(OUT_DIR, "test_supplier_invoice.pdf");
  fs.writeFileSync(samplePdfPath, samplePdfBuf);

  const fd = new FormData();
  fd.append("file", new Blob([samplePdfBuf], { type: "application/pdf" }), "british_gas_invoice.pdf");
  fd.append("entityId", "legacy_wealth");
  fd.append("docType", "bill");
  const parseRes = await fetch(`${BASE_URL}/api/documents/parse`, { method: "POST", body: fd });
  const parseJson = await parseRes.json();
  check(
    "PDF Invoice Upload & Parse API extracts real fields",
    parseRes.ok &&
      parseJson.ok &&
      parseJson.parsed?.referenceNumber === "INV-88421" &&
      parseJson.parsed?.totalAmount === 300 &&
      parseJson.parsed?.subtotal === 250,
    `ref=${parseJson.parsed?.referenceNumber}, net=${parseJson.parsed?.subtotal}, vat=${parseJson.parsed?.vatAmount}, total=${parseJson.parsed?.totalAmount}, party=${parseJson.parsed?.counterpartyName}`
  );

  // 4. Browser End-to-End Test (Landing routing, Login, Mobile Dropdown, Banking Layout, UI PDF Upload)
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const page = await browser.newPage();
  const consoleErrors = [];
  page.on("pageerror", (e) => consoleErrors.push(e.toString()));

  // Landing Page CTA Audit
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle2", timeout: 30000 });
  const landingAudit = await page.evaluate(() => {
    const headerPortalLinks = Array.from(document.querySelectorAll("header a")).filter((a) =>
      ["/login", "/dashboard"].includes(a.getAttribute("href") || "")
    );
    const mainLinks = Array.from(document.querySelectorAll("main a")).map((a) => ({
      text: a.innerText.trim(),
      href: a.getAttribute("href"),
    }));
    const badMainLinks = mainLinks.filter((l) =>
      ["/login", "/dashboard", "/properties", "/banking", "/ledger"].includes(l.href || "")
    );
    return { headerPortalCount: headerPortalLinks.length, badMainLinks, totalMainLinks: mainLinks.length };
  });
  check(
    "Landing page has ONLY 1 header Client Portal link and 0 main-content backend/login links",
    landingAudit.headerPortalCount === 1 && landingAudit.badMainLinks.length === 0,
    JSON.stringify(landingAudit)
  );

  // Click Interactive Simulator on Landing Page -> should stay on /simulator (NOT /login!)
  await page.goto(`${BASE_URL}/simulator`, { waitUntil: "networkidle2", timeout: 30000 });
  check(
    "Interactive Simulator loads publicly without redirecting to /login",
    page.url().endsWith("/simulator"),
    `url=${page.url()}`
  );

  // Test Login Flow on Mobile Viewport (393x852)
  await page.setViewport({ width: 393, height: 852, isMobile: true, hasTouch: true });
  await page.goto(`${BASE_URL}/login`, { waitUntil: "networkidle2", timeout: 30000 });
  await page.type('input[type="email"]', "kaur.sukhpreet14@hotmail.co.uk");
  await page.type('input[type="password"]', "WAHEguru1#!!");
  await Promise.all([
    page.waitForNavigation({ waitUntil: "networkidle2", timeout: 30000 }),
    page.click('button[type="submit"]'),
  ]);
  check(
    "Authorized director login succeeds and unlocks /dashboard",
    page.url().includes("/dashboard"),
    `url=${page.url()}`
  );

  // Open Mobile Entity Switcher Dropdown & Capture Screenshot (Image 1 fix verification)
  await new Promise((r) => setTimeout(r, 800));
  const switcherBtn = await page.$('header button[aria-haspopup="menu"]');
  if (switcherBtn) await switcherBtn.click();
  await new Promise((r) => setTimeout(r, 400));

  const dropdownBox = await page.evaluate(() => {
    const dd = document.querySelector('header .fixed.top-\\[72px\\]');
    if (!dd) return null;
    const rect = dd.getBoundingClientRect();
    return { top: rect.top, left: rect.left, right: rect.right, bottom: rect.bottom };
  });
  check(
    "Mobile Entity Switcher dropdown renders cleanly below 64px header (not clipped at top)",
    Boolean(dropdownBox && dropdownBox.top >= 64 && dropdownBox.left >= 0 && dropdownBox.right <= 394),
    JSON.stringify(dropdownBox)
  );
  await page.screenshot({ path: path.join(OUT_DIR, "fixed_mobile_dashboard_dropdown.png") });

  // Switch entity to Mercian Wealth Automation & reload to verify session persists!
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll("header button"));
    const mwa = btns.find((b) => b.innerText.includes("Mercian Wealth Automation"));
    if (mwa) mwa.click();
  });
  await new Promise((r) => setTimeout(r, 500));
  await page.reload({ waitUntil: "networkidle2", timeout: 30000 });
  check(
    "Switching Dual-Context entity persists across reload without logging out",
    page.url().includes("/dashboard"),
    `url=${page.url()}`
  );

  // Navigate to Banking & Capture Mobile Screenshot (Image 2 fix verification)
  await page.goto(`${BASE_URL}/banking`, { waitUntil: "networkidle2", timeout: 30000 });
  await new Promise((r) => setTimeout(r, 600));
  const bankingOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  check("Mobile Banking page has zero horizontal overflow", !bankingOverflow);
  await page.screenshot({ path: path.join(OUT_DIR, "fixed_mobile_banking.png") });

  // Navigate to Expenses & Test Real PDF Invoice Upload via UI!
  await page.goto(`${BASE_URL}/expenses`, { waitUntil: "networkidle2", timeout: 30000 });
  await new Promise((r) => setTimeout(r, 500));
  const fileInput = await page.$('input[type="file"]');
  await fileInput.uploadFile(samplePdfPath);
  await new Promise((r) => setTimeout(r, 1500));
  const extractedSupplier = await page.evaluate(() => {
    const inp = document.querySelector('form input[type="text"]');
    return inp ? inp.value : "";
  });
  check(
    "Expenses UI PDF upload opens modal and auto-fills Supplier from PDF",
    extractedSupplier.toLowerCase().includes("british gas"),
    `supplier="${extractedSupplier}"`
  );
  await page.screenshot({ path: path.join(OUT_DIR, "fixed_mobile_expenses_pdf_upload.png") });

  await browser.close();
  fs.unlinkSync(samplePdfPath);

  check("Zero unhandled runtime page errors", consoleErrors.length === 0, JSON.stringify(consoleErrors));

  const failed = results.filter((r) => !r.pass);
  console.log(`\nSummary: ${results.length - failed.length}/${results.length} checks passed.`);
  if (failed.length > 0) process.exit(1);
}

run().catch((err) => {
  console.error("Verification failed:", err);
  process.exit(1);
});
