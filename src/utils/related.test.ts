import { describe, expect, it } from 'vitest'
import { linkMentions, liveProductLinks, pickRelated, pickPosts, pickStudies, studiesWithProduct } from './related'
import type { BlogPostListItem, CaseStudyListItem, PortableTextBlock, PortableTextContent } from '@/sanity/queries'

const study = (slug: string, industry?: string, productsUsed?: string[], status = 'published') =>
  ({ _id: slug, slug: { current: slug }, clientName: slug, status, industry, productsUsed }) as CaseStudyListItem
const post = (slug: string, tags?: string[]) => ({ _id: slug, slug: { current: slug }, title: slug, tags }) as BlogPostListItem
const slugs = (items: { slug: { current: string } }[]) => items.map((i) => i.slug.current)

describe('pickRelated', () => {
  const list = ['a', 'b', 'c', 'd', 'e', 'f'].map((s) => post(s))

  it('takes the next ones in the list and starts over at the end', () => {
    expect(slugs(pickRelated(list, 'b', () => 0, 3))).toEqual(['c', 'd', 'e'])
    expect(slugs(pickRelated(list, 'f', () => 0, 3))).toEqual(['a', 'b', 'c'])
  })

  it('puts the best matches first and keeps the last place for the next in the list', () => {
    expect(slugs(pickRelated(list, 'a', (o) => (['e', 'f', 'd'].includes(o.slug.current) ? 1 : 0), 3))).toEqual(['d', 'e', 'b'])
  })

  it('links every item from at least one other, whatever the scores', () => {
    const everyoneLikesA = (o: BlogPostListItem) => (o.slug.current < 'e' ? 1 : 0)
    const linked = new Set(list.flatMap((p) => slugs(pickRelated(list, p.slug.current, everyoneLikesA, 3))))
    expect([...linked].sort()).toEqual(['a', 'b', 'c', 'd', 'e', 'f'])
  })

  it('never links a page to itself or twice, also in a short list or for a page not in the list', () => {
    expect(slugs(pickRelated(list.slice(0, 2), 'a', () => 1, 4))).toEqual(['b'])
    expect(pickRelated(list.slice(0, 1), 'a', () => 1, 4)).toEqual([])
    expect(slugs(pickRelated(list, 'new', () => 0, 2))).toEqual(['a', 'b'])
  })
})

describe('pickStudies', () => {
  const current = study('rs-a', 'Rumah sakit', ['Standing'])

  it('shows the same industry first, then the same product', () => {
    const all = [current, study('next'), study('hotel', 'Perhotelan', ['Standing']), study('rs-b', 'Rumah sakit'), study('rs-c', 'Rumah sakit', ['Standing'])]
    expect(slugs(pickStudies(all, current))).toEqual(['rs-c', 'rs-b', 'hotel', 'next'])
  })

  it('leaves out clients without a page, and two empty industries are not a match', () => {
    const none = study('none')
    expect(slugs(pickStudies([none, study('soon', undefined, undefined, 'coming_soon'), study('x', 'Ritel'), study('y')], none))).toEqual(['x', 'y'])
  })
})

describe('pickPosts', () => {
  it('shows three articles, those with the same tag first', () => {
    const current = post('a', ['IDMC 2026'])
    expect(slugs(pickPosts([current, post('b'), post('c'), post('d'), post('e', ['idmc 2026'])], current))).toEqual(['e', 'b', 'c'])
  })
})

describe('studiesWithProduct', () => {
  it('finds at most four published studies that name the product', () => {
    const all = [study('a', '', ['Videotron']), study('b', '', ['videotron ', 'X']), study('c', '', ['Videotron Indoor']), study('d', '', ['Videotron'], 'coming_soon'), ...'efgh'.split('').map((s) => study(s, '', ['Videotron']))]
    expect(slugs(studiesWithProduct(all, 'Videotron'))).toEqual(['a', 'b', 'e', 'f'])
  })
})

describe('liveProductLinks', () => {
  it('links only products that have a page', () => {
    expect(
      liveProductLinks([
        { name: 'Standing', slug: 'standing', status: 'active' },
        { name: 'Segera', slug: 'segera', status: 'coming_soon' },
        { name: 'Mati', slug: 'mati', status: 'active', hidden: true },
      ]),
    ).toEqual([{ name: 'Standing', href: '/products/standing' }])
  })
})

describe('linkMentions', () => {
  const block = (text: string, extra: Partial<PortableTextBlock> = {}) =>
    ({ _key: 'k', _type: 'block', style: 'normal', children: [{ _key: 's', _type: 'span', text, marks: ['strong'] }], markDefs: [], ...extra }) as PortableTextBlock
  const links = [
    { name: 'Videotron', href: '/products/videotron' },
    { name: 'Videotron Indoor', href: '/products/videotron-indoor' },
  ]
  // "text[href]" for a linked piece
  const read = (blocks: PortableTextContent[]) =>
    (blocks as PortableTextBlock[]).map((b) =>
      b.children.map((c) => { const d = b.markDefs?.find((m) => c.marks?.includes(m._key)); return d ? `${c.text}[${d.href}]` : c.text }).join(''),
    )

  it('links the first mention only, the longest name first, and keeps the text as written', () => {
    const out = linkMentions([block('Layar videotron indoor dan Videotron.'), block('Videotron lagi')], links)
    expect(read(out)).toEqual(['Layar videotron indoor[/products/videotron-indoor] dan Videotron[/products/videotron].', 'Videotron lagi'])
    expect((out[0] as PortableTextBlock).children.every((c) => c.marks?.includes('strong'))).toBe(true)
  })

  it('never links half of a longer name, also when that name already has its link', () => {
    const out = linkMentions([block('Videotron Indoor baru.'), block('Videotron Indoor lagi, videotron biasa.')], links)
    expect(read(out)[1]).toBe('Videotron Indoor lagi, videotron[/products/videotron] biasa.')
    const byHand = block('di sini', { markDefs: [{ _key: 'm', _type: 'link', href: '/products/videotron-indoor' }] })
    expect(read(linkMentions([byHand, block('Videotron Indoor')], links))[1]).toBe('Videotron Indoor')
  })

  it('leaves headings, parts of words and existing links alone', () => {
    const linked = block('Videotron', { markDefs: [{ _key: 'm', _type: 'link', href: '/lain' }] })
    linked.children[0].marks = ['m']
    expect(read(linkMentions([block('Videotron', { style: 'h2' }), block('Videotrons'), linked], links))).toEqual(['Videotron', 'Videotrons', 'Videotron[/lain]'])
  })

  it('does not add a second link to a page the text already links to, and does not change the input', () => {
    const own = block('di sini', { markDefs: [{ _key: 'm', _type: 'link', href: 'https://fortu.co.id/products/videotron' }] })
    const input = [own, block('Videotron')]
    const before = JSON.stringify(input)
    expect(read(linkMentions(input, links))[1]).toBe('Videotron')
    expect(JSON.stringify(input)).toBe(before)
  })
})
