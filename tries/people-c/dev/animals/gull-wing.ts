// The gull's open wing. Folded, a wing is three layers of feathers on his side (gull-shape.ts). When he opens it, this one takes over.
// It is built like a real one: upper arm, forearm and hand, and every feather hangs on one of them and turns by itself. Folding pulls the three bones into a Z and all feathers swing back, like a fan that closes.
import { bone, chain, cross, grow, mix, mix3, put, shift, unit, type Bone, type Flesh, type Mark, type V2, type V3 } from './body'
import { INK, LINE } from './ink'

/** how long upper arm, forearm and hand are, and where the wing sits on the body */
const LONG = [0.36, 0.44, 0.36] as const, SHOULDER: V3 = [0.17, 0.985, 0.14]
/** which way the three bones point, in degrees from straight out to the side, less = backwards: spread wide, and folded */
const SPREAD = [-20, 17, -13] as const, FOLDED = [-88, 78, -88] as const

/** What sticks out of the wing from its front edge to its back edge: [bone, how far out on it, which way it points when spread, how long, how far the wing goes on in front of the bone].
    Long ones are feathers, the short ones between them are the gaps. At the hand they stand like fingers. */
const RIBS: [bone: 0 | 1 | 2, out: number, way: number, long: number, front: number][] = [
  [0, 0, -92, 0.5, 0.03], [0, 0.6, -93, 0.55, 0.06], [1, 0.05, -94, 0.565, 0.07], [1, 0.36, -93, 0.52, 0.075], [1, 0.62, -90, 0.56, 0.075], [1, 0.95, -86, 0.505, 0.075],
  [2, 0.06, -80, 0.57, 0.07], [2, 0.3, -70, 0.545, 0.065], [2, 0.45, -62, 0.7, 0.06], [2, 0.58, -55, 0.62, 0.055], [2, 0.68, -47, 0.82, 0.05], [2, 0.77, -40, 0.71, 0.045], [2, 0.84, -33, 0.93, 0.04], [2, 0.9, -27, 0.79, 0.035], [2, 0.95, -20, 0.98, 0.03], [2, 0.98, -16, 0.84, 0.025], [2, 1, -10, 0.95, 0.015], [2, 1, -6, 0.55, 0],
]
export const PER_WING = RIBS.length
/** which feathers are fingers: the painter gives them their white tips */
export const FINGERS = [8, 10, 12, 14, 16]
/** where along a rib its points sit: the round front edge, the arm's own thickness, the feathers, their ends */
const ALONG = [0, 0.3, 0.68, 1]

/** One wing at one moment. Angles in degrees. */
export interface Wing {
  /** 0 folded away (nothing to be seen) .. 1 spread */ open: number
  /** the arm: how far up it stands, and how much further up (more) or down the hand does */ up: number; hand: number
  /** the hand swept back at the wrist */ sweep: number
  /** the front edge turned down (more) or up */ twist: number
  /** the whole wing swung forward (more) or back */ reach: number
  /** feathers bent by the air: up (more) while the wing beats down */ bend: number
}
export const SHUT: Wing = { open: 0, up: 0, hand: 0, sweep: 0, twist: 0, reach: 0, bend: 0 }

const rad = Math.PI / 180, dir = (deg: number): V2 => [Math.cos(deg * rad), Math.sin(deg * rad)]
const turned = (deg: number, about: V3, v: V3): V3 => { const c = Math.cos(deg * rad), s = Math.sin(deg * rad), k = cross(about, v), d = (about[0] * v[0] + about[1] * v[1] + about[2] * v[2]) * (1 - c); return [v[0] * c + k[0] * s + about[0] * d, v[1] * c + k[1] * s + about[1] * d, v[2] * c + k[2] * s + about[2] * d] }
/** For every rib a small frame: where it starts, which way its feather points, and which side of it is up. In the body's own metres. */
function frames(w: Wing, side: 1 | -1): Bone[] {
  const f = 1 - w.open, close = f * f * (3 - 2 * f), all = (v: V3): V3 => turned(w.reach * side, [0, 1, 0], turned(-w.up * side, [1, 0, 0], v))
  // the plane of the arm: out to the side, forward, up. Then the hand's own plane, bent at the wrist
  const out = all([0, 0, side]), flat = turned(-w.twist * side, out, all([1, 0, 0])), up = turned(-w.twist * side, out, all([0, 1, 0])), outH = turned(-w.hand * side, flat, out), upH = turned(-w.hand * side, flat, up)
  const angle = SPREAD.map((a, i) => mix(a, FOLDED[i]!, close) - (i === 2 ? w.sweep : 0)), at: V3[] = [[SHOULDER[0], SHOULDER[1], SHOULDER[2] * side]]
  for (const i of [0, 1, 2] as const) { const [o, c] = dir(angle[i]!), u = i === 2 ? outH : out, a = at[i]!; at.push([a[0] + (u[0] * o + flat[0] * c) * LONG[i], a[1] + (u[1] * o + flat[1] * c) * LONG[i], a[2] + (u[2] * o + flat[2] * c) * LONG[i]]) }
  return RIBS.map(([b, q, way]) => {
    const from = mix3(at[b]!, at[b + 1]!, q), wrist = b === 2 ? 1 : b === 1 ? Math.max(0, (q - 0.6) / 0.8) : 0, o = unit(mix3(out, outH, wrist)), n = unit(mix3(up, upH, wrist)) // near the wrist the wing bends softly
    const [s, c] = dir(mix(way - w.sweep * (b === 2 ? 0.9 : b === 1 ? 0.12 * q : 0), -96 + 7 * (b === 2 ? q : 0), close)), far = w.bend * rad * (b === 2 ? 0.35 + 0.65 * q : 0.35)
    const x = unit([o[0] * s + flat[0] * c + n[0] * far, o[1] * s + flat[1] * c + n[1] * far, o[2] * s + flat[2] * c + n[2] * far]), z = unit(cross(x, n)); return bone(x, cross(z, x), z, from)
  })
}
/** the way back of a frame that only turns and moves */
const back = (b: Bone): Bone => { const x: V3 = [b[0], b[4], b[8]], y: V3 = [b[1], b[5], b[9]], z: V3 = [b[2], b[6], b[10]], t = (v: V3): number => -(v[0] * b[3] + v[1] * b[7] + v[2] * b[11]); return [x[0], x[1], x[2], t(x), y[0], y[1], y[2], t(y), z[0], z[1], z[2], t(z)] }
const REST = { 1: frames({ ...SHUT, open: 1 }, 1), [-1]: frames({ ...SHUT, open: 1 }, -1) } as Record<1 | -1, Bone[]>, HOME = { 1: REST[1].map(back), [-1]: REST[-1].map(back) } as Record<1 | -1, Bone[]>

/** the bones of one wing. body: the bone of the trunk it sits on */
export function wingBones(w: Wing, side: 1 | -1, body: Bone): Bone[] {
  if (w.open <= 0) { const gone = chain(body, shift([SHOULDER[0], SHOULDER[1] - 0.1, 0]), grow(0)); return RIBS.map(() => gone) }
  return frames(w, side).map((f, i) => chain(body, f, HOME[side][i]!))
}

/** Where a place of the open wing lies on the sheet: out from the shoulder, forward, and whether we see it from below */
export type WingPaper = (out: number, forward: number, below: boolean) => V2
/** The mesh of both wings: a skin seen from above and one seen from below. few: for birds that are always far away */
export function openWings(f: Flesh, first: readonly [near: number, far: number], thing: readonly [number, number], paper: WingPaper, few = false): void {
  const ribs = RIBS.map((_, i) => i).filter(i => !few || [0, 2, 5, 6, 8, 10, 12, 14, 16].includes(i))
  for (const side of [1, -1] as const) for (const below of [false, true]) f.sheet(ribs.map(i => {
    const [, , , long, front] = RIBS[i]!, thick = i < 8 ? 0.05 : 0.02, b = REST[side][i]!, mark: Mark = { bone: first[side > 0 ? 0 : 1] + i, thing: thing[side > 0 ? 0 : 1], line: LINE.thin, round: 0.03, ink: INK.wing }
    return (few ? [0, 0.45, 1] : ALONG).map(t => { const p = put(b, [mix(-front, long, t), below ? -0.004 - thick * 0.3 * Math.sin(Math.PI * Math.min(1, t + 0.18)) : thick * Math.sin(Math.PI * Math.min(1, t + 0.18) ** 0.8), 0]); return { at: p, paper: paper(Math.abs(p[2]) - SHOULDER[2], p[0] - SHOULDER[0], below), looks: [below ? 0 : 0.25 - 0.5 * t, below ? -1 : 1, 0.1 * side] as V3, mark } })
  }), { back: below })
}
/** the outline of the spread wing for the painter: a place on every rib (0 its front edge .. 1 its end), as [out, forward] from the shoulder */
export const wingLine = (t: number): V2[] => RIBS.map(([, , , long, front], i) => { const p = put(REST[1][i]!, [mix(-front, long, t), 0, 0]); return [p[2] - SHOULDER[2], p[0] - SHOULDER[0]] })
