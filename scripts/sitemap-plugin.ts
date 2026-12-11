import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { loadEnv, type Plugin } from 'vite'
import imageUrlBuilder from '@sanity/image-url'
import { PAGE_SEO, type PageKey } from '../src/config/pageSeo'
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION, DEFAULT_SHARE_IMAGE } from '../src/config/seo'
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
 */
export function renderHead(html: string, p: PageHead, withUrl = true): string {
  const url = SITE_URL + p.loc
  const description = p.description || SITE_DESCRIPTION
  const image = p.image || DEFAULT_SHARE_IMAGE
  const tags = [
    `<title>${esc(p.title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    withUrl && `<link rel="canonical" href="${esc(url)}" />`,
    withUrl && `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}" />`,
    `<meta property="og:locale" content="id_ID" />`,
    `<meta property="og:type" content="${p.type || 'website'}" />`,
    `<meta property="og:title" content="${esc(p.title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    withUrl && `<meta property="og:url" content="${esc(url)}" />`,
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

/**
 * At build time: writes dist/sitemap.xml (static pages + active products, articles and case studies, lastmod
 * from Sanity _updatedAt) and one HTML file per page with that page's head. If Sanity cannot be reached the
 * static pages are still written and the build continues. Skipped for noindex (staging) builds.
 * dist/index.html stays the fallback for unknown addresses, so it gets no canonical link.
 */
export function sitemapPlugin(skip: boolean): Plugin {
  let outDir = 'dist'
  let env: Record<string, string> = {}
  return {
    name: 'fortu-sitemap',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
      env = { ...loadEnv(config.mode, config.root, 'VITE_'), ...Object.fromEntries(Object.entries(process.env).filter(([k]) => k.startsWith('VITE_')) as [string, string][]) }
    },
    async closeBundle() {
      if (skip) return
      const pages = await collectPages(env)
      const template = readFileSync(resolve(outDir, 'index.html'), 'utf8')
      for (const p of pages) {
        const file = resolve(outDir, htmlFileFor(p.loc))
        mkdirSync(dirname(file), { recursive: true })
        // index.html is also the fallback for unknown addresses, so it names no address of its own
        writeFileSync(file, renderHead(template, p, p.loc !== '/'))
      }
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
      console.log(`[sitemap] wrote ${pages.length} URLs and ${pages.length} page heads`)
    },
  }
}
