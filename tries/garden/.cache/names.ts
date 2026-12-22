import '../house/src/all.ts'
import { pieces } from '../house/src/build.ts'
const re = new RegExp(process.argv[2])
for (const p of pieces) { if (!re.test(p.name)) continue; const S: any = p.S, P: number[] = S.p ?? S.pos ?? S.P; let lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9]; const n = P.length; if (typeof P[0] === 'number') for (let i = 0; i < n; i++) { lo[i % 3] = Math.min(lo[i % 3], P[i]); hi[i % 3] = Math.max(hi[i % 3], P[i]) } else for (const q of P as any) for (let z = 0; z < 3; z++) { lo[z] = Math.min(lo[z], q[z]); hi[z] = Math.max(hi[z], q[z]) }
  console.log(p.name.padEnd(12), 'sheet', (p.sheet ?? '').padEnd(10), 'x', lo[0].toFixed(2), hi[0].toFixed(2), ' y', lo[1].toFixed(2), hi[1].toFixed(2), ' z', lo[2].toFixed(2), hi[2].toFixed(2)) }
