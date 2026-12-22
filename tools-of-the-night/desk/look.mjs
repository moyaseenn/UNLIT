// node look.mjs <query> <out-prefix> <seconds,…> [js to run first] : stills of the real game at moments
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const [q, out, times, js, port = '4176', w = '1280', h = '720'] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 })
p.on('pageerror', e => console.log('pageerror', e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log(m.type(), m.text().slice(0, 600)) })
await p.goto(`http://127.0.0.1:${port}/?film&${q}`)
await p.waitForFunction(() => window.tick, null, { timeout: 60000 })
if (js) await p.evaluate(js)
let t = 0
for (const [i, s] of times.split(',').map(Number).entries()) { while (t < s) { await p.evaluate(() => { for (let k = 0; k < 6; k++) window.tick(1 / 60) }); t += 0.1 } await p.screenshot({ path: `${out}-${i}.png` }) }
await b.close()
