// Chunky, slightly crooked, painted pieces, each in one short line. They go through the pen, so zones, streets, groups and leaning all work.
//   const m = new Make(p, seed)
//   m.plank([0,1,0], [2,1,0], .26, .05)                 a board from here to there, .26 wide, .05 thick
//   m.post([0,0,0], [0.1,2.4,0], .09, { mat: 'mint' })   a round pole, thinner at the top
//   m.stone(0,0,0, .8,.4,.5)   m.rope([a, b, c], .03)   m.tiles(a, b, c, d)   m.cloth(...)
//   m.pieces(list, { 'bare wood': 'wood post', brass: 'brass metal' })   shapes from the building toolbox (pieces.ts)
//   m.mark('crack', [1,2,.05])   m.foot('moss', [0,0,.1], [4,0,.1])      small things laid on top by hand
// Everywhere: { wear: 0..2, lines: 0..2, ink: 0..2 (fat outline), holds: 'lit' } (its upper edge carries you).
// What it's painted with is a strip's name (render/paint/names.ts), what colour the paint has is a material (render/paint/colours.ts).
import { FEET, MARKS, PAINT, STRIPS, FIRST, TALL, type FootName, type MarkDef, type MarkName, type PaintName } from '../render/paint/names'
import { paint as paintNumber, rgbOf } from '../render/paint/colours'
import { OWN_LONG, OWN_TALL, ownNumber, type Places } from '../render/paint/own'
import type { Veil } from '../render/paint/veil'
import { MOSS } from '../render/paint/leaves'
import * as plants from './plants'
import { how, writePicture, writePiece, PALE, type How, type Piece, type Rule } from './pieces'
import { rng, type Pen, type Rng, type V2, type V3 } from './pen'

const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a: V3, b: V3): V3 => add(a, b, -1)
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }, mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
/** A piece's dice come from its own name: whatever else a house gets or loses, this one keeps its face for good. */
const diceOf = (name: string): number => { let h = 7; for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 100003; return (h % 241) - 120 }
const natural = (paint: PaintName) => { const s = STRIPS[PAINT[paint] - FIRST]!; return TALL / s.rows }

export interface Look { mat?: string; paint?: PaintName; seed?: number; wear?: number; lines?: number; /** how fat its outline is, 1 = normal */ ink?: number; /** its upper edge carries you: always, or only when it is lit */ holds?: boolean | 'lit' }
const WEIGHTS = [0, 0.5, 0.72, 0.86, 1, 1.25, 1.6, 2.1], weightOf = (ink: number) => WEIGHTS.reduce((b, w, i) => (Math.abs(w - ink) < Math.abs(WEIGHTS[b]! - ink) ? i : b), 0)
export interface PlankLook extends Look { face?: V3; edge?: number; bend?: number; sag?: number; n?: number; crooked?: number; skip?: string }

export class Make {
  p: Pen; r: Rng; veils: Veil[] = []
  private house = ''; private places: Places = {}
  /** This building has a sheet of its own (render/paint/own.ts), and this is what lies where on it: left, top, wide, high, in metres. */
  own(house: string, places: Places): this { this.house = house; this.places = places; return this }
  /** where in the mesh each thing of this building begins, and the box round it (worked out when a mark looks for something to lie on) */
  private parts: { from: number; box?: number[] }[]
  constructor(p: Pen, seed = 1) { this.p = p; this.r = rng(seed); this.parts = [{ from: this.solid.i.length }] }
  private get solid() { return this.p.paint ?? this.p.sink }
  private veil(how: Veil['how'], c: V3, a: V3, b: V3, k: number) { const o = this.p.world(...c), to = (v: V3): V3 => sub(this.p.world(...add(c, v)), o); this.veils.push({ how, c: o, a: how === 2 ? a : to(a), b: how === 2 ? b : to(b), k, zone: this.p.zone, seed: this.r.range(0, 9) }) }
  /** The dark a thing leaves on the ground it stands on: its middle, how wide, how deep. */
  under(x: number, y: number, z: number, w: number, d: number, k = 1): void { this.veil(0, [x, y + 0.012, z], [w / 2, 0, 0], [0, 0, d / 2], k) }
  /** The dark below something that sticks out of a wall: left end, right end, how far it hangs down. */
  below(a: V3, b: V3, h: number, k = 1): void { this.veil(1, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - h / 2, (a[2] + b[2]) / 2], [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2, (b[2] - a[2]) / 2], [0, h / 2, 0], k) }
  /** What a coloured thing throws on its neighbour (a red roof on the wall below it): the middle of the patch on the wall, how wide and high, the colour. on: which way that wall looks. About five for a house, k from .1 on a wall to 1 where two things nearly touch. */
  tint(at: V3, w: number, h: number, mat: string, k = 0.5, on: V3 = [0, 0, 1]): void { const N = norm(on), X = norm(cross(Math.abs(N[1]) > 0.94 ? [0, 0, -1] : [0, 1, 0], N)), Y = cross(N, X), n = this.veils.length; this.veil(3, add(at, N, 0.012), [(X[0] * w) / 2, (X[1] * w) / 2, (X[2] * w) / 2], [(Y[0] * h) / 2, (Y[1] * h) / 2, (Y[2] * h) / 2], k); this.veils[n]!.rgb = rgbOf(mat) }
  /** Light that falls out of a door or a window and lies on the ground, only while its zone is lit: its middle, half its width at the far end, half its length away from the door, how wide it is at the door (1 = as wide as out there). One for every height it lies on. */
  beam(c: V3, a: V3, b: V3, narrow = 0.45, k = 1): void { const n = this.veils.length; this.veil(4, c, a, b, k); this.veils[n]!.seed = narrow }
  /** The glow around a lamp. */
  glow(x: number, y: number, z: number, r = 0.5, k = 1): void { this.veil(2, [x, y, z], [r, 0, 0], [0, 0, 0], k) }
  private look(o: Look, mat: string, paint: PaintName) { const p = this.p; this.parts.push({ from: this.solid.i.length }); p.ink(o.mat ?? mat, PAINT[o.paint ?? paint]); p.wear = o.wear ?? 1; p.lines = o.lines ?? 1; p.weight = weightOf(o.ink ?? 1); p.holds = o.holds === true ? 1 : o.holds === 'lit' ? 2 : 0; return o.seed ?? this.r.int(-120, 120) }
  /** Something small laid on top by hand: rust, rust2, crack, crack2, sill, stain, corner, bricks, chip, chip2, flake, split, scratch, drip, soot. at: the place it hangs from (rust from its bolt, dirt from its corner). With two numbers it is thrown at the building from the front and lies down on whatever it hits, however crooked that is. With three it lies flat there, and on says which way the surface looks. Pictures from the building's own sheet are laid on in the same way. */
  mark(name: MarkName | (string & {}), at: V2 | V3, o: { size?: number; turn?: number; flip?: boolean; on?: V3; mat?: string; k?: number; lines?: number } = {}): void {
    const p = this.p, own = this.places[name], m: MarkDef = own ? { at: own, hold: [0.5, 0.5], mat: 'cloth' } : name in MOSS ? { at: MOSS[name as keyof typeof MOSS], hold: [0.5, name === 'cushion' ? 0.5 : 0.2], mat: 'moss' } : MARKS[name as MarkName]; if (!m) throw new Error('no such mark: ' + name)
    const [x0, y0, w, h] = m.at, WIDE = own ? OWN_LONG : 5, HIGH = own ? OWN_TALL : 1.25, s = o.size ?? 1, N = norm(o.on ?? [0, 0, 1]), t = ((o.turn ?? 0) * Math.PI) / 180, right = norm(cross(Math.abs(N[1]) > 0.94 ? [0, 0, -1] : [0, 1, 0], N)), upw = cross(N, right), X = add([right[0] * Math.cos(t), right[1] * Math.cos(t), right[2] * Math.cos(t)], upw, Math.sin(t)), Y = cross(N, X)
    p.ink(o.mat ?? m.mat, own ? PAINT.own : name in MOSS ? PAINT.moss : PAINT.marks); p.wear = o.k ?? 1; p.lines = o.lines ?? 1; if (own) p.hold = ownNumber(this.house) / 1000
    if (at.length === 2) return this.lay([at[0], at[1], 0], X, Y, N, [-m.hold[0] * w * s, (1 - m.hold[0]) * w * s, -(1 - m.hold[1]) * h * s, m.hold[1] * h * s], (a, b) => { const u = a / (w * s) + m.hold[0]; return [(x0 + 0.004 + (o.flip ? 1 - u : u) * (w - 0.008)) / WIDE, (y0 + 0.004 + (m.hold[1] - b / (h * s)) * (h - 0.008)) / HIGH] })
    const c = ([[0, 1], [1, 1], [1, 0], [0, 0]] as V2[]).map(([a, b]) => { const u = o.flip ? 1 - a : a, q = add(add(add(at as V3, X, (a - (o.flip ? 1 - m.hold[0] : m.hold[0])) * w * s), Y, -(b - m.hold[1]) * h * s), N, 0.006); return p.vert(...q, ...N, (x0 + 0.004 + u * (w - 0.008)) / WIDE, (y0 + 0.004 + b * (h - 0.008)) / HIGH) }); p.face(...c)
  }
  /** What lies along the foot of a wall from a to b (left to right as you look at it): moss, tide, dirt, grass. high: how high, 1 = .31 m. Two numbers each (x, y): it finds what stands there by itself. */
  foot(name: FootName, a: V2 | V3, b: V2 | V3, o: { high?: number; mat?: string; k?: number; on?: V3 } = {}): void {
    if (a.length === 2 || b.length === 2) { const f = FEET[name], hi = o.high ?? 1, h = 0.3125 * hi, w = b[0] - a[0], n = Math.max(1, Math.round(w / 1.2)); const p = this.p; p.ink(o.mat ?? f.mat, PAINT.foot); p.wear = o.k ?? 1; const u0 = this.r.range(0, 5); for (let i = 0; i < n; i++) { const x = a[0] + (w * (i + 0.5)) / n; this.lay([x, a[1] + ((b[1] - a[1]) * (i + 0.5)) / n, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [-w / n / 2, w / n / 2, 0, h], (q, y) => { p.top = Math.max(0, Math.min(x - a[0] + q, b[0] - x - q)); return [(u0 + (x - a[0] + q) / hi) / 5, (f.row + 0.985 - 0.97 * (y / h)) / 4] }, 1.5, true) } return } // top: how far it is to its two ends, there it runs out
    const p = this.p, f = FEET[name], L = Math.hypot(...sub(b, a)), t = norm(sub(b, a)), N = o.on ?? norm(cross(t, [0, 1, 0])), h = 0.3125 * (o.high ?? 1), u0 = this.r.range(0, 5), n = Math.max(1, Math.ceil(L / 4)), v0 = (f.row + 0.015) / 4, v1 = (f.row + 0.985) / 4; p.ink(o.mat ?? f.mat, PAINT.foot); p.wear = o.k ?? 1
    let prev: [number, number] | undefined; for (let i = 0; i <= n; i++) { const c = add(mix(a, b, i / n), N, 0.008), u = (u0 + (L * i) / n / (o.high ?? 1)) / 5, q: [number, number] = [p.vert(...c, ...N, u, v1), p.vert(c[0], c[1] + h, c[2], ...N, u, v0)]; if (prev) p.face(prev[0], q[0], q[1], prev[1]); prev = q }
  }
  /** Lays a rectangle on what is there, like a wet sheet: seen along N from the front, held at c, box = [left, right, down, up] from there. It follows bumps and joints, stops where something ends, and is one plain square again where everything is flat. */
  private lay(c: V3, X: V3, Y: V3, N: V3, box: [number, number, number, number], uv: (a: number, b: number) => V2, loose = 1, wide = false): void {
    const p = this.p, k = this.solid, O = p.world(...c), axis = (v: V3): V3 => { const q = sub(p.world(...add(c, v)), O), l = dot(q, q); return [q[0] / l, q[1] / l, q[2] / l] }, wx = axis(X), wy = axis(Y), wn = axis(N), [x0, x1, y0, y1] = box, P = k.p, I = k.i, tri: number[] = [] // a, b, c of three corners each
    const span = (b: number[], w: V3): V2 => { let lo = -dot(O, w), hi = lo; for (let d = 0; d < 3; d++) { const a = w[d]! * b[d]!, q = w[d]! * b[d + 3]!; lo += Math.min(a, q); hi += Math.max(a, q) } return [lo, hi] }, who: number[] = []
    this.parts.forEach((part, n) => {
      const to = this.parts[n + 1]?.from ?? I.length, last = n === this.parts.length - 1; let b = part.box; if (to <= part.from) return
      if (!b || last) { b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let f = part.from; f < to; f++) for (let d = 0; d < 3; d++) { const v = P[I[f]! * 3 + d]!; if (v < b[d]!) b[d] = v; if (v > b[d + 3]!) b[d + 3] = v } part.box = b }
      const A = span(b, wx), B = span(b, wy); if (A[0] > x1 || A[1] < x0 || B[0] > y1 || B[1] < y0) return
      for (let f = part.from; f < to; f += 3) { const t: number[] = []; for (let j = 0; j < 3; j++) { const v = I[f + j]! * 3, d: V3 = [P[v]! - O[0], P[v + 1]! - O[1], P[v + 2]! - O[2]]; t.push(dot(d, wx), dot(d, wy), dot(d, wn)) } if (Math.min(t[0]!, t[3]!, t[6]!) > x1 || Math.max(t[0]!, t[3]!, t[6]!) < x0 || Math.min(t[1]!, t[4]!, t[7]!) > y1 || Math.max(t[1]!, t[4]!, t[7]!) < y0) continue; tri.push(...t); who.push(f) }
    })
    interface Hit { a: number; b: number; c: number; n: V3 }
    const hit = (a: number, b: number): Hit | undefined => { // the nearest thing at this spot, and which way it looks there
      let best = -1e9, at = -1, u = 0, v = 0; for (let t = 0; t < who.length; t++) { const i = t * 9, ax = tri[i]!, ay = tri[i + 1]!, bx = tri[i + 3]! - ax, by = tri[i + 4]! - ay, cx = tri[i + 6]! - ax, cy = tri[i + 7]! - ay, det = bx * cy - cx * by; if (Math.abs(det) < 1e-9) continue; const px = a - ax, py = b - ay, s = (px * cy - cx * py) / det, q = (bx * py - px * by) / det; if (s < -1e-4 || q < -1e-4 || s + q > 1.0002) continue; const z = tri[i + 2]! + (tri[i + 5]! - tri[i + 2]!) * s + (tri[i + 8]! - tri[i + 2]!) * q; if (z > best) { best = z; at = t; u = s; v = q } }
      if (at < 0) return; const n: V3 = [0, 0, 0]; [1 - u - v, u, v].forEach((g, j) => { const i = I[who[at]! + j]! * 4; for (let d = 0; d < 3; d++) n[d] = n[d]! + (k.n[i + d]! * g) / 127 }); const m: V3 = add(add([X[0] * dot(n, wx), X[1] * dot(n, wx), X[2] * dot(n, wx)], Y, dot(n, wy)), N, dot(n, wn)); return { a, b, c: best, n: norm(m) }
    }
    const nx = Math.max(2, Math.ceil((x1 - x0) / 0.075)), ny = Math.max(2, Math.ceil((y1 - y0) / 0.075)), N0 = (nx + 1) * (ny + 1), xy = (i: number): V2 => [x0 + ((x1 - x0) * (i % (nx + 1))) / nx, y0 + ((y1 - y0) * Math.floor(i / (nx + 1))) / ny], step = 0.04 * loose + 1.1 * Math.max((x1 - x0) / nx, (y1 - y0) / ny)
    const next = (i: number) => [i % (nx + 1) ? i - 1 : -1, i % (nx + 1) < nx ? i + 1 : -1, i - nx - 1, i + nx + 1].filter(j => j >= 0 && j < N0), seen = new Map<number, Hit | undefined>(), look = (i: number) => { if (!seen.has(i)) seen.set(i, hit(...xy(i))); return seen.get(i) }
    const flood = (start: number) => { const G: (Hit | undefined)[] = Array.from({ length: N0 }), border = new Map<number, number>(); let n = 1; G[start] = look(start); for (let q = [start]; q.length;) { const more: number[] = []; for (const i of q) for (const j of next(i)) if (!G[j]) { const h = look(j); if (h && Math.abs(h.c - G[i]!.c) < step) { G[j] = h; n++; border.delete(j); more.push(j) } else if (!border.has(j)) border.set(j, i) } q = more } return { G, border, n, start } }
    // a mark lies on what is behind the place it's held at. What runs along a foot lies on everything there that is big enough
    const lands: ReturnType<typeof flood>[] = []; if (wide) { for (const y of [0.1, 0.3, 0.55, 0.8]) for (const x of [0.5, 0.1, 0.3, 0.7, 0.9]) { const i = Math.round(ny * y) * (nx + 1) + Math.round(nx * x); if (lands.some(l => l.G[i]) || !look(i)) continue; const f = flood(i); if (f.n > N0 * 0.05) lands.push(f) } } else { const i = Array.from({ length: N0 }, (_, i) => i).sort((a, b) => Math.hypot(...xy(a)) - Math.hypot(...xy(b))).slice(0, 40).find(i => look(i)); if (i !== undefined) lands.push(flood(i)) }
    for (const { G, border, start } of lands) {
      const ends = [...border].map(([j, i]) => { const g = G[i]!, [a, b] = xy(j); let far = 0, last: Hit | undefined; for (let s = 0, w = 0.5; s < 5; s++, w /= 2) { const h = hit(g.a + (a - g.a) * (far + w), g.b + (b - g.b) * (far + w)); if (h && Math.abs(h.c - (last ?? g).c) < step) { far += w; last = h } } return [j, last] as const }); for (const [j, h] of ends) G[j] = h // what is over the border comes back to it
      const first = G[start]!, level = !ends.length && G.every(h => Math.abs(dot([h!.a - first.a, h!.b - first.b, h!.c - first.c], [dot(first.n, X), dot(first.n, Y), dot(first.n, N)])) < 0.004) // as flat as a wall
      const put = (h: Hit) => p.vert(...add(add(add(c, X, h.a), Y, h.b), N, h.c + 0.007), ...h.n, ...uv(h.a, h.b)), W = nx + 1
      if (level) { p.face(...[0, nx, G.length - 1, G.length - W].map(i => put(G[i]!))); continue }
      const V = G.map(h => (h ? put(h) : -1)); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const f = [y * W + x, y * W + x + 1, (y + 1) * W + x + 1, (y + 1) * W + x].map(i => V[i]!).filter(v => v >= 0); if (f.length > 2) p.face(...f) }
    }
  }
  /** The ground from x0 to x1 and from z0 (back) to z1 (front). Only a part of its stones is drawn: more of them near what stands there. near: places [x, z, how far round it]. */
  ground(x0: number, x1: number, z0: number, z1: number, o: Look & { y?: number | ((x: number, z: number) => number); near?: [number, number, number][] } = {}): void {
    const p = this.p; p.seed = this.look(o, 'stone', 'cobble'); const nx = Math.ceil((x1 - x0) / 0.9), nz = Math.ceil((z1 - z0) / 0.9), calm = o.lines ?? 0.62, h = typeof o.y === 'function' ? o.y : () => (o.y as number | undefined) ?? 0
    const g = Array.from({ length: nz + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / nx, z = z0 + ((z1 - z0) * j) / nz; p.lines = Math.min(1.5, calm + (o.near ?? []).reduce((s, [a, b, r]) => Math.max(s, 0.75 * Math.max(0, 1 - Math.hypot(x - a, z - b) / r)), 0)); return p.vert(x, h(x, z), z, 0, 1, 0, x, -z) }))
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) p.face(g[j + 1]![i]!, g[j + 1]![i + 1]!, g[j]![i + 1]!, g[j]![i]!); p.seed = 0
  }
  /** Shapes from the building toolbox (beam, rod, lathe, slab ...), painted. rules: what a piece is made of, or its name, or 'key#' for key0, key1 and so on, or the beginning of its name (or its end: '*-heater'), and how that is painted: { iron: 'iron metal', door: ['coral board', { wear: 1.5 }] }. A whole name wins, then a number, then the longest beginning, then what it is made of. */
  pieces(list: Iterable<Piece>, rules: Record<string, Rule>): void {
    const hang: [Piece, [MarkName, number]][] = [], pictures: [Piece, How][] = [], keys = Object.keys(rules).sort((a, b) => b.length - a.length); for (const q of list) { const k = keys.find(k => q.name === k) ?? keys.find(k => k === q.name.replace(/\d+$/, '#')) ?? keys.find(k => !k.endsWith('#') && (k.startsWith('*') ? q.name.endsWith(k.slice(1)) : q.name.startsWith(k))) ?? keys.find(k => q.of === k), made = (q.of ? rules[q.of] : undefined) ?? `${q.col ?? '#8f8f8f'} plain`, h = how(k ? rules[k]! : made, made); this.parts.push({ from: this.solid.i.length }); writePiece(this.p, q, h, h.seed ?? diceOf(q.name)); if (h.under) hang.push([q, h.under]); if (h.own) pictures.push([q, h]) }
    for (const [q, h] of pictures) writePicture(this.p, q, h, this.house, this.places)
    // what hangs below a piece comes last, when everything it can lie on is there
    for (const [q, [name, size]] of hang) { const mid = (d: 0 | 1) => { let lo = 1e9, hi = -1e9; for (const v of q.S.p) { lo = Math.min(lo, v[d]); hi = Math.max(hi, v[d]) } return (lo + hi) / 2 }; this.mark(name, [mid(0), mid(1)], { size: size * this.r.range(0.7, 1.25), flip: this.r.chance(0.5) }) }
  }

  /** A board from a to b, w wide and d thick. face: where its broad side looks. sag and bend: how far its middle hangs down or leans sideways. */
  plank(a: V3, b: V3, w: number, d: number, o: PlankLook = {}): void {
    const p = this.p, r = this.r, paint = o.paint ?? 'plank', seed = this.look(o, 'wood', paint), L = Math.hypot(...sub(b, a)), t = norm(sub(b, a)), up: V3 = o.face ?? [0, 0, 1]
    const f = norm(sub(up, [t[0] * dot(up, t), t[1] * dot(up, t), t[2] * dot(up, t)])); let s = cross(f, t); if (s[1] < -1e-6 || (Math.abs(s[1]) < 1e-6 && s[2] > 0)) s = [-s[0], -s[1], -s[2]]
    const e = o.edge ?? Math.min(0.028, Math.min(w, d) * 0.3), n = o.n ?? (o.bend || o.sag ? 4 : 1), c = o.crooked ?? 0.05, nat = natural(paint), skip = o.skip ?? ''
    // the section: eight corners, side s across the face, f out of it. Every ring of corners is a little different.
    const rings = Array.from({ length: n + 1 }, (_, i) => {
      const q = i / n, k = 1 + r.range(-c, c), m = 1 + r.range(-c, c) * 0.6, tw = r.range(-c, c) * 0.35, mid = add(add(mix(a, b, q), s, (o.bend ?? 0) * Math.sin(Math.PI * q)), [0, -1, 0], (o.sag ?? 0) * Math.sin(Math.PI * q)), W = (w / 2) * k, D = (d / 2) * m
      const at = (x: number, y: number): V3 => add(add(mid, s, x + y * tw), f, y - x * tw)
      return { u: q * L, P: [at(W, D - e), at(W - e, D), at(-W + e, D), at(-W, D - e), at(-W, -D + e), at(-W + e, -D), at(W - e, -D), at(W, -D + e)] }
    })
    const S = s, F = f, B: V3 = [-f[0], -f[1], -f[2]], U: V3 = [-s[0], -s[1], -s[2]]
    p.long = L
    // which way its long edges look: the front one on side s is the pale one, if that side looks up at all
    const pale = dot(norm(add(s, f)), PALE) > 0.05
    const side = (list: [number, number, V3, V3][], wide: number, k: number) => { // corners, and which way each of them looks
      p.seed = ((seed + k * 37 + 127) % 254) - 127; const h = Math.min(1, wide / nat), y0 = wide > nat * 0.6 ? 0 : this.r.range(0.06, 0.94 - h), y1 = wide > nat * 0.6 ? 1 : y0 + h; let run = 0
      for (const [i, j, na, nb] of list) { const g = Math.hypot(...sub(rings[0]!.P[i]!, rings[0]!.P[j]!)), ya = y0 + (y1 - y0) * (run / wide), yb = y0 + (y1 - y0) * Math.min(1, (run + g) / wide); run += g
        const edges = (at: number) => { p.top = 99; p.bot = 99; p.hold = p.holds && k === 0 ? at : 99; if (k === 0) { p[pale ? 'top' : 'bot'] = at; p[pale ? 'bot' : 'top'] = wide - at } else if (k === 1) p[pale ? 'top' : 'bot'] = wide - at; else if (k === 2) p[pale ? 'bot' : 'top'] = at }
        edges(run - g); const A = rings.map(q => p.vert(...q.P[i]!, ...na, q.u, ya)); edges(run); const C = rings.map(q => p.vert(...q.P[j]!, ...nb, q.u, yb)); for (let q = 0; q < n; q++) p.face(A[q]!, A[q + 1]!, C[q + 1]!, C[q]!) }
    }
    const bev = e * 1.414
    if (!skip.includes('f')) side([[0, 1, S, F], [1, 2, F, F], [2, 3, F, U]], w - 2 * e + 2 * bev, 0)
    if (!skip.includes('t')) side([[7, 0, S, S]], d - 2 * e, 1)
    if (!skip.includes('u')) side([[3, 4, U, U]], d - 2 * e, 2)
    if (!skip.includes('b')) side([[4, 5, U, B], [5, 6, B, B], [6, 7, B, S]], w - 2 * e + 2 * bev, 3)
    // the cut ends: bare wood, whatever the plank is painted with
    p.long = 0; p.top = p.bot = p.hold = 99; if (paint === 'plank' || paint === 'planks') p.mat = p.mat2 = paintNumber('cut'); p.seed = ((seed + 171) % 254) - 127
    for (const [g, dir] of [[rings[0]!, -1], [rings[n]!, 1]] as const) { const N: V3 = [t[0] * dir, t[1] * dir, t[2] * dir], i = g.P.map(q => { const v = sub(q, g.P[3]!); return p.vert(...q, ...N, dot(v, s), Math.min(1, 0.2 + dot(v, f) / nat)) }); p.face(...i) }
    p.seed = 0
  }
  /** A round pole from a to b, r thick at a, r1 at b. crooked: how far it wanders. */
  post(a: V3, b: V3, rad: number, o: Look & { r1?: number; sides?: number; n?: number; crooked?: number } = {}): void {
    const p = this.p, paint = o.paint ?? 'post', seed = this.look(o, 'wood', paint), L = Math.hypot(...sub(b, a)), t = norm(sub(b, a)), n = o.n ?? Math.max(2, Math.round(L / 0.7)), k = o.sides ?? 10, c = o.crooked ?? 0.03
    const x = norm(cross(Math.abs(t[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], t)), z = cross(t, x), nat = natural(paint), round = Math.PI * 2 * rad, h = round > nat * 0.6 ? 1 : round / nat, y0 = h === 1 ? 0 : this.r.range(0, 1 - h)
    p.long = L; p.seed = seed; const lift = norm(sub(PALE, [t[0] * dot(PALE, t), t[1] * dot(PALE, t), t[2] * dot(PALE, t)])) // the line along it that looks up most
    const rings = Array.from({ length: n + 1 }, (_, i) => { const q = i / n, R = rad + ((o.r1 ?? rad * 0.86) - rad) * q, m = add(add(mix(a, b, q), x, i && i < n ? this.r.range(-c, c) : 0), z, i && i < n ? this.r.range(-c, c) : 0), s = 1 + this.r.range(-0.05, 0.05); return Array.from({ length: k + 1 }, (_, j) => { const w = (j / k) * Math.PI * 2 + Math.PI, N = add([x[0] * Math.sin(w), x[1] * Math.sin(w), x[2] * Math.sin(w)], z, Math.cos(w)), turn = Math.acos(Math.max(-1, Math.min(1, dot(N, lift)))); p.top = R * turn; p.bot = R * (Math.PI - turn); return p.vert(...add(m, N, R * s), ...N, q * L, y0 + (h * j) / k) }) })
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) p.face(rings[i]![j]!, rings[i]![j + 1]!, rings[i + 1]![j + 1]!, rings[i + 1]![j]!)
    p.long = 0; p.top = p.bot = 99; if (paint === 'post') p.mat = p.mat2 = paintNumber('cut'); for (const [q, dir] of [[a, -1], [b, 1]] as const) { const R = dir > 0 ? (o.r1 ?? rad * 0.86) : rad, N: V3 = [t[0] * dir, t[1] * dir, t[2] * dir]; p.face(...Array.from({ length: k }, (_, j) => { const w = (j / k) * Math.PI * 2; return p.vert(...add(add(q, x, Math.sin(w) * R), z, Math.cos(w) * R), ...N, Math.sin(w) * R, 0.5 + (Math.cos(w) * R) / nat) })) }
    p.seed = 0
  }
  /** A cut stone, corner to corner. */
  stone(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, o: PlankLook = {}): void {
    const y = (y0 + y1) / 2, z = (z0 + z1) / 2, h = y1 - y0, d = z1 - z0; this.plank([x0, y, z], [x1, y, z], h, d, { mat: 'stone', paint: 'stone', edge: Math.min(h, d) * 0.16, n: 2, crooked: 0.045, ...o })
  }
  /** A rope through these points, r thick. */
  rope(path: V3[], rad = 0.03, o: Look = {}): void {
    const p = this.p; p.seed = this.look(o, 'hemp', 'rope'); const girth = TALL / (Math.PI * 2 * rad), sides = 6; /* its paper goes round it exactly once */ let run = 0, prev: number[] = [], x: V3 = [0, 0, 1]
    path.forEach((c, i) => {
      const t = norm(sub(path[Math.min(path.length - 1, i + 1)]!, path[Math.max(0, i - 1)]!)); if (Math.abs(dot(x, t)) > 0.95) x = Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]
      x = norm(sub(x, [t[0] * dot(x, t), t[1] * dot(x, t), t[2] * dot(x, t)])); const z = cross(t, x); if (i) run += Math.hypot(...sub(c, path[i - 1]!))
      const g = Array.from({ length: sides + 1 }, (_, j) => { const w = (j / sides) * Math.PI * 2, N = add([x[0] * Math.cos(w), x[1] * Math.cos(w), x[2] * Math.cos(w)], z, Math.sin(w)); return p.vert(...add(c, N, rad), ...N, run * girth, (TALL * j) / sides) })
      if (i) for (let j = 0; j < sides; j++) p.face(prev[j]!, prev[j + 1]!, g[j + 1]!, g[j]!); prev = g
    }); p.seed = 0
  }
  /** A rope wound n times round a pole that stands at c. */
  coil(c: V3, rad: number, thick: number, turns: number, o: Look = {}): void {
    const n = Math.round(turns * 12); this.rope(Array.from({ length: n + 1 }, (_, i) => { const w = (i / 12) * Math.PI * 2; return [c[0] + Math.cos(w) * (rad + thick * 0.8), c[1] + (i / 12) * thick * 1.9 + this.r.range(-0.004, 0.004), c[2] + Math.sin(w) * (rad + thick * 0.8)] as V3 }), thick, o)
  }
  /** A slope of tiles: a, b along the eaves (left, right), c, d along the ridge (right, left). Every row is a step of its own. */
  tiles(a: V3, b: V3, c: V3, d: V3, o: Look & { high?: number; lift?: number } = {}): void {
    const p = this.p, seed = this.look(o, 'brick', 'tile'), up = Math.hypot(...sub(mix(d, c, 0.5), mix(a, b, 0.5))), n = Math.max(2, Math.round(up / 0.3)), N = norm(cross(sub(b, a), sub(d, a))), lift = o.lift ?? 0.045, W = Math.hypot(...sub(b, a)), H = 0.26; p.seed = seed
    for (let i = 0; i < n; i++) { const k = (q: number, x: number, l: number): V3 => add(mix(mix(a, b, x), mix(d, c, x), q), N, l), m = 5, lo = i / n - 0.02 * (i ? 1 : 0), hi = Math.min(1, (i + 1) / n), hang = Array.from({ length: m + 1 }, () => lift * this.r.range(0.75, 1.3))
      const A = hang.map((l, j) => p.vert(...k(lo, j / m, l), ...N, (j / m) * W, i * H + 0.002)), B = hang.map((_, j) => p.vert(...k(hi, j / m, 0.004), ...N, (j / m) * W, (i + 1) * H - 0.002)); for (let j = 0; j < m; j++) p.face(A[j]!, A[j + 1]!, B[j + 1]!, B[j]!)
      const D: V3 = norm(sub(a, d)), E = hang.map((l, j) => p.vert(...k(lo, j / m, l), ...D, (j / m) * W, i * H + 0.03)), G = hang.map((_, j) => p.vert(...k(lo, j / m, -0.03), ...D, (j / m) * W, i * H + 0.002)); for (let j = 0; j < m; j++) p.face(G[j]!, G[j + 1]!, E[j + 1]!, E[j]!) }
    p.seed = 0
  }
  /** Cloth: at(x, y) says where the dot lies, x 0..1 across and y 0..1 down. stripes: every other one in the second colour. */
  cloth(at: (x: number, y: number) => V3, o: Look & { mat2?: string; stripes?: number; nx?: number; ny?: number; long: number; wide: number; hem?: (x: number) => number; sway?: number }): void {
    const p = this.p, was = p.both, k = o.stripes ?? 1, nx = o.nx ?? 3, ny = o.ny ?? 5, seed = o.seed ?? this.r.int(-120, 120); p.both = true
    for (let s = 0; s < k; s++) { p.ink(s % 2 ? (o.mat2 ?? 'cloth') : (o.mat ?? 'coral'), PAINT[o.paint ?? 'cloth']); p.seed = ((seed + s * 29 + 127) % 254) - 127; p.long = o.long
      const g = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => { const x = (s + i / nx) / k, h = o.hem ? 1 + o.hem(x) : 1, y = (j / ny) * h, e = 0.004, P = at(x, y), N = norm(cross(sub(at(x, y + e), P), sub(at(x + e, y), P))); return p.vert(...P, ...N, y * o.long, x * o.wide, (o.sway ?? 0) * y) }))
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) p.face(g[j]![i]!, g[j + 1]![i]!, g[j + 1]![i + 1]!, g[j]![i + 1]!) }
    p.long = 0; p.seed = 0; p.both = was
  }
  /** A barrel of staves with two hoops, standing on y. */
  barrel(x: number, y: number, z: number, rad = 0.36, h = 0.95, o: Look & { hoop?: string } = {}): void {
    this.under(x, y, z + rad * 0.25, rad * 2.9, rad * 2.3)
    const p = this.p, k = 11, n = 5, bulge = (t: number) => 0.82 + 0.18 * Math.sin(Math.PI * (0.08 + 0.84 * t)); const seed = this.look(o, 'wood', 'plank')
    p.group(() => { p.move(x, y, z); p.long = h
      for (let j = 0; j < k; j++) { p.part(); p.seed = ((seed + j * 41 + 127) % 254) - 127; const a0 = (j / k) * Math.PI * 2, a1 = ((j + 1) / k) * Math.PI * 2, d = this.r.range(-0.006, 0.006), top = this.r.range(-0.012, 0.012)
        const g = Array.from({ length: n + 1 }, (_, i) => [0, 1, 2].map(q => { const t = i / n, a = a0 + ((a1 - a0) * q) / 2, R = rad * bulge(t) + d + (q === 1 ? 0.012 : 0), l = 0.5; return p.vert(Math.sin(a) * R, t * (h + top), Math.cos(a) * R, Math.sin(a) * l + (Math.sin(a0) + Math.sin(a1)) * 0.25, (0.5 - t) * -0.5, Math.cos(a) * l + (Math.cos(a0) + Math.cos(a1)) * 0.25, t * h, q / 2) }))
        for (let i = 0; i < n; i++) for (let q = 0; q < 2; q++) p.face(g[i]![q]!, g[i]![q + 1]!, g[i + 1]![q + 1]!, g[i + 1]![q]!) }
      p.long = 0; p.ink(o.mat ?? 'wood', PAINT.plank); p.lathe([[rad * bulge(1) * 0.94, h - 0.05], [0.01, h - 0.05]], 14, { inside: true }); p.ink(o.mat ?? 'wood', PAINT.plank); p.lathe([[rad * bulge(1) * 0.93, h - 0.06], [rad * bulge(1) * 0.93, h], [rad * bulge(1), h]], 16, { inside: true })
      p.seed = 9; for (const t of [0.2, 0.8]) { p.ink(o.hoop ?? 'iron', PAINT.metal); const R = rad * bulge(t) + 0.012; p.lathe([[R - 0.01, t * h - 0.045], [R + 0.014, t * h - 0.04], [R + 0.014, t * h + 0.04], [R - 0.01, t * h + 0.045]], 22) } p.seed = 0 })
  }
  /** Plants (plants.ts), after everything they lean on and after the marks. */
  tuft(at: V3, o?: plants.Tuft): void { plants.tuft(this, at, o) }
  crack(at: V3, o?: plants.Crack): void { plants.crack(this, at, o) }
  vine(path: (V2 | V3)[], o?: plants.Vine): void { plants.vine(this, path, o) }
  bush(at: V3, o?: plants.Bush): void { plants.bush(this, at, o) }
  crown(at: V3, o: plants.Crown): void { plants.crown(this, at, o) }
  /** Anything turned on a lathe, painted. */
  turned(prof: V2[], seg: number, o: Look & { inside?: boolean } = {}): void { this.p.seed = this.look(o, 'iron', 'metal'); this.p.lathe(prof, seg, { inside: o.inside, a0: Math.PI, a1: Math.PI * 3, u: Math.max(...prof.map(q => q[0])) }); this.p.seed = 0 } // its seam lies at the back
}
