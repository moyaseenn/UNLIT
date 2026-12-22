import { views } from '../house/src/views.ts'
import { high, land } from '../house/src/ground.ts'
const U = 1600 / 1172, V = 1280 / 937
const show = (p: [number, number, number], n: string) => { const f = views.front.pic(p), l = views.left.pic(p), r = views.right.pic(p); console.log(n.padEnd(12), p.map(q => q.toFixed(2)).join(' ').padEnd(20), 'high', high(p[0], p[2]).toFixed(2), 'front', (f[0] / U).toFixed(0), (f[1] / V).toFixed(0), 'left', (l[0] / U).toFixed(0), (l[1] / V).toFixed(0), 'right', (r[0] / U).toFixed(0), (r[1] / V).toFixed(0)) }
show([-.85, high(-.85, -5.3), -5.3], 'back')
for (let d = 0; d < 9; d += 1) { const s = Math.sin(-72.3 / 57.3), c = Math.cos(-72.3 / 57.3); const a: [number, number, number] = [-2.96 + s * d, 0, -2.05 + c * d]; a[1] = high(a[0], a[2]); show(a, '322 +' + d) }
for (let d = 0; d < 5; d += .5) { const s = Math.sin(-72.3 / 57.3), c = Math.cos(-72.3 / 57.3); const a: [number, number, number] = [-3.56 + s * d, 0, 1.0 + c * d]; a[1] = high(a[0], a[2]); show(a, '470 +' + d) }
for (let z = -8; z < -3; z += 1) show([-.8, high(-.8, z), z], 'z' + z)
