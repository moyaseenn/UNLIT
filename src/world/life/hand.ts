// A hand: a palm, three fingers and a thumb with real joints. It closes round a stick, a rope or a cup until skin meets the thing, the way real fingers do (docs/research/real/hand.md).
// At rest it hangs like the arm it grows on: fingers down, thumb to the front (x), palm to the thigh. Everybody in town wears this hand, in their own size.
// Inside this file a hand has its own directions, seen from the wrist: u to the thumb's side, v to the fingertips, w out of the palm.
import { add, aim, bone, chain, clamp, cross, dot, grow, mix, put, shift, soft, sub, turn, unit, type Bone, type Flesh, type Mark, type V2, type V3 } from './flesh'
import { INK, LINE } from './ink'

/** Which hand of whom. side: 1 the right one, -1 the left one. wrist: where it sits in the resting body. size: 1 = our girl's, 14 cm long */
export interface Hand { side: 1 | -1; wrist: V3; size?: number }
/** What it does. closed: 0 hangs loosely .. 1 closed round a thing. r: half as thick as that thing, in metres. flat: fingers stretched and apart, like a wave. point: the first finger stays straight */
export interface Hold { closed: number; r?: number; flat?: number; point?: number }
export type HandPart = 'palm' | 0 | 1 | 2 | 3
/** Where a place lies on the painted sheet. round: -1..1 round the part, 0 = the back of the hand. along: 0..1 from the wrist (or the knuckle) to the tip. 0, 1, 2 the fingers from the thumb's side, 3 the thumb */
export type HandPaper = (part: HandPart, round: number, along: number) => V2

/** how many bones one hand needs: the palm, six for each finger (a whole one between two joints, half a one at a joint), five for the thumb */
export const HAND = 24
const BACK = -0.022, REACH = 0.07 // the palm, from inside the sleeve to between the fingers
interface Finger { at: V3; l: V3; r: number; spread: number; rest: V3 }
/** The fingers: where the knuckle is, how long the three pieces are (45, 27 and 28 parts of 100, as in real ones), half as thick. rest: how far every joint bends when the hand just hangs */
const FINGERS: Finger[] = [
  { at: [0.026, 0.058, 0], l: [0.0335, 0.0205, 0.021], r: 0.0135, spread: 7, rest: [16, 24, 12] },
  { at: [0, 0.062, -0.001], l: [0.037, 0.0225, 0.0225], r: 0.0138, spread: 0, rest: [23, 31, 16] },
  { at: [-0.0255, 0.055, 0.001], l: [0.0295, 0.0185, 0.019], r: 0.0128, spread: -9, rest: [31, 38, 20] },
]
const THUMB = { at: [0.017, 0.012, 0.005] as V3, l: [0.036, 0.029, 0.026] as V3, r: 0.0145 }
/** the thumb's three pieces: which way each one points and where its nail looks. first at rest, then loose, then spread out */
const STRAIGHT: [V3, V3] = [unit([0.62, 0.78, 0.12]), unit([0.72, -0.62, -0.3])], LOOSE: [V3, V3][] = [[[0.6, 0.75, 0.28], [0.74, -0.6, -0.3]], [[0.42, 0.85, 0.3], [0.86, -0.42, -0.28]], [[0.24, 0.93, 0.28], [0.93, -0.25, -0.25]]], WIDE: [V3, V3][] = [[[0.8, 0.6, 0.05], [0.55, -0.75, -0.3]], [[0.86, 0.5, 0], [0.48, -0.82, -0.3]], [[0.9, 0.42, -0.05], [0.4, -0.86, -0.3]]]

/** from the hand's own directions into the resting body, and back */
const homeOf = (h: Hand): Bone => { const k = h.size ?? 1; return bone([k, 0, 0], [0, -k, 0], [0, 0, -h.side * k], h.wrist) }
const wayBack = (h: Hand): Bone => { const k = 1 / (h.size ?? 1), [x, y, z] = h.wrist; return [k, 0, 0, -x * k, 0, -k, 0, y * k, 0, 0, -h.side * k, h.side * z * k] }
/** a place, a way it points and a way its back looks, as a bone */
const lie = (at: V3, d: V3, back: V3): Bone => { const y = unit(d), x = unit(sub(back, [y[0] * dot(back, y), y[1] * dot(back, y), y[2] * dot(back, y)])); return bone(x, y, cross(x, y), at) }
const undo = (b: Bone): Bone => { const [a, c, d, x, e, f, g, y, h, i, j, z] = b; return [a, e, h, -(a * x + e * y + h * z), c, f, i, -(c * x + f * y + i * z), d, g, j, -(d * x + g * y + j * z)] }

/** Where the middle of a thing of this thickness lies when the hand is closed round it (the thing itself lies along x) */
export function gripAt(h: Hand, r: number): V3 { return put(homeOf(h), [0, ...axis(r / (h.size ?? 1))]) }
const axis = (r: number): V2 => [0.0505 - 0.1 * Math.max(0, r - 0.021), 0.0175 + r]

/** One finger that closes round a circle: every joint ends up as far away that the next piece touches the thing with its middle. That's what measured fingers do (hand.md). way: 1 a finger, -1 the thumb, which comes from the other side.
    Gives back the angle of each piece, 0 = straight on to the fingertips, 90 = away from the palm, in radians */
function wrap(from: V2, l: V3, middle: V2, far: number, way: number): V3 {
  let p = from; return l.map((len, i) => {
    const d: V2 = [middle[0] - p[0], middle[1] - p[1]], D = Math.max(1e-4, Math.hypot(...d)), goal = i < 2 ? Math.hypot(far, l[i + 1]! / 2) : 0, c = i < 2 ? (D * D + len * len - goal * goal) / (2 * D * len) : len / 2 / D, a = Math.atan2(d[1], d[0]) - way * Math.acos(clamp(c, -1, 1))
    p = [p[0] + Math.cos(a) * len, p[1] + Math.sin(a) * len]; return a
  }) as V3
}

/** The skin at rest, hung on bones `first` to `first + HAND - 1`. Gives back where every bone sits (Body needs it for its light). thing: with a half it grows out of the sleeve */
export function hand(f: Flesh, h: Hand, first: number, thing: number, paper: HandPaper, fine = 8): V3[] {
  const home = homeOf(h), size = h.size ?? 1, joints: V3[] = Array.from({ length: HAND }, () => [0, 0, 0]), mark = (b: number, round: number): Mark => ({ bone: first + b, thing, line: LINE.soft, round: round * size, ink: INK.never })
  /** how the hand faces as one round shape. The palm and the roots of the fingers are lit like this, so a finger grows out without a step */
  const whole = (p: V3): V3 => unit([p[0] / 0.042 ** 2, (p[1] - 0.028) / 0.075 ** 2, p[2] / 0.0185 ** 2])
  /** flat: how much a ring is lit like the whole hand, the rest like the tube it is */
  const skin = (part: HandPart, rows: { at: V3; x: V3; z: V3; b: number; t: number; flat?: number }[], n: number, round: number): void => {
    f.sheet(rows.map(r => Array.from({ length: n + 1 }, (_, k) => {
      const a = (k / n) * 2 - 1, s = Math.sin(a * Math.PI), c = Math.cos(a * Math.PI), p = add(add(r.at, r.x, s), r.z, c), tube = add([0, 0, 0] as V3, unit(r.x), s), looks = r.flat ? aim(home, unit(lerp(add(tube, unit(r.z), c), whole(p), r.flat))) : undefined
      return { at: put(home, p), paper: paper(part, a, r.t), mark: mark(r.b, round), looks }
    })), { back: h.side < 0 })
  }
  // the palm: narrow at the wrist, widest at the knuckles, thicker at the ball of the hand
  skin('palm', ([[BACK, 0, 0.0215, 0.0175], [-0.004, 0, 0.022, 0.0165], [0.012, 0.001, 0.0285, 0.018], [0.03, 0.001, 0.0365, 0.019], [0.046, 0, 0.0398, 0.0175], [0.059, 0, 0.039, 0.0148], [REACH, 0, 0.033, 0.008]] as const).map(([v, u, wide, thick]) => ({ at: [u, v, 0], x: [wide, 0, 0], z: [0, 0, -thick], b: 0, t: (v - BACK) / (REACH - BACK), flat: 1 })), fine + 4, 0.03); joints[0] = put(home, [0, 0.035, 0])
  FINGERS.forEach((g, i) => {
    const [a, b, c] = g.l, all = a + b + c, at = (v: number): V3 => [g.at[0], g.at[1] + v, g.at[2]], one = 1 + i * 6, r = g.r
    skin(i as HandPart, ([[-0.014, 0.9, 0], [0, 1.08, one], [a * 0.5, 0.95, one + 1], [a, 1.0, one + 2], [a + b * 0.5, 0.91, one + 3], [a + b, 0.94, one + 4], [a + b + c * 0.42, 0.88, one + 5], [a + b + c * 0.8, 0.64, one + 5], [all, 0.16, one + 5]] as const).map(([v, k, q], j) => ({ at: at(v), x: [r * k, 0, 0], z: [0, 0, -r * k], b: q, t: clamp(v / all), flat: [1, 0.85, 0.35][j] })), fine, 0.014)
    ;[0, a / 2, a, a + b / 2, a + b, a + b + c / 2].forEach((v, k) => { joints[one + k] = put(home, at(v)) })
  })
  // the thumb: its first piece is the ball of the hand
  const [d, back] = STRAIGHT, side = unit(cross(back, d)), up = unit(cross(d, side)), [a, b, c] = THUMB.l, all = a + b + c, at = (v: number): V3 => add(THUMB.at, d, v)
  skin(3, ([[-0.01, 0.7, 19], [a * 0.3, 1.16, 19], [a * 0.7, 1.14, 19], [a, 1.02, 20], [a + b * 0.5, 0.94, 21], [a + b, 1.0, 22], [a + b + c * 0.42, 0.92, 23], [a + b + c * 0.8, 0.68, 23], [all, 0.16, 23]] as const).map(([v, k, q]) => ({ at: at(v), x: side.map(s => s * THUMB.r * k) as V3, z: up.map(s => s * THUMB.r * k) as V3, b: q, t: clamp(v / all) })), fine, 0.014)
  ;[a / 2, a, a + b / 2, a + b, a + b + c / 2].forEach((v, k) => { joints[19 + k] = put(home, at(v)) }); return joints
}

const rad = Math.PI / 180, lerp = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]
/** a fist with nothing in it: the pieces lie on each other, the thumb across them */
const FIST: V3 = [84, 101, 58], EMPTY = 0.006
/** Every bone of the hand, seen from the wrist: put the bone that carries the whole hand in front of each of them (chain(wrist, b)) */
export function pose(h: Hand, o: Hold): Bone[] {
  const home = homeOf(h), back = wayBack(h), r = (o.r ?? 0.018) / (h.size ?? 1), closed = clamp(o.closed), flat = clamp(o.flat ?? 0), middle = axis(r), fist = soft(0.009, EMPTY, r), out: Bone[] = Array.from({ length: HAND }, () => shift([0, 0, 0])), at = (p: V3, ...l: Bone[]): Bone => chain(shift(p), ...l, shift([-p[0], -p[1], -p[2]])), put1 = (i: number, b: Bone): void => { out[i] = chain(home, b, back) }
  /** at a joint the skin stands out a little, that's the knuckle */
  const half = (deg: number): Bone => chain(turn('x', deg / 2), grow(1, 1, Math.min(1.28, 1 / Math.cos((deg / 2) * rad))))
  FINGERS.forEach((g, i) => {
    const one = 1 + i * 6, round = wrap([g.at[1], g.at[2]], g.l, middle, r + g.r, 1), held = lerp([round[0] / rad, clamp((round[1] - round[0]) / rad, 0, 108), clamp((round[2] - round[1]) / rad, 0, 72)], FIST, fist), free = i === 0 ? closed * (1 - (o.point ?? 0)) : closed, loose = g.rest.map(x => mix(x, 3, i === 0 ? Math.max(flat, o.point ?? 0) : flat)) as V3
    // the outer joint follows the middle one, and the knuckle goes last: so a hand closes from the tips
    const deg: V3 = [mix(loose[0], clamp(held[0], -5, 92), soft(0.1, 1, free)), mix(loose[1], held[1], soft(0, 0.9, free)), mix(loose[2], held[2], soft(0, 0.85, free))], fan = g.spread * mix(0.55, 0, closed) + g.spread * flat * 1.5 * (1 - closed)
    const j1: V3 = [g.at[0], g.at[1] + g.l[0], g.at[2]], j2: V3 = [g.at[0], j1[1] + g.l[1], g.at[2]], p1 = at(g.at, turn('z', -fan), turn('x', deg[0])), p2 = chain(p1, at(j1, turn('x', deg[1]))), p3 = chain(p2, at(j2, turn('x', deg[2])))
    put1(one, at(g.at, turn('z', -fan / 2), half(deg[0]))); put1(one + 1, p1); put1(one + 2, chain(p1, at(j1, half(deg[1])))); put1(one + 3, p2); put1(one + 4, chain(p2, at(j2, half(deg[2])))); put1(one + 5, p3)
  })
  // the thumb comes from the other side. Round something thin it lies over the fingers
  const over = soft(0.0165, 0.011, r), t = wrap([THUMB.at[1], THUMB.at[2]], THUMB.l, [mix(middle[0], 0.05, over), mix(middle[1], 0.026, over)], mix(r + THUMB.r, 0.0405, over), -1), aside = [0.34, -0.06 - 0.2 * over, -0.34 - 0.25 * over], grip = soft(0.05, 1, closed), rest = (p: V3): Bone => lie(p, ...STRAIGHT); let p = THUMB.at, q = THUMB.at, last: Bone | null = null
  t.forEach((a, i) => {
    const loose = LOOSE[i]!, wide = WIDE[i]!, d = unit(lerp(lerp(unit(loose[0]), unit(wide[0]), flat), unit([aside[i]!, Math.cos(a), Math.sin(a)]), grip)), nail = unit(lerp(lerp(unit(loose[1]), unit(wide[1]), flat), [0.2, -Math.sin(a), Math.cos(a)], grip)), b = chain(lie(p, d, nail), undo(rest(q)))
    if (last) put1(19 + i * 2 - 1, last.map((x, k) => (x + b[k]!) / 2) as Bone); put1(19 + i * 2, b); last = b; p = add(p, d, THUMB.l[i]!); q = add(q, STRAIGHT[0], THUMB.l[i]!)
  }); return out
}

/** The bone that carries a whole hand when it holds something: at is a point on the thing's middle, along is where the thumb's side goes (unit), from is where the arm comes from (the elbow). Gives back the wrist too, for the arm */
export function seize(h: Hand, r: number, at: V3, along: V3, from: V3): { hand: Bone; wrist: V3 } {
  const x = unit(along), to = sub(from, at), y = unit(sub(to, [x[0] * dot(to, x), x[1] * dot(to, x), x[2] * dot(to, x)])), b = bone(x, y, cross(x, y), [0, 0, 0]), g = put(b, gripAt(h, r)), m = chain(shift(sub(at, g)), b); return { hand: m, wrist: put(m, h.wrist) }
}

/** A hand's room on a painted sheet, in dots: the palm unrolled on the left, then the three fingers and the thumb. Both hands share it (tools/paint/life/hand.ts paints it) */
export const HAND_ROOM: V2 = [268, 56]
/** at: the corner of that room. sheet: how big the whole sheet is */
export const handPaper = (at: V2, sheet: V2): HandPaper => (part, round, along) => { const [x, wide] = part === 'palm' ? [2, 94] : [100 + part * 42, 40]; return [(at[0] + x + ((round + 1) / 2) * wide) / sheet[0], (at[1] + 2 + along * 52) / sheet[1]] }
