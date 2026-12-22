// the way a sight line of one picture runs through another: node path.ts viewA,x,y viewB from to step (world x)
import { views } from '../house/src/views.ts'
import { high } from '../house/src/ground.ts'
import { add, mul, norm } from '../house/src/math.ts'
const U = 1600 / 1172, V = 1280 / 937, [v, x, y] = process.argv[2].split(','), c = views[v], d = norm(c.sight(+x * U, +y * V)), out: string[] = []
const ax = +(process.argv[7] ?? 0)
for (let X = +process.argv[4]; X <= +process.argv[5] + 1e-6; X += +process.argv[6]) { const s = (X - c.eye[ax]) / d[ax], p = add(c.eye, mul(d, s)), q = views[process.argv[3]].pic(p); out.push(`${(q[0] / U).toFixed(0)},${(q[1] / V).toFixed(0)}(x${p[0].toFixed(1)} z${p[2].toFixed(2)} h${(p[1] - high(p[0], p[2])).toFixed(2)})`) }
console.log(out.join('  '))
