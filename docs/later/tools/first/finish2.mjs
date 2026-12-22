// node .cache/finish2.mjs <out> <w> <h> <house:floor> <word>   both write at one board, on the very same spot, and the first one's word lights the floor: is the other one in the picture, and in front of nothing?
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
const [out, W, H, spec = '65-strings:0', word = 'moon'] = process.argv.slice(2), port = process.env.PORT4 || 4180, [id, floor] = spec.split(':'); mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), x = await b.newContext({ viewport: { width: +W, height: +H } })
let k = 0
for (const [who, side, from] of [['Mo', -1, -2.2], ['Mia', 1, 1.5]]) {
  const p = await x.newPage(); p.on('pageerror', e => console.log('ERROR', String(e.stack || e).slice(0, 400)))
  await p.goto(`http://127.0.0.1:${port}/?full&film&at=${id}`, { timeout: 180000, waitUntil: 'commit' }); await p.waitForFunction('window.tick && window.game?.world?.island && !window.game.scene', null, { timeout: 240000 }); await p.waitForTimeout(600)
  await p.evaluate(async ([id, n, who, side, from]) => {
    const g = game, w = g.world, t = g.together, { spots } = await import('/src/world/shot.ts'), i = w.island.lots.findIndex(l => l.id === id), l = w.lot(i), s = spots(n, w.island.lots[i].flip)
    for (const k of ['opening', 'name', 'door']) g.book.see(k)
    const ink = w.ink, draw = ink.render.bind(ink); window.__draw = true; ink.render = (...a) => (window.__draw ? draw(...a) : undefined)
    window.__t = 1; performance.now = () => window.__t * 1000; t.clock = performance.now()
    const other = who === 'Mo' ? 'Mia' : 'Mo', peer = { id: side < 0 ? 'zz' : 'aa', name: other, since: -1e5, away: false, look: { coat: who === 'Mo' ? 'blue' : 'red' } }, link = { code: 'x', me: side < 0 ? 'aa' : 'zz', peers: () => [peer], state: () => 'together', trouble: () => null, clock: () => window.__t * 1000, offset: () => 0, send: () => {}, leave() {}, hello() {}, on() {}, onPeer() {} }
    sessionStorage.setItem('unlit/coat', who === 'Mo' ? 'red' : 'blue'); t.link = link; t.chosen = true; t.rooms.set('x', link); t.coats = () => (who === 'Mo' ? ['red', 'blue'] : ['blue', 'red']); t.met(peer)
    const m = window.other = { x: l.s + from, y: l.y + s.you[1], face: 1, w: 0 }; let sent = 0; Object.assign(window, { i, l, spot: s })
    g.each(dt => { if ((sent += dt) > 0.095) { sent = 0; t.theirs = { i: 0, w: m.w }; t.friend.hear(window.__t * 1000, [m.x, m.y, m.face, 0]) } })
    w.put(l.s + s.you[0], l.y + s.you[1]); w.settle(); g.guide.stop()
    window.look2 = () => { const f = t.friend; A = f.kid.group.position.clone(); A.y += 1; const q = A.project(w.camera); return { me: +(w.body.x - l.s).toFixed(2), other: f.s === null ? null : +(f.s - l.s).toFixed(2), at: +((q.x + 1) / 2).toFixed(3), lane: +f.lane.toFixed(2), busy: g.busy, view: w.shot.view ?? '', keys: [...document.querySelectorAll('.cap')].filter(e => e.checkVisibility?.({ visibilityProperty: true })).map(e => e.parentElement.textContent).join(' | ') } }
  }, [id, +floor, who, side, from])
  let t = 0; const T = async n => { for (let left = n; left > 0; left -= 6) { const m = Math.min(6, left); await p.evaluate(m => { for (let i = 0; i < m; i++) { window.__t += 1 / 60; window.__draw = i === m - 1; window.tick(1 / 60) } }, m); await p.waitForTimeout(4) } t += n / 60 }
  const shot = async what => p.screenshot({ path: `${out}/${String(k++).padStart(2, '0')}-${who}-${what}-${t.toFixed(1)}.jpg`, quality: 86, type: 'jpeg' }), say = async what => console.log(who, what, t.toFixed(1), JSON.stringify(await p.evaluate(() => look2())))
  await T(60); await p.keyboard.press('Enter'); await p.waitForTimeout(400); await T(40); await p.evaluate(() => { other.x = l.s + spot.you[0]; other.w = 1 }) // the other one opens the same door
  for (let q = 0; q < 12; q++) { await T(40); const s = await p.evaluate(() => look2()); if (s.keys.includes('Light it')) break; await p.keyboard.press('Enter'); await p.waitForTimeout(120) }
  await T(60); await say('writes'); await shot('writes')
  await p.keyboard.type(word); await T(20); await p.keyboard.press('Enter'); for (let q = 0; q < 34; q++) { await p.waitForTimeout(60); await T(30); const s = await p.evaluate(() => look2()); if (q % 6 === 5) { await say('runs'); await shot('runs') } if (s.view === 'house') break }
  for (let q = 0; q < 4; q++) { await T(40); await say('finish'); await shot('finish') }
  await p.close()
}
await b.close(); console.log('done')
