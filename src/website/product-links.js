import {svgIcon} from '../../public/ui/icons.js';
import {withLegalFooter} from './legal.js';
import {SITE_ORIGIN} from './seo.js';
import {createPublicProductLinks} from './product-links-store.js';

const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const marketplaces = {gumroad:'Gumroad', superhive:'Superhive'};
const description = 'Shop Shapeviz products on Gumroad and Superhive.';

export function renderProductLinks(products, unavailable, coupon) {
  const couponCode = coupon?.visible ? escape(coupon.code) : '';
  const cards = products.map((product, index) => {
    const title = escape(product.title);
    const buttons = Object.entries(marketplaces).map(([platform, label]) => {
      const link = product.product_links.find(offer => offer.platform === platform);
      return link ? `<a class="product-link-market" href="/links/go/${encodeURIComponent(link.id)}" aria-label="Get on ${label} — ${title}">Get on ${label} ${svgIcon('arrowUpRight')}</a>` : '';
    }).join('');
    return `<li class="product-link">
      <div class="product-link-media"><img src="${escape(product.image)}" alt="${title}" width="1005" height="1005" ${index > 1 ? 'loading="lazy"' : ''} decoding="async"></div>
      <div class="product-link-actions">${buttons}</div>
    </li>`;
  }).join('');
  return withLegalFooter(`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#000000">
<title>Products | Shapeviz</title><meta name="description" content="${description}">
<meta property="og:title" content="Products | Shapeviz"><meta property="og:description" content="${description}"><meta property="og:type" content="website"><meta property="og:url" content="${SITE_ORIGIN}/links">
<link rel="canonical" href="${SITE_ORIGIN}/links"><link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/product-links.css">
${couponCode ? '<script type="module" src="/product-links-copy.js"></script>' : ''}
</head><body class="links-page">
<a href="#main" class="skip-link">Skip to content</a>
<header class="links-header">
  <a class="brand" href="/" aria-label="Shapeviz home"><img src="/media/shapeviz-logo.webp" alt="" width="1515" height="314"></a>
  <a class="links-home" href="/">Back to website ${svgIcon('arrowUpRight')}</a>
</header>
<main class="links-main" id="main">
  <div class="links-intro"><h1>Products<span class="accent">.</span></h1><p>${description}</p></div>
  ${couponCode ? `<div class="links-coupon">
    <h2>Current coupon <button type="button" class="links-coupon-copy" aria-label="Copy coupon code ${couponCode}">
      <strong>${couponCode}</strong><small aria-hidden="true">Click to copy</small>
    </button> for ${escape(coupon.discount)}% off</h2>
    <p class="links-coupon-status" role="status"></p>
  </div>` : ''}
  ${cards ? `<ul class="product-links-grid" aria-label="Product links">${cards}</ul>` : `<p class="links-empty">${unavailable ? 'Product links are temporarily unavailable. Please refresh to try again.' : 'Product links will appear here soon.'}</p>`}
</main>
<footer class="site-footer links-footer"><span class="micro">&copy; SHAPEVIZ</span></footer>
</body></html>`);
}

export function createProductLinksHandler({env = process.env, send = fetch} = {}) {
  const store = createPublicProductLinks({env, send});
  return async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (!['GET', 'HEAD'].includes(req.method)) {res.writeHead(405, {Allow:'GET, HEAD'}).end(); return;}
    const url = new URL(req.url, 'http://localhost');
    const head = req.method === 'HEAD';
    const direct = /^\/links\/go\/([^/]+)\/?$/.exec(url.pathname);
    if (direct || url.searchParams.get('route') === 'product-link-go') {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      try {
        const purpose = `${req.headers['sec-purpose'] || ''} ${req.headers.purpose || ''}`;
        const destination = await store.destination(direct?.[1] || url.searchParams.get('id'), !head && !/prefetch|prerender/i.test(purpose));
        if (destination) {res.writeHead(302, {Location:destination}).end(); return;}
        res.writeHead(404, {'Content-Type':'text/plain; charset=utf-8'}).end(head ? undefined : 'Product link not found.');
      } catch {
        res.writeHead(503, {'Content-Type':'text/plain; charset=utf-8'}).end(head ? undefined : 'Product link temporarily unavailable.');
      }
      return;
    }

    const [links, coupon] = await Promise.allSettled([store.list(), store.coupon()]);
    const unavailable = links.status === 'rejected';
    const storageOrigin = env.SUPABASE_URL ? new URL(env.SUPABASE_URL).origin : '';
    const headers = {
      'Content-Type':'text/html; charset=utf-8', 'Content-Language':'en',
      'Referrer-Policy':'strict-origin-when-cross-origin', 'X-Frame-Options':'DENY',
      'Content-Security-Policy':`default-src 'self'; style-src 'self'; img-src 'self' ${storageOrigin}; base-uri 'none'; frame-ancestors 'none'; form-action 'self'`,
    };
    if (env.VERCEL_ENV === 'preview') headers['X-Robots-Tag'] = 'noindex, nofollow';
    res.writeHead(unavailable ? 503 : 200, headers).end(head ? undefined : renderProductLinks(links.value ?? [], unavailable, coupon.value));
  };
}
