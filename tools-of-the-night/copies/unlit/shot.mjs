// node .cache/shot.mjs <url> <out prefix> <width> <height> <ms,ms,ms...>
import { chromium } from 'playwright'
const [url, out, w = '1440', h = '900', times = '0'] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 })
p.on('console', m => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text()) })
p.on('pageerror', e => console.log('pageerror', e.message))
await p.goto(url)
await p.waitForSelector('body[data-ready]', { timeout: 60000 }).catch(e => console.log('not ready', e.message))
let last = 0
for (const t of times.split(',').map(Number)) { await p.waitForTimeout(Math.max(0, t - last)); last = t; await p.screenshot({ path: `${out}-${t}.png` }) }
await b.close()
