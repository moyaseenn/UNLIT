import { build } from 'vite'
await build({ configFile: false, logLevel: 'error', root: '/Users/yaseenmo/Developer/unlit-try/live/smooth', build: { ssr: '.cache/smooth/bench/build.ts', outDir: '.cache/smooth/bench/out', emptyOutDir: true, minify: false } })
