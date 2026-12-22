/**
 * What people wear. Every piece is cut to the body that is already there, so the same apron
 * fits a bean and a barrel, and it is held by the bones under it, so it moves with the body.
 */
import { along, armFrame, armHold, button, cols, cuff, drawn, FP, hand, leg, patch, shoe, side, sleeve, trunk, type Making } from './parts'
import { B } from './rig'
import { add, clamp, frame, hoops, lerp, mul, place, smooth, strand, sub, unit, UP, type Bead, type Frame, type Grid, type Hold, type Hoop, type V3 } from './skin'

/** The two arms, each in turn. */
export const both = [0, 1] as const
/** A round lump: a bun, a paw, a pompom. */
export function lump(m: Making, f: Frame, r: V3, hold: Hold | ((p: V3) => Hold), o: { cols?: number; uv?: [number, number, number, number]; fine?: number } = {}): Grid {
  return m.s.sweep(hoops(f, [-90, -58, -20, 20, 58, 90].map(d => { const a = (d * Math.PI) / 180, c = Math.max(0.0005, Math.cos(a)); return { y: r[1] * Math.sin(a), a: r[0] * c, f: r[2] * c } }), o.fine ?? (m.fine > 1 ? 2 : 1)), { cols: cols(m, o.cols ?? 8), hold, uv: o.uv })
}
/** A box with soft corners. */
export function block(m: Making, f: Frame, r: V3, hold: Hold, n = 5): Grid {
  return m.s.sweep(hoops(f, [{ y: -r[1], a: 0.001, f: 0.001 }, { y: -r[1], a: r[0] * 0.94, f: r[2] * 0.94, n, sharp: true }, { y: -r[1] * 0.9, a: r[0], f: r[2], n }, { y: r[1] * 0.9, a: r[0], f: r[2], n }, { y: r[1], a: r[0] * 0.94, f: r[2] * 0.94, n, sharp: true }, { y: r[1], a: 0.001, f: 0.001 }], 1), { cols: cols(m, 8), hold })
}

// ---------------------------------------------------------------- body and legs
export interface Cloth { mat: string; pat?: number; mat2?: string; size?: [number, number]; sheet?: [string, number, number, (p: import('./sheet').Paper) => void] }
export function dye(m: Making, c: Cloth): void { m.s.ink(c.mat, c.pat ?? 0, c.mat2 ?? c.mat); if (c.sheet) drawn(m, ...c.sheet); else m.s.size = c.size ?? [1, 1] }

/** A coat, a dress, a jacket: one big shape with a band round its hem and darkness underneath. */
export function coat(m: Making, list: Hoop[], cloth: Cloth, o: { hem?: string; band?: number; cols?: number; swing?: boolean } = {}): Grid {
  const { s, d, fine } = m, hold = trunk(d, { swing: o.swing ?? true }), round = { cols: cols(m, o.cols ?? 16), hold, uv: [0.5, 1.5, 0, 1] as [number, number, number, number] }
  dye(m, cloth); s.as(1, 0); const g = s.sweep(hoops(UP, list, fine), round), A = list[0]!, C = list[1]!, b = o.band ?? 0.055, at = (y: number, grow: number): Hoop => { const t = (y - A.y) / (C.y - A.y), q = (k: 'a' | 'f' | 'z' | 't', z = 0): number => lerp((A[k] as number | undefined) ?? z, (C[k] as number | undefined) ?? z, t); return { y, a: q('a') + grow, f: q('f') + grow, b: lerp(A.b ?? A.f, C.b ?? C.f, t) + grow, z: q('z'), t: q('t') } }
  if (o.hem) { s.ink(o.hem); s.as(2, 0); s.sweep(hoops(UP, [{ ...at(A.y + b, 0.004), sharp: true }, at(A.y + b - 0.003, 0.014), at(A.y + b * 0.25, 0.013), at(A.y - 0.012, -0.012)], fine > 1 ? 2 : 1), round) }
  s.ink('shade'); s.as(5, 0); s.sweep(hoops(UP, [at(A.y + (o.hem ? -0.010 : 0.002), -0.006), { ...at(A.y + 0.11, 0), a: A.a * 0.35, f: A.f * 0.35, b: (A.b ?? A.f) * 0.35 }]), { cols: cols(m, 12), hold, dim: () => 0 })
  return g
}
/** Two legs in trousers or stockings, and whatever they stand in. */
export function legs(m: Making, list: [number, number][], cloth: Cloth, feet: Parameters<typeof shoe>[2], o: { cols?: number; turn?: [number, string] } = {}): Grid[] {
  return both.map(i => {
    dye(m, cloth); m.s.as(6 + i, 0); const g = leg(m, i, list, { cols: o.cols ?? 7, uv: [0.5, 1.5, 0, 1] })
    if (o.turn) { // turned-up trouser ends
      const [r, mat] = o.turn, y = list[list.length - 1]![0], K = (p: V3): Hold => { const t = smooth(m.d.leg.knee - 0.05, m.d.leg.knee + 0.05, p[1]); return [B.shin + i, 1 - t, B.knee + i, t] }, f = frame([side(i) * m.d.leg.x, 0, m.d.leg.z], [0, 1, 0], [0, 0, 1])
      m.s.ink(mat); m.s.as(6 + i, 1); m.s.sweep(hoops(f, [{ y: y + 0.06, a: r - 0.012, f: r - 0.012, sharp: true }, { y: y + 0.058, a: r, f: r }, { y: y + 0.004, a: r * 0.99, f: r * 0.99 }, { y: y - 0.006, a: r * 0.8, f: r * 0.8 }], 1), { cols: cols(m, 8), hold: K }); m.s.ink('shade'); m.s.as(5, 1); m.s.sweep(hoops(f, [{ y: y - 0.004, a: r * 0.9, f: r * 0.9 }, { y: y + 0.03, a: 0.02, f: 0.02 }]), { cols: 6, hold: K, dim: () => 0 })
    }
    shoe(m, i, feet); return g
  })
}

// ---------------------------------------------------------------- arms
export interface Arms { cloth: Cloth; list: [number, number, number?][]; cuff?: { y0: number; y1: number; r0: number; r1: number; mat: string; thick?: number }; bare?: [number, number][]; hand?: Parameters<typeof hand>[2]; cols?: number; gloves?: string }
/** Both sleeves, sewn into what is worn, their cuffs, the bare arm below if they're rolled up, and the hands. */
export function arms(m: Making, on: Grid[], o: Arms): Grid[] {
  const { s, d } = m
  return both.map(i => {
    if (o.bare) { // the forearm itself, down to the wrist
      const f = armFrame(d, i), h = armHold(d, i); s.ink(m.skin); s.as(20 + i, 0); s.size = [1, 1]
      s.sweep(hoops(f, o.bare.map(([y, r]) => ({ y, a: r * 0.96, f: r })), m.fine > 1 ? 2 : 1), { cols: cols(m, 8), hold: p => h((p[0] - f.o[0]) * f.y[0] + (p[1] - f.o[1]) * f.y[1] + (p[2] - f.o[2]) * f.y[2]) })
    }
    dye(m, o.cloth); s.as(1, 1 + i); const g = sleeve(m, i, on, o.list, { cols: o.cols ?? 9, uv: [0.5, 1.5, 0, 1] })
    if (o.cuff) { const c = o.cuff; s.ink(c.mat); s.as(8 + i, 0); cuff(m, i, c.y0, c.y1, c.r0, c.r1, 'shade', { cols: o.cols ?? 9, thick: c.thick }) }
    const was = m.skin; if (o.gloves) m.skin = o.gloves; hand(m, i, o.hand); m.skin = was
    return g
  })
}

// ---------------------------------------------------------------- round the neck
/** A collar that stands up or lies down, open in front by `gap`. */
export function collar(m: Making, y0: number, y1: number, r0: [number, number, number], r1: [number, number, number], mat: string, o: { gap?: number; z?: [number, number]; tilt?: number; thick?: number; pat?: number } = {}): Grid {
  const { s, d } = m, gap = o.gap ?? 0.35, t = o.thick ?? 0.012, z = o.z ?? [d.neck[2], d.neck[2]], C = cols(m, 14), k = o.tilt ?? 0, hold = trunk(d, { swing: false })
  const ring = (y: number, r: [number, number, number], zz: number, grow: number) => (c: number): V3 => { const th = gap + ((Math.PI * 2 - gap * 2) * c) / C, q = Math.sin(th), w = Math.cos(th), b = w > 0 ? r[1] : r[2]; return [q * (r[0] + grow), y + k * w * 0.1 * (y - y0) / Math.max(0.001, Math.abs(y1 - y0)), zz + w * (b + grow)] }
  const lines = [ring(y0, r0, z[0], 0), ring((y0 + y1) / 2, [0, 1, 2].map(i => (r0[i]! + r1[i]!) / 2 + 0.004) as V3, (z[0] + z[1]) / 2, 0), ring(y1, r1, z[1], 0), ring(y1 + Math.sign(y1 - y0) * t * 0.4, r1, z[1], -t * 0.6), ring(y1, r1, z[1], -t * 1.4), ring(y0, r0, z[0], -t * 1.2)]
  s.ink(mat, o.pat ?? 0); return s.net(lines.length - 1, C, (r, c) => lines[r]!(c), (p, r) => { const n: V3 = [p[0], 0, p[2] - z[0]]; return r < 3 ? n : r === 3 ? [0, Math.sign(y1 - y0), 0] : mul(n, -1) }, p => hold([p[0] * 0.3, Math.min(p[1], d.neck[1] - 0.03), p[2]]))
}
/** A thick scarf wound round once or twice, with two loose ends in front. */
export function muffler(m: Making, c: V3, r: [number, number], thick: number, cloth: Cloth, o: { ends?: [number, number]; turns?: number; wide?: number; fringe?: boolean; from?: number } = {}): void {
  const { s, d, at, fine } = m, hold: Hold = [B.chest, 0.35, B.neck, 0.65], T = o.turns ?? 1.0, n = Math.round(8 * T), from = o.from ?? 0.35
  dye(m, cloth); s.as(10, 0); s.size = [0.5, 2]
  s.sweep(strand(Array.from({ length: n + 1 }, (_, i): Bead => { const a = from + (i / n) * Math.PI * 2 * T; return { p: [c[0] + Math.sin(a) * r[0], c[1] + 0.012 * Math.sin(a * 2 + 1) + (i / n) * (T > 1.2 ? thick * 0.9 : 0.01), c[2] + Math.cos(a) * r[1]], a: thick * (0.80 + 0.06 * Math.sin(i * 2.1)), f: thick * (i === 0 || i === n ? 0.75 : 1.0) } }), [0, 1, 0], fine > 1 ? 2 : 1), { cols: cols(m, 7), hold })
  if (o.ends) for (const [q, b0, l] of [[1, B.tailA, o.ends[0]], [-1, B.tailB, o.ends[1]]] as const) {
    if (l <= 0) continue
    const A: V3 = [c[0] + (0.35 + 0.16 * q) * r[0] * 0.8, c[1] - thick * 0.35, c[2] + r[1] + thick * 0.45], L = [0, 1, 2, 3].map(k => { const y = A[1] - (l * k) / 3; return [A[0] + q * 0.010 * k, y, Math.max(A[2], front(m, A[0], y) + 0.022)] as V3 }), w = o.wide ?? thick * 1.05
    tail(m, L, b0, [w * 0.7, w * 0.95, w, w * 1.04], 0.013, q > 0 ? 1 : 2); if (o.fringe !== false && fine > 1) { const e = L[3]!; for (let k = -1; k <= 1; k++) { s.as(15, 3 + k); s.sweep(strand([{ p: add(e, [k * w * 0.62, 0.006, 0]), a: w * 0.20, f: 0.010 }, { p: add(e, [k * w * 0.66, -0.030, 0.002]), a: w * 0.24, f: 0.011 }, { p: add(e, [k * w * 0.68, -0.048, 0.002]), a: 0.002, f: 0.002 }], [0, 0, 1]), { cols: cols(m, 4), hold: [b0 + 2, 1] }) } }
  }
  void d; void at
}
/** How far to the front the body reaches at a place. */
export function front(m: Making, x: number, y: number): number {
  let best = -1; const R = m.d.shape
  for (let i = 0; i < R.length - 1; i++) { const a = R[i]!, b = R[i + 1]!; if ((a.c[1] - y) * (b.c[1] - y) > 0) continue; const t = (y - a.c[1]) / ((b.c[1] - a.c[1]) || 1), A = lerp(a.a, b.a, t), F = lerp(a.f, b.f, t), z = lerp(a.c[2], b.c[2], t); best = Math.max(best, z + F * Math.sqrt(Math.max(0, 1 - (x / A) ** 2))) }
  return best
}
/** Something flat that hangs on three bones: scarf ends, ribbons, ties. */
export function tail(m: Making, L: V3[], b0: number, w: number[], thick: number, part: number, group = 15): void {
  const { s, at, fine } = m; for (let k = 0; k < 3; k++) at[b0 + k] = L[k]!
  const l = L[0]![1] - L[3]![1], hold = (p: V3): Hold => { const t = clamp((L[0]![1] - p[1]) / l) * 3 - 0.5; return t <= 0 ? [b0, 1] : t >= 2 ? [b0 + 2, 1] : [b0 + Math.floor(t), 1 - (t % 1), b0 + Math.floor(t) + 1, t % 1] }
  s.as(group, part); s.sweep(strand([{ p: L[0]!, a: w[0]!, f: thick }, { p: L[1]!, a: w[1]!, f: thick }, { p: L[2]!, a: w[2]!, f: thick }, { p: L[3]!, a: w[3]!, f: thick, sharp: true }, { p: add(L[3]!, [0, -0.005, 0]), a: 0.002, f: 0.002 }], [0, 0, 1], fine), { cols: cols(m, 6), hold })
}

/** A brim or a peak: from a ring outwards, thin, bending down or up where you tell it to. */
export function brim(m: Making, f: Frame, r: (th: number) => [number, number], o: { from?: number; to?: number; droop?: (th: number) => number; thick?: number; hold?: Hold; cols?: number; depth?: number } = {}): Grid {
  const full = o.from === undefined, a0 = o.from ?? 0, a1 = o.to ?? Math.PI * 2, C = cols(m, o.cols ?? 16), t = (o.thick ?? 0.014) / 2, dr = o.droop ?? (() => 0), k = o.depth ?? 1
  const pts: [number, number][] = m.fine > 1 ? [[0, 1], [0.55, 1], [0.94, 1], [1, 0], [0.94, -1], [0.55, -1], [0, -1]] : [[0, 1], [0.6, 1], [1, 0], [0.6, -1], [0, -1]]
  return m.s.net(pts.length - 1, C, (q, c) => { const th = a0 + ((a1 - a0) * c) / C, [r0, r1] = r(th), [u, w] = pts[q]!, R = lerp(r0, r1, u); return place(f, [Math.sin(th) * R, w * t - dr(th) * u * u, Math.cos(th) * R * k]) }, (p, q) => (pts[q]![1] === 0 ? sub(p, f.o) : mul(f.y, pts[q]![1])), o.hold ?? [B.head, 1], { closed: full })
}

// ---------------------------------------------------------------- over the top
/** An apron: a bib, a skirt that goes most of the way round, a band, a bow behind. */
export function apron(m: Making, g: Grid, y0: number, waist: number, top: number, mat: string, o: { wide?: number; bib?: number; pocket?: string; trim?: string } = {}): void {
  const { s } = m, w = o.wide ?? 0.20, b = o.bib ?? 0.085
  s.ink(mat); s.as(12, 0); s.size = [1, 1]; patch(m, g, -w, w, y0, waist + 0.02, { cols: 6, rows: 4, off: 0.014, round: 0.22 })
  s.as(12, 1); patch(m, g, -b, b, waist - 0.01, top, { cols: 3, rows: 3, off: 0.017 })
  if (o.trim) { s.ink(o.trim); s.as(12, 2); patch(m, g, -b * 1.02, b * 1.02, top - 0.03, top + 0.006, { cols: 3, rows: 1, off: 0.023 }) }
  s.ink(o.trim ?? mat); s.as(13, 0); band(m, g, waist, 0.020, 0.024)
  for (const q of [1, -1]) { s.as(13, 1); strap(m, g, [[q * b * 0.82, top - 0.01], [q * b * 1.35, top + (m.d.shoulder[1] - top) * 0.75 + 0.05]], 0.016, 0.018) }
  if (o.pocket) { s.ink(o.pocket); s.as(13, 2); patch(m, g, -b * 0.95, b * 0.95, lerp(y0, waist, 0.36), lerp(y0, waist, 0.74), { cols: 4, rows: 3, off: 0.024, round: 0.35 }) }
}
/** A belt or a sash round what is worn, at a height. */
export function band(m: Making, g: Grid, y: number, half: number, off: number, o: { slope?: (u: number) => number } = {}): Grid {
  const C = cols(m, 14), s = m.s, sl = o.slope ?? (() => 0), lines: [number, number][] = [[-half, -0.004], [-half, off], [0, off + 0.004], [half, off], [half, -0.004]], sp = lines.map(([dy, lift]) => Array.from({ length: C }, (_, c) => { const u = c / C; return s.on(g, u, along(m, g, u, y + dy + sl(u)), lift) }))
  let k = 0; const holds = sp.flatMap(r => [...r, r[0]!]).map(q => q.hold)
  return s.net(lines.length - 1, C, (r, c) => sp[r]![c]!.p, (_, r, c) => (r === 0 ? [0, -1, 0] : r === 4 ? [0, 1, 0] : sp[r]![c % C]!.n), () => holds[k++]!, { closed: true })
}
/** A strap that runs over what is worn, through places given as (round, height). */
export function strap(m: Making, g: Grid, at: [number, number][], half: number, off: number): void {
  const s = m.s, n = m.fine > 1 ? 10 : 5, pts = Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * (at.length - 1), k = Math.min(at.length - 2, Math.floor(t)), q = t - k; const u = lerp(at[k]![0], at[k + 1]![0], q), y = lerp(at[k]![1], at[k + 1]![1], q); return s.on(g, u, along(m, g, u, y), off * 0.5) })
  s.sweep(strand(pts.map(q => ({ p: q.p, a: half, f: off * 0.6 })), pts[0]!.n, 1), { cols: cols(m, 4), hold: p => { let b = pts[0]!, d = 9; for (const q of pts) { const e = Math.hypot(q.p[0] - p[0], q.p[1] - p[1], q.p[2] - p[2]); if (e < d) { d = e; b = q } } return b.hold } })
}
/** A shawl or a cape over both shoulders. The arms lift it, so nothing ever cuts through it. */
export function cape(m: Making, list: Hoop[], cloth: Cloth, o: { gap?: number; lift?: number; edge?: string } = {}): Grid {
  const { s, d, fine } = m, body = trunk(d, { swing: false }), gap = o.gap ?? 0, L = o.lift ?? 0.85
  const hold = (p: V3): Hold => {
    const i = p[0] > 0 ? 0 : 1, f = armFrame(d, i), D = sub(p, f.o), y = D[0] * f.y[0] + D[1] * f.y[1] + D[2] * f.y[2], w = smooth(d.shoulder[0] * 0.55, d.shoulder[0] * 1.15, Math.abs(p[0])) * smooth(-0.02, 0.12, y) * L, b = body([p[0] * 0.6, p[1], p[2]])
    if (w < 0.01) return b
    return [...b.slice(0, 4).map((v, k) => (k % 2 ? v * (1 - w) : v)), B.shoulder + i, w * 0.35, B.arm + i, w * 0.65]
  }
  dye(m, cloth); s.as(11, 0)
  const open = gap > 0 ? { from: gap, to: Math.PI * 2 - gap } : {}, g = s.sweep(hoops(UP, list, fine), { cols: cols(m, 14), hold, uv: [0.5, 1.5, 0, 1], ...open }), E = list[0]!
  if (o.edge) { s.ink(o.edge); s.as(11, 1) }
  const w = (h: Hoop, k: number): Hoop => ({ ...h, a: h.a + k, f: h.f + k, b: (h.b ?? h.f) + k })
  s.sweep(hoops(UP, [w({ ...E, y: E.y + 0.03 }, -0.004), w({ ...E, y: E.y + 0.026 }, 0.009), w({ ...E, y: E.y - 0.004 }, 0.008), w({ ...E, y: E.y + 0.006 }, -0.018), w({ ...E, y: E.y + 0.05 }, -0.03)], 1), { cols: cols(m, 14), hold, ...open })
  return g
}

/** Buttons down the front, one row or two. */
export function buttons(m: Making, g: Grid, ys: number[], r: number, mat: string, u = 0): void { ys.forEach((y, k) => { for (const q of u ? [1, -1] : [1]) button(m, g, q * u, y, r, mat, { part: k % 8 }) }) }
export { FP, unit, clamp }
