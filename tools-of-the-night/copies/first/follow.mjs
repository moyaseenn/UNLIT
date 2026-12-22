// Does the way up work? Plays light after light with a fresh book and real keys: solves it, lets the owner go ahead,
// climbs after them, rides what lifts, and presses Enter at the next light. OK, or STUCK with everything that was measured.
//   node tools/watch/climb.mjs [--at 65-strings,65-names] [--floors 0,1,2] [--url http://127.0.0.1:4176] [--shots .cache/climb]
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
const T = process.cwd() + '/tools/watch/', arg = (name, or) => { const i = process.argv.indexOf('--' + name); return i < 0 ? or : process.argv[i + 1] }
const TEN = '65-strings,65-names,65-variables,65-first,65-booleans,65-conditions,65-sequences,65-loops,65-functions,65-types'
const D = join(arg('shots', '.cache/climb'), '/'), url = arg('url', 'http://127.0.0.1:4176'); mkdirSync(D, { recursive: true })
async function play(b, job) {
  const out = [], console = { log: (...a) => out.push(a.join(' ')) }
  const [id, f = '0'] = job.split(':'), floor = +f, x = await b.newContext({ viewport: { width: 1366, height: 768 } }), p = await x.newPage(), errors = []
  p.on('pageerror', e => errors.push(e.message.slice(0, 200))); await p.addInitScript({ path: T + 'clock.js' }); await p.addInitScript(() => { if (!localStorage.__fresh) { localStorage.clear(); localStorage.__fresh = 1 } })
  try {
    await p.goto(`${url}/?film&at=${id}`, { timeout: 180000 }); await p.waitForFunction(() => window.tick && window.game && !window.game.scene, null, { timeout: 180000 }); await p.waitForTimeout(1200)
    const told = await p.evaluate(async ([id, floor]) => {
      const g = game, i = g.world.island.lots.findIndex(l => l.id === id), l = g.world.lot(i), flip = g.world.island.lots[i].flip
      const { places } = await import('/src/content/town/all.ts'), { specOf } = await import('/src/stage/spec.ts'), { shapeOf } = await import('/src/world/shape.ts'), ahead = await import('/src/game/ahead.ts'), shot = await import('/src/world/shot.ts')
      for (let n = 0; n < floor; n++) { const s = await specOf(places.get(id), ['floor0', 'floor1', 'floor2'][n]); const want = s.task.checks[0]?.want; const a = g.world.answer(i, n); a.keep(shapeOf(typeof want === 'string' ? want : JSON.stringify(want ?? n + 1), true)); g.book.win(id, n, a.shown, s.answers[0]) }
      if (floor) g.world.light(i, floor); g.world.settle()
      const s = await specOf(places.get(id), ['floor0', 'floor1', 'floor2', 'beacon'][floor]); g.book.keep(s.id, s.starter)
      g.world.put(l.s + [3.45, 3.75, -3.75, 1.9][floor] * flip, l.y + floor * 3.6)
      window.lift = { i, way: ahead.way, end: () => { const [sx, sy] = shot.spots(floor + 1, flip).you ?? shot.spots(floor + 1, flip).owner; return { x: l.s + sx, y: l.y + (floor + 1) * 3.6 } } }
    let parts = null
      if (s.holes) { if (s.any) parts = s.holes.map(() => null); else { const q = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), rows = s.starter.split('\n').map((t, n) => { let at = 0, re = ''; for (const h of s.holes.filter(h => h.line === n + 1)) { re += q(t.slice(at, h.c0)) + '([^\\n]*?)'; at = h.c1 } return re + q(t.slice(at)) }); parts = s.answers.map(a => new RegExp(`^${rows.join('\\n')}\\s*$`).exec(a.trimEnd())).find(Boolean)?.slice(1) ?? null } }
      return { answer: s.answers[0], parts, any: s.any ?? null }
    }, [id, floor])
    await p.evaluate(() => { game.world.every = 1e9; film.start() }); const tick = (k = 1) => p.evaluate(k => { const w = game.world; w.every = k; w.drawn = 1; film.tick(k) }, k), shot = async n => { await tick(1); await p.screenshot({ path: `${D}${id}-${floor}-${n}.jpg`, type: 'jpeg', quality: 80 }) }
    await tick(30); await p.keyboard.press('Enter'); let done = false
    for (let k = 0; k < 900 && !done; k++) {
      const s = await p.evaluate(() => ({ keys: game.stage.el.querySelector('.keys')?.textContent ?? '', cards: game.stage.el.querySelectorAll('.tickets:not(.done) .ticket').length }))
      if (/Climb it/.test(s.keys)) { await tick(30); await p.keyboard.press('Enter'); done = true } else if (/Go on|Try that/.test(s.keys)) { await tick(20); await p.keyboard.press('Enter'); await tick(6) }
      else if (/Light it|Next gap/.test(s.keys) && !told.wrote) { told.wrote = true; await tick(20); if (told.parts) { for (const [q, w] of told.parts.entries()) { if (q) { await p.keyboard.press('Tab'); await tick(3) } await p.keyboard.type(w ?? 'HELLO'); await tick(3) } } else await p.evaluate(a => { const e = game.stage.editor; e.write(a); e.focus() }, told.answer)
        await tick(20); const how = await p.evaluate(() => game.stage.el.querySelector('.keys')?.textContent ?? ''); await p.keyboard.press(/⌘/.test(how) ? 'Meta+Enter' : 'Enter'); await tick(6) } else await tick(12)
    }
    if (!done) { console.log(job, 'NEVER LIT', JSON.stringify(await p.evaluate(() => game.stage.el.querySelector('.keys')?.textContent))); await x.close(); return out.join('\n') }
    for (let k = 0; k < 6 && (await p.evaluate(() => game.busy)); k++) { await tick(50); if (await p.evaluate(() => game.busy)) await p.keyboard.press('Enter') }
    await tick(4)
    const look = () => p.evaluate(() => { const w = game.world, b = w.body, q = lift, o = w.places[q.i].owner, l = w.lot(q.i), r = w.rides(q.i), end = q.end(), hops = q.way(w.ground.ledges(b.x, 9), { x: b.x, y: b.y }, end, r), h = hops?.[0]
      const on = b.on && r.findIndex(z => z.ledge === b.on)
      return { busy: game.busy, x: +(b.x - l.s).toFixed(2), y: +(b.y - l.y).toFixed(2), on: b.on?.id ?? null, ride: on === null ? -1 : on, rider: w.rider?.id ?? null, lifts: r.map(z => [+(z.y0 - l.y).toFixed(2), +(z.ledge.y - l.y).toFixed(2), +(z.y1 - l.y).toFixed(2)]).slice(0, 2), owner: [+(o.along - l.s).toFixed(2), +(o.at.y - l.y).toFixed(2)], climbs: game.guide.climbs, hop: h ? { left: +(h.from.x - b.x).toFixed(2), up: +(h.from.y - b.y).toFixed(2), dir: Math.sign(h.to.x - h.from.x), on: !!h.on } : hops ? 'there' : 'no way', end: [+(end.x - l.s).toFixed(2), +(end.y - l.y).toFixed(2)], door: !!game.hints.box('door')?.width } })
    let s = await look(), t = 0, high = 0, log = [`start ${JSON.stringify(s)}`]
    // the owner goes first
    for (; t < 60 * 14 && (await look()).climbs; t += 12) { await tick(12); const q = await look(); high = Math.max(high, ...q.lifts.map(z => z[1] - z[0])) }
    s = await look(); log.push(`owner ${(t / 60).toFixed(1)} s, lift went up ${high.toFixed(2)}, ${JSON.stringify(s)}`); await shot('1-owner-up')
    const keys = new Set(), hold = async k => { for (const q of [...keys]) if (!k.includes(q)) { keys.delete(q); await p.keyboard.up(q) } for (const q of k) if (!keys.has(q)) { keys.add(q); await p.keyboard.down(q) } }
    let rode = 0, hops = 0, shown = '', late = 0, up = 0, to = null, aim = 0, none = 0; const past = []
    await p.evaluate(() => { const b = game.book, was = b.seen.bind(b); b.seen = k => (k === 'climb' ? false : was(k)) })
    // somebody new: does what the key over her head says, a quarter of a second late, stops at edges, looks where she lands
    const eyes = () => p.evaluate(() => { const g = game, w = g.world, b = w.body, h = g.hints.list.get('way'), hop = g.guide.asked?.hops?.[0], near = w.ground.ledges(b.x, 9).filter(l => l.lit || l.stone), L = w.lot(lift.i)
      const holds = d => near.some(l => b.x + d > l.x0 - 0.3 && b.x + d < l.x1 + 0.3 && Math.abs((l.y1 === undefined ? l.y : l.y + (l.y1 - l.y) * Math.max(0, Math.min(1, (b.x + d - l.x0) / (l.x1 - l.x0)))) - b.y) < 0.4)
      return { x: b.x, y: b.y - L.y, rx: +(b.x - L.s).toFixed(2), on: b.on?.id ?? null, key: h?.on ? h.el.dataset.is.split('|')[0].split('+').join(' ') : '', to: hop ? { x0: hop.b.x0, x1: hop.b.x1, y: hop.to.y, from: hop.from.y } : null, right: holds(0.7), left: holds(-0.7), door: !!g.hints.box('door')?.width, near: Math.hypot(w.places[lift.i].owner.along - b.x, w.places[lift.i].owner.at.y - b.y) } })
    let held = { arrow: '', jump: false, down: false }; const press = async n => { if (n.arrow !== held.arrow) { if (held.arrow) await p.keyboard.up(held.arrow); if (n.arrow) await p.keyboard.down(n.arrow) } if (n.down !== held.down) await p.keyboard[n.down ? 'down' : 'up']('ArrowDown'); if (n.jump !== held.jump) await p.keyboard[n.jump ? 'down' : 'up']('Space'); held = n }
    for (t = 0; t < 60 * 30; t += 3) {
      const e = await eyes(); s = e
      if (e.on && (e.door || (/^t/.test(e.on) && e.near < 2.9 && Math.abs(e.y - (floor + 1) * 3.6) < 0.4))) { s = { ...e, hop: 'there' }; break }
      if (e.on) {
        if (up <= 0) to = null
        if (e.key === shown) late = 0; else if ((late += 3) > 15) { shown = e.key; late = 0; past.push(`${shown || 'nothing'}@${e.rx},${e.y.toFixed(1)}`); await press({ arrow: shown.includes('→') ? 'ArrowRight' : shown.includes('←') ? 'ArrowLeft' : '', jump: shown.includes('space'), down: shown.includes('↓') }); if (shown.includes('space')) { up = 12; to = e.to; hops++; await shot(`key-${String(hops).padStart(2, '0')}`) } }
        if (!e.key) none += 3
        const d = held.arrow === 'ArrowRight' ? 1 : held.arrow === 'ArrowLeft' ? -1 : 0
        if (d && up <= 0 && e.to && e.to.y > e.to.from - 0.4 && !(d > 0 ? e.right : e.left)) { await press({ ...held, arrow: '' }); shown = '' }
        else if (d && up <= 0 && e.to && e.to.y > e.to.from + 0.4 && e.to.x1 - e.to.x0 < 1 && Math.abs((e.to.x0 + e.to.x1) / 2 - e.x) < 0.4) { await press({ ...held, arrow: '' }); shown = '' }
      } else if (to && (aim += 3) > 6) { aim = 0; await press({ ...held, arrow: e.x < to.x0 + 0.1 ? 'ArrowRight' : e.x > to.x1 - 0.1 ? 'ArrowLeft' : '' }) }
      if (up > 0 && (up -= 3) <= 0) { await press({ ...held, jump: false, down: false }); shown = '' }
      await tick(3)
    }
    await press({ arrow: '', jump: false, down: false }); log.push(`keys ${past.join('  ')}  (${(none / 60).toFixed(1)} s without a key)`)
    await hold([]); log.push(`she ${(t / 60).toFixed(1)} s, ${hops} hops, rode ${rode.toFixed(2)}, ${JSON.stringify(s)}`); await shot('2-she-up')
    await tick(30); await p.keyboard.press('Enter'); await tick(60); const next = await p.evaluate(() => ({ busy: game.busy, writing: game.writing })); await tick(120); await shot('3-next')
    log.push(`next light opens: ${JSON.stringify(next)}`); console.log(job, s.hop === 'there' && next.busy && next.writing?.climb === floor + 1 ? 'OK' : 'STUCK', '\n  ' + log.join('\n  '), errors.length ? '\n  ERRORS ' + errors.slice(0, 3).join(' | ') : '')
  } catch (e) { console.log(job, 'STOPPED', e.message.slice(0, 300), errors.slice(0, 3).join(' | ')) }
  await x.close(); return out.join('\n')
}
let bad = 0
for (const id of arg('at', TEN).split(',')) {
  // a new browser for each house, so the others in line for one get their turn in between
  const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
  for (const floor of arg('floors', '0,1,2').split(',')) { const said = await play(b, `${id}:${floor}`); if (!/ OK/.test(said.split('\n')[0])) bad++; console.log(said) }
  await b.close()
}
console.log(bad ? `${bad} STUCK` : 'every way up works'); process.exit(bad ? 1 : 0)
