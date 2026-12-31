import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import esbuild from 'esbuild';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const tmpBundle = path.join('/tmp', 'goods-products-export.mjs');

await esbuild.build({
  entryPoints: [path.join(ROOT, 'src/data/products.ts')],
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: tmpBundle,
});

const mod = await import(pathToFileURL(tmpBundle).href);
const { PRODUCTS, STORE_CATEGORIES, STORE_COLLECTIONS, formatKRW } = mod;
const origin = 'https://goods.huny.dev';
const today = '2026-12-31';

// 1. public/products.json
const catalogJson = {
  ok: true,
  generatedAt: new Date().toISOString(),
  total: PRODUCTS.length,
  categories: STORE_CATEGORIES,
  collections: STORE_COLLECTIONS,
  items: PRODUCTS,
};
await writeFile(path.join(PUBLIC_DIR, 'products.json'), JSON.stringify(catalogJson));

// 2. public/sitemap.xml
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${origin}/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>
${PRODUCTS.map((p) => `  <url><loc>${origin}/product/${p.slug}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>`).join('\n')}
</urlset>
`;
await writeFile(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml);

// 3. public/llms.txt
const llmsTxt = [
  '# goods.huny.dev — 후니(Huny Bird) 공식 가상 굿즈샵',
  '',
  '> mascot.huny.dev의 223종 후니(Huny Bird) 마스코트 아트워크로 큐레이션한 44종 가상 굿즈 플래그십 스토어.',
  '',
  '## 엔드포인트',
  `- 스토어 홈: ${origin}/`,
  `- 전체 굿즈 JSON API: ${origin}/api/products`,
  `- 정적 카탈로그 JSON: ${origin}/products.json`,
  `- 헬스체크: ${origin}/api/health`,
  `- 마스코트 원본 아카이브: https://mascot.huny.dev`,
  `- GitHub 저장소: https://github.com/hunydev/goods`,
  '',
  '## 4대 캡슐 컬렉션',
  ...STORE_COLLECTIONS.map((c) => `- ${c.code} (${c.title}): ${c.description}`),
  '',
  '## 주요 카테고리',
  ...STORE_CATEGORIES.filter((c) => c.id !== 'all').map((c) => `- ${c.label} (${c.en}): ${c.desc}`),
  '',
  `## 전체 상품 (${PRODUCTS.length}종)`,
  ...PRODUCTS.map((p) => `- [${p.sku}] ${p.name} (${formatKRW(p.price)}) — ${origin}/product/${p.slug}`),
].join('\n') + '\n';
await writeFile(path.join(PUBLIC_DIR, 'llms.txt'), llmsTxt);

console.log(`Exported products.json (${PRODUCTS.length} items), sitemap.xml, llms.txt`);
