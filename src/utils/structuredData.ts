import { SITE_URL, SITE_NAME } from '@/config/seo'
import type { SiteSettings, Product, BlogPost, FAQ, Office, CaseStudy } from '@/sanity/queries'
import { getOffices, internationalPhone } from '@/utils/offices'

export const ORG_ID = `${SITE_URL}/#organization`

const compact = <T extends Record<string, unknown>>(obj: T): T =>
  Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined && v !== null && v !== ''),
  ) as T

/** The @id of the LocalBusiness node for an office, keyed by its city slug (e.g. 'bali'). */
export const localBusinessId = (slug: string) => `${SITE_URL}/#localbusiness-${slug}`

export const abs = (path: string) => `${SITE_URL}${path}`

const postalAddress = (office?: Office) =>
  office?.address
    ? compact({
        '@type': 'PostalAddress',
        streetAddress: office.address.replace(/\s+/g, ' ').trim(),
        addressLocality: office.city || undefined,
        addressCountry: 'ID',
      })
    : undefined

/** Organization + WebSite + LocalBusiness, built only from Site Settings data. */
/** `withOffices`: add one LocalBusiness per office (only worth repeating on the home and contact pages). */
export function organizationGraph(s: SiteSettings | null, withOffices = true) {
  if (!s) return null
  const sameAs = Object.values(s.socialMedia || {})
    .filter((u): u is string => typeof u === 'string' && /^https?:\/\//.test(u))
    .map((u) => u.split('?')[0]) // drop tracking parameters
  const phone = internationalPhone(s.phone)
  const offices = getOffices(s)
  const headOffice = offices.find((o) => o.city.trim().toLowerCase() === 'jakarta') ?? offices[0]
  // Navy lockup: Google shows the logo on a white background
  const logo = s.logo?.asset?.url || `${SITE_URL}/logo-navy.png`
  const organization = compact({
    '@type': 'Organization',
    '@id': ORG_ID,
    name: s.companyName || SITE_NAME,
    url: SITE_URL + '/',
    logo,
    email: s.email,
    telephone: phone || internationalPhone(headOffice?.phone),
    address: postalAddress(headOffice),
    sameAs: sameAs.length ? sameAs : undefined,
    contactPoint: phone || s.email
      ? [compact({ '@type': 'ContactPoint', contactType: 'sales', telephone: phone, email: s.email, areaServed: 'ID', availableLanguage: ['id', 'en'] })]
      : undefined,
  })
  const website = {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL + '/',
    name: SITE_NAME,
    inLanguage: 'id-ID',
    publisher: { '@id': ORG_ID },
  }
  const graph: Record<string, unknown>[] = [organization, website]
  if (withOffices) {
    offices.forEach((office, i) => {
      graph.push(localBusiness(office, i, s, { sameAs, logo, phone }))
    })
  }
  return { '@context': 'https://schema.org', '@graph': graph }
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

function localBusiness(
  office: Office,
  index: number,
  s: SiteSettings,
  shared: { sameAs: string[]; logo?: string; phone?: string },
) {
  const slug = (office.city || `office-${index + 1}`).toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const hours = (office.openingHours || [])
    .filter((h) => h.days?.length && h.opens && h.closes)
    .map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.days!.filter((d) => DAYS.includes(d)),
      opens: h.opens,
      closes: h.closes,
    }))
  const hasGeo = typeof office.latitude === 'number' && typeof office.longitude === 'number'
  return compact({
    '@type': 'LocalBusiness',
    '@id': localBusinessId(slug),
    name: office.name || s.companyName || SITE_NAME,
    url: SITE_URL + '/',
    image: shared.logo,
    telephone: internationalPhone(office.phone) || shared.phone,
    email: s.email,
    address: postalAddress(office),
    geo: hasGeo
      ? { '@type': 'GeoCoordinates', latitude: office.latitude, longitude: office.longitude }
      : undefined,
    hasMap: office.mapsUrl && /^https?:\/\//i.test(office.mapsUrl) ? office.mapsUrl : undefined,
    openingHoursSpecification: hours.length ? hours : undefined,
    areaServed: { '@type': 'Country', name: 'Indonesia' },
    parentOrganization: { '@id': ORG_ID },
    sameAs: shared.sameAs.length ? shared.sameAs : undefined,
  })
}

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: abs(it.path),
    })),
  }
}

/** Our company as the author or publisher of a page (same node as in organizationGraph). */
const US = { '@type': 'Organization', '@id': ORG_ID, name: SITE_NAME, url: SITE_URL + '/' }

/** Price is only emitted when it is actually published in Sanity. */
export function productSchema(p: Product | null, imageUrls: string[]) {
  if (!p) return null
  const offers =
    typeof p.price === 'number' && p.price > 0
      ? {
          '@type': 'Offer',
          url: abs(`/products/${p.slug.current}`),
          price: p.price,
          priceCurrency: p.currency || 'IDR',
          availability:
            p.inStock === false ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
          seller: { '@id': ORG_ID },
        }
      : undefined
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: p.description?.replace(/\s+/g, ' ').trim() || undefined,
    image: imageUrls.length ? imageUrls : undefined,
    sku: p.sku || undefined,
    brand: { '@type': 'Brand', name: SITE_NAME },
    url: abs(`/products/${p.slug.current}`),
    offers,
  }
}

/** Questions and answers exactly as shown on the page. */
export function faqSchema(f: FAQ | null) {
  const items = (f?.items || []).filter((i) => i.question && i.answer)
  if (!items.length) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((i) => ({
      '@type': 'Question',
      name: i.question,
      acceptedAnswer: { '@type': 'Answer', text: i.answer },
    })),
  }
}

export function blogPostingSchema(p: BlogPost | null, imageUrl?: string) {
  if (!p) return null
  const url = abs(`/blog/${p.slug.current}`)
  // Media coverage pages are our own summary of someone else's article: we wrote the page, the article is its source
  const coverage = p.isMediaCoverage === true
  const sourceUrl = coverage && p.sourceUrl && /^https?:\/\//i.test(p.sourceUrl) ? p.sourceUrl : undefined
  return compact({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: p.title,
    description: p.seoDescription || p.excerpt || undefined,
    image: imageUrl ? [imageUrl] : undefined,
    // For coverage `publishedAt` is the day the media published; our summary came later
    datePublished: (coverage && p.createdAt) || p.publishedAt,
    dateModified: p.updatedAt || p.publishedAt,
    author: p.author && p.author.trim().toLowerCase() !== SITE_NAME.toLowerCase() ? { '@type': 'Person', name: p.author } : US,
    publisher: US,
    isBasedOn: sourceUrl
      ? compact({
          '@type': 'NewsArticle',
          url: sourceUrl,
          datePublished: p.sourcePublishedAt,
          author: p.sourceAuthor ? { '@type': 'Person', name: p.sourceAuthor } : undefined,
          publisher: p.sourceName ? { '@type': 'Organization', name: p.sourceName } : undefined,
        })
      : undefined,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
    inLanguage: 'id-ID',
  })
}

/** Case study as an Article about the client project (only facts present in Sanity). */
export function caseStudySchema(c: CaseStudy | null, imageUrl?: string) {
  if (!c) return null
  const url = abs(`/studi-kasus/${c.slug.current}`)
  return compact({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: c.headline || `Studi kasus ${c.clientName}${c.projectType ? ': ' + c.projectType : ''}`,
    description: c.seoDescription || c.summary || undefined,
    image: imageUrl ? [imageUrl] : undefined,
    about: { '@type': 'Organization', name: c.clientName },
    datePublished: c.createdAt,
    dateModified: c.updatedAt,
    author: US,
    publisher: US,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
    inLanguage: 'id-ID',
  })
}
