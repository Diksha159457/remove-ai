import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],

  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
    },
  },

  build: {
    sourcemap: false,

    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'react-vendor',
              test: /node_modules\/(react|react-dom|scheduler)\//,
              priority: 30,
            },
            {
              name: 'supabase-vendor',
              test: /node_modules\/@supabase\//,
              priority: 20,
            },
            {
              name: 'motion-vendor',
              test: /node_modules\/(framer-motion|motion-dom|motion-utils)\//,
              priority: 20,
            },
            {
              name: 'http-vendor',
              test: /node_modules\/axios\//,
              priority: 10,
            },
          ],
        },
      },
    },
  },
})
