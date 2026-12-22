// Paints the small things of the page (dev/small.ts) and lays them into src/ui/small/, one picture each.
//   a server on this copy has to run:  node node_modules/vite/bin/vite.js --port 4183 --strictPort
//   node tools/paint/small.mjs [port]
import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
const port = process.argv[2] ?? '4183', out = new URL('../../src/ui/small/', import.meta.url), b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage({ viewport: { width: 1100, height: 900 } }); p.on('pageerror', e => console.log('error', e.message)); p.on('console', m => { if (m.type() === 'error') console.log(m.text().slice(0, 600)) })
  await p.goto(`http://127.0.0.1:${port}/dev/small.html`); await p.waitForFunction(() => window.ready, null, { timeout: 240000 }); mkdirSync(out, { recursive: true })
  for (const n of await p.evaluate(() => window.names)) { const d = Buffer.from((await p.evaluate(k => window.made(k), n)).split(',')[1], 'base64'); writeFileSync(new URL(n + '.webp', out), d); console.log(n, Math.round(d.length / 1024), 'KB') }
  await p.screenshot({ path: '.cache/small.png', fullPage: true })
} finally { await b.close() }
