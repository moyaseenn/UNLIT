// Plays the opening from the title like a person: Play, run right, step on the lift, wait. Prints where it stands at every step.
import { chromium } from 'playwright'
const url = process.argv[2], out = process.argv[3]
const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 1366, height: 768 } })
const bad = []; p.on('pageerror', e => bad.push(String(e).slice(0, 200))); p.on('console', m => { if (m.type() === 'error') bad.push(m.text().slice(0, 200)) })
const say = async w => console.log(w, JSON.stringify(await p.evaluate(() => { const g = window.game; if (!g?.world) return null; const w = g.world; return { x: +w.body.x.toFixed(1), y: +w.body.y.toFixed(1), scene: g.scene, busy: g.busy, on: w.body.on?.id ?? null, lift: w.places.find(q => q?.lift)?.lift?.high ?? null } })))
const shot = n => p.screenshot({ path: `${out}-${n}.png` })
await p.goto(url); await p.waitForFunction(() => window.ready || document.querySelector('.play, .front'), null, { timeout: 60000 }); await p.waitForTimeout(2500)
await say('title'); await p.keyboard.press('Enter'); await p.waitForTimeout(3500); await say('started')
const way = await p.evaluate(() => { const w = window.game.world, l = w.places.find(q => q?.lift).lift.ledge; return [l.x0, l.x1] }); console.log('lift from', way)
await p.keyboard.down('ArrowRight')
await p.waitForFunction(([a, b]) => window.game.world.body.x > (a + b) / 2 - 0.4, way, { timeout: 60000 }); await p.keyboard.up('ArrowRight'); await say('on the lift'); await shot('1')
for (let i = 2; i < 12; i++) { await p.waitForTimeout(3500); await say('after ' + (i - 1) * 3.5 + ' s'); await shot(i) }
console.log('errors', bad); await b.close()
