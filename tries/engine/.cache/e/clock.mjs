// node .cache/e/clock.mjs "<query>" "new,old,hull,empty"    time of one picture at 1280x720 and 2560x1440, levels 0 to 5: [fast, middle, slow]
await new Promise(r => setTimeout(r, 1300)) // the bench server looks for changed files every 0.4 s
import { chromium } from 'playwright'
const args = process.env.SOFT ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-vsync', '--disable-frame-rate-limit']
const b = await chromium.launch({ args }), [query, list = 'new', n = '60'] = process.argv.slice(2)
for (const [w, h] of (process.env.S ?? '1280x720,2560x1440').split(',').map(s => s.split('x').map(Number))) for (const q of (process.env.Q ?? '0,1,2,3,4,5').split(',')) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }); p.on('pageerror', e => console.log(e.message)); p.on('console', m => { if (m.type() === 'error') console.log(m.text().slice(0, 600)) }); await p.goto(`http://127.0.0.1:4187/dev/paint.html?hold&dpr=1&q=${q}&${query}`); await p.waitForFunction(() => window.ready, null, { timeout: 60000 })
  console.log(query.padEnd(24), `${w}x${h}`, 'level', q, JSON.stringify(await p.evaluate(([l, n]) => clock(l.split(','), +n), [list, n]))); await p.close()
}
await b.close()
