// node .cache/climb1.mjs <out> <w> <h> <house> <word>   the ground floor is written with real keys, then she runs the way the board says without ever standing still. Which board hangs when?
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
const [out, W, H, id = '65-strings', word = 'ahoy'] = process.argv.slice(2), port = process.env.PORT4 || 4180; mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: +W, height: +H } }); let k = 0, t = 0
p.on('pageerror', e => console.log('ERROR', String(e.stack || e).slice(0, 400)))
await p.goto(`http://127.0.0.1:${port}/?full&film&at=${id}`, { timeout: 180000, waitUntil: 'commit' }); await p.waitForFunction('window.tick && window.game?.world?.island && !window.game.scene', null, { timeout: 240000 }); await p.waitForTimeout(500)
await p.evaluate(async id => {
  const g = game, w = g.world, ink = w.ink, draw = ink.render.bind(ink); window.__draw = true; ink.render = (...a) => (window.__draw ? draw(...a) : undefined)
  for (const k of ['opening', 'name']) g.book.see(k)
  const { spots } = await import('/src/world/shot.ts'), i = w.island.lots.findIndex(l => l.id === id), l = w.lot(i), at = spots(0, w.island.lots[i].flip); window.l = l
  w.put(l.s + at.you[0], l.y + at.you[1]); w.settle(); g.guide.stop()
  // how far it still is to the end of what she stands on, to the left and to the right, over everything that lies side by side
  window.end = b => { if (!b.on) return null; const all = w.ground.ledges(b.x, 9).filter(q => (q.lit || q.stone) && Math.abs(q.y - b.y) < 0.35); let a = b.x, z = b.x; for (let n = 0; n < 12; n++) for (const q of all) { if (q.x0 < a && q.x1 > a - 0.45) a = q.x0; if (q.x1 > z && q.x0 < z + 0.45) z = q.x1 } return [+(b.x - a).toFixed(2), +(z - b.x).toFixed(2)] }
  window.look = () => { const e = [...document.querySelectorAll('.hint.near')].find(e => e.style.visibility !== 'hidden' && e.textContent), r = e?.getBoundingClientRect(); return { x: +(w.body.x - l.s).toFixed(2), y: +(w.body.y - l.y).toFixed(2), on: !!w.body.on, board: e ? [...e.querySelectorAll('.cap, b')].map(q => q.textContent).join(' ') : '', top: r ? Math.round(r.top) : null, edge: end(w.body), busy: g.busy, scene: g.scene, door: !!g.hints.box('door'), keys: [...document.querySelectorAll('.keys .key, .keys > *')].map(e => e.textContent).join('|').slice(0, 60) } }
}, id)
const T = async n => { for (let left = n; left > 0; left -= 6) { const m = Math.min(6, left); await p.evaluate(m => { for (let i = 0; i < m; i++) { window.__draw = i === m - 1; window.tick(1 / 60) } }, m); await p.waitForTimeout(2) } t += n / 60 }
const shot = async what => p.screenshot({ path: `${out}/${String(k++).padStart(2, '0')}-${what}-${t.toFixed(1)}.jpg`, quality: 86, type: 'jpeg' }), look = () => p.evaluate(() => look())
await T(60); await p.keyboard.press('Enter'); await p.waitForTimeout(400); await T(60)
for (let q = 0; q < 14; q++) { await T(40); const s = await p.evaluate(() => [...document.querySelectorAll('.cap')].filter(e => e.checkVisibility?.({ visibilityProperty: true })).map(e => e.parentElement.textContent).join(' | ')); if (s.includes('Light it')) break; await p.keyboard.press('Enter'); await p.waitForTimeout(120) }
await p.keyboard.type(word); await T(20); await p.keyboard.press('Enter')
for (let q = 0; q < 60; q++) { await p.waitForTimeout(40); await T(30); const s = await p.evaluate(() => [...document.querySelectorAll('.cap')].filter(e => e.checkVisibility?.({ visibilityProperty: true })).map(e => e.parentElement.textContent).join(' | ')); if (s.includes('Climb it')) break }
for (let q = 0; q < 20; q++) { await T(20); await p.keyboard.press('Enter'); await p.waitForTimeout(80); await T(6); if (!(await look()).busy) break } console.log('climb it', t.toFixed(1), JSON.stringify(await look()))
let s, was = '', dir = null; const hold = async d => { if (d === dir) return; if (dir) await p.keyboard.up(dir); dir = d; if (d) await p.keyboard.down(d) }
for (let q = 0; q < 60; q++) { await T(6); s = await look(); if (s.board && s.top > 0 && !s.busy && !s.scene) break } console.log('first board', t.toFixed(1), JSON.stringify(s)); await T(30); await shot('first'); s = await look()
// she only ever does what stands on the board, and goes on running until another one tells her something else. She needs a third of a second to read it, and at "to the edge" she sees the edge herself
const from = t; let since = t, jumped = 0, did = ''
for (let q = 0; q < 400 && t - from < 30; q++) {
  const board = s.top > 0 ? s.board : ''
  if (board !== was) { since = t; console.log(t.toFixed(1), JSON.stringify(s)); await shot((board || 'none').replace(/\W+/g, '-')); was = board }
  if (s.door) { console.log('at the door', t.toFixed(1), JSON.stringify(s)); await shot('door'); break }
  const read = board && t - since > 0.3, left = board.includes('←'), right = board.includes('→')
  if (read) did = left ? 'ArrowLeft' : right ? 'ArrowRight' : board.includes('Space') ? null : did
  await hold(did || null)
  const now = read && board.includes('Space') && s.on && t - jumped > 0.7 && (!board.includes('edge') || (s.edge && s.edge[left ? 0 : 1] < 0.55))
  if (now) { jumped = t; await p.keyboard.down('Space'); await T(12); await p.keyboard.up('Space') } else await T(3)
  s = await look()
}
await hold(null); await T(30); await shot('end'); console.log('end', t.toFixed(1), JSON.stringify(await look()))
await b.close(); console.log('done')
