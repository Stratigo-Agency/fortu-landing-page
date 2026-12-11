// Relative import: the build (scripts/sitemap-plugin.ts) loads this file outside Vite's `@/` alias.
import { SITE_NAME } from '../config/seo'

/** Cut at a word boundary and add an ellipsis. */
export const trimTo = (text: string, max: number) =>
  text.length <= max ? text : text.slice(0, max - 1).replace(/\s+\S*$/, '') + '…'

/**
 * Page title that fits Google's ~60 characters: "Title | Brand" when it fits, the bare title when only
 * the brand has to go, and a trimmed title as the last resort.
 */
export const fitTitle = (title: string, max = 60, brand = SITE_NAME) => {
  const full = `${title} | ${brand}`
  if (full.length <= max) return full
  return trimTo(title, max)
}

const squash = (s?: string | null) => (s || '').replace(/\s+/g, ' ').trim()

// Title and description of the detail pages. Shared by the page (client) and the build (static HTML head),
// so both always say the same thing.

export const productMeta = (p: { name: string; seoTitle?: string; seoDescription?: string; description?: string }) => {
  const desc = squash(p.seoDescription || p.description)
  return {
    title: p.seoTitle?.trim() || fitTitle(p.name),
    description: desc
      ? trimTo(desc, 155)
      : `Spesifikasi, fitur, dan informasi pemesanan ${p.name} dari Fortu Digital.`,
  }
}

export const postMeta = (p: { title: string; seoTitle?: string; seoDescription?: string; excerpt?: string }) => ({
  title: p.seoTitle?.trim() || fitTitle(p.title),
  description: trimTo((p.seoDescription || p.excerpt || '').trim(), 155) || undefined,
})

export const caseStudyMeta = (s: {
  clientName: string
  seoTitle?: string
  seoDescription?: string
  projectType?: string
  summary?: string
}) => ({
  title: s.seoTitle?.trim() || fitTitle(`Studi Kasus ${s.clientName}`),
  description:
    trimTo(
      (s.seoDescription || [s.projectType ? `${s.projectType} untuk ${s.clientName}.` : '', s.summary || ''].join(' ')).trim(),
      155,
    ) || undefined,
})
