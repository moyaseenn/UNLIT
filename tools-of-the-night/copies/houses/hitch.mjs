// She runs along the street, and for the longest pictures we hear which piece of work took how long.   node .cache/hitch.mjs <at> <metres> [url of a packed file or server]
import { chromium } from 'playwright'
const [at = '65-strings', far = '80', where = `http://127.0.0.1:${process.env.PORT ?? 4175}/`] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1366, height: 768 } }); p.setDefaultTimeout(400000); p.on('pageerror', e => console.log('page error:', String(e.stack ?? e).slice(0, 300)))
await p.goto(`${where}?at=${at}&go&full&film`); await p.waitForFunction(() => window.ready && window.tick, null, { timeout: 400000 })
await p.evaluate(() => {
  const g = window.game ?? window.unlit, w = g.world, sum = window.sum = {}; window.g = g; window.w = w; g.book.see('door')
  const wrap = (o, name, as = name) => { let q = o; while (q && !Object.prototype.hasOwnProperty.call(q, name)) q = Object.getPrototypeOf(q); if (!q) return console.log('no', as); const old = o[name]; o[name] = function (...a) { const t = performance.now(); try { return old.apply(this, a) } finally { sum[as] = (sum[as] ?? 0) + performance.now() - t } } }
  for (const n of ['raiseLot', 'person', 'settle', 'buildSome', 'update', 'gulls']) wrap(w, n)
  for (const n of ['wake', 'hang']) wrap(g, n)
  wrap(w.half, 'some'); for (const n of ['render', 'draw', 'freshShadows']) if (w.ink[n]) wrap(w.ink, n, 'ink.' + n)
  const r = w.ink.renderer ?? w.ink.gl; if (r?.render) wrap(r, 'render', 'gpu')
})
await p.keyboard.down('ArrowRight'); const from = await p.evaluate(() => w.body.x), all = []
for (let n = 0; n < 4000; n += 10) {
  const r = await p.evaluate(() => { const out = []; for (let i = 0; i < 10; i++) { for (const k in sum) delete sum[k]; const t = performance.now(), n = w.places.filter(q => q).length; window.tick(1 / 60); out.push({ ms: performance.now() - t, x: +w.body.x.toFixed(1), went: w.places.filter(q => q).length - n, by: Object.fromEntries(Object.entries(sum).filter(e => e[1] > 4).map(([k, v]) => [k, Math.round(v)])) }) } return out })
  all.push(...r); await p.waitForTimeout(2); if (r[9].x - from > +far) break
}
all.sort((a, b) => b.ms - a.ms); console.log(`${all.length} pictures, half of them under ${all[all.length >> 1].ms.toFixed(1)} ms, 1 of 100 over ${all[Math.floor(all.length / 100)].ms.toFixed(0)} ms`)
for (const q of all.slice(0, 14)) console.log(`${q.ms.toFixed(0).padStart(5)} ms at ${q.x} m${q.went ? ', a place went up' : ''}  ${JSON.stringify(q.by)}`)
await b.close()
