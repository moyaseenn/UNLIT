// which hero, tuft or real blade ends up near a place of a picture: node feet.ts view x y r
import { views } from '../house/src/views.ts'
import '../house/src/all.ts'
import { pieces } from '../house/src/build.ts'
const [v, X, Y, R] = [process.argv[2], +process.argv[3], +process.argv[4], +(process.argv[5] ?? 6)], c = views[v], g = pieces.find(p => p.name === 'grass')!
const S = g.S, n = S.p.length, hit = new Map<string, number[]>()
for (let i = 0; i < n; i += 3) for (let k = 0; k < 3; k++) { const p = S.p[i + k], q = c.pic(p), x = q[0] * 1172 / 1600, y = q[1] * 937 / 1280; if (Math.hypot(x - X, y - Y) < R) { const key = `${p[0].toFixed(2)},${p[1].toFixed(2)},${p[2].toFixed(2)}`; hit.set(key, [x, y, i / 3]) } }
for (const [k, h] of [...hit].slice(0, 14)) console.log(k, h.map(x => x.toFixed(1)).join(' '))
