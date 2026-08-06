import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: './',
  plugins: [react(), VitePWA({
    registerType: 'autoUpdate',
    includeAssets: ['icon.svg'],
    manifest: {
      name: 'LMNL Studio',
      short_name: 'LMNL',
      description: '本地优先的 LMNL 作曲、播放与 MIDI 工作台',
      theme_color: '#0d1422',
      background_color: '#090e1a',
      display: 'standalone',
      start_url: './',
      scope: './',
      icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
    },
    workbox: {
      globPatterns: ['**/*.{js,css,html,svg,png,json}'],
      globIgnores: ['**/soundfonts/*.sf2', '**/soundfonts/*.sf3'],
      cleanupOutdatedCaches: true,
      navigateFallback: 'index.html',
    },
  })],
  server: { host: '127.0.0.1' },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/@codemirror') || id.includes('node_modules/codemirror')) return 'editor'
          if (id.includes('node_modules/@tonejs') || id.includes('node_modules/midi-file')) return 'midi'
          if (id.includes('node_modules/react')) return 'react'
          if (id.includes('node_modules/lucide-react')) return 'icons'
        },
      },
    },
  },
})
