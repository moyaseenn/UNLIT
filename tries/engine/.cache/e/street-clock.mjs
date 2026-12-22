// node .cache/e/street-clock.mjs "<query>" [rounds]     the real street, old look and painted, taking turns in one browser, so other programs disturb both alike. env Q levels, S sizes, SOFT=1 software drawing, W ways (old,paint,half)
await new Promise(r => setTimeout(r, 1300))
import { chromium } from 'playwright'
const [query = 'at=h20&lit=all&near=5', rounds = '6'] = process.argv.slice(2), soft = !!process.env.SOFT, ways = (process.env.W ?? 'old,paint').split(',')
const b = await chromium.launch({ args: soft ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-vsync', '--disable-frame-rate-limit'] })
const mid = v => { v = [...v].sort((x, y) => x - y); return [0.1, 0.5, 0.9].map(q => +v[Math.floor(v.length * q)].toFixed(2)).join(' ') }
for (const [w, h] of (process.env.S ?? '1280x720,2560x1440').split(',').map(s => s.split('x').map(Number))) for (const q of (process.env.Q ?? '0,1,2,3,4,5').split(',')) {
  const pages = {}; for (const k of ways) { const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }); p.on('pageerror', e => console.log(e.message)); await p.goto(`http://127.0.0.1:4187/dev/world.html?hold&q=${q}&${query}${k === 'old' ? '' : k === 'half' ? '&paint=half' : '&paint'}`); await p.waitForFunction(() => window.ready, null, { timeout: 120000 }); pages[k] = { p, chip: [], code: [], s0: await p.evaluate(() => world.body.x) } }
  for (let r = 0; r < +rounds + 1; r++) for (const k of ways) { const P = pages[k]; await P.p.bringToFront(); await P.p.evaluate(s => world.put(s), P.s0); const t = await P.p.evaluate(n => clock(n), soft ? 3 : 14); if (r) { P.chip.push(...t.chip.slice(soft ? 1 : 3)); P.code.push(...t.code.slice(soft ? 1 : 3)) } }
  console.log(`${w}x${h} level ${q}`, ways.map(k => `${k}: chip ${mid(pages[k].chip)}  code ${mid(pages[k].code)}`).join('  |  ')); for (const k of ways) await pages[k].p.close()
}
await b.close()
