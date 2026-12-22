// node tools-mine/sides.mjs <piece name of the tower> : which sides the study finds on it, with their kind, size and paper
import { chromium } from 'playwright'
const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('page error', String(e).slice(0, 300)))
await p.goto('http://127.0.0.1:4191/dev/paint.html?what=row&light=lit&bg=plain'); await p.waitForTimeout(1500)
console.log(await p.evaluate(async name => {
  const K = await import('/@fs/Users/yaseenmo/Developer/unlit-try/tower/tower/src/kit.ts'); await import('/@fs/Users/yaseenmo/Developer/unlit-try/tower/tower/src/tower.ts')
  const W = await import('/src/world/pieces.ts'), P = K.pieces.find(x => x.name === name), out = []
  for (const [label, S] of [['as built', P.S], ['rounded', W.rounded(P.S, P.crease)]]) { const Q = W.study(S, P.crease); out.push(label + ': ' + S.p.length / 3 + ' faces, crease ' + P.crease); for (const s of Q.sides) { let u0 = 9, u1 = -9, v0 = 9, v1 = -9, y0 = 99, y1 = -99, x = 0, z = 0; for (const t of s.tris) for (let k = 0; k < 3; k++) { const q = S.uv[t * 3 + k], r = S.p[t * 3 + k]; u0 = Math.min(u0, q[0]); u1 = Math.max(u1, q[0]); v0 = Math.min(v0, q[1]); v1 = Math.max(v1, q[1]); y0 = Math.min(y0, r[1]); y1 = Math.max(y1, r[1]); x += r[0] / s.tris.length / 3; z += r[2] / s.tris.length / 3 } out.push(`${s.kind} ${s.tris.length} faces wide ${s.wide.toFixed(2)} u ${u0.toFixed(2)}..${u1.toFixed(2)} v ${v0.toFixed(2)}..${v1.toFixed(2)} high ${y0.toFixed(2)}..${y1.toFixed(2)} x ${x.toFixed(2)} z ${z.toFixed(2)}`) } }
  return out.join('\n')
}, process.argv[2]))
await b.close()
