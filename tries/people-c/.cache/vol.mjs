// is every closed part turned the right way out?
import { createServer } from 'vite'
const v = await createServer({ configFile: false, root: process.cwd(), server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const cast = await v.ssrLoadModule('/src/world/folk/cast.ts'), { CLOSE } = await v.ssrLoadModule('/src/world/folk/parts.ts')
const name = process.argv[2] ?? 'nura', m = cast[name](CLOSE), k = m.m.skin.sink, vol = new Map()
for (let f = 0; f < k.i.length; f += 3) { const id = k.a[k.i[f] * 4 + 2], a = k.i[f] * 3, b = k.i[f + 1] * 3, c = k.i[f + 2] * 3, P = k.p
  const e = vol.get(id) ?? { v: 0, n: 0, x: 0, y: 0, z: 0, wrong: 0, mat: k.a[k.i[f] * 4] }; vol.set(id, e); e.n++
  if (e.n === 1) e.o = [P[a], P[a + 1], P[a + 2]]
  const q = i => [P[i] - e.o[0], P[i + 1] - e.o[1], P[i + 2] - e.o[2]], A = q(a), B = q(b), C = q(c)
  e.v += (A[0] * (B[1] * C[2] - B[2] * C[1]) + A[1] * (B[2] * C[0] - B[0] * C[2]) + A[2] * (B[0] * C[1] - B[1] * C[0])) / 6
  const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], w = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], N = k.n, i = k.i[f] * 4
  if (n[0] * N[i] + n[1] * N[i + 1] + n[2] * N[i + 2] < 0) e.wrong++
  e.x += P[a]; e.y += P[a + 1]; e.z += P[a + 2] }
for (const [id, e] of vol) console.log(String(id).padStart(3), 'mat', String(e.mat).padStart(2), 'tris', String(e.n).padStart(5), 'vol', (e.v * 1e6).toFixed(0).padStart(8), 'cm3  normals off', e.wrong, ' at', (e.x / e.n).toFixed(2), (e.y / e.n).toFixed(2), (e.z / e.n).toFixed(2))
await v.close()
