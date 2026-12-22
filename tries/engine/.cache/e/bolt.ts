import { pieces, matOf } from '../../../tower/tower/src/kit.ts'
import '../../../tower/tower/src/tower.ts'
for (const n of ['cuff-left-high', 'cuff-left-high-a', 'cuff-left-high-b', 'frame-left-high', 'cuff-right-high-a', 'cuff-right-high', 'frame-right-high']) { const p = pieces.find(p => p.name === n)!; const a = [1e9,1e9,1e9,-1e9,-1e9,-1e9]; for (const v of p.S.p) for (let d=0;d<3;d++){a[d]=Math.min(a[d]!,v[d]!);a[d+3]=Math.max(a[d+3]!,v[d]!)} console.log(n, a.map(x => x.toFixed(2)).join(' ')) }
