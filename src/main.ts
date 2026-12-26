import { createApp, createSSRApp } from 'vue'
import App from './App.vue'
import router from './router'
import './assets/css/main.css'
import { rememberCampaign } from './utils/attribution'

rememberCampaign()

// The build renders every known page into its HTML file and notes its address there. Take that HTML over only at that
// address; anywhere else (an article newer than the build, a host that answers everything with index.html) start empty.
const builtFor = document.getElementById('page-data')?.dataset.path
if (builtFor === window.location.pathname) {
  const app = createSSRApp(App).use(router)
  router.isReady().then(() => app.mount('#app'))
} else {
  createApp(App).use(router).mount('#app')
}
