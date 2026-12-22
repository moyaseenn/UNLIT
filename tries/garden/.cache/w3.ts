import { views } from '../house/src/views.ts'
import { land } from '../house/src/ground.ts'
const U = 1600 / 1172, V = 1280 / 937
for (const a of process.argv.slice(2)) { const [v, x, y] = a.split(','), p = land(views[v], +x * U, +y * V); console.log(a.padEnd(18), p.map(q => q.toFixed(2).padStart(6)).join(' ')) }
