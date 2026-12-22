// Measures the bar an animal stands on, from the tower's own shapes:  node tools/people/bar.mjs band-front -4.4 -2.1 0.1   ->  [x, top y, z] every step
import { pieces } from '../../real/tower/tower/src/kit.ts'
import '../../real/tower/tower/src/tower.ts'
const [name = 'band-front', from = '-4.4', to = '-2.1', step = '0.1'] = process.argv.slice(2), P = pieces.find(p => p.name === name).S.p, out = []
for (let x = +from; x <= +to + 1e-6; x += +step) {
  const hit = []; for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) { const a = P[i + k], b = P[i + ((k + 1) % 3)]; if ((a[0] - x) * (b[0] - x) < 0) { const f = (x - a[0]) / (b[0] - a[0]); hit.push([a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]) } }
  if (hit.length) { const z = hit.map(h => h[1]); out.push([+x.toFixed(2), +Math.max(...hit.map(h => h[0])).toFixed(3), +((Math.min(...z) + Math.max(...z)) / 2).toFixed(3), +((Math.max(...z) - Math.min(...z)) / 2).toFixed(3)]) }
}
console.log(out.map(q => `[${q.slice(0, 3).join(', ')}]`).join(', ')); console.log('radius', out.map(q => q[3]).join(' '))
