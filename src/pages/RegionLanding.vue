<template>
  <div class="min-h-screen bg-fortu-off-white">
    <!-- Hero: a dark band, because the navbar is light text over the top of every page -->
    <section class="bg-fortu-dark px-4 pt-28 pb-14 md:px-16 md:pt-40 md:pb-24" aria-labelledby="region-title">
      <div class="mx-auto max-w-7xl">
        <h1
          id="region-title"
          class="max-w-4xl text-4xl md:text-6xl font-medium tracking-tight text-fortu-off-white text-balance"
        >
          {{ page.h1 }}
        </h1>
        <p class="mt-6 max-w-2xl text-lg md:text-xl leading-relaxed text-fortu-light">{{ page.lead }}</p>
        <p class="mt-4 max-w-2xl text-sm md:text-base text-fortu-light">{{ POSITION_LINE }}</p>
        <a
          :href="cta.hero"
          :data-track-source="location('hero')"
          target="_blank"
          rel="noopener noreferrer"
          class="mt-8 md:mt-10 inline-flex w-full sm:w-auto min-h-11 items-center justify-center rounded-full bg-fortu-off-white px-8 py-4 text-lg font-medium text-fortu-dark transition-colors hover:bg-fortu-light focus:outline-none focus-visible:ring-2 focus-visible:ring-fortu-light focus-visible:ring-offset-2 focus-visible:ring-offset-fortu-dark"
        >
          {{ CTA_LABEL }}
        </a>
      </div>
    </section>

    <!-- Products, in the page's order. Hidden when Sanity returns none of them (or cannot be reached). -->
    <section
      v-if="productsLoading || products.length"
      class="px-4 py-16 md:px-16 md:py-24"
      aria-labelledby="region-products"
      :aria-busy="productsLoading"
    >
      <div class="mx-auto max-w-7xl">
        <h2 id="region-products" class="text-3xl md:text-5xl font-medium tracking-tight text-fortu-dark">Produk</h2>
        <ul class="mt-8 md:mt-12 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
          <template v-if="productsLoading">
            <li v-for="slug in page.productSlugs" :key="slug" aria-hidden="true">
              <div class="skeleton aspect-[3/4] rounded-2xl"></div>
              <div class="skeleton mt-3 h-6 w-3/4 rounded-lg"></div>
            </li>
          </template>
          <!-- empty until the products arrive, so it never shows next to the skeleton -->
          <li v-for="product in products" :key="product.slug">
            <RouterLink :to="`/products/${product.slug}`" class="group block rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-fortu-dark focus-visible:ring-offset-4">
              <!-- no photo in Sanity: the name alone, never an empty box -->
              <div v-if="product.image" class="aspect-[3/4] overflow-hidden rounded-2xl bg-black">
                <SkeletonImage
                  :src="product.image"
                  :alt="product.name"
                  :width="320"
                  :height="427"
                  tone="dark"
                  img-class="w-full h-full object-cover transition-opacity group-hover:opacity-80"
                />
              </div>
              <h3 class="mt-3 text-lg font-medium leading-snug text-fortu-dark underline-offset-4 group-hover:underline">
                {{ product.name }}
              </h3>
            </RouterLink>
          </li>
        </ul>
      </div>
    </section>

    <!-- Sectors: a ruled list rather than a wall of identical cards -->
    <section class="bg-white px-4 py-16 md:px-16 md:py-24" aria-labelledby="region-sectors">
      <div class="mx-auto max-w-7xl">
        <h2 id="region-sectors" class="text-3xl md:text-5xl font-medium tracking-tight text-fortu-dark">
          Dipakai di mana saja
        </h2>
        <ul class="mt-8 md:mt-12 divide-y divide-fortu-light/60 border-y border-fortu-light/60">
          <li
            v-for="sector in page.sectors"
            :key="sector.title"
            class="grid gap-2 py-6 md:grid-cols-3 md:gap-12 md:py-8"
          >
            <h3 class="text-xl md:text-2xl font-medium tracking-tight text-fortu-dark">{{ sector.title }}</h3>
            <p class="max-w-2xl leading-relaxed text-fortu-medium md:col-span-2">{{ sector.body }}</p>
          </li>
        </ul>
      </div>
    </section>

    <!-- How it works, then the middle CTA -->
    <section class="px-4 py-16 md:px-16 md:py-24" aria-labelledby="region-steps">
      <div class="mx-auto max-w-7xl">
        <h2 id="region-steps" class="text-3xl md:text-5xl font-medium tracking-tight text-fortu-dark">Cara kerjanya</h2>
        <!-- numbered: the order of the steps is the point -->
        <ol class="mt-8 md:mt-12 grid gap-8 md:grid-cols-3 md:gap-12">
          <li v-for="(step, i) in page.steps" :key="step.title" class="flex gap-4 md:flex-col">
            <span
              class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-fortu-dark text-fortu-dark font-medium tabular-nums"
              aria-hidden="true"
            >
              {{ i + 1 }}
            </span>
            <div>
              <h3 class="text-xl font-medium tracking-tight text-fortu-dark">{{ step.title }}</h3>
              <p class="mt-2 leading-relaxed text-fortu-medium">{{ step.body }}</p>
            </div>
          </li>
        </ol>
        <a
          :href="cta.tengah"
          :data-track-source="location('tengah')"
          target="_blank"
          rel="noopener noreferrer"
          class="mt-10 md:mt-14 inline-flex w-full sm:w-auto min-h-11 items-center justify-center rounded-full border-2 border-fortu-dark bg-fortu-dark px-8 py-4 text-lg font-medium text-fortu-off-white transition-colors hover:bg-fortu-off-white hover:text-fortu-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-fortu-dark focus-visible:ring-offset-2"
        >
          {{ CTA_LABEL }}
        </a>
      </div>
    </section>

    <!-- Denpasar representative office, from Site Settings. Hidden when there is no Bali office. -->
    <section v-if="office" class="bg-white px-4 py-16 md:px-16 md:py-24" aria-labelledby="region-office">
      <div class="mx-auto max-w-7xl">
        <h2 id="region-office" class="text-3xl md:text-5xl font-medium tracking-tight text-fortu-dark">
          Kantor perwakilan Denpasar
        </h2>
        <div class="mt-8 md:mt-12 grid grid-cols-1 gap-8 lg:grid-cols-5 lg:gap-12">
          <div class="space-y-5" :class="embedUrl ? 'lg:col-span-2' : 'lg:col-span-5'">
            <div>
              <h3 class="text-xl md:text-2xl font-medium tracking-tight text-fortu-dark">
                {{ office.name || officeTitle(office) }}
              </h3>
              <p v-if="office.address" class="mt-2 max-w-xl leading-relaxed text-fortu-medium whitespace-pre-line">
                {{ office.address }}
              </p>
            </div>
            <p class="max-w-xl text-fortu-medium">{{ POSITION_LINE }}</p>
            <a
              v-if="mapsUrl"
              :href="mapsUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex w-full sm:w-auto min-h-11 items-center justify-center gap-2 rounded-full border border-fortu-dark px-6 py-3 font-medium text-fortu-dark transition-colors hover:bg-fortu-dark hover:text-fortu-off-white focus:outline-none focus-visible:ring-2 focus-visible:ring-fortu-dark focus-visible:ring-offset-2"
            >
              Buka di Google Maps
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>

          <!-- Same rule as OfficeMap: the Google map loads only after cookie consent or a click -->
          <div v-if="embedUrl" class="lg:col-span-3">
            <div class="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-fortu-light/60 bg-fortu-off-white md:aspect-[16/10]">
              <iframe
                v-if="mapLoaded"
                :src="embedUrl"
                :title="`Peta ${office.name || officeTitle(office)}`"
                class="absolute inset-0 h-full w-full border-0"
                loading="lazy"
                allowfullscreen
                referrerpolicy="strict-origin-when-cross-origin"
              ></iframe>
              <div v-else class="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
                <p class="max-w-sm text-fortu-medium">
                  Peta dari Google Maps dimuat setelah Anda menyetujui cookies atau menekan tombol di bawah.
                </p>
                <button
                  type="button"
                  class="min-h-11 rounded-full bg-fortu-dark px-6 py-3 font-medium text-fortu-off-white transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-fortu-dark focus-visible:ring-offset-2"
                  @click="mapLoaded = true"
                >
                  Tampilkan peta
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- FAQ: the same accordion as components/FAQ.vue, fed from the page copy (also the FAQPage JSON-LD) -->
    <section class="px-4 py-16 md:px-16 md:py-24" aria-labelledby="region-faq">
      <div class="mx-auto max-w-7xl">
        <h2 id="region-faq" class="text-3xl md:text-5xl font-medium tracking-tight text-fortu-dark">
          Pertanyaan yang sering diajukan
        </h2>
        <div class="mt-8 md:mt-12 border-t border-fortu-light/30">
          <div v-for="(item, i) in page.faqs" :key="item.q" class="border-b border-fortu-light/30">
            <h3>
              <button
                :id="`region-faq-q-${i}`"
                type="button"
                :aria-expanded="isOpen(i)"
                :aria-controls="`region-faq-a-${i}`"
                class="group flex min-h-11 w-full items-center justify-between gap-6 py-6 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-fortu-dark focus-visible:ring-offset-2"
                @click="toggle(i)"
              >
                <span class="text-lg font-medium text-fortu-dark transition-colors group-hover:text-fortu-medium">
                  {{ item.q }}
                </span>
                <span
                  class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border transition-all duration-300"
                  :class="isOpen(i) ? 'rotate-180 border-fortu-dark bg-fortu-dark' : 'border-fortu-light/50 bg-transparent'"
                  aria-hidden="true"
                >
                  <svg
                    class="h-5 w-5 transition-colors duration-300"
                    :class="isOpen(i) ? 'text-fortu-off-white' : 'text-fortu-dark'"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </span>
              </button>
            </h3>
            <div
              :id="`region-faq-a-${i}`"
              role="region"
              :aria-labelledby="`region-faq-q-${i}`"
              :aria-hidden="!isOpen(i)"
              class="overflow-hidden transition-all duration-300 ease-in-out"
              :class="isOpen(i) ? 'max-h-96 pb-6 opacity-100' : 'max-h-0 opacity-0'"
            >
              <p class="max-w-3xl leading-relaxed text-fortu-medium">{{ item.a }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Closing CTA -->
    <section class="bg-fortu-dark px-4 py-20 md:px-16 md:py-28" aria-labelledby="region-closing">
      <div class="mx-auto max-w-3xl text-center">
        <h2 id="region-closing" class="text-3xl md:text-5xl font-medium tracking-tight text-fortu-off-white text-balance">
          Ceritakan kebutuhan layar Anda
        </h2>
        <p class="mx-auto mt-4 max-w-2xl text-lg text-fortu-light">
          Sampaikan lokasi dan rencana pemakaiannya. Tim Fortu di Denpasar membantu memilih produk dan menyiapkan penawaran.
        </p>
        <a
          :href="cta.penutup"
          :data-track-source="location('penutup')"
          target="_blank"
          rel="noopener noreferrer"
          class="mt-8 md:mt-10 inline-flex w-full sm:w-auto min-h-11 items-center justify-center rounded-full bg-fortu-off-white px-8 py-4 text-lg font-medium text-fortu-dark transition-colors hover:bg-fortu-light focus:outline-none focus-visible:ring-2 focus-visible:ring-fortu-light focus-visible:ring-offset-2 focus-visible:ring-offset-fortu-dark"
        >
          {{ CTA_LABEL }}
        </a>
      </div>
    </section>

    <!-- The other region pages (siblings and the parent), same link rows as /hubungi -->
    <nav class="px-4 py-12 md:px-16 md:py-16" aria-labelledby="region-more">
      <div class="mx-auto max-w-7xl">
        <h2 id="region-more" class="text-sm font-medium uppercase tracking-wide text-fortu-medium">
          Fortu di Bali &amp; Nusa Tenggara
        </h2>
        <ul class="mt-4 grid gap-3 sm:grid-cols-3">
          <li v-for="other in otherPages" :key="other.key">
            <RouterLink
              :to="other.path"
              class="flex min-h-11 items-center justify-between rounded-2xl border border-fortu-light/70 bg-white p-4 text-fortu-dark transition-colors hover:border-fortu-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-fortu-dark focus-visible:ring-offset-2"
            >
              <span class="font-medium">{{ other.navLabel }}</span>
              <span aria-hidden="true">→</span>
            </RouterLink>
          </li>
        </ul>
      </div>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { usePageSeo } from '@/composables/usePageSeo'
import { useJsonLd } from '@/composables/useJsonLd'
import { useSanityQuery } from '@/composables/useSanityQuery'
import { PRODUCTS_QUERY, SITE_SETTINGS_QUERY, type Product, type SiteSettings } from '@/sanity/queries'
import { BALI_PAGES, POSITION_LINE, type RegionPageKey } from '@/content/regions/bali'
import { regionJsonLd } from '@/utils/regionJsonLd'
import { getOffices, officeTitle, safeEmbedUrl, safeUrl } from '@/utils/offices'
import { buildSalesWhatsAppUrl } from '@/config/contact'
import { buildImageUrl } from '@/utils/image'
import SkeletonImage from '@/reusables/SkeletonImage.vue'

// One component for /bali and its three product pages (Google Ads, MAR-314). The router reuses this instance when
// moving between them, so everything below is derived from `pageKey` rather than read once.
const props = defineProps<{ pageKey: RegionPageKey }>()

const CTA_LABEL = 'Chat tim Fortu Bali'

const page = computed(() => BALI_PAGES.find((p) => p.key === props.pageKey) ?? BALI_PAGES[0])

usePageSeo(
  () => page.value.key,
  () => ({ title: page.value.title, description: page.value.description }),
)

const { data: allProducts, loading: productsLoading } = useSanityQuery<Product[]>(PRODUCTS_QUERY, {
  initial: [],
  label: 'products',
})
const { data: settings } = useSanityQuery<SiteSettings | null>(SITE_SETTINGS_QUERY, { label: 'site settings' })

/** The page's products in its own order; slugs Sanity does not return are skipped. */
const products = computed(() => {
  const bySlug = new Map((allProducts.value || []).map((p) => [p.slug?.current, p]))
  return page.value.productSlugs.flatMap((slug) => {
    const p = bySlug.get(slug)
    if (!p) return []
    const img = p.images?.[0]
    // same source as the product catalogue: the first product photo, cropped to the card's 3:4 around its hotspot
    const image = img?.asset ? buildImageUrl(img, { width: 600, height: 800 }) ?? img.asset.url : undefined
    return [{ slug, name: p.name, image }]
  })
})

const office = computed(() => getOffices(settings.value).find((o) => o.city?.trim().toLowerCase() === 'bali'))
const mapsUrl = computed(() => safeUrl(office.value?.mapsUrl))
const embedUrl = computed(() => safeEmbedUrl(office.value?.mapsEmbed))

const consent = () => {
  try {
    return localStorage.getItem('fortu_cookie_consent') === 'accepted'
  } catch {
    return false
  }
}
const mapLoaded = ref(consent())

// One <script> per block, like the other pages (and scripts/check-seo.mjs expects one schema.org object per script)
const jsonLd = computed(() => regionJsonLd(page.value, office.value))
const block = (type: string) => () => jsonLd.value.find((b) => b['@type'] === type)
useJsonLd('region-breadcrumb', block('BreadcrumbList'))
useJsonLd('region-faq', block('FAQPage'))
useJsonLd('region-office', block('LocalBusiness'))

/** bali_induk_hero, bali_digital-signage_tengah, ... */
const location = (spot: 'hero' | 'tengah' | 'penutup') =>
  `bali_${page.value.key === 'bali' ? 'induk' : page.value.key.replace(/^bali-/, '')}_${spot}`

// Every CRM WhatsApp link is intercepted site-wide and opens the lead form (useLeadGate)
const cta = computed(() => {
  const href = (spot: 'hero' | 'tengah' | 'penutup') =>
    buildSalesWhatsAppUrl({ lines: ['Pandilo'] }, { location: location(spot), text: page.value.chatText })
  return { hero: href('hero'), tengah: href('tengah'), penutup: href('penutup') }
})

const otherPages = computed(() => BALI_PAGES.filter((p) => p.key !== page.value.key))

const openFaqs = ref<number[]>([])
const isOpen = (i: number) => openFaqs.value.includes(i)
const toggle = (i: number) => {
  openFaqs.value = isOpen(i) ? openFaqs.value.filter((n) => n !== i) : [...openFaqs.value, i]
}
// another region page has other questions
watch(() => props.pageKey, () => (openFaqs.value = []))
</script>
