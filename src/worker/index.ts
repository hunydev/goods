import { PRODUCTS, STORE_CATEGORIES, STORE_COLLECTIONS, formatKRW } from '../data/products';

interface AssetFetcher {
  fetch(request: Request): Promise<Response>;
}

interface Env {
  ASSETS: AssetFetcher;
  APP_ORIGIN?: string;
  APP_NAME?: string;
}

const SECURITY_HEADERS: Record<string, string> = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net",
    "font-src 'self' https://fonts.gstatic.com https://cdn.jsdelivr.net data:",
    "img-src 'self' https://mascot.huny.dev https://imagedelivery.net data: blob:",
    "connect-src 'self' https://mascot.huny.dev",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    'upgrade-insecure-requests',
  ].join('; '),
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
};

function withSecurityHeaders(response: Response, extra?: Record<string, string>): Response {
  const headers = new Headers(response.headers);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
    headers.set(k, v);
  }
  if (extra) {
    for (const [k, v] of Object.entries(extra)) {
      headers.set(k, v);
    }
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function escapeHtmlAttr(str: string): string {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function buildSitemapXml(origin: string): string {
  const today = '2026-12-31';
  const urls = [
    `<url><loc>${origin}/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>`,
    ...PRODUCTS.map(
      (p) =>
        `<url><loc>${origin}/product/${p.slug}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>`
    ),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

function buildLlmsTxt(origin: string): string {
  const lines = [
    '# goods.huny.dev — 후니(Huny Bird) 공식 가상 굿즈샵',
    '',
    '> mascot.huny.dev의 223종 후니(Huny Bird) 마스코트 아트워크로 큐레이션한 44종 가상 굿즈 플래그십 스토어.',
    '',
    '## 엔드포인트',
    `- 스토어 홈: ${origin}/`,
    `- 전체 굿즈 JSON API: ${origin}/api/products`,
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
    `## 대표 상품 (${PRODUCTS.length}종)`,
    ...PRODUCTS.slice(0, 15).map(
      (p) => `- [${p.sku}] ${p.name} (${formatKRW(p.price)}) — ${origin}/product/${p.slug}`
    ),
  ];
  return lines.join('\n') + '\n';
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const origin = (env.APP_ORIGIN || 'https://goods.huny.dev').replace(/\/$/, '');
    const pathname = url.pathname;

    // 1. Health endpoint
    if (pathname === '/api/health') {
      return withSecurityHeaders(
        Response.json({
          ok: true,
          service: env.APP_NAME || 'GOODS.HUNY.DEV',
          productCount: PRODUCTS.length,
          timestamp: new Date().toISOString(),
        }),
        { 'Cache-Control': 'no-store' }
      );
    }

    // 2. Products JSON API
    if (pathname === '/api/products') {
      const category = url.searchParams.get('category');
      const collection = url.searchParams.get('collection');
      const q = (url.searchParams.get('q') || '').trim().toLowerCase();

      const items = PRODUCTS.filter((p) => {
        if (category && category !== 'all' && p.category !== category) return false;
        if (collection && collection !== 'all' && p.collection !== collection) return false;
        if (q) {
          const hit =
            p.name.toLowerCase().includes(q) ||
            p.subtitle.toLowerCase().includes(q) ||
            p.mascotName.toLowerCase().includes(q) ||
            p.tags.some((t) => t.toLowerCase().includes(q));
          if (!hit) return false;
        }
        return true;
      });

      return withSecurityHeaders(
        Response.json({
          ok: true,
          total: items.length,
          categories: STORE_CATEGORIES,
          collections: STORE_COLLECTIONS,
          items,
        }),
        { 'Cache-Control': 'public, max-age=300' }
      );
    }

    // 3. Dynamic sitemap.xml & llms.txt
    if (pathname === '/sitemap.xml') {
      return withSecurityHeaders(
        new Response(buildSitemapXml(origin), {
          headers: { 'Content-Type': 'application/xml; charset=utf-8' },
        }),
        { 'Cache-Control': 'public, max-age=3600' }
      );
    }

    if (pathname === '/llms.txt') {
      return withSecurityHeaders(
        new Response(buildLlmsTxt(origin), {
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        }),
        { 'Cache-Control': 'public, max-age=3600' }
      );
    }

    // 4. Product deep-link dynamic OG metadata injection (/product/:slug)
    const productMatch = pathname.match(/^\/product\/([^/]+)\/?$/);
    if (productMatch) {
      const slug = decodeURIComponent(productMatch[1]);
      const product = PRODUCTS.find((p) => p.slug === slug);
      const indexReq = new Request(new URL('/index.html', url.origin), request);
      const baseRes = await env.ASSETS.fetch(indexReq);

      if (product && baseRes.ok) {
        let html = await baseRes.text();
        const title = `${product.name} (${formatKRW(product.price)}) — goods.huny.dev`;
        const desc = `${product.subtitle}. ${product.story.slice(0, 110)}`;
        const canonical = `${origin}/product/${product.slug}`;

        html = html
          .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtmlAttr(title)}</title>`)
          .replace(
            /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
            `<meta name="description" content="${escapeHtmlAttr(desc)}" />`
          )
          .replace(
            /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
            `<link rel="canonical" href="${escapeHtmlAttr(canonical)}" />`
          )
          .replace(
            /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
            `<meta property="og:url" content="${escapeHtmlAttr(canonical)}" />`
          )
          .replace(
            /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
            `<meta property="og:title" content="${escapeHtmlAttr(title)}" />`
          )
          .replace(
            /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
            `<meta property="og:description" content="${escapeHtmlAttr(desc)}" />`
          )
          .replace(
            /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
            `<meta name="twitter:title" content="${escapeHtmlAttr(title)}" />`
          )
          .replace(
            /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
            `<meta name="twitter:description" content="${escapeHtmlAttr(desc)}" />`
          );

        return withSecurityHeaders(
          new Response(html, {
            status: 200,
            headers: {
              'Content-Type': 'text/html; charset=utf-8',
              'Cache-Control': 'public, max-age=300',
            },
          })
        );
      }
      return withSecurityHeaders(baseRes);
    }

    // 5. Static assets & SPA fallback via ASSETS binding
    const assetRes = await env.ASSETS.fetch(request);
    const cacheHeader =
      pathname.startsWith('/assets/')
        ? 'public, max-age=31536000, immutable'
        : pathname.endsWith('.png') || pathname.endsWith('.svg') || pathname.endsWith('.webmanifest')
        ? 'public, max-age=86400'
        : 'public, max-age=300';

    return withSecurityHeaders(assetRes, { 'Cache-Control': cacheHeader });
  },
};
