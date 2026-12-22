// In the real game: put her on a ledge of a house that is lit up to a level and run along it with a real key.
//   node .cache/sill.mjs <out prefix> <id> <level> <x> <y> <Right|Left> <frames>
import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
const [out, id, level, x, y, way, frames] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1366, height: 768 } })
p.on('pageerror', e => console.log('pageerror', e.message))
await p.route('**/assets/**', (r, q) => { const at = process.cwd() + '/public' + new URL(q.url()).pathname; return existsSync(at) ? r.fulfill({ path: at }) : r.continue() })
await p.goto(`http://127.0.0.1:${process.env.PORT ?? 4175}/?at=${id}&go&film&full`); await p.waitForFunction(() => window.ready, null, { timeout: 120000 })
await p.waitForTimeout(1500)
const run = (n, every) => p.evaluate(([n, every, id]) => { const w = game.world, i = w.island.lots.findIndex(l => l.id === id), l = w.lot(i), r = []; for (let q = 0; q < n; q++) { window.tick(1 / 60); if (q % every === 0) r.push([+(w.body.x - l.s).toFixed(2), +(w.body.y - l.y).toFixed(2)]) } return r }, [n, every, id])
await p.evaluate(([id, level, x, y]) => { const w = game.world, i = w.island.lots.findIndex(l => l.id === id), l = w.lot(i); w.light(i, +level, false); w.body.put(l.s + +x, l.y + +y) }, [id, level, x, y])
console.log('stands', JSON.stringify((await run(70, 69)).pop())); await p.screenshot({ path: `${out}-start.png` })
await p.keyboard.down('Arrow' + way); const path = await run(+frames, 6); await p.screenshot({ path: `${out}-run.png` }); await p.keyboard.up('Arrow' + way)
console.log('runs', JSON.stringify(path)); console.log('after', JSON.stringify((await run(50, 49)).pop())); await p.screenshot({ path: `${out}-end.png` })
await b.close()
