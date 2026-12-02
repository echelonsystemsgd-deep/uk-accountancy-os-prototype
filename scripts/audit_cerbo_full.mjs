import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  : 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const OUT_DIR = path.resolve('audit-artifacts', 'cerbo-audit');
if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

const PAGES = [
  { name: 'home', url: 'https://cerbosolutions.com/en/' },
  { name: 'custom-software', url: 'https://cerbosolutions.com/en/custom-software/' },
  { name: 'work', url: 'https://cerbosolutions.com/en/work/' },
  { name: 'about', url: 'https://cerbosolutions.com/en/about/' },
  { name: 'contact', url: 'https://cerbosolutions.com/en/contact/' },
  { name: 'privacy', url: 'https://cerbosolutions.com/en/privacy/' },
];

async function run() {
  console.log(`Launching Chrome from ${CHROME_PATH}...`);
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-web-security'],
  });

  const auditReport = [];

  for (const p of PAGES) {
    console.log(`\nAuditing ${p.name} (${p.url})...`);
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });

    try {
      await page.goto(p.url, { waitUntil: 'networkidle2', timeout: 30000 });
      await new Promise(r => setTimeout(r, 2000)); // wait for animations & canvas

      // Desktop screenshot
      const shotPathDesktop = path.join(OUT_DIR, `${p.name}-desktop.png`);
      await page.screenshot({ path: shotPathDesktop, fullPage: true });

      // Mobile screenshot
      await page.setViewport({ width: 393, height: 852, isMobile: true, hasTouch: true });
      await new Promise(r => setTimeout(r, 1000));
      const shotPathMobile = path.join(OUT_DIR, `${p.name}-mobile.png`);
      await page.screenshot({ path: shotPathMobile, fullPage: true });

      // Extract DOM metadata, structure & content
      const pageInfo = await page.evaluate(() => {
        const title = document.title;
        const metaDesc = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';
        
        // Navigation items
        const navLinks = Array.from(document.querySelectorAll('nav a, header a')).map(a => ({
          text: a.innerText.trim(),
          href: a.getAttribute('href'),
        }));

        // Section details
        const sections = Array.from(document.querySelectorAll('section, main > div, article')).map(sec => {
          const h1 = sec.querySelector('h1')?.innerText?.trim() || '';
          const h2 = sec.querySelector('h2')?.innerText?.trim() || '';
          const h3 = sec.querySelector('h3')?.innerText?.trim() || '';
          const paragraphs = Array.from(sec.querySelectorAll('p')).map(p => p.innerText.trim()).filter(Boolean);
          const buttons = Array.from(sec.querySelectorAll('button, a.btn, a[class*="btn"], a[class*="button"]')).map(b => b.innerText.trim()).filter(Boolean);
          return {
            id: sec.id,
            className: sec.className,
            heading: h1 || h2 || h3,
            paragraphs: paragraphs.slice(0, 5),
            buttons,
          };
        }).filter(s => s.heading || s.paragraphs.length > 0);

        // Footer items
        const footerLinks = Array.from(document.querySelectorAll('footer a')).map(a => ({
          text: a.innerText.trim(),
          href: a.getAttribute('href'),
        }));

        return {
          title,
          metaDesc,
          navLinks,
          sections,
          footerLinks,
        };
      });

      auditReport.push({
        ...p,
        ...pageInfo,
        desktopShot: shotPathDesktop,
        mobileShot: shotPathMobile,
      });

      console.log(`  Title: ${pageInfo.title}`);
      console.log(`  Sections count: ${pageInfo.sections.length}`);
    } catch (err) {
      console.error(`  Error auditing ${p.name}:`, err.message);
    } finally {
      await page.close();
    }
  }

  await browser.close();

  fs.writeFileSync(
    path.join(OUT_DIR, 'cerbo_audit_report.json'),
    JSON.stringify(auditReport, null, 2)
  );

  console.log(`\nAudit finished! Report saved to ${path.join(OUT_DIR, 'cerbo_audit_report.json')}`);
}

run().catch(console.error);
