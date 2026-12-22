// Plants for a harbour by the sea at night: shore grass, thick salty leaves, round leaves out of a crack, a climber, a bush in a pot. No lawn, no jungle.
//   m.tuft([-4.7, 0, -.2], { high: 1.1, lean: -.6 })            grass and thick leaves for the foot of a wall     (133 triangles, low with 7 blades 112)
//   m.crack([2.1, .2, .9], { size: .8 })                        round leaves out of a joint between stones        (78, four on flat ground 54)
//   m.vine([[-4.4, .3], [-4, 2], [-3.9, 5]], { hang: .8 })      climbs over whatever is there, hangs over an edge (about 110 a metre, what hangs counts too)
//   m.bush([4.9, 0, .2], { high: 1.7, pot: .42 })               a bush in a pot                                   (579)
//   m.bush([1.6, 4.3, .2], { high: .55, pot: .18 })             under .8 m high: a small thick-leaved plant       (177)
//   m.mark('moss', [x, y])  m.mark('moss2', …)  m.mark('cushion', …)   moss, laid on like every mark                (about 100 to 140, on flat boards 40 to 95)
// Measured on the bench, page ?what=plants, window.prices.
// Call them last, after m.pieces and the marks: a mark is thrown at the house from the front and would land on a leaf.
//
// A leaf is a thin strip with the outline of its painted picture (render/paint/leaves.ts), so its black border is painted, it gets no outline of its own (weight 0) and nothing is cut out.
// It has one side only, the one that looks at the street, and that is half the price: whoever puts a plant where one can walk round it says { both: true }.
// Everything below is in the metres of the pen: x along the house, y up, z towards the reader.
import { LEAVES, type LeafName } from '../render/paint/leaves'
import { PAINT, PLAIN } from '../render/paint/names'
import { paint } from '../render/paint/colours'
import { rng, type Pen, type V2, type V3 } from './pen'
import type { Make } from './make'
import { TAU } from './strip'

const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }, mix = (a: number, b: number, t: number) => a + (b - a) * t, mix3 = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]
/** where the light comes from: the bright half of a leaf looks this way */
const LIGHT: V3 = [-0.45, 0.8, 0.35]

interface Grown {
  /** where it is held, which way it grows, which way its upper side looks */
  foot: V3; way: V3; face: V3
  /** how long, and how wide (1 = as it is painted; without a word it keeps its shape). A width near 1 keeps the black border as thick as it was painted */
  size?: number; wide?: number
  /** how far its tip sinks, in parts of its length; and which way that is */
  droop?: number; pull?: V3
  /** how far its two halves are folded back along the middle (radians). 0: one flat strip, half as many triangles */
  fold?: number
  /** how much the wind moves its foot and its tip, 0..1 */
  sway?: [number, number]
  both?: boolean
}
/** One leaf. The pen already holds its colour. */
function leaf(p: Pen, name: LeafName, o: Grown): void {
  const d = LEAVES[name], k = o.size ?? 1, L = d.long * k, w = o.wide ?? k, way = norm(o.way), pull = o.pull ?? [0, -1, 0], sink = (o.droop ?? 0) * L, f = o.fold ?? 0, [s0, s1] = o.sway ?? [0, 0.2], was = p.both
  p.both = was || (o.both ?? norm(o.face)[2] < 0.12)
  const at = (t: number) => { // its middle line: straight on, and more and more down
    const c = add(add(o.foot, way, L * t), pull, sink * t ** 1.8), T = norm(add([way[0] * L, way[1] * L, way[2] * L], pull, sink * 1.8 * Math.max(t, 1e-3) ** 0.8)), N = norm(add(o.face, T, -dot(o.face, T))); return { c, N, S: cross(N, T) }
  }
  const flip = dot(at(0.5).S, LIGHT) < 0 ? -1 : 1 // its bright half looks up, whichever way it grows
  if (d.kind === 'coin') { // a saucer on a stalk: its middle lies deeper than its rim
    const { c, N, S } = at(0), T = cross(S, N), m = add(c, N, -0.16 * L), put = (q: V3, n: V3, x: number, y: number) => p.vert(...q, ...n, d.at[0] + x, d.at[1] + y, s1), R = d.long
    const mid = put(m, N, R * 0.1, R * 0.12), rim = d.cuts.map(([r], i) => { const a = (i / d.cuts.length) * Math.PI * 2, x = Math.cos(a) * r, y = Math.sin(a) * r, q = add(add(c, T, x * L), S, y * L); return put(q, norm(add(add(N, T, x * 0.45), S, y * 0.45)), x * R, -y * R) }) // the picture's right is the way it grows
    rim.forEach((a, i) => p.face(mid, a, rim[(i + 1) % rim.length]!)); p.both = was; return
  }
  let prev: number[] = []
  d.cuts.forEach(([t, up, down], i) => {
    const { c, N, S } = at(t), u = d.at[0] + t * d.long, sw = mix(s0, s1, t ** 1.5), tip = up + down < 1e-6, C = Math.cos(f), Q = Math.sin(f), side = (s: number, r: number): V3 => add(add(c, S, s * r * w * C), N, -r * w * Q)
    const lit = norm(add(N, S, flip * (f ? Math.tan(f) : 0.42))), dim = norm(add(N, S, -flip * (f ? Math.tan(f) : 0.42))), y = d.at[1], v = (q: V3, n: V3, dy: number) => p.vert(...q, ...n, u, y + dy, sw)
    const row = f ? (tip ? [v(c, lit, 0), v(c, lit, 0), v(c, dim, 0), v(c, dim, 0)] : [v(side(flip, up), lit, -up), v(c, lit, 0), v(c, dim, 0), v(side(-flip, down), dim, down)]) : tip ? [v(c, N, 0), v(c, N, 0)] : [v(side(flip, up), lit, -up), v(side(-flip, down), dim, down)]
    if (i) for (let j = 0; j + 1 < row.length; j += 2) { if (tip) p.face(prev[j]!, prev[j + 1]!, row[j]!); else p.face(prev[j]!, prev[j + 1]!, row[j + 1]!, row[j]!) }
    prev = row
  })
  p.both = was
}
/** The pen gets a new thing that is painted with leaves and has no outline. Every plant is one thing, so asleep only its outside catches the moon. */
const take = (p: Pen, mat: string) => { p.ink(mat, PAINT.leaf); p.weight = 0 }, tint = (p: Pen, mat: string) => { p.mat = p.mat2 = paint(mat) }

export interface Tuft { /** how tall its tallest blade is */ high?: number; /** how far apart its outer blades stand */ wide?: number; /** -1 leans all the way to the left, 1 to the right */ lean?: number; blades?: number; /** how many thick leaves lie at its foot */ thick?: number; /** one stalk with seeds */ ear?: boolean; /** one dead blade that broke over */ dry?: boolean; seed?: number; both?: boolean }
/** Shore grass at the foot of a wall. Never in a row and never as a hedge: one clump, tall in the middle, and then nothing for a while. */
export function tuft(m: Make, at: V3, o: Tuft = {}): void {
  const p = m.p, r = rng((o.seed ?? 1) * 7919), n = o.blades ?? 9, high = o.high ?? 1, wide = o.wide ?? high * 0.3, lean = o.lean ?? 0, names = ['blade0', 'blade1', 'blade2', 'blade3'] as const, broad = 0.55 + 0.42 * Math.min(1.1, high), was = p.both; p.both = !!o.both
  m.under(at[0] + lean * 0.1, at[1], at[2] + 0.06, wide + high * 0.75, high * 0.42, 0.9); take(p, 'shore')
  for (let i = 0; i < n; i++) { // every second one stands behind: dark, slim and tall. The ones in front are short, wide and bright
    const f = n > 1 ? (i / (n - 1)) * 2 - 1 : 0, back = i % 2 === 0, a = lean * 0.45 + f * (back ? 0.62 : 0.85) + r.range(-0.1, 0.1), name = back ? names[r.int(0, 1)]! : names[r.int(1, 3)]!, len = high * (back ? 1.04 - 0.3 * Math.abs(f) ** 1.5 : 0.74 - 0.16 * Math.abs(f)) * r.range(0.92, 1.08)
    tint(p, back ? 'shoreDark' : 'shore')
    leaf(p, name, { foot: [at[0] + f * wide * 0.36 + r.range(-0.015, 0.015), at[1] - 0.02, at[2] + (back ? -0.06 : 0.05) + (i % 4) * 0.015], way: [Math.sin(a), Math.cos(a), back ? -0.04 : r.range(0.05, 0.22)], face: [r.range(-0.45, 0.45), 0.2, 1], size: len / LEAVES[name].long, wide: (back ? 0.84 : 1.02) * broad * r.range(0.9, 1.08), droop: 0.05 + 0.3 * Math.abs(a) + r.range(0, 0.1), sway: [0, 0.2 * high] })
  }
  if (o.dry ?? n > 5) { tint(p, 'shore'); const s = lean ? Math.sign(lean) : r.chance(0.5) ? 1 : -1; leaf(p, 'dry', { foot: [at[0] + s * wide * 0.4, at[1], at[2] + 0.1], way: [s * 0.8, 0.72, 0.25], face: [-s * 0.3, 0.6, 0.8], size: (high * 0.8) / 0.95, wide: broad, droop: 0.62, sway: [0, 0.16 * high] }) }
  if (o.ear) { tint(p, 'shore'); const a = lean * 0.3 + r.range(-0.1, 0.1); leaf(p, 'ear', { foot: [at[0], at[1], at[2] - 0.05], way: [Math.sin(a), Math.cos(a), 0], face: [0.2, 0, 1], size: (high * 1.3) / 1.25, wide: broad * 0.95, droop: 0.24, pull: [Math.sign(lean || 1), -0.5, 0], sway: [0, 0.32 * high] }) }
  tint(p, 'salt'); const t = o.thick ?? 2; for (let i = 0; i < t; i++) { const s = i % 2 ? -1 : 1, q = t > 2 && i === 2 ? 0.15 : s * r.range(0.72, 0.95), name = (['spoon1', 'spoon2', 'spoon0'] as const)[i % 3]!; leaf(p, name, { foot: [at[0] + q * wide * 0.28, at[1] + 0.02, at[2] + 0.14 + i * 0.03], way: [q, 0.62 + r.range(-0.12, 0.12), 0.42], face: [-q * 0.45, 0.75, 0.75], size: (high * r.range(0.52, 0.62)) / LEAVES[name].long, droop: 0.34, fold: 0.3, sway: [0, 0.07 * high] }) }
  p.both = was
}
export interface Crack { size?: number; /** how many round leaves, how many blades between them */ coins?: number; blades?: number; lean?: number; /** how far the first ones hang down over the edge of the stone. 0: it grows out of flat ground */ over?: number; seed?: number; both?: boolean }
/** Round leaves and a few short blades that come out of a crack. */
export function crack(m: Make, at: V3, o: Crack = {}): void {
  const p = m.p, r = rng((o.seed ?? 1) * 6151), k = o.size ?? 1, n = o.coins ?? 5, lean = o.lean ?? 0, low = o.over ? -o.over / k : 0.17, was = p.both; p.both = !!o.both; m.under(at[0], at[1], at[2] + 0.04, 0.75 * k, 0.4 * k, 0.8); take(p, 'coin')
  for (let i = 0; i < (o.blades ?? 2); i++) { tint(p, 'shoreDark'); const a = lean * 0.5 + (i ? 0.55 : -0.5) + r.range(-0.15, 0.15); leaf(p, i % 2 ? 'blade2' : 'blade3', { foot: [at[0] + a * 0.06 * k, at[1] - 0.01, at[2] - 0.05], way: [Math.sin(a), Math.cos(a), 0], face: [0.2, 0.2, 1], size: 0.56 * k, wide: 0.62 * k, droop: 0.2, sway: [0, 0.1 * k] }) }
  for (let i = 0; i < n; i++) { // they spill out of the joint: the first ones low and in front, over the edge, the last ones small and on top
    const f = n > 1 ? i / (n - 1) : 0.5, side = i % 2 ? 1 : -1, x = lean * 0.12 + side * (0.13 + 0.1 * (1 - f) + r.range(-0.03, 0.04)) * (i ? 1 : 0.3), y = mix(low, Math.max(low + 0.24, 0.26), f) + r.range(-0.02, 0.03), z = mix(0.2, 0.03, f) + (i % 2) * 0.03, name = i < n * 0.6 ? 'coin0' : 'coin1', top: V3 = [at[0] + x * k, at[1] + y * k, at[2] + z * k]
    if (y > 0.02) { tint(p, 'coin'); leaf(p, 'stalk', { foot: [at[0] + x * 0.2 * k, at[1] - 0.01, at[2] - 0.02], way: add(top, at, -1), face: [0, 0, 1], size: Math.hypot(...add(top, at, -1)) / LEAVES.stalk.long, wide: k, sway: [0, 0.05 * k] }) }
    tint(p, i % 3 === 2 ? 'coinDark' : 'coin'); leaf(p, name, { foot: top, way: norm([1, r.range(-0.3, 0.3), 0]), face: [side * r.range(0.1, 0.4), mix(0.5, 0.3, f), 0.9], size: k * r.range(0.86, 1.06), sway: [0.05 * k, 0.05 * k] })
  }
  p.both = was
}

/** What a stone thrown at the house from the front would hit: how far out that is, and which way it looks there. Only what lies in this box (x0, x1, y0, y1), and no further out than most. */
export function front(m: Make, box: [number, number, number, number], most = 1e9): (x: number, y: number) => { z: number; n: V3 } | undefined {
  const p = m.p, k = p.paint ?? p.sink, O = p.world(0, 0, 0), axis = (v: V3): V3 => { const q = add(p.world(...v), O, -1), l = dot(q, q); return [q[0] / l, q[1] / l, q[2] / l] }, X = axis([1, 0, 0]), Y = axis([0, 1, 0]), Z = axis([0, 0, 1]), T: number[] = [], who: number[] = []
  for (let f = 0; f < k.i.length; f += 3) { const t: number[] = []; for (let j = 0; j < 3; j++) { const v = k.i[f + j]! * 3, d: V3 = [k.p[v]! - O[0], k.p[v + 1]! - O[1], k.p[v + 2]! - O[2]]; t.push(dot(d, X), dot(d, Y), dot(d, Z)) } if (Math.min(t[0]!, t[3]!, t[6]!) > box[1] || Math.max(t[0]!, t[3]!, t[6]!) < box[0] || Math.min(t[1]!, t[4]!, t[7]!) > box[3] || Math.max(t[1]!, t[4]!, t[7]!) < box[2]) continue; T.push(...t); who.push(f) }
  return (x, y) => { let z = -1e9, at = -1; for (let t = 0; t < who.length; t++) { const i = t * 9, ax = T[i]!, ay = T[i + 1]!, bx = T[i + 3]! - ax, by = T[i + 4]! - ay, cx = T[i + 6]! - ax, cy = T[i + 7]! - ay, det = bx * cy - cx * by; if (Math.abs(det) < 1e-9) continue; const px = x - ax, py = y - ay, s = (px * cy - cx * py) / det, q = (bx * py - px * by) / det; if (s < 0 || q < 0 || s + q > 1) continue; const h = T[i + 2]! + (T[i + 5]! - T[i + 2]!) * s + (T[i + 8]! - T[i + 2]!) * q; if (h > z && h < most) { z = h; at = i } } if (at < 0) return; const e = (j: number): V3 => [T[at + j]! - T[at]!, T[at + j + 1]! - T[at + 1]!, T[at + j + 2]! - T[at + 2]!], n = norm(cross(e(3), e(6))); return { z, n: n[2] < 0 ? [-n[0], -n[1], -n[2]] : n } }
}
/** a smooth line through these points, k steps from one to the next */
const flow = (P: V3[], k: number): V3[] => { const o: V3[] = []; for (let i = 0; i + 1 < P.length; i++) { const a = P[Math.max(0, i - 1)]!, b = P[i]!, c = P[i + 1]!, d = P[Math.min(P.length - 1, i + 2)]!; for (let j = 0; j < k; j++) { const t = j / k; o.push([0, 1, 2].map(q => 0.5 * (2 * b[q]! + (c[q]! - a[q]!) * t + (2 * a[q]! - 5 * b[q]! + 4 * c[q]! - d[q]!) * t * t + (3 * b[q]! - a[q]! - 3 * c[q]! + d[q]!) * t ** 3)) as V3) } } o.push(P[P.length - 1]!); return o }
/** A stem: only its front half, because its back lies on the wood. */
function stem(p: Pen, P: V3[], rad: (s: number) => number, sway: (s: number) => number = () => 0): void {
  let run = 0, prev: number[] = []; const n = 3; const all = P.reduce((s, q, i) => (i ? s + Math.hypot(...add(q, P[i - 1]!, -1)) : 0), 0) // (no p.long: it has no sawn ends)
  P.forEach((c, i) => {
    const T = norm(add(P[Math.min(P.length - 1, i + 1)]!, P[Math.max(0, i - 1)]!, -1)), F = norm(add([0, 0, 1], T, -T[2])), S = cross(T, F); if (i) run += Math.hypot(...add(c, P[i - 1]!, -1)); const R = rad(run / all)
    const g = Array.from({ length: n + 1 }, (_, j) => { const a = (j / n - 0.5) * Math.PI * 1.1, N = norm(add([S[0] * Math.sin(a), S[1] * Math.sin(a), S[2] * Math.sin(a)], F, Math.cos(a))); return p.vert(...add(c, N, R), ...N, run, 0.1 + 0.8 * (j / n), sway(run / all)) })
    if (i) for (let j = 0; j < n; j++) p.face(prev[j]!, prev[j + 1]!, g[j + 1]!, g[j]!); prev = g
  })
}

/** So far a climbing leaf stands off the wood. Nearer than this the wood counts as touching it (render/paint/ink.ts, slack) and draws half of its own fat outline round every leaf */
const OFF = 0.095

export interface Vine {
  /** how thick its stem is at the foot */
  rad?: number
  /** 1 = its biggest leaves are half a metre */
  size?: number
  /** leaves on one metre of stem */
  leaves?: number
  /** where it lets go and hangs: how far along (0..1), how long, which way first (-1 left, 1 right). A number: that long, from its end */
  hang?: number | { at: number; long: number; to?: number }[]
  /** a second, thinner stem that winds round the first one up to here (0..1) */
  twin?: number
  /** lines no leaf goes beyond: [x, from which height on], or several of them from bottom to top. For what swings beside it, or for a wall that shall stay empty */
  left?: V2 | V2[]; right?: V2 | V2[]
  /** flowers in this colour: a fist at the end of everything that hangs, and a few on the way up */
  flower?: string
  mat?: string; seed?: number; both?: boolean
  /** what's further out than this isn't what it grows on: steps, or a railing across the street */
  most?: number
}
/** Climbs from place to place. Two numbers: it lies down on whatever is there, seen from the front. Three: that point in the air. Its leaves come in groups, with bare stem between them. */
export function vine(m: Make, path: (V2 | V3)[], o: Vine = {}): void {
  const p = m.p, r = rng((o.seed ?? 1) * 4973), rad = o.rad ?? 0.055, size = o.size ?? 1, was = p.both, xs = path.map(q => q[0]), ys = path.map(q => q[1]), look = front(m, [Math.min(...xs) - 0.4, Math.max(...xs) + 0.4, Math.min(...ys) - 0.4, Math.max(...ys) + 0.4], o.most); p.both = !!o.both
  // where it runs: on the wood, half sunk into it, without falling into every joint
  const flat = flow(path.map((q): V3 => [q[0], q[1], q.length > 2 ? q[2]! : NaN]).map((q, _, l) => (Number.isNaN(q[2]) ? [q[0], q[1], look(q[0], q[1])?.z ?? l.find(x => !Number.isNaN(x[2]))?.[2] ?? 0] : q) as V3), 4), free = (i: number) => path[Math.min(path.length - 1, Math.round(i / 4))]!.length > 2
  const hits = flat.map((q, i) => (free(i) ? undefined : look(q[0], q[1]))), out = flat.map((q, i) => (hits[i] ? hits[i]!.z : q[2])), P = flat.map((q, i): V3 => { const near = [i - 1, i, i + 1].map(j => out[Math.max(0, Math.min(out.length - 1, j))]!); return [q[0], q[1], 0.5 * Math.max(...near) + 0.5 * out[i]! + rad * 0.3] }), len = [0]; for (let i = 1; i < P.length; i++) len.push(len[i - 1]! + Math.hypot(...add(P[i]!, P[i - 1]!, -1))); const all = len[len.length - 1]!
  const on = (s: number) => { let i = 1; while (i < P.length - 1 && len[i]! < s) i++; const t = (s - len[i - 1]!) / (len[i]! - len[i - 1]! || 1); return { c: mix3(P[i - 1]!, P[i]!, t), T: norm(add(P[i]!, P[i - 1]!, -1)), n: hits[i]?.n ?? ([0, 0, 1] as V3) } }, thick = (q: number) => rad * (1 - 0.62 * q) * (1 + 0.13 * Math.sin(q * 41 + (o.seed ?? 1)))
  p.ink(o.mat ?? 'bark', PAINT.post); p.weight = 1; p.seed = r.int(-90, 90); stem(p, P, thick)
  const twin = o.twin ?? 0.5; if (twin > 0) { const n = Math.max(4, Math.round((all * twin) / 0.34)); p.seed = r.int(-90, 90); stem(p, Array.from({ length: n + 1 }, (_, i): V3 => { const q = on((i / n) * all * twin), w = Math.sin(i * 1.15 + 1) * rad * 1.9 * (1 - 0.3 * (i / n)), S = cross(q.T, [0, 0, 1]); return add(add(q.c, S, w), [0, 0, 1], Math.cos(i * 1.15 + 1) * rad * 0.7) }), q => rad * 0.55 * (1 - 0.6 * q)) }
  // the runners that let go
  const hang = typeof o.hang === 'number' ? [{ at: 1, long: o.hang, to: 0 }] : (o.hang ?? []), runs = hang.map(h => { const q = on(h.at * all), to = h.to ?? 0, L = h.long; return flow([q.c, add(q.c, [to * 0.16, 0.05, 0.1]), add(q.c, [to * 0.27, -0.16 * L, 0.15]), add(q.c, [to * 0.24, -0.6 * L, 0.13]), add(q.c, [to * 0.3, -L, 0.1])], 2) })
  runs.forEach((R, i) => stem(p, R, q => rad * 0.42 * (1 - 0.6 * q), q => 0.4 * q ** 1.3 * hang[i]!.long))
  take(p, 'ivy'); const lim = (s: number, y: number) => { const l = s < 0 ? o.left : o.right, all = !l ? [] : typeof l[0] === 'number' ? [l as V2] : (l as V2[]), q = all.filter(e => y > e[1]).pop(); return q ? s * q[0] : 1e9 } // how far out this side may go at that height
  const put = (c: V3, T: V3, n: V3, s: number, q: number, k: number, sway: [number, number], fall: number, turn = r.range(-0.3, 0.45)) => { // one leaf: out to its side, a little down, its face to the street and to the sky
    const S = cross(T, [0, 0, 1]), name: LeafName = k < 0.5 ? 'vine3' : q > 0.7 || k < 0.72 ? 'vine2' : r.chance(0.45) ? 'vine1' : 'vine0', L = LEAVES[name].long, z = k * (name === 'vine3' ? 1.7 : name === 'vine2' ? 1.25 : 1), out = norm(add(add([S[0] * s, S[1] * s, S[2] * s], T, turn * (1 - fall)), [0, -0.28 - fall * 0.9 - r.range(0, 0.25), r.range(0.1, 0.3)])), sink = r.range(0.12, 0.34), at = add(add(c, [S[0] * s, S[1] * s, 0], thick(q) * 0.4), [0, 0, 1], thick(q) * 0.7), wood = look(at[0], at[1]); if (wood && wood.z > at[2] - 0.2) at[2] = Math.max(at[2], wood.z + OFF)
    let u = z, way = out; const g = way[0] < 0 ? -1 : 1, room = lim(g, c[1] + Math.max(0, way[1]) * L * z + 0.18 * z) - g * at[0]; if (room < Math.abs(way[0]) * L * z + 0.16 * z * Math.abs(way[1])) u = room / (Math.abs(way[0]) * L + 0.16 * Math.abs(way[1])); if (u < 0.45 * z || u * L < 0.17) return // no room, no leaf, and none so small that only its border is left
    const S2 = cross(way, [0, 0, 1]); let lift = 0; for (const t of [0.3, 0.6, 0.95]) for (const w of t > 0.9 ? [0] : [-0.13, 0.13]) { const e = L * u * t, a = add(add(at, way, e), S2, w * u), h = look(a[0], a[1] - sink * L * u * t ** 1.8); if (h) lift = Math.max(lift, (h.z + OFF * 0.9 - a[2]) / e) }
    if (lift > 1.3) return; way = norm([way[0], way[1], way[2] + lift])
    tint(p, r.chance(0.3) ? 'ivyDark' : 'ivy'); leaf(p, name, { foot: at, way, face: norm(add(add([r.range(-0.3, 0.3), 0.3, 0.95], n, 0.4), way, r.range(-0.1, 0.25))), size: u, droop: sink, fold: r.range(0.2, 0.42), sway })
  }
  // two to four leaves come from nearly the same place, a big one and smaller ones, then the stem is bare for a while
  let s = 0.2, side = 1; const per = 3 / (o.leaves ?? 4)
  while (s < all - 0.05) {
    const n = r.int(2, 4), big = r.int(0, n - 1); for (let j = 0; j < n; j++) { const a = Math.min(all - 0.02, s + j * r.range(0.07, 0.13)), q = a / all, g = on(a); put(g.c, g.T, g.n, side, q, size * mix(1.05, 0.62, q ** 1.3) * (j === big ? r.range(1.05, 1.2) : r.range(0.62, 0.86)), [0.01, 0.1], 0, j === n - 1 && n > 2 ? r.range(0.6, 1.1) : r.range(-0.35, 0.35)); side = -side }
    s += per * (n / 3) * r.range(0.8, 1.2)
  }
  runs.forEach((R, i) => { const L = hang[i]!.long, n = Math.max(3, Math.round(L * (o.leaves ?? 4) * 1.5)); for (let j = 0; j <= n; j++) { const f = 0.14 + 0.86 * (j / n), a = f * (R.length - 1), h = Math.min(R.length - 2, Math.floor(a)), c = mix3(R[h]!, R[h + 1]!, a - h), T = norm(add(R[h + 1]!, R[h]!, -1)); put(c, T, [0, 0, 1], j % 2 ? 1 : -1, 0.75, size * mix(0.74, 0.42, f), [0.4 * f ** 1.3 * L, 0.4 * f ** 1.3 * L + 0.1], j === n ? 1 : 0.35) } })
  if (o.flower) { runs.forEach((R, i) => { const L = hang[i]!.long; for (const f of L > 0.6 ? [1, 0.62] : [1]) { const h = Math.min(R.length - 1, Math.round(f * (R.length - 1))); blossom(p, r, add(R[h]!, [r.range(-0.05, 0.05), 0, 0.09]), size * mix(0.3, 0.2, f), o.flower!, 0.4 * f ** 1.3 * L) } }); for (const f of [0.55, 0.8, 0.97]) { const g = on(f * all); blossom(p, r, add(g.c, [r.range(-0.16, 0.16), 0.03, 0.16]), size * r.range(0.2, 0.28), o.flower, 0.05) } }
  p.both = was
}

export interface Bush { /** from the floor to its tip */ high?: number; /** blooms in this colour */ flower?: string; /** half as wide as the pot is at its rim */ pot?: number; leaves?: number; /** what the pot is painted with */ mat?: string; lean?: number; seed?: number; both?: boolean }
/** A bush in a pot. Under .8 m it's a small thick-leaved plant instead: of many little leaves nothing but their black borders would be left from the street. */
export function bush(m: Make, at: V3, o: Bush = {}): void {
  const p = m.p, r = rng((o.seed ?? 1) * 3571), high = o.high ?? 1.4, R = o.pot ?? high * 0.3, small = high < 0.8, h = R * (small ? 1.1 : 1.45), was = p.both, seg = R > 0.25 ? 12 : 9, lean = o.lean ?? 0; p.both = !!o.both
  m.under(at[0], at[1], at[2] + R * 0.2, R * 2.9, R * 2.2, 0.9)
  p.group(() => { p.move(...at); m.turned([[R * 0.66, 0], [R * 0.86, h * 0.76], [R * 1.05, h * 0.77], [R * 1.08, h * 0.99], [R * 0.9, h], ...(small ? [] : [[R * 0.86, h * 0.9] as V2])], seg, { mat: o.mat ?? 'brick', paint: 'skin', ink: R > 0.25 ? 1 : 0.86, wear: small ? 0 : 0.7, lines: 0.6 }) })
  const top = high - h, foot: V3 = [at[0], at[1] + h * 0.95, at[2]]; p.ink('soot', PLAIN); p.weight = 0 // the soil
  const soil = Array.from({ length: seg }, (_, i) => { const a = (i / seg) * Math.PI * 2; return p.vert(at[0] + Math.sin(a) * R * 0.9, at[1] + h * 0.92, at[2] + Math.cos(a) * R * 0.9, 0, 1, 0, 0, 0) }); for (let i = 1; i + 1 < seg; i++) p.face(soil[0]!, soil[i]!, soil[i + 1]!)
  take(p, 'bush')
  if (small) { // two tall ones behind, one in the middle, two at the sides that hang over the rim. Few and wide, or nothing green is left of them from the street
    const L = top * 1.1, set: [number, number, number, LeafName, string][] = [[-0.36, 0.96, -0.5, 'spoon1', 'bushDark'], [0.42, 0.9, -0.5, 'spoon1', 'bushDark'], [-0.95, 0.78, 0.2, 'spoon2', 'bush'], [0.98, 0.7, 0.2, 'spoon2', 'bush'], [0.04, 0.84, 0.5, 'spoon2', 'bush'], [-0.45, 0.6, 0.9, 'spoon2', 'bush']]
    for (const [a, l, z, name, mat] of set.slice(0, o.leaves ?? 5)) { const w = a + lean * 0.4 + r.range(-0.08, 0.08); tint(p, mat); leaf(p, name, { foot: [foot[0] + w * R * 0.32, foot[1] - 0.02, foot[2] + z * R * 0.4], way: [Math.sin(w), Math.cos(w), z * 0.4], face: [-w * 0.35, 0.35, 1], size: (L * l * r.range(0.95, 1.05)) / LEAVES[name].long, wide: (L * 0.46) / (name === 'spoon1' ? 0.39 : 0.32), droop: 0.05 + 0.2 * Math.abs(w), fold: 0.28, sway: [0, 0.09 * top] }) }
    if (o.flower) for (const [a, l, z] of [[-0.5, 0.78, 0.6], [0.45, 0.92, 0.3], [0.05, 1.08, 0.1]] as const) blossom(p, r, [foot[0] + a * R * 1.3, foot[1] + l * top * 0.92, foot[2] + z * R * 0.8 + 0.06], Math.max(0.17, top * 0.42), o.flower, 0.08 * top)
    p.both = was; return
  }
  // Three clumps that overlap, each with its own stem, its own light top and its own dark belly. The high one stands behind. A leaf grows away from the foot of its clump, and here and there one shoots out
  const W = Math.min(top * 0.6, R * 1.6), n = o.leaves ?? 69, k = (top * 2) / Math.sqrt(n), clumps: [number, number, number, number, number][] = [[-0.08, 0.68, 0.27, 0.6, -0.3], [0.56, 0.43, 0.24, 0.55, 0.05], [-0.54, 0.36, 0.24, 0.58, 0.35]] // x and height, half its height, half its width, z
  for (const [x, y, rh, , z] of clumps) { tint(p, 'bark'); const to: V3 = [foot[0] + (x * 1.1 + lean * 0.3) * W, foot[1] + (y + rh * 0.7) * top, foot[2] + (z + 0.12) * W], d = add(to, foot, -1); leaf(p, 'stalk', { foot: [foot[0] + x * R * 0.3, foot[1] - h * 0.08, foot[2] + 0.02], way: d, face: [0, 0, 1], size: Math.hypot(...d) / 0.68, wide: Math.max(0.8, top * 1.5), sway: [0, 0.04 * top] }) }
  for (const [cx, cy, rh, rw, z] of clumps) for (let i = 0, c = Math.round(n / 3); i < c; i++) {
    const f = Math.sqrt((c - i - 0.4) / c), a = i * 2.399963 + cx * 5, x = Math.cos(a) * f, y = Math.sin(a) * f, shoot = f > 0.8 && y > -0.2 && r.chance(0.3), q: V3 = [foot[0] + (cx + lean * (0.2 + 0.4 * cy) + x * rw) * W, foot[1] + (cy + y * rh) * top, foot[2] + (z + 0.5 * Math.sqrt(1 - f * f)) * W + i * 0.003], way = norm([x * 1.1 + r.range(-0.25, 0.25), 0.55 + y * 0.75, 0.12]), name = (['small0', 'small1', 'small2'] as const)[r.int(0, 2)]!, L = k * (shoot ? 1.3 : r.range(0.8, 1.12)), u = L / LEAVES[name].long
    tint(p, y < -0.35 || (f > 0.6 && x > 0.45) || r.chance(0.12) ? 'bushDark' : 'bush'); leaf(p, name, { foot: add(q, way, -0.45 * L), way, face: norm([x * 0.5 + r.range(-0.2, 0.2), 0.3 + 0.25 * y, 0.9]), size: u, wide: u * (shoot ? 0.85 : 1), droop: 0.08 + 0.3 * Math.max(0, -y), sway: [0.03 * top, 0.12 * top] })
  }
  if (o.flower) for (const [cx, cy, rh, rw, z] of clumps) for (const [x, y] of [[-0.35, 0.45], [0.45, 0.1]] as const) blossom(p, r, [foot[0] + (cx + x * rw) * W, foot[1] + (cy + y * rh) * top, foot[2] + (z + 0.52) * W], Math.max(0.17, top * 0.2), o.flower, 0.08 * top)
  p.both = was
}

export interface Crown {
  /** metres from the lowest leaf to the tip, and how far it goes to the side (metres) at every height, 0 at the foot to 1 at the tip */
  high: number; wide: (t: number) => number
  /** how far it reaches to the front, measured by how far it reaches to the side: 1 is round, 0.4 stands in a narrow box */ deep?: number
  leaves?: number; /** how long one leaf is, metres */ leaf?: number; /** how wide, 1 = as painted */ broad?: number
  /** 1: every leaf stands up like a flame (a cypress), 0: they go out to all sides */
  up?: number
  /** what the bright leaves and the ones in the shade are painted with */
  light?: string; dark?: string
  /** how many of the leaves that lie in the light are dark all the same, 0 to 1 */ dim?: number
  /** flowers: they sit together like fists, never one by one. How many fists, and how wide one is (metres) */
  flower?: string; fists?: number; fist?: number
  /** how much the wind moves its foot and its tip */ sway?: [number, number]
  /** far away: flat leaves, half as many triangles */ far?: boolean
  seed?: number
}
/**
 * The head of a tree, a hedge, a shrub, a clump of flowers: leaves that lie over each other like tiles, light where the moon and the lamps come from, dark below.
 * Behind them stands a dark body without a line and without shine, so nobody looks through and seventy leaves are enough for a tree of five metres (docs/research/real/plants.md).
 */
export function crown(m: Make, at: V3, o: Crown): void {
  const p = m.p, r = rng((o.seed ?? 1) * 7841 + 13), up = o.up ?? 0.35, [s0, s1] = o.sway ?? [0.05, 0.3], light = o.light ?? 'bush', dark = o.dark ?? 'bushDark', broad = o.broad ?? 1, deep = o.deep ?? 1, N = 20, M = 14
  // The body as a net of small patches, and how much the camera sees of each one: it stands in the street and looks a little down, so a low shrub shows its top and a tree only its front.
  // The last row is the lid, from the uppermost edge to the middle
  const eye = norm([0, 0.32, 1]), dh = o.high / N, rad = (t: number): number => Math.max(0.01, o.wide(t)), rows: number[] = [], net: number[][] = [], tip = rad(1)
  for (let i = 0; i <= N; i++) { const lid = i === N, t = lid ? 1 : (i + 0.5) / N, R = lid ? tip * 0.66 : rad(t), dR = lid ? 0 : rad(Math.min(1, t + 0.5 / N)) - rad(Math.max(0, t - 0.5 / N)), slope = Math.hypot(dh, dR), row: number[] = []; let all = 0
    for (let j = 0; j < M; j++) { const a = ((j + 0.5) / M) * TAU - Math.PI, face = lid ? eye[1] : (Math.cos(a) * dh * eye[2] / Math.max(0.2, deep) - dR * eye[1]) / slope, w = Math.max(0, face) * (lid ? (Math.PI * tip * tip * deep) / M : (TAU * R * slope * (0.35 + 0.65 * deep)) / M); row.push(w); all += w }
    net.push(row); rows.push(all) }
  const sum = rows.reduce((a, b) => a + b, 0), L0 = o.leaf ?? Math.max(0.2, Math.max(...Array.from({ length: 9 }, (_, i) => rad(i / 8))) * 0.62), pick = (list: number[], q: number): number => { let a = q, i = 0; while (i < list.length - 1 && a > list[i]!) a -= list[i++]!; return i + Math.min(1, a / Math.max(1e-9, list[i]!)) }
  // as many leaves as it takes to hide the body: what one sees of it, divided by what one leaf hides, nearly twice
  const n = o.leaves ?? Math.max(9, Math.min(150, Math.round((1.8 * sum) / (0.5 * L0 * L0 * broad))))
  p.group(() => { p.move(...at); p.ink('soot', PLAIN); p.weight = 0; p.sway = (s0 + s1) / 2; const prof = Array.from({ length: 7 }, (_, i): V2 => { const t = i / 6; return [Math.max(0.004, o.wide(t) * 0.76), t * o.high * 0.93] }); const wide = Math.max(...prof.map(q => q[0])); if (deep === 1) p.lathe([...prof, [0.004, o.high * 0.935]], 9); else p.ball(0, o.high * 0.46, 0, wide, { seg: 10, rings: 5, sy: (o.high * 0.46) / wide, sz: deep }); p.sway = 0 })
  take(p, light); const was = p.both, fist = o.fist ?? 0.2, fists: V3[] = o.flower ? Array.from({ length: o.fists ?? 3 }, (_, i): V3 => { const t = r.range(0.35, 0.92), a = ((i * 0.618 + 0.3) % 1) * 2 - 1, R = rad(t); return [a * 0.85 * R, t * o.high, Math.sqrt(1 - 0.72 * a * a) * R * deep] }) : []
  for (let i = 0; i < n; i++) {
    // from the foot to the tip and evenly over all one sees of it
    const row = pick(rows, Math.min(0.999, Math.max(0, i + 0.5 + r.range(-0.3, 0.3)) / n) * sum), k = Math.min(N, Math.floor(row)), lid = k === N, t = lid ? 1 : row / N, col = pick(net[k]!, ((i * 0.618034 + r.range(-0.03, 0.03) + 1) % 1) * rows[k]!)
    const a = (col / M) * TAU - Math.PI, R = lid ? tip * Math.sqrt(r.range(0.05, 1)) : rad(t), S = Math.sin(a), C = Math.cos(a), out = 1 - up * 0.75
    const way = norm([S * out + r.range(-0.18, 0.18), 0.25 + up * 0.9 + (t - 0.5) * 0.9 * out, 0.1 + 0.18 * C * out]), L = L0 * r.range(0.86, 1.15) * mix(1, 0.78, t), name = (['small0', 'small1', 'small2'] as const)[r.int(0, 2)]!, u = L / LEAVES[name].long
    const q: V3 = [S * R * 0.97, t * o.high, C * R * 0.94 * deep + 0.02 + (up > 0.8 ? n - i : i) * 0.0015], shade = S > 0.4 - 0.3 * t || t < 0.22 || r.chance(o.dim ?? 0.2)
    tint(p, shade ? dark : light); leaf(p, name, { foot: add(add(at, q), way, -0.5 * L), way, face: norm([S * 0.55 + r.range(-0.15, 0.15), 0.35, 0.85]), size: u, wide: u * r.range(0.95, 1.2) * broad, droop: 0.12 * (1 - up), fold: o.far ? 0 : 0.3, sway: [mix(s0, s1, t), mix(s0, s1, t) + 0.1] })
  }
  for (const f of fists) blossom(p, r, add(at, add(f, [0, 0, 0.06])), fist, o.flower!, (s0 + s1) / 2)
  p.both = was
}
/** A fist of flowers: bright leaves in threes round one point, the outer ones lie flat, the inner ones look at us. */
function blossom(p: Pen, r: ReturnType<typeof rng>, c: V3, wide: number, mat: string, sway: number): void {
  const n = 9; for (let i = 0; i < n; i++) {
    const inner = i >= 6, a = (i / (inner ? 3 : 6)) * Math.PI * 2 + r.range(-0.25, 0.25), d = inner ? wide * 0.06 : wide * 0.3, L = wide * (inner ? 0.62 : 0.72) * r.range(0.88, 1.12), name = i % 2 ? 'small1' : 'small0', way = norm([Math.cos(a), Math.sin(a) + 0.12, inner ? 0.75 : 0.25])
    tint(p, mat); leaf(p, name, { foot: add(add(c, [Math.cos(a) * d * 0.4, Math.sin(a) * d * 0.4, 0]), [0, 0, inner ? wide * 0.16 : 0]), way, face: norm([-Math.cos(a) * 0.3, 0.3 - Math.sin(a) * 0.3, 1]), size: L / LEAVES[name].long, wide: (L / LEAVES[name].long) * 1.35, droop: 0.1, sway: [sway, sway + 0.05] })
  }
}
