// node .cache/tomasz.mjs <out> <w> <h> <house> <floor 0-3> <from: metres left of the owner>   she stands on the side of the owner where nobody writes. Does the key show, and does Enter bring her cleanly to her place?
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
const [out, W, H, id = '65-names', floor = '2', from = '1.3'] = process.argv.slice(2), port = process.env.PORT4 || 4180; mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: +W, height: +H } }); let k = 0, t = 0
p.on('pageerror', e => console.log('ERROR', String(e.stack || e).slice(0, 400)))
await p.goto(`http://127.0.0.1:${port}/?full&film&at=${id}`, { timeout: 180000, waitUntil: 'commit' }); await p.waitForFunction('window.tick && window.game?.world?.island && !window.game.scene', null, { timeout: 240000 }); await p.waitForTimeout(500)
console.log(JSON.stringify(await p.evaluate(async ([id, n, from]) => {
  const g = game, w = g.world, ink = w.ink, draw = ink.render.bind(ink); window.__draw = true; ink.render = (...a) => (window.__draw ? draw(...a) : undefined)
  for (const k of ['opening', 'name']) g.book.see(k)
  const { spots } = await import('/src/world/shot.ts'), { shapeOf } = await import('/src/world/shape.ts'), i = w.island.lots.findIndex(l => l.id === id), l = w.lot(i), s = spots(n, w.island.lots[i].flip)
  for (let c = 0; c < n; c++) g.book.win(id, c, shapeOf('bear', true), 'x')
  w.light(i, n); g.hang(i); w.settle(); g.guide.stop()
  window.l = l; window.owner = w.places[i].owner
  window.look = () => ({ x: +(w.body.x - l.s).toFixed(2), y: +(w.body.y - l.y).toFixed(2), z: +w.kid.group.position.z.toFixed(2), on: !!w.body.on, owner: +(owner.along - l.s).toFixed(2), door: !!g.hints.box('door'), busy: g.busy, keys: [...document.querySelectorAll('.hint')].filter(e => e.style.visibility !== 'hidden').map(e => e.textContent).join(' | ') })
  for (let q = 0; q < 30; q++) window.tick(1 / 60)
  w.put(l.s + s.owner[0] - from - 0.6, l.y + s.you[1] + 1.2) // she comes down from a jump
  return { level: g.book.level(id), owner: s.owner, you: s.you }
}, [id, +floor, +from])))
const T = async n => { for (let left = n; left > 0; left -= 6) { const m = Math.min(6, left); await p.evaluate(m => { for (let i = 0; i < m; i++) { window.__draw = i === m - 1; window.tick(1 / 60) } }, m); await p.waitForTimeout(2) } t += n / 60 }
const shot = async what => p.screenshot({ path: `${out}/${String(k++).padStart(2, '0')}-${what}-${t.toFixed(1)}.jpg`, quality: 86, type: 'jpeg' }), look = async what => console.log(what, t.toFixed(1), JSON.stringify(await p.evaluate(() => look())))
await p.keyboard.down('ArrowRight'); await T(9); await p.keyboard.up('ArrowRight'); await T(60); await look('landed'); await shot('landed'); await T(60); await look('stands'); await shot('stands')
await p.keyboard.press('Enter'); for (let q = 0; q < 14; q++) { await T(6); await shot('enter'); if (q % 3 === 0) await look('enter') } await T(60); await look('writes'); await shot('writes')
await b.close(); console.log('done')
