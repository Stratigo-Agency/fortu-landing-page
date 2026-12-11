/**
 * Default title and description of every static page, keyed like the "SEO: Halaman" documents in Sanity
 * (whose values win). Read by the pages (usePageSeo) and by the build (scripts/sitemap-plugin.ts), which writes
 * them into each page's own HTML so crawlers that do not run JavaScript and link previews see them too.
 * No `@/` imports here: the build loads this file outside Vite's alias resolution.
 */
import { BALI_PAGE } from '../content/regions/bali'

export interface StaticPageSeo {
  path: string
  title: string
  description: string
  /** Listed in sitemap.xml */
  inSitemap: boolean
}

export const PAGE_SEO = {
  home: {
    path: '/',
    title: 'Digital Signage & Layar Interaktif | Fortu Digital',
    description:
      'Fortu Digital menyediakan digital signage, interactive flat panel, CMS Marien, dan instalasi untuk bisnis dan institusi di Indonesia. Konsultasi gratis.',
    inSitemap: true,
  },
  products: {
    path: '/products',
    title: 'Produk Digital Signage & Interactive Flat Panel | Fortu',
    description:
      'Katalog Fortu Digital: digital signage standing, interactive flat panel, dan smart mobile signage untuk rapat, retail, sekolah, dan lobi.',
    inSitemap: true,
  },
  about: {
    path: '/about',
    title: 'Tentang Fortu Digital | Vendor Digital Signage Indonesia',
    description:
      'Kenali Fortu Digital: tim di balik perangkat, CMS cloud, dan instalasi digital signage untuk instansi, korporasi, dan institusi pendidikan di Indonesia.',
    inSitemap: true,
  },
  contact: {
    path: '/contact',
    title: 'Hubungi Fortu Digital | Konsultasi Digital Signage',
    description:
      'Hubungi tim Fortu Digital untuk konsultasi digital signage dan interactive display, dari perangkat sampai instalasi. Pilih Sales atau Partnership.',
    inSitemap: true,
  },
  blog: {
    path: '/blog',
    title: 'Blog & Berita Digital Signage | Fortu Digital',
    description:
      'Artikel, studi kasus, dan liputan media tentang digital signage, interactive display, dan solusi visual dari Fortu Digital.',
    inSitemap: true,
  },
  'case-studies': {
    path: '/studi-kasus',
    title: 'Studi Kasus Digital Signage | Fortu Digital',
    description:
      'Proyek digital signage dan interactive display Fortu Digital bersama klien di berbagai industri: dari kebutuhan, solusi, sampai hasilnya.',
    inSitemap: true,
  },
  bali: { path: BALI_PAGE.path, title: BALI_PAGE.title, description: BALI_PAGE.description, inSitemap: true },
  hubungi: {
    path: '/hubungi',
    title: 'Hubungi Fortu Digital | Chat Sales via WhatsApp',
    description:
      'Chat langsung dengan tim sales Fortu Digital di Jakarta, Medan, atau Bali lewat WhatsApp, lihat katalog, toko online, dan alamat kantor kami.',
    inSitemap: true,
  },
  privacy: {
    path: '/privacy',
    title: 'Kebijakan Privasi | Fortu Digital',
    description:
      'Kebijakan privasi Fortu Digital: data apa yang kami kumpulkan, bagaimana cookies digunakan, dan bagaimana Anda dapat mengatur pilihan privasi Anda.',
    inSitemap: true,
  },
} satisfies Record<string, StaticPageSeo>

export type PageKey = keyof typeof PAGE_SEO
