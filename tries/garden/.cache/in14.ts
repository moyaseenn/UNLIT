import { views } from '../house/src/views.ts'
import { high } from '../house/src/ground.ts'
import { add, mul, norm, type V3 } from '../house/src/math.ts'
const c = views[14], E = c.eye
console.log('eye 14', E.map(v => v.toFixed(1)).join(' '), 'eye 9', views[9].eye.map(v => v.toFixed(1)).join(' '), 'eye 11', views[11].eye.map(v => v.toFixed(1)).join(' '))
export const down = (x: number, y: number): V3 => { const d = norm(c.sight(x, y)); let t = 5; for (; t < 90; t += .01) { const p = add(E, mul(d, t)); if (p[1] < high(p[0], p[2])) break } return add(E, mul(d, t)) }
if (process.argv[2] === 'plants') for (const [n, p] of Object.entries({ step: [.89, -.54, 5.53], r1: [7.64, -.86, 3.67], r2: [6.96, -.91, 4.68], l1: [-4.12, -.93, -1.74], l2: [-4.86, -.73, .95], s1: [-5.84, -1.05, 3.72], s2: [-5.02, -1.02, 3.88], s3: [-4.04, -.94, 4.2], pot: [-4.13, 0, 1.5] })) { const q = c.pic(p as V3), r = views[9].pic(p as V3); console.log(n, p.join(' '), '-> 14:', q.map(v => v.toFixed(0)).join(','), ' 9:', r.map(v => v.toFixed(0)).join(',')) }
if (process.argv[2] === 'down') for (const a of process.argv.slice(3)) { const [x, y] = a.split(',').map(Number), p = down(x, y); console.log(a, '->', p.map(v => v.toFixed(2)).join(' ')) }
