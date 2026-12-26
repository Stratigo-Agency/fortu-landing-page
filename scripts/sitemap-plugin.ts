import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build, loadEnv, type Plugin } from 'vite'
import imageUrlBuilder from '@sanity/image-url'
import { PAGE_SEO, type PageKey } from '../src/config/pageSeo'
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION, DEFAULT_SHARE_IMAGE } from '../src/config/seo'
import type { RenderedPage } from '../src/entry-server'
import { productMeta, postMeta, caseStudyMeta } from '../src/utils/seo'

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

type Img = { asset?: { _ref?: string } } | null | undefined

/** One public page: its address, sitemap date and the head the browser app would set for it. */
export interface PageHead {
  loc: string
  lastmod?: string
  title: string
  description?: string
  image?: string
  type?: 'website' | 'article'
}

async function fetchSanity(env: Record<string, string>) {
  const projectId = env.VITE_SANITY_PROJECT_ID
  const dataset = env.VITE_SANITY_DATASET
  const version = env.VITE_SANITY_API_VERSION || '2024-01-01'
  if (!projectId || !dataset) throw new Error('VITE_SANITY_PROJECT_ID / VITE_SANITY_DATASET not set')
  // Same filters as the pages' own queries: what is listed here is what renders on the site
  const query = `{
    "products": *[_type == "product" && status == "active" && showOnSite != false && defined(slug.current) && noIndex != true]{ "slug": slug.current, _updatedAt, name, seoTitle, seoDescription, description, shareImage, heroImage, "image": images[0] },
    "posts": *[_type == "blogPost" && isActive == true && defined(slug.current) && noIndex != true]{ "slug": slug.current, _updatedAt, title, seoTitle, seoDescription, excerpt, shareImage, coverImage },
    "studies": *[_type == "caseStudy" && status == "published" && defined(slug.current) && noIndex != true]{ "slug": slug.current, _updatedAt, clientName, seoTitle, seoDescription, projectType, summary, shareImage, coverImage },
    "pages": *[_type == "pageSeo"]{ page, seoTitle, seoDescription, shareImage, noIndex }
  }`
  const url = `https://${projectId}.apicdn.sanity.io/v${version}/data/query/${dataset}?query=${encodeURIComponent(query)}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Sanity responded ${res.status}`)
  const { result } = (await res.json()) as { result: any } // eslint-disable-line @typescript-eslint/no-explicit-any
  // Same 1200x630 crop as ogImageUrl() in src/utils/image.ts
  const builder = imageUrlBuilder({ projectId, dataset })
  const og = (...imgs: Img[]) => {
    const img = imgs.find((i) => i?.asset?._ref)
    return img ? builder.image(img).width(1200).height(630).fit('crop').quality(80).url() : undefined
  }
  return { result, og }
}

/** Static pages (with Sanity "SEO: Halaman" overrides) + active products, articles and case studies. */
async function collectPages(env: Record<string, string>): Promise<PageHead[]> {
  let sanity: Awaited<ReturnType<typeof fetchSanity>> | null = null
  try {
    sanity = await fetchSanity(env)
  } catch (e) {
    console.warn('[sitemap] could not read Sanity, writing static pages only:', (e as Error).message)
  }
  const r = sanity?.result
  const og = sanity?.og ?? (() => undefined)
  const overrides = new Map<string, any>((r?.pages || []).map((p: any) => [p.page, p])) // eslint-disable-line @typescript-eslint/no-explicit-any

  const statics: PageHead[] = (Object.keys(PAGE_SEO) as PageKey[])
    .filter((key) => PAGE_SEO[key].inSitemap && overrides.get(key)?.noIndex !== true)
    .map((key) => {
      const d = PAGE_SEO[key]
      const o = overrides.get(key)
      return {
        loc: d.path,
        title: o?.seoTitle?.trim() || d.title,
        description: o?.seoDescription?.trim() || d.description,
        image: og(o?.shareImage),
      }
    })
  if (!r) return statics
  return [
    ...statics,
    ...r.products.map((p: any) => ({ loc: `/products/${encodeURIComponent(p.slug)}`, lastmod: p._updatedAt, ...productMeta(p), image: og(p.shareImage, p.heroImage, p.image) })), // eslint-disable-line @typescript-eslint/no-explicit-any
    ...r.posts.map((p: any) => ({ loc: `/blog/${encodeURIComponent(p.slug)}`, lastmod: p._updatedAt, ...postMeta(p), image: og(p.shareImage, p.coverImage), type: 'article' as const })), // eslint-disable-line @typescript-eslint/no-explicit-any
    ...r.studies.map((s: any) => ({ loc: `/studi-kasus/${encodeURIComponent(s.slug)}`, lastmod: s._updatedAt, ...caseStudyMeta(s), image: og(s.shareImage, s.coverImage), type: 'article' as const })), // eslint-disable-line @typescript-eslint/no-explicit-any
  ]
}

/**
 * index.html with the page's own head, the same values useSeo() sets in the browser. Crawlers that do not run
 * JavaScript (WhatsApp/LinkedIn/Facebook previews, AI crawlers) see the right page instead of the home page.
 * `indexable` is false on staging, whose own noindex tag must stay the only robots tag.
 */
export function renderHead(html: string, p: PageHead, indexable = true): string {
  const url = SITE_URL + p.loc
  const description = p.description || SITE_DESCRIPTION
  const image = p.image || DEFAULT_SHARE_IMAGE
  const tags = [
    `<title>${esc(p.title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    indexable && `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}" />`,
    `<meta property="og:locale" content="id_ID" />`,
    `<meta property="og:type" content="${p.type || 'website'}" />`,
    `<meta property="og:title" content="${esc(p.title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(p.title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
  ]
    .filter(Boolean)
    .join('\n    ')
  const start = html.indexOf('<!--seo-->')
  const end = html.indexOf('<!--/seo-->')
  if (start < 0 || end < 0) throw new Error('index.html: <!--seo--> ... <!--/seo--> markers not found')
  return html.slice(0, start) + `<!--seo-->\n    ${tags}\n    ` + html.slice(end)
}

// "<" escaped, so content can never close the script tag
const json = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c')

/** The page's own content and structured data in the HTML, plus the Sanity data the browser app starts from. */
export function renderBody(html: string, path: string, page: RenderedPage): string {
  const root = '<div id="app"></div>'
  if (!html.includes(root)) throw new Error(`index.html: ${root} not found`)
  const jsonLd = Object.entries(page.jsonLd)
    .map(([key, value]) => `<script type="application/ld+json" data-jsonld="${esc(key)}">${json(value)}</script>\n  `)
    .join('')
  // Replacer functions: "$&" and the like in the content must stay as they are
  return html
    .replace(root, () => `<div id="app">${page.html}</div>\n    <script type="application/json" id="page-data" data-path="${esc(path)}">${json(page.data)}</script>`)
    .replace('</head>', () => `${jsonLd}</head>`)
}

/** llms.txt (llmstxt.org): what the site is and its pages, for AI assistants and crawlers. Built from the sitemap pages. */
export function renderLlmsTxt(pages: PageHead[]): string {
  const section = (name: string, filter: (loc: string) => boolean) => {
    const items = pages.filter((p) => filter(p.loc))
    return items.length
      ? `## ${name}\n\n` + items.map((p) => `- [${p.title}](${SITE_URL + p.loc})${p.description ? `: ${p.description}` : ''}`).join('\n') + '\n'
      : ''
  }
  return [
    `# ${SITE_NAME}\n`,
    `> ${SITE_DESCRIPTION}\n`,
    'Kantor di Jakarta (pusat), Medan, dan Denpasar. Bahasa situs: Indonesia.\n',
    section('Halaman utama', (l) => !/^\/(products|blog|studi-kasus)\//.test(l)),
    section('Produk', (l) => l.startsWith('/products/')),
    section('Studi kasus', (l) => l.startsWith('/studi-kasus/')),
    section('Artikel dan liputan media', (l) => l.startsWith('/blog/')),
  ]
    .filter(Boolean)
    .join('\n')
}

/** Where the host finds a page's own HTML: /blog/x is served from blog/x.html, the home page from index.html. */
export const htmlFileFor = (loc: string) => (loc === '/' ? 'index.html' : `${loc.slice(1)}.html`)

/** The empty app, for addresses that have no file of their own (see Caddyfile). It names no canonical address. */
export const SHELL_FILE = '_app.html'

/**
 * At build time: one complete HTML file per page (head, structured data and content, rendered with
 * src/entry-server.ts), dist/_app.html for every other address, and dist/sitemap.xml + llms.txt (static pages +
 * active products, articles and case studies, lastmod from Sanity _updatedAt). If Sanity cannot be reached the static
 * pages are still written and the build continues; a page that cannot be rendered keeps its head and an empty body,
 * which the browser fills in. Staging (`noindex`) gets the same pages but no sitemap.
 */
export function sitemapPlugin(noindex: boolean): Plugin {
  let outDir = 'dist'
  let root = ''
  let ssr = false
  let env: Record<string, string> = {}
  return {
    name: 'fortu-sitemap',
    apply: 'build',
    configResolved(config) {
      root = config.root
      ssr = !!config.build.ssr
      outDir = resolve(root, config.build.outDir)
      env = { ...loadEnv(config.mode, root, 'VITE_'), ...Object.fromEntries(Object.entries(process.env).filter(([k]) => k.startsWith('VITE_')) as [string, string][]) }
    },
    async closeBundle() {
      if (ssr) return // the build started below
      const pages = await collectPages(env)
      const template = readFileSync(resolve(outDir, 'index.html'), 'utf8')
      writeFileSync(resolve(outDir, SHELL_FILE), template)

      const ssrDir = resolve(root, 'dist-ssr')
      await build({ root, logLevel: 'warn', build: { ssr: 'src/entry-server.ts', outDir: ssrDir, copyPublicDir: false } })
      const { renderPages } = (await import(pathToFileURL(resolve(ssrDir, 'entry-server.js')).href)) as typeof import('../src/entry-server')
      const contents = await renderPages(pages.map((p) => p.loc))
      rmSync(ssrDir, { recursive: true, force: true })
      let rendered = 0
      for (const p of pages) {
        let html = renderHead(template, p, !noindex)
        const content = contents.get(p.loc)!
        if (content instanceof Error) {
          console.warn(`[prerender] ${p.loc} has no content in its HTML:`, content.message)
        } else {
          html = renderBody(html, p.loc, content)
          rendered++
        }
        const file = resolve(outDir, htmlFileFor(p.loc))
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, html)
      }
      console.log(`[prerender] wrote ${pages.length} pages, ${rendered} with their content`)
      if (noindex) return

      const body = pages
        .map(
          (e) =>
            `  <url>\n    <loc>${esc(SITE_URL + e.loc)}</loc>` +
            (e.lastmod ? `\n    <lastmod>${esc(e.lastmod)}</lastmod>` : '') +
            `\n  </url>`,
        )
        .join('\n')
      writeFileSync(
        resolve(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
      )
      writeFileSync(resolve(outDir, 'llms.txt'), renderLlmsTxt(pages))
      console.log(`[sitemap] wrote ${pages.length} URLs`)
    },
  }
}
