// The Admiral's open wing. Built like the gull's (gull/wing.ts): upper arm, forearm and hand, and every feather hangs on one of them and turns by itself.
// He sits upright, so his wing opens like a curtain: front edge up, feathers down, and we look at the gold inside of it.
import { bone, chain, cross, grow, mix, mix3, put, shift, turn, unit, type Bone, type Flesh, type Mark, type V2, type V3 } from '../flesh'
import type { Wing } from '../gull/wing'
import { INK, LINE } from '../ink'

export type { Wing }
/** how long upper arm, forearm and hand are, in metres, and where the wing sits on him: at his shoulder, turned the way he sits */
const LONG = [0.3, 0.34, 0.24] as const, SHOULDER: V3 = [-0.03, 0.665, 0.16], SITS = 66
const SPREAD = [-14, 20, -4] as const, FOLDED = [-88, 78, -88] as const
/** [bone, how far out on it, which way it points when spread, how long, how far the wing goes on in front of the bone]. Long ones are feathers, short ones the gaps between them */
const RIBS: [bone: 0 | 1 | 2, out: number, way: number, long: number, front: number][] = [
  [0, 0, -94, 0.4, 0.02], [0, 0.55, -94, 0.46, 0.05], [1, 0.05, -95, 0.49, 0.06], [1, 0.34, -94, 0.46, 0.065], [1, 0.62, -92, 0.5, 0.065], [1, 0.92, -89, 0.465, 0.06],
  [2, 0.06, -84, 0.52, 0.055], [2, 0.28, -76, 0.5, 0.05], [2, 0.44, -69, 0.6, 0.048], [2, 0.56, -62, 0.545, 0.045], [2, 0.67, -54, 0.68, 0.04], [2, 0.76, -47, 0.6, 0.036], [2, 0.84, -39, 0.72, 0.03], [2, 0.9, -32, 0.62, 0.026], [2, 0.95, -24, 0.72, 0.022], [2, 0.98, -17, 0.6, 0.018], [2, 1, -9, 0.62, 0.012], [2, 1, -4, 0.34, 0],
]
export const PER_WING = RIBS.length
/** which ribs are long feathers that stand like fingers */
export const FINGERS = [8, 10, 12, 14, 16]
const ALONG = [0, 0.26, 0.62, 1]
export const SHUT: Wing = { open: 0, up: 0, hand: 0, sweep: 0, twist: 0, reach: 0, bend: 0 }

const rad = Math.PI / 180, dir = (deg: number): V2 => [Math.cos(deg * rad), Math.sin(deg * rad)]
const turned = (deg: number, about: V3, v: V3): V3 => { const c = Math.cos(deg * rad), s = Math.sin(deg * rad), k = cross(about, v), d = (about[0] * v[0] + about[1] * v[1] + about[2] * v[2]) * (1 - c); return [v[0] * c + k[0] * s + about[0] * d, v[1] * c + k[1] * s + about[1] * d, v[2] * c + k[2] * s + about[2] * d] }
/** For every rib a small frame, seen from the shoulder: where it starts, which way its feather points, and which side of it is up. x forward along his spine, y out of his back, z to the side */
function frames(w: Wing, side: 1 | -1): Bone[] {
  const f = 1 - w.open, close = f * f * (3 - 2 * f), all = (v: V3): V3 => turned(w.reach * side, [0, 1, 0], turned(-w.up * side, [1, 0, 0], v))
  const out = all([0, 0, side]), flat = turned(-w.twist * side, out, all([1, 0, 0])), up = turned(-w.twist * side, out, all([0, 1, 0])), outH = turned(-w.hand * side, flat, out), upH = turned(-w.hand * side, flat, up)
  const angle = SPREAD.map((a, i) => mix(a, FOLDED[i]!, close) - (i === 2 ? w.sweep : 0)), at: V3[] = [[0, 0, 0]]
  for (const i of [0, 1, 2] as const) { const [o, c] = dir(angle[i]!), u = i === 2 ? outH : out, a = at[i]!; at.push([a[0] + (u[0] * o + flat[0] * c) * LONG[i], a[1] + (u[1] * o + flat[1] * c) * LONG[i], a[2] + (u[2] * o + flat[2] * c) * LONG[i]]) }
  return RIBS.map(([b, q, way]) => {
    const from = mix3(at[b]!, at[b + 1]!, q), wrist = b === 2 ? 1 : b === 1 ? Math.max(0, (q - 0.6) / 0.8) : 0, o = unit(mix3(out, outH, wrist)), n = unit(mix3(up, upH, wrist))
    const [s, c] = dir(mix(way - w.sweep * (b === 2 ? 0.9 : b === 1 ? 0.12 * q : 0), -96 + 7 * (b === 2 ? q : 0), close)), far = w.bend * rad * (b === 2 ? 0.35 + 0.65 * q : 0.35)
    const x = unit([o[0] * s + flat[0] * c + n[0] * far, o[1] * s + flat[1] * c + n[1] * far, o[2] * s + flat[2] * c + n[2] * far]), z = unit(cross(x, n)); return bone(x, cross(z, x), z, from)
  })
}
const back = (b: Bone): Bone => { const x: V3 = [b[0], b[4], b[8]], y: V3 = [b[1], b[5], b[9]], z: V3 = [b[2], b[6], b[10]], t = (v: V3): number => -(v[0] * b[3] + v[1] * b[7] + v[2] * b[11]); return [x[0], x[1], x[2], t(x), y[0], y[1], y[2], t(y), z[0], z[1], z[2], t(z)] }
/** the way the wing sits on him */
const seat = (side: 1 | -1): Bone => chain(shift([SHOULDER[0], SHOULDER[1], SHOULDER[2] * side]), turn('z', SITS))
const REST = { 1: frames({ ...SHUT, open: 1 }, 1), [-1]: frames({ ...SHUT, open: 1 }, -1) } as Record<1 | -1, Bone[]>
const HOME = { 1: REST[1].map(b => back(chain(seat(1), b))), [-1]: REST[-1].map(b => back(chain(seat(-1), b))) } as Record<1 | -1, Bone[]>

/** the bones of one wing. body: the bone of the trunk it sits on */
export function wingBones(w: Wing, side: 1 | -1, body: Bone): Bone[] {
  if (w.open <= 0) { const gone = chain(body, shift([SHOULDER[0], SHOULDER[1] - 0.1, 0]), grow(0)); return RIBS.map(() => gone) }
  const sits = chain(body, seat(side)); return frames(w, side).map((f, i) => chain(sits, f, HOME[side][i]!))
}
/** where a place of the open wing lies on the sheet: out from the shoulder, forward, and whether we see its inside */
export type WingPaper = (out: number, forward: number, inside: boolean) => V2
export function openWings(f: Flesh, first: readonly [number, number], thing: readonly [number, number], paper: WingPaper): void {
  for (const side of [1, -1] as const) for (const below of [false, true]) f.sheet(RIBS.map(([, , , long, front], i) => {
    const thick = i < 8 ? 0.04 : 0.014, own = REST[side][i]!, b = chain(seat(side), own), mark: Mark = { bone: first[side > 0 ? 0 : 1] + i, thing: thing[side > 0 ? 0 : 1], line: LINE.thin, round: 0.05, ink: INK.wing }
    return ALONG.map(t => { const q: V3 = [mix(-front, long, t), below ? -0.004 - thick * 0.3 * Math.sin(Math.PI * Math.min(1, t + 0.18)) : thick * Math.sin(Math.PI * Math.min(1, t + 0.18) ** 0.8), 0], p = put(b, q), l = put(own, q), n = turn('z', SITS); return { at: p, paper: paper(Math.abs(l[2]), l[0], below), looks: put(n, [below ? 0 : 0.25 - 0.5 * t, below ? -1 : 1, 0.1 * side]), mark } })
  }), { back: below })
}
/** the outline of the spread wing for the painter: a place on every rib (0 its front edge .. 1 its end), as [out, forward] from the shoulder */
export const wingLine = (t: number): V2[] => RIBS.map(([, , , long, front], i) => { const p = put(REST[1][i]!, [mix(-front, long, t), 0, 0]); return [p[2], p[0]] })
