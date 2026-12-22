import { pieces } from '../tower/tower/src/kit.ts'
import * as T from '../tower/tower/src/tower.ts'
const w = process.argv[2] ? new RegExp(process.argv[2]) : /./, box = (S: any) => { const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const q of S.p) for (let d = 0; d < 3; d++) { b[d] = Math.min(b[d], q[d]); b[d + 3] = Math.max(b[d + 3], q[d]) } return b }
let n = 0; for (const q of pieces as any) { n++; if (!w.test(q.name)) continue; const b = box(q.S); console.log(q.name.padEnd(22), 'x', b[0].toFixed(2), b[3].toFixed(2), ' y', b[1].toFixed(2), b[4].toFixed(2), ' z', b[2].toFixed(2), b[5].toFixed(2), ' tris', q.S.p.length / 3) }
console.log(n, 'pieces', Object.keys(T))
