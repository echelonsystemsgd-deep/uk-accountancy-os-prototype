import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  : 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const OUT_DIR = path.resolve('audit-artifacts', 'audit-evidence');
if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

async function capture() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', err => errors.push(err.toString()));

  // 1. Desktop 1440x900 - Hero
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(OUT_DIR, 'desktop_hero.png') });
  console.log('Saved desktop_hero.png');

  // Desktop scrolled to Section 02 & 03
  await page.evaluate(() => window.scrollBy(0, 1000));
  await new Promise(r => setTimeout(r, 1500));
  await page.screenshot({ path: path.join(OUT_DIR, 'desktop_sec02.png') });
  console.log('Saved desktop_sec02.png');

  // 2. Mobile 393x852 (iPhone 14 Pro) - Top
  await page.setViewport({ width: 393, height: 852, isMobile: true, hasTouch: true });
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(OUT_DIR, 'mobile_top_393.png') });
  console.log('Saved mobile_top_393.png');

  // Mobile scrolled down 450px - inspect sticky header
  await page.evaluate(() => window.scrollBy(0, 450));
  await new Promise(r => setTimeout(r, 1500));
  await page.screenshot({ path: path.join(OUT_DIR, 'mobile_scrolled_393.png') });
  console.log('Saved mobile_scrolled_393.png');

  // Mobile scrolled down to Section 2 (Calculator)
  await page.evaluate(() => window.scrollBy(0, 600));
  await new Promise(r => setTimeout(r, 1500));
  await page.screenshot({ path: path.join(OUT_DIR, 'mobile_sec02_393.png') });
  console.log('Saved mobile_sec02_393.png');

  // 3. Mobile 375x667 (iPhone SE) - Top
  await page.setViewport({ width: 375, height: 667, isMobile: true, hasTouch: true });
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(OUT_DIR, 'mobile_se_375.png') });
  console.log('Saved mobile_se_375.png');

  await browser.close();
  console.log('Errors encountered:', errors);
}

capture().catch(err => {
  console.error('Capture failed:', err);
  process.exit(1);
});
