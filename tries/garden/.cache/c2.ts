// cross two sight lines of her official pictures: node c2.ts 14,x,y 9,x,y ...
import { views } from '../house/src/views.ts'
import { high } from '../house/src/ground.ts'
import { add, sub, mul, dot, norm, len, type V3 } from '../house/src/math.ts'
const ray = (a: string): [V3, V3] => { const [v, x, y] = a.split(','), c = views[v], live = isNaN(+v); return [c.eye, norm(c.sight(+x * (live ? 1600 / 1172 : 1), +y * (live ? 1280 / 937 : 1)))] }
for (let i = 2; i + 1 < process.argv.length; i += 2) { const [p, d] = ray(process.argv[i]), [q, e] = ray(process.argv[i + 1]), w = sub(p, q), k = dot(d, e), D = 1 - k * k, s = (k * dot(e, w) - dot(d, w)) / D, t = (dot(e, w) - k * dot(d, w)) / D, A = add(p, mul(d, s)), B = add(q, mul(e, t)), m = mul(add(A, B), .5) as V3; console.log(process.argv[i], process.argv[i + 1], '->', m.map(v => v.toFixed(2)).join(' '), 'gap', len(sub(A, B)).toFixed(2), 'over ground', (m[1] - high(m[0], m[2])).toFixed(2)) }
