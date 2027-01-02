<template>
  <!-- Loading State - article shape, full height -->
  <SectionSkeleton v-if="loading" min-height="min-h-screen" align="left" :cards="0">
    <div class="skeleton h-[40vh] w-full rounded-2xl mb-10"></div>
    <div class="max-w-3xl space-y-4 w-full">
      <div class="skeleton h-10 md:h-14 w-3/4 rounded-lg"></div>
      <div class="skeleton h-4 w-1/3 rounded mb-6"></div>
      <div v-for="n in 6" :key="n" class="skeleton h-4 rounded" :class="n % 3 === 0 ? 'w-2/3' : 'w-full'"></div>
    </div>
  </SectionSkeleton>

  <!-- Error State -->
  <div v-else-if="error || !post" class="min-h-screen flex items-center justify-center bg-fortu-off-white">
    <div class="text-center px-4">
      <h1 class="text-2xl font-medium text-fortu-dark mb-4">Artikel tidak ditemukan</h1>
      <p class="text-fortu-medium mb-8">{{ error || 'Artikel yang Anda cari tidak tersedia.' }}</p>
      <Button to="/blog" variant="primary">
        Kembali ke Blog
      </Button>
    </div>
  </div>

  <!-- Blog Detail -->
  <article v-else class="bg-fortu-off-white">
    <!-- Hero -->
    <section class="relative bg-fortu-dark">
      <div
        v-if="coverImageUrl"
        class="absolute inset-0 overflow-hidden"
      >
        <img
          sizes="100vw"
          :srcset="coverSrcset"
          :src="coverImageUrl"
          :alt="post.coverImage?.alt || post.title"
          width="1920"
          height="1080"
          fetchpriority="high"
          decoding="async"
          class="w-full h-full object-cover"
        :style="focalStyle(post?.coverImage)"
      />
        <div class="absolute inset-0 bg-fortu-dark/70"></div>
      </div>

      <div class="relative z-10 max-w-4xl mx-auto px-4 md:px-16 py-32 md:py-40 text-center">
        <div class="flex items-center justify-center gap-3 mb-6">
          <span v-if="post.isMediaCoverage || post.category" class="text-xs md:text-sm font-medium text-fortu-light uppercase tracking-wider">
            {{ post.isMediaCoverage ? 'Liputan Media' : categoryLabel(post.category!) }}
          </span>
          <span v-if="post.isMediaCoverage || post.category" class="w-1 h-1 rounded-full bg-fortu-light"></span>
          <span class="text-xs md:text-sm text-fortu-light">
            {{ formatDate(post.isMediaCoverage && post.sourcePublishedAt ? post.sourcePublishedAt : post.publishedAt) }}
          </span>
        </div>
        <h1 class="text-4xl md:text-5xl lg:text-6xl font-medium text-fortu-off-white mb-6 tracking-tight hero-title">
          {{ post.title }}
        </h1>
        <p v-if="post.excerpt" class="text-lg md:text-xl text-fortu-light max-w-2xl mx-auto hero-subtitle">
          {{ post.excerpt }}
        </p>
        <p v-if="sourceLink && post.sourceName" class="mt-6 text-sm text-fortu-light hero-subtitle">
          Sumber:
          <a
            :href="sourceLink"
            target="_blank"
            rel="noopener noreferrer"
            class="text-fortu-off-white font-medium underline underline-offset-4"
          >{{ post.sourceName }}</a>
          <template v-if="post.sourceAuthor"> · {{ post.sourceAuthor }}</template>
        </p>
        <p v-else-if="post.isMediaCoverage && post.sourceName" class="mt-6 text-sm text-fortu-light hero-subtitle">
          Sumber: <span class="text-fortu-off-white font-medium">{{ post.sourceName }}</span>
        </p>
        <div v-if="post.author" class="mt-8 text-sm text-fortu-light hero-subtitle">
          Oleh <span class="text-fortu-off-white font-medium">{{ post.author }}</span>
        </div>
      </div>
    </section>

    <!-- Body -->
    <div class="max-w-3xl mx-auto px-4 md:px-8 py-16 md:py-24">
      <PortableText v-if="body.length" :blocks="body" />

      <!-- Tags -->
      <div v-if="post.tags && post.tags.length" class="mt-12 pt-8 border-t border-fortu-light flex flex-wrap gap-2">
        <span
          v-for="tag in post.tags"
          :key="tag"
          class="px-3 py-1 rounded-full text-sm text-fortu-medium bg-white border border-fortu-light"
        >
          #{{ tag }}
        </span>
      </div>

      <!-- Source (media coverage): link to the original article -->
      <aside
        v-if="sourceLink"
        class="mt-12 p-6 md:p-8 rounded-2xl bg-white border border-fortu-light text-center"
      >
        <p class="text-sm text-fortu-medium mb-4">
          Ringkasan ini ditulis ulang oleh tim Fortu Digital<template v-if="post.createdAt"> pada {{ formatDate(post.createdAt) }}</template> berdasarkan liputan
          <span class="font-medium text-fortu-dark">{{ post.sourceName || 'media' }}</span>.
        </p>
        <a
          :href="sourceLink"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-fortu-dark text-fortu-off-white font-medium hover:opacity-90 transition-opacity"
        >
          Baca artikel lengkap di {{ post.sourceName || 'media asli' }}
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
          </svg>
        </a>
      </aside>

      <!-- Back link -->
      <div class="mt-12 text-center">
        <Button to="/blog" variant="primary">
          ← Kembali ke Blog
        </Button>
      </div>
    </div>

    <!-- Related Posts -->
    <section v-if="relatedPosts.length" class="bg-white py-16 md:py-24 px-4 md:px-16">
      <div class="max-w-7xl mx-auto">
        <h2 class="text-3xl md:text-4xl font-medium text-fortu-dark mb-10 md:mb-12 tracking-tight">
          Artikel Lainnya
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
          <RouterLink
            v-for="related in relatedPosts"
            :key="related._id"
            :to="`/blog/${related.slug.current}`"
            class="related-card group block"
          >
            <div class="overflow-hidden rounded-2xl bg-fortu-light/30 aspect-[4/3] mb-5">
              <img
                v-if="relatedImageUrl(related)"
                :src="relatedImageUrl(related) as string"
                :alt="related.coverImage?.alt || related.title"
                width="800"
                height="600"
                loading="lazy"
                decoding="async"
                class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        :style="focalStyle(related.coverImage)"
      />
            </div>
            <div class="flex items-center gap-3 mb-3">
              <span v-if="related.category" class="text-xs font-medium text-fortu-medium uppercase tracking-wider">
                {{ categoryLabel(related.category) }}
              </span>
              <span v-if="related.category" class="w-1 h-1 rounded-full bg-fortu-medium"></span>
              <span class="text-xs text-fortu-medium">
                {{ formatDate(related.publishedAt) }}
              </span>
            </div>
            <h3 class="text-xl md:text-2xl font-medium text-fortu-dark mb-2 tracking-tight group-hover:text-fortu-medium transition-colors">
              {{ related.title }}
            </h3>
            <p v-if="related.excerpt" class="text-fortu-medium text-sm md:text-base leading-relaxed line-clamp-3">
              {{ related.excerpt }}
            </p>
          </RouterLink>
        </div>
      </div>
    </section>

    <CTA variant="dark" />
  </article>
</template>

<script setup lang="ts">
import { focalStyle, ogImageUrl, responsiveImage } from '@/utils/image'
import { categoryLabel, formatDate, postCoverUrl } from '@/utils/blog'
import { useSeo } from '@/composables/useSeo'
import { postMeta } from '@/utils/seo'
import { useJsonLd } from '@/composables/useJsonLd'
import { breadcrumbs, blogPostingSchema } from '@/utils/structuredData'
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { fetchSanity, peekSanity } from '@/sanity/fetch'
import { useSanityQuery } from '@/composables/useSanityQuery'
import { linkMentions, liveProductLinks, pickPosts } from '@/utils/related'
import {
  BLOG_POST_BY_SLUG_QUERY,
  BLOG_POSTS_QUERY,
  NAV_PRODUCTS_QUERY,
  type BlogPost,
  type BlogPostListItem,
  type NavProduct,
} from '@/sanity/queries'
import Button from '@/reusables/Button.vue'
import CTA from '@/components/CTA.vue'
import PortableText from '@/components/PortableText.vue'
import SectionSkeleton from '@/reusables/SectionSkeleton.vue'

const route = useRoute()
const slugOf = () => String(route.params.slug)
// First render: the article is already there on a page rendered by the build (or one opened before)
const known = peekSanity<BlogPost | null>(BLOG_POST_BY_SLUG_QUERY, { slug: slugOf() })
const post = ref<BlogPost | null>(known ?? null)
const allPosts = ref<BlogPostListItem[]>((known && peekSanity<BlogPostListItem[]>(BLOG_POSTS_QUERY)) || [])
const relatedPosts = computed(() => (post.value ? pickPosts(allPosts.value, post.value) : []))
// Products named in the text lead to their own page
const { data: navProducts } = useSanityQuery<NavProduct[]>(NAV_PRODUCTS_QUERY, { label: 'product links' })
const body = computed(() => (post.value?.body ? linkMentions(post.value.body, liveProductLinks(navProducts.value)) : []))
const loading = ref(!known)
const error = ref<string | null>(null)

const coverImageUrl = computed(() => (post.value ? postCoverUrl(post.value, 1920) : null))
const coverSrcset = computed(() => responsiveImage(post.value?.coverImage, [960, 1280, 1920])?.srcset)

const sourceLink = computed(() => {
  const u = post.value?.sourceUrl
  return post.value?.isMediaCoverage && u && /^https?:\/\//i.test(u) ? u : null
})

// Same image as in the HTML written by the build (scripts/sitemap-plugin.ts)
const shareImageUrl = computed(() => {
  const img = post.value?.shareImage?.asset ? post.value.shareImage : post.value?.coverImage
  return img?.asset ? ogImageUrl(img) : null
})

const relatedImageUrl = (related: BlogPostListItem) => postCoverUrl(related, 800)

const fetchPost = async (slug: string) => {
  error.value = null
  if (post.value?.slug.current !== slug) {
    loading.value = true
    post.value = null
  }
  try {
    const data = (await fetchSanity(BLOG_POST_BY_SLUG_QUERY, { slug })) as BlogPost | null
    if (!data) {
      post.value = null
      error.value = 'Artikel yang Anda cari tidak tersedia.'
      return
    }
    post.value = data
    allPosts.value = await fetchSanity<BlogPostListItem[]>(BLOG_POSTS_QUERY)
  } catch (e) {
    console.error('Failed to fetch blog post:', e)
    error.value = 'Gagal memuat artikel.'
  } finally {
    loading.value = false
  }
}

onMounted(() => fetchPost(slugOf()))

watch(
  () => route.params.slug,
  (slug) => {
    const s = Array.isArray(slug) ? slug[0] : slug
    if (s) fetchPost(s)
  },
)


useSeo(() => {
  const p = post.value
  return {
    ...(p ? postMeta(p) : { title: 'Blog | Fortu Digital' }),
    image: shareImageUrl.value ?? undefined,
    type: 'article',
    noindex: p?.noIndex === true || (!!error.value && !p),
  }
})

useJsonLd('blogposting', () => blogPostingSchema(post.value, coverImageUrl.value ?? undefined))
useJsonLd('breadcrumb', () =>
  post.value
    ? breadcrumbs([
        { name: 'Beranda', path: '/' },
        { name: 'Blog', path: '/blog' },
        { name: post.value.title, path: `/blog/${post.value.slug.current}` },
      ])
    : null,
)
</script>

<style scoped>
.hero-title {
  animation: fadeInUp 0.8s ease-out forwards;
  opacity: 0;
}

.hero-subtitle {
  animation: fadeInUp 0.8s ease-out 0.2s forwards;
  opacity: 0;
}

.related-card {
  animation: fadeInUp 0.8s ease-out forwards;
  opacity: 0;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
