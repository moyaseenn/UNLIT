#!/usr/bin/env node
/**
 * Is every shop's name free? From the camera at the door, from the one that shows the whole house, and from the street while somebody walks past, a line
 * goes to every letter of every name. Whatever is in its way (a lamp's hook, a chain, a roof, a tree of the neighbour) gets named.
 *
 *   node tools/fronts/names.mjs [saltwick|deepwick] --url http://127.0.0.1:<port of your server>
 *     --at 65-output,65-input     only these houses
 *
 * It ends with 0 when all names are free, else with 1. It also says when a letter is lower than 26 cm.
 */
import { chromium } from 'playwright'

const argv = process.argv.slice(2), opt = (n, or) => { const i = argv.indexOf(`--${n}`); return i < 0 ? or : argv[i + 1] }
const island = argv[0] && !argv[0].startsWith('--') ? argv[0] : 'saltwick', url = opt('url', 'http://127.0.0.1:4176').replace(/\/$/, ''), only = opt('at', '')
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: 1366, height: 768 } })
page.setDefaultTimeout(300000); page.setDefaultNavigationTimeout(300000); page.on('pageerror', e => console.log('page error:', e.message))
await page.goto(`${url}/dev/world.html?paint=half&island=${island}&near=0&hold&q=1`); await page.waitForFunction(() => window.ready, null, { timeout: 300000 })

const look = async i => page.evaluate(async i => {
  const { build } = await import('/src/world/island.ts'), { shotOf } = await import('/src/world/shot.ts'), { paintedNames } = await import('/src/world/letters.ts')
  const w = window.world, isle = w.island, l = w.lot(i), q = isle.lots[i], n = isle.lots.length, cache = (window.built ??= new Map()), of = j => { if (!cache.has(j)) cache.set(j, build(isle, j, true)); return cache.get(j) }
  const places = [i - 1, i, i + 1].filter(j => j >= 0 && j < n).map(of); for (const j of [...cache.keys()]) if (Math.abs(j - i) > 2) cache.delete(j)
  const words = of(i).notes.words.filter(t => t.text === q.name); if (!words.length) return { id: q.id, name: q.name, none: true }
  // where the letters are: five places on each of them
  const mesh = paintedNames(words, w.ink.glyphs, null), P = mesh.geometry.getAttribute('position').array, letters = []; let low = 9
  const chars = [...q.name].filter(c => c !== ' ')
  for (let k = 0; k * 12 < P.length; k++) { const c = [0, 1, 2, 3].map(m => [P[(k * 4 + m) * 3], P[(k * 4 + m) * 3 + 1], P[(k * 4 + m) * 3 + 2]]), at = (u, v) => [0, 1, 2].map(d => (c[0][d] * (1 - u) + c[1][d] * u) * (1 - v) + (c[3][d] * (1 - u) + c[2][d] * u) * v); letters.push({ ch: chars[k % chars.length], at: [at(0.5, 0.5), at(0.32, 0.35), at(0.68, 0.35), at(0.32, 0.65), at(0.68, 0.65)] }) }
  low = words[0].size * (words[0].fit ? Math.min(1, words[0].fit / (w.ink.glyphs.width(q.name, 'sign') * words[0].size / 0.62)) : 1)
  // the eyes
  const eyes = [], frame = x => ({ w: 1366, h: 768, x0: 27, x1: x * 1366, floor: 0.865 * 768, text: { x0: x * 1366 + 40, y0: 200, x1: 1330, y1: 430 } })
  for (const x of [0.45, 0.62]) for (const kind of ['close', 'house']) { const v = shotOf(kind, 0, q.flip, frame(x)).view; eyes.push([kind === 'close' ? 'at the door' : 'the whole house', w.out(l, ...v.eye)]) }
  const st = isle.strip, r = w.rig; for (let d = -9; d <= 9; d += 1.5) { const s = l.s + d, a = st.angleAt(s), R = st.radiusAt(s) + st.side * r.dist; eyes.push([`walking, ${Math.abs(d)} m ${d < 0 ? 'before' : 'behind'}`, [R * Math.cos(a), st.smoothY(s) + r.up, R * Math.sin(a)]]) }
  const tris = []; for (const t of places) for (const k of [t.paint, t.sink]) if (k) tris.push(k)
  const out = new Map()
  for (const [who, E] of eyes) {
    const C = letters.flatMap(t => t.at), mid = [0, 1, 2].map(d => C.reduce((s, c) => s + c[d], 0) / C.length), F = mid.map((x, d) => x - E[d]), L = Math.hypot(...F), f = F.map(x => x / L), rl = Math.hypot(f[2], f[0]), rx = [-f[2] / rl, 0, f[0] / rl], uy = [rx[1] * f[2] - rx[2] * f[1], rx[2] * f[0] - rx[0] * f[2], rx[0] * f[1] - rx[1] * f[0]]
    const see = (x, y, z) => { const a = x - E[0], b = y - E[1], c = z - E[2], d = a * f[0] + b * f[1] + c * f[2]; return [(a * rx[0] + c * rx[2]) / d, (a * uy[0] + b * uy[1] + c * uy[2]) / d, d] }
    const spots = letters.flatMap((t, k) => t.at.map((p, m) => ({ k, m, p: see(...p) }))), x0 = Math.min(...spots.map(s => s.p[0])), x1 = Math.max(...spots.map(s => s.p[0])), y0 = Math.min(...spots.map(s => s.p[1])), y1 = Math.max(...spots.map(s => s.p[1]))
    for (const k of tris) {
      const Q = k.p, I = k.i, S = new Float32Array(k.count * 3); for (let v = 0; v < k.count; v++) { const o = see(Q[v * 3], Q[v * 3 + 1], Q[v * 3 + 2]); S[v * 3] = o[0]; S[v * 3 + 1] = o[1]; S[v * 3 + 2] = o[2] }
      for (let t = 0; t < I.length; t += 3) {
        const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3; if (S[a + 2] < 0.3 || S[b + 2] < 0.3 || S[c + 2] < 0.3) continue
        const ax = S[a], bx = S[b], cx = S[c]; if ((ax < x0 && bx < x0 && cx < x0) || (ax > x1 && bx > x1 && cx > x1)) continue; const ay = S[a + 1], by = S[b + 1], cy = S[c + 1]; if ((ay < y0 && by < y0 && cy < y0) || (ay > y1 && by > y1 && cy > y1)) continue
        const all = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (Math.abs(all) < 1e-12) continue
        for (const s of spots) { const [x, y, d] = s.p, u = ((x - ax) * (cy - ay) - (cx - ax) * (y - ay)) / all, v = ((bx - ax) * (y - ay) - (x - ax) * (by - ay)) / all; if (u < 0 || v < 0 || u + v > 1) continue; const z = 1 / ((1 - u - v) / S[a + 2] + u / S[b + 2] + v / S[c + 2]); if (z > d - 0.04) continue
          const m = [0, 1, 2].map(j => (Q[a + j] + Q[b + j] + Q[c + j]) / 3), dx = m[0] - l.x, dz = m[2] - l.z, key = `${k.a[I[t] * 4 + 1]}|${k.a[I[t] * 4 + 2]}|${k.a[I[t] * 4]}`, o = out.get(key) ?? { zone: k.a[I[t] * 4 + 1], mat: k.a[I[t] * 4], at: [dx * l.tx + dz * l.tz, m[1] - l.y, 2.5 - (dx * l.tz - dz * l.tx)], letters: new Set(), eyes: new Set() }; o.letters.add(s.k); o.eyes.add(who); out.set(key, o) }
      }
    }
  }
  return { id: q.id, name: q.name, flip: q.flip, low, hits: [...out.values()].map(o => ({ where: o.zone === (i & 255) ? 'its own' : `place ${o.zone}`, mat: o.mat, at: o.at.map(x => +x.toFixed(2)), letters: [...o.letters].sort((a, b) => a - b).map(k => letters[k].ch).join(''), eyes: [...o.eyes] })) }
}, i)

const lots = await page.evaluate(() => window.world.island.lots.map(q => ({ id: q.id, kind: q.kind }))); let bad = 0, n = 0
for (const [i, q] of lots.entries()) {
  if (q.kind !== 'house' || (only && !only.split(',').includes(q.id))) continue; const r = await look(i); n++
  if (r.none) { if (q.id !== '65-strings') { bad++; console.log(`${r.id} ${r.name}: no name painted on it`) } continue }
  if (r.low < 0.26) { bad++; console.log(`${r.id} ${r.name}: letters only ${(r.low * 100).toFixed(0)} cm high`) }
  if (r.hits.length) { bad++; console.log(`${r.id} ${r.name}`); for (const h of r.hits) console.log(`   something ${h.where} (paint ${h.mat}) at x ${h.at[0]} y ${h.at[1]} z ${h.at[2]} covers "${h.letters}"  ${h.eyes.slice(0, 4).join('; ')}${h.eyes.length > 4 ? ` and ${h.eyes.length - 4} more` : ''}`) }
}
console.log(`${n} names, ${bad ? `${bad} of them not free` : 'all of them free and high enough'}`); await b.close(); process.exit(bad ? 1 : 0)
