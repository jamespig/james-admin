import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import ui from '@nuxt/ui/vite'

export default defineConfig({
  plugins: [
    vue(),
    ui({
      colorMode: false,
      icon: {
        clientBundle: {
          icons: [
            'lucide:file-text',
            'lucide:file-pen-line',
            'lucide:images',
            'lucide:settings',
            'lucide:layout-grid',
            'lucide:log-out',
          ],
        },
      },
      ui: { colors: { primary: 'violet', secondary: 'lime', neutral: 'zinc' } },
    }),
  ],
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8080',
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
  test: { environment: 'jsdom' },
})
