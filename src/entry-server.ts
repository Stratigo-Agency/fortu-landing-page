import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import App from './App.vue'
import router from './router'
import { recordPageData } from './sanity/fetch'

/** Filled in by useJsonLd while a page renders. */
export interface PageContext {
  jsonLd: Record<string, unknown>
}

/** One page as HTML, with the Sanity data and structured data that belong to it. */
export interface RenderedPage extends PageContext {
  html: string
  data: Record<string, unknown>
}

/**
 * Every page as HTML. Used by the build only (scripts/sitemap-plugin.ts). Pages render one after the other; those that
 * ask for data not loaded yet render again once it is in, and all of that data loads at the same time.
 * A page that cannot be rendered is an Error in the result.
 */
export async function renderPages(paths: string[]) {
  const done = new Map<string, RenderedPage | Error>()
  for (let pass = 0; pass < 6 && done.size < paths.length; pass++) {
    const loading: Promise<unknown>[] = []
    for (const path of paths.filter((p) => !done.has(p))) {
      try {
        await router.push(path)
        const ctx: PageContext = { jsonLd: {} }
        const record = recordPageData()
        const html = await renderToString(createSSRApp(App).use(router), ctx)
        if (record.missing().length) loading.push(...record.missing())
        else done.set(path, { html, data: record.data(), jsonLd: ctx.jsonLd })
      } catch (e) {
        done.set(path, e as Error)
      }
    }
    await Promise.allSettled(loading)
  }
  for (const path of paths) if (!done.has(path)) done.set(path, new Error('its Sanity data could not be loaded'))
  return done
}
