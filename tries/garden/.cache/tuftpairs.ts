import { meet } from './two.ts'
import { high } from '../house/src/ground.ts'
import { views } from '../house/src/views.ts'
import type { V3 } from '../house/src/math.ts'
const U = 1600 / 1172, V = 1280 / 937
const R = ['802,664', '813,671', '828,686', '789,697', '770,703', '776,727', '841,690'], S = ['938,613', '952,611', '962,644.5', '992,674.5', '972,710', '943,641', '915,628'], F = [[948, 642], [953.5, 643], [957, 653.5], [968, 665], [958, 678], [915, 664], [950, 655]]
for (const s of S) for (const r of R) { const [p, g] = meet('stairs,' + s, 'right,' + r); if (g > .05) continue; const q = views.front.pic(p as V3), fx = q[0] / U, fy = q[1] / V, near = Math.min(...F.map(f => Math.hypot(f[0] - fx, f[1] - fy))); console.log('stairs', s.padEnd(10), 'right', r.padEnd(8), p.map(v => v.toFixed(2)).join(' '), 'gap', g.toFixed(3), 'over ground', (p[1] - high(p[0], p[2])).toFixed(2), 'front', fx.toFixed(0), fy.toFixed(0), near < 6 ? '<<< seen in front, off by ' + near.toFixed(1) : '') }
