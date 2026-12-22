/** Everything that hangs: skirts on eight hinges, scarf ends and braids on three weights. */
import { handFrame, side, type Sizes } from './parts'
import { B, qaxis, qinv, qmul, qrot, qto, type Quat, type Rig } from './rig'
import { add, clamp, cross, dot, feel, len, lerp, mul, smooth, sub, touch, unit, type V3 } from './skin'

export const turnX = (a: number): Quat => qaxis(1, 0, 0, a)
export const turnY = (a: number): Quat => qaxis(0, 1, 0, a)
export const turnZ = (a: number): Quat => qaxis(0, 0, 1, a)
/** The wheel of a windmill turns about the axis it was built round. */
export const turnAbout = (d: Sizes, a: number): Quat => { const x = handFrame(d, 1).x; return qaxis(-x[0], -x[1], -x[2], a) }

/**
 * Skirts and coats: eight strips round the waist, each with a hinge at the top and one halfway down.
 * An angle is how far a strip swings out from the way it was cut.
 */
export class Skirt {
  /** angles, speeds and lengths: the upper halves, then the lower ones */
  readonly a = new Float32Array(16); private v = new Float32Array(16); readonly long = new Float32Array(16).fill(1)
  private drag = 0; private dragV = 0
  private strips: { o: V3; t: V3; p: V3; q: V3; l1: number; l2: number; r1: number; r2: number }[]
  constructor(private r: Rig, private d: Sizes) {
    const low = d.shape[0]!.c[1]
    this.strips = Array.from({ length: 8 }, (_, k) => {
      const a = (k * Math.PI) / 4, o: V3 = [Math.sin(a), 0, Math.cos(a)], p = r.at[B.skirt + k]!, q = r.at[B.hem + k]!, e = touch(d.shape, a, low).p, along = (A: V3, C: V3): [number, number] => { const D = sub(C, A), out = dot(D, o); return [Math.hypot(out, D[1]), Math.atan2(out, -D[1])] }
      const [l1, r1] = along(p, q), [l2, r2] = along(q, e); return { o, t: cross([0, -1, 0], o), p, q, l1, l2, r1, r2 }
    })
  }
  /** Everything here happens in the hips' own space, so a tilted hip doesn't matter: down is where the ground is. */
  update(dt: number, wind: V3, spin: number): void {
    const { r, d, a, v, long } = this, back = qinv(r.q[B.hips]!), O = r.apply(B.hips, [0, 0, 0]), mine = (p: V3): V3 => qrot(back, sub(p, O)), down = qrot(back, [0, -1, 0]), w = qrot(back, wind), J: [V3, number][] = []
    for (const i of [0, 1] as const) { const x = side(i) * d.leg.x, z = d.leg.z, L = d.leg, t = d.thigh + 0.008, on = (bone: number, y: number, k: number): void => { J.push([mine(r.apply(bone + i, [x, y, z])), t * k]) }; on(B.thigh, lerp(L.hip, L.knee, 0.45), 1); on(B.thigh, lerp(L.hip, L.knee, 0.75), 1); on(B.shin, L.knee, 1); on(B.shin, lerp(L.knee, L.ankle, 0.5), 0.9); on(B.foot, L.ankle, 0.85) }
    this.dragV += ((-spin * 0.10 - this.drag) * 60 - this.dragV * 6.5) * dt; this.drag = clamp(this.drag + this.dragV * dt, -0.6, 0.6)
    this.strips.forEach((s, k) => {
      const hang = Math.atan2(dot(down, s.o), -down[1]), blow = clamp(-dot(w, s.o), -0.12, 0.5), m = k + 8, away = (P: V3, [j, rad]: [V3, number]): [number, number] => [dot(sub(j, P), s.o) + rad, P[1] - j[1]]
      // the upper half: out as far as the knee pushes it
      let need = -0.6, far = s.l1; for (const j of J) { const [out, y] = away(s.p, j); if (y < -0.05 || y > s.l1 * 1.03) continue; const g = Math.atan2(out, Math.max(0.02, y)); if (g > need) { need = g; far = Math.hypot(out, y) } }
      v[k]! += ((s.r1 * 0.6 + hang + blow - (a[k]! + s.r1) + s.r1 * 0.4) * 95 - v[k]! * 7.5) * dt; a[k]! += v[k]! * dt; if (a[k]! + s.r1 < need) { a[k] = need - s.r1; v[k] = Math.max(0, v[k]!) } if (a[k]! < -0.14) { a[k] = -0.14; v[k] = Math.max(0, v[k]!) }
      // over a raised knee the fold sits on the knee, and what is left hangs down from there
      const up = smooth(0.55, 1.05, need), s1 = lerp(1, clamp(far / s.l1, 0.8, (s.l1 + s.l2 * 0.8) / s.l1), up); long[k] = s1
      const g1 = a[k]! + s.r1, Q = add(add(s.p, s.o, Math.sin(g1) * s.l1 * s1), [0, -Math.cos(g1) * s.l1 * s1, 0]); let need2 = -0.9; for (const j of J) { const [out, y] = away(Q, j); if (y < 0.0) continue; need2 = Math.max(need2, Math.min(1.35, Math.atan2(out, Math.max(0.03, y)))) }
      v[m]! += ((s.r2 + hang + blow * 1.5 - (a[m]! + s.r2) - v[k]! * 0.045) * 70 - v[m]! * 5) * dt; a[m]! += v[m]! * dt; if (a[m]! + s.r2 < need2) { a[m] = need2 - s.r2; v[m] = Math.max(0, v[m]!) } if (a[m]! < -0.22 - up) { a[m] = -0.22 - up; v[m] = Math.max(0, v[m]!) }
      // it lies on the ground instead of going through it
      const room = r.apply(B.hips, Q)[1] - 0.012, g2 = a[m]! + s.r2; long[m] = Math.max(0.12, Math.min((s.l1 + s.l2 - s.l1 * s1) / s.l2, room / (s.l2 * Math.max(0.2, Math.cos(g2 - hang)))))
    }); this.set()
  }
  set(): void {
    const { r, a, long } = this
    this.strips.forEach((s, k) => {
      const turn = (g: number, base: number): Quat => { void base; return qmul(qaxis(s.t[0], s.t[1], s.t[2], g), qaxis(s.o[0], s.o[1], s.o[2], this.drag)) }
      r.hang(B.skirt + k, B.hips, turn(a[k]!, s.r1), undefined, [1, long[k]!, 1])
      r.set(B.hem + k, qmul(r.q[B.hips]!, turn(a[k + 8]!, s.r2)), r.apply(B.skirt + k, s.q), [1, long[k + 8]!, 1])
    })
  }
}

/** Three bones that hang from another one. */
export interface String3 { b0: number; from: number; p: V3[]; v: V3[]; long: number[] }
/** Three weights on a string. They live in the world; the coat pushes them off. */
export function hangOn(r: Rig, d: Sizes, t: String3, dt: number, fresh: boolean, local: (p: V3) => V3, world: (p: V3) => V3): void {
  const parent = t.from, start = r.apply(parent, r.at[t.b0]!), rest = [0, 1, 2].map(k => { const a = r.at[t.b0 + k]!, b = k < 2 ? r.at[t.b0 + k + 1]! : add(r.at[t.b0 + 2]!, sub(r.at[t.b0 + 2]!, r.at[t.b0 + 1]!)); return unit(sub(b, a)) })
  if (fresh || t.p.length < 3) { let p = start; t.p = rest.map((w, k) => { p = add(p, w, t.long[k]!); return world(p) }); t.v = [[0, 0, 0], [0, 0, 0], [0, 0, 0]] }
  const n = Math.max(1, Math.round(dt * 90)), h = dt / n, qb = r.q[B.chest]!, o = r.apply(B.chest, [0, 0, 0])
  for (let s = 0; s < n; s++) {
    let from = world(start)
    for (let k = 0; k < 3; k++) {
      const P = t.p[k]!, V = t.v[k]!, want = add(from, rest[k]!, t.long[k]!); void want
      for (let q = 0; q < 3; q++) V[q] = (V[q]! + (q === 1 ? -9.8 * h : 0)) * Math.exp(-4.2 * h)
      let p = add(P, V, h); const D = sub(p, from), l = len(D) || 1e-4; p = add(from, D, t.long[k]! / l)
      // out of the clothes
      const b = qrot(qinv(qb), sub(local(p), o)), f = feel(d.shape, b); if (f.d < 0.022) { const g = add(b, f.n, 0.022 - f.d); p = world(add(qrot(qb, g), o)); const E = sub(p, from), m = len(E) || 1e-4; p = add(from, E, t.long[k]! / m) }
      for (let q = 0; q < 3; q++) V[q] = (p[q]! - P[q]!) / h
      t.p[k] = p; from = p
    }
  }
  // bones follow the string: each points at its weight, and keeps the side it had
  let at = start, Q = r.q[parent]!
  for (let k = 0; k < 3; k++) { const to = local(t.p[k]!), w = unit(sub(to, at)), turn = qmul(qto(qrot(Q, rest[k]!), w), Q); r.set(t.b0 + k, turn, at); at = to; Q = turn }
  void mul
}
