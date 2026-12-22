// node .cache/e/survey.mjs <out folder> "<query>" [w h dpr] [step in metres]      the whole street from one end to the other, one browser page, one picture every few metres
await new Promise(r => setTimeout(r, 1300))
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
const [out, query, w = 1600, h = 900, dpr = 1, step = 25] = process.argv.slice(2); mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr })
p.on('console', m => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text().slice(0, 1500)) }); p.on('pageerror', e => console.log('pageerror', e.message, (e.stack ?? '').split('\n').slice(1, 6).join(' | ')))
await p.goto(`http://127.0.0.1:4187/dev/world.html?hold&near=60&${query}`); await p.waitForFunction(() => window.ready, null, { timeout: 90000 })
const ends = await p.evaluate(() => { const L = island.strip.lots; return [L[0].s0, L[L.length - 1].s1, L.length] }); console.log(ends.join(' '))
let n = 0; const rows = []; for (let s = ends[0] + +step / 2; s < ends[1]; s += +step) {
  const q = await p.evaluate(async s => { world.put(s); world.settle(); for (let i = 0; i < 30; i++) world.update(1 / 60, keys); await new Promise(r => requestAnimationFrame(() => r())); return stats() }, s)
  await p.screenshot({ path: `${out}/${String(n).padStart(2, '0')}.png` }); rows.push([Math.round(s), q.calls, q.tris]); n++
}
console.log(n, 'pictures; metres, calls, triangles:', JSON.stringify(rows)); await b.close()
