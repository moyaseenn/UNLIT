// Reads the tower triangle by triangle and says where it breaks the promises the game makes to climbers (same rules as tools/fronts/contract.ts of the game).
//   node tower/check.mjs
import { matOf, pieces } from './src/kit.ts'
import './src/tower.ts'
const H = 3.6, LOW = { x0: 1.7, x1: 5.2, y: H }, HIGH = { x0: -5.2, x1: -1.7, y: 2 * H }, ROOF = { x0: -3, x1: 3, y: 3 * H }, PERCH = { x0: -.9, x1: .9, y: 4 * H }, A = 6.4
const CLEAR = [{ x0: -5.1, y: 0 }, { x0: -A / 2, y: H }, { x0: 5.1 - A, y: 2 * H }, { x0: -A / 2, y: 3 * H }].map(b => ({ x0: b.x0 - .1, x1: b.x0 + A + .1, y0: b.y + .25, y1: b.y + H, z: .7 }))
const PLUG = [{ x: 1.75, y: 0 }, { x: 2.1, y: H }, { x: -2.1, y: 2 * H }], spans = [LOW, HIGH, ROOF, PERCH], zs = [.3, .7, 1.1], STEP = .07
const tops = spans.map(s => { const c = Math.round((s.x1 - s.x0 - .2) / .2) + 1; return { c, y: Array.from({ length: c * zs.length }, () => -99), who: [] } }), bad = new Map()
const hit = (rule, name, far, x, y, z) => { const k = rule + ' <- ' + name, w = bad.get(k) ?? { n: 0, far: -99 }; w.n++; if (far > w.far) { w.far = far; w.at = [x, y, z] } bad.set(k, w) }
let tris = 0, box = [[9, 9, 9], [-9, -9, -9]]
for (const { name, S } of pieces) for (let q = 0; q < S.p.length; q += 3) {
  tris++; const [a, b, c] = [S.p[q], S.p[q + 1], S.p[q + 2]], u = [0, 1, 2].map(i => b[i] - a[i]), v = [0, 1, 2].map(i => c[i] - a[i]), m = Math.max(1, Math.min(160, Math.ceil(Math.max(Math.hypot(...u), Math.hypot(...v)) / STEP)))
  const ny = Math.abs(u[2] * v[0] - u[0] * v[2]), L = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]), up = ny > L * .7
  if (S.p[q].some(n => !Number.isFinite(n))) hit('NaN', name, 1, 0, 0, 0)
  for (let i = 0; i <= m; i++) for (let j = 0; i + j <= m; j++) {
    const [x, y, z] = [0, 1, 2].map(k => a[k] + (u[k] * i + v[k] * j) / m); for (const k of [0, 1, 2]) { box[0][k] = Math.min(box[0][k], [x, y, z][k]); box[1][k] = Math.max(box[1][k], [x, y, z][k]) }
    CLEAR.forEach((c, i) => { if (x > c.x0 + .12 && x < c.x1 - .12 && y > c.y0 && y < c.y1 - .36 && z > c.z) hit('in front of answer ' + i, name, z, x, y, z) })
    spans.forEach((s, i) => { if (x > s.x0 + .05 && x < s.x1 - .05 && z > .42 && z < 1.28 && y > s.y + .21 && y < s.y + 1.7) hit('in the way on ledge ' + i, name, y - s.y, x, y, z)
      if (up && y > s.y - .4 && y < s.y + .16) zs.forEach((zz, j) => { if (Math.abs(z - zz) < .07) { const c = Math.round((x - s.x0 - .1) / .2); if (c >= 0 && c < tops[i].c && Math.abs(x - (s.x0 + .1 + c * .2)) < .07) { const k = c * 3 + j; if (y > tops[i].y[k]) { tops[i].y[k] = y; tops[i].who[k] = name } } } }) })
    PLUG.forEach((p, i) => { if (Math.abs(x - p.x) < .22 && z > (i ? .62 : .2) && z < 1.3 && y > p.y + .2 && y < p.y + 1.5) hit('where the lamp is plugged in ' + i, name, z, x, y, z) })
    if (Math.abs(x) < 5.3 && z > 1.25 && z < 4.4 && y > .16 && y < 2.2) hit('in the street', name, z, x, y, z)
    if (Math.abs(x) > (y < 9 ? 5.75 : 6.6)) hit('too wide', name, Math.abs(x), x, y, z); if (z > 2.2 && y >= 2.2) hit('leans out too far', name, z, x, y, z); if (y > 19.2) hit('too tall', name, y, x, y, z)
  }
}
const f = n => n.toFixed(2); console.log(pieces.length, 'pieces', tris, 'triangles', 'box', box.map(b => b.map(f).join(' ')).join('  to  '))
for (const [k, w] of [...bad].sort((a, b) => b[1].n - a[1].n)) console.log(k, w.n, 'worst x', f(w.at[0]), 'y', f(w.at[1]), 'z', f(w.at[2]))
tops.forEach((t, i) => { const s = spans[i], off = t.y.map((y, q) => [y, q]).filter(([y]) => Math.abs(y - s.y) > .035); console.log('ledge', i, 'at', s.y, off.length ? off.length + ' of ' + t.y.length + ' not flat: ' + off.slice(0, 6).map(([y, q]) => `x ${f(s.x0 + .1 + Math.floor(q / 3) * .2)} z ${zs[q % 3]} ${y < -90 ? 'nothing' : f(y - s.y)} ${t.who[q] ?? ''}`).join(', ') : 'flat', 'highest', f(Math.max(...t.y) - s.y)) })
if (process.argv.includes('mats')) { const m = {}; for (const p of pieces) (m[matOf.get(p.name)] ??= []).push(p.name); for (const k in m) console.log(k + ':', m[k].join(' ')) }
// Pieces drawn inside out: the renderer shows a face only from the side its corners run round, so a shape mirrored with -x, or a lathe drawn from top to bottom, shows its far inner wall. The volume inside its skin then comes out negative. Open skins (a dish, a cloth) can be named here though nothing is wrong with them.
{ const out = []; for (const { name, S } of pieces) { const P = S.p, m = [0, 1, 2].map(k => P.reduce((s, q) => s + q[k], 0) / P.length); let v = 0; for (let i = 0; i < P.length; i += 3) { const [p, q, r] = [P[i], P[i + 1], P[i + 2]].map(x => x.map((c, k) => c - m[k])); v += (p[0] * (q[1] * r[2] - q[2] * r[1]) + p[1] * (q[2] * r[0] - q[0] * r[2]) + p[2] * (q[0] * r[1] - q[1] * r[0])) / 6 } if (v < -1e-6) out.push(name) } if (out.length) console.log('inside out?', out.join(' ')) }
