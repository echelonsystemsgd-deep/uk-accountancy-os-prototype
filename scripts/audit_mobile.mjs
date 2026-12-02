import puppeteer from 'puppeteer-core';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  : 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const PORT = 3009;
const BASE_URL = `http://localhost:${PORT}`;

const SCREENSHOT_DIR = path.resolve('audit-artifacts', 'mobile-audit-shots');
if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

const VIEWPORTS = [
  { name: 'iPhone-14-Pro', width: 393, height: 852, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
  { name: 'iPhone-SE', width: 375, height: 667, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
];

const ROUTES = [
  '/',
  '/login',
  '/dashboard',
  '/banking',
  '/sales',
  '/expenses',
  '/ledger',
  '/dla',
  '/properties',
  '/reporting',
  '/tax',
  '/simulator',
];

async function startServer() {
  console.log(`Starting Next.js on port ${PORT}...`);
  const proc = spawn('cmd.exe', ['/c', 'npx', 'next', 'start', '-p', PORT.toString()], {
    stdio: 'ignore',
  });

  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`${BASE_URL}/api/health`);
      if (res.ok || res.status === 404) {
        console.log(`Next.js is up on ${BASE_URL}`);
        return proc;
      }
    } catch (e) {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('Server failed to start');
}

async function audit() {
  let serverProc;
  let browser;
  const auditResults = [];

  try {
    serverProc = await startServer();

    browser = await puppeteer.launch({
      executablePath: CHROME_PATH,
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--hide-scrollbars'],
    });

    const page = await browser.newPage();

    // Authenticate first in localStorage so (os) routes don't redirect to /login
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle0' });
    await page.evaluate(() => {
      localStorage.setItem(
        'mw_accounting_auth',
        JSON.stringify({
          isAuthenticated: true,
          user: {
            id: 'dir_01',
            name: 'Sukhpreet Kaur',
            email: 'sukhpreet@mercianwealth.co.uk',
            role: 'Managing Director & Principal',
            avatar: 'SK',
          },
        })
      );
    });

    for (const vp of VIEWPORTS) {
      console.log(`\n========================================`);
      console.log(`AUDITING VIEWPORT: ${vp.name} (${vp.width}x${vp.height})`);
      console.log(`========================================`);

      await page.setViewport(vp);

      for (const route of ROUTES) {
        const consoleMessages = [];
        const pageErrors = [];

        const onConsole = (msg) => {
          if (msg.type() === 'error' || msg.type() === 'warning') {
            consoleMessages.push(`[${msg.type()}] ${msg.text()}`);
          }
        };
        const onPageError = (err) => {
          pageErrors.push(err.toString());
        };

        page.on('console', onConsole);
        page.on('pageerror', onPageError);

        const url = `${BASE_URL}${route}`;
        await page.goto(url, { waitUntil: 'networkidle0', timeout: 15000 });
        // Allow framer-motion and react transitions to settle
        await new Promise((r) => setTimeout(r, 600));

        // Detect horizontal overflow and overflowing elements
        const overflowData = await page.evaluate((vpWidth) => {
          const docWidth = document.documentElement.scrollWidth;
          const bodyWidth = document.body.scrollWidth;
          const windowWidth = window.innerWidth;
          const hasHorizontalOverflow = docWidth > windowWidth || bodyWidth > windowWidth;

          // Find specific elements sticking outside window width
          const overflowingElements = [];
          const allEls = document.querySelectorAll('*');
          for (const el of allEls) {
            const rect = el.getBoundingClientRect();
            if (rect.right > windowWidth + 2 || rect.left < -2) {
              const tag = el.tagName.toLowerCase();
              const cls = (el.className || '').toString().slice(0, 80);
              const id = el.id ? `#${el.id}` : '';
              overflowingElements.push({
                element: `${tag}${id}.${cls.trim().split(/\s+/).slice(0, 3).join('.')}`,
                left: Math.round(rect.left),
                right: Math.round(rect.right),
                width: Math.round(rect.width),
                overflowAmount: Math.round(Math.max(0, rect.right - windowWidth)),
              });
            }
          }

          return {
            docWidth,
            bodyWidth,
            windowWidth,
            hasHorizontalOverflow,
            overflowingElements: overflowingElements.slice(0, 8),
          };
        }, vp.width);

        // Take full screenshot for visual audit
        const shotName = `${vp.name}_${route.replace(/\//g, '_') || 'home'}.png`;
        const shotPath = path.join(SCREENSHOT_DIR, shotName);
        await page.screenshot({ path: shotPath, fullPage: false });

        auditResults.push({
          viewport: vp.name,
          route,
          hasHorizontalOverflow: overflowData.hasHorizontalOverflow,
          docWidth: overflowData.docWidth,
          windowWidth: overflowData.windowWidth,
          overflowingElements: overflowData.overflowingElements,
          consoleMessages,
          pageErrors,
          screenshot: shotPath,
        });

        console.log(
          `Route: ${route.padEnd(14)} | Overflow: ${
            overflowData.hasHorizontalOverflow
              ? `❌ YES (+${overflowData.docWidth - overflowData.windowWidth}px)`
              : '✅ NO'
          } | Errors: ${pageErrors.length === 0 ? '✅ 0' : `❌ ${pageErrors.length}`}`
        );
        if (overflowData.overflowingElements.length > 0) {
          console.log(`   Overflowing elements sample:`);
          for (const item of overflowData.overflowingElements.slice(0, 3)) {
            console.log(`     - ${item.element}: right=${item.right}px, width=${item.width}px`);
          }
        }
        if (pageErrors.length > 0) {
          console.log(`   Page errors:`, pageErrors);
        }

        page.off('console', onConsole);
        page.off('pageerror', onPageError);
      }
    }

    fs.writeFileSync(
      path.resolve('scripts', 'mobile_audit_report.json'),
      JSON.stringify(auditResults, null, 2)
    );
    console.log(`\nAudit complete! Report written to scripts/mobile_audit_report.json`);
  } finally {
    if (browser) await browser.close();
    if (serverProc) {
      console.log('Stopping Next.js server...');
      serverProc.kill();
      // On Windows ensure node/cmd child is terminated
      try {
        spawn('taskkill', ['/F', '/T', '/PID', serverProc.pid.toString()]);
      } catch (e) {}
    }
  }
}

audit().catch((err) => {
  console.error('Audit failed:', err);
  process.exit(1);
});
