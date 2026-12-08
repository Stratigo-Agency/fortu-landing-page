import { describe, expect, it } from 'vitest'
import { BALI_PAGES, POSITION_LINE, type RegionPage } from './bali'

describe('BALI_PAGES', () => {
  it('has the four pages, parent first', () =>
    expect(BALI_PAGES.map((p) => p.path)).toEqual(['/bali', '/bali/smartboard', '/bali/digital-signage', '/bali/videotron']))

  it.each(BALI_PAGES)('$path fits the SEO limits', (p) => {
    expect(p.title.length).toBeLessThanOrEqual(60)
    expect(p.description.length).toBeGreaterThanOrEqual(120)
    expect(p.description.length).toBeLessThanOrEqual(160)
    expect(p.h1).toMatch(/Bali/)
    expect(p.faqs.length).toBeGreaterThanOrEqual(4)
    expect(p.chatText).toMatch(/^Halo Fortu, saya lihat halaman Fortu untuk Bali & Nusa Tenggara, mau tanya tentang .+\.$/)
  })

  it('repeats no title, h1, description or sector text across pages', () => {
    for (const pick of [(p: RegionPage) => p.title, (p: RegionPage) => p.h1, (p: RegionPage) => p.description]) {
      expect(new Set(BALI_PAGES.map(pick)).size).toBe(4)
    }
    const bodies = BALI_PAGES.flatMap((p) => p.sectors.map((s) => s.body))
    expect(new Set(bodies).size).toBe(bodies.length)
  })

  it('claims nothing we cannot back up', () => {
    const text = JSON.stringify(BALI_PAGES).toLowerCase()
    for (const banned of ['garansi', 'hari kerja', 'gratis', 'kantor pusat bali', 'kantor pusat di bali', 'termurah', 'terbaik', 'no. 1'])
      expect(text).not.toContain(banned)
    expect(text).not.toMatch(/\brp\.?\s?\d/) // no price
  })

  it.each([
    ['bali', 'Smartboard, Digital Signage, dan Videotron untuk Bali & Nusa Tenggara', 'Smartboard, Signage & Videotron di Bali | Fortu Digital',
      ['interactive-flat-panel', 'digital-signage-standing', 'digital-signage-wall-mount', 'digital-signage-outdoor', 'smart-mobile-signage',
        'videotron-indoor', 'videotron-indoor-curve', 'videotron-indoor-gob', 'videotron-outdoor'], 'layar digital'],
    ['bali-smartboard', 'Smartboard Interactive Flat Panel di Bali', 'Smartboard Interactive Flat Panel di Bali | Fortu',
      ['interactive-flat-panel'], 'smartboard'],
    ['bali-digital-signage', 'Digital Signage di Bali', 'Digital Signage di Bali | Fortu Digital',
      ['digital-signage-standing', 'digital-signage-wall-mount', 'digital-signage-outdoor', 'smart-mobile-signage'], 'digital signage'],
    ['bali-videotron', 'Videotron LED di Bali', 'Videotron LED di Bali | Fortu Digital',
      ['videotron-indoor', 'videotron-indoor-curve', 'videotron-indoor-gob', 'videotron-outdoor'], 'videotron'],
  ])('%s has the agreed h1, title, products and chat line', (key, h1, title, slugs, line) => {
    const p = BALI_PAGES.find((x) => x.key === key)!
    expect(p).toMatchObject({ h1, title, productSlugs: slugs, chatText: `Halo Fortu, saya lihat halaman Fortu untuk Bali & Nusa Tenggara, mau tanya tentang ${line}.` })
  })

  it('names Jakarta in every sentence that mentions the head office', () => {
    const strings: string[] = []
    const walk = (v: unknown): void => {
      if (typeof v === 'string') strings.push(v)
      else if (v && typeof v === 'object') Object.values(v).forEach(walk)
    }
    walk(BALI_PAGES)
    // the head-office question is the one allowed exception: its answer opens with "Kantor pusat Fortu ada di Jakarta"
    const sentences = strings.filter((t) => t !== 'Di mana kantor pusat Fortu?').flatMap((t) => t.split(/(?<=[.?!])\s+/))
    const withHeadOffice = sentences.filter((t) => /kantor pusat/i.test(t))
    expect(withHeadOffice.length).toBeGreaterThan(0)
    for (const t of withHeadOffice) expect(t).toMatch(/kantor pusat[^.?!]*Jakarta/i)
  })

  it('asks no FAQ question twice across pages, except the head-office one', () => {
    const qs = BALI_PAGES.flatMap((p) => p.faqs.map((f) => f.q)).filter((q) => q !== 'Di mana kantor pusat Fortu?')
    expect(new Set(qs).size).toBe(qs.length)
    expect(BALI_PAGES.every((p) => p.faqs.some((f) => f.q === 'Di mana kantor pusat Fortu?'))).toBe(true)
  })

  it('keeps the agreed positioning line', () =>
    expect(POSITION_LINE).toBe('Dilayani tim Fortu di Denpasar, didukung kantor pusat Jakarta.'))
})
