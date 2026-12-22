// She walks, one picture every so many ticks, and we hear where she is and what holds her.   node .cache/walk.mjs <query> <out prefix> <key> <ticks between> <how many> [w h]
import { chromium } from 'playwright'
const [query, out, key = 'ArrowRight', gap = '60', n = '8', w = '1366', h = '768'] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: +w, height: +h } }); p.setDefaultTimeout(400000); p.on('pageerror', e => console.log('page error:', String(e.stack ?? e).slice(0, 300)))
await p.goto(`http://127.0.0.1:${process.env.PORT ?? 4175}/?${query}`); await p.waitForFunction(() => window.ready && window.tick, null, { timeout: 400000 })
if (process.env.FIRST) for (let k = 0; k < +process.env.FIRST; k += 10) { await p.evaluate(() => { for (let i = 0; i < 10; i++) window.tick(1 / 60) }); await p.waitForTimeout(3) }
if (key !== 'none') await p.keyboard.down(key)
for (let i = 0; i < +n; i++) {
  for (let k = 0; k < +gap; k += 5) { await p.evaluate(g => { for (let i = 0; i < g; i++) window.tick(1 / 60) }, Math.min(5, +gap - k)); await p.waitForTimeout(3) }
  const s = await p.evaluate(() => { const g = window.game, w = g.world, b = w.body; return { x: +b.x.toFixed(2), y: +(b.y - w.island.strip.ground(b.x)).toFixed(2), lot: w.island.lots[w.island.strip.lotAt(b.x).i].id, busy: g.busy, scene: !!g.scene, on: b.on ? (b.on.stone ? 'street' : b.on.id) : 'air', max: +w.ground.max.toFixed(1), built: w.places.filter(x => x).length } })
  const f = `${out}-${String(i).padStart(2, '0')}.png`; if (out !== 'none') await p.screenshot({ path: f }); console.log(i, JSON.stringify(s))
}
await b.close()
