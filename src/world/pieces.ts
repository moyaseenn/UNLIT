// The way from a shape to a painted thing. A shape is only a list of corners, three for every triangle, and for each of them its place on the piece's own paper:
// u metres along the grain, v metres across it (the building toolbox makes them: beam, rod, lathe, slab, arch ...). Everything else is found out here from the shape alone:
// which faces belong together, where the cut ends are, which long edges look up (pale, worn) and which look down (dark), and what is round.
import { PAINT, FIRST, STRIPS, TALL, defOf, type MarkName, type PaintName } from '../render/paint/names'
import { shines } from '../render/paint/colours'
import { OWN_LONG, OWN_TALL, ownNumber, type Places } from '../render/paint/own'
import type { Pen, V2, V3 } from './pen'
import { places, Weld } from './weld'
import { HALF, pointed, roundAt, runsOf, sideOf, wayOf } from './round'

export interface Shape { p: V3[]; uv: V2[] }
export interface Piece { name: string; S: Shape; /** what it is made of, in a word */ of?: string; col?: string; ink?: number; crease?: number; twoSided?: boolean }
/** How a piece is painted. paint: the strip. mat: the colour, a name from colours.ts or any '#a75c3c'. end: the colour of its sawn ends. ink: how fat its outline is (1 = normal). holds: its upper edge carries you, always or only when it is lit. */
export interface How { paint: PaintName | 'plain'; mat: string; wear?: number; lines?: number; ink?: number; holds?: boolean | 'lit'; end?: string; seed?: number; /** lay a new paper on it, seen from this side: for cloth and glass that were turned on a lathe */ lay?: 'front' | 'side' | 'above'; /** a mark that hangs below it, and how big: rust under a bolt */ under?: [MarkName, number]; /** a picture from the building's own sheet (own.ts): its name, or true when the piece's paper already is its place there */ own?: string | true; /** a zone of light of its own, so it can wake before or after its house */ zone?: number; /** glass with a lamp behind it: the light reaches so many times as far as the rim (1: it's dark there) */ far?: number }
/** In short: 'sea board', 'rust metal', '#d9d6cc plain' (first the colour, then the strip), or the same with more: ['sea board', { wear: 1.6 }], or only the more: { holds: 'lit' }, then it is painted like everything made of the same. */
export type Extra = Partial<Omit<How, 'mat' | 'paint'>>
export type Rule = string | [string, Extra] | Extra
export const how = (r: Rule, made: Rule = '#8f8f8f plain'): How => {
  if (typeof r === 'object' && !Array.isArray(r)) return { ...how(typeof made === 'object' && !Array.isArray(made) ? '#8f8f8f plain' : made), ...r }
  const [s, o] = typeof r === 'string' ? [r, {}] : r, [mat, paint] = s.trim().split(/\s+/); if (!mat || !paint || (paint !== 'plain' && !(paint in PAINT))) throw new Error(`how is this painted: "${s}"? First a colour, then a strip, like "sea board"`); return { mat, paint: paint as How['paint'], ...o }
}

/** How long this is. The same number as Math.hypot to the last bit, but it needs no list, and a house asks for it a hundred thousand times. */
function hypot3(x: number, y: number, z: number): number {
  x = Math.abs(x); y = Math.abs(y); z = Math.abs(z); const m = x > y ? (x > z ? x : z) : y > z ? y : z; if (!(m > 0)) return m
  const a = x / m, b = y / m, c = z / m, s = a * a, d = b * b, p = s + d; return Math.sqrt(p + (c * c - (p - s - d))) * m
}
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a: V3): number => hypot3(a[0], a[1], a[2]), norm = (a: V3): V3 => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
/** Edges that look this way are the pale, worn ones: up, to the left and a little to us, where the moon stands. */
export const PALE: V3 = norm([-0.45, 0.8, 0.35])
const DEG = Math.PI / 180, NONE = 0.4
/** faces that meet at less than this are one side; round things may turn faster, if their strips are about equally wide */
const FLAT = Math.cos(15 * DEG), ROUND = Math.cos(53 * DEG), SOFT = Math.cos(38 * DEG)

interface Side { tris: number[]; kind: 'flat' | 'edge' | 'round' | 'end'; wide: number; n: V3; /** where its paper begins across the grain, and how much of it there is */ v0: number; high: number; /** where that paper is cut open: above this line it moves down by so much */ cut?: V2 }
export interface Studied { sides: Side[]; /** for every corner: its direction, how far to the pale and to the dark edge */ n: V3[]; top: number[]; bot: number[]; end: boolean[]; of: number[]; /** for every corner the number of its place */ id: number[]; ends: boolean; /** the slanted rim round a cut end, for each of its corners: its place on the paper of the side it leans on. There u is below 0, or beyond the end, and that is how the paint knows the rim */ rim: (Rim | undefined)[]; /** faces that meet softly, whatever their paper does: the number of the group of every face */ soft: number[]; u0: number; u1: number; v0: number; v1: number; flat: number }

interface Rim { side: number; u: number; v: number; top: number; bot: number }
const cache = new WeakMap<Shape, Studied>(), SPOTS = new Weld(3), CORNERS = new Weld(12)
/** one number for an edge between two places, whichever way one walks along it */
const edgeOf = (i: number, j: number): number => (i < j ? i * 4194304 + j : j * 4194304 + i)
export function study(S: Shape, crease = 50): Studied {
  const was = cache.get(S); if (was) return was
  const T = S.p.length / 3, id = places(S.p, 1000, SPOTS)
  const F: V3[] = [], area: number[] = []; for (let t = 0; t < T; t++) { const c = cross(sub(S.p[t * 3 + 1]!, S.p[t * 3]!), sub(S.p[t * 3 + 2]!, S.p[t * 3]!)); F.push(norm(c)); area.push(len(c) / 2) }
  // ---- neighbours: two faces that share an edge
  const links: { a: number; b: number; i: number; j: number; turn: number; ea: number; eb: number }[] = [], P = SPOTS.count, first = new Int32Array(P).fill(-1), last = new Int32Array(P), then = new Int32Array(T * 3).fill(-1), far = new Int32Array(T * 3) // every place keeps a row of the edges that start there and lead to a higher number (far)
  for (let t = 0; t < T; t++) for (let e = 0; e < 3; e++) {
    const i = id[t * 3 + e]!, j = id[t * 3 + ((e + 1) % 3)]!; if (i === j) continue; const lo = i < j ? i : j, hi = i < j ? j : i, me = t * 3 + e; far[me] = hi
    if (first[lo]! < 0) first[lo] = me; else { for (let o = first[lo]!; o >= 0; o = then[o]!) { if (far[o] !== hi) continue; const ot = (o / 3) | 0; if (ot !== t) links.push({ a: ot, b: t, i, j, turn: dot(F[ot]!, F[t]!), ea: o % 3, eb: e }) } then[last[lo]!] = me } last[lo] = me
  }
  const up = Array.from({ length: T }, (_, i) => i), root = (i: number): number => { while (up[i] !== i) { up[i] = up[up[i]!]!; i = up[i]! } return i }
  // cut ends: the paper of the body stops there, all along one line across the grain
  const across = (t: number, e: number) => { const a = S.uv[t * 3 + e]!, b = S.uv[t * 3 + ((e + 1) % 3)]!; return Math.abs(a[0] - b[0]) < 0.35 * Math.abs(a[1] - b[1]) }
  const same = (l: (typeof links)[0]) => { const u = S.uv, a = [l.a * 3 + l.ea, l.a * 3 + ((l.ea + 1) % 3)], b = [l.b * 3 + ((l.eb + 1) % 3), l.b * 3 + l.eb]; return Math.hypot(u[a[0]!]![0] - u[b[0]!]![0], u[a[0]!]![1] - u[b[0]!]![1]) + Math.hypot(u[a[1]!]![0] - u[b[1]!]![0], u[a[1]!]![1] - u[b[1]!]![1]) < 0.02 }
  const up2 = Array.from({ length: T }, (_, i) => i), root2 = (i: number): number => { while (up2[i] !== i) { up2[i] = up2[up2[i]!]!; i = up2[i]! } return i }; for (const l of links) if (l.turn > SOFT) up2[root2(l.a)] = root2(l.b)
  for (const l of links) if (l.turn > FLAT) up[root(l.a)] = root(l.b)
  // round: strips about equally wide that turn a little from one to the next
  const widthOf = (t: number, l: (typeof links)[0], A: Map<number, number[]>) => { const d = norm(sub(S.p[(l.a === t ? l.a * 3 + l.ea : l.b * 3 + l.eb)]!, S.p[(l.a === t ? l.a * 3 + ((l.ea + 1) % 3) : l.b * 3 + ((l.eb + 1) % 3))]!)), o = cross(F[t]!, d); let lo = 1e9, hi = -1e9; for (const f of A.get(root(t))!) for (let k = 0; k < 3; k++) { const q = dot(S.p[f * 3 + k]!, o); lo = Math.min(lo, q); hi = Math.max(hi, q) } return hi - lo }
  const flats = new Map<number, number[]>(); for (let t = 0; t < T; t++) { const r = root(t), l = flats.get(r); if (l) l.push(t); else flats.set(r, [t]) }
  // two strips that meet at a mitre, as the bevels of a board do at its corners, are no round thing, however little they turn: their shared edge is short, and they run different ways
  const runs = new Map<number, V3>(); for (const l of links) { const a = root(l.a), b = root(l.b); if (a === b) continue; const e = sub(S.p[l.a * 3 + l.ea]!, S.p[l.a * 3 + ((l.ea + 1) % 3)]!); for (const r of [a, b]) if (len(e) > len(runs.get(r) ?? [0, 0, 0])) runs.set(r, e) }
  const mitre = (l: (typeof links)[0]) => { const a = runs.get(root(l.a))!, b = runs.get(root(l.b))!, e = len(sub(S.p[l.a * 3 + l.ea]!, S.p[l.a * 3 + ((l.ea + 1) % 3)]!)); return e < 0.35 * Math.min(len(a), len(b)) && Math.abs(dot(norm(a), norm(b))) < 0.6 }
  const soft: [number, number][] = []; for (const l of links) { if (l.turn <= ROUND || root(l.a) === root(l.b) || mitre(l)) continue; const a = widthOf(l.a, l, flats), b = widthOf(l.b, l, flats); if (Math.max(a, b) < 2.3 * Math.min(a, b) && (!across(l.a, l.ea) || !across(l.b, l.eb) || same(l))) soft.push([l.a, l.b]) } // (same paper on both sides: a pot, a shade, a cap, where it runs round the thing)
  for (const [a, b] of soft) up[root(a)] = root(b)
  const groups = new Map<number, number[]>(); for (let t = 0; t < T; t++) { const r = root(t), l = groups.get(r); if (l) l.push(t); else groups.set(r, [t]) }
  // ---- directions: faces that meet softly share their light
  const n: V3[] = [], cr = Math.cos(crease * DEG), from = new Int32Array(P + 1), near = new Int32Array(T * 3); for (const k of id) from[k + 1]!++ // the faces at place k are near[from[k]] to near[from[k + 1]]
  for (let k = 0; k < P; k++) from[k + 1]! += from[k]!
  { const fill = from.slice(); for (let i = 0; i < id.length; i++) near[fill[id[i]!]!++] = (i / 3) | 0 }
  for (let i = 0; i < S.p.length; i++) { const f = F[(i / 3) | 0]!; let x = 0, y = 0, z = 0; for (let q = from[id[i]!]!, end = from[id[i]! + 1]!; q < end; q++) { const e = near[q]!, g = F[e]!; if (f[0] * g[0] + f[1] * g[1] + f[2] * g[2] > cr) { const k = area[e]!; x = x + g[0] * k; y = y + g[1] * k; z = z + g[2] * k } } n.push(norm([x, y, z])) }
  // ---- what each side is
  const sides: Side[] = [], of = new Array<number>(T), border = new Map<number, { l: (typeof links)[0]; mine: number; e: number; other: number }[]>()
  for (const tris of groups.values()) { let s: V3 = [0, 0, 0], A = 0; for (const t of tris) { s = add(s, F[t]!, area[t]!); A += area[t]!; of[t] = sides.length } const flat = len(s) / (A || 1); sides.push({ tris, kind: flat < 0.5 ? 'round' : 'flat', wide: 0, n: norm(s), v0: 0, high: 1 }) }
  for (const l of links) { const a = of[l.a]!, b = of[l.b]!; if (a === b) continue; for (const [m, o, t, e] of [[a, b, l.a, l.ea], [b, a, l.b, l.eb]] as const) { const x = border.get(m); const y = { l, mine: t, e, other: o }; if (x) x.push(y); else border.set(m, [y]) } }
  sides.forEach((s, i) => { let L = 0, A = 0; for (const b of border.get(i) ?? []) L += len(sub(S.p[b.mine * 3 + b.e]!, S.p[b.mine * 3 + ((b.e + 1) % 3)]!)); for (const t of s.tris) A += area[t]!; s.wide = L ? (2 * A) / L : 9 }) // a long strip: its area by its length
  sides.forEach((s, i) => { const b = border.get(i) ?? []; if (s.kind === 'round' || !b.length) return
    const cut = b.filter(x => { const o = x.l.a === x.mine ? [x.l.b, x.l.eb] : [x.l.a, x.l.ea]; return across(o[0]!, o[1]!) && !same(x.l) }).length; if (cut > b.length * 0.8 && s.kind === 'flat') { s.kind = 'end'; return }
    const big = b.filter(x => sides[x.other]!.wide > s.wide * 1.8).length; if (s.wide < 0.2 && big > 0) s.kind = 'edge' })
  // A beam whose paper folds round its corner into the end has no cut line there. It is an end all the same when the grain of all its neighbours runs straight at it: ask the faces up to two steps away (the first step is mostly a chamfer) that turn from it by more than 60 degrees
  const seen = new Int32Array(T).fill(-1)
  sides.forEach((s, i) => {
    if (s.kind === 'end' || s.kind === 'round') return
    for (const t of s.tris) seen[t] = i; let ring = s.tris, all = 0, at = 0
    for (let step = 0; step < 2; step++) {
      const next: number[] = []; for (const t of ring) for (let q = 0; q < 3; q++) { const k = id[t * 3 + q]!; for (let j = from[k]!, end = from[k + 1]!; j < end; j++) { const f = near[j]!; if (seen[f] !== i) { seen[f] = i; next.push(f) } } }
      ring = next; for (const f of ring) if (of[f] !== i && Math.abs(dot(F[f]!, s.n)) < 0.5) { const w = Math.sqrt(area[f]!); all += w; at += w * Math.abs(dot(grain(S, f), s.n)) } }
    if (all > 0 && at > all * 0.9) s.kind = 'end' })
  // its chamfer: a narrow side that lies along the end with one of its long borders, not one that only touches it with a corner
  const long = (x: { mine: number; e: number }) => len(sub(S.p[x.mine * 3 + x.e]!, S.p[x.mine * 3 + ((x.e + 1) % 3)]!)), share = <T extends { mine: number; e: number }>(b: T[], f: (x: T) => boolean) => b.reduce((a, x) => a + (f(x) ? long(x) : 0), 0) / (b.reduce((a, x) => a + long(x), 0) || 1)
  sides.forEach((s, i) => { if (s.kind === 'end' || s.kind === 'round' || s.wide > 0.16) return; if (share(border.get(i) ?? [], x => sides[x.other]!.kind === 'end' && Math.abs(dot(s.n, sides[x.other]!.n)) > 0.5) > 0.3) s.kind = 'end' })
  // the small slanted ring round a cut end belongs to the end
  sides.forEach((s, i) => { if (s.kind !== 'edge' && s.kind !== 'flat') return; const b = border.get(i) ?? []; if (s.wide < 0.16 && b.some(x => sides[x.other]!.kind === 'end') && share(b, x => { const o = x.l.a === x.mine ? [x.l.b, x.l.eb] : [x.l.a, x.l.ea]; return sides[x.other]!.kind === 'end' || (across(o[0]!, o[1]!) && !same(x.l)) }) > 0.6) s.kind = 'end' })
  // ---- how far it is to the pale and to the dark edge
  const top = new Array<number>(S.p.length).fill(99), bot = new Array<number>(S.p.length).fill(99), seg = (q: V3, a: V3, b: V3) => { const d = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(q, a), d) / (dot(d, d) || 1))); return len(sub(q, add(a, d, t))) }
  const thin = (k: number) => 0.05 * Math.max(0, 1 - Math.abs(k - 0.08) / 0.22) // where pale turns into dark both run out
  sides.forEach((s, i) => {
    const b = border.get(i) ?? []; if (s.kind === 'end') return
    if (s.kind === 'round') { // measured round the thing: from the line that looks up most
      let A = 0, L = 0; let u0 = 1e9, u1 = -1e9, w0 = 1e9, w1 = -1e9; for (const t of s.tris) { A += area[t]!; for (let k = 0; k < 3; k++) { const q = S.uv[t * 3 + k]!; u0 = Math.min(u0, q[0]); u1 = Math.max(u1, q[0]); w0 = Math.min(w0, q[1]); w1 = Math.max(w1, q[1]) } } L = Math.max(0.01, u1 - u0); const R = Math.min((w1 - w0) / (2 * Math.PI), A / L / (2 * Math.PI)) || 0.05
      for (const t of s.tris) { const g = grain(S, t); for (let k = 0; k < 3; k++) { const q = t * 3 + k, flat = (v: V3) => norm(sub(v, [g[0] * dot(v, g), g[1] * dot(v, g), g[2] * dot(v, g)])), a = Math.acos(Math.max(-1, Math.min(1, dot(flat(n[q]!), flat(PALE))))); top[q] = R * a; bot[q] = R * (Math.PI - a) } }
      return
    }
    // borders to other sides, and which way each of them looks
    const E = b.filter(x => sides[x.other]!.kind !== 'end').map(x => { const o = sides[x.other]!, a = S.p[x.mine * 3 + x.e]!, c = S.p[x.mine * 3 + ((x.e + 1) % 3)]!, f = F[x.l.a === x.mine ? x.l.b : x.l.a]!, out = sub(f, F[x.mine]!), hollow = dot(out, cross(norm(sub(c, a)), F[x.mine]!)) < 0; return { a, c, o: x.other, big: o.wide, k: hollow ? -1 : dot(norm(add(s.kind === 'edge' ? s.n : F[x.mine]!, s.kind === 'edge' ? s.n : f)), PALE), hollow } })
    if (!E.length) return
    if (s.kind === 'edge') { // a narrow slanted face: it is itself the edge. 0 where it leaves for the smaller side, going up towards the bigger one
      const most = Math.max(...E.map(x => x.big)), outer = E.filter(x => x.big < most * 0.75), use = outer.length ? outer : E.filter(x => dot(norm(sub(x.c, x.a)), norm(sub(E[0]!.c, E[0]!.a))) > 0.3)
      for (const t of s.tris) for (let k = 0; k < 3; k++) { const q = t * 3 + k, P = S.p[q]!, w = dot(n[q]!, PALE) * 0.5 + dot(F[t]!, PALE) * 0.5, d = Math.min(...use.map(x => seg(P, x.a, x.c))); if (w > 0.08) { top[q] = d + thin(w); bot[q] = NONE } else { bot[q] = d + thin(w); top[q] = NONE } }
      return
    }
    // a flat side: only when it is a strip (its long borders run with the grain) the edges can be measured across it
    const lo: typeof E = [], hi: typeof E = []; let v0 = 1e9, v1 = -1e9, along = 0, cross_ = 0; for (const t of s.tris) for (let k = 0; k < 3; k++) { const v = S.uv[t * 3 + k]![1]; v0 = Math.min(v0, v); v1 = Math.max(v1, v) } const W = v1 - v0; if (W < 1e-3) return
    b.filter(x => sides[x.other]!.kind !== 'end').forEach((x, j) => { const a = S.uv[x.mine * 3 + x.e]!, c = S.uv[x.mine * 3 + ((x.e + 1) % 3)]!, l = Math.hypot(a[0] - c[0], a[1] - c[1]), m = ((a[1] + c[1]) / 2 - v0) / W; if (Math.abs(a[1] - c[1]) > Math.abs(a[0] - c[0])) { cross_ += l; return } if (m < 0.12) { lo.push(E[j]!); along += l } else if (m > 0.88) { hi.push(E[j]!); along += l } else cross_ += l * 3 })
    if (along < cross_ * 1.2) return
    const mean = (l: typeof E) => { let k = 0, w = 0; for (const x of l) { const d = len(sub(x.a, x.c)); k += x.k * d; w += d } return w ? k / w : undefined }, a = mean(lo), c = mean(hi), extra = (l: typeof E) => { const o = l.find(x => sides[x.o]!.kind === 'edge'); return o ? sides[o.o]!.wide * 0.9 : 0 }, ex = [extra(lo), extra(hi)]
    const pale = Math.max(a ?? -9, c ?? -9), dark = Math.min(a ?? 9, c ?? 9), pl = pale > 0.08 ? (pale === a ? 0 : 1) : -1, dk = dark <= 0.08 ? (dark === a ? 0 : 1) : -1
    for (const t of s.tris) for (let k = 0; k < 3; k++) { const q = t * 3 + k, v = S.uv[q]![1], d = [v - v0 + ex[0]!, v1 - v + ex[1]!]; top[q] = pl < 0 ? Math.max(NONE, W) : d[pl]!; bot[q] = dk < 0 ? Math.max(NONE, W) : d[dk]! }
  })
  const end = Array.from({ length: T }, (_, t) => sides[of[t]!]!.kind === 'end'); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9, flat = 0
  for (let t = 0; t < T; t++) if (!end[t]) for (let k = 0; k < 3; k++) { const q = S.uv[t * 3 + k]!; u0 = Math.min(u0, q[0]); u1 = Math.max(u1, q[0]); v0 = Math.min(v0, q[1]); v1 = Math.max(v1, q[1]) }
  // how much paper every side has across the grain. A back that is cut open in the middle has it at both ends of the paper: there the second half moves below the first
  for (const s of sides) { const l = s.tris.map(t => { const a = S.uv[t * 3]![1], b = S.uv[t * 3 + 1]![1], c = S.uv[t * 3 + 2]![1]; return [Math.min(a, b, c), Math.max(a, b, c)] as V2 }).sort((x, y) => x[0] - y[0]); let end_ = l[0]![1], gap = 0, low = end_; for (const [a, b] of l) { if (a - end_ > gap) { gap = a - end_; low = end_ } end_ = Math.max(end_, b) } s.v0 = l[0]![0]; s.high = end_ - s.v0; if (gap > s.high * 0.3) { s.high -= gap; s.cut = [low + gap / 2, gap] } if (s.kind === 'flat') flat = Math.max(flat, s.high) }
  // the rim of a cut end: its paint is the paint of the side it leans on, folded over the corner
  const rim = new Array<Rim | undefined>(S.p.length), cuts = links.filter(l => end[l.a] !== end[l.b]).map(l => { const [t, e] = end[l.a] ? [l.b, l.eb] : [l.a, l.ea], i = t * 3 + e, j = t * 3 + ((e + 1) % 3); return { t, i, j, a: S.p[i]!, b: S.p[j]! } }), foot = (q: V3, c: (typeof cuts)[0]) => { const d = sub(c.b, c.a), x = dot(sub(q, c.a), d) / (dot(d, d) || 1), k = Math.max(0, Math.min(1, x)); return { k, x, far: len(sub(q, add(c.a, d, k))) } } // x: past the ends of the cut too, so the paper of a rim isn't pinched where it is wider than its board
  if (cuts.length) end.forEach((is, t) => {
    if (!is) return; const at = [0, 1, 2].map(k => S.p[t * 3 + k]!), mid: V3 = [(at[0]![0] + at[1]![0] + at[2]![0]) / 3, (at[0]![1] + at[1]![1] + at[2]![1]) / 3, (at[0]![2] + at[1]![2] + at[2]![2]) / 3], leans = cuts.filter(c => dot(F[c.t]!, F[t]!) > 0.3); if (!leans.length) return // the cut itself: it leans on nothing
    const c = leans.reduce((a, b) => (foot(mid, b).far < foot(mid, a).far ? b : a)), mine = leans.filter(x => of[x.t] === of[c.t] && dot(F[x.t]!, F[c.t]!) > 0.97), v = (S.uv[c.i]![1] + S.uv[c.j]![1]) / 2, near_ = (S.uv[c.i]![0] + S.uv[c.j]![0]) / 2 < (u0 + u1) / 2
    at.forEach((q, k) => { const all = mine.map(x => { const f = foot(q, x), w = (l: number[]) => l[x.i]! + (l[x.j]! - l[x.i]!) * f.k; return { ...f, v: S.uv[x.i]![1] + (S.uv[x.j]![1] - S.uv[x.i]![1]) * f.x, top: w(top), bot: w(bot) } }), least = Math.min(...all.map(x => x.far)), b = all.filter(x => x.far < least + 1e-3).reduce((x, y) => (Math.abs(y.v - v) < Math.abs(x.v - v) ? y : x)); rim[t * 3 + k] = { side: of[c.t]!, u: near_ ? -b.far - 5e-4 : u1 - u0 + b.far + 5e-4, v: b.v, top: b.top, bot: b.bot } })
  })
  const out: Studied = { sides, of, id, n, top, bot, end, rim, ends: end.some(x => x), soft: up2.map((_, t) => root2(t)), u0, u1, v0, v1, flat }; cache.set(S, out); return out
}
/** which way the paper's u runs on this face */
function grain(S: Shape, t: number): V3 {
  const a = S.p[t * 3]!, e = sub(S.p[t * 3 + 1]!, a), f = sub(S.p[t * 3 + 2]!, a), q = S.uv[t * 3]!, r = S.uv[t * 3 + 1]!, s = S.uv[t * 3 + 2]!, x = r[0] - q[0], y = r[1] - q[1], z = s[0] - q[0], w = s[1] - q[1], d = x * w - z * y; if (Math.abs(d) < 1e-9) return [1, 0, 0]
  return norm([(e[0] * w - f[0] * y) / d, (e[1] * w - f[1] * y) / d, (e[2] * w - f[2] * y) / d])
}
/** For things you stand on: how far every corner is from the edges where a top turns into a front. */
const rims = new WeakMap<Shape, number[]>()
function rim(S: Shape): number[] {
  const was = rims.get(S); if (was) return was
  const T = S.p.length / 3, id = places(S.p, 500, SPOTS), F: V3[] = [], at = new Map<number, number>(), E: [V3, V3][] = []
  for (let t = 0; t < T; t++) F.push(norm(cross(sub(S.p[t * 3 + 1]!, S.p[t * 3]!), sub(S.p[t * 3 + 2]!, S.p[t * 3]!))))
  for (let t = 0; t < T; t++) for (let e = 0; e < 3; e++) { const a = S.p[t * 3 + e]!, b = S.p[t * 3 + ((e + 1) % 3)]!, k = edgeOf(id[t * 3 + e]!, id[t * 3 + ((e + 1) % 3)]!), o = at.get(k); if (o === undefined) { at.set(k, t); continue } const f = F[o]!, g = F[t]!, up = f[1] > g[1] ? f : g, low = up === f ? g : f; if (up[1] > 0.5 && low[1] < 0.5 && low[2] > 0.3 && Math.abs(a[0] - b[0]) > 0.6 * len(sub(a, b))) E.push([a, b]) }
  const out = S.p.map(q => { let m = 99; for (const [a, b] of E) { const d = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(q, a), d) / (dot(d, d) || 1))); m = Math.min(m, len(sub(q, add(a, d, t)))) } return m }); rims.set(S, out); return out
}
const turnsOf = new WeakMap<Studied, number[]>(), waysOf = new WeakMap<Studied, Way[]>()
/** Round metal (round.ts), for every corner: how far along the thing it is and how long the thing is, in metres of the strip, how far the lamp's streak runs, and the thing's axis there */
interface Way { u: number; long: number; runs: number; axis: V3; /** the direction this corner faces, the same for all faces of the skin, so no face stands out */ n?: V3 }
/** Faces that share their light across an edge (or nearly: less than 25 degrees apart) are one skin of metal, however few sides a pipe has. */
function skins(Q: Studied): Map<number, number[]> {
  const T = Q.of.length, up = Array.from({ length: T }, (_, i) => i), root = (i: number): number => { while (up[i] !== i) { up[i] = up[up[i]!]!; i = up[i]! } return i }, ids = Q.id, at = new Map<number, number[]>(), out = new Map<number, number[]>()
  for (let t = 0; t < T; t++) for (let e = 0; e < 3; e++) { let i = t * 3 + e, j = t * 3 + ((e + 1) % 3); if (ids[i]! > ids[j]!) [i, j] = [j, i]; const k = edgeOf(ids[i]!, ids[j]!), l = at.get(k); if (!l) { at.set(k, [i, j]); continue } for (let m = 0; m < l.length; m += 2) if (dot(Q.n[i]!, Q.n[l[m]!]!) > 0.906 && dot(Q.n[j]!, Q.n[l[m + 1]!]!) > 0.906) up[root(t)] = root(Math.floor(l[m]! / 3)); l.push(i, j) }
  for (let t = 0; t < T; t++) { const r = root(t), l = out.get(r); if (l) l.push(t); else out.set(r, [t]) } return out
}
export const ways = (S: Shape, Q: Studied): Way[] => { turns(S, Q); return waysOf.get(Q)! }
/** For round metal: how far round the thing every corner is from the line that mirrors the sky (radians, 0 on that line, NaN where nothing is round). A pot turns round its height, a pipe round its length: whichever way the side turns further in all. */
export function turns(S: Shape, Q: Studied): number[] {
  const was = turnsOf.get(Q); if (was) return was
  const way = S.p.map((): Way => ({ u: 0, long: 0, runs: 0, axis: [0, 1, 0] })); waysOf.set(Q, way); const out = new Array<number>(S.p.length).fill(NaN), at = new Map<number, V3>(), key = (i: number, s: number) => Q.id[i]! * 65536 + s, groups = skins(Q)
  groups.forEach((tris, si) => {
    if (tris.length < 6 || tris.every(t => Q.end[t])) return
    let along = 0, across_ = 0, area = 0, v0 = 1e9, v1 = -1e9; const U: V3[] = [], W: V3[] = []
    for (const t of tris) { // how far does it turn in all, along its paper and across it
      const g = grain(S, t), c0 = cross(sub(S.p[t * 3 + 1]!, S.p[t * 3]!), sub(S.p[t * 3 + 2]!, S.p[t * 3]!)), w = cross(norm(c0), g), a = len(c0) / 2; let bu = 0, bw = 0; U.push(g); W.push(w); area += a
      for (let k = 0; k < 3; k++) { const v = S.uv[t * 3 + k]![1]; v0 = Math.min(v0, v); v1 = Math.max(v1, v) }
      const d1 = sub(S.p[t * 3 + 1]!, S.p[t * 3]!), d2 = sub(S.p[t * 3 + 2]!, S.p[t * 3]!), m1 = sub(Q.n[t * 3 + 1]!, Q.n[t * 3]!), m2 = sub(Q.n[t * 3 + 2]!, Q.n[t * 3]!), x1 = dot(d1, g), y1 = dot(d1, w), x2 = dot(d2, g), y2 = dot(d2, w), D = x1 * y2 - x2 * y1 // how the light turns over this face, along the grain and across it
      if (Math.abs(D) > 1e-9) { bu = (dot(m1, g) * y2 - dot(m2, g) * y1) / D; bw = (dot(m2, w) * x1 - dot(m1, w) * x2) / D }
      along += bu * a; across_ += bw * a
    }
    const high = Math.max(0.01, v1 - v0), tu = Math.abs(along) / high, tw = (Math.abs(across_) * high) / area; if (Math.max(tu, tw) < 1.2) return // hardly bent at all: a strap, a plate
    const axis = tu > tw ? W : U; // a pot turns once round its height, a pipe or a ring once round its own middle
    const pot = tu > tw ? 1 : 0, most = Math.max(1e-6, Math.abs(along), Math.abs(across_)), runs = runsOf(Math.min(Math.abs(along), Math.abs(across_)) / most), k0 = HALF / Math.max(0.02, Math.min(1.2, area / most)); let a0 = 1e9, a1 = -1e9; for (const t of tris) for (let k = 0; k < 3; k++) { const x = S.uv[t * 3 + k]![pot]!; a0 = Math.min(a0, x); a1 = Math.max(a1, x) }
    for (const t of tris) for (let k = 0; k < 3; k++) { const w = way[t * 3 + k]!; w.u = (S.uv[t * 3 + k]![pot]! - a0) * k0; w.long = pot ? 0 : (a1 - a0) * k0; w.runs = runs }
    tris.forEach((t, x) => { for (let k = 0; k < 3; k++) { const q = key(t * 3 + k, si), o = at.get(q), v = axis[x]!; at.set(q, o ? add(o, v, dot(o, v) < 0 ? -1 : 1) : v) } })
    const mean = new Map<number, V3>(); for (const t of tris) for (let k = 0; k < 3; k++) { const q = key(t * 3 + k, si), m = mean.get(q); mean.set(q, m ? add(m, Q.n[t * 3 + k]!) : Q.n[t * 3 + k]!) }
    for (const t of tris) { let first = 0, A0: V3 | undefined; for (let k = 0; k < 3; k++) { const i = t * 3 + k, m = norm(mean.get(key(i, si))!), n = dot(m, Q.n[i]!) > 0.8 ? m : Q.n[i]!, v = at.get(key(i, si))!, A = pointed(norm(sub(v, [n[0] * dot(v, n), n[1] * dot(v, n), n[2] * dot(v, n)])), A0); A0 ??= A; let o = roundAt(n, A); if (k) { while (o - first > Math.PI) o -= 2 * Math.PI; while (o - first < -Math.PI) o += 2 * Math.PI } else first = o; out[i] = Math.max(-3.9, Math.min(3.9, o * sideOf(A))); way[i]!.axis = A; way[i]!.n = n } }
  }); turnsOf.set(Q, out); return out
}
const smoothOnes = new WeakMap<Shape, Shape>()
/** Round and bent things get more corners where one sees them against the sky: an edge that turns a little (5 to 32 degrees) and would miss the true curve by more than 9 mm is cut in half, and its middle moves out onto the curve. All faces at that edge move together, so nothing tears. */
export function rounded(S: Shape, crease?: number, hewn = false): Shape {
  const was = smoothOnes.get(S); if (was) return was
  const Q = study(S, crease), T = S.p.length / 3, name = (i: number, j: number) => edgeOf(Q.id[i]!, Q.id[j]!), out = new Map<number, V3>(), next = (i: number) => (i % 3 === 2 ? i - 2 : i + 1)
  for (let i = 0; i < S.p.length; i++) {
    if (hewn && Q.sides[Q.of[Math.floor(i / 3)]!]!.kind !== 'round') continue // a beam that somebody cut with an axe keeps its corners
    const j = next(i), a = S.p[i]!, b = S.p[j]!, na = Q.n[i]!, nb = Q.n[j]!, turn = Math.acos(Math.max(-1, Math.min(1, dot(na, nb)))); if (turn < 5 * DEG || turn > 32 * DEG || (len(sub(b, a)) * turn) / 8 < 0.009) continue
    const h = add([0, 0, 0], sub(b, a), 0.5), d = add(add([0, 0, 0], na, -0.25 * dot(h, na)), nb, 0.25 * dot(h, nb)), k = name(i, j), o = out.get(k); if (!o || len(d) > len(o)) out.set(k, d)
  }
  if (!out.size) { smoothOnes.set(S, S); return S }
  const p: V3[] = [], uv: V2[] = [], put = (...c: [V3, V2][]) => { for (const [q, w] of c) { p.push(q); uv.push(w) } }
  for (let t = 0; t < T; t++) {
    const c = [0, 1, 2].map((k): [V3, V2] => [S.p[t * 3 + k]!, S.uv[t * 3 + k]!]) as [[V3, V2], [V3, V2], [V3, V2]], m = [0, 1, 2].map((k): [V3, V2] | undefined => { const d = out.get(name(t * 3 + k, next(t * 3 + k))); if (!d) return undefined; const a = c[k]!, b = c[(k + 1) % 3]!; return [add(add(a[0], sub(b[0], a[0]), 0.5), d), [(a[1][0] + b[1][0]) / 2, (a[1][1] + b[1][1]) / 2]] }), n = m.filter(x => x).length
    if (!n) put(...c)
    else if (n === 3) put(c[0], m[0]!, m[2]!, m[0]!, c[1], m[1]!, m[2]!, m[1]!, c[2], m[0]!, m[1]!, m[2]!)
    else { const f = n === 1 ? m.findIndex(x => x) : (m.findIndex(x => !x) + 1) % 3, A = c[f]!, B = c[(f + 1) % 3]!, C = c[(f + 2) % 3]!, M = m[f]!; if (n === 1) put(A, M, C, M, B, C); else { const N = m[(f + 1) % 3]!; put(M, B, N, A, M, N, A, N, C) } }
  }
  const made: Shape = { p, uv }; smoothOnes.set(S, made); smoothOnes.set(made, made); return made
}
/** Glass with a light behind it gets paper that starts at its middle: the shader makes it brightest there and darker towards the rim. Gives back the paper and how far it is to the rim. */
const glows = new WeakMap<Shape, [Shape, number]>()
function glow(S: Shape): [Shape, number] { const was = glows.get(S); if (was) return was; let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const q of S.p) { a = Math.min(a, q[0]); b = Math.max(b, q[0]); c = Math.min(c, q[1]); d = Math.max(d, q[1]) } const x = (a + b) / 2, y = c + (d - c) * 0.42, r = Math.max(0.05, Math.min(b - a, (d - c) * 1.25) / 2), out: [Shape, number] = [{ p: S.p, uv: S.p.map((q): V2 => [q[0] - x, y - q[1]]) }, r]; glows.set(S, out); return out }
const HEWN = new Set<How['paint']>(['plank', 'post', 'board', 'planks', 'boards', 'stone', 'blocks', 'brick', 'plain'])
const WEIGHT = [0, 0.5, 0.72, 0.86, 1, 1.25, 1.6, 2.1]
const laid = new WeakMap<Shape, Partial<Record<string, Shape>>>()
/** the same shape on new paper, seen from the front, from the side or from above */
function lay(S: Shape, from: 'front' | 'side' | 'above'): Shape { const m = laid.get(S) ?? {}; laid.set(S, m); return (m[from] ??= { p: S.p, uv: S.p.map((q): V2 => (from === 'front' ? [q[0], q[1]] : from === 'side' ? [q[2], q[1]] : [q[0], q[2]])) }) }
/** Writes one piece with the pen, wherever the pen stands right now. */
export function writePiece(p: Pen, P: Piece, h: How, seed: number): void {
  if (h.zone !== undefined) { const { zone, ...rest } = h, was = p.zone; p.zone = zone; writePiece(p, P, rest, seed); p.zone = was; return }
  const shining = shines(h.mat) && h.paint === 'skin', base = rounded(P.S, P.crease, HEWN.has(h.paint)), glowing = shining ? glow(base) : undefined, S = glowing ? glowing[0] : h.lay ? lay(base, h.lay) : base, Q = study(S, P.crease), name = h.paint === 'plain' ? undefined : h.paint, def = name ? defOf(name) : undefined, row = def?.kind === 'strip' ? TALL / def.rows : 0
  const ink = h.ink ?? (P.ink === undefined ? 1 : P.ink / 0.055), weight = WEIGHT.reduce((b, w, i) => (Math.abs(w - ink) < Math.abs(WEIGHT[b]! - ink) ? i : b), 0), both = p.both, bare = h.paint === 'plank' || h.paint === 'post' || h.paint === 'planks'
  p.ink(h.mat, name ? PAINT[name] : 63); const id = p.id, torn = def?.ends === 'endPaint' && (h.wear ?? 1) >= 0.4, sawn = h.end ?? (bare || torn ? 'cut' : h.mat), body = p.mat, pat = p.pat; // under old paint the cut is bare wood
  let endMat = body; if (Q.ends && sawn !== h.mat) { p.ink(sawn, pat); endMat = p.mat }
  // across the grain every side takes a slice of a row as wide as itself, somewhere in the row; a side wider than a row goes on with the next row (wood) or turns round at its border and goes back (the shader does both), so paint is never stretched
  const slice = Q.sides.map((s, i) => { const k = row ? s.high / row : 1, f = Math.sin(seed * 12.9 + i * 78.2) * 143.7; return { k: row ? 1 / row : 1, y: row ? Math.max(0, 1 - k) * (f - Math.floor(f)) : 0 } })
  const put: number[] = [], { row: key } = CORNERS.clear(), holds = h.holds === true ? 1 : h.holds === 'lit' ? 2 : 0, edge = holds ? rim(S) : undefined, turn = name === 'metal' ? turns(S, Q) : undefined, way = turn ? ways(S, Q) : undefined; let near: number | undefined; p.both = !!P.twoSided
  const girth = name === 'rope' ? TALL / Math.max(1e-3, Q.v1 - Q.v0) : 1 // the paper of a rope goes round it exactly once, so its strands are as fat as the rope
  const turned = def?.ends === 'endPaint' && Q.ends && S.p.reduce((a, q, i) => a + q[1] * Math.sign(S.uv[i]![0] - (Q.u0 + Q.u1) / 2), 0) < -0.1 * S.p.length // the paper of a painted board begins at its lower end: that one is worn most
  const crown = name === 'stone' ? Math.max(...S.p.map(q => q[1])) : 0 // the end of a hewn stone has a worn upper edge too
  const own = Math.abs(Math.sin(seed * 78.2 + 1.7) * 143.7) % 1, busy = bare ? 0.55 + 0.55 * own : 1 // no two boards are equally busy: some have hardly a line
  for (let t = 0; t < Q.end.length; t++) {
    const e = Q.end[t]!, folded = def?.kind === 'strip' && def.ends ? Q.rim[t * 3] : undefined, w = folded?.side ?? Q.of[t]!, side = Q.sides[w]!, sl = slice[w]!, corner: number[] = []
    p.id = id; p.mat = p.mat2 = e && !(folded && def?.ends === 'endPaint') ? endMat : body; p.pat = e && (name === 'planks' || (torn && !folded)) ? PAINT.plank : e && name === 'boards' ? PAINT.board : pat; p.wear = h.wear ?? 1; p.lines = (h.lines ?? 1) * busy; p.weight = weight; p.holds = holds; p.seed = e && !folded && def?.kind !== 'field' ? ((seed + 171) % 254) - 127 : seed; p.long = glowing ? glowing[1] * (h.far ?? 1) : Q.ends && (!e || folded) && def?.ends ? Q.u1 - Q.u0 : 0
    for (let k = 0; k < 3; k++) {
      const i = t * 3 + k, q = S.p[i]!, n = way?.[i]!.n ?? Q.n[i]!, r = folded && Q.rim[i], uv: V2 = r ? [r.u + Q.u0, r.v] : S.uv[i]!; let u = (turned ? Q.u1 - uv[0] : uv[0] - (glowing ? 0 : Q.u0)) * girth, v = (uv[1] - (glowing ? 0 : row ? side.v0 : Q.v0)) * girth; if (row) { if (side.cut && uv[1] > side.cut[0]) v -= side.cut[1]; v = sl.y + v * sl.k } p.top = e && crown ? crown - q[1] : r ? r.top : Q.top[i]!; p.bot = r ? r.bot : Q.bot[i]!; p.hold = edge ? edge[i]! : 99; if (turn && !Number.isNaN(turn[i]!)) { const w = way![i]!, lie = wayOf(norm(p.turned(w.axis)), w.runs, k ? near : undefined); near = lie.angle; p.top = lie.top; p.bot = 50 + turn[i]!; u = w.u; v = lie.v; if (p.long) p.long = w.long }
      for (let d = 0; d < 3; d++) { key[d] = Math.round(q[d]! * 2000); key[3 + d] = Math.round(n[d]! * 40) } key[6] = Math.round(u * 500); key[7] = Math.round(v * 500); key[8] = Math.round(p.top * 200); key[9] = Math.round(p.bot * 200); key[10] = Math.round(p.hold * 200); key[11] = e ? 1 : 0
      const same = CORNERS.find(); corner.push((put[same] ??= p.vert(q[0], q[1], q[2], n[0], n[1], n[2], u, v)))
    }
    p.face(...corner)
  }
  p.both = both; p.long = 0; p.seed = 0; p.holds = 0; p.top = p.bot = p.hold = 99
}
/** Lays a picture from the building's own sheet over a piece. own: true = the piece's paper is already its place on the sheet, in metres. A name = that picture covers the front of the piece from edge to edge, the way the piece's own paper runs, so it hangs crooked when the piece does. */
export function writePicture(p: Pen, P: Piece, h: How, house: string, places: Places): void {
  if (h.zone !== undefined) { const { zone, ...rest } = h, was = p.zone; p.zone = zone; writePicture(p, P, rest, house, places); p.zone = was; return }
  const base = rounded(P.S, P.crease, HEWN.has(h.paint)), S = h.lay ? lay(base, h.lay) : base, Q = study(S, P.crease), box = typeof h.own === 'string' ? places[h.own] : undefined; if (typeof h.own === 'string' && !box) throw new Error(`no picture ${h.own} on the sheet of ${house || 'a building without a sheet (m.own)'}`)
  let tris = Q.of.map((_, t) => t), at = (q: V2): V2 => q
  if (box) {
    const size = (t: number) => len(cross(sub(S.p[t * 3 + 1]!, S.p[t * 3]!), sub(S.p[t * 3 + 2]!, S.p[t * 3]!))), big = Q.sides.map(s => (s.n[2] > 0.5 ? s.tris.reduce((a, t) => a + size(t), 0) : 0)), most = Math.max(...big); if (!most) return; tris = Q.sides.flatMap((s, i) => (big[i]! > most * 0.2 ? s.tris : []))
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9, right = 0, down = 0; for (const t of tris) { for (let k = 0; k < 3; k++) { const q = S.uv[t * 3 + k]!; u0 = Math.min(u0, q[0]); u1 = Math.max(u1, q[0]); v0 = Math.min(v0, q[1]); v1 = Math.max(v1, q[1]) } const g = grain(S, t), n = Q.sides[Q.of[t]!]!.n, a = S.uv[t * 3]!, b = S.uv[t * 3 + 1]!, c = S.uv[t * 3 + 2]!, det = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]), o = cross(n, g); right += g[0] * size(t); down -= o[1] * Math.sign(det) * size(t) }
    at = q => { const a = (q[0] - u0) / (u1 - u0), b = (q[1] - v0) / (v1 - v0); return [box[0] + (0.005 + 0.99 * (right < 0 ? 1 - a : a)) * box[2], box[1] + (0.005 + 0.99 * (down < 0 ? 1 - b : b)) * box[3]] }
  }
  p.ink(shines(h.mat) ? h.mat : 'cloth', PAINT.own); p.hold = ownNumber(house) / 1000; const edge = h.holds ? rim(S) : undefined; if (shines(h.mat)) p.long = glow(P.S)[1] * 1.15; p.holds = h.holds === true ? 1 : h.holds === 'lit' ? 2 : 0 // the edge that carries you lies in `bot` here
  for (const t of tris) p.face(...[0, 1, 2].map(k => { const i = t * 3 + k, q = S.p[i]!, n = Q.n[i]!, [u, v] = at(S.uv[i]!); p.bot = edge ? edge[i]! : 99; return p.vert(q[0], q[1], q[2], n[0], n[1], n[2], u / OWN_LONG, v / OWN_TALL) })); p.hold = p.bot = 99; p.holds = 0; p.long = 0
}
export { FIRST, STRIPS }
