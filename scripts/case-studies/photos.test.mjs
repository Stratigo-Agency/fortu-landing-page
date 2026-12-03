import { describe, expect, it } from 'vitest'
import { CLIENTS } from './clients.mjs'
import { heroFirst, isPhoto, sortPhotos } from './photos.mjs'

describe('sortPhotos', () => {
  it('orders by the number in the name, not alphabetically, and drops non-photos', () => {
    expect(
      sortPhotos(['Papan Karya10.png', 'Papan Karya2.png', 'Papan Karya1.png', '.DS_Store', 'images (4).png']),
    ).toEqual(['Papan Karya1.png', 'Papan Karya2.png', 'Papan Karya10.png'])
  })
})

describe('heroFirst', () => {
  it('puts the chosen installed-product photo first and keeps the rest in order', () => {
    expect(heroFirst(['Papan Karya1.png', 'Papan Karya2.png', 'Papan Karya3.png'], 'Papan Karya3.png')).toEqual([
      'Papan Karya3.png',
      'Papan Karya1.png',
      'Papan Karya2.png',
    ])
  })

  it('throws when the chosen photo is not among the client photos, so a wrong number cannot pass silently', () => {
    expect(() => heroFirst(['Papan Karya1.png'], 'Papan Karya9.png')).toThrow(/Papan Karya9/)
  })
})

describe('client hero choices', () => {
  it('names one hero photo per client, and each is a real photo number', () => {
    for (const c of CLIENTS) expect(c.hero).toMatch(/^Papan Karya\d+\.png$/)
  })
})

describe('isPhoto', () => {
  it('accepts only "Papan Karya<number>.png"', () => {
    expect(isPhoto('Papan Karya1.png')).toBe(true)
    expect(isPhoto('og-default.png')).toBe(false)
    expect(isPhoto('download (5).jpg')).toBe(false)
    expect(isPhoto('.DS_Store')).toBe(false)
  })
})

describe('CLIENTS', () => {
  it('has the 7 clients with unique slugs and orders 17 to 23', () => {
    expect(CLIENTS).toHaveLength(7)
    expect(CLIENTS.map((c) => c.order).sort((a, b) => a - b)).toEqual([17, 18, 19, 20, 21, 22, 23])
    expect(new Set(CLIENTS.map((c) => c.slug)).size).toBe(7)
    for (const c of CLIENTS) expect(c.slug).toMatch(/^[a-z0-9-]+$/)
  })

  it('keeps the trailing space of every folder name', () => {
    for (const c of CLIENTS) expect(c.folder.endsWith(' - WEBSITE ')).toBe(true)
  })
})
