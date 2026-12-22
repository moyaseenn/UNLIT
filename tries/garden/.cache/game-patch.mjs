// what is different in my copy of the renderer. The first block is only paths of my bench, the rest is what plants need: engine can take it over line by line.
import { readFileSync, writeFileSync } from 'node:fs'
import { places } from '../for-engine/places.mjs'
const G = '/Users/yaseenmo/Developer/unlit-try/garden/game/'; let bad = 0
const put = (f, a, b) => { const s = readFileSync(G + f, 'utf8'); if (s.includes(b)) return; if (!s.includes(a)) { console.error('NOT FOUND in', f, ':', a.slice(0, 110)); bad++; return } writeFileSync(G + f, s.replace(a, () => b)) }
put('dev/paint.html', 'src="/dev/paint.ts"', 'src="/game/dev/paint.ts"')
put('dev/paint-tower.ts', '/unlit-try/tower/tower/src/paint.ts', '/unlit-try/garden/tower/tower/src/paint.ts')
put('dev/paint-tower.ts', "import type { Pen } from '../src/world/pen'\n", "import type { Pen } from '../src/world/pen'\nimport { towerPlants } from '../../tower/tower/src/plants.ts'\n")
for (const [f, a, b] of places) put(f, a, b)
// my own bench counts while it plants
put('dev/paint-tower.ts', "  if (!q.has('noplants')) theirs.PLANTS?.(m) // last of all, so that no mark lands on a leaf\n", `  // what every plant costs and how far it reaches, for the numbers in the tower's file
  const k = p.paint ?? p.sink, l = p.marks ?? k, list: [string, number, ...number[]][] = [], count = <T extends 'tuft' | 'crack' | 'vine' | 'bush' | 'mark'>(name: T) => { const was = (m[name] as (...a: unknown[]) => void).bind(m); Object.assign(m, { [name]: (...a: unknown[]) => { const t0 = k.tris, l0 = l.tris, v = k.count; was(...a); const P = k.p.slice(v * 3), box = [0, 1, 2].flatMap(d => { let lo = 1e9, hi = -1e9; for (let i = d; i < P.length; i += 3) { lo = Math.min(lo, P[i]!); hi = Math.max(hi, P[i]!) } return [+lo.toFixed(2), +hi.toFixed(2)] }); list.push([name + ' ' + JSON.stringify(a[0]).slice(0, 26), k.tris - t0 + l.tris - l0, ...(P.length ? box : []), ...(name === 'vine' ? [Math.min(...P.filter((_, i) => i % 3 === 0 && P[i + 1]! > 3.4 && P[i + 1]! < 5.4)), Math.min(...P.filter((_, i) => i % 3 === 0 && P[i + 1]! >= 5.4))] : [])]) } }) }
  if (!q.has('noplants')) { for (const n of ['tuft', 'crack', 'vine', 'bush', 'mark'] as const) count(n); const t = performance.now(); towerPlants(m); Object.assign(window, { planted: (performance.now() - t).toFixed(1) + ' ms' }) } Object.assign(window, { prices: list })
`)
console.log(bad ? bad + ' places not found' : 'patched')
process.exitCode = bad ? 1 : 0
