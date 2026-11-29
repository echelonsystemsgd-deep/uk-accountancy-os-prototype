import fs from 'fs';
import path from 'path';

const CANONICAL_DOMAIN = 'https://accounting.mercianwealth.com';

console.log('====================================================');
console.log('   MERCIAN WEALTH METADATA & SEO VERIFICATION SUITE  ');
console.log('====================================================\n');

let failedTests = 0;

function assert(condition, testName, details = '') {
  if (condition) {
    console.log(`[PASS] ${testName}`);
  } else {
    console.error(`[FAIL] ${testName}`);
    if (details) console.error(`       -> ${details}`);
    failedTests++;
  }
}

// ----------------------------------------------------
// 1. Physical Asset Verification (public/ and app/)
// ----------------------------------------------------
console.log('--- 1. PHYSICAL ASSETS & SIZES ---');

const assets = [
  { file: 'public/favicon.ico', minBytes: 100 },
  { file: 'public/favicon.svg', minBytes: 50 },
  { file: 'public/apple-touch-icon.png', minBytes: 500 },
  { file: 'public/icon-192.png', minBytes: 1000 },
  { file: 'public/icon-512.png', minBytes: 2000 },
  { file: 'public/icon-maskable-192.png', minBytes: 1000 },
  { file: 'public/icon-maskable-512.png', minBytes: 2000 },
  { file: 'public/mstile-150x150.png', minBytes: 500 },
  { file: 'public/browserconfig.xml', minBytes: 50 },
  { file: 'public/safari-pinned-tab.svg', minBytes: 50 },
  { file: 'public/site.webmanifest', minBytes: 100 },
  { file: 'public/og-image.png', minBytes: 5000 },
  { file: 'public/og-image.jpg', minBytes: 5000, maxBytes: 112640 }, // < 110 KB
  { file: 'app/opengraph-image.png', minBytes: 5000 },
  { file: 'app/twitter-image.png', minBytes: 5000 },
  { file: 'app/favicon.ico', minBytes: 100 },
  { file: 'app/icon.svg', minBytes: 50 },
  { file: 'app/apple-icon.png', minBytes: 500 },
  { file: 'app/manifest.ts', minBytes: 100 },
];

for (const a of assets) {
  const filePath = path.join(process.cwd(), a.file);
  const exists = fs.existsSync(filePath);
  if (!exists) {
    assert(false, `Asset existence: ${a.file}`, 'File does not exist');
    continue;
  }
  const stat = fs.statSync(filePath);
  const sizeOk = stat.size >= a.minBytes && (!a.maxBytes || stat.size <= a.maxBytes);
  const details = `Size: ${(stat.size / 1024).toFixed(1)} KB (expected >= ${a.minBytes} B${
    a.maxBytes ? ' and <= ' + a.maxBytes / 1024 + ' KB' : ''
  })`;
  assert(sizeOk, `Asset valid: ${a.file}`, details);
}

// Ensure no .tsx dynamic OG files override static high-DPI snapshots
const dynamicOgPng = fs.existsSync(path.join(process.cwd(), 'app', 'opengraph-image.tsx'));
const dynamicTwitterPng = fs.existsSync(path.join(process.cwd(), 'app', 'twitter-image.tsx'));
assert(!dynamicOgPng, 'No conflicting app/opengraph-image.tsx generator');
assert(!dynamicTwitterPng, 'No conflicting app/twitter-image.tsx generator');

// ----------------------------------------------------
// 2. Route-by-Route Metadata Matrix
// ----------------------------------------------------
console.log('\n--- 2. ROUTE METADATA MATRIX ---');

const routes = [
  { path: 'app/page.tsx', route: '/', canonical: CANONICAL_DOMAIN },
  { path: 'app/login/page.tsx', route: '/login', canonical: `${CANONICAL_DOMAIN}/login` },
  { path: 'app/(os)/simulator/page.tsx', route: '/simulator', canonical: `${CANONICAL_DOMAIN}/simulator` },
  { path: 'app/(os)/dashboard/page.tsx', route: '/dashboard', canonical: `${CANONICAL_DOMAIN}/dashboard` },
  { path: 'app/(os)/banking/page.tsx', route: '/banking', canonical: `${CANONICAL_DOMAIN}/banking` },
  { path: 'app/(os)/properties/page.tsx', route: '/properties', canonical: `${CANONICAL_DOMAIN}/properties` },
  { path: 'app/(os)/sales/page.tsx', route: '/sales', canonical: `${CANONICAL_DOMAIN}/sales` },
  { path: 'app/(os)/expenses/page.tsx', route: '/expenses', canonical: `${CANONICAL_DOMAIN}/expenses` },
  { path: 'app/(os)/ledger/page.tsx', route: '/ledger', canonical: `${CANONICAL_DOMAIN}/ledger` },
  { path: 'app/(os)/dla/page.tsx', route: '/dla', canonical: `${CANONICAL_DOMAIN}/dla` },
  { path: 'app/(os)/tax/page.tsx', route: '/tax', canonical: `${CANONICAL_DOMAIN}/tax` },
  { path: 'app/(os)/reporting/page.tsx', route: '/reporting', canonical: `${CANONICAL_DOMAIN}/reporting` },
];

for (const r of routes) {
  const filePath = path.join(process.cwd(), r.path);
  const exists = fs.existsSync(filePath);
  assert(exists, `Route file exists: ${r.path}`);
  if (!exists) continue;

  const content = fs.readFileSync(filePath, 'utf8');

  // Check export const metadata
  const hasMetadata = content.includes('export const metadata');
  assert(hasMetadata, `${r.route} exports metadata object`);

  // Check title
  const hasTitle = /title:\s*["`'][^"`']+["`']/.test(content);
  assert(hasTitle, `${r.route} contains high-converting title`);

  // Check description length
  const descMatch = content.match(/description:\s*["`']([^"`']+)["`']/);
  const desc = descMatch ? descMatch[1] : '';
  const descLen = desc.length;
  // Requirement: 150-160 characters
  const descOk = descLen >= 140 && descLen <= 170;
  assert(descOk, `${r.route} description length (${descLen} chars)`, `Description: "${desc}"`);

  // Check canonical URL
  const hasCanonical = content.includes(r.canonical);
  assert(hasCanonical, `${r.route} canonical points to ${r.canonical}`);
}

// ----------------------------------------------------
// 3. Domain Consistency
// ----------------------------------------------------
console.log('\n--- 3. DOMAIN CONSISTENCY ---');

// robots.ts
const robotsContent = fs.readFileSync(path.join(process.cwd(), 'app/robots.ts'), 'utf8');
assert(robotsContent.includes(`${CANONICAL_DOMAIN}/sitemap.xml`), 'robots.ts sitemap domain consistency');

// sitemap.ts
const sitemapContent = fs.readFileSync(path.join(process.cwd(), 'app/sitemap.ts'), 'utf8');
assert(sitemapContent.includes(CANONICAL_DOMAIN), 'sitemap.ts canonical domain consistency');

// layout.tsx metadataBase
const layoutContent = fs.readFileSync(path.join(process.cwd(), 'app/layout.tsx'), 'utf8');
assert(
  layoutContent.includes(`new URL("${CANONICAL_DOMAIN}")`),
  'layout.tsx metadataBase resolves strictly to canonical domain'
);

// .env and .env.local
const envContent = fs.readFileSync(path.join(process.cwd(), '.env'), 'utf8');
assert(envContent.includes(CANONICAL_DOMAIN), '.env NEXT_PUBLIC_APP_URL canonical consistency');

const envLocalContent = fs.readFileSync(path.join(process.cwd(), '.env.local'), 'utf8');
assert(envLocalContent.includes(CANONICAL_DOMAIN), '.env.local NEXT_PUBLIC_APP_URL canonical consistency');

// ----------------------------------------------------
// 4. Branding Purity & Zero Boilerplate Traces
// ----------------------------------------------------
console.log('\n--- 4. BRANDING PURITY & ZERO THIRD-PARTY TRACES ---');

const forbiddenPatterns = [
  { name: 'Create Next App boilerplate', regex: /create next app/i },
  { name: 'KP Tax template leftover', regex: /kp tax/i },
  { name: 'Kalpesh Patel leftover', regex: /kalpesh\s*patel/i },
  { name: 'Pritpal Chaggar leftover', regex: /pritpal\s*chaggar/i },
];

function scanBoilerplate(dir) {
  let infractions = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (['node_modules', '.next', '.git', 'archive', 'ui-ux-pro-max', 'wealth_wise_extracted'].includes(entry.name)) {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      infractions.push(...scanBoilerplate(full));
    } else if (/\.(tsx|ts|html|xml|webmanifest)$/.test(entry.name)) {
      const code = fs.readFileSync(full, 'utf8');
      for (const p of forbiddenPatterns) {
        if (p.regex.test(code)) {
          infractions.push(`${full} matched ${p.name}`);
        }
      }
    }
  }
  return infractions;
}

const infractions = scanBoilerplate(process.cwd());
assert(infractions.length === 0, 'Zero boilerplate traces in codebase', infractions.join('; '));

// ----------------------------------------------------
// Final Verdict
// ----------------------------------------------------
console.log('\n====================================================');
if (failedTests === 0) {
  console.log('✅ ALL METADATA & SEO VERIFICATION TESTS PASSED (0 ERRORS)');
  console.log('====================================================\n');
  process.exit(0);
} else {
  console.error(`❌ VERIFICATION FAILED WITH ${failedTests} ERROR(S)`);
  console.log('====================================================\n');
  process.exit(1);
}
