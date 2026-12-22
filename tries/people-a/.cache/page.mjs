// A picture of any page: node .cache/page.mjs <url> <out.png> <w> <h> [full]
import { chromium } from 'playwright'
const [url, out, w, h, full] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 })
p.on('console', m => { if (m.type() === 'error') console.log(m.text().slice(0, 400)) }); p.on('pageerror', e => console.log('pageerror', e.message))
await p.goto(url); await p.waitForTimeout(1500)
await p.screenshot({ path: out, fullPage: !!full })
await b.close()
