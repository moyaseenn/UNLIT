// The night they come, photographed from the opening's own camera: node .cache/swarm-shots.mjs <out prefix> [port] [times…]
import { chromium } from 'playwright'
const [out, port = '4170', ...times] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 })
p.on('pageerror', e => console.log('pageerror', e.message))
await p.goto(`http://127.0.0.1:${port}/?film&at=pier-5`)
await p.waitForFunction(() => window.tick, null, { timeout: 60000 })
const run = async sec => { for (let i = 0; i < Math.round(sec * 60); i++) await p.evaluate(() => { window.tick(1 / 60) }) }
await run(0.5)
await p.evaluate(async () => {
  const { at } = await import('/src/world/strip.ts'), w = game.world, V = w.camera.position.constructor
  w.island.lots.forEach((l, i) => w.light(i, 5, false))
  for (let i = 0; i < w.island.lots.length; i++) w.raiseLot(i)
  const end = w.island.lots.findIndex(l => l.id === 'pier-5'), s = w.lot(end).s
  const spot = (s, r, y) => { const q = at(s, r, y); return new V(q.x, q.y, q.z) }
  const k = w.island.strip.side, e = at(s + 16, k * 74, 27), t = at(s + 16, 0, 13)
  const wide = { eye: new V(e.x, e.y, e.z), look: new V(t.x, t.y, t.z), fov: 46 }
  w.go({ k: 'pose', pose: wide }, 0.1)
  Object.assign(window, { spot, wide, s, end })
})
await run(1.5)
await p.evaluate(() => {
  const w = game.world; w.moon.size = 1.55
  for (const [k, way] of [[0, 1], [1, -1]]) w.swarms[k].fly([w.moonFrom(wide, 330), w.moonFrom(wide, 170), spot(s + 26 * way, 30, 38), spot(s + 92 * way, 6, 22), spot(s + 58 * way, -3, 15), spot(s + 24 * way, -5, 13), spot(s + 2 * way, -9, 14), spot(s - 26 * way, -44, 22), spot(s - 50 * way, -96, 34)], 8.2)
  window.order = w.island.lots.map((_, i) => i).filter(i => i !== end).sort((a, b) => Math.abs(w.lot(b).s - s) - Math.abs(w.lot(a).s - s))
})
let t = 0
for (const want of times.map(Number)) {
  while (t < want) {
    await p.evaluate(t => { const w = game.world, n = order.length, k = Math.floor((t - 2.5) / 4.4 * n); window.done ??= 0; while (done <= k && done < n) { w.snuff(order[done], 0.55); done++ } window.tick(1 / 60) }, t)
    t += 1 / 60
  }
  await p.screenshot({ path: `${out}-${want}.png` })
}
await b.close()
