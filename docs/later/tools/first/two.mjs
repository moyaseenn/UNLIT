// node .cache/two.mjs <out> <w> <h> <cases: door,ahead>   two players at one door, seen from one of them. The other one ("Mia") is a real body that follows the same keys, told to the game the way her laptop would tell it
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
import { eyes, follow, T } from './walker.mjs'
const [out, W, H, cases = 'door,ahead'] = process.argv.slice(2), port = process.env.PORT4 || 4180; mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
for (const name of cases.split(',')) {
  const x = await b.newContext({ viewport: { width: +W, height: +H } }), p = await x.newPage()
  p.on('pageerror', e => console.log('ERROR', String(e.stack || e).slice(0, 400))); p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 200)) })
  try {
    const id = '65-names', level = 0
    await p.goto(`http://127.0.0.1:${port}/?full&film&at=${id}`, { timeout: 180000, waitUntil: 'commit' }); await p.waitForFunction('window.tick && window.game?.world?.island && !window.game.scene', null, { timeout: 240000 }); await p.waitForTimeout(800)
    await p.evaluate(async ([id, level]) => {
      const g = game, w = g.world, t = g.together, { places } = await import('/src/content/town/all.ts'), { specOf } = await import('/src/stage/spec.ts'), { shapeOf } = await import('/src/world/shape.ts'), { Body } = await import('/src/move/body.ts'), { way, press } = await import('/src/game/ahead.ts'), { spots } = await import('/src/world/shot.ts')
      const i = w.island.lots.findIndex(l => l.id === id), l = w.lot(i), flip = w.island.lots[i].flip, sign = async n => { const s = await specOf(places.get(id), ['floor0', 'floor1', 'floor2', 'beacon'][n]), want = s.task.checks[0]?.want; return shapeOf(typeof want === 'string' ? want : JSON.stringify(want ?? n + 1), true) }
      for (const k of ['opening', 'name', 'door']) g.book.see(k)
      for (let n = 0; n < level; n++) { const a = w.answer(i, n), q = await sign(n); a.keep(q); g.book.win(id, n, q) } if (level) w.light(i, level); w.settle()
      window.__t = 1
      const peer = { id: 'zz', name: 'Mia', since: -1e5, away: false, look: { coat: 'blue' } }, link = { code: 'x', me: 'aa', peers: () => [peer], state: () => 'together', trouble: () => null, clock: () => window.__t * 1000, offset: () => 0, send: () => {}, leave() {}, hello() {}, on() {}, onPeer() {} }
      t.link = link; t.chosen = true; t.rooms.set('x', link); t.met(peer)
      const mia = window.mia = { b: new Body(), w: 0, keys: null, goal: null, wins: async n => t.share({ b: id, c: n, a: await sign(n) }), end: n => { const [x, y] = spots(n, flip).you ?? spots(n, flip).owner; return { x: l.s + x, y: l.y + y } } }
      const NONE = { left: false, right: false, up: false, down: false, jump: false }; let sent = 0, late = 0, shown = '', up = 0, aim = 0, to = null, hops = null, last = null, asked = -1, keys = NONE
      mia.put = (x, y) => mia.b.put(l.s + x, l.y + y)
      g.each(dt => { // she walks by herself: to her goal over the same letters, or stands
        const b = mia.b, all = w.ground.ledges(b.x, 9)
        if (!mia.goal) keys = NONE; else if (b.on) {
          if (b.on !== last || window.__t - asked > 0.2) { last = b.on; asked = window.__t; hops = way(all, { x: b.x, y: b.y, on: b.on }, mia.goal, w.rides(i)) }
          if (up <= 0) to = null
          if (!hops || !hops.length) { const d = mia.goal.x - b.x; keys = Math.abs(d) < 0.3 ? NONE : { ...NONE, right: d > 0, left: d < 0 }; if (hops && Math.abs(d) < 0.3) mia.goal = null }
          else { const h = hops[0], s = press(h, b).join(' '); if (s === shown) late = 0; else if ((late += dt) > 0.2) { shown = s; late = 0; keys = { ...NONE, left: s.includes('←'), right: s.includes('→'), down: s.includes('↓'), jump: s.includes('space') }; if (keys.jump) { up = 0.35; to = h.b } } }
        } else if (to && (aim += dt) > 0.1) { aim = 0; keys = { ...keys, right: b.x < to.x0 + 0.1, left: b.x > to.x1 - 0.1 } }
        if (up > 0 && (up -= dt) <= 0) { keys = { ...keys, jump: false }; shown = '' }
        b.move(dt, keys, w.ground)
        if ((sent += dt) > 0.095) { sent = 0; t.theirs = t.moved({ i: 0, w: mia.w }); t.friend.hear(window.__t * 1000, [b.x, b.y, b.face, b.on ? 0 : 1]) }
      })
    }, [id, level])
    let k = 0, t = 0; const shot = async what => p.screenshot({ path: `${out}/${name}-${String(k++).padStart(3, '0')}-${what}-${t.toFixed(1)}.jpg`, quality: 86, type: 'jpeg' }), go = async (n, every = 6, what = 'x') => { for (let i = 0; i < n; i += every) { await T(p, every); t += every / 60; await shot(what) } }
    if (name === 'door') {
      await p.evaluate(() => { mia.put(3.45, 0); mia.b.face = 1; mia.w = 0 }); await T(p, 60)
      await p.keyboard.down('ArrowRight'); await go(66, 12, 'comes'); await p.keyboard.up('ArrowRight'); await go(48, 12, 'beside'); console.log(name, 'beside her', JSON.stringify(await eyes(p)))
      await p.evaluate(() => { mia.w = 1 }); await go(60, 20, 'writing'); await p.evaluate(() => { mia.w = 0; return mia.wins(0) }); await go(90, 10, 'lit')
      await p.evaluate(() => { mia.goal = mia.end(1) }); await go(150, 10, 'she-goes'); console.log(name, 'she goes', JSON.stringify(await eyes(p)))
      for (let i = 0; i < 40 && (await p.evaluate(() => game.guide.climbs)); i++) { await go(20, 20, 'owner') }
      const r = await follow(p, { most: 3, until: e => !!e.door && e.on && e.y > 3, every: async n => { t += 0.05; if (n % 12 === 0) await shot('walk') } }); await shot('there'); console.log(name, r.ok ? 'GETS THERE' : 'NEVER THERE', r.seconds, 's,', r.none, 's without a key,', r.past.join('  '), JSON.stringify(r.e))
      await go(60, 12, 'both-up'); await p.keyboard.press('Enter'); await go(90, 15, 'opens'); console.log(name, 'opens', JSON.stringify(await p.evaluate(() => ({ busy: game.busy, writing: game.writing ?? null }))))
    } else {
      // she has lit the whole house already, and I'm at my third program
      await p.evaluate(async id => {
        const g = game, w = g.world, i = w.island.lots.findIndex(l => l.id === id), l = w.lot(i), { spots } = await import('/src/world/shot.ts'), flip = w.island.lots[i].flip
        for (let n = 0; n < 4; n++) await mia.wins(n); g.book.win(id, 0, g.book.answers(id)[0]); g.book.win(id, 1, g.book.answers(id)[1]); const [x, y] = spots(2, flip).you; w.put(l.s + x, l.y + y); mia.b.put(l.s + 9, l.y); w.settle()
      }, id); await T(p, 150); await shot('mine'); console.log(name, 'at my third', JSON.stringify(await eyes(p)))
      await p.evaluate(id => { const g = game, i = g.world.island.lots.findIndex(l => l.id === id); g.book.win(id, 2, g.book.answers(id)[2]); g.doorstep.up(i, 3) }, id)
      for (let n = 0; n < 60 && (await p.evaluate(() => game.guide.climbs)); n++) await go(20, 20, 'owner')
      const r = await follow(p, { most: 25, until: e => !!e.door && e.on && e.y > 9, every: async n => { t += 0.05; if (n % 12 === 0) await shot('walk') } }); await shot('there'); console.log(name, r.ok ? 'GETS THERE' : 'NEVER THERE', r.seconds, 's,', r.none, 's without a key,', r.past.join('  '), JSON.stringify(r.e))
      await p.evaluate(id => { const g = game, i = g.world.island.lots.findIndex(l => l.id === id); g.book.win(id, 3, g.book.answers(id)[3]); void g.doorstep.thanks(i) }, id); let says = '', key = ''
      for (let i = 0; i < 80; i++) { await T(p, 15); t += 0.25; const e = await eyes(p); if (i % 3 === 0 || e.says !== says || e.key !== key) await shot(e.key ? 'key' : e.says ? 'says' : 'after'); if (e.says !== says || e.key !== key) console.log(name, `${t.toFixed(1)} s`, JSON.stringify({ says: e.says, key: e.key, who: e.who, scene: e.scene })); says = e.says; key = e.key }
    }
  } catch (e) { console.log(name, 'STOPPED', String(e.message).slice(0, 300)) }
  await x.close()
}
await b.close(); console.log('done')
