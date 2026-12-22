// where two sight planes meet above the ground: node cross.ts front,545 left,780 …
import { views } from '../house/src/views.ts'
import { high } from '../house/src/ground.ts'
const U = 1600 / 1172
for (let i = 2; i + 1 < process.argv.length; i += 2) { const q = [process.argv[i], process.argv[i + 1]].map(a => { const [v, x] = a.split(','); return { v, x: +x * U } }); let x = 0, z = 3
  for (let n = 0; n < 60; n++) { const f = (x: number, z: number) => q.map(o => views[o.v].pic([x, high(x, z), z])[0] - o.x), a = f(x, z), b = f(x + .01, z), c = f(x, z + .01), m = [(b[0] - a[0]) / .01, (c[0] - a[0]) / .01, (b[1] - a[1]) / .01, (c[1] - a[1]) / .01], D = m[0] * m[3] - m[1] * m[2]; x -= (a[0] * m[3] - a[1] * m[1]) / D * .7; z -= (m[0] * a[1] - m[2] * a[0]) / D * .7 }
  console.log(process.argv[i].padEnd(12), process.argv[i + 1].padEnd(12), 'x', x.toFixed(2), 'z', z.toFixed(2), 'high', high(x, z).toFixed(2), 'seen at y', q.map(o => (views[o.v].pic([x, high(x, z), z])[1] / (1280 / 937)).toFixed(0)).join(' ')) }
