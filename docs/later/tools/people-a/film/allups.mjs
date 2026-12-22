// Every owner of the ten goes up to every floor, in one single page and without pictures. For each: how long, whether they arrive, the biggest jump of their head
// between two pictures, how close the lantern's paper or they themselves come to a letter, and whether anything of the ride is left over afterwards.
//   node allups.mjs [house,house…|all]   (URL, default 4174; ISLAND=deepwick sails there first; all: every house of that island)
import { chromium } from '/Users/yaseenmo/Developer/unlit-try/live/people-a/node_modules/playwright/index.mjs'
let TEN = (process.argv[2] || '65-strings,65-names,65-variables,65-first,65-booleans,65-conditions,65-sequences,65-loops,65-functions,65-types').split(','), base = process.env.URL || 'http://127.0.0.1:4174/'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 640, height: 400 } }), errors = []
p.on('pageerror', e => errors.push(e.message.slice(0, 200))); p.setDefaultTimeout(180000)
await p.goto(`${base}?film&at=65-strings`, { timeout: 180000 }); await p.waitForFunction(() => window.tick && window.game && !window.game.scene, null, { timeout: 180000 }); await p.waitForTimeout(1500)
if (process.env.ISLAND) { await p.evaluate(async id => { game.sail(id); for (let k = 0; k < 400 && game.world.island.id !== id; k++) { tick(1 / 30); await new Promise(f => setTimeout(f, 100)) } for (let k = 0; k < 60; k++) { tick(1 / 30); await new Promise(f => setTimeout(f, 30)) } }, process.env.ISLAND) }
if (TEN[0] === 'all') { const ids = await p.evaluate(async () => { const { places } = await import('/src/content/town/all.ts'); return game.world.island.lots.filter(l => l.kind === 'house' && places.has(l.id)).map(l => l.id) }); console.log(await p.evaluate(() => game.world.island.id), ids.length, 'houses'); TEN = ids.slice(Number(process.env.FROM) || 0) }
let bad = 0
for (const id of TEN) for (const floor of (process.env.FLOORS || '0,1,2').split(',').map(Number)) {
  const r = await p.evaluate(async ([id, floor, debug]) => {
    const g = game, w = g.world, i = w.island.lots.findIndex(l => l.id === id), l = w.lot(i), flip = w.island.lots[i].flip, { places } = await import('/src/content/town/all.ts'), { specOf } = await import('/src/stage/spec.ts'), { shapeOf } = await import('/src/world/shape.ts'), { spots } = await import('/src/world/shot.ts')
    w.every = 1e9; const you = spots(floor, flip).you, s0 = spots(floor, flip).owner; w.put(l.s + you[0], l.y + you[1]); w.raiseLot(i); for (let k = 0; k < 40 && !w.places[i]?.owner; k++) { tick(1 / 30); await new Promise(f => setTimeout(f, 60)) }
    const o = w.places[i].owner, s = await specOf(places.get(id), ['floor0', 'floor1', 'floor2'][floor]), want = s.task.checks[0]?.want; g.guide.stop(); w.climbs = undefined
    const a = w.answer(i, floor); a.keep(shapeOf(typeof want === 'string' ? want : JSON.stringify(want ?? floor + 1), true)); g.book.win(id, floor, a.shown, s.answers[0]); w.light(i, floor + 1); w.settle(); w.stand(o, l, ...s0); for (let k = 0; k < 12; k++) tick(1 / 30)
    w.stand(o, l, ...s0); const z = spots(floor + 1, flip).owner, lamps = w.places[i].notes.lamps.length, letters = w.ground.ledges(l.s, 9).filter(q => /^a\\d+\\./.test(q.id)); g.guide.lead(i, floor + 1, { say: '' }); let t = 0, was = null, jump = 0, at = 0, climbed = 0
    const kind = g.guide.going?.constructor?.name ?? 'none', rows = debug ? [] : null
    for (; t < 14 && g.guide.going; t += 1 / 30) { tick(1 / 30); const h = o.self.middle; if (was) { const d = Math.hypot(h[0] - was[0], h[1] - was[1], h[2] - was[2]); if (d > jump) { jump = d; at = t } } was = [...h]; if (rows) { const c = g.guide.going, f = n => +n.toFixed(2); rows.push([f(t), c?.state, c?.k, c?.how, c?.front ? 'front' : '', 'at', f(o.along - l.s), f(o.at.y - l.y), f(o.out), 'head', f(h[0] - l.s), f(h[1] - l.y)].join(' ')) } if (o.pose === 'climb') climbed += 1 / 30 }
    const end = [+(o.along - l.s - z[0]).toFixed(2), +(o.at.y - l.y - z[1]).toFixed(2)]; for (let k = 0; k < 75; k++) tick(1 / 30)
    return { who: o.who?.name ?? '', kind, t: +t.toFixed(2), climbed: +climbed.toFixed(2), jump: +jump.toFixed(2), at: +at.toFixed(2), end, left: w.places[i].notes.lamps.length - lamps, letters: letters.length, rows: rows?.slice(Math.max(0, Math.round(at * 30) - 8), Math.round(at * 30) + 9) }
  }, [id, floor, !!process.env.DEBUG]).catch(e => ({ error: e.message.slice(0, 200) }))
  const ok = !r.error && r.kind !== 'none' && Math.abs(r.end[0]) < 0.1 && Math.abs(r.end[1]) < 0.1 && r.left <= 1 && r.t < 8 && r.jump < 0.5; if (!ok) bad++
  const { rows, ...short } = r; console.log(ok ? 'ok ' : 'NO ', `${id}:${floor}`, JSON.stringify(short)); if (rows) console.log(rows.join('\n'))
}
await b.close(); console.log(errors.length ? 'ERRORS ' + [...new Set(errors)].slice(0, 3).join(' | ') : 'no errors', bad ? `${bad} not good` : 'all of them get up')
