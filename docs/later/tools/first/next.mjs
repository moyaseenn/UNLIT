// node .cache/next.mjs <out> <w> <h> <what>   what: far (6 to 7 on foot), ten (10 to 11), roof (under the tower's roof)
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
const [out, W, H, what] = process.argv.slice(2), port = process.env.PORT4 || 4180; mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), t0 = Date.now()
const p = await b.newPage({ viewport: { width: +W, height: +H } })
p.on('pageerror', e => console.log('ERROR', String(e.stack || e).slice(0, 400))); p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 200)) })
await p.addInitScript({ path: '.cache/prep.js' })
const first = what.includes('far') ? '65-conditions' : what.includes('ten') ? '65-types' : '65-strings'
await p.goto(`http://127.0.0.1:${port}/?at=${first}&full&film`, { timeout: 180000, waitUntil: 'commit' }); await p.waitForFunction('window.ready && window.tick && window.game?.world?.island', null, { timeout: 240000 }); console.log('loaded', Date.now() - t0)
const T = async n => { for (let left = n; left > 0; left -= 20) { await p.evaluate(k => { for (let i = 0; i < k; i++) window.tick(1 / 60) }, Math.min(20, left)); await p.waitForTimeout(3) } }
let k = 0
const shot = async name => p.screenshot({ path: `${out}/${name}-${String(k++).padStart(3, '0')}.jpg`, quality: 88, type: 'jpeg' })
const say = () => p.evaluate(() => { const g = window.game, w = g.world, b = w.body, i = w.island.strip.lotAt(b.x).i, o = g.guide.at >= 0 ? w.places[g.guide.at].owner : null; return { lot: w.island.lots[i].id, x: +(b.x - w.lot(i).s).toFixed(1), y: +(b.y - w.lot(i).y).toFixed(1), z: +w.lane?.toFixed?.(2), guide: g.guide.at >= 0 ? w.island.lots[g.guide.at].id : '', far: o ? +(o.along - b.x).toFixed(1) : null, door: !!g.hints.box('door')?.width, way: !!g.hints.box('way')?.width, talk: g.guide.talk.on ? g.guide.talk.text : '' } })
await T(60)
const end = async (id, name, walk) => {
  await p.evaluate(async h => { await window.prep(h, 4); window.game.guide.stop() }, id); await T(50); await p.evaluate(h => { window.finish(h) }, id); await T(24 * 26)
  for (let i = 0; i < 20; i++) { await T(20); await shot(name) } console.log(name, JSON.stringify(await say()))
  if (!walk) return
  await p.keyboard.down('ArrowRight'); let q; for (let i = 0; i < 50; i++) { await T(14); await shot(name + '-walk'); q = await say(); if (q.door || (i > 6 && q.guide === '')) break } await p.keyboard.up('ArrowRight'); for (let i = 0; i < 6; i++) { await T(24); await shot(name + '-door') } console.log(name, JSON.stringify(await say()))
}
if (what.includes('far')) await end('65-conditions', 'far', true)
if (what.includes('ten')) await end('65-types', 'ten', true)
if (what.includes('roof')) {
  await p.evaluate(async () => { await window.prep('65-strings', 3); window.game.guide.stop() }); await T(60)
  const list = await p.evaluate(() => { const w = window.game.world, l = w.lot(window.lot); return w.ground.ledges(l.s, 7).filter(q => q.y - l.y > 7.3 && q.y - l.y < 14).map(q => [q.id, +(q.x0 - l.s).toFixed(1), +(q.x1 - l.s).toFixed(1), +(q.y - l.y).toFixed(2)]) }); console.log('ledges', JSON.stringify(list))
  const top = list.filter(q => q[0][0] === 'a' && q[3] < 10.7).sort((a, b) => b[3] - a[3])[0]
  await p.evaluate(q => { const w = window.game.world, l = w.lot(window.lot); w.put(l.s + (q[1] + q[2]) / 2, l.y + q[3] + 0.05) }, top); await T(50); await shot('roof'); console.log('roof', JSON.stringify(await say()))
  await p.keyboard.down('Space'); for (let i = 0; i < 10; i++) { await T(4); await shot('roof-jump') } await p.keyboard.up('Space'); await T(30); await shot('roof-up'); console.log('roof', JSON.stringify(await say()))
}
await b.close(); console.log('done', Date.now() - t0)
