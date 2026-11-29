import puppeteer from 'puppeteer-core';
import { spawn } from 'child_process';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  : 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

console.log('Using browser executable:', CHROME_PATH);

async function startNextServer() {
  console.log('Starting next start on port 3008...');
  const proc = spawn('cmd.exe', ['/c', 'npx', 'next', 'start', '-p', '3008'], {
    stdio: 'ignore',
  });

  // Wait for port 3008 to be ready
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch('http://localhost:3008');
      if (res.ok) {
        console.log('Next.js server is ready at http://localhost:3008');
        return proc;
      }
    } catch (e) {
      // wait
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('Next.js server failed to respond within 20s');
}

async function captureHero() {
  let nextProc;
  let browser;
  try {
    nextProc = await startNextServer();

    console.log('Launching headless browser...');
    browser = await puppeteer.launch({
      executablePath: CHROME_PATH,
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--window-size=1200,630',
        '--hide-scrollbars',
      ],
    });

    const page = await browser.newPage();
    await page.setViewport({
      width: 1200,
      height: 630,
      deviceScaleFactor: 2, // High-DPI 2x
    });

    console.log('Navigating to http://localhost:3008 ...');
    await page.goto('http://localhost:3008', {
      waitUntil: 'domcontentloaded',
      timeout: 15000,
    });

    console.log('Waiting 3.5s for fonts & WebGL rendering...');
    await new Promise((r) => setTimeout(r, 3500));

    // Ensure scroll is at 0,0
    await page.evaluate(() => window.scrollTo(0, 0));

    console.log('Capturing screenshot...');
    const buffer = await page.screenshot({
      type: 'png',
    });

    console.log('Processing with Sharp...');
    // Resize high-DPI screenshot to exact 1200x630 dimensions
    const processedPng = await sharp(buffer)
      .resize(1200, 630, { fit: 'cover', position: 'top' })
      .png({ quality: 95, compressionLevel: 9 })
      .toBuffer();

    // MozJPEG compressed version < 110 KB for WhatsApp/iMessage/LinkedIn
    let quality = 82;
    let processedJpg = await sharp(buffer)
      .resize(1200, 630, { fit: 'cover', position: 'top' })
      .jpeg({ quality, mozjpeg: true })
      .toBuffer();

    while (processedJpg.length > 105 * 1024 && quality > 45) {
      quality -= 5;
      processedJpg = await sharp(buffer)
        .resize(1200, 630, { fit: 'cover', position: 'top' })
        .jpeg({ quality, mozjpeg: true })
        .toBuffer();
    }

    console.log(`PNG size: ${(processedPng.length / 1024).toFixed(1)} KB`);
    console.log(`JPG size: ${(processedJpg.length / 1024).toFixed(1)} KB (Quality: ${quality})`);

    // Write targets
    // 1. app/opengraph-image.png (1200x630)
    fs.writeFileSync(path.join(process.cwd(), 'app', 'opengraph-image.png'), processedPng);
    // 2. app/twitter-image.png (1200x630)
    fs.writeFileSync(path.join(process.cwd(), 'app', 'twitter-image.png'), processedPng);
    // 3. public/og-image.png (1200x630)
    fs.writeFileSync(path.join(process.cwd(), 'public', 'og-image.png'), processedPng);
    // 4. public/og-image.jpg (<110 KB)
    fs.writeFileSync(path.join(process.cwd(), 'public', 'og-image.jpg'), processedJpg);

    console.log('Successfully captured and saved all 4 real OG layout snapshot assets!');
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
    if (nextProc) {
      try {
        spawn('taskkill', ['/pid', nextProc.pid, '/f', '/t']);
      } catch (e) {}
    }
  }
}

captureHero().catch((err) => {
  console.error('Error in captureHero:', err);
  process.exit(1);
});
