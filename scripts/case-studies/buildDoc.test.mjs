import { describe, expect, it } from 'vitest'
import { CLIENTS, NEW_CLIENTS } from './clients.mjs'
import { buildCaseStudyDoc } from './buildDoc.mjs'

const roxy = CLIENTS.find((c) => c.slug === 'apotek-roxy')
const doc = buildCaseStudyDoc(roxy, 'image-cover-1500x2000-jpg', ['image-a-1500x2000-jpg', 'image-b-1500x2000-jpg', 'image-c-1500x2000-jpg'])

describe('buildCaseStudyDoc', () => {
  it('sets the fixed identity, status and order', () => {
    expect(doc._id).toBe('caseStudy-apotek-roxy')
    expect(doc._type).toBe('caseStudy')
    expect(doc.status).toBe('published')
    expect(doc.featured).toBe(false)
    expect(doc.order).toBe(22)
    expect(doc.slug).toEqual({ _type: 'slug', current: 'apotek-roxy' })
  })

  it('leaves logoKey out until the logo files exist in the site', () => {
    expect('logoKey' in doc).toBe(false)
  })

  it('writes only facts: no invented story fields', () => {
    for (const k of ['background', 'challenge', 'solution', 'result', 'spokespersonName', 'spokespersonRole']) {
      expect(k in doc).toBe(false)
    }
    expect(doc.headline).toBe('Instalasi digital signage di Apotek Roxy')
    expect(doc.projectType).toBe('Instalasi digital signage')
    expect(doc.summary).toContain('Apotek Roxy')
  })

  it('uses the first photo as cover and the rest as keyed gallery items with alt text', () => {
    expect(doc.coverImage.asset._ref).toBe('image-cover-1500x2000-jpg')
    expect(doc.coverImage.alt).toContain('Apotek Roxy')
    expect(doc.gallery.map((g) => g._key)).toEqual(['g1', 'g2', 'g3'])
    expect(doc.gallery.map((g) => g.asset._ref)).toEqual(['image-a-1500x2000-jpg', 'image-b-1500x2000-jpg', 'image-c-1500x2000-jpg'])
    for (const g of doc.gallery) expect(g.alt.length).toBeGreaterThan(0)
  })

  it('omits industry and location when unknown instead of storing empty strings', () => {
    const unknown = buildCaseStudyDoc(CLIENTS.find((c) => c.slug === 'salomo-musik'), 'image-x-1-jpg', [])
    expect('industry' in unknown).toBe(false)
    expect('location' in unknown).toBe(false)
    expect(doc.industry).toBe('Apotek')
    expect('location' in doc).toBe(false)
  })

  it('stays within the schema limits for every client', () => {
    for (const c of [...CLIENTS, ...NEW_CLIENTS]) {
      const d = buildCaseStudyDoc(c, 'image-x-1-jpg', [])
      expect(d.headline.length).toBeLessThanOrEqual(110)
      expect(d.summary.length).toBeLessThanOrEqual(280)
      expect(d.seoTitle.length).toBeLessThanOrEqual(60)
      expect(d.seoDescription.length).toBeLessThanOrEqual(155)
    }
  })

  it('new clients: hero is one of the listed photos, slugs are unique, and the product is named', () => {
    const slugs = [...CLIENTS, ...NEW_CLIENTS].map((c) => c.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const c of NEW_CLIENTS) {
      expect(c.files).toContain(c.hero)
      const d = buildCaseStudyDoc(c, 'image-x-1-jpg', [])
      expect(d.productsUsed.length).toBeGreaterThan(0)
      expect(d.coverImage.alt).not.toContain('instalasi')
    }
  })
})
