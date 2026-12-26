import { ref, toValue, watch, type MaybeRefOrGetter, type Ref } from 'vue'
import { fetchSanity, peekSanity } from '@/sanity/fetch'
import { ogImageUrl } from '@/utils/image'
import { PAGE_SEO_QUERY, type PageSeo } from '@/sanity/queries'
import { useSeo, type SeoOptions } from '@/composables/useSeo'

const cache = new Map<string, Promise<PageSeo | null>>()

const load = (page: string) => {
  if (!cache.has(page)) {
    cache.set(
      page,
      fetchSanity<PageSeo | null>(PAGE_SEO_QUERY, { page }).catch((e) => {
        console.warn('Failed to fetch page SEO:', e)
        return null
      }),
    )
  }
  return cache.get(page)!
}

const shareUrl = (img?: PageSeo['shareImage']) => (img?.asset ? ogImageUrl(img) ?? undefined : undefined)

/**
 * useSeo with Sanity overrides: the "SEO: Halaman" document for this page key
 * (title, description, share image, noindex) wins over the defaults written in code.
 * Both arguments may be getters, for a page component that is reused across routes (the Bali pages).
 */
export function usePageSeo(page: MaybeRefOrGetter<string>, defaults: MaybeRefOrGetter<SeoOptions>) {
  const override: Ref<PageSeo | null> = ref(null)
  watch(
    () => toValue(page),
    (key) => {
      override.value = peekSanity<PageSeo | null>(PAGE_SEO_QUERY, { page: key }) ?? null
      if (import.meta.env.SSR) return
      // ignore a late answer for a page key the component has already left
      load(key).then((doc) => {
        if (toValue(page) === key) override.value = doc
      })
    },
    { immediate: true },
  )

  useSeo(() => {
    const d = toValue(defaults)
    return {
      ...d,
      title: override.value?.seoTitle?.trim() || d.title,
      description: override.value?.seoDescription?.trim() || d.description,
      image: shareUrl(override.value?.shareImage) || d.image,
      noindex: override.value?.noIndex ?? d.noindex,
    }
  })
}
