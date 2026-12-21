import { defineConfig } from 'vite'
// The bench server: like the game's own, but it never reloads a page because somebody else saved a file.
//   node node_modules/vite/bin/vite.js --config dev/bench.config.ts --host 127.0.0.1 --port 4176 --strictPort
export default defineConfig({ root: process.cwd(), cacheDir: '.cache/vite-bench', worker: { format: 'iife' }, server: { hmr: false, fs: { strict: false }, watch: { usePolling: true, interval: 400, ignored: ['**/node_modules/**', '**/.cache/**', '**/proof/**', '**/public/**', '**/dist/**'] } } })
