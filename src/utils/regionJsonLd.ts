import { SITE_NAME, SITE_URL } from '@/config/seo'
import type { Office } from '@/sanity/queries'
import { BALI_PAGES, type RegionPage } from '@/content/regions/bali'
import { abs, breadcrumbs } from '@/utils/structuredData'

/** WhatsApp Business number of the Bali sales team (CRM line "Pandilo"). */
export const BALI_PHONE = '+6285867026139'

const AREA_SERVED = ['Bali', 'Nusa Tenggara Barat', 'Nusa Tenggara Timur']

/** The head office. Only the city is stated, so the Denpasar office never reads as the head office. */
const HEAD_OFFICE = {
  '@type': 'Organization',
  name: 'Fortu Digital Teknologi',
  url: SITE_URL + '/',
  address: { '@type': 'PostalAddress', addressLocality: 'Jakarta', addressCountry: 'ID' },
}

/**
 * Structured data for a region page: BreadcrumbList, FAQPage (the FAQs shown on the page) and, when the
 * Denpasar office is known from Site Settings, a LocalBusiness for it under the Jakarta head office.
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
      // one node for the Denpasar office, whichever of the four pages it appears on
      '@id': `${SITE_URL}/bali#office`,
      name: office.name || `${SITE_NAME} Bali`,
      url: abs(parent.path),
      telephone: BALI_PHONE,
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
      parentOrganization: HEAD_OFFICE,
    })
  }

  return blocks
}
