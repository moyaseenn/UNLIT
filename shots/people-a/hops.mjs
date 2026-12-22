// Every hop an owner makes on the way up in the first ten houses: how high, from what onto what, how far they walk. And one picture of each floor.
//   node hops.mjs <out folder> [ids]        env URL
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
const TEN = '65-strings,65-names,65-variables,65-first,65-booleans,65-conditions,65-sequences,65-loops,65-functions,65-types'
const [out, ids = TEN] = process.argv.slice(2), base = process.env.URL || 'http://127.0.0.1:4174/'; mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 }); page.on('pageerror', e => console.log('ERR', e.message.slice(0, 300)))
await page.goto(`${base}?film&go&at=65-strings`, { waitUntil: 'domcontentloaded', timeout: 90000 }); await page.waitForFunction(() => window.tick && window.game, null, { timeout: 90000 }); const all = []
for (const id of ids.split(',')) {
  const rows = await page.evaluate(async id => {
    const g = game, w = g.world, i = w.island.lots.findIndex(l => l.id === id), l = w.lot(i), flip = w.island.lots[i].flip
    const { places } = await import('/src/content/town/all.ts'), { specOf } = await import('/src/stage/spec.ts'), { shapeOf } = await import('/src/world/shape.ts'), ahead = await import('/src/game/ahead.ts'), { spots } = await import('/src/world/shot.ts')
    w.raiseLot(i); w.hush = -1; w.put(l.s + 3 * flip, l.y); for (let k = 0; k < 30; k++) tick(1 / 30)
    for (let n = 0; n < 3; n++) { const s = await specOf(places.get(id), ['floor0', 'floor1', 'floor2'][n]), want = s.task.checks[0]?.want; w.answer(i, n).keep(shapeOf(typeof want === 'string' ? want : JSON.stringify(want ?? n + 1), true)) }
    w.light(i, 3); w.settle(); for (let k = 0; k < 40; k++) tick(1 / 30)
    const o = w.places[i].owner, rows = []
    for (let n = 0; n < 3; n++) {
      const a = spots(n, flip).owner, z = spots(n + 1, flip).owner, hops = ahead.way(w.ground.ledges(l.s, 9), { x: l.s + a[0], y: l.y + a[1] }, { x: l.s + z[0], y: l.y + z[1] }, w.rides(i)); let x = l.s + a[0]
      if (!hops) { rows.push({ id, n, none: true }); continue }
      const list = hops.map(h => { const walk = Math.abs(h.from.x - x); x = h.to.x; return { walk: +walk.toFixed(2), dy: +(h.to.y - h.from.y).toFixed(2), dx: +(h.to.x - h.from.x).toFixed(2), from: h.a.id, on: h.b.id, w: +(h.b.x1 - h.b.x0).toFixed(2), thick: h.b.thick, right: h.from.x > h.b.x0 && h.from.x < h.b.x1 ? 'under' : 'beside', stone: !!h.a.stone, up: +(h.from.y - l.y).toFixed(2), x: +(h.to.x - l.s).toFixed(2), rides: h.on ? 1 : 0 } })
      rows.push({ id, n, list, last: +Math.abs(l.s + z[0] - x).toFixed(2), old: o?.self?.person.frame.old, build: o?.who.build, extra: o?.who.extra, stroll: +o.stroll.toFixed(2), tall: +o.tall.toFixed(2), leg: +o.shape.leg.toFixed(3), arm: +o.shape.arm.toFixed(3), shoulder: +o.self.person.frame.shoulder[0].toFixed(3) })
    }
    return rows
  }, id)
  for (const r of rows) { all.push(r); console.log(r.id, r.n, r.none ? 'NO WAY' : `${r.build} ${r.extra ?? ''} old ${r.old} tall ${r.tall} leg ${r.leg} sh ${r.shoulder} arm ${r.arm} stroll ${r.stroll} last ${r.last}\n   ` + r.list.map(h => `walk ${h.walk} dy ${h.dy} dx ${h.dx} ${h.from}>${h.on} (${h.w} wide, thick ${h.thick ?? '-'}, ${h.right}${h.rides ? ', hoist' : ''})`).join('\n   ')) }
  for (let n = 0; n < 3; n++) { await page.evaluate(([id, n]) => { const w = game.world, i = w.island.lots.findIndex(l => l.id === id), l = w.lot(i); w.put(l.s + 2.2 * w.island.lots[i].flip, l.y + n * 3.6); for (let k = 0; k < 70; k++) tick(1 / 30) }, [id, n]); await page.waitForTimeout(500); await page.evaluate(() => { for (let k = 0; k < 4; k++) tick(1 / 30) }); await page.screenshot({ path: `${out}/${id}-${n}.png` }) }
}
writeFileSync(`${out}/hops.json`, JSON.stringify(all)); await b.close()
