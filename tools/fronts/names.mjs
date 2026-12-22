#!/usr/bin/env node
/**
 * Is every shop's name free, and every face? From the camera at the door, from the one that shows the whole house, and from the street while somebody
 * walks past, a line goes to every letter of every name and to the faces of the two who talk there, on every floor. Then she walks along every ledge of
 * the house, and the line goes to her face. Whatever is in the way (a lamp's hook, a chain, a roof, a tree of the neighbour) gets named.
 *
 *   node tools/fronts/names.mjs [saltwick|deepwick] --url http://127.0.0.1:<port of your server>
 *     --at 65-output,65-input     only these houses
 *
 * It ends with 0 when all of them are free, else with 1. It also says when the letters of a name are lower than 26 cm.
 */
import { chromium } from 'playwright'

const argv = process.argv.slice(2), opt = (n, or) => { const i = argv.indexOf(`--${n}`); return i < 0 ? or : argv[i + 1] }
const island = argv[0] && !argv[0].startsWith('--') ? argv[0] : 'saltwick', url = opt('url', 'http://127.0.0.1:4176').replace(/\/$/, ''), only = opt('at', '')
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: 1366, height: 768 } })
page.setDefaultTimeout(300000); page.setDefaultNavigationTimeout(300000); page.on('pageerror', e => console.log('page error:', e.message))
await page.goto(`${url}/dev/world.html?paint=half&island=${island}&near=0&hold&q=1`); await page.waitForFunction(() => window.ready, null, { timeout: 300000 })

const look = async i => page.evaluate(async i => {
  const { build } = await import('/src/world/island.ts'), { shotOf, spots } = await import('/src/world/shot.ts'), { paintedNames } = await import('/src/world/letters.ts')
  const w = window.world, isle = w.island, l = w.lot(i), q = isle.lots[i], n = isle.lots.length, cache = (window.built ??= new Map()), of = j => { if (!cache.has(j)) cache.set(j, build(isle, j, true)); return cache.get(j) }
  const places = [i - 1, i, i + 1].filter(j => j >= 0 && j < n).map(of); for (const j of [...cache.keys()]) if (Math.abs(j - i) > 2) cache.delete(j)
  const words = of(i).notes.words.filter(t => t.text === q.name), shots = []; let low = 9
  // the eyes
  const frame = x => ({ w: 1366, h: 768, x0: 27, x1: x * 1366, floor: 0.865 * 768, text: { x0: x * 1366 + 40, y0: 200, x1: 1330, y1: 430 } }), st = isle.strip, r = w.rig
  const street = (s, lift) => { const a = st.angleAt(s), R = st.radiusAt(s) + st.side * r.dist; return [R * Math.cos(a), st.smoothY(s) + lift + r.up, R * Math.sin(a)] }
  // where the letters are: five places on each of them
  const letters = []
  if (words.length) {
    const mesh = paintedNames(words, w.ink.glyphs, null), P = mesh.geometry.getAttribute('position').array, chars = [...q.name].filter(c => c !== ' ')
    for (let k = 0; k * 12 < P.length; k++) { const c = [0, 1, 2, 3].map(m => [P[(k * 4 + m) * 3], P[(k * 4 + m) * 3 + 1], P[(k * 4 + m) * 3 + 2]]), at = (u, v) => [0, 1, 2].map(d => (c[0][d] * (1 - u) + c[1][d] * u) * (1 - v) + (c[3][d] * (1 - u) + c[2][d] * u) * v); for (const [u, v] of [[0.5, 0.5], [0.32, 0.35], [0.68, 0.35], [0.32, 0.65], [0.68, 0.65]]) letters.push({ k: `name ${String(k).padStart(2, '0')}${chars[k % chars.length]}`, p: at(u, v) }) }
    low = words[0].size * (words[0].fit ? Math.min(1, words[0].fit / (w.ink.glyphs.width(q.name, 'sign') * words[0].size / 0.62)) : 1)
    for (const x of [0.45, 0.62]) for (const kind of ['close', 'house']) shots.push([kind === 'close' ? 'at the door' : 'the whole house', w.out(l, ...shotOf(kind, 0, q.flip, frame(x)).view.eye), letters])
    for (let d = -9; d <= 9; d += 1.5) shots.push([`walking, ${Math.abs(d)} m ${d < 0 ? 'before' : 'behind'}`, street(l.s + d, 0), letters])
  }
  // the two who talk, on every floor
  const face = (who, x, y, z, up) => [[0, 0], [-0.13, 0], [0.13, 0], [0, -0.12], [0, 0.12]].map(([a, h]) => ({ k: who, p: w.out(l, x + a, y + up + h, z + 0.16) }))
  for (const c of [0, 1, 2, 3]) { const s = spots(c, q.flip), who = [...face(`the owner's face on floor ${c + 1}`, ...s.owner, 1.2), ...face(`her face on floor ${c + 1}`, ...s.you, 0.95)]; for (const x of [0.45, 0.62]) for (const kind of ['close', 'house']) shots.push([kind === 'close' ? 'the talk' : 'the whole house', w.out(l, ...shotOf(kind, c, q.flip, frame(x)).view.eye), who]) }
  // and she herself, all along every ledge
  for (const j of [i - 1, i, i + 1]) if (j >= 0 && j < n) { w.raiseLot(j); w.light(j, 5, false) } w.settle()
  for (const g of w.ledgeSets[i]) for (let x = g.x0 + 0.15; x < g.x1; x += 0.5) {
    const y = g.y + ((g.y1 ?? g.y) - g.y) * ((x - g.x0) / (g.x1 - g.x0)); if (y < st.ground(x) + 1) continue
    const lane = w.between(x, y) ? 0.9 : 1.6, f = st.frame(x), at = (a, h) => { const F = st.frame(x + a); return [F.x + F.tz * (lane - 0.16), y + h, F.z - F.tx * (lane - 0.16)] }, who = [[0, 0.95], [-0.12, 0.95], [0.12, 0.95], [0, 0.84], [0, 1.06]].map(([a, h]) => ({ k: `her face on the ledge ${(y - l.y).toFixed(1)} m up`, p: at(a, h) }))
    for (const lead of [-2.6, 0, 2.6]) shots.push([`at x ${(x - l.s).toFixed(1)}`, street(x + lead, Math.max(0, y - st.ground(x) - 0.6) * 0.96), who])
  }
  const tris = []; for (const t of places) for (const k of [t.paint, t.sink]) if (k) tris.push(k)
  const out = new Map()
  for (const [who, E, C] of shots) {
    const mid = [0, 1, 2].map(d => C.reduce((s, c) => s + c.p[d], 0) / C.length), F = mid.map((x, d) => x - E[d]), L = Math.hypot(...F), f = F.map(x => x / L), rl = Math.hypot(f[2], f[0]), rx = [-f[2] / rl, 0, f[0] / rl], uy = [rx[1] * f[2] - rx[2] * f[1], rx[2] * f[0] - rx[0] * f[2], rx[0] * f[1] - rx[1] * f[0]]
    const see = (x, y, z) => { const a = x - E[0], b = y - E[1], c = z - E[2], d = a * f[0] + b * f[1] + c * f[2]; return [(a * rx[0] + c * rx[2]) / d, (a * uy[0] + b * uy[1] + c * uy[2]) / d, d] }
    const dots = C.map(t => ({ k: t.k, p: see(...t.p) })), x0 = Math.min(...dots.map(s => s.p[0])), x1 = Math.max(...dots.map(s => s.p[0])), y0 = Math.min(...dots.map(s => s.p[1])), y1 = Math.max(...dots.map(s => s.p[1])), far = Math.max(...dots.map(s => s.p[2]))
    for (const k of tris) {
      const Q = k.p, I = k.i, S = (k.seen ??= new Float32Array(k.count * 3)); for (let v = 0; v < k.count; v++) { const o = see(Q[v * 3], Q[v * 3 + 1], Q[v * 3 + 2]); S[v * 3] = o[0]; S[v * 3 + 1] = o[1]; S[v * 3 + 2] = o[2] }
      for (let t = 0; t < I.length; t += 3) {
        const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, za = S[a + 2], zb = S[b + 2], zc = S[c + 2]; if (za < 0.3 || zb < 0.3 || zc < 0.3 || (za > far && zb > far && zc > far)) continue
        const ax = S[a], bx = S[b], cx = S[c]; if ((ax < x0 && bx < x0 && cx < x0) || (ax > x1 && bx > x1 && cx > x1)) continue; const ay = S[a + 1], by = S[b + 1], cy = S[c + 1]; if ((ay < y0 && by < y0 && cy < y0) || (ay > y1 && by > y1 && cy > y1)) continue
        const all = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (Math.abs(all) < 1e-12) continue
        for (const s of dots) { const [x, y, d] = s.p, u = ((x - ax) * (cy - ay) - (cx - ax) * (y - ay)) / all, v = ((bx - ax) * (y - ay) - (x - ax) * (by - ay)) / all; if (u < 0 || v < 0 || u + v > 1) continue; const z = 1 / ((1 - u - v) / za + u / zb + v / zc); if (z > d - 0.04) continue
          const m = [0, 1, 2].map(j => (Q[a + j] + Q[b + j] + Q[c + j]) / 3), dx = m[0] - l.x, dz = m[2] - l.z, name = s.k.startsWith('name'), key = `${k.a[I[t] * 4 + 1]}|${k.a[I[t] * 4 + 2]}|${name ? 'name' : s.k}`, o = out.get(key) ?? { zone: k.a[I[t] * 4 + 1], mat: k.a[I[t] * 4], at: [dx * l.tx + dz * l.tz, m[1] - l.y, 2.5 - (dx * l.tz - dz * l.tx)], what: new Set(), eyes: new Set() }; o.what.add(s.k); o.eyes.add(who); out.set(key, o) }
      }
    }
  }
  return { id: q.id, name: q.name, none: !words.length, low, hits: [...out.values()].map(o => { const ks = [...o.what].sort(), name = ks[0].startsWith('name'); return { where: o.zone === (i & 255) ? 'its own' : `place ${o.zone}`, mat: o.mat, at: o.at.map(x => +x.toFixed(2)), what: name ? `"${ks.map(k => k.slice(7)).join('')}"` : ks[0], eyes: [...o.eyes] } }) }
}, i)

const lots = await page.evaluate(() => window.world.island.lots.map(q => ({ id: q.id, kind: q.kind }))); let bad = 0, n = 0
for (const [i, q] of lots.entries()) {
  if (q.kind !== 'house' || (only && !only.split(',').includes(q.id))) continue; const r = await look(i); n++
  if (r.none || r.low < 0.26 || r.hits.length) bad++
  if (r.none) console.log(`${r.id} ${r.name}: no name painted on it`)
  if (r.low < 0.26) console.log(`${r.id} ${r.name}: letters only ${(r.low * 100).toFixed(0)} cm high`)
  if (r.hits.length) { console.log(`${r.id} ${r.name}`); for (const h of r.hits) console.log(`   something ${h.where} (paint ${h.mat}) at x ${h.at[0]} y ${h.at[1]} z ${h.at[2]} covers ${h.what}  ${h.eyes.slice(0, 5).join('; ')}${h.eyes.length > 5 ? ` and ${h.eyes.length - 5} more` : ''}`) }
}
console.log(`${n} houses, ${bad ? `${bad} of them with something in front of a name or a face` : 'every name and every face is free'}`); await b.close(); process.exit(bad ? 1 : 0)
