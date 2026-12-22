// The way up after a light, seen from close by, picture by picture: the owner climbs from one floor to the next.
// :g behind a job films it with the game's own camera, from where a player stands after the light. TAIL: so many pictures more after they've arrived
//   node ups.mjs <out folder> <house:floor>[,…]        env URL, STEP (30ths of a second between two pictures, 3), FAR (metres, 3.8), SIZE
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const [out, jobs] = process.argv.slice(2), base = process.env.URL || 'http://127.0.0.1:4174/', step = +(process.env.STEP || 3), far = +(process.env.FAR || 3.8), tail = +(process.env.TAIL || 8), [W, H] = (process.env.SIZE || '380x440').split('x').map(Number); mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }); page.on('pageerror', e => console.log('ERR', e.message.slice(0, 300)))
await page.goto(`${base}?film&go&at=65-strings`, { waitUntil: 'domcontentloaded', timeout: 90000 }); await page.waitForFunction(() => window.tick && window.game, null, { timeout: 90000 })
for (const job of jobs.split(',')) {
  const [id, f, g] = job.split(':'), floor = +f, own = g === 'g', name = `${id}-${floor}${own ? '-game' : ''}`; await page.setViewportSize(own ? { width: 960, height: 600 } : { width: W, height: H })
  const told = await page.evaluate(async ([id, floor, own]) => {
    const g = game, w = g.world, i = w.island.lots.findIndex(l => l.id === id), l = w.lot(i), flip = w.island.lots[i].flip
    const { places } = await import('/src/content/town/all.ts'), { specOf } = await import('/src/stage/spec.ts'), { shapeOf } = await import('/src/world/shape.ts'), carried = await import('/src/game/carried.ts'), { spots } = await import('/src/world/shot.ts')
    g.guide.stop(); w.raiseLot(i); w.hush = -1; w.go({ k: 'walk' }, 0.001); w.put(l.s + 3.2 * flip, l.y); for (let k = 0; k < 40; k++) tick(1 / 30)
    for (let n = 0; n <= floor; n++) { const s = await specOf(places.get(id), ['floor0', 'floor1', 'floor2'][n]), want = s.task.checks[0]?.want; w.answer(i, n).keep(shapeOf(typeof want === 'string' ? want : JSON.stringify(want ?? n + 1), true)) }
    const was = w.climbs; w.climbs = () => true; w.light(i, floor + 1); w.settle(); for (let k = 0; k < 50; k++) tick(1 / 30)
    const o = w.places[i].owner, a = spots(floor, flip).owner, z = spots(floor + 1, flip).owner; g.guide.stop(); w.led.add(o); w.stand(o, l, a[0], a[1], a[2])
    const end = { x: l.s + z[0], y: l.y + z[1] }; const you = spots(floor, flip).you; if (own) { w.put(l.s + you[0], l.y + you[1]); w.go({ k: 'walk' }, 0.001) } else w.put(l.s + (z[0] > 0 ? -4 : 4), l.y); for (const e of document.querySelectorAll('.hint, .hints')) e.style.display = 'none'; w.climbs = was; g.guide.stop(); const t0 = performance.now(); g.guide.lead(i, floor + 1, { say: 'Up here.', again: 'Up here.' }); window.leadMs = performance.now() - t0; const c = g.guide.going; if (!c) return 'no way'; window.up = { c, o, l, w, over: false, t: 0 }
    window.view = far => { const { o, l, w } = window.up, x = o.along - l.s, y = o.at.y - l.y, v = p => { const q = w.now.eye.clone(); q.set(...p); return q }; w.go({ k: 'still', pose: { eye: v(w.out(l, x + 0.25, y + (o.slow ? 1.5 : 1.0), o.out + (o.slow ? far * 1.75 : far))), look: v(w.out(l, x, y + (o.slow ? 1.35 : 0.72), o.out)), fov: 34 } }, 0.001) }
    return o.slow ? 'carried' : 'climbs'
  }, [id, floor, own]); console.log(job, told); if (told === 'no way') continue
  const shots = []; let k = 0, after = 0
  for (; k < 110; k++) {
    const r = await page.evaluate(([step, far, own, dbg]) => { const u = window.up; for (let i = 0; i < step; i++) { if (!u.over) u.t += 1 / 30; if (!own) window.view(far); tick(1 / 30); u.over ||= game.guide.going !== u.c; if (dbg) { const p = u.o.self.person, f = n => +n.toFixed(2); (window.rows ??= []).push([u.c.state[0], f(u.c.t), 'at', f(u.o.at.y - u.l.y), 'head', f(u.o.self.middle[1] - u.l.y), 'room', f(p.room), 'go', f(p.going), 'v', f(p.speed), 'low', f(p.low.x ?? 0), 'boots', p.boots.map(b => b.at.map((v, i) => f(i === 1 ? v : v - p.last[i])).join('/')).join(' '), 'k', p.boots.map(b => f(b.k)).join('/'), 'hop', f(p.reacts.now ? 0 : 0)].join(' ')) } } return { over: u.over, t: u.t, s: u.c.state, how: u.c.how, slow: u.o.slow, y: u.o.at.y - u.l.y, head: (u.o.self?.middle[1] ?? 0) - u.l.y } }, [step, far, own, !!process.env.DEBUG])
    const f = `${out}/${name}-${String(k).padStart(2, '0')}.png`; await page.screenshot({ path: f }); shots.push([f, r]); if (r.over && ++after > tail) break
    // BESIDE=1: as soon as they're up there the player stands next to them, so the lamp goes to the ground
    if (process.env.BESIDE && r.over && after === 1) await page.evaluate(() => { const o = window.up.o; game.world.put(o.along - 1.7 * Math.sign(o.along - window.up.l.s), o.at.y); game.world.go({ k: 'walk' }, 0.001) })
  }
  if (process.env.DEBUG) { const rows = await page.evaluate(() => { const r = window.rows; window.rows = []; return r }), at = rows.findIndex(r => r.startsWith('w')); console.log(rows.slice(at - 5, at + 9).join('\n')) }
  console.log('  built in', await page.evaluate(() => +window.leadMs.toFixed(1)), 'ms'); const last = shots[shots.length - 1][1]; console.log(`  ${last.slow ? 'slow' : 'quick'}, ${last.t.toFixed(2)} s, ${last.over ? 'there' : 'NOT THERE'}: ` + shots.map(([, r]) => r.s[0]).join(''))
  console.log('  head over the street: ' + shots.map(([, r], i) => `${i}:${r.head.toFixed(2)}/${r.y.toFixed(2)}`).join(' '))
  execFileSync('python3', ['/Users/yaseenmo/Developer/unlit-try/shots/people-a/strip3.py', `${out}/${name}.png`, own ? '6' : '10', own ? '320' : '190', ...shots.filter(([, r], i) => (own ? i % 2 === 0 : r.s !== 'walk' || i % 3 === 0)).slice(0, 60).map(([f]) => f)])
}
await b.close()
