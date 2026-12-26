import { describe, expect, it } from 'vitest'
import type { BlogPost } from '@/sanity/queries'
import { blogPostingSchema } from './structuredData'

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
})
