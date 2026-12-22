// node .cache/ten.mjs <out folder> <w> <h> <what: a hello, b first climb, c the end and the next call> <house> <house> ...
// The three moments of a house in pictures, with the clock in our hand. Every house after the other through one page.
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
const [out, W, H, what, ...ids] = process.argv.slice(2), port = process.env.PORT4 || 4180; mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: +W, height: +H } })
p.on('pageerror', e => console.log('ERROR', String(e.stack || e).slice(0, 400))); p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 200)) })
await p.addInitScript({ path: '.cache/prep.js' })
await p.goto(`http://127.0.0.1:${port}/?at=${ids[0]}&full&film`, { timeout: 180000, waitUntil: 'commit' }); await p.waitForFunction('window.ready && window.tick && window.game?.world?.island', null, { timeout: 240000 })
const T = async n => { for (let left = n; left > 0; left -= 20) { await p.evaluate(k => { for (let i = 0; i < k; i++) window.tick(1 / 60) }, Math.min(20, left)); await p.waitForTimeout(3) } }
let k = 0
const shot = async (id, name) => p.screenshot({ path: `${out}/${id}-${name}${String(k++).padStart(3, '0')}.jpg`, quality: 88, type: 'jpeg' })
const say = () => p.evaluate(() => { const g = window.game, w = g.world, b = w.body, l = w.lot(window.lot); return { x: +(b.x - l.s).toFixed(1), y: +(b.y - l.y).toFixed(1), door: !!g.hints.box('door')?.width, way: !!g.hints.box('way')?.width, talk: g.guide.talk.on ? g.guide.talk.text : '', busy: g.busy, scene: g.scene } })
await T(60)
for (const id of ids) {
  try {
    k = 0; const line = [id]
    if (what.includes('a')) {
      await p.evaluate(async h => { await window.prep(h, 0); const w = window.game.world, l = w.lot(window.lot); w.put(l.s - 10.5, l.y) }, id); await T(150)
      await p.keyboard.down('ArrowRight'); let q; for (let i = 0; i < 60; i++) { await T(10); if (i % 3 === 0) await shot(id, 'a'); q = await say(); if (q.door || q.x > 4) break }
      await p.keyboard.up('ArrowRight'); for (let i = 0; i < 7; i++) { await T(18); await shot(id, 'a') } line.push('hello', JSON.stringify(await say()))
    }
    if (what.includes('b')) { await p.evaluate(h => window.won(h, 1), id); for (let i = 0; i < 16; i++) { await T(36); await shot(id, 'b') } line.push('climb', JSON.stringify(await say())) }
    if (what.includes('c')) { await p.evaluate(async h => { await window.prep(h, 4); window.game.guide.stop() }, id); await T(50); await p.evaluate(h => { window.finish(h) }, id); for (let i = 0; i < 40; i++) { await T(26); await shot(id, 'c') } line.push('end', JSON.stringify(await say())) }
    console.log(line.join('  '))
  } catch (e) { console.log('BROKE', id, String(e.stack || e).slice(0, 400)) }
}
await b.close(); console.log('done')
