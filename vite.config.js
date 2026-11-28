import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // React + Framer Motion make up most of the bundle (~170 KB gzipped in total),
    // which is reasonable for an animation-heavy site.
    chunkSizeWarningLimit: 650,
  },
})
