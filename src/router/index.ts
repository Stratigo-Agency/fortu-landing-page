import { createMemoryHistory, createRouter, createWebHistory } from 'vue-router'
import { whenElement } from '@/utils/whenElement'
import { prefetchHero } from '@/utils/heroPrefetch'

// Lazy load routes for code splitting
const Home = () => import('@/pages/Home.vue')
const Products = () => import('@/pages/Products.vue')
const ProductDetail = () => import('@/pages/ProductDetail.vue')
const About = () => import('@/pages/About.vue')
const Contact = () => import('@/pages/Contact.vue')
const Hubungi = () => import('@/pages/Hubungi.vue')
const Privacy = () => import('@/pages/Privacy.vue')
const Blog = () => import('@/pages/Blog.vue')
const BlogDetail = () => import('@/pages/BlogDetail.vue')
const CaseStudies = () => import('@/pages/CaseStudies.vue')
const CaseStudyDetail = () => import('@/pages/CaseStudyDetail.vue')
const RegionLanding = () => import('@/pages/RegionLanding.vue')
const NotFound = () => import('@/pages/NotFound.vue')

const router = createRouter({
  history: import.meta.env.SSR ? createMemoryHistory() : createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'Home',
      component: Home,
    },
    {
      path: '/products',
      name: 'Products',
      component: Products,
    },
    {
      path: '/products/:slug',
      name: 'ProductDetail',
      component: ProductDetail,
    },
    {
      path: '/about',
      name: 'About',
      component: About,
    },
    {
      path: '/contact',
      name: 'Contact',
      component: Contact,
    },
    {
      // Linktree replacement for the Instagram / TikTok bio and the "Hubungi Sales" button
      path: '/hubungi',
      name: 'Hubungi',
      component: Hubungi,
    },
    {
      path: '/privacy',
      name: 'Privacy',
      component: Privacy,
    },
    {
      path: '/blog',
      name: 'Blog',
      component: Blog,
    },
    {
      path: '/blog/:slug',
      name: 'BlogDetail',
      component: BlogDetail,
    },
    {
      path: '/studi-kasus',
      name: 'CaseStudies',
      component: CaseStudies,
    },
    {
      path: '/studi-kasus/:slug',
      name: 'CaseStudyDetail',
      component: CaseStudyDetail,
    },
    // Bali & Nusa Tenggara: one regional landing page (Google Ads). Products keep their own /products/:slug pages.
    { path: '/bali', name: 'Bali', component: RegionLanding },
    // The per-product Bali pages were merged into /bali; these keep old links working (client-side redirect)
    { path: '/bali/smartboard', redirect: '/bali' },
    { path: '/bali/digital-signage', redirect: '/bali' },
    { path: '/bali/videotron', redirect: '/bali' },
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: NotFound,
    },
  ],
  scrollBehavior(to, from) {
    // /#portfolio etc.: wait for the (lazy) section, then glide to it
    if (to.hash) {
      return whenElement(to.hash).then((el) =>
        el ? { el: to.hash, top: 0, behavior: 'smooth' as const } : { top: 0 },
      )
    }
    // First page: its HTML is on screen before the app starts, so leave a visitor who already scrolled where they are
    return from.matched.length ? { top: 0 } : false
  },
})

router.beforeEach((to) => {
  if (!import.meta.env.SSR) prefetchHero(to.path)
})

// Meta Pixel counts the first load itself (index.html); count later in-app page changes too. Without consent the
// pixel is revoked and sends nothing. The first navigation has no `from` route.
router.afterEach((to, from) => {
  if (!import.meta.env.SSR && from.matched.length && to.path !== from.path) (window as { fbq?: (...a: unknown[]) => void }).fbq?.('track', 'PageView')
})

export default router


