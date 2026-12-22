/**
 * From what a person is doing to where every bone is. A stance only says where the hips, the
 * hands, the feet and the head would like to be; this works out the rest: two-bone arms and
 * legs, half-turned helpers at shoulder, elbow and knee so nothing folds flat, fingers that curl.
 */
import { armWay, handFrame, side, trunk, type Sizes } from './parts'
import { B, qaxes, qaxis, qeuler, qinv, qmix, qmul, qrot, qto, Rig, type Quat } from './rig'
import { add, cross, dot, feel, len, mix, mul, sub, touch, turn, unit, type V3 } from './skin'

/** A place a hand rests on: somewhere on the clothes (the angle round the body, how high, how far off), or a point that moves with one bone. */
export type RestOn = { th: number; y: number; off: number } | { bone: number; p: V3 }
/** One hand: where the wrist is (a point of the bind pose, carried by the chest), where fingers and palm point, where the elbow would like to go, and how each finger curls. */
export interface Reach {
  at: V3; fingers: V3; palm: V3; elbow: V3
  /** thumb and three fingers, 0 straight to 1 closed */
  curl: [number, number, number, number]; spread: number
  /** what it rests on, and how firmly: 0 not at all, 1 it goes wherever that goes */
  on?: RestOn | null; stick?: number
}
export interface Step { at: V3; yaw: number; pitch: number }
export interface Stance {
  hips: V3; hipTurn: V3; belly: V3; chest: V3; neck: V3; head: V3
  /** the head pushed out of the neck, and a soft belly that lags behind */
  jut: V3; soft: V3
  /** shoulders: up, forward */
  shrug: [[number, number], [number, number]]
  arm: [Reach, Reach]; foot: [Step, Step]
}
export const reach = (at: V3, fingers: V3, palm: V3, elbow: V3 = [0.6, -0.4, -0.6], curl: [number, number, number, number] = [0.25, 0.3, 0.35, 0.4], spread = 0.3): Reach => ({ at, fingers, palm, elbow, curl, spread })
export const stand = (d: Sizes): Stance => ({
  hips: [0, 0, 0], hipTurn: [0, 0, 0], belly: [0, 0, 0], chest: [0, 0, 0], neck: [0, 0, 0], head: [0, 0, 0], jut: [0, 0, 0], soft: [0, 0, 0], shrug: [[0, 0], [0, 0]],
  arm: [0, 1].map(i => { const w = armWay(d, i as 0 | 1), l = d.arm[0] + d.arm[1]; return reach(add([side(i as 0 | 1) * d.shoulder[0], d.shoulder[1], d.shoulder[2]], w, l * 0.97), w, [-side(i as 0 | 1), 0, 0]) }) as [Reach, Reach],
  foot: [0, 1].map(i => ({ at: [side(i as 0 | 1) * d.leg.x, 0, d.leg.z] as V3, yaw: 0, pitch: 0 })) as [Step, Step],
})

/** Solve one limb: from S to T with two lengths, the joint towards `hint`. Gives the joint and the end it could really reach. */
export function bend(S: V3, T: V3, a: number, b: number, hint: V3): { J: V3; E: V3 } {
  const D = sub(T, S), far = len(D) || 1e-4, d = Math.min((a + b) * 0.999, Math.max(Math.abs(a - b) + 0.02, far)), u = mul(D, 1 / far), x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x))
  let p = add(hint, u, -dot(hint, u)); if (len(p) < 1e-3) p = [0, 0, -1]
  return { J: add(add(S, u, x), unit(p), h), E: add(S, u, d) }
}

/** An arm goes round the body, never through it: the elbow turns about the line from shoulder to hand until it is free. */
function elbow(r: Rig, d: Sizes, S: V3, T: V3, hint: V3): { J: V3; E: V3 } {
  let best = bend(S, T, d.arm[0], d.arm[1], hint), most = -9; const axis = unit(sub(T, S)), back = (p: V3): V3 => qrot(qinv(r.q[B.chest]!), sub(p, r.apply(B.chest, [0, 0, 0])))
  for (const a of [0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1, 1.6, -1.6]) {
    const b = a ? bend(S, T, d.arm[0], d.arm[1], turn(hint, axis, a)) : best, free = Math.min(feel(d.shape, back(b.J)).d - 0.05, feel(d.shape, back(mix(b.J, b.E, 0.5))).d - 0.045)
    if (free > most + 0.012) { most = free; best = b } if (free > 0) break
  }
  return best
}

export function pose(r: Rig, d: Sizes, s: Stance): void {
  const at = r.at
  r.set(B.hips, qeuler(...s.hipTurn), add(at[B.hips]!, s.hips))
  r.hang(B.belly, B.hips, qeuler(...s.belly), s.soft); r.hang(B.chest, B.belly, qeuler(...s.chest), mul(s.soft, -1)); r.hang(B.neck, B.chest, qeuler(...s.neck), mul(s.jut, 0.35)); r.hang(B.head, B.neck, qeuler(...s.head), mul(s.jut, 0.65)); r.hang(B.hat, B.head)
  for (const i of [0, 1] as const) {
    const F = s.foot[i]!, H = r.apply(B.hips, at[B.thigh + i]!), K = d.leg, turned = qaxis(0, 1, 0, F.yaw), qf = qmul(turned, qaxis(1, 0, 0, F.pitch)),
      // a foot rolls over its heel or its ball, never through the ground
      over = (F.pitch > 0 ? 0.40 : -0.28) * d.sole, rim: V3 = [0, -K.ankle, over], ank = add(add([F.at[0], F.at[1] + K.ankle, F.at[2]], qrot(turned, rim)), qrot(qf, rim), -1), a = K.hip - K.knee, b = K.knee - K.ankle
    const { J, E } = bend(H, ank, a, b, [Math.sin(F.yaw) * 0.6 + side(i) * 0.1, 0.1, 1]), down: V3 = [0, -1, 0], qh = r.q[B.hips]!, qt = qmul(qto(qrot(qh, down), unit(sub(J, H))), qh), qs = qmul(qto(qrot(qt, down), unit(sub(E, J))), qt)
    r.set(B.thigh + i, qt, H); r.set(B.shin + i, qs, J); r.set(B.knee + i, qmix(qt, qs, 0.5), J, [1.04, 1, 1.04]); r.set(B.foot + i, qf, E)
  }
  for (const i of [0, 1] as const) {
    const q = side(i), A = s.arm[i], [up, fwd] = s.shrug[i]
    r.hang(B.clav + i, B.chest, qmul(qaxis(0, 0, 1, q * up), qaxis(0, 1, 0, -q * fwd)))
    const J0 = r.apply(B.clav + i, at[B.arm + i]!), Qb = r.q[B.chest]!, way = armWay(d, i), qc = r.q[B.clav + i]!
    let T = r.apply(B.chest, A.at), palm = qrot(Qb, unit(A.palm)), point = qrot(Qb, unit(A.fingers)); const k0 = A.on ? A.stick ?? 1 : 0
    if (A.on && k0 > 0.01) {
      if ('bone' in A.on) T = mix(T, r.apply(A.on.bone, A.on.p), k0)
      else {
        const t = touch(d.shape, A.on.th, A.on.y), h = trunk(d, { swing: false })(t.p), n = qrot(r.q[h[0]!]!, t.n); let P: V3 = [0, 0, 0]; for (let k = 0; k < h.length; k += 2) P = add(P, r.apply(h[k]!, add(t.p, t.n, A.on.off)), h[k + 1]!)
        T = mix(T, P, k0); palm = unit(mix(palm, mul(n, -1), k0)); point = unit(add(point, n, -dot(point, n) * k0))
      }
    }
    const { J, E } = elbow(r, d, J0, T, qrot(Qb, [q * A.elbow[0], A.elbow[1], A.elbow[2]]))
    const qa = qmul(qto(qrot(qc, way), unit(sub(J, J0))), qc), qf = qmul(qto(qrot(qa, way), unit(sub(E, J))), qa)
    r.set(B.arm + i, qa, J0); r.set(B.shoulder + i, qmix(qc, qa, 0.5), J0); r.set(B.fore + i, qf, J)
    // the elbow keeps its thickness when it bends, and pokes out a little
    const c = dot(unit(sub(J, J0)), unit(sub(E, J))), k = 1 - c, out = unit(sub(J, mix(J0, E, 0.5))); r.set(B.elbow + i, qmix(qa, qf, 0.5), k > 0.02 ? add(J, out, 0.010 * k) : J, [1 + 0.10 * k, 1 + 0.06 * k, 1 + 0.10 * k])
    // the hand
    const f = handFrame(d, i), y = point, z = unit(add(palm, y, -dot(palm, y))), Q = qmul(qaxes(cross(y, z), y, z), qinv(qaxes(cross(f.y, f.z), f.y, f.z)))
    r.set(B.hand + i, Q, E); r.hang(B.prop + i, B.hand + i)
    curl(r, d, i, A)
  }
  for (const t of [B.tailA, B.tailB]) { r.hang(t, B.head); r.hang(t + 1, t); r.hang(t + 2, t + 1) }
  r.hang(B.beard, B.head); r.hang(B.beard + 1, B.head); r.hang(B.apron, B.belly)
  // whoever sits on the left shoulder, and the wheel of a windmill
  r.hang(B.pet, B.clav); r.hang(B.pet + 1, B.pet); r.hang(B.pet + 2, B.pet); r.hang(B.pet + 3, B.pet + 2); r.hang(B.dangle, B.prop); r.hang(B.wheel, B.prop + 1)
}

/** Fingers close towards the palm, the thumb across it. */
function curl(r: Rig, d: Sizes, i: 0 | 1, A: Reach): void {
  const f = handFrame(d, i), F = B.finger + i * 8, m = i ? 1 : -1
  for (let n = 1; n < 4; n++) {
    const c = A.curl[n]!, t = (2 - n) * A.spread * 0.34, ax = mul(f.x, m)
    // round the thumb-side axis towards the palm, spread round the palm's own axis
    const bendQ = qaxis(ax[0], ax[1], ax[2], c * 1.45), fan = qaxis(f.z[0], f.z[1], f.z[2], -t * m)
    r.hang(F + n * 2, B.hand + i, qmul(fan, bendQ)); r.hang(F + n * 2 + 1, F + n * 2, qaxis(ax[0], ax[1], ax[2], c * 1.65))
  }
  const c = A.curl[0], ax = mul(f.y, -m), ax2 = mul(f.x, m)
  r.hang(F, B.hand + i, qmul(qaxis(ax[0], ax[1], ax[2], 0.15 + c * 0.95), qaxis(ax2[0], ax2[1], ax2[2], c * 0.35))); r.hang(F + 1, F, qaxis(ax2[0], ax2[1], ax2[2], c * 0.75))
}

export type { Quat }
