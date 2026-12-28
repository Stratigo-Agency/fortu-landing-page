import { client } from '@/sanity/client'

/**
 * The one way the site reads from Sanity.
 *
 * Identical requests are shared for the lifetime of the page: the site settings, for example, are
 * needed by the header, hero, footer and contact dialog, and are now fetched once instead of five
 * times. A failed request is not cached, so the next caller retries; until then the page keeps the content it was
 * built with, instead of turning into "not found" (and noindex) because Sanity is down for a moment.
 */
const cache = new Map<string, Promise<unknown>>()

/**
 * Answers already known, readable without waiting (peekSanity). In the browser it starts with the data the build
 * rendered the page with (<script id="page-data">, scripts/sitemap-plugin.ts), so the first render matches the HTML.
 */
const answers = new Map<string, unknown>(typeof document === 'undefined' ? [] : readPageData())

function readPageData(): [string, unknown][] {
  try {
    return Object.entries(JSON.parse(document.getElementById('page-data')?.textContent || '{}'))
  } catch {
    return []
  }
}

const keyOf = (query: string, params: Record<string, unknown>) => query + JSON.stringify(params)

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function fetchSanity<T = any>(query: string, params: Record<string, unknown> = {}): Promise<T> {
  const key = keyOf(query, params)
  let hit = cache.get(key) as Promise<T> | undefined
  if (!hit) {
    hit = client.fetch<T>(query, params).then((fresh) => {
      // Nothing changed since the build: hand back the same object, so nothing on the page re-renders
      const known = answers.get(key)
      if (known !== undefined && JSON.stringify(known) === JSON.stringify(fresh)) return known as T
      answers.set(key, fresh)
      return fresh
    }).catch((e) => {
      cache.delete(key)
      if (!answers.has(key)) throw e
      console.warn('Sanity cannot be reached, keeping the known content:', e)
      return answers.get(key) as T
    })
    cache.set(key, hit)
  }
  return hit
}

// Build only: what the page being rendered asked for (src/entry-server.ts)
let used = new Set<string>()
let missing: Promise<unknown>[] = []

/**
 * The answer if it is already known, else undefined. Components use it for their first render and still call
 * fetchSanity on mount, so edits in Sanity show up without a new build.
 */
export function peekSanity<T>(query: string, params: Record<string, unknown> = {}): T | undefined {
  const key = keyOf(query, params)
  if (import.meta.env.SSR) {
    used.add(key)
    if (!answers.has(key)) missing.push(fetchSanity(query, params))
  }
  return answers.get(key) as T | undefined
}

/** Build only: start recording a page render; returns what that render used and what it still waits for. */
export function recordPageData() {
  used = new Set()
  missing = []
  return {
    missing: () => missing,
    data: () => Object.fromEntries([...used].map((key) => [key, answers.get(key)])),
  }
}
