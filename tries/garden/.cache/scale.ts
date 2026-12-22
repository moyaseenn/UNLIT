import { views } from '../house/src/views.ts'
import { land } from '../house/src/ground.ts'
const U = 1600 / 1172, V = 1280 / 937
for (const a of process.argv.slice(3)) { const [x, y] = a.split(',').map(Number), c = views[process.argv[2]], p = land(c, x * U, y * V), q = c.pic(p), r = c.pic([p[0], p[1] + 1, p[2]]); console.log(a, p.map(v => v.toFixed(2)).join(' '), 'px per unit', (Math.hypot(r[0] - q[0], r[1] - q[1]) / U).toFixed(0)) }
