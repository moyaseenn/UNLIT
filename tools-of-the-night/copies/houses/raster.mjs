// A house without a browser: its own triangles, flat colours, black lines round every piece. For judging shape and place in seconds.
//   node .cache/raster.mjs <out folder> <whole|street|near:cx:cy:dist ...> -- <id ...>       W=900 H=506
import { createServer } from 'vite'
import { writeFileSync, mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const args = process.argv.slice(2), out = args.shift(), cut = args.indexOf('--'), views = args.slice(0, cut), ids = args.slice(cut + 1), W = +(process.env.W ?? 900), H = +(process.env.H ?? 506), SS = 2; mkdirSync(out, { recursive: true })
const s = await createServer({ configFile: false, root: process.cwd(), cacheDir: '.cache/vite-count', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error' })
const B = await s.ssrLoadModule('/src/world/fronts/kit/build.ts'), D = await s.ssrLoadModule('/src/world/fronts/kit/designs.ts'), C = await s.ssrLoadModule('/src/render/paint/colours.ts')
const table = Object.values(C).find(v => v && typeof v === 'object' && !Array.isArray(v) && Array.isArray(v.steel) && String(v.steel[1]).startsWith('#')) ?? {}
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), colour = r => { const w = (Array.isArray(r) ? r[0] : r).split(' ')[0]; return w[0] === '#' ? rgb(w) : table[w] ? rgb(table[w][1]) : [200, 40, 200] }
const HS = await s.ssrLoadModule('/src/world/fronts/kit/house.ts'), TH = await s.ssrLoadModule('/src/world/fronts/kit/things.ts')
for (const id of ids) {
  const rest = !D.DESIGNS[id], h = rest ? new HS.House('rest', { wood: '#8f5230', trim: 'rose', roof: ['#8f3a22'] }) : B.whole(id, id, D.DESIGNS[id]), tris = [], words = []; if (rest) TH[id](h)
  let n = 0; for (const q of h.list) { const c = colour(h.rules[q.name]); n++; for (let i = 0; i < q.S.p.length; i += 3) tris.push([q.S.p[i], q.S.p[i + 1], q.S.p[i + 2], c, n, q.crease ?? 50, 1]) }
  const quiet = new Proxy({}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : (...a) => quiet, apply: () => quiet }), M = new Proxy({}, { get: (t, k) => k === 'cloth' ? (at, o) => { n++; const nx = 8, ny = 10, c = colour([o.mat]), c2 = colour([o.mat2 ?? o.mat]), K = o.stripes ?? 1; for (let st = 0; st < K; st++) for (let j = 0; j < ny; j++) for (let i = 0; i < 2; i++) { const g = (a, b) => at((st + a / 2) / K, b / ny), P = [g(i, j), g(i + 1, j), g(i + 1, j + 1), g(i, j + 1)]; tris.push([P[0], P[3], P[2], st % 2 ? c2 : c, n, 50], [P[0], P[2], P[1], st % 2 ? c2 : c, n, 50]) } } : (...a) => quiet })
  const K = new Proxy({}, { get: (t, k) => k === 'words' ? (x, y, z, text, size, o = {}) => words.push([x, y, z, text, size, colour([o.mat ?? 'cloth'])]) : k === 'p' ? { mirrored: false } : k === 'n' ? { veils: [] } : () => quiet })
  for (const f of h.late) try { f(M, K) } catch (e) { }
  // the street, the two neighbours and somebody of 1.7 m, so one sees where the gaps are
  const box = (x0, x1, y0, y1, z0, z1, c) => { n++; const v = [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]]; for (const f of [[0, 1, 2, 3], [1, 5, 6, 2], [4, 0, 3, 7], [3, 2, 6, 7]]) tris.push([v[f[0]], v[f[1]], v[f[2]], c, n, 30], [v[f[0]], v[f[2]], v[f[3]], c, n, 30]) }
  box(-30, 30, -1.4, 0, -2, 4.4, [120, 105, 100]); if (!rest) for (const k of process.env.OPEN === "right" ? [-1] : [-1, 1]) box(Math.min(k * 7.75, k * 18), Math.max(k * 7.75, k * 18), 0, 9.6, -4, 0.3, [96, 84, 110]); box(-0.9, -0.5, 0, 1.7, 1.5, 1.7, [200, 40, 40])
  for (const v of views) {
    const [kind, ...a] = v.split(':'), q = a.map(Number), w = W * SS, hh = H * SS
    const [eye, look, fov] = kind === 'whole' ? [[0, 6.5, 40], [0, 8.1, 0], 27] : kind === 'street' ? [[0, 5.4, 21], [0, 4.5, 0], 35] : kind === 'low' ? [[q[0], q[3], q[2]], [q[0], q[1], 0], 38] : [[q[0], q[1] + 0.5, q[2]], [q[0], q[1], 0], 38]
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], nrm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l) }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
    const F = nrm(sub(look, eye)), R = nrm(cr(F, [0, 1, 0])), U = cr(R, F), f = hh / 2 / Math.tan(fov * Math.PI / 360), pr = p => { const d = sub(p, eye), z = dt(d, F); return [w / 2 + f * dt(d, R) / z, hh / 2 - f * dt(d, U) / z, z] }
    const Z = new Float32Array(w * hh).fill(1e9), I = new Int32Array(w * hh), N = new Float32Array(w * hh * 3), P = new Uint8Array(w * hh * 3); for (let i = 0; i < w * hh; i++) { P[i * 3] = 48; P[i * 3 + 1] = 44; P[i * 3 + 2] = 92 }
    const L = nrm([-0.35, 0.55, 0.8])
    for (const [a0, b0, c0, colr, no, , one] of tris) { let col = colr
      const A = pr(a0), B2 = pr(b0), C2 = pr(c0); if (A[2] < 0.2 || B2[2] < 0.2 || C2[2] < 0.2) continue
      let nn = nrm(cr(sub(b0, a0), sub(c0, a0))); if (dt(nn, sub(eye, a0)) < 0) { nn = nn.map(x => -x); if (one) col = [0, 255, 90] } // the game draws no backs: neon green is a hole there
      const x0 = Math.max(0, Math.ceil(Math.min(A[0], B2[0], C2[0]))), x1 = Math.min(w - 1, Math.floor(Math.max(A[0], B2[0], C2[0]))), y0 = Math.max(0, Math.ceil(Math.min(A[1], B2[1], C2[1]))), y1 = Math.min(hh - 1, Math.floor(Math.max(A[1], B2[1], C2[1]))), ar = (B2[0] - A[0]) * (C2[1] - A[1]) - (B2[1] - A[1]) * (C2[0] - A[0]); if (Math.abs(ar) < 1e-6) continue
      const sh = 0.5 + 0.62 * Math.max(0, dt(nn, L))
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const u = ((B2[0] - x) * (C2[1] - y) - (B2[1] - y) * (C2[0] - x)) / ar, t = ((C2[0] - x) * (A[1] - y) - (C2[1] - y) * (A[0] - x)) / ar, r = 1 - u - t; if (u < 0 || t < 0 || r < 0) continue; const z = 1 / (u / A[2] + t / B2[2] + r / C2[2]), i = y * w + x; if (z < Z[i]) { Z[i] = z; I[i] = no; N[i * 3] = nn[0]; N[i * 3 + 1] = nn[1]; N[i * 3 + 2] = nn[2]; P[i * 3] = Math.min(255, col[0] * sh * 1.25); P[i * 3 + 1] = Math.min(255, col[1] * sh * 1.2); P[i * 3 + 2] = Math.min(255, col[2] * sh * 1.1) } }
    }
    const E = new Uint8Array(w * hh); for (let y = 1; y < hh; y++) for (let x = 1; x < w; x++) { const i = y * w + x; for (const j of [i - 1, i - w]) { const other = I[i] !== I[j], far = Math.abs(Z[i] - Z[j]) > 0.14, bent = N[i * 3] * N[j * 3] + N[i * 3 + 1] * N[j * 3 + 1] + N[i * 3 + 2] * N[j * 3 + 2] < 0.45; if ((other && (far || bent)) || far) E[i] = 1 } }
    const O = Buffer.alloc(W * H * 3); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) { let v = 0; for (let b = 0; b < SS; b++) for (let a = 0; a < SS; a++) { const i = (y * SS + b) * w + x * SS + a; v += E[i] ? 14 : P[i * 3 + c] } O[(y * W + x) * 3 + c] = v / SS / SS }
    const name = `${out}/${id}-${v.replace(/[:.]/g, '_')}`; writeFileSync(name + '.ppm', Buffer.concat([Buffer.from(`P6 ${W} ${H} 255\n`), O]))
    writeFileSync(name + '.json', JSON.stringify(words.map(([x, y, z, t, size, c]) => { const a = pr([x, y, z]), b = pr([x, y + size, z]); return [a[0] / SS, a[1] / SS, (a[1] - b[1]) / SS, t, c] })))
    execFileSync('python3', ['-c', `
import sys,json
from PIL import Image,ImageDraw,ImageFont
n=sys.argv[1]; im=Image.open(n+'.ppm'); d=ImageDraw.Draw(im)
for x,y,s,t,c in json.load(open(n+'.json')):
    if s<3: continue
    f=ImageFont.truetype('/System/Library/Fonts/Supplemental/Georgia Bold.ttf',max(4,int(s*1.35))); d.text((x,y),str(t),font=f,fill=tuple(c),anchor='ms')
im.save(n+'.png')`, name]); execFileSync('rm', [name + '.ppm', name + '.json']); console.log(name + '.png')
  }
}
await s.close(); process.exit(0)
