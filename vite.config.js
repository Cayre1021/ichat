import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['**/*'],
      manifest: {
        name: 'Ichat',
        short_name: 'Ichat',
        description: 'AI Chat App',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#2f6ea5',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,json,woff2}'],
        runtimeCaching: []
      }
    })
  ],
  base: './'
});
