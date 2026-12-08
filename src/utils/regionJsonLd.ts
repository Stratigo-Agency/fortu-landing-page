import { SITE_NAME } from '@/config/seo'
import type { Office } from '@/sanity/queries'
import { BALI_PAGES, type RegionPage } from '@/content/regions/bali'
import { breadcrumbs, localBusinessId, ORG_ID } from '@/utils/structuredData'

const AREA_SERVED = ['Bali', 'Nusa Tenggara Barat', 'Nusa Tenggara Timur']

/**
 * Structured data for a region page: BreadcrumbList, FAQPage (the FAQs shown on the page) and, when the
 * Denpasar office is known from Site Settings, a LocalBusiness for it as the same node organizationGraph emits.
 */
export function regionJsonLd(page: RegionPage, office: Office | undefined): Record<string, unknown>[] {
  const parent = BALI_PAGES[0]
  const trail = [{ name: 'Beranda', path: '/' }, { name: parent.navLabel, path: parent.path }]
  if (page.path !== parent.path) trail.push({ name: page.navLabel, path: page.path })

  const blocks: Record<string, unknown>[] = [
    breadcrumbs(trail),
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: page.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ]

  if (office) {
    const street = office.address?.replace(/\s+/g, ' ').trim()
    // Denpasar/Bali only when Sanity says this is the Bali office; otherwise the street address stands alone
    const inBali = office.city?.trim().toLowerCase() === 'bali'
    blocks.push({
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      // the same node organizationGraph emits for the Bali office, so there is one Denpasar office entity
      '@id': localBusinessId('bali'),
      name: office.name || `${SITE_NAME} Bali`,
      ...(office.phone ? { telephone: office.phone } : {}),
      ...(street
        ? {
            address: {
              '@type': 'PostalAddress',
              streetAddress: street,
              ...(inBali ? { addressLocality: 'Denpasar', addressRegion: 'Bali' } : {}),
              addressCountry: 'ID',
            },
          }
        : {}),
      areaServed: AREA_SERVED,
      parentOrganization: { '@id': ORG_ID },
    })
  }

  return blocks
}
