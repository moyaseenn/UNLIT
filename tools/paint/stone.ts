// Stone, plaster and bricks, painted like the steps and the wall of the practice house (table/house/src/steps.ts and stone.ts, HOW-light-and-metal.md).
// How real ones look: docs/research/real/stone.md. A big calm face of nearly one tone. Along its upper edge, where feet and hands rub, a paler strip between two soft brown lines, the lower one twice as thick. At its ends that line turns down, and a second one runs out to the corner: a Y.
// Here and there a corner has broken off, or a pale chip stands between two cracks. Olive dusk and a little moss climb from the foot, where water stays. Never a black line inside a stone, never the same line all the way round, never a wall where every brick is drawn.
// The six colours of stone: dark is the brown breath beside a crack, light is worn stone, WEAR IS MOSS, COOL IS OLIVE. So a rule's `wear` says how mossy a stone is.
import { Field, PX, flecks, near, smoke, type Family } from './hand.ts'
import { Paper, clamp, dice, grit, mix, step, type Dice, type V2 } from './paper.ts'
import { CELL, CELLS, fade, piece } from './wood.ts'

/** six colours: dark, own, light, worn, line, cool. The script in for-engine puts them into colours.ts as stone, cream and brick */
export const ROCK: Family = ['#2e211d', '#655d59', '#93817e', '#465618', '#1f1410', '#525e3e']
export const LIME: Family = ['#a5672f', '#d6ac78', '#e2bd8c', '#a9583a', '#3a1d0e', '#bf8a50']
export const BURNT: Family = ['#552317', '#9a4f35', '#bd7650', '#b98450', '#2a120c', '#835040']

const shake = grit('stone hand', 128)
/** A line in stone: soft and dark brown, thick and thin by turns, with a brown breath on both sides. w: how wide it is on its way, in dots. */
function crack(F: Field, path: V2[], w: number[], o: { strong?: number; breath?: number; corners?: boolean } = {}): void {
  const strong = o.strong ?? 1, breath = o.breath ?? 0.17, off = path[0]![0] * 97 + path[0]![1] * 31, long = path.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - path[i - 1]![0], q[1] - path[i - 1]![1]) : 0), 0)
  const wide = (t: number) => { const x = t * (w.length - 1), i = Math.min(w.length - 2, Math.floor(x)); return mix(w[i]!, w[i + 1]!, x - i) * (1 + 0.2 * shake(t * long * 20 + off, 0)) }
  near(F.p, path, (Math.max(...w) * 2 + 4) * PX, (i, t, d) => {
    const h = wide(t) / 2, y = Math.abs(d) / PX, thin = clamp(h * 1.7)
    F.g[i] = Math.max(F.g[i]!, strong * thin * step(h + 1.3, h - 1, y)); F.t[i]! -= breath * strong * thin * (1 - step(h * 0.6, h * 2.6 + 3.4, y))
  }, o.corners)
}
/** Pale stone inside these corners, its border crisp. lick: a brighter pull through its middle */
function pale(F: Field, l: V2[], amount: number, lick?: V2[]): void {
  const In = Paper.inside(l), x0 = Math.min(...l.map(q => q[0])) - 0.05, x1 = Math.max(...l.map(q => q[0])) + 0.05, L = F.p.long
  F.add('t', (u, v) => { let x = u; if (x < x0) x += L; if (x > x1) return 0; const d = In(x, v); return d > -0.02 ? amount * step(-0.7 * PX, 0.9 * PX, d) : 0 })
  if (lick) F.pull(lick, 4, amount * 0.45, { side: 0, ends: [0.3, 0.6] })
}
/** A chip: two cracks that begin a finger apart at an edge and run towards each other, worn stone between them. */
function chip(F: Field, from: V2, to: V2, open: number, r: Dice): void {
  const l = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1, nx = -(to[1] - from[1]) / l, ny = (to[0] - from[0]) / l, s = r() < 0.5 ? 1 : -1, bend = r.s(0.1) * l, on = (a: V2, k: number, b = bend): V2 => [mix(a[0], to[0], k) + nx * b, mix(a[1], to[1], k) + ny * b]
  const B: V2 = [from[0] + nx * open * s, from[1] + ny * open * s], a = [from, on(from, 0.3, bend * 0.7), on(from, 0.65), to], b = [B, on(B, 0.3, bend * 0.4), on(B, 0.7), [mix(from[0], to[0], 0.94), mix(from[1], to[1], 0.94)] as V2]
  pale(F, [...a, ...[...b].reverse()], r.f(0.3, 0.42), [on([(from[0] + B[0]) / 2, (from[1] + B[1]) / 2], 0.05), on([(from[0] + B[0]) / 2, (from[1] + B[1]) / 2], 0.55)])
  crack(F, a, [r.f(1.8, 2.4), r.f(3.4, 4.4), r.f(3, 4), 1.2]); crack(F, b, [1.6, r.f(2.4, 3.2), r.f(2.6, 3.4), 1.1])
}
/** The calm face of a stone: close tones that melt into each other, olive where it's damp, one or two faint pale pulls of the brush. */
function face(F: Field, seed: string, k = 1): void {
  const { p } = F, r = dice('face' + seed), warm = smoke(p, seed + 'p', 1.2, 0.4, -0.12, 0.34), dusk = smoke(p, seed + 'd', 1.0, 0.36, -0.16, 0.32), damp = smoke(p, seed + 'c', 1.1, 0.36, -0.16, 0.34), wet = smoke(p, seed + 'w', 0.5, 0.2, -0.3, 0.3)
  F.swells(seed + 'big', 1.7, 0.6, 0.04 * k).add('t', (u, v) => k * (0.07 * warm(u, v) - 0.08 * dusk(u, v))).add('a', (u, v) => clamp(0.5 * damp(u, v) + 0.34 * wet(u, v)))
  for (let n = 0; n < 7; n++) { const u = r.f(0, p.long), v = r.f(0.03, p.wide - 0.03), l = r.f(0.08, 0.3); F.pull([[u, v], [u + l * 0.5, v + r.s(0.004)], [u + l, v + r.s(0.008)]], r.f(2.6, 5), r.f(0.14, 0.28), { side: 0, ends: [0.2, 0.5] }) }
}
/** The front of a cut stone, a kerb, a step. A slice as high as the stone is cut out of it. */
export function stone(p: Paper, row: number, seed: string): void {
  const F = new Field(p), r = dice('stone' + seed), H = p.wide; face(F, seed)
  for (let k = 0; k < (row ? 3 : 1); k++) { // a crack that goes all the way down, once with a branch
    const u = (k + r.f(0.2, 0.8)) * p.long / (row ? 3 : 1), x = (a: number) => u + a, P: V2[] = [[x(r.s(0.02)), -0.02], [x(r.s(0.03)), H * 0.2], [x(r.s(0.03)), H * 0.42], [x(r.s(0.05)), H * 0.7], [x(r.s(0.05)), H + 0.02]]
    crack(F, P, [2, r.f(2.8, 3.6), 2.2, r.f(2.4, 3.4), 1.6], { strong: r.pick([1, 0.86, 0.7]) }); if (k === 1) crack(F, [P[2]!, [P[2]![0] + 0.05, H * 0.52], [P[2]![0] + r.f(0.1, 0.18), H * r.f(0.6, 0.72)]], [2.6, 2.2, 1])
  }
  F.lay(ROCK)
}
/** The long edges of a stone, v = 0 is the edge. up: the worn strip between its two lines. down: brown dusk, olive, and here and there moss that climbs. */
export function edgeStone(p: Paper, up: boolean, seed: string): void {
  const F = new Field(p), r = dice('es' + seed), n = 22, A = grit('esa' + seed, n), B = grit('esb' + seed, n * 5), s = n / p.long, wob = (u: number, k: number) => A(u * s, k) * 0.75 + B(u * s * 5, k + 3) * 0.3
  if (up) {
    const high = (u: number) => 15 + 2 * A(u * s, 2) + 0.7 * B(u * s * 5, 5), on = flecks(p, seed + 'on', 0.7, 9, -0.42, 0.4), streak = flecks(p, seed + 'st', 0.22, 0.012, -0.1, 0.4)
    F.add('t', (u, v) => { const y = v / PX, h = high(u), w = on(u, 0); return w * step(h + 0.6, h - 1.8, y) * step(0.6, 2.6, y) * (0.26 + 0.14 * streak(u, v)) - 0.06 * step(h + 12, h, y) * step(h - 1, h + 2, y) })
    piece(p, r, [0.6, 1.9], [0.02, 0.12], (u, l) => crack(F, Array.from({ length: 11 }, (_, i): V2 => { const x = u + (l * i) / 10; return [x, (high(x % p.long) + 1) * PX] }), [1.8, r.f(3.2, 4), r.f(3.6, 4.6), r.f(3, 3.8), r.f(3.6, 4.6), r.f(2.8, 3.8), 1.8])) // the thick one below
    piece(p, r, [0.3, 1.1], [0.1, 0.5], (u, l) => { const y = r.f(1.4, 2.6); crack(F, [[u, y * PX], [u + l * 0.35, (y + r.s(0.7)) * PX], [u + l * 0.7, (y + r.s(0.7)) * PX], [u + l, y * PX]], [1, r.f(1.6, 2.4), r.f(1.4, 2.2), 1], { strong: 0.66, breath: 0.08 }) }) // the thin one above, broken
  } else {
    const olive = (u: number) => 17 + 15 * wob(u, 4)
    F.add('t', (u, v) => { const y = v / PX, w = 9 + 5 * wob(u, 9); return -0.13 * (1 - step(w * 0.2, w, y)) }).add('a', (u, v) => { const h = olive(u), y = v / PX; return 0.62 * (1 - step(h * 0.35, h, y + 3 * B(u * s * 9, v * 40))) })
    const moss = smoke(p, seed + 'mo', 0.8, 0.5, -0.2, 0.3); F.add('b', (u, v) => clamp(1.3 * moss(u, v) * (1 - step(4, 25, v / PX + 6 * B(u * s * 3, v * 14 + 9)))))
  }
  F.lay(ROCK)
}
/** The end of a stone, seen from its upper corner: u = how far from the end, v = how far below the upper edge. The worn strip turns down here. The fourth mask says where the lines of the long edge stop. */
export function endStone(p: Paper, row: number, seed: string): void {
  const F = new Field(p), r = dice('xs' + seed), all = [...Array(CELLS).keys()]
  for (const c of all) {
    const u0 = c * CELL, at = (x: number, y: number): V2 => [u0 + x * PX, y * PX], kind = (c + row * 3) % 4, w = r.f(10, 16), b = 16, deep = r.f(62, 118), lean = r.s(5), here = (u: number) => u >= u0 && u < u0 + CELL
    if (kind === 3) { // calm: only the strip goes on to the end, and a soft crack leaves it
      const x = r.f(34, 70), a = r.s(22); crack(F, [at(x, b), at(x + a * 0.4, b + 16), at(x + a, b + r.f(30, 58))], [3, 2.6, 1]); continue }
    F.add('a', (u, v) => (here(u) ? step(w + 2, w - 2, (u - u0) / PX) * step(b - 6, b - 3, v / PX) * step(b + 9, b + 6, v / PX) : 0))
    if (kind === 1) { // the corner is gone: a crisp pale patch
      const x = r.f(20, 38), y = r.f(18, 40), k = r.f(0.45, 0.65), l: V2[] = [at(0, 0), at(x, 0), at(x * k + 2, y * k), at(0, y)]
      pale(F, l, 0.44, [at(3, y * 0.5), at(x * 0.6, 4)]); F.add('a', (u, v) => (here(u) ? step(-1.5 * PX, 1.5 * PX, Paper.inside(l)(u, v)) : 0)); crack(F, [at(x + 1, -2), at(x * k + 3, y * k + 1), at(-1, y + 1)], [2.4, 3.8, 2.4], { corners: true }); crack(F, [at(x * k + 3, y * k + 1), at(w + lean * 0.3, y + 14), at(w + lean, deep)], [3.4, 2.8, 1]); continue }
    F.add('t', (u, v) => { if (!here(u)) return 0; const x = (u - u0) / PX, y = v / PX; return 0.15 * step(w + 0.6, w - 1.6, x) * step(b - 2, b + 6, y) * step(deep * 1.1, deep * 0.4, y) })
    crack(F, [at(w + 13, b + 1), at(w + 4, b + 2), at(w, b + 9), at(w + lean * 0.4, b + 30), at(w + lean, deep)], [3.2, 3.8, 3.6, 3, 1.2]); crack(F, [at(w + 1, b + 5), at(w * 0.5, b * 0.45), at(1, 0)], [3, 2.4, 1.4]) // the line turns down, and one runs out to the corner
    if (kind === 2) { const x = r.f(46, 74), y = r.f(44, 90); chip(F, at(x, 0), at(x + r.s(24), y), r.f(11, 18) * PX, r) }
  }
  fade(F).lay(ROCK)
}

/** Where one stone ends and the next begins, along the whole strip: lengths between a and b, and the last one meets the first. */
function cuts(r: Dice, long: number, a: number, b: number): number[] { const l = [r.f(0, a)], end = l[0]! + long; for (;;) { const u = l[l.length - 1]! + r.f(a, b); if (end - u < a) return l; l.push(u) } }

/** A wall of cut blocks, joints and all. Rows lie on top of each other, v = 0 is the top of one. Every block has its own length and its own tone, and only some of them their worn edge, a broken corner, a crack. */
export function blocks(p: Paper, row: number, seed: string): void {
  const F = new Field(p), r = dice('bl' + seed), H = p.wide, L = p.long, C = cuts(r, L, 0.45, 1.25), own = C.map((_, k) => (k % 3 === row ? r.f(-0.16, -0.07) : r.f(-0.03, 0.09))), damp = C.map(() => (r() < 0.3 ? r.f(0.3, 0.6) : 0)), n = 22, A = grit('bla' + seed, n), wob = (u: number, k: number) => A((u / L) * n, k)
  const who = (u: number) => { let k = C.length - 1; for (let i = 0; i < C.length; i++) if (u >= C[i]!) k = i; return u < C[0]! ? C.length - 1 : k }; face(F, seed, 0.85)
  F.add('t', (u, v) => own[who(u)]! - 0.1 * step(H * 0.6, H, v)).add('a', u => damp[who(u)]!)
  C.forEach((a, k) => {
    const b = C[k + 1] ?? C[0]! + L, l = b - a, mid = r.f(0.35, 0.65), top = (u: number) => (13 + 2.4 * wob(u, k)) * PX
    if (r() < 0.62) { // its upper edge is worn, a part of the way
      const x0 = a + r.f(0.02, 0.3) * l, x1 = b - r.f(0.02, 0.3) * l, P = Array.from({ length: 6 }, (_, i): V2 => { const x = mix(x0, x1, i / 5); return [x, top(x)] })
      pale(F, [[x0, 2 * PX], [x1, 2 * PX], ...P.reverse()], 0.2); crack(F, P, [1.4, r.f(2.4, 3.2), r.f(2.8, 3.6), r.f(2, 3), 1.4]) }
    if (r() < 0.5) { // a corner: broken off, or only cracked
      const right = r() < 0.5, x = right ? b : a, s = right ? -1 : 1, w = r.f(0.07, 0.15), h = r.f(0.08, 0.19), low = r() < 0.4, y = low ? H : 0, d = low ? -1 : 1, l3: V2[] = [[x, y], [x + s * w, y], [x + s * w * mid, y + d * h * mid], [x, y + d * h]]
      if (r() < 0.6) pale(F, l3, 0.26); crack(F, [[x + s * w, y], [x + s * w * mid, y + d * h * mid], [x, y + d * h]], [2, 3.4, 2], { corners: true }) }
    else if (r() < 0.45) { const x = mix(a, b, mid), s = r.s(0.06); r() < 0.5 ? chip(F, [x, 0], [x + s, H * r.f(0.4, 0.7)], r.f(12, 20) * PX, r) : crack(F, [[x, 0], [x + s, H * 0.3], [x + s * 0.4, H * 0.55], [x + s * 1.6, H]], [2.6, 3, 2.4, 1.4]) }
    crack(F, [[a, -0.02], [a + r.s(0.012), H * 0.3], [a + r.s(0.012), H * 0.7], [a, H + 0.02]], [4.4, r.f(3.4, 4.6), r.f(3.2, 4.4), 4.6], { breath: 0.2 }) // the joint beside it
  })
  crack(F, Array.from({ length: 41 }, (_, i): V2 => [(i / 40) * L, (0.8 + 0.8 * wob((i / 40) * L, 50)) * PX]), [4.4, 5.4, 4, 5.2, 4.4, 5.6, 4.4], { breath: 0.2 }) // and the one above
  const moss = smoke(p, seed + 'mo', 0.9, 0.5, -0.32, 0.26); F.add('b', (u, v) => clamp(1.2 * moss(u, v)) * step(H - 30 * PX, H - 5 * PX, v + 6 * PX * wob(u * 3, 9)))
  F.lay(ROCK)
}

/** The paving, 10 m by 5 m, seen from low down. u runs along the street, v across it. Stones lie across the way in straight rows, and the joints of two rows never meet. Most joints are only a change of tone, some are drawn. */
export function cobble(p: Paper, _row: number, seed: string): void {
  const F = new Field(p), r = dice('co' + seed), L = p.long, H = p.wide, D = PX * 2, rows = 25, w = L / rows, n = 25, A = grit('w1' + seed, n, n), B = grit('w2' + seed, 80, 40), bend = (u: number, v: number) => 0.016 * A((u / L) * n, (v / H) * n) + 0.006 * B((u / L) * 80, (v / H) * 40)
  // rows of slightly different width, stones of different length
  const edge = Array.from({ length: rows }, (_, k) => k * w + r.s(0.045)), at = (k: number) => edge[((k % rows) + rows) % rows]! + Math.floor(k / rows) * L, C = edge.map(() => cuts(r, H, 0.5, 1.2)), tone_ = C.map(c => c.map(() => r.pick([-0.17, -0.08, -0.03, 0, 0.04, 0.07, 0.12]))), wet = C.map(c => c.map(() => (r() < 0.2 ? r.f(0.2, 0.45) : 0)))
  const place = (u: number, v: number) => { let k = Math.floor(u / w) + 1; while (u < at(k)) k--; const c = C[((k % rows) + rows) % rows]!, y = v < c[0]! ? v + H : v; let i = c.length - 1; while (y < c[i]!) i--; const a = c[i]!, b = c[i + 1] ?? c[0]! + H; return { k: ((k % rows) + rows) % rows, i, left: u - at(k), right: at(k + 1) - u, up: y - a, down: b - y } }
  const pale_ = smoke(p, seed + 'p', 2.6, 1.1, -0.14, 0.3), dusk = smoke(p, seed + 'd', 2.2, 0.9, -0.16, 0.3), damp = smoke(p, seed + 'c', 3, 1.2, -0.2, 0.3), grass = smoke(p, seed + 'g', 1.6, 0.9, -0.34, 0.2)
  F.swells(seed + 'big', 3.3, 1.6, 0.06).add('t', (u, v) => { const q = place((u + bend(u, v) + L) % L, (v + bend(v, u) + H) % H), rim = Math.min(q.left, q.right, q.up, q.down) / D; return 0.08 * pale_(u, v) - 0.1 * dusk(u, v) + tone_[q.k]![q.i]! - 0.13 * (1 - step(0.4, 5, rim)) + 0.05 * step(3, 6, rim) * step(12, 6, Math.min(q.up, q.left) / D) }) // crowned: darker towards every joint, a little rubbed on the side the light comes from
    .add('a', (u, v) => { const q = place((u + bend(u, v) + L) % L, (v + bend(v, u) + H) % H); return 0.35 * damp(u, v) + wet[q.k]![q.i]! })
    .add('b', (u, v) => { const q = place((u + bend(u, v) + L) % L, (v + bend(v, u) + H) % H); return grass(u, v) * (1 - step(1.4, 3.6, Math.min(q.left, q.right, q.up, q.down) / D + 1.5 * B((u / L) * 80 + 7, (v / H) * 40))) }) // grass and moss live in the joints
  const draw = (P: V2[], wide: number, k: number) => crack(F, P.map(([u, v]): V2 => [u - bend((u + L) % L, (v + H) % H), v - bend((v + H) % H, (u + L) % L)]), [2, wide, wide * 0.8, wide, 2], { strong: k, breath: 0.12 })
  C.forEach((c, k) => {
    for (let v = r.f(0, 0.8); v < H; v += r.f(0.5, 1.3)) { const l = r.f(0.5, 1.5); if (r() < 0.6) draw(Array.from({ length: 7 }, (_, i): V2 => [at(k), v + (l * i) / 6]), r.f(4, 6.5), r.pick([1, 0.8, 0.62])); v += l } // the long joints, broken off and taken up again
    c.forEach(y => { if (r() < 0.55) draw([[at(k) + 0.01, y], [at(k) + w * 0.35, y], [at(k) + w * 0.7, y], [at(k + 1) - 0.01, y]], r.f(4, 6.5), r.pick([1, 0.8, 0.62])) })
  })
  F.lay(ROCK)
}

/** A brick that is only half there: a soft fill, a thin brown line that breaks off and starts again, a pale line beside it where the light catches the edge. */
function halfBrick(F: Field, r: Dice, x: number, y: number, w: number, h: number, o: { fill: number; sides: number; thick?: number }): void {
  const b = PX, k = o.thick ?? 1, line = (P: V2[], wide: number, s: V2) => { F.pull(P.map(([u, v]): V2 => [u + s[0] * 2.6 * b, v + s[1] * 2.6 * b]), 3, 0.16, { side: 0, ends: [0.2, 0.3] }); crack(F, P, [0.8, wide * k, wide * 0.6 * k, wide * 0.9 * k, 0.6], { strong: 0.92, breath: 0.07 }) }
  pale(F, [[x + 2 * b, y], [x + w * 0.5, y - b], [x + w - 2 * b, y + b], [x + w, y + h * 0.5], [x + w - 3 * b, y + h], [x + w * 0.4, y + h - b], [x + 2 * b, y + h], [x - b, y + h * 0.5]], o.fill)
  const S: (() => void)[] = [() => line([[x + w * r.f(0.02, 0.2), y - b], [x + w * 0.5, y - 2 * b], [x + w * r.f(0.7, 0.98), y - b]], r.f(1.6, 2.4), [0, 1]), () => line([[x - b, y + h * r.f(0, 0.2)], [x - 2 * b, y + h * 0.7], [x + 2 * b, y + h + b], [x + w * r.f(0.12, 0.35), y + h + 2 * b]], r.f(1.8, 2.8), [1, -0.6]), () => line([[x + w * r.f(0.25, 0.5), y + h + 2 * b], [x + w * 0.75, y + h + 2.6 * b], [x + w - b, y + h + b]], r.f(2.6, 3.8), [0, -1]), () => line([[x + w + b, y + h * r.f(0.05, 0.35)], [x + w + 2 * b, y + h * 0.7], [x + w, y + h]], r.f(1.8, 3), [-1, 0])]
  for (let i = 0, q = r.int(0, 3); i < o.sides; i++) S[(q + i * (i > 1 ? 1 : 2)) % 4]!()
}
/** Old plaster, 5 m by 2.5 m, the quietest thing in the picture: soft clouds of close tones that melt into each other, damp runs, a few half-drawn bricks where it has worn thin, one crack that starts at a stone. */
export function plaster(p: Paper, _row: number, seed: string): void {
  const F = new Field(p), r = dice('pl' + seed), L = p.long, H = p.wide, warm = smoke(p, seed + 'p', 1.5, 1, -0.1, 0.42), dusk = smoke(p, seed + 'd', 1.3, 1, -0.16, 0.4), damp = smoke(p, seed + 'c', 1.1, 0.9, -0.24, 0.36)
  F.swells(seed + 'big', 2.5, 1.6, 0.06).swells(seed + 'mid', 0.9, 0.6, 0.05).add('t', (u, v) => 0.13 * warm(u, v) - 0.1 * dusk(u, v)).add('a', (u, v) => 0.4 * damp(u, v))
  for (let k = 0; k < 22; k++) { const u = r.f(0, L), v = r.f(0, H), l = r.f(0.25, 0.8), q = r.s(0.04); F.pull([[u, v], [u + q * 0.6, v + l * 0.5], [u + q, v + l]], r.f(14, 40), r.f(0.02, 0.05) * (r() < 0.5 ? 1 : -1), { side: 0, ends: [0.4, 0.6] }) } // where it ran while it was wet
  for (const [x, y, n] of [[r.f(0.4, 1.2), r.f(0.3, 1), 3], [r.f(2, 2.9), r.f(1.2, 2), 2], [r.f(3.5, 4.4), r.f(0.4, 1.7), 3]] as const) for (let i = 0; i < n; i++) halfBrick(F, r, x + [0, 0.36, -0.14][i]! + r.s(0.02), y + [0, 0.02, 0.2][i]! + r.s(0.01), r.f(0.26, 0.36), r.f(0.12, 0.15), { fill: r.pick([-0.12, -0.16, 0.07]), sides: r.int(1, 3), thick: 0.8 })
  const x = r.f(1.4, 1.8), y = r.f(0.05, 0.2), P: V2[] = [[x, y], [x + 0.03, y + 0.2], [x - 0.03, y + 0.42], [x + 0.02, y + 0.7], [x - 0.01, y + 0.98]]; F.pull(P.map(([a, b]): V2 => [a + 4 * PX, b]), 4, 0.14, { side: 0 }); crack(F, P, [1, 2.6, 3.4, 2.2, 0.8]); crack(F, [P[2]!, [x - 0.1, y + 0.5], [x - 0.13, y + 0.6]], [2, 1.6, 0.6], { breath: 0.08 })
  F.lay(LIME)
}
/** A brick wall, 5 m by 2.5 m. Only in some places somebody drew the bricks: three to nine that lie together, each with two or three of its sides. In between it's the bare colour, with a few that you only see as another tone. */
export function brick(p: Paper, _row: number, seed: string): void {
  const F = new Field(p), r = dice('brk' + seed), L = p.long, H = p.wide, rows = 16, n = 14, h = H / rows, w = L / n, spots = Array.from({ length: 7 }, (_, k): [number, number, number] => [((k + r.f(0.1, 0.9)) / 7) * L, r.f(0, H), r.f(0.22, 0.5)]), warm = smoke(p, seed + 'p', 1.5, 1, -0.1, 0.4), dusk = smoke(p, seed + 'd', 1.3, 0.9, -0.16, 0.36)
  F.swells(seed + 'big', 2.5, 1.2, 0.07).add('t', (u, v) => 0.1 * warm(u, v) - 0.11 * dusk(u, v)).add('a', (u, v) => 0.35 * dusk(u + 0.5, v))
  for (let c = 0; c < rows; c++) for (let k = 0; k < n; k++) {
    const x = (k + (c & 1 ? 0.5 : 0)) * w + r.s(0.02), y = c * h + r.s(0.006), near_ = Math.max(...spots.map(([a, b, R]) => { let dx = Math.abs(a - x - w / 2), dy = Math.abs(b - y - h / 2); dx = Math.min(dx, L - dx); dy = Math.min(dy, H - dy); return 1 - Math.hypot(dx * 0.72, dy * 1.35) / R })) + r.s(0.16)
    if (near_ < -0.35) continue; const drawn = near_ > 0, much = drawn ? 1 : 0.5 * step(-0.35, 0, near_); halfBrick(F, r, x, y, w * r.f(0.86, 0.95), h * r.f(0.8, 0.88), { fill: much * r.pick([-0.2, -0.12, 0.08, 0.13, 0.2]), sides: drawn ? r.int(2, 3) : 0 }) }
  F.lay(BURNT)
}
