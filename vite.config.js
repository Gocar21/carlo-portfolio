import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Adds <link rel="modulepreload"> for the lazily loaded part of the page
 * (src/PageRest.jsx), so it downloads in parallel with the main bundle
 * instead of after it.
 */
function preloadRestOfPage() {
  return {
    name: 'preload-rest-of-page',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        if (!ctx.bundle) return
        return Object.values(ctx.bundle)
          .filter((chunk) => chunk.type === 'chunk' && chunk.isDynamicEntry && chunk.facadeModuleId?.endsWith('PageRest.jsx'))
          .map((chunk) => ({ tag: 'link', attrs: { rel: 'modulepreload', crossorigin: '', href: `/${chunk.fileName}` }, injectTo: 'head' }))
      },
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), preloadRestOfPage()],
  build: {
    // React + Framer Motion make up most of the bundle (~170 KB gzipped in total),
    // which is reasonable for an animation-heavy site.
    chunkSizeWarningLimit: 650,
  },
})
