import { describe, expect, it, vi } from 'vitest'
import { imageSrcset, imageUrl } from './caseStudy'
import type { SanityImage } from '@/sanity/queries'

vi.mock('@/sanity/client', async () => {
  const builder = (await import('@sanity/image-url')).default({ projectId: 'test', dataset: 'test' })
  return { urlFor: (img: SanityImage) => builder.image(img) }
})

const photo = { _type: 'image', asset: { _id: 'image-0123456789abcdef0123456789abcdef01234567-1600x2000-jpg' } } as unknown as SanityImage

describe('imageSrcset', () => {
  it('offers the same crop at every width, so the phone photo looks like the desktop one', () => {
    const srcset = imageSrcset(photo, [960, 1920], 16 / 9)
    expect(srcset).toBe(`${imageUrl(photo, 960, 540)} 960w, ${imageUrl(photo, 1920, 1080)} 1920w`)
    expect(srcset).toContain('w=960&h=540')
  })

  it('has nothing to offer without a photo', () => {
    expect(imageSrcset(undefined, [960, 1920], 16 / 9)).toBeUndefined()
  })
})
