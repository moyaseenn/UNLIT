// node .cache/bench.mjs '<query>' <out prefix> <w> <h> name='js' ...   runs js, prints what it gives, takes a picture called prefix-name.png (names starting with _ take none)
import { chromium } from 'playwright'
const [q, out, w, h, ...steps] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 })
p.on('console', m => { if (m.type() !== 'debug' && !/vite/.test(m.text())) console.log(m.type(), m.text().slice(0, 900)) })
p.on('pageerror', e => console.log('pageerror', e.message, (e.stack ?? '').split('\n').slice(1, 5).join(' | ')))
await p.goto((/^http/.test(q) ? '' : 'http://127.0.0.1:4170/dev/folk.html?') + q)
await p.waitForFunction(() => window.ready, null, { timeout: 15000 }).catch(e => console.log('not ready', e.message))
for (const s of steps) { const i = s.indexOf('='), name = s.slice(0, i), js = s.slice(i + 1); if (js) { const v = await p.evaluate(js).catch(e => 'error ' + e.message); if (v !== undefined && v !== null) console.log(name, typeof v === 'string' ? v : JSON.stringify(v)) } if (!name.startsWith('_')) await p.screenshot({ path: `${out}-${name}.png` }) }
await b.close()
