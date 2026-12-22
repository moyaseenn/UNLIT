// The biggest moment of house 1, picture by picture: her lantern in front of the dial, the tubes on the roof, the last program, the light that answers from far out, and the great lamp going on.
//   node .cache/bulb.mjs <out prefix> [parts: dial,roof,done,lamp]
import { chromium } from 'playwright'
const [out, want = 'dial,roof,done,lamp'] = process.argv.slice(2), port = process.env.PORT ?? 4175, parts = want.split(',')
const b = await chromium.launch({ args: ['--use-angle=metal'] }), x = await b.newContext({ viewport: { width: 1366, height: 768 } }), p = await x.newPage(); p.setDefaultTimeout(300000); p.setDefaultNavigationTimeout(300000)
p.on('pageerror', e => console.log('page error:', e.message)); p.on('console', m => { if (/error|warn/i.test(m.type()) && !/404|favicon/.test(m.text())) console.log('page says:', m.text().slice(0, 300)) })
await p.addInitScript({ path: process.cwd() + '/tools/watch/clock.js' }); await p.addInitScript(() => { if (!localStorage.__fresh) { localStorage.clear(); localStorage.__fresh = 1 } })
await p.goto(`http://127.0.0.1:${port}/?film&at=65-strings`); await p.waitForFunction(() => window.tick && window.game && !window.game.scene); await p.waitForTimeout(1500)
const answer = await p.evaluate(async () => {
  const g = game, w = g.world, i = w.island.lots.findIndex(l => l.id === '65-strings'), l = w.lot(i), { shapeOf } = await import('/src/world/shape.ts'), { places } = await import('/src/content/town/all.ts'), { specOf } = await import('/src/stage/spec.ts'), at = places.get('65-strings')
  window.floors = async n => { for (let q = 0; q < n; q++) { const s = await specOf(at, ['floor0', 'floor1', 'floor2'][q]), want = s.task.checks[0]?.want; w.answer(i, q)?.keep(shapeOf(typeof want === 'string' ? want : 'HELLO')) } if (n) w.light(i, n); w.settle() }
  window.spot = (x, y) => w.put(l.s + x, l.y + y); window.where = i
  const s = await specOf(at, 'beacon'); g.book.keep(s.id, s.starter)
  window.far = () => { const f = w.fleet, c = w.camera, V = c.position.constructor, q = f.lamp.clone().project(c), e = c.matrixWorld.elements, r = v => +v.toFixed(2), z = Math.atan2(-e[8] * l.tx - e[10] * l.tz, -(e[8] * l.tz - e[10] * l.tx)) * 57.2958
    return { open: r(f.open), at: [Math.round((q.x * .5 + .5) * innerWidth), Math.round((.5 - q.y * .5) * innerHeight)], eye: [r((c.position.x - l.x) * l.tx + (c.position.z - l.z) * l.tz), r(c.position.y - l.y), r(-((c.position.x - l.x) * l.tz - (c.position.z - l.z) * l.tx))], turn: r(z), fov: r(c.fov), l: r(l.y) } }
  return s.answers[0]
})
await p.evaluate(() => { game.world.every = 1e9; film.start() })
const tick = (k = 1) => p.evaluate(k => { const w = game.world; w.every = k; w.drawn = 1; film.tick(k) }, k), shot = async n => { await tick(1); await p.screenshot({ path: `${out}-${n}.jpg`, type: 'jpeg', quality: 88 }); console.log(n, JSON.stringify(await p.evaluate(() => far()))) }
if (parts.includes('dial')) { await p.evaluate(() => floors(2)); for (const [n, x, y] of [['a', -2.4, 7.2], ['b', -1.95, 7.2], ['c', 2.1, 3.6]]) { await p.evaluate(([x, y]) => spot(x, y), [x, y]); await tick(110); await shot('dial-' + n) } }
await p.evaluate(() => floors(3))
if (parts.includes('roof')) { await p.evaluate(() => spot(1.9, 10.8)); await tick(150); await shot('roof-a'); await p.evaluate(() => spot(0, 0)); await tick(130); await shot('roof-street') }
await p.evaluate(() => spot(1.9, 10.8)); await tick(90)
await p.evaluate(() => { void game.open(where, 3) }); await p.waitForTimeout(2500); await tick(150)
const keys = () => p.evaluate(() => game.stage.el.querySelector('.keys')?.textContent ?? '')
await p.evaluate(() => game.stage.editor.write('print("NURA CALLING")\nprint()\nprint("\\"I ATE THE LAST FIG\\"")\nprint("NURA CALLING")')); await tick(20); await shot('written')
for (let q = 0; q < 60 && !/Light it/.test(await keys()); q++) await tick(10); await p.keyboard.press('Meta+Enter'); let k = 0; for (; k < 400 && !/big lamp/.test(await keys()); k++) await tick(4)
console.log('right after', k * 4, 'ticks:', await keys())
if (parts.includes('done')) for (let q = 0; q < 10; q++) { await shot('done-' + String(q * 45).padStart(3, '0')); await tick(44) } else await tick(120)
if (parts.includes('lamp')) {
  await p.keyboard.press('Enter'); let n = 0; const lit = () => p.evaluate(() => game.world.level(where) >= 5)
  for (; n < 400 && !(await lit()); n++) await tick(1)
  console.log('the great lamp after', n, 'ticks'); for (let q = 0; q < 15; q++) { if (process.env.SHORT) { await tick(8); continue } await shot('lamp-' + String(q * 8).padStart(3, '0')); await tick(7) }
  for (let q = 0; q < 40; q++) { if (process.env.SHORT && (q < 12 || q > 26 || q % 2)) { await tick(24); continue } await shot('after-' + String(120 + q * 24).padStart(4, '0')); await tick(23) }
}
if (parts.includes('title')) { await p.evaluate(() => localStorage.clear()); await p.goto(`http://127.0.0.1:${port}/?film`); await p.waitForFunction(() => window.tick && window.game && game.titling); await p.waitForTimeout(2500); await p.evaluate(() => { game.world.every = 1e9; film.start() }); await tick(240); await p.screenshot({ path: `${out}-title.jpg`, type: 'jpeg', quality: 90 }) }
await b.close()
