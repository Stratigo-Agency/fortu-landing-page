import { buildImageUrl } from '@/utils/image'
import { IMAGE_CONFIG } from '@/config/image'
import type { SanityImage } from '@/sanity/queries'

export const logoSrc = (key?: string) =>
  key && /^[a-z0-9-]+$/.test(key) ? `/clients/${key}.webp` : null

export const imageUrl = (img: SanityImage | undefined, w: number, h?: number) =>
  buildImageUrl(img?.asset ? img : null, {
    width: w,
    height: h,
    fit: h ? 'crop' : undefined,
    quality: IMAGE_CONFIG.quality + 10,
  })

/** `srcset` with the same crop at several widths (ratio = width / height): a phone picks a small one. */
export const imageSrcset = (img: SanityImage | undefined, widths: number[], ratio: number) =>
  img?.asset ? widths.map((w) => `${imageUrl(img, w, Math.round(w / ratio))} ${w}w`).join(', ') : undefined
