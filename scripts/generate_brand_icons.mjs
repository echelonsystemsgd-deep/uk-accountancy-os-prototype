import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

// 1. Vector Master SVG for Mercian Wealth (512x512)
// Featuring the authentic luxury Cinzel-style 'M' emblem with hairline platinum border
const masterSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="emblemGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="50%" stop-color="#F3F4F6" />
      <stop offset="100%" stop-color="#D1D5DB" />
    </linearGradient>
    <linearGradient id="borderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="rgba(255,255,255,0.28)" />
      <stop offset="50%" stop-color="rgba(255,255,255,0.08)" />
      <stop offset="100%" stop-color="rgba(255,255,255,0.22)" />
    </linearGradient>
  </defs>

  <!-- Background Base -->
  <rect width="512" height="512" rx="108" fill="#000000" />
  
  <!-- Subtle Inner Hairline Border -->
  <rect x="12" y="12" width="488" height="488" rx="96" fill="none" stroke="url(#borderGrad)" stroke-width="3" />

  <!-- Authentic Cinzel Architectural Serif 'M' Emblem -->
  <!-- M glyph geometry: outer left vertical with serif, angled diag down to center, angled diag up to right, outer right vertical with serif -->
  <g fill="url(#emblemGrad)">
    <!-- Top-left Serif -->
    <path d="M 108 132 L 176 132 L 176 150 L 154 150 L 154 350 L 176 350 L 176 368 L 108 368 L 108 350 L 130 350 L 130 150 L 108 150 Z" />
    
    <!-- Diagonal Left-to-Center -->
    <polygon points="144,142 256,334 266,334 186,142" />

    <!-- Diagonal Center-to-Right -->
    <polygon points="246,334 256,334 368,142 326,142" />

    <!-- Top-right Serif & Right Stem -->
    <path d="M 336 132 L 404 132 L 404 150 L 382 150 L 382 350 L 404 350 L 404 368 L 336 368 L 336 350 L 358 350 L 358 150 L 336 150 Z" />

    <!-- Center vertex jewel dot accent -->
    <circle cx="256" cy="358" r="7" fill="#FFFFFF" opacity="0.9" />
  </g>
</svg>
`.trim();

// 2. Vector Maskable SVG (Full-bleed solid black background, M emblem scaled within middle 60% safe zone: 102..410)
const maskableSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="maskEmblemGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="50%" stop-color="#F3F4F6" />
      <stop offset="100%" stop-color="#D1D5DB" />
    </linearGradient>
  </defs>

  <!-- Full-bleed background for Android Adaptive Mask -->
  <rect width="512" height="512" fill="#000000" />

  <!-- Centered and scaled inside safe zone (scale 0.72) -->
  <g transform="translate(71.68, 71.68) scale(0.72)" fill="url(#maskEmblemGrad)">
    <path d="M 108 132 L 176 132 L 176 150 L 154 150 L 154 350 L 176 350 L 176 368 L 108 368 L 108 350 L 130 350 L 130 150 L 108 150 Z" />
    <polygon points="144,142 256,334 266,334 186,142" />
    <polygon points="246,334 256,334 368,142 326,142" />
    <path d="M 336 132 L 404 132 L 404 150 L 382 150 L 382 350 L 404 350 L 404 368 L 336 368 L 336 350 L 358 350 L 358 150 L 336 150 Z" />
    <circle cx="256" cy="358" r="7" fill="#FFFFFF" opacity="0.9" />
  </g>
</svg>
`.trim();

// 3. Safari Pinned Tab SVG (Monochrome black silhouette on transparent background)
const safariSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <path fill="#000000" d="M 108 132 L 176 132 L 176 150 L 154 150 L 154 350 L 176 350 L 176 368 L 108 368 L 108 350 L 130 350 L 130 150 L 108 150 Z" />
  <polygon fill="#000000" points="144,142 256,334 266,334 186,142" />
  <polygon fill="#000000" points="246,334 256,334 368,142 326,142" />
  <path fill="#000000" d="M 336 132 L 404 132 L 404 150 L 382 150 L 382 350 L 404 350 L 404 368 L 336 368 L 336 350 L 358 350 L 358 150 L 336 150 Z" />
  <circle cx="256" cy="358" r="7" fill="#000000" />
</svg>
`.trim();

// Helper to create multi-resolution ICO file from PNG buffers
function createIco(pngBuffers) {
  // pngBuffers: array of { width, height, buffer }
  const count = pngBuffers.length;
  const headerSize = 6;
  const entrySize = 16;
  let offset = headerSize + count * entrySize;

  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0); // Reserved
  header.writeUInt16LE(1, 2); // Type 1 = ICO
  header.writeUInt16LE(count, 4); // Number of images

  const entries = [];
  for (const item of pngBuffers) {
    const entry = Buffer.alloc(entrySize);
    entry.writeUInt8(item.width >= 256 ? 0 : item.width, 0);
    entry.writeUInt8(item.height >= 256 ? 0 : item.height, 1);
    entry.writeUInt8(0, 2); // Color palette
    entry.writeUInt8(0, 3); // Reserved
    entry.writeUInt16LE(1, 4); // Color planes
    entry.writeUInt16LE(32, 6); // Bits per pixel
    entry.writeUInt32LE(item.buffer.length, 8); // Image size in bytes
    entry.writeUInt32LE(offset, 12); // Offset of image data
    entries.push(entry);
    offset += item.buffer.length;
  }

  return Buffer.concat([header, ...entries, ...pngBuffers.map((i) => i.buffer)]);
}

async function run() {
  console.log('Generating vector and raster brand icon suite...');

  const masterBuf = Buffer.from(masterSvg);
  const maskableBuf = Buffer.from(maskableSvg);

  // 1. Vector files
  fs.writeFileSync(path.join(process.cwd(), 'public', 'favicon.svg'), masterSvg);
  fs.writeFileSync(path.join(process.cwd(), 'public', 'safari-pinned-tab.svg'), safariSvg);
  fs.writeFileSync(path.join(process.cwd(), 'app', 'icon.svg'), masterSvg);

  // 2. High-res PWA & Apple Touch Icons
  const icon180 = await sharp(masterBuf).resize(180, 180).png().toBuffer();
  fs.writeFileSync(path.join(process.cwd(), 'public', 'apple-touch-icon.png'), icon180);
  fs.writeFileSync(path.join(process.cwd(), 'app', 'apple-icon.png'), icon180);

  const icon192 = await sharp(masterBuf).resize(192, 192).png().toBuffer();
  fs.writeFileSync(path.join(process.cwd(), 'public', 'icon-192.png'), icon192);

  const icon512 = await sharp(masterBuf).resize(512, 512).png().toBuffer();
  fs.writeFileSync(path.join(process.cwd(), 'public', 'icon-512.png'), icon512);

  // 3. Maskable Android Icons
  const maskable192 = await sharp(maskableBuf).resize(192, 192).png().toBuffer();
  fs.writeFileSync(path.join(process.cwd(), 'public', 'icon-maskable-192.png'), maskable192);

  const maskable512 = await sharp(maskableBuf).resize(512, 512).png().toBuffer();
  fs.writeFileSync(path.join(process.cwd(), 'public', 'icon-maskable-512.png'), maskable512);

  // 4. Windows Tile (mstile-150x150.png)
  const mstile = await sharp(masterBuf).resize(150, 150).png().toBuffer();
  fs.writeFileSync(path.join(process.cwd(), 'public', 'mstile-150x150.png'), mstile);

  // 5. Windows browserconfig.xml
  const browserConfigXml = `<?xml version="1.0" encoding="utf-8"?>
<browserconfig>
  <msapplication>
    <notification>
      <polling-frequency-in-minutes>1440</polling-frequency-in-minutes>
    </notification>
    <tile>
      <square150x150logo src="/mstile-150x150.png"/>
      <TileColor>#000000</TileColor>
    </tile>
  </msapplication>
</browserconfig>
`.trim();
  fs.writeFileSync(path.join(process.cwd(), 'public', 'browserconfig.xml'), browserConfigXml);

  // 6. Multi-resolution ICO: 16x16, 32x32, 48x48
  const ico16 = await sharp(masterBuf).resize(16, 16).png().toBuffer();
  const ico32 = await sharp(masterBuf).resize(32, 32).png().toBuffer();
  const ico48 = await sharp(masterBuf).resize(48, 48).png().toBuffer();

  const multiIco = createIco([
    { width: 16, height: 16, buffer: ico16 },
    { width: 32, height: 32, buffer: ico32 },
    { width: 48, height: 48, buffer: ico48 },
  ]);

  fs.writeFileSync(path.join(process.cwd(), 'public', 'favicon.ico'), multiIco);
  fs.writeFileSync(path.join(process.cwd(), 'app', 'favicon.ico'), multiIco);

  // Also replace public/logo.png with brand emblem if appropriate
  fs.writeFileSync(path.join(process.cwd(), 'public', 'logo.png'), icon512);

  console.log('All brand icons and favicons successfully generated!');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
