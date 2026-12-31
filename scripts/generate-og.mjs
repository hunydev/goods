import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(process.cwd());
const PUBLIC_DIR = path.join(ROOT, 'public');

async function roundedCardBuffer(filePath, size = 236, radius = 30) {
  const mask = Buffer.from(
    `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg"><rect width="${size}" height="${size}" rx="${radius}" ry="${radius}" fill="#fff"/></svg>`
  );
  return sharp(filePath)
    .resize(size, size, { fit: 'cover' })
    .composite([{ input: mask, blend: 'dest-in' }])
    .png()
    .toBuffer();
}

async function generateIcons() {
  const faviconSvg = await readFile(path.join(PUBLIC_DIR, 'favicon.svg'));
  await sharp(faviconSvg).resize(32, 32).png({ compressionLevel: 9 }).toFile(path.join(PUBLIC_DIR, 'favicon-32x32.png'));
  await sharp(faviconSvg).resize(180, 180).png({ compressionLevel: 9 }).toFile(path.join(PUBLIC_DIR, 'apple-touch-icon.png'));
  await sharp(faviconSvg).resize(512, 512).png({ compressionLevel: 9 }).toFile(path.join(PUBLIC_DIR, 'icon-512.png'));
  console.log('Generated favicon-32x32.png, apple-touch-icon.png, icon-512.png');
}

async function generateOgCover() {
  const p1 = path.join(PUBLIC_DIR, 'products', 'origin-00-heavyweight-tee.webp');
  const p2 = path.join(PUBLIC_DIR, 'products', 'cyborg-mk2-tech-sweatshirt.webp');
  const p3 = path.join(PUBLIC_DIR, 'products', 'origin-big-ceramic-mug-380.webp');
  const p4 = path.join(PUBLIC_DIR, 'products', 'night-coder-dark-hoodie.webp');

  if (![p1, p2, p3, p4].every((p) => existsSync(p))) {
    throw new Error('Missing product WebP photos; run import-product-photos.mjs first.');
  }

  const [card1, card2, card3, card4] = await Promise.all([
    roundedCardBuffer(p1, 236, 30),
    roundedCardBuffer(p2, 236, 30),
    roundedCardBuffer(p3, 236, 30),
    roundedCardBuffer(p4, 236, 30),
  ]);

  const bgSvg = `
  <svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FAF7F2"/>
        <stop offset="100%" stop-color="#EFE7DA"/>
      </linearGradient>
      <radialGradient id="glow1" cx="0.82" cy="0.22" r="0.45">
        <stop offset="0%" stop-color="#F25427" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="#F25427" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="glow2" cx="0.18" cy="0.88" r="0.42">
        <stop offset="0%" stop-color="#2A9D9F" stop-opacity="0.15"/>
        <stop offset="100%" stop-color="#2A9D9F" stop-opacity="0"/>
      </radialGradient>
      <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.2" fill="#1A1715" fill-opacity="0.08"/>
      </pattern>
    </defs>

    <rect width="1200" height="630" fill="url(#bg)"/>
    <rect width="1200" height="630" fill="url(#dots)"/>
    <rect width="1200" height="630" fill="url(#glow1)"/>
    <rect width="1200" height="630" fill="url(#glow2)"/>
    <rect x="28" y="28" width="1144" height="574" rx="30" fill="none" stroke="#1A1715" stroke-opacity="0.12" stroke-width="2"/>

    <rect x="68" y="74" width="322" height="40" rx="20" fill="#1A1715"/>
    <circle cx="92" cy="94" r="6" fill="#F25427"/>
    <text x="110" y="99" fill="#FAF7F2" font-family="DejaVu Sans, Arial, sans-serif" font-size="15" font-weight="700" letter-spacing="1.8">VIRTUAL MERCH FLAGSHIP</text>

    <text x="68" y="200" fill="#1A1715" font-family="DejaVu Sans, Arial, sans-serif" font-size="72" font-weight="800" letter-spacing="-2">GOODS</text>
    <text x="68" y="274" fill="#F25427" font-family="DejaVu Sans, Arial, sans-serif" font-size="68" font-weight="800" letter-spacing="-1.5">.HUNY.DEV</text>

    <text x="68" y="334" fill="#47403A" font-family="DejaVu Sans, Arial, sans-serif" font-size="24" font-weight="600">Huny Bird Official Virtual Goods Store</text>
    <text x="68" y="370" fill="#6E655D" font-family="DejaVu Sans, Arial, sans-serif" font-size="19" font-weight="500">Apparel · Drinkware · Desk &amp; Tech · Keyrings · Motion</text>

    <g transform="translate(68, 418)">
      <rect width="160" height="76" rx="18" fill="#FFFFFF" stroke="#E0D7C9" stroke-width="1.5"/>
      <text x="20" y="38" fill="#1A1715" font-family="DejaVu Sans Mono, monospace" font-size="28" font-weight="800">44+</text>
      <text x="20" y="60" fill="#6E655D" font-family="DejaVu Sans, Arial, sans-serif" font-size="12.5" font-weight="700">STUDIO GOODS</text>

      <rect x="174" width="164" height="76" rx="18" fill="#FFFFFF" stroke="#E0D7C9" stroke-width="1.5"/>
      <text x="194" y="38" fill="#F25427" font-family="DejaVu Sans Mono, monospace" font-size="28" font-weight="800">223</text>
      <text x="194" y="60" fill="#6E655D" font-family="DejaVu Sans, Arial, sans-serif" font-size="12.5" font-weight="700">MASCOT ASSETS</text>

      <rect x="352" width="174" height="76" rx="18" fill="#1A1715"/>
      <text x="372" y="38" fill="#F5B727" font-family="DejaVu Sans Mono, monospace" font-size="21" font-weight="800">CUSTOM LAB</text>
      <text x="372" y="60" fill="#C9C1B8" font-family="DejaVu Sans, Arial, sans-serif" font-size="12.5" font-weight="600">BUILD YOUR OWN</text>
    </g>

    <text x="68" y="556" fill="#7D7369" font-family="DejaVu Sans Mono, monospace" font-size="15" font-weight="700" letter-spacing="1.2">POWERED BY MASCOT.HUNY.DEV  ·  COUPON: HUNYBIRD20</text>
  </svg>
  `;

  const overlaySvg = `
  <svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
    <rect x="642" y="70" width="236" height="236" rx="30" fill="none" stroke="#1A1715" stroke-opacity="0.12" stroke-width="2"/>
    <rect x="898" y="70" width="236" height="236" rx="30" fill="none" stroke="#1A1715" stroke-opacity="0.18" stroke-width="2"/>
    <rect x="642" y="326" width="236" height="236" rx="30" fill="none" stroke="#1A1715" stroke-opacity="0.12" stroke-width="2"/>
    <rect x="898" y="326" width="236" height="236" rx="30" fill="none" stroke="#1A1715" stroke-opacity="0.12" stroke-width="2"/>

    <rect x="656" y="84" width="102" height="24" rx="12" fill="#F25427"/>
    <text x="707" y="100" text-anchor="middle" fill="#FFFFFF" font-family="DejaVu Sans Mono, monospace" font-size="11" font-weight="700">ORIGIN '00</text>

    <rect x="912" y="84" width="102" height="24" rx="12" fill="#2A9D9F"/>
    <text x="963" y="100" text-anchor="middle" fill="#FFFFFF" font-family="DejaVu Sans Mono, monospace" font-size="11" font-weight="700">CYBORG LAB</text>

    <rect x="656" y="340" width="100" height="24" rx="12" fill="#1A1715"/>
    <text x="706" y="356" text-anchor="middle" fill="#FFFFFF" font-family="DejaVu Sans Mono, monospace" font-size="11" font-weight="700">DRINKWARE</text>

    <rect x="912" y="340" width="112" height="24" rx="12" fill="#D94118"/>
    <text x="968" y="356" text-anchor="middle" fill="#FFFFFF" font-family="DejaVu Sans Mono, monospace" font-size="11" font-weight="700">NIGHT CODER</text>
  </svg>
  `;

  const outPath = path.join(PUBLIC_DIR, 'og-cover.png');
  const buf = await sharp(Buffer.from(bgSvg))
    .composite([
      { input: card1, left: 642, top: 70 },
      { input: card2, left: 898, top: 70 },
      { input: card3, left: 642, top: 326 },
      { input: card4, left: 898, top: 326 },
      { input: Buffer.from(overlaySvg), left: 0, top: 0 },
    ])
    .png({ compressionLevel: 9, palette: true, quality: 88 })
    .toBuffer();

  await writeFile(outPath, buf);
  console.log(`Generated photoreal og-cover.png (${(buf.length / 1024).toFixed(1)} KB)`);
}

await generateIcons();
await generateOgCover();
