import { createServer } from 'vite'
const v = await createServer({ configFile: false, root: process.cwd(), server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const { nura } = await v.ssrLoadModule('/src/world/folk/cast.ts'), { CLOSE, STREET } = await v.ssrLoadModule('/src/world/folk/parts.ts'), { arm, UP, ELB, HAND } = await v.ssrLoadModule('/src/world/folk/rig.ts')
const m = nura(CLOSE)
for (const s of [0, 1]) { const sh = m.sleeves[s].sheet, E = m.m.rig.rest[arm(s, ELB)], S = m.m.rig.rest[arm(s, UP)], W = m.m.rig.rest[arm(s, HAND)]
  for (const r of [0, 2, 4, 6, 7]) { const o = []; for (const c of [0, 2, 4, 6]) { const q = sh.at(r, c); const ax = r <= 4 ? S.clone().lerp(E, r / 4) : E.clone().lerp(W, (r - 4) / 3); o.push(q.n.dot(q.p.clone().sub(ax).normalize()).toFixed(2) + '@' + q.p.toArray().map(x => x.toFixed(2)).join(',')) } console.log(s, r, o.join('  ')) } }
for (const [n, f] of [['close', CLOSE], ['street', STREET]]) { let t = 0; for (let i = 0; i < 30; i++) { const a = performance.now(); nura(f).m.skin.geometry(); if (i > 19) t += performance.now() - a } console.log(n, (t / 10).toFixed(1), 'ms', nura(f).m.skin.tris) }
await v.close()
