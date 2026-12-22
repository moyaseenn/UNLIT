import '../house/src/all.ts'
import { pieces } from '../house/src/build.ts'
const m = new Map<string, [number, number, number]>(); for (const p of pieces as any[]) { const n = p.name.replace(/\d+$/, '').replace(/^(stems|sprigs|pot|soil|potfoot|potrim|potlip).*/, '$1'), e = m.get(n) ?? [0, 0, 0]; const t = (p.shape?.p ?? p.S?.p ?? p.s?.p ?? []).length / 3; e[0]++; e[1] += t; e[2] = Math.max(e[2], p.ink || 0); m.set(n, e) }
for (const [n, e] of [...m].filter(([n]) => /grass|leaf|flower|ground|rock|stems|sprigs|pot|soil|bowl|step|moss/.test(n))) console.log(n, 'pieces', e[0], 'triangles', e[1], 'ink', e[2]); console.log('all', [...m.values()].reduce((a, e) => a + e[1], 0))
