import { createRouter, createWebHistory } from 'vue-router'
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
  history: createWebHistory(),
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
    // Bali & Nusa Tenggara landing pages (Google Ads, MAR-314). Fixed paths on purpose: any other /bali/... is NotFound.
    { path: '/bali', name: 'Bali', component: RegionLanding, props: { pageKey: 'bali' } },
    { path: '/bali/smartboard', name: 'BaliSmartboard', component: RegionLanding, props: { pageKey: 'bali-smartboard' } },
    {
      path: '/bali/digital-signage',
      name: 'BaliDigitalSignage',
      component: RegionLanding,
      props: { pageKey: 'bali-digital-signage' },
    },
    { path: '/bali/videotron', name: 'BaliVideotron', component: RegionLanding, props: { pageKey: 'bali-videotron' } },
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: NotFound,
    },
  ],
  scrollBehavior(to) {
    // /#portfolio etc.: wait for the (lazy) section, then glide to it
    if (to.hash) {
      return whenElement(to.hash).then((el) =>
        el ? { el: to.hash, top: 0, behavior: 'smooth' as const } : { top: 0 },
      )
    }
    return { top: 0 }
  },
})

router.beforeEach((to) => {
  prefetchHero(to.path)
})

export default router


