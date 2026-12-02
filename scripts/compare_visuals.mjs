import puppeteer from 'puppeteer-core';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  : 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const PORT = 3012;
const BASE_URL = `http://localhost:${PORT}`;

const OUT_DIR = path.resolve('audit-artifacts', 'mercian-audit');
if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

const PAGES = [
  { name: 'home', route: '/' },
  { name: 'custom-software', route: '/custom-software' },
  { name: 'work', route: '/work' },
  { name: 'about', route: '/about' },
  { name: 'contact', route: '/contact' },
  { name: 'privacy', route: '/privacy' },
];

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900, isMobile: false },
  { name: 'mobile-iphone14', width: 393, height: 852, isMobile: true, hasTouch: true },
  { name: 'mobile-se', width: 375, height: 667, isMobile: true, hasTouch: true },
];

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function run() {
  console.log(`\n========================================`);
  console.log(` MERCIAN VS CERBO VISUAL AUDIT SUITE`);
  console.log(`========================================\n`);

  // Start Next.js production server
  console.log(`Starting Next.js server on port ${PORT}...`);
  const server = spawn('cmd.exe', ['/c', 'npx', 'next', 'start', '-p', String(PORT)], {
    stdio: 'ignore',
  });

  // Wait for server to respond
  for (let i = 0; i < 30; i++) {
    try {
      const res = await fetch(`${BASE_URL}/api/health`);
      if (res.ok) {
        console.log(`Next.js server is ready at ${BASE_URL}!`);
        break;
      }
    } catch {}
    await sleep(500);
  }

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  let totalTests = 0;
  let passedTests = 0;
  let failedTests = 0;

  const auditResults = [];

  try {
    for (const p of PAGES) {
      console.log(`\nTesting page: ${p.name} (${p.route})`);

      for (const vp of VIEWPORTS) {
        const page = await browser.newPage();
        const pageErrors = [];
        page.on('pageerror', (err) => pageErrors.push(err.message));
        page.on('error', (err) => pageErrors.push(err.message));

        await page.setViewport({
          width: vp.width,
          height: vp.height,
          isMobile: vp.isMobile,
          hasTouch: vp.hasTouch,
        });

        try {
          await page.goto(`${BASE_URL}${p.route}`, {
            waitUntil: 'networkidle2',
            timeout: 25000,
          });
          await sleep(1500); // Allow animations and WebGL to render

          // Check horizontal overflow
          const overflow = await page.evaluate(() => {
            const docWidth = document.documentElement.clientWidth;
            const scrollWidth = document.documentElement.scrollWidth;
            return {
              docWidth,
              scrollWidth,
              hasOverflow: scrollWidth > docWidth + 1,
            };
          });

          // Screenshot
          const shotName = `${p.name}-${vp.name}.png`;
          const shotPath = path.join(OUT_DIR, shotName);
          await page.screenshot({ path: shotPath, fullPage: true });

          totalTests++;
          const pass = !overflow.hasOverflow && pageErrors.length === 0;
          if (pass) {
            passedTests++;
            console.log(
              `  [PASS] [${vp.name}] ${p.name}: Zero overflow (${overflow.scrollWidth}px == ${overflow.docWidth}px), Zero errors. Shot: ${shotName}`
            );
          } else {
            failedTests++;
            console.error(
              `  [FAIL] [${vp.name}] ${p.name}: Overflow=${overflow.hasOverflow} (${overflow.scrollWidth}px > ${overflow.docWidth}px), Errors=${pageErrors.length}`
            );
          }

          auditResults.push({
            page: p.name,
            viewport: vp.name,
            overflow,
            errors: pageErrors,
            screenshot: shotPath,
            pass,
          });
        } catch (err) {
          failedTests++;
          console.error(`  [ERROR] Failed to load ${p.route} on ${vp.name}:`, err.message);
        } finally {
          await page.close();
        }
      }
    }
  } finally {
    await browser.close();
    server.kill();
  }

  console.log(`\n========================================`);
  console.log(` VISUAL AUDIT SUMMARY: Passed: ${passedTests} | Failed: ${failedTests} | Total: ${totalTests}`);
  console.log(`========================================\n`);

  fs.writeFileSync(
    path.join(OUT_DIR, 'visual_audit_report.json'),
    JSON.stringify(auditResults, null, 2)
  );

  if (failedTests > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
