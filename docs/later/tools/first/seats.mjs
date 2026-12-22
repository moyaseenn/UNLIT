// node .cache/seats.mjs <out> <w> <h> <65-strings:1,65-names:2,…>   two at one board. A: she's writing there already, I come and press Enter. B: I'm writing, she comes, and later goes on. Pictures of both, and how far apart everybody is
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
const [out, W, H, list = '65-strings:1'] = process.argv.slice(2), port = process.env.PORT4 || 4180; mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
for (const item of list.split(',')) {
  const [id, c] = item.split(':'), climb = +c, name = `${id.slice(3)}-${climb}`
  const x = await b.newContext({ viewport: { width: +W, height: +H } }), p = await x.newPage()
  p.on('pageerror', e => console.log(name, 'ERROR', String(e.stack || e).slice(0, 400))); p.on('console', m => { if (m.type() === 'error') console.log(name, 'CONSOLE', m.text().slice(0, 200)) })
  try {
    await p.goto(`http://127.0.0.1:${port}/?full&film&at=${id}`, { timeout: 180000, waitUntil: 'commit' }); await p.waitForFunction('window.tick && window.game?.world?.island && !window.game.scene', null, { timeout: 240000 }); await p.waitForTimeout(600)
    await p.evaluate(async ([id, climb]) => {
      const g = game, w = g.world, t = g.together, { places } = await import('/src/content/town/all.ts'), { specOf } = await import('/src/stage/spec.ts'), { shapeOf } = await import('/src/world/shape.ts'), { spots } = await import('/src/world/shot.ts')
      const i = w.island.lots.findIndex(l => l.id === id), l = w.lot(i), flip = w.island.lots[i].flip, sign = async n => { const s = await specOf(places.get(id), ['floor0', 'floor1', 'floor2', 'beacon'][n]), want = s.task.checks[0]?.want; return shapeOf(typeof want === 'string' ? want : JSON.stringify(want ?? ''), typeof want === 'string') }
      for (const k of ['opening', 'name', 'door']) g.book.see(k)
      for (let n = 0; n < climb; n++) { const a = w.answer(i, n), q = await sign(n); a.keep(q); g.book.win(id, n, q) } if (climb) w.light(i, climb); w.settle()
      const ink = w.ink, draw = ink.render.bind(ink); window.__draw = true; ink.render = (...a) => (window.__draw ? draw(...a) : undefined)
      window.__t = 1; performance.now = () => window.__t * 1000; t.clock = performance.now()
      const peer = { id: 'zz', name: 'Mia', since: -1e5, away: false, look: { coat: 'blue' } }, link = { code: 'x', me: 'aa', peers: () => [peer], state: () => 'together', trouble: () => null, clock: () => window.__t * 1000, offset: () => 0, send: () => {}, leave() {}, hello() {}, on() {}, onPeer() {} }
      t.link = link; t.chosen = true; t.rooms.set('x', link); t.met(peer)
      const { owner, you } = spots(climb, flip), mia = window.mia = { x: l.s + you[0], y: l.y + you[1], to: l.s + you[0], face: 1, w: 1 }; let sent = 0; window.spot = l.s + you[0]; window.ends = w.ground.ledges(window.spot, 0.1).filter(q => (q.lit || q.stone) && Math.abs(q.y - mia.y) < 0.2).map(q => [q.x0 - l.s, q.x1 - l.s])
      g.each(dt => { const d = mia.to - mia.x, v = Math.max(-6.5 * dt, Math.min(6.5 * dt, d)); mia.x += v; if (Math.abs(v) > 1e-4) mia.face = Math.sign(v); if ((sent += dt) > 0.095) { sent = 0; t.theirs = { i: 0, w: mia.w }; t.friend.hear(window.__t * 1000, [mia.x, mia.y, mia.face, 0]) } })
      window.look2 = () => { const k = t.friend, s = k.s, o = w.places[i].owner; return { me: +(w.body.x - l.s).toFixed(2), her: s === null ? null : +(s - l.s).toFixed(2), real: +(mia.x - l.s).toFixed(2), owner: +(o.along - l.s).toFixed(2), walks: +k.walks.toFixed(2), lamp: +((k.kid.light.x - k.kid.group.position.x)).toFixed(2), busy: g.busy, ends: window.ends } }
    }, [id, climb])
    let t = 0, k = 0; const T = async n => { for (let left = n; left > 0; left -= 6) { const m = Math.min(6, left); await p.evaluate(m => { for (let i = 0; i < m; i++) { window.__t += 1 / 60; window.__draw = i === m - 1; window.tick(1 / 60) } }, m); await p.waitForTimeout(2) } t += n / 60 }, shot = async what => p.screenshot({ path: `${out}/${name}-${String(k++).padStart(2, '0')}-${what}-${t.toFixed(1)}.jpg`, quality: 86, type: 'jpeg' }), say = async what => console.log(name, what, t.toFixed(1), JSON.stringify(await p.evaluate(() => look2())))
    // A: she writes already. I come from the left end of the floor or from the street, and press Enter
    await p.evaluate(() => { const w = game.world, e = window.ends[0], l = window.spot; w.put(Math.max(l - 2.2, (e ? e[0] : -99) + w.lot(w.island.strip.lotAt(l).i).s + 0.4), mia.y); w.settle() }); await T(90); await shot('A-I-come'); await say('A I come')
    await p.keyboard.press('Enter'); for (let i = 0; i < 9; i++) { await T(12); await shot('A-enter'); if (i % 3 === 2) await say('A') } await T(60); await shot('A-stands'); await say('A stands')
    // and the small moths: they look for a seat on the wall behind her, sit there, and now and then one does something
    const flies = () => p.evaluate(() => { const w = game.world; return w.moths.own.map(m => { const q = w.project([m.x, m.y, m.z]); return { does: m.doing, act: m.act, x: Math.round(q.x), y: Math.round(q.y), size: +m.size.toFixed(2), shut: +m.folded.toFixed(2), deep: +m.deep.toFixed(2) } }) })
    for (let i = 0; i < 26; i++) { await T(i < 14 ? 18 : 60); await shot('M-moths'); if (i % 4 === 0) console.log(name, 'moths', t.toFixed(1), JSON.stringify(await flies())) }
    // B: she goes away and comes back while I write
    await p.evaluate(() => { mia.w = 0; mia.to = mia.x - 9; mia.y = mia.y }); await T(110); await p.evaluate(() => { mia.to = window.spot }); for (let i = 0; i < 9; i++) { await T(12); if (i > 2) await shot('B-comes') } await T(60); await shot('B-stands'); await say('B stands')
    // she stops writing: they shiver, take off one after the other and come along
    await p.keyboard.press('Escape'); await T(20); await p.keyboard.press('Escape'); for (let i = 0; i < 12; i++) { await T(14); await shot('C-goes'); if (i % 3 === 0) console.log(name, 'moths', t.toFixed(1), JSON.stringify(await flies())) }
  } catch (e) { console.log(name, 'STOPPED', String(e.message).slice(0, 300)) }
  await x.close()
}
await b.close(); console.log('done')
