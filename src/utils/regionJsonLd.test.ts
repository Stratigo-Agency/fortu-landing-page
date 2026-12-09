import { describe, expect, it } from 'vitest'
import type { Office } from '@/sanity/queries'
import { BALI_PAGE } from '@/content/regions/bali'
import { regionJsonLd } from './regionJsonLd'

const office = { city: 'Bali', name: 'Fortu Digital Teknologi (Bali Office)', address: 'Jl. Diponegoro No.204, Denpasar', phone: '+62361000000' } as Office

describe('regionJsonLd', () => {
  it('builds breadcrumbs, FAQ and the Denpasar office referencing the parent organization', () => {
    const blocks = regionJsonLd(BALI_PAGE, office)
    const byType = (t: string) => blocks.find((b) => b['@type'] === t) as any
    expect(byType('BreadcrumbList').itemListElement.map((i: any) => i.item)).toEqual(
      ['https://fortu.co.id/', 'https://fortu.co.id/bali'])
    expect(byType('FAQPage').mainEntity).toHaveLength(BALI_PAGE.faqs.length)
    expect(byType('LocalBusiness')).toMatchObject({
      telephone: '+62361000000',
      areaServed: ['Bali', 'Nusa Tenggara Barat', 'Nusa Tenggara Timur'],
      parentOrganization: { '@id': 'https://fortu.co.id/#organization' },
    })
  })

  it('reuses the Denpasar office @id from the organization graph', () => {
    const lb = regionJsonLd(BALI_PAGE, office).find((b) => b['@type'] === 'LocalBusiness') as any
    expect(lb).toMatchObject({
      '@id': 'https://fortu.co.id/#localbusiness-bali',
      name: 'Fortu Digital Teknologi (Bali Office)',
      address: { streetAddress: 'Jl. Diponegoro No.204, Denpasar', addressLocality: 'Denpasar', addressRegion: 'Bali', addressCountry: 'ID' },
    })
  })

  it('omits the telephone when the office has none', () => {
    const { phone: _p, ...rest } = office as any
    const lb = regionJsonLd(BALI_PAGE, rest as Office).find((b) => b['@type'] === 'LocalBusiness') as any
    expect(lb.telephone).toBeUndefined()
  })

  it('does not place an office outside Bali in Denpasar', () => {
    const other = { ...office, city: 'Jakarta', address: 'Jl. Contoh No.1' } as Office
    const lb = regionJsonLd(BALI_PAGE, other).find((b) => b['@type'] === 'LocalBusiness') as any
    expect(lb.address).toEqual({ '@type': 'PostalAddress', streetAddress: 'Jl. Contoh No.1', addressCountry: 'ID' })
  })

  it('leaves out the LocalBusiness without an office', () => {
    expect(regionJsonLd(BALI_PAGE, undefined).some((b) => b['@type'] === 'LocalBusiness')).toBe(false)
  })

  it('marks every block as schema.org', () => {
    for (const b of regionJsonLd(BALI_PAGE, office)) expect(b['@context']).toBe('https://schema.org')
  })
})
