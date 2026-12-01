import { createApp } from 'vue'
import ui from '@nuxt/ui/vue-plugin'
import { VueQueryPlugin } from '@tanstack/vue-query'
import App from './App.vue'
import { router } from './app/router'
import '@fontsource-variable/caveat'
import './assets/css/main.css'

createApp(App).use(router).use(ui).use(VueQueryPlugin).mount('#app')
