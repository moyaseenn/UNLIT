// The swarm of today, photographed out of the moon, from the opening itself.
import { chromium } from 'playwright'
const out = process.argv[2]
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 })
p.on('pageerror', e => console.log('pageerror', e.message))
await p.goto('http://127.0.0.1:4170/?film')
await p.waitForFunction(() => window.tick, null, { timeout: 60000 })
const run = async n => { for (let i = 0; i < n; i++) await p.evaluate(() => { window.tick(1 / 60) }) }
await run(30)
// stand on the lift at the end of the pier, as the opening wants it
await p.evaluate(() => { const w = game.world, i = w.island.lots.findIndex(l => l.id === 'pier-5'); w.put(w.lot(i).s); for (let k = i - 6; k < i + 7; k++) w.raiseLot(k) })
await run(60)
const at = () => p.evaluate(() => { const w = game.world, i = w.island.lots.findIndex(l => l.id === 'pier-5'), l = w.places[i]?.lift; return { high: l?.high, on: w.body.on === l?.ledge, ages: w.swarms.map(s => s.age), x: w.body.x, s: w.lot(i).s } })
console.log(await at())
await b.close()
