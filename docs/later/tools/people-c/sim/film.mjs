// her bones while the real body (src/move/body.ts) jumps, lands, comes over an edge: film.mjs <copy> <match|drop> <scene> <out.json>. STUB=1 node --import ./hook.mjs film.mjs …
import { writeFileSync } from 'node:fs'
const [root, who = 'match', scene = 'stand', out = '/dev/stdout'] = process.argv.slice(2)
const { Player } = await import(`${root}/src/world/life/player/player.ts`), { put } = await import(`${root}/src/world/life/flesh.ts`), { B } = await import(`${root}/src/world/life/player/shape.ts`), { Body } = await import(`${root}/src/move/body.ts`)
const street = { id: 'street', x0: -50, x1: 60, y: 0, stone: true, lit: true }, hold = (k, a, b) => t => (t >= a && t < b ? { [k]: true } : {})
const SCENES = {
  stand: { keys: [hold('jump', 0.5, 1)], from: 0.4, to: 1.75, ledges: [] },
  tap: { keys: [hold('jump', 0.5, 0.56)], from: 0.4, to: 1.4, ledges: [] },
  run: { keys: [hold('right', 0.2, 2.2), hold('jump', 0.9, 1.3)], from: 0.8, to: 2, ledges: [] },
  left: { keys: [hold('left', 0.2, 2.2), hold('jump', 0.9, 1.3)], from: 0.8, to: 2, ledges: [] },
  edge: { keys: [hold('right', 0.55, 1.6), hold('jump', 0.5, 1)], from: 0.45, to: 1.6, ledges: [{ id: 'high', x0: 0.9, x1: 6, y: 3, lit: true, thick: 0.3 }] },
  easy: { keys: [hold('right', 0.55, 1.6), hold('jump', 0.5, 1)], from: 0.45, to: 1.6, ledges: [{ id: 'low', x0: 0.9, x1: 6, y: 1.8, lit: true, thick: 0.3 }] },
  kerb: { keys: [hold('right', 0.2, 2)], from: 0.75, to: 1.45, ledges: [{ id: 'kerb', x0: 4.2, x1: 40, y: 0.3, lit: true, stone: true }] },
  fall: { keys: [hold('right', 0.2, 1.4)], from: 0.5, to: 1.9, start: 3.5, ledges: [{ id: 'roof', x0: -5, x1: 2, y: 3.5, lit: true }] },
}
const S = SCENES[scene], ground = { ledges: () => [street, ...S.ledges], ropes: () => [], lines: () => [], min: -40, max: 50 }, b = new Body(), k = new Player(null, who), g = k.group.position, film = []; b.put(0, S.start ?? 0)
const p = (i, q) => put(k.body.bones[i], q).map(v => +v.toFixed(3))
for (let i = 0; i < S.to * 60; i++) {
  const t = i / 60, keys = Object.assign({ left: false, right: false, up: false, down: false, jump: false }, ...S.keys.map(f => f(t))), seen = b.move(1 / 60, keys, ground), d = b.drawn(); g.set(d.x, d.y, 0)
  const q = b.on ? null : b.soon(0.2, ground); k.update(1 / 60, t, { v: b.vx, vy: b.vy, air: !b.on, dir: b.face, raise: 0, yaw: 0, wind: 1.5, room: 9, floor: b.on ? b.y : q.on ? q.y : undefined, ground: b.on?.stone ? d => { const x = b.x + d; let top = 0; for (const l of S.ledges) if (l.stone && x >= l.x0 && x <= l.x1) top = Math.max(top, l.y); return top } : undefined })
  if (t < S.from - 1e-6) continue
  const leg = s => { const z = s ? -0.068 : 0.068; return { hip: p(B.hips, [0, 0.545, z]), knee: p(B.thigh[s], [0, 0.31, z]), ankle: p(B.shin[s], [0, 0.075, z]), heel: p(B.foot[s], [-0.075, 0, z]), ball: p(B.foot[s], [0.1, 0, z]), toe: p(B.foot[s], [0.165, 0.01, z]) } }, arm = s => { const z = s ? -0.118 : 0.118; return { shoulder: p(B.chest, [0, 0.8, z]), elbow: p(B.upper[s], [0, 0.65, z]), wrist: p(B.fore[s], [0, 0.505, z]) } }
  film.push({ t: +t.toFixed(3), x: +b.x.toFixed(3), y: +b.y.toFixed(3), dx: +d.x.toFixed(3), dy: +d.y.toFixed(3), vx: +b.vx.toFixed(1), vy: +b.vy.toFixed(1), air: !b.on, seen: seen.map(q => q.k).filter(q => q !== 'step'), legs: [leg(0), leg(1)], arms: [arm(0), arm(1)], neck: p(B.chest, [0, 0.885, 0]), head: p(B.head, [0.015, 1.072, 0]), face: p(B.head, [0.19, 1.05, 0]), top: p(B.head, [-0.06, 1.3, 0]), light: [k.light.x, k.light.y, k.light.z].map(v => +v.toFixed(3)) })
}
writeFileSync(out, JSON.stringify({ who, scene, ledges: [street, ...S.ledges], film }))
