// node bench.mjs <query> <out.png> [w] [h]
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const [query, out, w = '1400', h = '800', js] = process.argv.slice(2), b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: +w, height: +h } })
p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log(m.type(), m.text().slice(0, 400)) }); p.on('pageerror', e => console.log('ERR', e.message.slice(0, 600)))
await p.goto('http://127.0.0.1:4174/dev/' + query, { waitUntil: 'domcontentloaded', timeout: 60000 }); try { await p.waitForFunction(() => window.ready, null, { timeout: 45000 }) } catch { console.log('not ready') }
if (js) console.log(await p.evaluate(js)); await p.waitForTimeout(400); await p.screenshot({ path: out }); await b.close()
