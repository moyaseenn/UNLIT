import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: 640, height: 360 } })
p.on('pageerror', e => console.log('pageerror', e.message))
await p.goto('http://127.0.0.1:4176/?film&at=pier-1')
await p.waitForFunction(() => window.tick, null, { timeout: 60000 })
console.log(await p.evaluate(() => JSON.stringify(game.world.island.lots.slice(0, 20).map((l, i) => [i, l.id, l.kind, +game.world.lot(i).s.toFixed(1), l.flip]))))
await b.close()
