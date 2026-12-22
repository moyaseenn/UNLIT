// From the title to the first two lights and up: Play, the lift, the dark, over to the Radio Tower, the first word, and up on it.
import { chromium } from 'playwright'
const url = process.argv[2], out = process.argv[3]
const b = await chromium.launch({ args: ['--use-angle=metal'] }), c = await b.newContext({ viewport: { width: 1366, height: 768 } }); let p = await c.newPage()
const bad = []; p.on('pageerror', e => bad.push(String(e).slice(0, 200))); p.on('console', m => { if (m.type() === 'error') bad.push(m.text().slice(0, 200)) })
const say = async w => console.log(w, JSON.stringify(await p.evaluate(() => { const g = window.game; if (!g?.world) return null; const w = g.world; return { x: +w.body.x.toFixed(1), y: +w.body.y.toFixed(1), scene: g.scene, busy: g.busy, on: w.body.on?.id ?? null, lvl: g.book.level('65-strings') } })))
let k = 0; const shot = () => p.screenshot({ path: `${out}-${++k}.png` })
const to = async (s, max = 60000) => { const key = (await p.evaluate(() => window.game.world.body.x)) < s ? 'ArrowRight' : 'ArrowLeft'; await p.keyboard.down(key); await p.waitForFunction(([s, r]) => r ? window.game.world.body.x >= s : window.game.world.body.x <= s, [s, key === 'ArrowRight'], { timeout: max }).catch(() => console.log('did not reach', s)); await p.keyboard.up(key) }
await p.goto(url); await p.waitForFunction(() => window.ready, null, { timeout: 60000 }); await p.waitForTimeout(2500)
await p.keyboard.press('Enter'); await p.waitForTimeout(3000)
const way = await p.evaluate(() => { const l = window.game.world.places.find(q => q?.lift).lift.ledge; return (l.x0 + l.x1) / 2 - 0.4 })
await to(way); for (let i = 0; i < 5 && !(await p.evaluate(() => /lift/.test(window.game.world.body.on?.id ?? ''))); i++) { await p.waitForTimeout(300); await to(way) }
await p.waitForFunction(() => window.game.world.body.y > 9, null, { timeout: 40000 }); await p.waitForFunction(() => !window.game.scene, null, { timeout: 60000 }); await say('dark'); await shot()
const door = await p.evaluate(() => { const w = window.game.world, i = w.island.lots.findIndex(l => l.id === '65-strings'), l = w.lot(i); return [l.s0, l.s, l.s1] }); console.log('tower lot', door)
await p.keyboard.down('ArrowRight'); await p.waitForFunction(() => window.game.busy, null, { timeout: 40000 }).catch(() => console.log('the first door never opened by itself')); await p.keyboard.up('ArrowRight')
await p.waitForTimeout(4000); await say('the door opened by itself'); await shot()
await p.keyboard.type('hello', { delay: 70 }); await p.waitForTimeout(900); await shot(); await p.keyboard.press('Enter'); await p.waitForTimeout(5000); await say('after the first word'); await shot()
for (let i = 0; i < 3; i++) { await p.waitForTimeout(3500); await say('then'); await shot() }
await p.close(); p = await c.newPage(); p.on('pageerror', e => bad.push(String(e).slice(0, 200)))
await p.goto(url); await p.waitForFunction(() => window.ready, null, { timeout: 60000 }); await p.waitForTimeout(3000); await shot(); await p.keyboard.press('Enter'); await p.waitForTimeout(5000); await say('closed and opened again'); await shot()
console.log('errors', bad); await b.close()
