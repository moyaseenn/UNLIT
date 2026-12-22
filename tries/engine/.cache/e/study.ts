import { study } from '../../src/world/pieces'
import { pieces, matOf } from '/Users/yaseenmo/Developer/unlit-try/tower/tower/src/kit'
import '/Users/yaseenmo/Developer/unlit-try/tower/tower/src/tower'
let T = 0; const rows: [string, number, number, string][] = []
const t0 = performance.now()
for (const p of pieces as any[]) { const t = performance.now(), n = p.S.p.length / 3; T += n; const q = study(p.S, p.crease); const ms = performance.now() - t; rows.push([p.name + ' (' + matOf.get(p.name) + ')', n, +ms.toFixed(1), q.sides.length + ' sides: ' + ['flat', 'edge', 'round', 'end'].map(k => k + ' ' + q.sides.filter(s => s.kind === k).length).join(', ') + ' flat ' + q.flat.toFixed(2)]); if (performance.now() - t0 > 40000) { console.log('too slow, stopped at', p.name, n); break } }
rows.sort((a, b) => b[2] - a[2]); console.log(pieces.length, 'pieces', T, 'triangles', Math.round(performance.now() - t0), 'ms'); for (const r of rows.slice(0, 14)) console.log(r.join(' | ')); console.log('...'); for (const r of rows.filter((_, i) => i % 9 === 0).slice(0, 30)) console.log(r.join(' | '))
