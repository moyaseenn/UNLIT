import '../house/src/all.ts'
import { pieces } from '../house/src/build.ts'
const p = pieces.find(p => p.name === 'stoneL10')!, S: any = p.S; console.log(Object.keys(S), S.p.length, S.t?.length, S.uv?.length ?? S.u?.length)
const P = S.p as number[][]; const T = S.t ?? []; console.log(JSON.stringify(S.p.slice(0, 3)), JSON.stringify((S.q ?? S.uv ?? []).slice?.(0, 6)))
