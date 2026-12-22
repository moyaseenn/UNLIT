// where the tips of the plants land in a view: node pp.ts <view> cx,cy,cz,k,turn ...
import { views } from '../house/src/views.ts'
const LV: [number, number, number][] = [[-6, 1.36, -.22], [28, 1.44, -.51], [62, 1.32, -.42], [95, 1.1, .09], [176, 1.53, .1], [-81, 1.36, 0], [-151, 1.14, .03]]
const c = views[process.argv[2]]
for (const a of process.argv.slice(3)) { const [x, y, z, k, t] = a.split(',').map(Number); console.log(a, 'mid', c.pic([x, y, z]).slice(0, 2).map(v => v.toFixed(0)).join(','), LV.map(([w, o, u], i) => { const r = (w + t) / 57.2958; return i + ':' + c.pic([x + k * o * Math.sin(r), y + k * u, z + k * o * Math.cos(r)]).slice(0, 2).map(v => v.toFixed(0)).join(',') }).join('  ')) }
