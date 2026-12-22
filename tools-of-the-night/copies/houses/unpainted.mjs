// What on an island is still drawn with the old material, by name, with one place to look at. And balls (shiny things).   node .cache/unpainted.mjs [island]
import { chromium } from 'playwright'
const island = process.argv[2] ?? 'saltwick'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 320, height: 200 } }); p.setDefaultTimeout(300000); p.on('pageerror', e => console.log('page error:', e.message))
await p.goto(`http://127.0.0.1:4175/dev/world.html?paint=half&island=${island}&near=0&hold&q=1`); await p.waitForFunction(() => window.ready, null, { timeout: 300000 })
console.log(await p.evaluate(async () => {
  const { build } = await import('/src/world/island.ts'), { MAT, PAT } = await import('/src/world/palette.ts'), w = world, isle = w.island, nm = Object.fromEntries(Object.entries(MAT).map(([k, v]) => [v, k])), np = Object.fromEntries(Object.entries(PAT).map(([k, v]) => [v, k])), all = new Map()
  for (let i = 0; i < isle.lots.length; i++) {
    const l = w.lot(i), s = build(isle, i, true).sink, I = s.i, P = s.p
    for (let f = 0; f < I.length; f += 3) {
      const a = I[f], q = s.a, A = [0, 1, 2].map(d => P[a * 3 + d]), B = [0, 1, 2].map(d => P[I[f + 1] * 3 + d]), C = [0, 1, 2].map(d => P[I[f + 2] * 3 + d]), u = B.map((x, d) => x - A[d]), v = C.map((x, d) => x - A[d]), ar = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2
      const key = `${nm[q[a * 4]] ?? q[a * 4]} / ${np[q[a * 4 + 3]] ?? q[a * 4 + 3]}`, o = all.get(key) ?? { n: 0, area: 0, lots: new Map() }; o.n++; o.area += ar
      const dx = A[0] - l.x, dz = A[2] - l.z, e = o.lots.get(isle.lots[i].id) ?? { n: 0, at: [dx * l.tx + dz * l.tz, A[1] - l.y, 2.5 - (dx * l.tz - dz * l.tx)] }; e.n++; o.lots.set(isle.lots[i].id, e); all.set(key, o)
    }
  }
  return [...all].sort((a, b) => b[1].area - a[1].area).map(([k, o]) => `${k}: ${o.n} triangles, ${o.area.toFixed(1)} m2, ${o.lots.size} places: ${[...o.lots].slice(0, 5).map(([id, e]) => `${id} (${e.at.map(x => x.toFixed(1)).join(' ')})`).join(', ')}`).join('\n')
})); await b.close()
