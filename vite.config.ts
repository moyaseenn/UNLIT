import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// One HTML file at the end: scripts, styles, fonts and workers are inlined by
// the build, and tools/pack.mjs adds the runtimes from public/assets.
export default defineConfig({
  base: './',
  plugins: [viteSingleFile({ removeViteModuleLoader: true })],
  worker: { format: 'iife' },
  build: {
    target: 'es2022',
    assetsInlineLimit: 100_000_000,
    chunkSizeWarningLimit: 100_000,
    copyPublicDir: false,
    reportCompressedSize: false,
  },
  server: { fs: { strict: true } },
})
