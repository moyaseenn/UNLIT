// where two sight lines pass closest: node two.ts viewA,x,y viewB,x,y …   (places in her pictures) -> point, gap, and direction from a middle
import { views } from '../house/src/views.ts'
import { high } from '../house/src/ground.ts'
import { add, sub, mul, dot, norm, len, type V3 } from '../house/src/math.ts'
const U = 1600 / 1172, V = 1280 / 937
const ray = (a: string): [V3, V3] => { const [v, x, y] = a.split(','), c = views[v]; return [c.eye, norm(c.sight(+x * U, +y * V))] }
export const meet = (a: string, b: string): [V3, number] => { const [p, d] = ray(a), [q, e] = ray(b), w = sub(p, q), k = dot(d, e), D = 1 - k * k, s = (k * dot(e, w) - dot(d, w)) / D, t = (dot(e, w) - k * dot(d, w)) / D, A = add(p, mul(d, s)), B = add(q, mul(e, t)); return [mul(add(A, B), .5), len(sub(A, B))] }
if (process.argv[1].endsWith('two.ts')) {
  let mid: V3 | undefined
  for (let i = 2; i + 1 < process.argv.length; i += 2) { const [p, g] = meet(process.argv[i], process.argv[i + 1]); if (!mid) mid = p; const d = sub(p, mid); console.log(process.argv[i].padEnd(22), process.argv[i + 1].padEnd(16), p.map(v => v.toFixed(2).padStart(6)).join(' '), 'gap', g.toFixed(2), ' over ground', (p[1] - high(p[0], p[2])).toFixed(2), ' from the middle: az', (Math.atan2(d[0], d[2]) * 57.3).toFixed(0).padStart(4), 'out', Math.hypot(d[0], d[2]).toFixed(2), 'up', d[1].toFixed(2)) }
}
