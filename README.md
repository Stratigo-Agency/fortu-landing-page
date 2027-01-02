# fortu.co.id

Website Fortu Digital: Vue 3 + TypeScript + Tailwind, content from Sanity (Studio in `studio-fortu/`).
Deployment is described in [DEPLOYMENT.MD](DEPLOYMENT.MD).

## Run it

```bash
npm install
cp .env.example .env     # set VITE_SANITY_PROJECT_ID and VITE_SANITY_DATASET (staging or production)
npm run dev              # http://localhost:5173 (the only local address Sanity allows by CORS)
npm run build            # type-check + production build
```

Branches: `staging` is the working branch and deploys to the staging site; `main` is production. Feature branches are
merged into `staging` by pull request and deleted afterwards.

## Where things live

| What | Where |
| --- | --- |
| Brand colours and font (one place to change them) | `src/assets/css/main.css` (`:root`) |
| Reading from Sanity | `src/sanity/fetch.ts`, `src/composables/useSanityQuery.ts`, queries in `src/sanity/queries.ts` |
| Sanity image URLs, crop and focal point | `src/utils/image.ts` |
| Section headings editors can change | Studio "Teks Judul Section", defaults in `src/config/sectionCopy.ts` |
| Page titles, descriptions, canonical, structured data | `src/composables/useSeo.ts`, `usePageSeo.ts`, `src/utils/structuredData.ts` |

## SEO rules (what editors and developers must keep true)

Every public page needs:

- **One title**, unique, at most **60 characters**. **One description**, unique, at most **160** (aim for 120-155).
- A **canonical** link in the form `https://fortu.co.id/...` equal to the page's own address.
- Exactly **one H1** (the main heading), with the main keyword of the page in it. The rest are H2/H3 in order.
- An **alt text** on every image that carries information (describe what is seen and name the product). Pure decoration uses `alt=""`.
- Valid **structured data** (JSON-LD), with breadcrumbs on /about, /blog and /studi-kasus and every page under them.
- Nothing wider than the screen on a phone (390px).
- **Light images on a phone**: one `fetchpriority="high"` photo per page (the one at the top), with a `srcset`; logos and photos further down use `loading="lazy"`.
- **Links between related pages**: a case study links to the products it uses, a product page shows the case studies that use it,
  and every article and case study is linked from another one. This works by name: write a product in "Produk Fortu yang dipakai"
  exactly like the product's own name (a name without a live page is a warning, not a failure). The first time an article names a
  product, the name becomes a link by itself (`src/utils/related.ts`).
- No accidental **noindex**: only the not-found page and staging builds may be hidden from Google.

Where editors set these in Studio: "SEO: Halaman" (one document per static page), the SEO fields inside each product,
article and case study, and the alt text field of every image. If a field is empty the site uses the default written in code.

## SEO check

`scripts/check-seo.mjs` opens every page listed in the sitemap in headless Chrome and **fails** when a rule above is
broken, naming the page. It also checks `sitemap.xml` (main pages listed, full addresses, no duplicates) and
`robots.txt` (points to the sitemap, does not block the site), and that unknown addresses are noindex without a canonical.
It also compares each page's HTML file with the rendered page (head, share image, H1, structured data) and follows the links between
pages: none may lead to an address that does not exist, and every page must be linked from another one.

## How pages are built and served

- **Complete HTML per page.** The build (`scripts/sitemap-plugin.ts`) renders every page in the sitemap with
  `src/entry-server.ts` and writes `<path>.html`: head, structured data, content, and the Sanity data it used. Crawlers
  without JavaScript read the whole page; in the browser the app takes that HTML over (`src/main.ts`) and still asks
  Sanity for the latest content, so edits show without a new build. A **new** article, product or case study works right
  away too, but gets its own HTML, sitemap entry and link preview only with the next deploy.
- **Writing components.** They also run in Node during the build. Load content with `useSanityQuery` (or `peekSanity` for
  the first render), and touch `window`, `document` or `localStorage` only in `onMounted` or event handlers. What depends
  on the visitor (screen size, consent, reduced motion) starts with one fixed value and changes in `onMounted`.
- **Moving a page.** Add a 301 in `Caddyfile` and its test in `scripts/check-server.mjs`, deploy, then switch the old page off in
  Sanity, deploy again, and see that the live `sitemap.xml` no longer lists it. `check:seo` warns while the sitemap still lists an
  address that is redirected.
- **Server rules** (redirects, 404, cache, security headers) are in `Caddyfile`, which Railway picks up by itself.
  `scripts/check-server.mjs` tests them; GitHub runs it against Caddy in Docker on every pull request.

Static page titles live in `src/config/pageSeo.ts`.


```bash
npm run check:seo:full   # builds an indexable build, then checks (about 40 seconds)
npm run check:seo        # checks the existing dist/ (must be an indexable build)
node scripts/check-seo.mjs --allow-noindex   # for a staging build
```

It needs Chrome (set `CHROME_PATH` if it is not in the usual place). GitHub runs it on every pull request
(`.github/workflows/seo-check.yml`). Warnings (for example the default share image) are listed but do not fail the check.
