<template>
  <div class="product-catalog">
    <!-- Loading State - mirrors the carousel layout so nothing shifts -->
    <div v-if="loading" class="overflow-hidden" aria-busy="true">
      <div class="px-4 md:px-16">
        <div class="skeleton h-9 md:h-10 w-52 rounded-lg mb-12"></div>
      </div>
      <div class="flex gap-4 md:gap-6 px-4 md:px-16 pb-4">
        <div
          v-for="n in 4"
          :key="n"
          class="flex-shrink-0 w-[220px] md:w-[300px] lg:w-[380px]"
        >
          <div class="skeleton aspect-[3/3.2] rounded-2xl"></div>
          <div class="skeleton h-8 w-3/4 rounded-lg mt-3"></div>
          <div class="skeleton h-9 w-40 rounded-full mt-4"></div>
        </div>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="text-center py-20 text-red-500">
      Produk tidak dapat dimuat. Coba lagi nanti.
    </div>

    <!-- Empty State -->
    <div v-else-if="products.length === 0" class="text-center py-20 text-fortu-medium">
      Produk belum tersedia.
    </div>

    <template v-else>
    <!-- Mobile: 2-column grid so every product is visible without swiping -->
    <section v-if="isMobile !== false" class="px-4 overflow-hidden md:hidden">
      <h2 class="text-3xl font-medium mb-8 tracking-tight text-fortu-dark">Produk Kami</h2>
      <ul class="grid grid-cols-2 gap-3">
        <li v-for="(image, index) in productImages" :key="image.slug">
          <RouterLink :to="`/products/${image.slug}`" class="block group">
            <div class="aspect-[3/4] rounded-2xl overflow-hidden bg-black">
              <SkeletonImage
                :src="image.url"
                :alt="image.alt || `Produk Fortu Digital - gambar ${index + 1}`"
                :width="320"
                :height="427"
                tone="dark"
                img-class="w-full h-full object-cover group-hover:opacity-80"
              />
            </div>
            <p class="mt-2 text-lg font-medium leading-snug text-fortu-dark">
              {{ image.caption }}
            </p>
          </RouterLink>
        </li>
      </ul>
    </section>

    <!-- Desktop / tablet: products carousel -->
    <ImageCarousel
      v-if="!isMobile"
      class="hidden md:block"
      :images="productImages"
      :clickable="true"
      heading="Produk Kami"
      :show-button="true"
      mode="light"
      @image-click="handleProductClick"
    />
    </template>
  </div>
</template>

<script setup lang="ts">
import { buildImageUrl } from '@/utils/image'
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useSanityQuery } from '@/composables/useSanityQuery'
import { PRODUCTS_QUERY, type Product } from '@/sanity/queries'
import ImageCarousel from '@/components/ImageCarousel.vue'
import SkeletonImage from '@/reusables/SkeletonImage.vue'

const router = useRouter()
const route = useRoute()
const { data: products, loading, error } = useSanityQuery<Product[]>(PRODUCTS_QUERY, { initial: [], label: 'products' })

// Phones get the grid; the carousel stays for tablet and desktop. The built HTML has both (CSS shows the right one);
// once the screen size is known only that one stays.
const isMobile = ref<boolean | null>(null)
let mobileQuery: MediaQueryList | null = null
const syncMobile = () => {
  isMobile.value = mobileQuery!.matches
}
onMounted(() => {
  mobileQuery = window.matchMedia('(max-width: 767px)')
  syncMobile()
  mobileQuery.addEventListener('change', syncMobile)
})
onBeforeUnmount(() => mobileQuery?.removeEventListener('change', syncMobile))

const emit = defineEmits<{
  (e: 'product-click', slug: string): void
  (e: 'close-navbar'): void
}>()

const getProductImage = (product: Product): string | undefined => {
  const firstImage = product.images?.[0]
  return (firstImage?.asset && buildImageUrl(firstImage, { width: 760 })) || undefined
}

const productImages = computed(() => {
  return products.value.map(product => ({
    url: getProductImage(product) || '/placeholder.jpg',
    alt: product.name,
    caption: product.name,
    slug: product.slug.current
  }))
})

const handleProductClick = (index: number) => {
  const product = products.value[index]
  if (product?.slug?.current) {
    const productSlug = product.slug.current
    const currentPath = route.path
    
    // Check if we're already on this product's page
    if (currentPath === `/products/${productSlug}`) {
      // Emit event to close navbar
      emit('close-navbar')
    } else {
      // Navigate to the product page
      router.push(`/products/${productSlug}`)
      emit('product-click', productSlug)
    }
  }
}
</script>
