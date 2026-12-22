// node look.mjs <query> <out.png> <w> <h> <seconds> [film n gapframes]
import { chromium } from 'playwright'
const [q, out, w = '1200', h = '500', secs = '1.5', film] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 })
p.on('console', m => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text().slice(0, 1500)) })
p.on('pageerror', e => console.log('pageerror', e.message, (e.stack ?? '').split('\n').slice(1, 4).join(' | ')))
await p.goto('http://127.0.0.1:4182/.cache/bench/flame.html?' + q)
await p.waitForFunction(() => window.ready, null, { timeout: 30000 }).catch(e => console.log('not ready', e.message))
await p.evaluate(n => { for (let i = 0; i < n; i++) window.frame(1 / 60) }, Math.round(+secs * 60))
if (!film) await p.screenshot({ path: out })
else { const [n, gap] = film.split(',').map(Number); for (let i = 0; i < n; i++) { await p.evaluate(g => { for (let k = 0; k < g; k++) window.frame(1 / 60) }, gap); await p.screenshot({ path: `${out}-${String(i).padStart(3, '0')}.png` }) } }
await b.close()
