import { describe, expect, it } from 'vitest'
import type { Office } from '@/sanity/queries'
import { BALI_PAGES } from '@/content/regions/bali'
import { regionJsonLd } from './regionJsonLd'

const office = { city: 'Bali', name: 'Fortu Digital Teknologi (Bali Office)', address: 'Jl. Diponegoro No.204, Denpasar' } as Office

describe('regionJsonLd', () => {
  it('builds breadcrumbs, FAQ and the Denpasar office under the Jakarta head office', () => {
    const blocks = regionJsonLd(BALI_PAGES[1], office)
    const byType = (t: string) => blocks.find((b) => b['@type'] === t) as any
    expect(byType('BreadcrumbList').itemListElement.map((i: any) => i.item)).toEqual(
      ['https://fortu.co.id/', 'https://fortu.co.id/bali', 'https://fortu.co.id/bali/smartboard'])
    expect(byType('FAQPage').mainEntity).toHaveLength(BALI_PAGES[1].faqs.length)
    expect(byType('LocalBusiness')).toMatchObject({
      telephone: '+6285867026139',
      areaServed: ['Bali', 'Nusa Tenggara Barat', 'Nusa Tenggara Timur'],
      parentOrganization: { '@type': 'Organization', name: 'Fortu Digital Teknologi', address: { addressLocality: 'Jakarta' } },
    })
  })

  it('puts the office address and the page URL on the LocalBusiness', () => {
    const lb = regionJsonLd(BALI_PAGES[3], office).find((b) => b['@type'] === 'LocalBusiness') as any
    expect(lb).toMatchObject({
      name: 'Fortu Digital Teknologi (Bali Office)',
      url: 'https://fortu.co.id/bali/videotron',
      address: { streetAddress: 'Jl. Diponegoro No.204, Denpasar', addressLocality: 'Denpasar', addressRegion: 'Bali', addressCountry: 'ID' },
    })
  })

  it('leaves out the LocalBusiness without an office, and the parent page has two breadcrumbs', () => {
    expect(regionJsonLd(BALI_PAGES[0], undefined).some((b) => b['@type'] === 'LocalBusiness')).toBe(false)
    expect((regionJsonLd(BALI_PAGES[0], office).find((b) => b['@type'] === 'BreadcrumbList') as any).itemListElement).toHaveLength(2)
  })

  it('marks every block as schema.org', () => {
    for (const b of regionJsonLd(BALI_PAGES[2], office)) expect(b['@context']).toBe('https://schema.org')
  })
})
