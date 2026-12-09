import { describe, expect, it } from 'vitest'
import { BALI_PAGE, POSITION_LINE } from './bali'

describe('BALI_PAGE', () => {
  it('is the one regional page, at /bali', () => expect(BALI_PAGE.path).toBe('/bali'))

  it('fits the SEO limits and targets Bali', () => {
    expect(BALI_PAGE.title.length).toBeLessThanOrEqual(60)
    expect(BALI_PAGE.title).toMatch(/Bali/)
    expect(BALI_PAGE.description.length).toBeGreaterThanOrEqual(120)
    expect(BALI_PAGE.description.length).toBeLessThanOrEqual(160)
    expect(BALI_PAGE.description).toMatch(/Bali/)
    expect(BALI_PAGE.h1).toMatch(/Bali/)
    expect(BALI_PAGE.faqs.length).toBeGreaterThanOrEqual(4)
    expect(BALI_PAGE.chatText).toMatch(/^Halo Fortu, saya lihat halaman Fortu untuk Bali & Nusa Tenggara, mau tanya tentang .+\.$/)
  })

  it('lists every Bali product once, each with its own product page slug', () => {
    expect(BALI_PAGE.productSlugs).toEqual([
      'interactive-flat-panel',
      'digital-signage-standing',
      'digital-signage-wall-mount',
      'digital-signage-outdoor',
      'smart-mobile-signage',
      'videotron-indoor',
      'videotron-indoor-curve',
      'videotron-indoor-gob',
      'videotron-outdoor',
    ])
    expect(new Set(BALI_PAGE.productSlugs).size).toBe(BALI_PAGE.productSlugs.length)
  })

  it('repeats no sector text', () => {
    const bodies = BALI_PAGE.sectors.map((s) => s.body)
    expect(new Set(bodies).size).toBe(bodies.length)
    expect(BALI_PAGE.sectors.length).toBeGreaterThanOrEqual(4)
  })

  it('claims nothing we cannot back up', () => {
    const text = JSON.stringify(BALI_PAGE).toLowerCase()
    for (const banned of ['garansi', 'hari kerja', 'gratis', 'kantor pusat bali', 'kantor pusat di bali', 'termurah', 'terbaik', 'no. 1'])
      expect(text).not.toContain(banned)
    expect(text).not.toMatch(/\brp\.?\s?\d/) // no price
  })

  it('names Jakarta in every sentence that mentions the head office', () => {
    const strings: string[] = []
    const walk = (v: unknown): void => {
      if (typeof v === 'string') strings.push(v)
      else if (v && typeof v === 'object') Object.values(v).forEach(walk)
    }
    walk(BALI_PAGE)
    // the head-office question is the one allowed exception: its answer opens with "Kantor pusat Fortu ada di Jakarta"
    const sentences = strings.filter((t) => t !== 'Di mana kantor pusat Fortu?').flatMap((t) => t.split(/(?<=[.?!])\s+/))
    const withHeadOffice = sentences.filter((t) => /kantor pusat/i.test(t))
    expect(withHeadOffice.length).toBeGreaterThan(0)
    for (const t of withHeadOffice) expect(t).toMatch(/kantor pusat[^.?!]*Jakarta/i)
  })

  it('asks no FAQ question twice, and keeps the head-office question', () => {
    const qs = BALI_PAGE.faqs.map((f) => f.q)
    expect(new Set(qs).size).toBe(qs.length)
    expect(qs).toContain('Di mana kantor pusat Fortu?')
  })

  it('keeps the agreed positioning line', () =>
    expect(POSITION_LINE).toBe('Dilayani tim Fortu di Denpasar, didukung kantor pusat Jakarta.'))
})
