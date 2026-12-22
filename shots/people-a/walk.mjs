// What a player sees on the way: the real camera, she stands on the path, one picture every few metres.
//   node walk.mjs <out folder> <from set or house> [<number of places>=1] [step=3.6]      env AT (where the game starts, everything before it is lit), URL
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { mkdirSync } from 'node:fs'
const [out, from, n = '1', step = '3.6'] = process.argv.slice(2), base = process.env.URL || 'http://127.0.0.1:4174/'; mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 }); page.on('pageerror', e => console.log('ERR', e.message.slice(0, 300)))
await page.goto(`${base}?film&go&at=${process.env.AT || '65-types'}`, { waitUntil: 'domcontentloaded', timeout: 90000 }); await page.waitForFunction(() => window.tick, null, { timeout: 90000 })
const lots = await page.evaluate(() => game.world.island.lots.map((l, i) => ({ id: l.id, kind: l.kind, i, s: game.world.lot(i).s, w: game.world.lot(i).w ?? l.w }))), at = lots.findIndex(l => l.id === from); if (at < 0) console.log(lots.map(l => l.id + ' ' + l.s.toFixed(1)).join(', '))
for (const l of lots.slice(at, at + +n)) { const next = lots[l.i + 1], half = next ? (next.s - l.s) / 2 : 6; for (let d = -Math.min(half, 6) + 0.4, k = 0; d < Math.min(half, 6.5); d += +step, k++) {
  await page.evaluate(s => { const w = game.world; w.hush = -1; w.go({ k: 'walk' }, 0.001); w.put(s); w.body.face = 1; for (let k = 0; k < 40; k++) tick(1 / 30) }, l.s + d); await page.waitForTimeout(700); await page.evaluate(() => { for (let k = 0; k < 6; k++) tick(1 / 30) }); await page.screenshot({ path: `${out}/${l.id}-${k}.png` }) } console.log(l.id, l.s.toFixed(1)) }
await b.close()
