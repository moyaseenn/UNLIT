// Stone, plaster and bricks. docs/ART.md, 5, "Cut stone", "Plaster", "Ground and paving".
// What the eye should see: big quiet faces, nearly one tone. Everything that happens, happens at the border: a paler band the chisel left, a broken dark line under it, black that is thin above and thick below. Now and then a crack in the shape of a V with a pale chip in it.
// Never round spots (that's camouflage), never a stone with the same line all the way round, never a wall where every brick is drawn.
import { Field, PX, flecks, smoke, swell, type Family } from './hand.ts'
import { Paper, clamp, dice, grit, mix, step, type V2 } from './paper.ts'
import { CELL, CELLS, fade, piece } from './wood.ts'

export const ROCK: Family = ['#3e3a46', '#8c827c', '#cfc4ae', '#9c7248', '#161217', '#7c7eaa']
export const LIME: Family = ['#a07a58', '#e4bf88', '#fae3b0', '#c4623a', '#2a181a', '#c0a898']
export const BURNT: Family = ['#6b2a22', '#c4583a', '#f0945c', '#cc9458', '#1c0c0c', '#a8666a']

/** A crack the way stone breaks: two straight lines that start a finger apart and meet in a point, one thick, one thin, a pale chip between them. from, to: where it starts and where its point is. */
function vee(F: Field, from: V2, to: V2, open: number, r: ReturnType<typeof dice>, strong = 1): void {
  const l = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1, nx = -(to[1] - from[1]) / l, ny = (to[0] - from[0]) / l, s = r() < 0.5 ? 1 : -1, bend = r.s(0.12) * l, mid = (a: V2, k: number): V2 => [mix(a[0], to[0], k) + nx * bend, mix(a[1], to[1], k) + ny * bend], A = from, B: V2 = [from[0] + nx * open * s, from[1] + ny * open * s], a = [A, mid(A, r.f(0.35, 0.6)), to] as V2[], b = [B, mid(B, r.f(0.3, 0.55)), [mix(from[0], to[0], 0.92), mix(from[1], to[1], 0.92)]] as V2[]
  const In = Paper.inside([a[0]!, a[1]!, a[2]!, b[1]!, b[0]!]), x0 = Math.min(A[0], B[0], to[0]) - 0.05, x1 = Math.max(A[0], B[0], to[0]) + 0.05, L = F.p.long
  F.add('t', (u, v) => { let x = u; if (x < x0) x += L; if (x > x1) return 0; const d = In(x, v); return d > -0.02 ? 0.24 * step(-0.6 * PX, 0.8 * PX, d) : 0 })
  for (const [q, w, g] of [[a, r.f(2.6, 4), 1], [b, r.f(1.7, 2.4), 0.86]] as const) F.pull(q, w * 3.6, -0.13 * strong, { side: 0, ends: [0.02, 0.5] }).pull(q, w, g * strong, { what: 'g', max: true, side: 0, ends: [0.01, 0.85] })
}
/** small pits: a dark tick, a pale lick beside it that is longer than the tick */
function pits(F: Field, r: ReturnType<typeof dice>, n: number): void {
  const { p } = F; for (let k = 0; k < n; k++) { const u = r.f(0, p.long), v = r.f(0.03, p.wide - 0.03), l = r.f(0.018, 0.04), t = r.s(0.006); F.pull([[u, v], [u + l * 0.5, v + t], [u + l, v + t * 1.5]], r.f(1.6, 2.4), -r.f(0.16, 0.28), { side: 0, ends: [0.3, 0.6] }).pull([[u - l * 0.4, v - 2.4 * PX], [u + l * 0.6, v + t - 2.6 * PX], [u + l * 1.7, v + t * 2 - 2 * PX]], r.f(1.4, 2), r.f(0.1, 0.18), { side: 0, ends: [0.4, 0.5] }) }
}
/** the calm face of a stone: two or three close tones without a border you could follow */
function face(F: Field, seed: string, k = 1): void {
  const { p } = F, r = dice('face' + seed), pale = smoke(p, seed + 'p', 1.3, 0.5, -0.16, 0.24), dusk = smoke(p, seed + 'd', 1.1, 0.42, -0.24, 0.22), cold = smoke(p, seed + 'c', 1.6, 0.6, -0.2, 0.3)
  F.swells(seed + 'big', 1.7, 0.6, 0.06 * k).add('t', (u, v) => k * (0.08 * pale(u, v) - 0.1 * dusk(u, v))).add('a', (u, v) => 0.4 * cold(u, v))
  for (let n = 0; n < 16; n++) { const u = r.f(0, p.long), v = r.f(0, p.wide), l = r.f(0.15, 0.5), a = r.s(0.05); F.pull([[u, v], [u + l / 2, v + a * 0.6], [u + l, v + a]], r.f(7, 18), k * r.f(0.03, 0.075) * (r() < 0.5 ? 1 : -1), { side: r() < 0.5 ? 1 : -1, ends: [0.35, 0.5] }) } // flat blows of the chisel, you only just see them
}
/** The front of a cut stone, a kerb, a step. */
export function stone(p: Paper, row: number, seed: string): void {
  const F = new Field(p), r = dice('stone' + seed); face(F, seed); pits(F, r, 7)
  for (let k = 0; k < 4; k++) { const u = r.f(0, p.long), v = r.f(0.05, p.wide - 0.05), l = r.f(0.08, 0.3); F.pull([[u, v], [u + l * 0.5, v + r.s(0.004)], [u + l, v + r.s(0.01)]], r.f(1.6, 2.6), r.f(0.16, 0.26), { side: 0, ends: [0.15, 0.7] }) } // pale scratches
  for (let k = 0; k < (row ? 4 : 2); k++) { const u = r.f(0, p.long), up = r() < 0.6, v = up ? 0 : p.wide, l = r.f(0.14, row ? 0.5 : 0.3); vee(F, [u, v], [u + r.s(0.2) + (r() < 0.5 ? 0.08 : -0.08), up ? l : p.wide - l], r.f(0.02, 0.045), r, k < 2 ? 1 : 0.74) }
  F.lay(ROCK)
}
/** The edges of a stone, v = 0 is the edge. up: the band the chisel left, high and low in steps, a broken brown line below it. down: dusk, and black that swells and thins. */
export function edgeStone(p: Paper, up: boolean, seed: string): void {
  const F = new Field(p), r = dice('es' + seed), n = 26, A = grit('esa' + seed, n), B = grit('esb' + seed, n * 5), s = n / p.long, wob = (u: number, k: number) => A(u * s, k) * 0.75 + B(u * s * 5, k + 3) * 0.3, on = flecks(p, seed + 'on', 0.8, 9, -0.35, 0.4)
  if (up) {
    const high = (u: number) => 10.5 + 4 * wob(u, 2)
    F.add('t', (u, v) => { const y = v / PX, h = high(u), q = y - h; return (0.25 * step(1.2, -1.2, q) + 0.1 * step(3, 1.6, y)) * (0.55 + 0.45 * on(u, 0)) + 0.07 * wob(u * 2.3, 14) * step(2, -2, q) - 0.15 * Math.exp(-((q - 2) * (q - 2)) / 22) * (0.4 + 0.6 * on(u + 0.4, 0)) })
    piece(p, r, [0.25, 1], [0.08, 0.5], (u, l) => { const a = r() < 0.5; F.pull(Array.from({ length: 9 }, (_, i): V2 => { const x = u + (l * i) / 8; return [x, (high(x % p.long) + 1) * PX] }), r.f(2, 3.4), r.f(0.82, 1), { what: 'g', max: true, side: 0, ends: a ? [0.05, 0.6] : [0.6, 0.05] }) })
    piece(p, r, [0.05, 0.16], [0.7, 2.6], (u, l) => { const d = r.f(14, 44) * PX, way = r() < 0.5 ? 1 : -1; vee(F, [u, 0], [u + way * l, d], r.f(0.015, 0.05), r, r.pick([1, 0.9, 0.7])) }) // here and there something has broken off
  } else {
    F.add('t', (u, v) => { const y = v / PX, w = 15 + 7 * wob(u, 4); return -0.26 * (1 - step(w * 0.2, w, y + 1.5 * wob(u * 3, 9))) })
    piece(p, r, [0.3, 1.2], [0.06, 0.4], (u, l) => { const w = r.f(2.6, 6.4), dir = r() < 0.5, off = r() * 99; for (let x = Math.round(u * p.k); x < Math.round((u + l) * p.k); x++) { const t = (x / p.k - u) / l, q = dir ? t : 1 - t, h = w * Math.pow(q, 0.9) * (1 + 0.4 * B(x / 15 + off, 1) + 0.15 * B(x / 5 + off, 7)) * step(1, 0.97, q); for (let j = 0; j < Math.min(p.h, h + 2); j++) { const i = j * p.w + (x % p.w); F.g[i] = Math.max(F.g[i]!, step(h + 0.6, h - 0.5, j + 0.5)) } } })
  }
  F.lay(ROCK)
}
/** Where a stone ends: the chiselled band stands upright here. The line beside it is one or two calm pulls, some ends have none. Now and then a corner is gone. */
export function endStone(p: Paper, _row: number, seed: string): void {
  const F = new Field(p), r = dice('xs' + seed), H = p.wide
  for (let c = 0; c < CELLS; c++) {
    const u0 = c * CELL, N = grit('xs' + seed + c), here = (u: number) => u >= u0 && u < u0 + CELL, w = r.f(9, 14), k = r.f(0.6, 1), wide = (v: number) => w * (1 + 0.2 * N(v * 4, 2) + 0.05 * N(v * 14, 5)), top = r() < 0.5
    F.add('t', (u, v) => { if (!here(u)) return 0; const x = (u - u0) / PX, q = x - wide(v) - 0.6 * N(v * 40, 9), f = 0.45 + 0.55 * step(-0.3, 0.3, N(v * 5, 20)); return k * f * (0.24 * step(1.2, -1.2, q) + 0.08 * step(3, 1.6, x)) - 0.14 * Math.exp(-((q - 2) * (q - 2)) / 24) })
    if (c % 4 !== 1) for (let v = r.f(-0.05, 0.12); v < H - 0.06;) { const l = r.f(0.12, 0.34), way = r() < 0.5; F.pull(Array.from({ length: 6 }, (_, i): V2 => { const y = v + (l * i) / 5; return [u0 + (wide(y) + 1) * PX, y] }), r.f(2, 3.2), 0.95, { what: 'g', max: true, side: 0, ends: way ? [0.04, 0.6] : [0.6, 0.04] }); v += l + r.f(0.1, 0.3) }
    if (c % 3 !== 2) { const v = top ? r.f(0.04, 0.25) : r.f(0.35, 0.58); vee(F, [u0, v], [u0 + r.f(0.07, 0.2), v + r.s(0.12)], r.f(0.02, 0.04), r, r.pick([1, 0.9, 0.74])) }
  }
  fade(F).lay(ROCK)
}

/** A course of cut blocks on one flat wall, joints and all. Every block has another length, another tone, its own four corners. */
export function blocks(p: Paper, _row: number, seed: string): void {
  const F = new Field(p), r = dice('bl' + seed), H = p.wide, L = p.long, B: { a: number; b: number; t: number; cold: number; k: number; In: (x: number, y: number) => number }[] = []; let u = r.f(0, 0.3); const start = u
  while (u < start + L - 0.3) {
    let l = r.pick([r.f(0.42, 0.6), r.f(0.6, 0.95), r.f(0.95, 1.35)]); const left = start + L - u; if (left - l < 0.4) l = left; const a = u, b = u + l, j = (x: number, y: number) => r.f(x, y) * PX, c = () => r.pick([r.f(0.008, 0.02), r.f(0.02, 0.045), r.f(0.045, 0.085)]), [c1, c2, c3, c4] = [c(), c(), c(), c()], x0 = a + j(1, 3), x1 = b - j(1.5, 4.5), y0 = j(1.2, 2.4), y1 = H - j(2.4, 4.4), [tl, tr, bl, br] = [j(0, 5), j(0, 5), j(0, 5), j(0, 5)], lean = j(-2, 4)
    B.push({ a, b, t: r.pick([-0.1, -0.05, 0, 0.03, 0.08]), cold: r() < 0.25 ? r.f(0.15, 0.3) : 0, k: r.pick([0.35, 0.7, 1, 1.15]), In: Paper.inside([[x0 + c1, y0 + tl], [mix(x0, x1, r.f(0.3, 0.7)), y0 + (tl + tr) / 2 + j(-1.5, 2)], [x1 - c2 * 1.4, y0 + tr], [x1 - lean, y0 + tr + c2 * 0.7], [x1 - j(0, 3), H * r.f(0.35, 0.65)], [x1 + lean * 0.5, y1 - bl - c3 * 0.8], [x1 - c3 * 1.2, y1 - bl], [mix(x0, x1, r.f(0.3, 0.7)), y1 - (bl + br) / 2 + j(-1.5, 1.5)], [x0 + c4, y1 - br], [x0 + j(-0.5, 1), y1 - br - c4 * 0.8], [x0 + j(0, 2.5), H * r.f(0.35, 0.65)], [x0 + lean * 0.4, y0 + tl + c1 * 0.8]]) }); u = b }
  face(F, seed, 0.8); pits(F, r, 5)
  const n = p.w * p.h, own = new Float32Array(n).fill(-1), who = new Int16Array(n), Q = grit('blq' + seed, 60), R = grit('blr' + seed, 250)
  for (let i = 0; i < n; i++) { const x0 = p.u(i), y = p.v(i); for (let k = 0; k < B.length; k++) { const b = B[k]!; let x = x0; if (x < b.a - 0.02) x += L; if (x > b.b + 0.02 || x < b.a - 0.02) continue; const d = b.In(x, y); if (d > own[i]!) { own[i] = d; who[i] = k } } }
  const wob = (x: number, y: number) => 0.7 * Q((x / L) * 60, y * 9) + 0.35 * R((x / L) * 250, y * 40)
  F.add('t', (x, y, i) => { const d = own[i]! / PX, b = B[who[i]!]!; if (d < -1) return 0; let q = x < b.a - 0.02 ? x + L : x; q = (q - b.a) / (b.b - b.a); const up = 1 - step(0.05, 0.4, y / H), left = 1 - step(0.02, 0.16, q), lit = Math.max(up, 0.7 * left), dark = Math.max(step(0.62, 1, y / H), 0.8 * step(0.86, 1, q)) * (1 - lit), on = b.k * (0.45 + 0.55 * step(-0.3, 0.25, Q((x / L) * 60 * 0.35, y * 3 + 30))), w = 8 + 5 * wob(x, y); return b.t + 0.22 * lit * on * step(w + 1.3, w - 1.3, d) - 0.12 * lit * on * Math.exp(-((d - w - 2) ** 2) / 20) - 0.24 * dark * (1 - step(3, 20 + 6 * wob(x, y), d)) })
  F.add('a', (_x, _y, i) => B[who[i]!]!.cold)
  F.add('g', (x, y, i) => { const d = own[i]! / PX, b = B[who[i]!]!; let q = x < b.a - 0.02 ? x + L : x; q = (q - b.a) / (b.b - b.a); const up = 1 - step(0.05, 0.4, y / H), left = 1 - step(0.02, 0.16, q), w = 8 + 5 * wob(x, y), h = 1.6 * Math.min(1, b.k) * step(-0.02, 0.4, Q((x / L) * 60 + 9, y * 5 + 7)); return Math.max(step(0.6, -0.6, d + 0.8 * wob(x * 2, y)), 0.85 * Math.max(up, left) * step(h + 0.6, h - 0.5, Math.abs(d - w - 1)) * step(0.3, 0.9, h)) })
  for (const b of B) if (r() < 0.42) { const top = r() < 0.6, right = r() < 0.5, x = right ? b.b - 0.03 : b.a + 0.03, y = top ? 0.02 : H - 0.03, l = r.f(0.09, 0.22); vee(F, [x, y], [x + (right ? -1 : 1) * l, y + (top ? 1 : -1) * l * r.f(0.6, 1.3)], r.f(0.02, 0.04), r, r.pick([1, 0.86])) }
  F.lay(ROCK)
}

/** Paving seen from low down, 10 m by 5 m. Most stones aren't drawn: they are only another tone. A few have a real joint, black where it's deepest, with a pale rim on the far side. */
export function cobble(p: Paper, _row: number, seed: string): void {
  const F = new Field(p), r = dice('co' + seed), L = p.long, H = p.wide, S: { x: number; y: number; t: number; cold: number }[] = []
  for (let tries = 0; tries < 6000 && S.length < 130; tries++) { const x = r.f(0, L), y = r.f(0, H), big = 0.52 + 0.4 * Math.abs(Math.sin(x * 1.3 + y * 2.1)); if (S.every(s => { let a = Math.abs(s.x - x), b = Math.abs(s.y - y); a = Math.min(a, L - a) / 1.35; b = Math.min(b, H - b); return Math.hypot(a, b) > big })) S.push({ x, y, t: r.s(1), cold: r() < 0.22 ? r.f(0.25, 0.6) : 0 }) }
  const n = p.w * p.h, A = grit('w1' + seed, 20, 10), B = grit('w2' + seed, 60, 30), C = grit('w3' + seed, 200, 100), own = new Int16Array(n), gap = new Float32Array(n), deep = new Float32Array(n), far = new Float32Array(n), pick = dice('lv' + seed), level = new Map<number, number>()
  const lv = (a: number, b: number) => { const k = Math.min(a, b) * 1000 + Math.max(a, b); let v = level.get(k); if (v === undefined) { const q = pick(); v = q < 0.3 ? pick.f(0.72, 1) : q < 0.58 ? pick.f(0.25, 0.5) : 0; level.set(k, v) } return v }
  for (let i = 0; i < n; i++) { // the two nearest stones: the joint runs where both are equally far
    const u = p.u(i), v = p.v(i), x = u + 0.05 * A((u / L) * 20, (v / H) * 10) + 0.012 * B((u / L) * 60, (v / H) * 30), y = v + 0.045 * A((u / L) * 20 + 7, (v / H) * 10 + 3) + 0.011 * B((u / L) * 60 + 9, (v / H) * 30)
    let d1 = 1e9, d2 = 1e9, a = 0, b = 0, ay = 0; for (let k = 0; k < S.length; k++) { const s = S[k]!; let q = x - s.x, w = y - s.y; if (q > L / 2) q -= L; if (q < -L / 2) q += L; if (w > H / 2) w -= H; if (w < -H / 2) w += H; const d = Math.sqrt((q * q) / 1.82 + w * w); if (d < d1) { d2 = d1; b = a; d1 = d; a = k; ay = w } else if (d < d2) { d2 = d; b = k } }
    own[i] = a; gap[i] = (d2 - d1) * 0.62; deep[i] = lv(a, b); far[i] = ay }
  const pale = smoke(p, seed + 'p', 2.6, 1.1, -0.14, 0.2), dusk = smoke(p, seed + 'd', 2.2, 0.9, -0.16, 0.2), cold = smoke(p, seed + 'c', 3, 1.2, -0.18, 0.26)
  F.swells(seed + 'big', 3.3, 1.6, 0.06).add('t', (u, v, i) => 0.09 * pale(u, v) - 0.11 * dusk(u, v) + 0.075 * S[own[i]!]!.t * step(0, 0.035, gap[i]!)).add('a', (u, v, i) => 0.4 * cold(u, v) + S[own[i]!]!.cold * step(0, 0.03, gap[i]!))
  for (let k = 0; k < 90; k++) { const u = r.f(0, L), v = r.f(0, H), l = r.f(0.3, 1); F.pull([[u, v], [u + l / 2, v + r.s(0.03)], [u + l, v + r.s(0.05)]], r.f(9, 30), r.f(0.03, 0.08) * (r() < 0.5 ? 1 : -1), { side: r() < 0.5 ? 1 : -1, ends: [0.3, 0.5] }) }
  const wob = (u: number, v: number) => 0.7 * B((u / L) * 60 + 5, (v / H) * 30) + 0.4 * C((u / L) * 200, (v / H) * 100)
  F.add('t', (u, v, i) => { const q = deep[i]!, g = gap[i]!, back = step(0.02, -0.14, far[i]!), front = step(0, 0.14, far[i]!); return 0.2 * back * step(0.5, 0.8, q) * step(0.062, 0.044, g + 0.012 * wob(u, v)) - 0.16 * front * step(0.2, 0.7, q) * step(0.09, 0.01, g) - 0.1 * step(0.03, 0, g) })
  F.add('g', (u, v, i) => { const q = deep[i]! * (0.72 + 0.5 * wob(u * 0.5, v * 0.5)), w = 0.0085 + 0.0175 * clamp((q - 0.25) * 1.33) * (1 + 0.5 * wob(u, v)); return q < 0.12 ? 0 : step(-0.2, 1.1, (w - gap[i]!) * p.k + 0.55) * clamp(0.55 + q * 0.6) }) // (a joint thinner than a dot would break into beads)
  F.lay(ROCK)
}

/** Old plaster, 5 m by 2.5 m, the quietest thing in the picture: a few big clouds of close tones, soft runs from top to bottom, one thin crack. */
export function plaster(p: Paper, _row: number, seed: string): void {
  const F = new Field(p), r = dice('pl' + seed), L = p.long, H = p.wide, pale = smoke(p, seed + 'p', 1.7, 1.1, -0.1, 0.26), glow = smoke(p, seed + 'g', 1, 0.8, -0.34, 0.16), dusk = smoke(p, seed + 'd', 1.4, 1.2, -0.2, 0.24)
  F.swells(seed + 'big', 2.5, 1.6, 0.07).add('t', (u, v) => 0.1 * pale(u, v) + 0.09 * glow(u, v) - 0.11 * dusk(u, v)).add('a', (u, v) => 0.25 * dusk(u + 0.3, v))
  for (let k = 0; k < 34; k++) { const u = r.f(0, L), v = r.f(0, H), l = r.f(0.35, 1.2), q = r.s(0.05); F.pull([[u, v], [u + q * 0.6, v + l * 0.5], [u + q, v + l]], r.f(9, 34), r.f(0.025, 0.07) * (r() < 0.55 ? 1 : -1), { side: r() < 0.5 ? 1 : -1, ends: [0.3, 0.6] }) }
  for (let k = 0; k < 9; k++) { const u = r.f(0, L), v = r.f(0, H), l = r.f(0.12, 0.45); F.pull([[u, v], [u + r.s(0.01), v + l * 0.5], [u + r.s(0.02), v + l]], r.f(1.8, 2.8), r.f(0.1, 0.17) * (r() < 0.5 ? 1 : -1), { side: 0, ends: [0.3, 0.6] }) }
  const x = r.f(0.6, L - 1), y = r.f(0.2, 0.6), P: V2[] = [[x, y], [x + 0.05, y + 0.27], [x + 0.13, y + 0.36], [x + 0.09, y + 0.7], [x + 0.19, y + 0.86], [x + 0.17, y + 1.3]]; F.pull(P.map(([a, b]): V2 => [a + 3 * PX, b]), 3, 0.16, { side: 0, corners: true }).pull(P, 3.2, 0.86, { what: 'g', max: true, side: 0, ends: [0.04, 0.85], corners: true }).pull([P[2]!, [x + 0.03, y + 0.55], [x + 0.01, y + 0.66], [x - 0.05, y + 0.84]], 2.4, 0.8, { what: 'g', max: true, side: 0, ends: [0.02, 0.95], corners: true })
  F.lay(LIME)
}
/** A brick wall, 5 m by 2.5 m. Only in some places somebody drew the bricks: three to nine that lie together, each with two or three of its sides, thicker below. In between it's the bare colour, with a few that you only see as another tone. */
export function brick(p: Paper, _row: number, seed: string): void {
  const F = new Field(p), r = dice('brk' + seed), L = p.long, H = p.wide, rows = 16, n = 14, bh = H / rows, bw = L / n, near_ = Array.from({ length: 8 }, (_, k): [number, number, number] => [((k + r.f(0.1, 0.9)) / 8) * L, r.f(0, H), r.f(0.22, 0.5)])
  const pale = smoke(p, seed + 'p', 1.8, 1, -0.12, 0.24), dusk = smoke(p, seed + 'd', 1.5, 0.9, -0.16, 0.22), wild = grit('bw' + seed, 90)
  F.swells(seed + 'big', 2.5, 1.2, 0.07).add('t', (u, v) => 0.09 * pale(u, v) - 0.12 * dusk(u, v)).add('a', (u, v) => 0.3 * dusk(u + 0.5, v))
  for (let k = 0; k < 26; k++) { const u = r.f(0, L), v = r.f(0, H), l = r.f(0.4, 1.3); F.pull([[u, v], [u + l / 2, v + r.s(0.03)], [u + l, v + r.s(0.04)]], r.f(10, 30), r.f(0.03, 0.08) * (r() < 0.5 ? 1 : -1), { side: r() < 0.5 ? 1 : -1, ends: [0.3, 0.6] }) }
  for (let c = 0; c < rows; c++) for (let k = 0; k < n; k++) {
    const x = (k + (c & 1 ? 0.5 : 0)) * bw + r.s(0.022), y = c * bh + r.s(0.008), w = bw * r.f(0.84, 0.98), h = bh * r.f(0.84, 0.94), q = Math.max(...near_.map(([a, b, R]) => { let dx = Math.abs(a - x - w / 2), dy = Math.abs(b - y - h / 2); dx = Math.min(dx, L - dx); dy = Math.min(dy, H - dy); return 1 - Math.hypot(dx * 0.72, dy * 1.35) / R })) + r.s(0.16), t = r.pick([-0.17, -0.1, 0.07, 0.12, 0.2]), I = Paper.inside([[x + 0.012, y], [x + w - 0.008, y + r.s(0.004)], [x + w, y + 0.012], [x + w - r.f(0, 0.006), y + h - 0.01], [x + w - 0.014, y + h], [x + 0.01, y + h - r.f(0, 0.005)], [x, y + h - 0.014], [x + r.f(0, 0.006), y + 0.01]])
    if (q < -0.35) continue; const drawn = q > 0, amount = drawn ? 1 : 0.55 * step(-0.35, 0, q), x1 = x + w, y1 = y + h
    F.add('t', (u, v) => { let a = u, b = v; if (a < x - 0.03) a += L; if (a > x1 + 0.03) return 0; if (b < y - 0.03) b += H; if (b > y1 + 0.03) return 0; const d = I(a, b) + 0.004 * wild((a / L) * 90, b * 25); return amount * t * step(-1.6 * PX, 1.6 * PX, d) + (drawn ? 0.14 * step(-0.5 * PX, 1.2 * PX, d) * step(7 * PX, 4 * PX, d) * step(y1 - 0.01, y + h * 0.4, b) : 0) })
    if (!drawn) continue; const ink = (P: V2[], a: number, g: number, e: [number, number]) => F.pull(P, a, g, { what: 'g', max: true, side: 0, ends: e }), g = q > 0.3 ? 1 : 0.8, s = [r() < 0.75, r() < 0.55, r() < 0.8, r() < 0.4]
    if (s[0]) ink([[x + w * r.f(0.02, 0.25), y - 1 * PX], [x + w * 0.5, y - r.f(0, 2) * PX], [x + w * r.f(0.6, 0.97), y - 1 * PX]], r.f(2, 3), g, r() < 0.5 ? [0.05, 0.5] : [0.5, 0.05]) // above: thin
    if (s[1]) ink([[x - 1 * PX, y + h * r.f(0, 0.2)], [x - 1.4 * PX, y1 - 0.02], [x + 0.012, y1 + 1 * PX], [x + w * r.f(0.1, 0.35), y1 + 1.4 * PX]], r.f(2, 3.2), g, [0.4, 0.3]) // left and round the lower corner
    if (s[2]) ink([[x + w * r.f(0.3, 0.55), y1 + 1.6 * PX], [x + w * 0.75, y1 + 2.2 * PX], [x1 - 0.004, y1 + 1.4 * PX]], r.f(3.4, 5.6), 1, [0.6, 0.08]) // below: thick where it ends
    if (s[3]) ink([[x1 + 1 * PX, y + h * r.f(0.1, 0.4)], [x1 + 1.6 * PX, y1 - 0.01]], r.f(2.2, 3.8), g, [0.5, 0.1])
  }
  F.lay(BURNT)
}
export { swell }
