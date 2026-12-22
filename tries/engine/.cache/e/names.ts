import { pieces, matOf } from '../../../tower/tower/src/kit.ts'
import '../../../tower/tower/src/tower.ts'
const by: Record<string, string[]> = {}; for (const p of pieces) { const m = matOf.get(p.name) ?? '?'; let a=[1e9,1e9,1e9,-1e9,-1e9,-1e9]; for (const v of p.S.p) for (let d=0;d<3;d++){a[d]=Math.min(a[d]!,v[d]!);a[d+3]=Math.max(a[d+3]!,v[d]!)} (by[m] ??= []).push(`${p.name}(${((a[0]!+a[3]!)/2).toFixed(1)},${((a[1]!+a[4]!)/2).toFixed(1)},${a[5]!.toFixed(1)})`) }
for (const [m, l] of Object.entries(by)) console.log(m, l.length, l.join(' ').slice(0, 1700))
