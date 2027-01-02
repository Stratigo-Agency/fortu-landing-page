import { describe, expect, it } from 'vitest'
import type { BlogPost, CaseStudy, SiteSettings } from '@/sanity/queries'
import { blogPostingSchema, caseStudySchema, organizationGraph } from './structuredData'

const post = {
  title: 'IDMC 2026',
  slug: { current: 'idmc' },
  author: 'FORTU Digital',
  publishedAt: '2026-06-08',
} as unknown as BlogPost

describe('blogPostingSchema', () => {
  it('names the company, not a person, as author of our own posts', () => {
    expect(blogPostingSchema(post)).toMatchObject({ '@type': 'BlogPosting', author: { '@type': 'Organization', name: 'Fortu Digital' } })
    expect(blogPostingSchema({ ...post, author: 'Rina' })).toMatchObject({ author: { '@type': 'Person', name: 'Rina' } })
  })

  it('credits the journalist on the source article, not on our summary', () => {
    const s = blogPostingSchema({ ...post, isMediaCoverage: true, sourceUrl: 'https://media.example/a', sourceAuthor: 'Elga', sourceName: 'Media' })
    expect(s).toMatchObject({
      '@type': 'BlogPosting',
      author: { '@type': 'Organization' },
      isBasedOn: { '@type': 'NewsArticle', url: 'https://media.example/a', author: { name: 'Elga' }, publisher: { name: 'Media' } },
    })
  })

  it('dates a media summary by when our page was made, and the source by when the media published it', () => {
    const made = { ...post, createdAt: '2026-10-09T07:31:14Z' }
    expect(blogPostingSchema({ ...made, isMediaCoverage: true, sourceUrl: 'https://media.example/a', sourcePublishedAt: '2026-06-08' })).toMatchObject({
      datePublished: '2026-10-09T07:31:14Z',
      isBasedOn: { datePublished: '2026-06-08' },
    })
    // Our own articles keep the date the editor set
    expect(blogPostingSchema(made)).toMatchObject({ datePublished: '2026-06-08' })
  })
})

describe('caseStudySchema', () => {
  it('says when the page was published', () => {
    const study = { clientName: 'DENSO', slug: { current: 'denso' }, createdAt: '2026-10-09T03:51:00Z' } as unknown as CaseStudy
    expect(caseStudySchema(study)).toMatchObject({ datePublished: '2026-10-09T03:51:00Z' })
  })
})

describe('organizationGraph', () => {
  const settings = {
    offices: [
      { city: 'Bali', address: 'Jl. Diponegoro', phone: '0851' },
      { city: 'Jakarta', address: 'Jl. H. Sidik\nNo.7', phone: '0896-4' },
      { city: 'Medan', address: 'Jl. Medan' },
    ],
  } as unknown as SiteSettings
  const graph = (s: SiteSettings, offices?: boolean) => organizationGraph(s, offices)!['@graph']

  it('gives the company the address and phone (with country code) of the head office on every page', () => {
    expect(graph(settings, false)[0]).toMatchObject({
      '@type': 'Organization',
      telephone: '+628964',
      address: { '@type': 'PostalAddress', streetAddress: 'Jl. H. Sidik No.7', addressLocality: 'Jakarta', addressCountry: 'ID' },
    })
  })

  it('does not lend the head office phone to an office without one', () => {
    expect(graph(settings).find((n) => n['@id'] === 'https://fortu.co.id/#localbusiness-medan')).not.toHaveProperty('telephone')
  })

  it('leaves address and phone out when none is known', () => {
    const org = graph({} as SiteSettings, false)[0]
    expect(org).not.toHaveProperty('address')
    expect(org).not.toHaveProperty('telephone')
  })
})
