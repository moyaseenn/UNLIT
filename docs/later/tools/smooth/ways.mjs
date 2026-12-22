// up every one of the first ten houses, both girls, one jump after the other: ways.mjs <html|address> <out.json>
import { chromium } from 'playwright'
import { resolve } from 'node:path'
import { writeFileSync } from 'node:fs'
const [where, out] = process.argv.slice(2), url = /^http/.test(where) ? where : `file://${resolve(where)}`
const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await browser.newPage({ viewport: { width: 640, height: 360 } }); p.setDefaultTimeout(400_000); p.on('pageerror', e => console.log('error', e.message.slice(0, 200)))
await p.goto(`${url}?at=65-types&film`, { waitUntil: 'commit' }); await p.waitForFunction(() => window.tick && window.game?.world?.island, null, { polling: 200 }); await p.waitForTimeout(1500)
const n = await p.evaluate(() => window.game.world.island.lots.findIndex(l => l.id === '65-types'))
for (let i = 0; i <= n + 1; i++) await p.evaluate(i => { const w = window.game.world; w.every = 1e9; w.raiseLot(i); if (w.island.lots[i].kind === 'house') w.light(i, 5, false) }, i)
await p.evaluate(() => { for (let i = 0; i < 90; i++) window.tick(1 / 60) })
for (let k = 0; k < 120; k++) { const left = await p.evaluate(n => { const w = window.game.world; for (let i = 0; i < 6; i++) window.tick(1 / 60); return w.island.lots.filter((l, i) => l.kind === 'house' && i <= n && (w.answers.get(i) ?? []).filter(a => a?.ledges?.length).length < 3).length }, n); if (!left) break; await p.waitForTimeout(500) }
const homes = await p.evaluate(n => window.game.world.island.lots.map((l, i) => ({ i, id: l.id, kind: l.kind })).filter(q => q.kind === 'house' && q.i <= n), n), all = {}
for (const off of [0, 0.13, 0.27]) for (const who of ['match', 'drop']) for (const h of homes) {
  const r = await p.evaluate(({ i, who, off }) => {
    const w = window.game.world, l = w.lot(i), flip = w.island.lots[i].flip; w.wear(who); w.put(l.s - (2.5 + off) * flip); for (let k = 0; k < 40; k++) window.tick(1 / 60)
    const fire = (type, code) => dispatchEvent(new KeyboardEvent(type, { code, key: code, bubbles: true })), has = new Set(), want = (code, yes) => { if (yes === has.has(code)) return; yes ? has.add(code) : has.delete(code); fire(yes ? 'keydown' : 'keyup', code) }
    const gapOf = (a, c) => Math.max(0, c.x0 - a.x1, a.x0 - c.x1), into = (x, a, c) => Math.max(Math.min(a, c), Math.min(Math.max(a, c), x))
    const way = (on, list) => { const cost = new Map([[on, 0]]), back = new Map(), open = new Set([on]), done = new Set()
      while (open.size) { const a = [...open].sort((p, q) => cost.get(p) - cost.get(q))[0]; open.delete(a); done.add(a); for (const c of list) { const up = c.y - a.y, gap = gapOf(a, c); if (done.has(c) || c === a || up > 2.7 || up < -2 || gap > 2.4 || (Math.abs(up) < 0.4 && gap < 0.3 && !c.stone)) continue; const k = cost.get(a) + 1 + Math.max(0, up) ** 3 + gap * gap; if (k < (cost.get(c) ?? 1e9)) { cost.set(c, k); back.set(c, a); open.add(c) } } }
      let to = [...cost.keys()].sort((p, q) => q.y - p.y)[0]; if (!to || to.y < on.y + 0.5) return null; while (back.get(to) !== on) to = back.get(to); return to }
    let next = null, held = 0, stood = 0, jumps = 0, tries = 0, t = 0, top = 0, end = false; const never = new Set(), at = {}, dt = 1 / 60, ids = []
    while (t < 60 && !end) {
      const b = w.body, on = b.on; held -= dt; let go = 0; t += dt
      if (on) {
        const y = b.y - l.y; top = Math.max(top, y); for (const f of [3.6, 7.2, 10.8, 14.4]) if (y > f - 0.05 && !at[f]) at[f] = +t.toFixed(1)
        if (ids[ids.length - 1] !== on.id) ids.push(on.id)
        stood += dt
        if (next?.from !== on) { const to = way(on, w.ground.ledges(l.s, 1).filter(q => (q.lit || q.stone) && !q.bounce && !never.has(q) && q.x1 > l.s - 7 && q.x0 < l.s + 7)); if (next?.to && next.to !== on && stood > 0) tries++; next = { from: on, to, gap: to ? gapOf(on, to) : 0 }; stood = 0 }
        const { to, from, gap } = next; if (!to) { end = true; break }
        if (stood > 2.5) { never.add(to); next = null; tries++; continue }
        const off = (gap > 0 ? (to.x0 > from.x1 ? from.x1 - 0.15 : from.x0 + 0.15) : into(b.x, Math.max(to.x0, from.x0) + 0.3, Math.min(to.x1, from.x1) - 0.3)) - b.x
        if (Math.abs(off) < 0.3 && stood > 0.15) { if (held <= 0) jumps++; held = 0.35; go = gap > 0 ? Math.sign(to.x0 - from.x1) : 0 } else if (Math.abs(off) > 0.12) go = Math.sign(off)
      } else if (next?.to) { const off = into(b.x, next.to.x0 + 0.35, next.to.x1 - 0.35) - b.x; if (Math.abs(off) > 0.12) go = Math.sign(off) }
      want('ArrowRight', go > 0); want('ArrowLeft', go < 0); want('Space', held > 0); window.tick(dt)
    }
    for (const c of [...has]) want(c, false); for (let k = 0; k < 20; k++) window.tick(1 / 60)
    return { top: +top.toFixed(2), jumps, tries, t: +t.toFixed(1), at, ids: ids.join(' ') }
  }, { i: h.i, who, off })
  all[`${h.id} ${who} ${off}`] = r; console.log(`${h.id.padEnd(14)} ${who.padEnd(6)} +${off} up to ${r.top} m, ${r.jumps} jumps, ${r.tries} missed, floors at ${Object.values(r.at).join(', ')} s, ${r.t} s in all | ${r.ids}`)
}
writeFileSync(out, JSON.stringify(all, null, 1)); await browser.close()
