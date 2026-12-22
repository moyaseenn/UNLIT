/**
 * What people hold, carry and keep beside them. Hands are always busy with a real thing. A thing in a
 * hand has a bone of its own that rides on the hand, so fingers close round it wherever the arm goes.
 */
import { Quaternion, Vector3 } from 'three'
import type { Pen, V3 } from '../pen'
import { blend, Cage, HARD, type Look, type P3, type Wt } from './cage'
import type { ChainSpec } from './hang'
import type { Maker, Torso } from './parts'
import { arm, CHEST, HAND, HIPS, type Rig, type Side } from './rig'
import { lerp, Sheet, SHRINK, stroke } from './sheet'
import { band, dip } from './wear'

const TAU = Math.PI * 2
export type Carry = (r: Rig, dt: number, T: number) => void

/** The space of a closed hand: x towards the thumb, y along the fingers, z out of the palm, in hand lengths. */
export class Grip {
  readonly bone: number; readonly o: Vector3; readonly L: number
  private x: Vector3; private y: Vector3; private z: Vector3
  constructor(readonly m: Maker, readonly s: Side) { this.bone = m.free(); this.L = m.j.hand; this.y = m.rig.fingerDir(s); this.z = m.rig.palmDir(s); this.x = m.rig.thumbSide(s); this.o = m.rig.rest[arm(s, HAND)]!.clone().addScaledVector(this.y, 0.44 * this.L).addScaledVector(this.z, 0.20 * this.L); m.rig.rest[this.bone]!.copy(this.o) }
  v(x: number, y = 0, z = 0): Vector3 { return this.o.clone().addScaledVector(this.x, x * this.L).addScaledVector(this.y, y * this.L).addScaledVector(this.z, z * this.L) }
  p(x: number, y = 0, z = 0): V3 { const q = this.v(x, y, z); return [q.x, q.y, q.z] }
  draw(f: (p: Pen, g: Grip) => void): void { this.m.skin.on(this.bone, p => f(p, this)) }
  /** a box with soft edges between two corners */
  block(a: P3, b: P3, look: Look, round = 0): void { solid(this.m, [this.bone, 1], q => { const v = this.v(lerp(a[0], b[0], q[0]), lerp(a[1], b[1], q[1]), lerp(a[2], b[2], q[2])); return [v.x, v.y, v.z] }, look, round) }
  ride: Carry = r => r.hangOn(this.bone, arm(this.s, HAND))
}
/** A six-sided thing from a map of the unit cube: books, boxes, plates. */
export function solid(m: Maker, w: Wt | ((p: P3) => Wt), at: (p: P3) => P3, look: Look, round = 0, level?: number): Cage {
  const c = new Cage(), W = typeof w === 'function' ? w : (): Wt => w, v = (x: number, y: number, z: number): number => { const p = at([x, y, z]); return c.v(p[0], p[1], p[2], W([x, y, z])) }
  const A = [v(0, 0, 0), v(1, 0, 0), v(1, 0, 1), v(0, 0, 1)], B = [v(0, 1, 0), v(1, 1, 0), v(1, 1, 1), v(0, 1, 1)]
  // which way round the corners run depends on the map, so ask it
  const P = (i: number): Vector3 => new Vector3(...c.at(i)), out = P(A[1]!).sub(P(A[0]!)).cross(P(A[3]!).sub(P(A[0]!))).dot(P(B[0]!).sub(P(A[0]!))) > 0
  const F = (a: number, b: number, d: number, e: number): void => { if (out) c.face(e, d, b, a, look); else c.face(a, b, d, e, look) }
  F(A[0]!, A[1]!, A[2]!, A[3]!); F(B[3]!, B[2]!, B[1]!, B[0]!); for (let k = 0; k < 4; k++) { const e = (k + 1) % 4; F(A[e]!, A[k]!, B[k]!, B[e]!) }
  const k = round ? 2 : HARD; c.crease(A, k); c.crease(B, k); for (let i = 0; i < 4; i++) c.crease([A[i]!, B[i]!], k, true)
  c.into(m.skin, level ?? (round ? m.fine.limb : 0)); return c
}

/** An open book lying on the hand: two covers, two soft heaps of pages, a few lines of writing. */
export function openBook(m: Maker, s: Side, cover: Look, page: Look, size = 1.25): Grip {
  const g = new Grip(m, s), k = size, up = (x: number): number => 0.10 * k * Math.abs(x) ** 1.3 - 0.13 * k * Math.sin(Math.min(1, Math.abs(x) / 0.72) * Math.PI) * 0.4
  const place = (x: number, y: number, h: number): P3 => { const v = g.v(x * k * 0.95, y * k * 0.62 + 0.05, 0.14 + up(x) * 0.9 + h); return [v.x, v.y, v.z] }
  const slab = (h0: number, h1: number, wide: number, deep: number, look: Look): Sheet => {
    const c = new Cage(), n = 7, sh = new Sheet(4, n, false, (r, q) => { const u = (q / (n - 1)) * 2 - 1, y = [-1, -1, 1, 1][r]! * deep, h = r === 0 || r === 3 ? h0 : h1; return { p: place(u * wide, y, h), w: [g.bone, 1] } })
    const flip = s === 0, at = sh.into(c, { look, flip }); c.crease(at[1]!, HARD, true); c.crease(at[2]!, HARD, true); c.crease(at.map(r => r[3]!), 2, true)
    c.face(...(flip ? [at[0]![0]!, at[1]![0]!, at[2]![0]!, at[3]![0]!] as const : [at[3]![0]!, at[2]![0]!, at[1]![0]!, at[0]![0]!] as const), look); c.face(...(flip ? [at[3]![n - 1]!, at[2]![n - 1]!, at[1]![n - 1]!, at[0]![n - 1]!] as const : [at[0]![n - 1]!, at[1]![n - 1]!, at[2]![n - 1]!, at[3]![n - 1]!] as const), look)
    for (let q = 0; q < n - 1; q++) { const a = [at[0]![q]!, at[3]![q]!, at[3]![q + 1]!, at[0]![q + 1]!] as const; if (flip) c.face(a[3], a[2], a[1], a[0], look); else c.face(...a, look) }
    c.into(m.skin, 0); return sh
  }
  slab(-0.05, 0.0, 1.06, 1.07, cover); const top = slab(0.0, 0.10, 0.98, 0.96, page)
  for (const u of [1.1, 4.0]) for (let i = 0; i < 3; i++) stroke(m.skin, top, [[1.22 + i * 0.17, u], [1.22 + i * 0.17, u + 0.8 - 0.25 * (i % 2)]], 0.006, m.line(page), { off: 0.003, blunt: true })
  return g
}
/** A rubber stamp with a turned handle. */
export function stamp(m: Maker, s: Side, wood: Look, brass: Look, pad: Look): Grip {
  const g = new Grip(m, s), n = m.fine.seg
  g.draw(p => {
    dip(p, wood); p.tube([g.p(0.95), g.p(0.82), g.p(0.62), g.p(0.45), g.p(0.0), g.p(-0.36), g.p(-0.44)], t => [0.06, 0.17, 0.17, 0.095, 0.085, 0.10, 0.17][Math.round(t * 6)]! * g.L, n)
    dip(p, brass); p.tube([g.p(-0.44), g.p(-0.54)], 0.22 * g.L, n)
  })
  g.block([-0.54, -0.42, -0.28], [-0.78, 0.42, 0.28], wood, 1); g.block([-0.78, -0.38, -0.25], [-0.85, 0.38, 0.25], pad)
  return g
}

/** A spanner as long as an arm: a flat bar, a jaw at one end, a ring at the other. */
export function spanner(m: Maker, s: Side, steel: Look): Grip {
  const g = new Grip(m, s)
  g.draw(p => { dip(p, steel); p.tube([g.p(-0.80), g.p(-0.5), g.p(0.9), g.p(1.62)], t => [0.095, 0.075, 0.080, 0.110][Math.round(t * 3)]! * g.L, 6) })
  const c = new Cage(), ring = (r0: number, r1: number, cx: number, a0: number, a1: number, k: number): void => { // a flat curved bar
    const q = Array.from({ length: k }, (_, i) => { const a = lerp(a0, a1, i / (k - 1)), C = Math.cos(a), S = Math.sin(a), fat = r1 * (1 + 0.10 * Math.sin((i / (k - 1)) * Math.PI)); return [[r0, -0.055], [fat, -0.055], [fat, 0.055], [r0, 0.055]].map(([r, y]) => { const v = g.v(cx + C * r!, y!, S * r!); return c.v(v.x, v.y, v.z, [g.bone, 1]) }) })
    c.loft(q, { look: steel, flip: s === 0 }); if (a1 - a0 < TAU - 0.01) { const e = q[k - 1]!, b = q[0]!; if (s === 0) { c.face(e[3]!, e[2]!, e[1]!, e[0]!, steel); c.face(b[0]!, b[1]!, b[2]!, b[3]!, steel) } else { c.face(e[0]!, e[1]!, e[2]!, e[3]!, steel); c.face(b[3]!, b[2]!, b[1]!, b[0]!, steel) } }
    for (const j of [0, 1, 2, 3]) c.crease(q.map(r => r[j]!), 2, true)
  }
  ring(0.15, 0.36, 1.92, 0.55, TAU - 0.55, 9); ring(0.08, 0.21, -0.93, 0, TAU, 9)
  c.into(m.skin, m.fine.limb); return g
}
/** A jar of sweets held against the side. */
export function sweetJar(m: Maker, s: Side, T: Torso, size = 1): Carry {
  const q = T.sheet.at(T.hole - 1.0, s ? 1.75 : 10.25, 0.080 * size), b = m.free(), c = q.p, k = 0.078 * size, h = 0.205 * size, n = m.fine.seg, sg = s ? 1 : -1; m.rig.rest[b]!.copy(c)
  const glass = m.thing('ice'), at = (y: number, x = 0, z = 0): V3 => [c.x + x, c.y + (y - 0.5) * h, c.z + z]
  m.skin.on(b, p => {
    dip(p, glass); p.tube([at(0), at(0.05), at(0.45), at(0.80), at(0.90), at(0.94)], t => [0.86, 1, 1.03, 0.98, 0.74, 0.72][Math.round(t * 5)]! * k, n + 2)
    dip(p, m.thing('mustard')); p.tube([at(0.92), at(0.93), at(1.05), at(1.08)], t => [0.70, 0.84, 0.84, 0.60][Math.round(t * 3)]! * k, n + 2); p.tube([at(1.08), at(1.15), at(1.20)], t => [0.12, 0.24, 0.10][Math.round(t * 2)]! * k, 6)
    const ink = ['coral', 'mustard', 'bloom', 'mint', 'cream', 'coral', 'violet', 'mustard', 'mint', 'bloom', 'cream'] as const
    ink.forEach((i, e) => { const a = -0.3 * sg + (e - 5) * 0.37, y = 0.17 + 0.20 * (e % 3) + 0.03 * Math.sin(e * 5), r = 0.34 * k, x = Math.sin(a) * k * 0.78, z = Math.cos(a) * k * 0.78; dip(p, m.thing(i)); p.tube([at(y - r / h, x, z), at(y - 0.6 * r / h, x, z), at(y, x, z), at(y + 0.6 * r / h, x, z), at(y + r / h, x, z)], t => [0.3, 0.85, 1.05, 0.85, 0.3][Math.round(t * 4)]! * r, 6) })
  })
  m.skin.on(b, p => { dip(p, m.thing('snow')); const a = -0.75, x = Math.sin(a) * k * 1.0, z = Math.cos(a) * k * 1.0; p.tube([at(0.60, x, z), at(0.70, x, z), at(0.84, x * 0.97, z * 0.97)], t => [0.2, 1, 0.3][Math.round(t * 2)]! * 0.007, 4) })
  return r => r.hangOn(b, CHEST)
}
/** One sweet in its paper. */
export function sweet(m: Maker, s: Side, ink: Look, paper: Look): Grip {
  const g = new Grip(m, s), n = m.fine.seg
  const y = 0.16, z = 0.10, r = 0.27
  g.draw(p => { dip(p, ink); p.tube([g.p(-1.15 * r, y, z), g.p(-0.8 * r, y, z), g.p(0, y, z), g.p(0.8 * r, y, z), g.p(1.15 * r, y, z)], t => [0.25, 0.78, 1, 0.78, 0.25][Math.round(t * 4)]! * r * g.L, n); dip(p, paper); for (const d of [-1, 1]) p.tube([g.p(d * 1.05 * r, y, z), g.p(d * 1.5 * r, y, z + 0.03), g.p(d * 2.1 * r, y, z + 0.05)], t => [0.2, 0.5, 0.85][Math.round(t * 2)]! * r * g.L, 6) })
  return g
}

/** A signal on a stick, green on one side and red on the other: the hand that holds it can turn it over. */
export function paddle(m: Maker, s: Side): Grip & { flip: Carry } {
  const g = new Grip(m, s), n = m.fine.seg + 4, L = g.L, disc = m.free(), top = g.v(2.1), side = g.v(0, 0.62, 0.78).sub(g.o).normalize(), flat = side.clone().cross(g.v(1).sub(g.o)).normalize(), R = 0.80 * L
  m.rig.rest[disc]!.copy(top)
  const wood = m.thing('wood'), rim = m.thing('bone'), go = m.thing('jade'), stop = m.thing('coral'), up = g.v(1).sub(g.o).normalize()
  m.skin.on(disc, p => { dip(p, wood); p.tube([g.p(-0.62), g.p(-0.55), g.p(1.2), g.p(1.4)], t => [0.06, 0.085, 0.075, 0.07][Math.round(t * 3)]! * L, 6) })
  const c = new Cage(), at = (a: number, r: number, h: number): number => { const v = top.clone().addScaledVector(side, Math.cos(a) * r).addScaledVector(up, Math.sin(a) * r).addScaledVector(flat, h); return c.v(v.x, v.y, v.z, [disc, 1]) }
  const ring = (r: number, h: number): number[] => Array.from({ length: n }, (_, i) => at((i / n) * TAU, r, h)), T = 0.10 * L
  const a = ring(R * 0.80, T), b = ring(R, T), d = ring(R, -T), e = ring(R * 0.80, -T)
  c.loft([a, b, d, e], { look: rim, flip: true }); c.cap(a, go, { from: 11 }); c.cap(e, stop, { from: 11, flip: true }); for (const q of [a, b, d, e]) c.crease(q)
  c.into(m.skin, 0)
  const turn = new Quaternion(); let now = 0
  return Object.assign(g, { flip: ((r, dt, T) => { const to = T % 6 < 3 ? 0 : Math.PI; now += (to - now) * Math.min(1, dt * 9); g.ride(r, dt, T); r.hangOn(disc, g.bone, turn.setFromAxisAngle(up, now)) }) as Carry })
}
/** A pocket watch, open on the palm: lid, rim, face and two hands that have somewhere to be. */
export function pocketWatch(m: Maker, s: Side): Grip {
  const g = new Grip(m, s), n = m.fine.seg + 2, gold = m.thing('mustard'), face = m.thing('snow'), ink = m.thing('navy'), R = 0.40, y = 0.10, z = 0.12
  const disc = (r: number, h0: number, h1: number, look: Look): void => g.draw(p => { dip(p, look); p.tube([g.p(0, y, z + h0), g.p(0, y, z + h0 + 0.001), g.p(0, y, z + h1), g.p(0, y, z + h1 + 0.001)], t => [0.2, 1, 1, 0.2][Math.round(t * 3)]! * r * g.L, n) })
  disc(R, -0.06, 0.09, gold); disc(R * 0.82, 0.09, 0.115, face)
  g.draw(p => {
    dip(p, ink); p.tube([g.p(0, y, z + 0.135), g.p(R * 0.50, y + R * 0.12, z + 0.135)], 0.030 * g.L, 4); p.tube([g.p(0, y, z + 0.135), g.p(-R * 0.18, y + R * 0.34, z + 0.135)], 0.034 * g.L, 4)
    // the lid leans open on its hinge, the crown sticks out at the side
    const lid = (d: number): V3 => g.p(0, y + R + 0.42 * R - 0.88 * d, z + 0.04 + 0.88 * R + 0.47 * d); dip(p, gold); p.tube([lid(-0.045), lid(-0.044), lid(0.034), lid(0.035)], t => [0.2, 0.94, 0.94, 0.2][Math.round(t * 3)]! * R * g.L, n)
    p.tube([g.p(-R, y, z + 0.02), g.p(-R - 0.10, y, z + 0.02), g.p(-R - 0.17, y, z + 0.02)], t => [0.05, 0.075, 0.03][Math.round(t * 2)]! * g.L, 6)
  })
  return g
}
/** A brass bell with a turned handle, hanging from the fist. */
export function bell(m: Maker, s: Side): Grip {
  const g = new Grip(m, s), n = m.fine.seg + 2
  g.draw(p => {
    dip(p, m.thing('wood')); p.tube([g.p(0.62), g.p(0.54), g.p(0.40), g.p(0.0), g.p(-0.50)], t => [0.05, 0.15, 0.12, 0.085, 0.11][Math.round(t * 4)]! * g.L, m.fine.seg)
    dip(p, m.thing('mustard')); p.tube([g.p(-0.48), g.p(-0.56), g.p(-0.72), g.p(-1.05), g.p(-1.36), g.p(-1.52), g.p(-1.58)], t => [0.10, 0.22, 0.31, 0.37, 0.46, 0.60, 0.58][Math.round(t * 6)]! * g.L, n)
    dip(p, m.thing('navy')); p.tube([g.p(-1.575), g.p(-1.59)], 0.50 * g.L, n); dip(p, m.thing('mustard')); p.tube([g.p(-1.50), g.p(-1.62), g.p(-1.74)], t => [0.05, 0.14, 0.04][Math.round(t * 2)]! * g.L, 6)
  })
  return g
}
/** A cord or a chain between two places, hanging as far as it is long. `span` moves its bones every moment. */
export function cord(m: Maker, from: Vector3, to: Vector3, long: number, thick: number, look: Look, on: number): (r: Rig, a: Vector3, b: Vector3) => void {
  const n = 5, bones = Array.from({ length: n }, () => m.free()), N = m.fine.seg > 8 ? 16 : 8, sag = (a: Vector3, b: Vector3, t: number, out: Vector3): Vector3 => { const slack = Math.sqrt(Math.max(0.0004, long * long - a.distanceToSquared(b))) * 0.5, d = 4 * t * (1 - t); out.lerpVectors(a, b, t); out.y -= slack * d; out.z += 0.12 * slack * d; return out }
  bones.forEach((b, i) => sag(from, to, i / (n - 1), m.rig.rest[b]!))
  band(m, Array.from({ length: N + 1 }, (_, i) => { const t = (i / N) * (n - 1), k = Math.min(n - 2, Math.floor(t)), f = t - k, p = m.rig.rest[bones[k]!]!.clone().lerp(m.rig.rest[bones[k + 1]!]!, f); return { p: [p.x, p.y, p.z] as P3, w: thick, d: thick, wt: [bones[k]!, 1 - f, bones[k + 1]!, f] } }), look, { cols: 4, level: 0 })
  return (r, a, b) => bones.forEach((k, i) => { sag(a, b, i / (n - 1), r.p[k]!); r.q[k]!.copy(r.q[on]!) })
}

/** A cat that sits beside its person and does what cats do: looks elsewhere, and lets its tail think. */
export function cat(m: Maker, x: number, z: number, fur: Look, belly: Look, eye: Look, chains: ChainSpec[]): Carry {
  const b = m.free(), hd = m.free(), t = [m.free(), m.free(), m.free(), m.free()], B: Wt = [b, 1], H: Wt = [hd, 1], sk = m.skin, k = 1.12, V = (a: number, y: number, c: number): V3 => [x + a * k, y * k, z + c * k]
  m.rig.rest[b]!.set(x, 0, z); m.rig.rest[hd]!.set(x, 0.245 * k, z + 0.012 * k)
  const c = new Cage(), n = 8, g = 1 / SHRINK(n), rows = [[0.004, 0.092, 0.088, 0.10, 0], [0.045, 0.106, 0.092, 0.118, -0.004], [0.115, 0.093, 0.085, 0.098, 0], [0.185, 0.068, 0.068, 0.068, 0.012], [0.25, 0.052, 0.05, 0.05, 0.016]] as const
  const sh = new Sheet(rows.length, n, true, (r, q) => { const [y, w, f, bk, zz] = rows[r]!, a = (q / n) * TAU; return { p: V(Math.sin(a) * w * g, y, zz + Math.cos(a) * (Math.cos(a) > 0 ? f : bk) * g), w: r > 3 ? blend([B, 0.5], [H, 0.5]) : B } })
  const at = sh.into(c, { look: (_, q) => (q === 0 || q === 7 ? belly : fur) }); c.cap(at[0]!, fur, { flip: true, from: 7 }); c.cap(at[4]!, fur, { from: 7 }); c.into(sk, m.fine.limb)
  const hc = new Cage(), hr = [[-0.062, 0.045, 0.045], [-0.035, 0.082, 0.072], [0.005, 0.092, 0.075], [0.042, 0.074, 0.062], [0.062, 0.04, 0.035]] as const, hs = new Sheet(5, n, true, (r, q) => { const [y, w, d] = hr[r]!, a = (q / n) * TAU, C = Math.cos(a); return { p: V(Math.sin(a) * w * g, 0.315 + y, 0.028 + C * d * g * (C > 0 ? (r === 1 ? 1.22 : 1) : 1)), w: H } })
  const ha = hs.into(hc, { look: (r, q) => (r === 0 && (q === 0 || q === 7) ? belly : fur) }); hc.cap(ha[4]!, fur, { from: 7 }); hc.cap(ha[0]!, belly, { flip: true, from: 7 }); hc.into(sk, m.fine.limb)
  sk.on(hd, p => {
    for (const s of [-1, 1]) { dip(p, fur); p.tube([V(s * 0.052, 0.352, 0.02), V(s * 0.062, 0.392, 0.022), V(s * 0.070, 0.418, 0.02)], q => [0.036, 0.021, 0.002][Math.round(q * 2)]! * k, 5) }
    dip(p, m.ink('coral')); p.tube([V(-0.009, 0.299, 0.112), V(0, 0.295, 0.118), V(0.009, 0.299, 0.112)], 0.006 * k, 4)
  })
  // eyes, whiskers and stripes are drawn on
  for (const s of [-1, 1]) { const q = s * 0.62; stroke(sk, hs, [[1.72, q - s * 0.02], [2.75, q + s * 0.03]], 0.033 * k, eye, { off: 0.0025 }); stroke(sk, hs, [[1.80, q - s * 0.06], [2.62, q - s * 0.04]], 0.015 * k, m.ink('navy'), { off: 0.005 }) }
  for (const s of [0, 1]) { const q = s ? 1 : 7, l = m.line(fur); stroke(sk, hs, [[1.35, q * 1.0 + (s ? 0.5 : -0.5)], [1.55, q + (s ? 1.4 : -1.4)]], 0.004 * k, l); stroke(sk, hs, [[1.15, q * 1.0 + (s ? 0.5 : -0.5)], [1.1, q + (s ? 1.4 : -1.4)]], 0.004 * k, l) }
  for (const q of [3.3, 4, 4.7]) stroke(sk, sh, [[1.0, q], [2.2, q + 0.15], [3.2, q]], 0.012, m.line(fur))
  sk.on(b, p => { for (const s of [-1, 1]) { dip(p, belly); p.tube([V(s * 0.03, 0.13, 0.076), V(s * 0.032, 0.05, 0.096), V(s * 0.034, 0.020, 0.112), V(s * 0.034, 0.018, 0.134), V(s * 0.034, 0.016, 0.146)], q => [0.020, 0.020, 0.024, 0.022, 0.010][Math.round(q * 4)]! * k, 7) } })
  const o = x < 0 ? -1 : 1, pt = [V(o * 0.045, 0.03, -0.095), V(o * 0.13, 0.035, -0.10), V(o * 0.19, 0.075, -0.075), V(o * 0.205, 0.145, -0.055), V(o * 0.185, 0.21, -0.05)].map(q => new Vector3(...q)); pt.slice(0, 4).forEach((p, i) => m.rig.rest[t[i]!]!.copy(p))
  band(m, [{ p: V(0.0, 0.04, -0.07), w: 0.018, d: 0.018, wt: B }, ...pt.map((p, i) => ({ p: [p.x, p.y, p.z] as P3, w: 0.021 * k, d: 0.021 * k, wt: i === 0 ? blend([B, 0.6], [[t[0]!, 1], 0.4]) : i < 4 ? [t[i - 1]!, 0.5, t[i]!, 0.5] : [t[3]!, 1] }))], fur, { cols: 6 })
  void chains
  const q0 = new Quaternion(), Y = new Vector3(0, 1, 0), X = new Vector3(1, 0, 0), Z = new Vector3(0, 0, 1); let look = 0, to = 0, next = 1
  return (r, dt, T) => {
    r.p[b]!.copy(r.rest[b]!); r.q[b]!.identity(); r.s[b]!.set(1 + 0.012 * Math.sin(T * 2.1), 1 + 0.008 * Math.sin(T * 2.1), 1 + 0.02 * Math.sin(T * 2.1))
    next -= dt; if (next < 0) { next = 1.4 + (Math.sin(T * 91.7) * 0.5 + 0.5) * 4; to = Math.sin(T * 37.3) * 0.95 } look += (to - look) * Math.min(1, dt * 7)
    r.hangOn(hd, b, r.euler(q0, 0.06 * Math.sin(T * 0.9), look, 0.10 * Math.sin(T * 0.6) + look * 0.12)); r.s[b]!.set(1, 1, 1)
    let on = b; const w = Math.max(0, Math.sin(T * 0.5)) ** 2
    t.forEach((i, n2) => { const a = Math.sin(T * 1.7 - n2 * 0.85) * (0.10 + 0.13 * n2) * (0.4 + w), e = Math.sin(T * 1.1 - n2 * 0.7) * 0.08 * n2; r.hangOn(i, on, new Quaternion().setFromAxisAngle(Z, a).multiply(q0.setFromAxisAngle(X, e))); on = i }); void Y
  }
}
export { blend, CHEST, HIPS, type Torso }
