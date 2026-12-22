// node .cache/crane2.mjs <out> <w> <h>   the hoists of house 3 with two: which key shows on top, what the one below reads, both on one board, and both at the finish
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
const [out, W, H] = process.argv.slice(2), port = process.env.PORT4 || 4180, id = '65-variables'; mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), x = await b.newContext({ viewport: { width: +W, height: +H } }), p = await x.newPage()
p.on('pageerror', e => console.log('ERROR', String(e.stack || e).slice(0, 400))); p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 200)) })
await p.goto(`http://127.0.0.1:${port}/?full&film&at=${id}`, { timeout: 180000, waitUntil: 'commit' }); await p.waitForFunction('window.tick && window.game?.world?.island && !window.game.scene', null, { timeout: 240000 }); await p.waitForTimeout(600)
await p.evaluate(async id => {
  const g = game, w = g.world, t = g.together, { places } = await import('/src/content/town/all.ts'), { specOf } = await import('/src/stage/spec.ts'), { shapeOf } = await import('/src/world/shape.ts'), { spots } = await import('/src/world/shot.ts')
  const i = w.island.lots.findIndex(l => l.id === id), l = w.lot(i), flip = w.island.lots[i].flip, sign = async n => { const s = await specOf(places.get(id), ['floor0', 'floor1', 'floor2', 'beacon'][n]), want = s.task.checks?.[0]?.want ?? [7, 8, 4, 1][n]; return shapeOf(typeof want === 'string' ? want : JSON.stringify(want ?? ''), typeof want === 'string') }
  for (const k of ['opening', 'name', 'door']) g.book.see(k)
  window.lit = async upto => { for (let n = 0; n < upto; n++) if (w.level(i) <= n || !w.rides(i).length || n >= (window.had ?? 0)) { const q = await sign(n); w.answer(i, n).keep(q); g.book.win(id, n, q) } window.had = upto; w.light(i, upto >= 4 ? 5 : upto); w.settle() }
  await window.lit(1)
  const ink = w.ink, draw = ink.render.bind(ink); window.__draw = true; ink.render = (...a) => (window.__draw ? draw(...a) : undefined)
  window.__t = 1; performance.now = () => window.__t * 1000; t.clock = performance.now()
  const peer = { id: 'zz', name: 'Mia', since: -1e5, away: false, look: { coat: 'blue' } }, link = { code: 'x', me: 'aa', peers: () => [peer], state: () => 'together', trouble: () => null, clock: () => window.__t * 1000, offset: () => 0, send: () => {}, leave() {}, hello() {}, on() {}, onPeer() {} }
  t.link = link; t.chosen = true; t.rooms.set('x', link); t.met(peer)
  const mia = window.mia = { x: l.s + 5, y: l.y, face: -1, l: undefined }; let sent = 0; Object.assign(window, { i, l, flip, spots, ride: n => w.rides(i)[n] })
  g.each(dt => { if ((sent += dt) > 0.095) { sent = 0; t.theirs = { i: 0, w: 0 }; t.friend.hear(window.__t * 1000, [mia.x, mia.y, mia.face, 0], undefined, mia.l) } })
  g.guide.stop(); void g.doorstep.back(0.2)
  window.look2 = () => { const f = t.friend, r = w.rides(i)[0]; return { me: [+(w.body.x - l.s).toFixed(2), +(w.body.y - l.y).toFixed(2)], on: w.body.on?.id ?? '', her: f.s === null ? null : [+(f.s - l.s).toFixed(2), +(f.kid.group.position.y - l.y).toFixed(2)], lane: +f.lane.toFixed(2), walks: +f.walks.toFixed(2), hoist: r ? [+(r.ledge.x0 - l.s).toFixed(2), +(r.ledge.x1 - l.s).toFixed(2), +(r.ledge.y - l.y).toFixed(2), +(r.y1 - l.y).toFixed(2)] : null, key: document.querySelector('.hint.on.near:not([style*="hidden"])')?.textContent ?? '', all: [...document.querySelectorAll('.hint.on')].map(e => e.dataset.is).join(' / '), says: g.guide.talk.on ? g.guide.talk.text : '' } }
}, id)
let t = 0, k = 0; const T = async n => { for (let left = n; left > 0; left -= 6) { const m = Math.min(6, left); await p.evaluate(m => { for (let i = 0; i < m; i++) { window.__t += 1 / 60; window.__draw = i === m - 1; window.tick(1 / 60) } }, m); await p.waitForTimeout(2) } t += n / 60 }
const shot = async what => p.screenshot({ path: `${out}/${String(k++).padStart(2, '0')}-${what}-${t.toFixed(1)}.jpg`, quality: 86, type: 'jpeg' }), say = async what => console.log(what, t.toFixed(1), JSON.stringify(await p.evaluate(() => look2())))
// 1. alone on the hoist: it brings me up, and on top the key has to say jump
await p.evaluate(() => { const r = ride(0); game.world.put((r.ledge.x0 + r.ledge.x1) / 2, l.y + 0.1) ; game.world.body.y = r.ledge.y + 0.02 }); await T(60); await say('1 on it'); for (let q = 0; q < 6; q++) { await T(45); await say('1'); if (q > 1) await shot('1-top') }
// she goes on up to the owner with exactly those keys
await p.keyboard.down('ArrowLeft'); await p.keyboard.down('Space'); await T(30); await p.keyboard.up('Space'); await T(40); await p.keyboard.up('ArrowLeft'); await T(30); await say('1 jumped'); await shot('1-jumped')
// 2. she's up there and I wait below
await p.evaluate(() => { const r = ride(0); game.guide.knew = false; game.world.put(r.ledge.x1 + 1.2, l.y); game.world.settle(); Object.assign(mia, { x: (r.ledge.x0 + r.ledge.x1) / 2, y: r.y1, l: r.y1 }); game.guide.stop(); void game.doorstep.back(0.2) }); for (let q = 0; q < 9; q++) { await T(45); await say('2'); if (q > 3) await shot('2-waits') }
// 3. both on the same board, on the same spot
await p.evaluate(() => { const r = ride(0); game.world.put((r.ledge.x0 + r.ledge.x1) / 2, r.ledge.y + 0.02); Object.assign(mia, { x: (r.ledge.x0 + r.ledge.x1) / 2, y: r.y1, l: r.y1 }) }); for (let q = 0; q < 4; q++) { await T(30); await say('3'); await shot('3-both') }
// 4. the finish: all lit, both on the very same spot on the roof
await p.evaluate(async () => { await window.lit(4); const s = spots(3, flip).you; game.world.put(l.s + s[0], l.y + s[1]); Object.assign(mia, { x: l.s + s[0], y: l.y + s[1], face: 1, l: undefined }); game.guide.stop(); void game.doorstep.thanks(i) }); for (let q = 0; q < 9; q++) { await T(60); await say('4'); await shot('4-finish') }
await b.close(); console.log('done')
