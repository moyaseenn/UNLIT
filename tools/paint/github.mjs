// Paints the boards of the front page on GitHub (dev/github.ts) and lays them into docs/github/, one picture each.
//   a server on this copy has to run:  node node_modules/vite/bin/vite.js --port 4197 --strictPort
//   node tools/paint/github.mjs [port] [only these, with commas]
import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const port = process.argv[2] ?? '4197', out = new URL('../../docs/github/', import.meta.url), b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage({ viewport: { width: 1400, height: 900 } }); p.on('pageerror', e => console.log('error', e.message)); p.on('console', m => { if (m.type() === 'error') console.log(m.text().slice(0, 600)) })
  await p.goto(`http://127.0.0.1:${port}/dev/github.html${process.argv[3] ? '?only=' + process.argv[3] : ''}`); await p.waitForFunction(() => window.ready, null, { timeout: 240000 }); mkdirSync(out, { recursive: true })
  for (const n of await p.evaluate(() => window.names)) { const d = Buffer.from((await p.evaluate(k => window.made(k), n)).split(',')[1], 'base64'), f = new URL(n + '.png', out).pathname; writeFileSync(f, d); execFileSync('magick', [f, '-quality', '92', '-define', 'webp:method=4', f.replace('.png', '.webp')]); execFileSync('rm', [f]); console.log(n) }
  await p.screenshot({ path: process.env.SHOT ?? '.cache/github.png', fullPage: true })
} finally { await b.close() }
