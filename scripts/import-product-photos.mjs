import { mkdir, readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const BRAIN_ROOT = '/mnt/c/Users/admin/.gemini/antigravity/brain';
const OUT_DIR = path.join(ROOT, 'public', 'products');

// Scan main conversation dir + all recent subagent dirs created during this session
const TARGET_DIRS = [
  'e1b359e6-3486-49c9-840f-62bd803b2b0d',
  '5fec1c8e-a500-4129-aa53-9f09b957dd49',
  'ad6077b7-3872-4319-90a2-1adc8a7970d1',
  '04cba75c-28fd-49e8-8026-43a0c0d75aa0',
  'cffd3b2f-2364-48c2-97d2-e114c56c83b8',
  'f830c1d6-9cc4-45a6-b600-6b569f473430',
  '7154b545-573f-408f-ac56-ab422ca08603',
  '4860e744-d3ac-48ce-a42a-89b2587d62af',
  '5165546a-ba2c-495c-b605-0b17aadacd3e',
  '499e4eaa-8ec2-4d41-b73b-ac52132f7b1c',
  '847e3bb2-806a-4e42-9674-66b9bdb60baf',
  '66a9a925-9bfb-4c33-b2c6-0270b07f5aad',
  '4c91e2d8-5b97-47cb-9f29-d931489aa4a7',
  '26a0a56d-72dc-48ed-855c-5286d3031511',
];

// Also automatically include any extra folders passed via CLI args
const extraDirs = process.argv.slice(2);
const scanDirs = [...new Set([...TARGET_DIRS, ...extraDirs])].map((d) =>
  path.isAbsolute(d) ? d : path.join(BRAIN_ROOT, d)
);

const allFiles = [];
for (const dir of scanDirs) {
  try {
    const entries = await readdir(dir);
    for (const f of entries) {
      if (/\.(jpg|jpeg|png|webp)$/i.test(f) && !f.includes('_step1_')) {
        const full = path.join(dir, f);
        const s = await stat(full);
        if (s.isFile() && s.size > 10000) {
          allFiles.push({ name: f, full, mtime: s.mtimeMs });
        }
      }
    }
  } catch {
    // ignore missing dir
  }
}

const catalog = JSON.parse(await readFile(path.join(ROOT, 'public', 'products.json'), 'utf8'));
await mkdir(OUT_DIR, { recursive: true });

let converted = 0;
let totalBytes = 0;
const missing = [];

for (const product of catalog.items) {
  const prefix = product.slug.replaceAll('-', '_');
  const candidates = allFiles.filter(
    (f) => f.name.startsWith(prefix + '_') || f.name.startsWith(prefix + '.')
  );

  if (candidates.length === 0) {
    missing.push(product.slug);
    continue;
  }

  candidates.sort((a, b) => b.mtime - a.mtime);
  const chosen = candidates[0];

  const outPath = path.join(OUT_DIR, `${product.slug}.webp`);
  const info = await sharp(chosen.full)
    .resize(800, 800, { fit: 'cover' })
    .webp({ quality: 84, effort: 5 })
    .toFile(outPath);

  converted++;
  totalBytes += info.size;
}

console.log(`Converted ${converted}/${catalog.items.length} product photos (${(totalBytes / 1024 / 1024).toFixed(2)} MB total)`);
if (missing.length > 0) {
  console.log('MISSING (' + missing.length + '):', JSON.stringify(missing));
}
