import dns from 'node:dns';
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

dns.setDefaultResultOrder('ipv4first');

const ROOT = path.resolve(process.cwd());
const PUBLIC_DIR = path.join(ROOT, 'public');

async function fetchBuffer(url, fallbackName) {
  const localCache = fallbackName
    ? path.resolve(ROOT, '..', '..', 'brain', 'e1b359e6-3486-49c9-840f-62bd803b2b0d', 'scratch', 'mascot_refs', fallbackName)
    : null;
  if (localCache && existsSync(localCache)) {
    return readFile(localCache);
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

async function generateIcons() {
  const faviconSvg = await readFile(path.join(PUBLIC_DIR, 'favicon.svg'));
  await sharp(faviconSvg).resize(32, 32).png({ compressionLevel: 9 }).toFile(path.join(PUBLIC_DIR, 'favicon-32x32.png'));
  await sharp(faviconSvg).resize(180, 180).png({ compressionLevel: 9 }).toFile(path.join(PUBLIC_DIR, 'apple-touch-icon.png'));
  await sharp(faviconSvg).resize(512, 512).png({ compressionLevel: 9 }).toFile(path.join(PUBLIC_DIR, 'icon-512.png'));
  console.log('Generated favicon-32x32.png, apple-touch-icon.png, icon-512.png');
}

async function generateOgCover() {
  const [birdOrigin, birdCyborg, birdMug, birdHoodie] = await Promise.all([
    fetchBuffer('https://mascot.huny.dev/i/origin_genesis.png?w=512', 'origin_genesis.png'),
    fetchBuffer('https://mascot.huny.dev/i/signature_cyborg_bot.png?w=512', 'signature_cyborg_bot.png'),
    fetchBuffer('https://mascot.huny.dev/i/origin_coffee_mug.png?w=512', 'origin_coffee_mug.png'),
    fetchBuffer('https://mascot.huny.dev/i/origin_hoodie_coder.png?w=512', 'origin_hoodie_coder.png'),
  ]);

  const resizedOrigin = await sharp(birdOrigin).resize(210, 210, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  const resizedCyborg = await sharp(birdCyborg).resize(190, 190, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  const resizedMug = await sharp(birdMug).resize(190, 190, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  const resizedHoodie = await sharp(birdHoodie).resize(190, 190, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();

  const bgSvg = `
  <svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FAF7F2"/>
        <stop offset="100%" stop-color="#EFE7DA"/>
      </linearGradient>
      <radialGradient id="glow1" cx="0.82" cy="0.22" r="0.45">
        <stop offset="0%" stop-color="#F25427" stop-opacity="0.20"/>
        <stop offset="100%" stop-color="#F25427" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="glow2" cx="0.18" cy="0.88" r="0.42">
        <stop offset="0%" stop-color="#2A9D9F" stop-opacity="0.16"/>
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

    <!-- Outer editorial frame -->
    <rect x="28" y="28" width="1144" height="574" rx="30" fill="none" stroke="#1A1715" stroke-opacity="0.12" stroke-width="2"/>

    <!-- Top Badge -->
    <rect x="68" y="74" width="322" height="40" rx="20" fill="#1A1715"/>
    <circle cx="92" cy="94" r="6" fill="#F25427"/>
    <text x="110" y="99" fill="#FAF7F2" font-family="DejaVu Sans, Arial, sans-serif" font-size="15" font-weight="700" letter-spacing="1.8">VIRTUAL MERCH FLAGSHIP</text>

    <!-- Brand Headline -->
    <text x="68" y="200" fill="#1A1715" font-family="DejaVu Sans, Arial, sans-serif" font-size="72" font-weight="800" letter-spacing="-2">GOODS</text>
    <text x="68" y="274" fill="#F25427" font-family="DejaVu Sans, Arial, sans-serif" font-size="68" font-weight="800" letter-spacing="-1.5">.HUNY.DEV</text>

    <!-- Sub copy -->
    <text x="68" y="334" fill="#47403A" font-family="DejaVu Sans, Arial, sans-serif" font-size="24" font-weight="600">Huny Bird Official Virtual Goods Store</text>
    <text x="68" y="370" fill="#6E655D" font-family="DejaVu Sans, Arial, sans-serif" font-size="19" font-weight="500">Apparel · Drinkware · Desk &amp; Tech · Keyrings · Motion</text>

    <!-- Metrics pills -->
    <g transform="translate(68, 418)">
      <rect width="160" height="76" rx="18" fill="#FFFFFF" stroke="#E0D7C9" stroke-width="1.5"/>
      <text x="20" y="38" fill="#1A1715" font-family="DejaVu Sans Mono, monospace" font-size="28" font-weight="800">44+</text>
      <text x="20" y="60" fill="#6E655D" font-family="DejaVu Sans, Arial, sans-serif" font-size="12.5" font-weight="700">CURATED GOODS</text>

      <rect x="174" width="164" height="76" rx="18" fill="#FFFFFF" stroke="#E0D7C9" stroke-width="1.5"/>
      <text x="194" y="38" fill="#F25427" font-family="DejaVu Sans Mono, monospace" font-size="28" font-weight="800">223</text>
      <text x="194" y="60" fill="#6E655D" font-family="DejaVu Sans, Arial, sans-serif" font-size="12.5" font-weight="700">MASCOT ASSETS</text>

      <rect x="352" width="174" height="76" rx="18" fill="#1A1715"/>
      <text x="372" y="38" fill="#F5B727" font-family="DejaVu Sans Mono, monospace" font-size="21" font-weight="800">CUSTOM LAB</text>
      <text x="372" y="60" fill="#C9C1B8" font-family="DejaVu Sans, Arial, sans-serif" font-size="12.5" font-weight="600">BUILD YOUR OWN</text>
    </g>

    <!-- Bottom credit -->
    <text x="68" y="556" fill="#7D7369" font-family="DejaVu Sans Mono, monospace" font-size="15" font-weight="700" letter-spacing="1.2">POWERED BY MASCOT.HUNY.DEV  ·  COUPON: HUNYBIRD20</text>

    <!-- Right Showcase 2x2 Merch Cards -->
    <!-- Card 1: Origin Cream -->
    <rect x="642" y="70" width="236" height="236" rx="30" fill="#FFFFFF" stroke="#E4DACB" stroke-width="2"/>
    <rect x="660" y="88" width="106" height="26" rx="13" fill="#F25427"/>
    <text x="713" y="106" text-anchor="middle" fill="#FFFFFF" font-family="DejaVu Sans Mono, monospace" font-size="12" font-weight="700">ORIGIN '00</text>

    <!-- Card 2: Cyborg Dark -->
    <rect x="898" y="70" width="236" height="236" rx="30" fill="#191D26" stroke="#2D3442" stroke-width="2"/>
    <rect x="916" y="88" width="106" height="26" rx="13" fill="#2A9D9F"/>
    <text x="969" y="106" text-anchor="middle" fill="#FFFFFF" font-family="DejaVu Sans Mono, monospace" font-size="12" font-weight="700">CYBORG LAB</text>

    <!-- Card 3: Mug Teal Tint -->
    <rect x="642" y="326" width="236" height="236" rx="30" fill="#E8F5F5" stroke="#C8E4E4" stroke-width="2"/>
    <rect x="660" y="344" width="106" height="26" rx="13" fill="#1A1715"/>
    <text x="713" y="362" text-anchor="middle" fill="#FFFFFF" font-family="DejaVu Sans Mono, monospace" font-size="12" font-weight="700">DRINKWARE</text>

    <!-- Card 4: Night Hoodie -->
    <rect x="898" y="326" width="236" height="236" rx="30" fill="#FFF1E6" stroke="#F2D7C4" stroke-width="2"/>
    <rect x="916" y="344" width="118" height="26" rx="13" fill="#D94118"/>
    <text x="975" y="362" text-anchor="middle" fill="#FFFFFF" font-family="DejaVu Sans Mono, monospace" font-size="12" font-weight="700">NIGHT CODER</text>
  </svg>
  `;

  const outPath = path.join(PUBLIC_DIR, 'og-cover.png');
  const buf = await sharp(Buffer.from(bgSvg))
    .composite([
      { input: resizedOrigin, left: 655, top: 102 },
      { input: resizedCyborg, left: 921, top: 112 },
      { input: resizedMug, left: 665, top: 368 },
      { input: resizedHoodie, left: 921, top: 368 },
    ])
    .png({ compressionLevel: 9, palette: true, quality: 92 })
    .toBuffer();

  await writeFile(outPath, buf);
  console.log(`Generated og-cover.png (${(buf.length / 1024).toFixed(1)} KB)`);
}

await generateIcons();
await generateOgCover();
