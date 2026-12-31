interface AssetFetcher {
  fetch(request: Request): Promise<Response>;
}

interface Env {
  ASSETS?: AssetFetcher;
  PAGES_ORIGIN?: string;
  APP_ORIGIN?: string;
  APP_NAME?: string;
}

interface CatalogProduct {
  id: string;
  slug: string;
  sku: string;
  name: string;
  subtitle: string;
  category: string;
  collection: string;
  price: number;
  mascotName: string;
  story: string;
  tags: string[];
}

interface CatalogPayload {
  ok: boolean;
  total: number;
  categories: unknown[];
  collections: unknown[];
  items: CatalogProduct[];
}

const DEFAULT_PAGES_ORIGIN = 'https://hunydev.github.io/goods';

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

const STRIP_HEADERS = [
  'x-github-request-id',
  'x-github-edge-region',
  'x-served-by',
  'x-fastly-request-id',
  'x-cache',
  'x-cache-hits',
  'x-proxy-cache',
  'x-origin-cache',
  'x-timer',
  'via',
  'server',
  'access-control-allow-origin',
];

const SECURITY_TXT =
  'Contact: mailto:security@huny.dev\nContact: https://huny.dev\nPreferred-Languages: ko, en\nCanonical: https://goods.huny.dev/.well-known/security.txt\nExpires: 2027-12-31T23:59:59.000Z\n';

const ROBOTS_TXT = 'User-agent: *\nAllow: /\n\nSitemap: https://goods.huny.dev/sitemap.xml\n';

function isCompressibleContentType(ct: string | null): boolean {
  if (!ct) return false;
  return /^(text\/|application\/(json|javascript|xml|manifest\+json)|image\/svg\+xml)/i.test(ct);
}

function finalizeResponse(
  request: Request,
  response: Response,
  extra?: Record<string, string>
): Response {
  const headers = new Headers(response.headers);
  for (const h of STRIP_HEADERS) headers.delete(h);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) headers.set(k, v);
  if (extra) {
    for (const [k, v] of Object.entries(extra)) headers.set(k, v);
  }
  headers.set('Vary', 'Accept-Encoding');

  const acceptEncoding = request.headers.get('Accept-Encoding') || '';
  const alreadyEncoded = headers.has('Content-Encoding');
  const shouldCompress =
    request.method !== 'HEAD' &&
    !alreadyEncoded &&
    response.body !== null &&
    /\bgzip\b/i.test(acceptEncoding) &&
    isCompressibleContentType(headers.get('Content-Type'));

  if (shouldCompress) {
    headers.set('Content-Encoding', 'gzip');
    headers.delete('Content-Length');
    const compressed = response.body!.pipeThrough(new CompressionStream('gzip'));
    return new Response(compressed, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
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

function truncateClean(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const base = lastSpace > maxLen * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${base.replace(/[.,·\s]+$/, '')}…`;
}

function formatKRW(amount: number): string {
  return `₩${amount.toLocaleString('ko-KR')}`;
}

async function fetchStaticAsset(request: Request, env: Env, assetPath: string): Promise<Response> {
  const url = new URL(request.url);
  if (env.ASSETS) {
    const assetReq = new Request(new URL(assetPath, url.origin), {
      method: request.method === 'HEAD' ? 'HEAD' : 'GET',
      headers: request.headers,
    });
    return env.ASSETS.fetch(assetReq);
  }
  const pagesOrigin = (env.PAGES_ORIGIN || DEFAULT_PAGES_ORIGIN).replace(/\/$/, '');
  const normalized = assetPath.startsWith('/') ? assetPath : `/${assetPath}`;
  const targetUrl = `${pagesOrigin}${normalized}`;
  const cacheTtl = normalized.startsWith('/assets/') ? 31536000 : 300;
  return fetch(targetUrl, {
    method: request.method === 'HEAD' ? 'HEAD' : 'GET',
    headers: { 'User-Agent': 'GoodsHunyDev-Edge/1.0' },
    cf: { cacheEverything: true, cacheTtl },
  } as RequestInit);
}

async function loadCatalog(request: Request, env: Env): Promise<CatalogPayload | null> {
  const res = await fetchStaticAsset(request, env, '/products.json');
  if (!res.ok) return null;
  try {
    return (await res.json()) as CatalogPayload;
  } catch {
    return null;
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const origin = (env.APP_ORIGIN || 'https://goods.huny.dev').replace(/\/$/, '');
    const pathname = url.pathname;

    if (pathname === '/api/health') {
      const catalog = await loadCatalog(request, env);
      return finalizeResponse(
        request,
        Response.json({
          ok: true,
          service: env.APP_NAME || 'GOODS.HUNY.DEV',
          productCount: catalog?.total ?? 44,
          timestamp: new Date().toISOString(),
        }),
        { 'Cache-Control': 'no-store' }
      );
    }

    if (pathname === '/api/products') {
      const catalog = await loadCatalog(request, env);
      if (!catalog) {
        return finalizeResponse(
          request,
          Response.json({ ok: false, error: 'Catalog unavailable' }, { status: 503 })
        );
      }
      const category = url.searchParams.get('category');
      const collection = url.searchParams.get('collection');
      const q = (url.searchParams.get('q') || '').trim().toLowerCase();

      const items = catalog.items.filter((p) => {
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

      return finalizeResponse(
        request,
        Response.json({
          ok: true,
          total: items.length,
          categories: catalog.categories,
          collections: catalog.collections,
          items,
        }),
        { 'Cache-Control': 'public, max-age=300' }
      );
    }

    if (pathname === '/.well-known/security.txt') {
      return finalizeResponse(
        request,
        new Response(SECURITY_TXT, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }),
        { 'Cache-Control': 'public, max-age=86400' }
      );
    }

    if (pathname === '/robots.txt') {
      return finalizeResponse(
        request,
        new Response(ROBOTS_TXT, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }),
        { 'Cache-Control': 'public, max-age=86400' }
      );
    }

    const productMatch = pathname.match(/^\/product\/([^/]+)\/?$/);
    if (productMatch) {
      const slug = decodeURIComponent(productMatch[1]);
      const [baseRes, catalog] = await Promise.all([
        fetchStaticAsset(request, env, '/index.html'),
        loadCatalog(request, env),
      ]);
      const product = catalog?.items.find((p) => p.slug === slug);

      if (product && baseRes.ok) {
        let html = await baseRes.text();
        const title = `${product.name} (${formatKRW(product.price)}) — goods.huny.dev`;
        const desc = truncateClean(`${product.subtitle}. ${product.story}`, 148);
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

        return finalizeResponse(
          request,
          new Response(html, {
            status: 200,
            headers: {
              'Content-Type': 'text/html; charset=utf-8',
              'Cache-Control': 'public, max-age=300',
            },
          })
        );
      }
      return finalizeResponse(request, baseRes, { 'Cache-Control': 'public, max-age=300' });
    }

    const hasFileExt = /\.[a-zA-Z0-9]{2,12}$/.test(pathname);
    const targetPath = pathname === '/' || !hasFileExt ? '/index.html' : pathname;
    const assetRes = await fetchStaticAsset(request, env, targetPath);

    const cacheHeader = targetPath.startsWith('/assets/')
      ? 'public, max-age=31536000, immutable'
      : targetPath.endsWith('.png') || targetPath.endsWith('.svg') || targetPath.endsWith('.webmanifest')
      ? 'public, max-age=86400'
      : 'public, max-age=300';

    return finalizeResponse(request, assetRes, { 'Cache-Control': cacheHeader });
  },
};
