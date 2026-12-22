import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const [url, ...ids] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: 320, height: 200 } }); page.setDefaultTimeout(300000); page.setDefaultNavigationTimeout(300000)
page.on('pageerror', e => console.log('page error', e.message.slice(0, 200)))
await page.goto(`${url}/dev/world.html?paint=half&island=saltwick&near=0&hold&q=1`); await page.waitForFunction(() => window.ready, null, { timeout: 240000 })
for (const id of ids) {
  const r = await page.evaluate(async id => { const w = window.world, i = w.island.lots.findIndex(q => q.id === id), l = w.lot(i); w.raiseLot(i); w.light(i, 5, false); return [...w.ground.ledges(l.s, 7)].filter(q => q.y - l.y > 1).map(q => [q.id, q.lit ? 'lit' : 'DARK', q.stone ? 'stone' : '', (q.x0 - l.s).toFixed(2), (q.x1 - l.s).toFixed(2), (q.y - l.y).toFixed(2), 'r', q.r, q.bounce ?? ''].join(' ')) }, id)
  console.log(id); for (const q of r) console.log('  ', q)
}
await b.close()
