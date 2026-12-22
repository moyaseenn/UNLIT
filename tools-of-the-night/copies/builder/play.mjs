// node .cache/play.mjs <url> <out prefix> <w> <h> '<steps>'  steps: "wait 500; shot a; type print(stop); key Enter; key Control+Enter"
import { chromium } from 'playwright'
import { run } from './steps.mjs'
const [url, out, w = '1440', h = '810', steps = 'shot a'] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.env.DPR ?? 1) })
p.on('console', m => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text().slice(0, 600)) })
p.on('pageerror', e => console.log('pageerror', e.message, (e.stack ?? '').split('\n').slice(1, 5).join(' | ')))
await p.goto(url, { timeout: 150000, waitUntil: 'domcontentloaded' })
await p.waitForFunction(() => window.ready, null, { timeout: 150000 }).catch(e => console.log('not ready', e.message))
await run(p, out, steps)
await b.close()
