// pictures of my own bench page: node .cache/see.mjs [w h k] -- out.png "query" [out2.png "query2" ...]
import { chromium } from 'playwright'
const cut = process.argv.indexOf('--'), [w = 1440, h = 810, k = 1] = process.argv.slice(2, cut).map(Number), list = process.argv.slice(cut + 1)
const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: k })
p.on('pageerror', e => console.log('page error', String(e).slice(0, 700))); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log(m.type(), m.text().slice(0, 900)) })
for (let i = 0; i < list.length; i += 2) { await p.goto((process.env.PAGE ?? 'http://127.0.0.1:4186/game/dev/paint.html') + '?hold&' + list[i + 1]); await p.waitForFunction(() => window.ready, null, { timeout: 40000 }).catch(() => console.log('no ready sign', list[i])); await p.evaluate(() => { window.draw(0); window.draw(0) }); await p.waitForTimeout(120); await p.screenshot({ path: list[i] }); console.log(list[i].split('/').pop(), JSON.stringify(await p.evaluate(() => { const i = window.info?.(); return i && { calls: i.calls, tris: i.tris, marks: i.marks } }))) }
await b.close()
