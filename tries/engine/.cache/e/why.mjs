// why.mjs "<query>": everything the page says while it loads
await new Promise(r => setTimeout(r, 1300))
import { chromium } from 'playwright'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1440, height: 810 } })
p.on('console', m => console.log(m.type(), m.text().slice(0, 900))); p.on('pageerror', e => console.log('pageerror', e.message, (e.stack ?? '').split('\n').slice(0, 6).join(' | '))); p.on('requestfailed', r => console.log('failed', r.url(), r.failure()?.errorText)); p.on('response', r => { if (r.status() >= 400) console.log(r.status(), r.url()) })
const t = Date.now(); await p.goto(`http://127.0.0.1:4187/dev/paint.html?hold&${process.argv[2]}`); await p.waitForFunction(() => window.ready, null, { timeout: +(process.argv[3] ?? 60000) }).then(async () => console.log('ready after', Date.now() - t, JSON.stringify(await p.evaluate(() => info())))).catch(e => console.log('not ready', e.message)); await b.close()
