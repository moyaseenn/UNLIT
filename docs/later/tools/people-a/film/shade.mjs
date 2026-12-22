// What draws the black on somebody, in the real game: their light and their black in numbers, and four pictures of each moment (as we see it, the paint alone, grey without lines, only the black).
//   node shade.mjs <out folder> <ids, comma>      env URL (the real game), AT (house to start at), MOMENTS (door,dark,lit)
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { mkdirSync, readFileSync } from 'node:fs'
const [out, ids = '65-functions,65-sequences'] = process.argv.slice(2), base = process.env.URL || 'http://127.0.0.1:4176/', moments = (process.env.MOMENTS || 'dark,lit').split(','); mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: 640, height: 640 }, deviceScaleFactor: 1.5 }); page.on('pageerror', e => console.log('ERR', e.message.slice(0, 300))); page.on('console', m => m.type() === 'error' && console.log('CON', m.text().slice(0, 300)))
await page.goto(`${base}?film&go&at=${process.env.AT || '65-functions'}`, { waitUntil: 'domcontentloaded', timeout: 240000 }); await page.waitForFunction(() => window.tick, null, { timeout: 240000 }); await page.addStyleTag({ content: '.talk,.bubble,.hint,.name,.cap,.say,.key,.keys,#ui,.ui{display:none!important}' })
const run = n => page.evaluate(n => { for (let k = 0; k < n; k++) tick(1 / 30) }, n)
const told = i => page.evaluate(i => {
  const w = game.world, o = w.places[i].owner, c = o.self.coat, h = o.self.body, e = w.camera.matrixWorld.elements, n = Math.hypot(e[0], e[2]), R = [e[0] / n, 0, e[2] / n], m = Math.hypot(e[8], e[10]), U = [e[8] / m, 0, e[10] / m], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], f = x => +x.toFixed(2)
  const one = (q) => { const d = q.data, D = [d[12], d[13], d[14]], K = [d[16], d[17], d[18]], u = q.material.uniforms; return { light: [f(dot(D, R)), f(D[1]), f(dot(D, U))], black: [f(dot(K, R)), f(K[1]), f(dot(K, U))], long: [f(Math.hypot(...D)), f(Math.hypot(...K))], dial: u.uDial.value, folds: u.uFolds.value, warm: f(u.uWarm.value.x), lit: u.uLit.value, fill: f(u.uFill.value), hand: q.hand, held: q.held, bones: q.n } }
  const s = w.ink.shared, at = o.at, lamps = []; for (let k = 0; k < s.uLampN.value; k++) { const l = s.uLamp.value[k], r = Math.hypot(l.x - at.x, l.y - at.y - .7, l.z - at.z); if (r < 9) lamps.push([f(dot([l.x - at.x, 0, l.z - at.z], R)), f(l.y - at.y), f(dot([l.x - at.x, 0, l.z - at.z], U)), f(l.w), s.uLampS.value[k].toArray().map(f)].join(' ')) }
  return { pose: o.pose, yaw: f(o.yaw), face: f(dot([Math.sin(o.yaw), 0, Math.cos(o.yaw)], R)) + ' ' + f(dot([Math.sin(o.yaw), 0, Math.cos(o.yaw)], U)), town: f(s.uTown.value), dusk: s.uDusk.value, day: s.uDay.value, moon: [f(dot(s.uMoonDir.value.toArray(), R)), f(s.uMoonDir.value.y), f(dot(s.uMoonDir.value.toArray(), U))], coat: one(c), head: one(h), lamps, mine: s.uLantern.value.toArray().map(f), sheet: [c.material.uniforms.tSheet.value?.image?.width, h.material.uniforms.tSheet.value?.image?.width], frag: c.material.fragmentShader.match(/if \(k\.way > 1\) return [^;]+;/)?.[0] }
}, i)
for (const id of ids.split(',')) {
  const i = await page.evaluate(id => game.world.island.lots.findIndex(l => l.id === id), id)
  for (const s of moments) {
    await page.evaluate(([i, s]) => { const w = game.world; w.go({ k: 'walk' }, 0.001); if (s === 'dark') w.douse(i); else { w.hush = -1; w.light(i, 5, false) } w.put(w.lot(i).s - 2.2) }, [i, s]); await run(s === 'lit' ? 90 : 24)
    await page.evaluate(i => { const w = game.world; w.put(w.places[i].owner.along + 1.3); w.body.face = -1 }, i); await page.keyboard.down('ArrowLeft'); await run(3); await page.keyboard.up('ArrowLeft'); await run(20)
    for (let t = 0; t < 60 && !(await page.evaluate(i => { tick(1 / 30); return game.world.places[i].owner.self?.there ?? true }, i)); t++) await page.waitForTimeout(100)
    await page.waitForTimeout(400); await run(60)
    const cam = () => page.evaluate(i => { const w = game.world, o = w.places[i].owner, e = w.camera.matrixWorld.elements, m = Math.hypot(e[8], e[10]), U = [e[8] / m, e[10] / m], v = (x, y, z) => { const p = w.now.eye.clone(); p.set(x, y, z); return p }; w.go({ k: 'still', pose: { eye: v(o.at.x + U[0] * 3.4, o.at.y + 1.05, o.at.z + U[1] * 3.4), look: v(o.at.x, o.at.y + .72, o.at.z), fov: 30 } }, 0.001) }, i)
    await cam(); await run(4); console.log(id, s, JSON.stringify(await told(i)))
    for (const show of [0, 1, 2, 3]) { await page.evaluate(n => { game.world.ink.shared.uShow.value = n; tick(1 / 240) }, show); await page.screenshot({ path: `${out}/${id}-${s}-${show}.png` }) }
    await page.evaluate(() => { game.world.ink.shared.uShow.value = 0; tick(1 / 240) })
  }
}
await b.close(); console.log('done')
