import type {
  BlogPostListItem,
  CaseStudyListItem,
  NavProduct,
  PortableTextBlock,
  PortableTextContent,
  PortableTextSpan,
} from '@/sanity/queries'

/** A name that leads to a page of its own. */
export interface NamedLink {
  name: string
  href: string
}

const same = (a?: string | null, b?: string | null) => !!a?.trim() && a.trim().toLowerCase() === b?.trim().toLowerCase()
const overlap = (a?: string[] | null, b?: string[] | null) => (a || []).some((x) => (b || []).some((y) => same(x, y)))

/**
 * `count` other items of the same list: the highest scores first, ties in list order starting after the current page.
 * The last place always goes to the next item in the list, so every page is linked from at least one other.
 */
export function pickRelated<T extends { slug: { current: string } }>(list: T[], slug: string, score: (item: T) => number, count: number): T[] {
  const at = list.findIndex((item) => item.slug.current === slug)
  const rest = [...list.slice(at + 1), ...list.slice(0, Math.max(at, 0))]
  const best = rest
    .map((item) => ({ item, score: score(item) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map((r) => r.item)
  return !rest.length || best.includes(rest[0]) ? best : [...best.slice(0, count - 1), rest[0]]
}

const published = (all: CaseStudyListItem[]) => all.filter((c) => c.status === 'published')

/** "Jelajahi studi kasus lainnya": the same industry counts more than the same product. */
export const pickStudies = (all: CaseStudyListItem[], current: CaseStudyListItem) =>
  pickRelated(
    published(all),
    current.slug.current,
    (o) => (same(o.industry, current.industry) ? 2 : 0) + (overlap(o.productsUsed, current.productsUsed) ? 1 : 0),
    4,
  )

/** "Artikel Lainnya": the same tag first, then the articles published just before this one. */
export const pickPosts = (all: BlogPostListItem[], current: BlogPostListItem) =>
  pickRelated(all, current.slug.current, (o) => (overlap(o.tags, current.tags) ? 1 : 0), 3)

/** Case studies to show on a product page. */
export const studiesWithProduct = (all: CaseStudyListItem[], product: string) =>
  published(all).filter((c) => overlap(c.productsUsed, [product])).slice(0, 4)

/** Products that have a page right now. */
export const liveProductLinks = (products: NavProduct[] | null): NamedLink[] =>
  (products || [])
    .filter((p) => p.name && p.status === 'active' && !p.hidden)
    .map((p) => ({ name: p.name!, href: `/products/${encodeURIComponent(p.slug)}` }))

/** The page of a product named in a case study, if there is one. */
export const linkFor = (links: NamedLink[], name: string) => links.find((l) => same(l.name, name))?.href

const isText = (b: PortableTextContent): b is PortableTextBlock =>
  b._type === 'block' && !!b.children && (!b.style || b.style === 'normal')
const LETTER = /[\p{L}\p{N}]/u
/**
 * Where a text names something as whole words and not as part of a `longer` name, else -1.
 * Plain search: a Unicode RegExp per name is slow on a phone.
 */
const mentionAt = (text: string, name: string, longer: string[]) => {
  const n = name.toLowerCase()
  const t = longer.reduce((s, l) => s.split(l.toLowerCase()).join('\0'.repeat(l.length)), text.toLowerCase())
  let at = t.indexOf(n)
  while (at >= 0 && (LETTER.test(t[at - 1] || '') || LETTER.test(t[at + n.length] || ''))) at = t.indexOf(n, at + 1)
  return at
}

/**
 * The article text with the first mention of each name turned into a link. Headings, existing links and pages the
 * text already links to are left alone, and "Videotron Indoor Flat" is never a mention of "Videotron".
 */
export function linkMentions(blocks: PortableTextContent[], links: NamedLink[]): PortableTextContent[] {
  const out = [...blocks]
  const hrefs = blocks.flatMap((b) => (b._type === 'block' && b.markDefs?.map((d) => d.href || '')) || [])
  const names = links.map((l) => l.name).sort((a, b) => b.length - a.length)
  for (const { name, href } of links) {
    const longer = names.filter((l) => l.length > name.length)
    if (hrefs.some((h) => h.replace(/[?#].*$/, '').endsWith(href))) continue
    for (const [i, block] of out.entries()) {
      if (!isText(block)) continue
      const isLinked = (s: PortableTextSpan) => s.marks?.some((m) => block.markDefs?.some((d) => d._key === m))
      const at = block.children.findIndex((s) => !isLinked(s) && mentionAt(s.text || '', name, longer) >= 0)
      if (at < 0) continue
      const span = block.children[at]
      const start = mentionAt(span.text, name, longer)
      const end = start + name.length
      const piece = (text: string, marks = span.marks) => ({ ...span, text, marks })
      const children = [
        piece(span.text.slice(0, start)),
        piece(span.text.slice(start, end), [...(span.marks || []), href]),
        piece(span.text.slice(end)),
      ].filter((s) => s.text)
      out[i] = {
        ...block,
        children: [...block.children.slice(0, at), ...children, ...block.children.slice(at + 1)],
        markDefs: [...(block.markDefs || []), { _key: href, _type: 'link', href }],
      }
      break
    }
  }
  return out
}
