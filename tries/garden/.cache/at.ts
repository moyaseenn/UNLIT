// the world place on a sight line at a given z (or x with a leading x): node at.ts view,x,y z …
import { views } from '../house/src/views.ts'
import { high } from '../house/src/ground.ts'
import { add, mul, norm } from '../house/src/math.ts'
const U = 1600 / 1172, V = 1280 / 937
for (let i = 2; i + 1 < process.argv.length; i += 2) { const [v, x, y] = process.argv[i].split(','), c = views[v], d = norm(c.sight(+x * U, +y * V)), a = process.argv[i + 1][0] === 'x' ? 0 : 2, w = +process.argv[i + 1].replace('x', ''), p = add(c.eye, mul(d, (w - c.eye[a]) / d[a])); console.log(process.argv[i], process.argv[i + 1], p.map(q => q.toFixed(2)).join(' '), 'over ground', (p[1] - high(p[0], p[2])).toFixed(2)) }
