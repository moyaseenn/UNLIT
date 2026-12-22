// where a place of the world is seen in her pictures: node proj.ts x,y,z view view …
import { views } from '../house/src/views.ts'
const p = process.argv[2].split(',').map(Number) as [number, number, number]
for (const v of process.argv.slice(3)) { const q = views[v].pic(p); console.log(v.padEnd(14), (q[0] * 1172 / 1600).toFixed(0), (q[1] * 937 / 1280).toFixed(0)) }
