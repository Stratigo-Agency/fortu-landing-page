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
    expect(p.chatText).toMatch(/^Halo Fortu, saya di Bali, mau tanya tentang .+\.$/)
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

  it('keeps the agreed positioning line', () =>
    expect(POSITION_LINE).toBe('Dilayani tim Fortu di Denpasar, didukung kantor pusat Jakarta.'))
})
