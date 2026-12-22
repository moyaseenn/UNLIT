// node .cache/e/shot.mjs <out.png> "<query>" [w h dpr] [js to run first]
await new Promise(r => setTimeout(r, 1300)) // the bench server looks for changed files every 0.4 s
import { chromium } from 'playwright'
const [out, query, w = '1440', h = '810', dpr = '1', js] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr })
p.on('console', m => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text().slice(0, 1500)) }); p.on('pageerror', e => console.log('pageerror', e.message, (e.stack ?? '').split('\n').slice(1, 4).join(' | ')))
await p.goto(`http://127.0.0.1:4187/dev/paint.html?hold&${query}`); await p.waitForFunction(() => window.ready, null, { timeout: 20000 }).catch(e => { console.log('not ready', e.message); process.exit(1) })
if (js) console.log(JSON.stringify(await p.evaluate(js))); await p.screenshot({ path: out }); console.log(out, JSON.stringify(await p.evaluate(() => info()))); await b.close()
