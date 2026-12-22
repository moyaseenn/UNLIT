// Everybody in the street up close, with our girl's lantern on their left and on their right: the ten owners at their doors (dark and lit), and whoever stands in the street around a house.
//   node doors.mjs <out folder> [ids, comma | none]     env URL, STATES (dark,lit), STREET (a house: everybody in the street within 60 m of it), MOST (how many of them, 14), SHOW (1 paint, 3 black)
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { mkdirSync } from 'node:fs'
const TEN = '65-strings,65-names,65-variables,65-first,65-booleans,65-conditions,65-sequences,65-loops,65-functions,65-types'
const [out, ids = TEN] = process.argv.slice(2), base = process.env.URL || 'http://127.0.0.1:4174/', states = (process.env.STATES || 'dark,lit').split(','); mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: 520, height: 560 }, deviceScaleFactor: 1.5 }), t0 = Date.now(), at = () => ((Date.now() - t0) / 1000).toFixed(0) + ' s'
page.on('pageerror', e => console.log('ERR', e.message.slice(0, 300))); page.on('console', m => (m.type() === 'error' || /shader|GLSL/i.test(m.text())) && console.log('CON', m.text().slice(0, 700)))
await page.goto(`${base}?film&go&at=${process.env.AT || '65-types'}`, { waitUntil: 'commit', timeout: 420000 }); await page.waitForFunction(() => window.tick, null, { timeout: 420000 }); console.log('open after', at())
await page.addStyleTag({ content: '.talk,.bubble,.hint,.name,.cap,.say,.key,.keys,#ui,.ui{display:none!important}' }); if (process.env.SHOW) await page.evaluate(n => { game.world.ink.shared.uShow.value = n }, +process.env.SHOW)
const run = n => page.evaluate(n => { for (let k = 0; k < n; k++) tick(1 / 30) }, n)
/** she stands beside them (side 1: further along the street), looks at them, and we look at both from the front */
async function beside(get, side, file) {
  if (!(await page.evaluate(([g, side]) => { const w = game.world, o = eval(g); if (!o) return false; w.go({ k: 'walk' }, 0.001); w.put(o.along + side * 1.25); w.body.face = -side; return true }, [get, side]))) return false
  const key = side > 0 ? 'ArrowLeft' : 'ArrowRight'; await page.keyboard.down(key); await run(3); await page.keyboard.up(key); await run(10)
  for (let t = 0; t < 50 && !(await page.evaluate(g => { tick(1 / 30); return eval(g).self?.there ?? true }, get)); t++) await page.waitForTimeout(100)
  await run(40); await page.waitForTimeout(250)
  const cam = () => page.evaluate(g => { const w = game.world, o = eval(g), e = w.camera.matrixWorld.elements, m = Math.hypot(e[8], e[10]), U = [e[8] / m, e[10] / m], v = (x, y, z) => { const p = w.now.eye.clone(); p.set(x, y, z); return p }, k = w.kid.group.position, c = [o.at.x * .72 + k.x * .28, o.at.y + .74, o.at.z * .72 + k.z * .28]; w.go({ k: 'still', pose: { eye: v(c[0] + U[0] * 4, c[1] + .3, c[2] + U[1] * 4), look: v(...c), fov: 26 } }, 0.001) }, get)
  await cam(); await run(4); await page.screenshot({ path: `${out}/${file}.png` }); return true
}
if (ids !== 'none') for (const id of ids.split(',')) try {
  const i = await page.evaluate(id => game.world.island.lots.findIndex(l => l.id === id), id); if (i < 0) { console.log('no house', id); continue }
  for (let k = 0; k < 400 && !(await page.evaluate(i => { const w = game.world; for (let n = i - 1; n <= i + 1; n++) if (w.island.lots[n]) w.raiseLot(n); w.put(w.lot(i).s - 2.2); tick(1 / 30); return !!w.places[i]?.owner }, i)); k++) await page.waitForTimeout(50)
  for (const s of states) {
    await page.evaluate(([i, s]) => { const w = game.world; w.go({ k: 'walk' }, 0.001); if (s === 'dark') w.douse(i); else { w.hush = -1; w.light(i, 5, false) } w.put(w.lot(i).s - 2.2) }, [i, s]); await run(s === 'lit' ? 80 : 20)
    for (const side of [1, -1]) if (!(await beside(`game.world.places[${i}]?.owner`, side, `${id}-${s}-${side > 0 ? 'r' : 'l'}`))) console.log('nobody at', id)
  }
  console.log(id, at())
} catch (e) { console.log('NOT', id, String(e.message).slice(0, 300)) }
if (process.env.STREET) {
  const i = await page.evaluate(id => game.world.island.lots.findIndex(l => l.id === id), process.env.STREET), most = +(process.env.MOST || 14)
  await page.evaluate(i => { const w = game.world; w.go({ k: 'walk' }, 0.001); w.put(w.lot(i).s) }, i); await run(20)
  const list = await page.evaluate(([i, most]) => { const w = game.world, own = new Set(w.places.map(p => p?.owner)), s = w.lot(i).s; return w.folk.map((f, n) => ({ n, f })).filter(q => !own.has(q.f) && q.f.self && q.f.along > -900 && Math.abs(q.f.along - s) < 60 && q.f.at.y < 3).sort((a, b) => Math.abs(a.f.along - s) - Math.abs(b.f.along - s)).slice(0, most).map(q => ({ n: q.n, along: +q.f.along.toFixed(1), holds: q.f.holds ?? null, look: q.f.who?.head + ' ' + (q.f.who?.extra ?? '') })) }, [i, most]); console.log(JSON.stringify(list))
  for (const q of list) for (const side of [1, -1]) try { await beside(`game.world.folk[${q.n}]`, side, `street-${q.n}-${side > 0 ? 'r' : 'l'}`) } catch (e) { console.log('NOT', q.n, String(e.message).slice(0, 200)) }
  console.log('street', at())
}
if (process.env.LIFT) try { // the old man at the lift
  const end = await page.evaluate(() => { const w = game.world, n = w.island.lots.findIndex(l => l.id === '65-dictionaries' || l.kind === 'gate' || l.gate); let e = n; for (let i = 0; i < w.island.lots.length; i++) if (w.places[i]?.lift) e = i; if (!(e >= 0 && w.places[e]?.lift)) for (let i = 0; i < w.island.lots.length && !w.places[e]?.lift; i++) { w.raiseLot(i); if (w.places[i]?.lift) e = i } return e })
  await page.evaluate(i => { const w = game.world; w.go({ k: 'walk' }, 0.001); w.put(w.places[i].extras[0][0].along - 3) }, end); await run(30)
  for (const side of [1, -1]) await beside(`game.world.places[${end}].extras[0][0]`, side, `lift-${side > 0 ? 'r' : 'l'}`); console.log('lift', end, at())
} catch (e) { console.log('NOT the lift', String(e.message).slice(0, 300)) }
await b.close(); console.log('done', at())
