#!/usr/bin/env node
/**
 * Checks how the server (Caddyfile) answers: redirects, 404s, headers. Needs a built dist/ behind it.
 *
 *   node scripts/check-server.mjs http://127.0.0.1:8080     (CI: Caddy in Docker, see .github/workflows/seo-check.yml)
 *   node scripts/check-server.mjs https://fortu.co.id       (after a deploy; Host-based rules are only tested locally)
 */
import { request } from 'node:http'
import { request as requestTls } from 'node:https'

const base = new URL(process.argv[2] || 'http://127.0.0.1:8080')
const local = base.protocol === 'http:'

// node:http instead of fetch: fetch cannot set Host
const get = (path, host = local ? 'fortu.co.id' : base.host) =>
  new Promise((ok, fail) => {
    const req = (local ? request : requestTls)({ hostname: base.hostname, port: base.port, path, headers: { host } }, (res) => {
      let body = ''
      res.on('data', (c) => (body += c)).on('end', () => ok({ status: res.statusCode, headers: res.headers, body }))
    })
    req.on('error', fail).end()
  })

const errors = []
const expect = (name, ok, got) => ok || errors.push(`${name}: got ${JSON.stringify(got)}`)
const redirects = async (path, to, host) => {
  const r = await get(path, host)
  expect(`${host || ''}${path} -> ${to}`, r.status === 301 && r.headers.location === to, [r.status, r.headers.location])
}

const canonical = (body) => body.match(/<link rel="canonical" href="([^"]*)"/)?.[1]
const cache = (r) => r.headers['cache-control'] || ''

// News summaries merged into one page per event (Caddyfile)
const MERGED = {
  '/blog/bisnis-fortu-digital-allprint-expo-2026': [
    'navigasi-fortu-digital-tawarkan-signage-dan-videotron-di-allprint-expo-2026',
    'cnn-indonesia-fortu-digital-ajak-pengusaha-percetakan-beralih-ke-signage-videotron',
    'patroli-hukum-fortu-digital-buka-skema-kemitraan-layar-digital',
    'patroli-hukum-indonesia-fortu-digital-tawarkan-kemitraan-layar-digital',
    'idn-times-4-alasan-pengusaha-digital-printing-lirik-digital-signage-videotron',
    'kompasiana-dari-cetak-ke-layar-digital',
    'cnbc-fortu-digital-gaet-pengusaha-digital-printing',
    'bisnis-market-fortu-digital-incar-pengusaha-digital-printing',
    'zona-utara-fortu-digital-jalin-kemitraan-dengan-pengusaha-digital-printing',
  ],
  '/blog/fortu-digital-sorot-peluang-segmen-event-liputan-media': [
    'kompas-idmc-2026-layar-interaktif-4k-fortu-digital',
    'cnbc-idmc-2026-gandeng-fortu-digital-layar-4k',
    'teknologi-id-ifp-4k-idmc-2026',
    'bisnis-bos-fortu-digital-pasar-teknologi-visual-event',
  ],
}

const home = await get('/')
const asset = home.body.match(/\/assets\/[^"]+\.js/)?.[0]

await Promise.all([
  ...['/', '/blog', '/products', '/studi-kasus', '/bali', ...Object.keys(MERGED)].map(async (p) => {
    const r = await get(p)
    expect(`${p} is a page with its own canonical`, r.status === 200 && canonical(r.body) === 'https://fortu.co.id' + p, [r.status, canonical(r.body)])
    expect(`${p} has its content in the HTML`, /<h1/.test(r.body), r.body.length)
    expect(`${p} is revalidated`, /must-revalidate/.test(cache(r)), cache(r))
    expect(`${p} security headers`, r.headers['strict-transport-security'] && r.headers['x-frame-options'] && r.headers['content-security-policy'], r.headers)
  }),
  ...['/robots.txt', '/sitemap.xml', '/llms.txt', '/og-image.jpg'].map(async (p) => {
    const r = await get(p)
    expect(`${p} exists`, r.status === 200 && !/<html/.test(r.body), r.status)
  }),
  ...['/tidak-ada', '/_app', '/clients', '/assets/tidak-ada.js', '/blog/a/b', '/products/tidak-ada.jpg'].map(async (p) => {
    const r = await get(p)
    expect(`${p} is a 404 nobody caches`, r.status === 404 && cache(r) === 'no-store', [r.status, cache(r)])
  }),
  get('/health').then((r) => expect('/health answers 200', r.status === 200, r.status)),
  // Published after the build: the app has to get a chance to show it
  get('/blog/artikel-baru').then((r) => expect('new article gets the app', r.status === 200 && !canonical(r.body), [r.status, canonical(r.body)])),
  get(asset).then((r) => expect(`${asset} is cached for a year`, r.status === 200 && /immutable/.test(cache(r)), [r.status, cache(r)])),
  get('/logo.png').then((r) => expect('/logo.png is cached for a day', /max-age=86400/.test(cache(r)), cache(r))),
  redirects('/blog/', '/blog'),
  redirects('/blog/?gclid=a%26b&utm_source=x', '/blog?gclid=a%26b&utm_source=x'),
  redirects('/blog.html', '/blog'),
  redirects('/index.html', '/'),
  redirects('/bali/videotron?gclid=1', '/bali?gclid=1'),
  redirects('/portfolio?gclid=1', '/studi-kasus?gclid=1'),
  redirects('/tentang', '/about'),
  ...Object.entries(MERGED).flatMap(([to, old]) => old.map((slug) => redirects(`/blog/${slug}?utm_source=x`, `${to}?utm_source=x`))),
  // Never to another site
  ...['//evil.example/', '/\\evil.example/', '//evil.example/x.html'].map(async (p) => {
    const r = await get(p)
    expect(`${p} stays here`, !/^(\/\/|\/\\|https?:)/.test(r.headers.location || ''), r.headers.location)
  }),
  ...(local
    ? [
        redirects('/products/videotron-indoor?a=1', 'https://fortu.co.id/products/videotron-indoor?a=1', 'www.fortu.co.id'),
        get('/', 'x.up.railway.app').then((r) => expect('Railway address is noindex', r.headers['x-robots-tag'] === 'noindex', r.headers['x-robots-tag'])),
        expect('fortu.co.id is not noindex', !home.headers['x-robots-tag'], home.headers['x-robots-tag']),
      ]
    : []),
])

for (const e of errors) console.log('FAIL  ' + e)
console.log(errors.length ? `${errors.length} error(s)` : `Server answers as expected (${base.origin})`)
process.exit(errors.length ? 1 : 0)
