<template>
  <footer data-track-source="footer" class="bg-fortu-dark text-fortu-off-white">
    <!-- Main Footer Content -->
    <div class="mx-auto px-4 md:px-16 py-16">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
        <!-- Brand Column -->
        <div class="lg:col-span-1">
          <RouterLink to="/" class="inline-block mb-6" @click="scrollToTop">
            <img 
              :src="logoUrl || '/logo.png'" 
              :alt="settings?.companyName || 'FORTU DIGITAL'" 
              width="164"
              height="48"
              loading="lazy"
              class="h-12 w-auto" 
            />
          </RouterLink>
          <p class="text-fortu-light text-sm leading-relaxed mb-6">
            {{ settings?.tagline || 'Solusi digital signage dan layar interaktif untuk bisnis dan institusi di seluruh Indonesia.' }}
          </p>
          <!-- Social Links -->
          <div class="flex gap-4">
            <!-- Twitter/X -->
            <a 
              v-if="settings?.socialMedia?.twitter"
              :href="settings.socialMedia.twitter" 
              target="_blank"
              rel="noopener noreferrer"
              class="w-10 h-10 rounded-full bg-fortu-medium/20 flex items-center justify-center hover:bg-fortu-off-white hover:text-fortu-dark transition-all duration-300" 
              aria-label="Twitter"
            >
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
            </a>
            <!-- Instagram -->
            <a 
              v-if="settings?.socialMedia?.instagram"
              :href="settings.socialMedia.instagram" 
              target="_blank"
              rel="noopener noreferrer"
              class="w-10 h-10 rounded-full bg-fortu-medium/20 flex items-center justify-center hover:bg-fortu-off-white hover:text-fortu-dark transition-all duration-300" 
              aria-label="Instagram"
            >
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
            </a>
            <!-- LinkedIn -->
            <a 
              v-if="settings?.socialMedia?.linkedin"
              :href="settings.socialMedia.linkedin" 
              target="_blank"
              rel="noopener noreferrer"
              class="w-10 h-10 rounded-full bg-fortu-medium/20 flex items-center justify-center hover:bg-fortu-off-white hover:text-fortu-dark transition-all duration-300" 
              aria-label="LinkedIn"
            >
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
              </svg>
            </a>
            <!-- Facebook -->
            <a 
              v-if="settings?.socialMedia?.facebook"
              :href="settings.socialMedia.facebook" 
              target="_blank"
              rel="noopener noreferrer"
              class="w-10 h-10 rounded-full bg-fortu-medium/20 flex items-center justify-center hover:bg-fortu-off-white hover:text-fortu-dark transition-all duration-300" 
              aria-label="Facebook"
            >
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </a>
            <!-- YouTube -->
            <a 
              v-if="settings?.socialMedia?.youtube"
              :href="settings.socialMedia.youtube" 
              target="_blank"
              rel="noopener noreferrer"
              class="w-10 h-10 rounded-full bg-fortu-medium/20 flex items-center justify-center hover:bg-fortu-off-white hover:text-fortu-dark transition-all duration-300" 
              aria-label="YouTube"
            >
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
              </svg>
            </a>
            <!-- TikTok -->
            <a 
              v-if="settings?.socialMedia?.tiktok"
              :href="settings.socialMedia.tiktok" 
              target="_blank"
              rel="noopener noreferrer"
              class="w-10 h-10 rounded-full bg-fortu-medium/20 flex items-center justify-center hover:bg-fortu-off-white hover:text-fortu-dark transition-all duration-300" 
              aria-label="TikTok"
            >
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>
              </svg>
            </a>
          </div>
        </div>

        <!-- Quick Links -->
        <div>
          <p class="text-fortu-off-white font-medium mb-6">Tautan Cepat</p>
          <ul class="space-y-3">
            <li>
              <RouterLink to="/" class="text-fortu-light hover:text-fortu-off-white transition-colors text-sm" @click="scrollToTop">
                Beranda
              </RouterLink>
            </li>
            <li>
              <RouterLink to="/products" class="text-fortu-light hover:text-fortu-off-white transition-colors text-sm" @click="scrollToTop">
                Produk
              </RouterLink>
            </li>
            <li>
              <RouterLink to="/studi-kasus" class="text-fortu-light hover:text-fortu-off-white transition-colors text-sm" @click="scrollToTop">
                Studi Kasus
              </RouterLink>
            </li>
            <li>
              <RouterLink to="/about" class="text-fortu-light hover:text-fortu-off-white transition-colors text-sm" @click="scrollToTop">
                Tentang Kami
              </RouterLink>
            </li>
            <li>
              <RouterLink to="/blog" class="text-fortu-light hover:text-fortu-off-white transition-colors text-sm" @click="scrollToTop">
                Blog
              </RouterLink>
            </li>
            <li>
              <RouterLink to="/contact" class="text-fortu-light hover:text-fortu-off-white transition-colors text-sm" @click="scrollToTop">
                Kontak
              </RouterLink>
            </li>
            <li>
              <RouterLink to="/hubungi" class="text-fortu-light hover:text-fortu-off-white transition-colors text-sm" @click="scrollToTop">
                Chat Tim Sales
              </RouterLink>
            </li>
          </ul>
          <p class="text-fortu-off-white font-medium mt-8 mb-3 text-sm">Wilayah layanan</p>
          <RouterLink to="/bali" class="text-fortu-light hover:text-fortu-off-white transition-colors text-sm" @click="scrollToTop">
            Bali &amp; Nusa Tenggara
          </RouterLink>
        </div>

        <!-- Contact -->
        <div>
          <p class="text-fortu-off-white font-medium mb-6">Kontak</p>
          <ul class="space-y-4">
            <!-- Offices -->
            <li v-for="(office, i) in offices" :key="office._key || i" class="flex gap-3">
              <svg class="w-5 h-5 text-fortu-light flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
              </svg>
              <span class="text-fortu-light text-sm leading-relaxed">
                <span v-if="office.city" class="block text-fortu-off-white font-medium">{{ office.city }}</span>
                {{ office.address || officeLabel(office) }}
                <a
                  v-if="safeUrl(office.mapsUrl)"
                  :href="safeUrl(office.mapsUrl)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="block mt-1 underline hover:text-fortu-off-white transition-colors"
                >
                  Lihat di Google Maps
                </a>
              </span>
            </li>
            <!-- Phone -->
            <li v-if="settings?.phone" class="flex gap-3">
              <svg class="w-5 h-5 text-fortu-light flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
              </svg>
              <a :href="`tel:${settings.phone}`" class="text-fortu-light hover:text-fortu-off-white transition-colors text-sm">
                {{ settings.phone }}
              </a>
            </li>
            <!-- Hubungi Kami -->
            <li class="flex gap-3">
              <svg class="w-5 h-5 text-fortu-light flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 10h8M8 14h5m-9 6l2.6-3H18a3 3 0 003-3V7a3 3 0 00-3-3H6a3 3 0 00-3 3v13z" />
              </svg>
              <button
                type="button"
                class="text-fortu-light hover:text-fortu-off-white transition-colors text-sm text-left"
                aria-haspopup="dialog"
                @click="openChooser('footer')"
              >
                Hubungi Kami (Sales &amp; Partnership)
              </button>
            </li>
            <!-- Email -->
            <li v-if="settings?.email" class="flex gap-3">
              <svg class="w-5 h-5 text-fortu-light flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
              </svg>
              <a :href="`mailto:${settings.email}`" class="text-fortu-light hover:text-fortu-off-white transition-colors text-sm">
                {{ settings.email }}
              </a>
            </li>
          </ul>
        </div>
     
      </div>
    </div>

    <!-- Bottom Bar -->
    <div class="border-t border-fortu-medium/20">
      <div class="mx-auto px-4 md:px-16 py-6">
        <div class="flex flex-col md:flex-row items-center justify-between gap-4">
          <p class="text-fortu-light text-sm">
            © {{ currentYear }} {{ settings?.companyName || 'FORTU DIGITAL' }}. Hak cipta dilindungi.
          </p>
          <RouterLink to="/privacy" class="text-fortu-light hover:text-fortu-off-white transition-colors text-sm" @click="scrollToTop">
            Kebijakan Privasi
          </RouterLink>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { useSanityQuery } from '@/composables/useSanityQuery'
import { buildImageUrl } from '@/utils/image'
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { SITE_SETTINGS_QUERY, type SiteSettings } from '@/sanity/queries'
import { getOffices, safeUrl, officeLabel, isListable } from '@/utils/offices'
import { useContactChooser } from '@/composables/useContactChooser'

const { data: settings } = useSanityQuery<SiteSettings | null>(SITE_SETTINGS_QUERY, { label: 'site settings' })


const { openChooser } = useContactChooser()

const offices = computed(() => getOffices(settings.value).filter(isListable))

const currentYear = computed(() => new Date().getFullYear())

const logoUrl = computed(() => {
  if (!settings.value?.logo?.asset) return null
  try {
    return buildImageUrl(settings.value.logo, { height: 96 })
  } catch {
    return null
  }
})

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}

</script>
