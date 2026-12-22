// answers hung in front of a new house, dark and lit.  node .cache/want.mjs <out folder> <id> 
import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
const [out, id] = process.argv.slice(2), port = process.env.PORT ?? 4175, island = process.env.ISLAND ?? 'saltwick'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1366, height: 768 } })
await p.route('**/assets/**', (r, q) => { const f = new URL(q.url()).pathname, at = process.cwd() + '/public' + f; return existsSync(at) ? r.fulfill({ path: at }) : r.continue() })
p.on('pageerror', e => console.log('page error:', e.message, (e.stack ?? '').split('\n').slice(1, 5).join(' | ')))
await p.goto(`http://127.0.0.1:${port}/dev/world.html?paint&island=${island}&at=${id}&near=1&hold&q=5`); await p.waitForFunction(() => window.ready, null, { timeout: 180000 })
const src = await p.evaluate(async () => { const m = await import('/src/world/shape.ts'); window.shapeOf = m.shapeOf; return Object.keys(m).join() }); console.log(src)
for (const [level, climb, words] of [[0, 0, ['HELLO']], [1, 1, ['SEVEN 7']], [2, 2, ['3 + 4 = 7']], [3, 3, ['LIGHT']], [5, 1, ['SEVEN 7']]]) {
  await p.evaluate(([level, climb, t, id]) => {
    const i = world.island.lots.findIndex(l => l.id === id), l = world.lot(i); for (let j = 0; j < world.island.lots.length; j++) if (world.places[j]) world.light(j, j === i ? level : j < i ? 5 : 0, false)
    for (let c = 0; c < 4; c++) { try { const a = world.answer(i, c), s = shapeOf(t, true); if (c < climb) a.keep(s); else if (c === climb) { a.want(s); a.keep(s) } } catch (e) { console.warn(String(e)) } }
    world.rig = { dist: 21, up: 5.4, aim: 4.5 }; world.put(l.s - 1); const V = world.camera.position.constructor, y = climb * 3.6 + 2, f = world.out(l, 0, y + 0.6, 0), e = world.out(l, 0, y + 1.6, 15); world.go({ k: 'pose', pose: { eye: new V(...e), look: new V(...f), fov: 35 } }, 0.001)
    for (let q = 0; q < 60; q++) world.update(1 / 60, keys)
  }, [level, climb, words[0], id])
  const f = `${out}/${id}-answer-${level}-${climb}.png`; await p.screenshot({ path: f }); console.log(f)
}
await b.close()
