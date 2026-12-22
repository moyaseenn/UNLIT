// What every living body is made of: one mesh whose points each hang on one bone, and the bones, which a pose sets anew for every picture.
// The rest shape is drawn from the side, x to where it looks, y up, z towards us, in metres. Every point also knows its place on the animal's painted sheet.
import { BufferGeometry, Float32BufferAttribute } from 'three'

export type V2 = [number, number]
export type V3 = [number, number, number]

export const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x))
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t
/** 0 before a, 1 after b, soft in between */
export const soft = (a: number, b: number, x: number): number => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
export const sub = (a: V3, b: V3): V3 => add(a, b, -1)
export const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
/** not with Math.hypot, that one is many times slower and this is asked thousands of times in every picture */
export const long = (a: V3): number => Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2])
export const unit = (a: V3): V3 => { const l = long(a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
export const mix3 = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]

// ---- bones: a place and three directions, written as three rows of four numbers
export type Bone = [number, number, number, number, number, number, number, number, number, number, number, number]
export const bone = (x: V3, y: V3, z: V3, at: V3): Bone => [x[0], y[0], z[0], at[0], x[1], y[1], z[1], at[1], x[2], y[2], z[2], at[2]]
export const shift = (at: V3): Bone => [1, 0, 0, at[0], 0, 1, 0, at[1], 0, 0, 1, at[2]]
export const grow = (x: number, y = x, z = x): Bone => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0]
/** turned round an axis, in degrees: 'x' it leans to its side, 'y' it looks to its left or right, 'z' it nods (more = nose up) */
export const turn = (axis: 'x' | 'y' | 'z', deg: number): Bone => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a)
  return axis === 'x' ? [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0] : axis === 'y' ? [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0] : [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]
}
/** one after the other: the last one is done first, like (a (b (c point))) */
export const chain = (...l: Bone[]): Bone => { let m = l[0]!; for (let i = 1; i < l.length; i++) m = times(m, l[i]!); return m }
/** written out, because every bone of everybody goes through here several times in every picture */
const times = (a: Bone, b: Bone): Bone => [
  a[0] * b[0] + a[1] * b[4] + a[2] * b[8], a[0] * b[1] + a[1] * b[5] + a[2] * b[9], a[0] * b[2] + a[1] * b[6] + a[2] * b[10], a[0] * b[3] + a[1] * b[7] + a[2] * b[11] + a[3],
  a[4] * b[0] + a[5] * b[4] + a[6] * b[8], a[4] * b[1] + a[5] * b[5] + a[6] * b[9], a[4] * b[2] + a[5] * b[6] + a[6] * b[10], a[4] * b[3] + a[5] * b[7] + a[6] * b[11] + a[7],
  a[8] * b[0] + a[9] * b[4] + a[10] * b[8], a[8] * b[1] + a[9] * b[5] + a[10] * b[9], a[8] * b[2] + a[9] * b[6] + a[10] * b[10], a[8] * b[3] + a[9] * b[7] + a[10] * b[11] + a[11],
]
export const put = (m: Bone, p: V3): V3 => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]]
export const aim = (m: Bone, d: V3): V3 => [m[0] * d[0] + m[1] * d[1] + m[2] * d[2], m[4] * d[0] + m[5] * d[1] + m[6] * d[2], m[8] * d[0] + m[9] * d[1] + m[10] * d[2]]
/** b as somebody sees it who moves along with a (a isn't stretched): chain(a, inside(a, b)) is b */
export const inside = (a: Bone, b: Bone): Bone => [0, 1, 2].flatMap(r => [0, 1, 2, 3].map(c => [0, 4, 8].reduce((o, i) => o + a[i + r]! * (b[i + c]! - (c === 3 ? a[i + 3]! : 0)), 0))) as unknown as Bone
/** half way between two bones. Good for small differences, like a foot that lets go */
export const between = (a: Bone, b: Bone, t: number): Bone => a.map((x, i) => mix(x, b[i]!, t)) as Bone
/** a stick that hangs down from `from` and points at `to`; `front` says which way its front looks */
export const stick = (from: V3, to: V3, front: V3): Bone => { const y = unit(sub(from, to)), z = unit(cross(front, y)); return bone(cross(y, z), y, z, from) }
/** Two sticks of these lengths between a hip and a foot: where the knee is. `out` is the way it bends. */
export function knee(hip: V3, foot: V3, l1: number, l2: number, out: V3): V3 {
  const d = sub(foot, hip), l = clamp(long(d), Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3), e = unit(d), a = (l1 * l1 - l2 * l2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), side = unit(sub(out, [e[0] * dot(out, e), e[1] * dot(out, e), e[2] * dot(out, e)]))
  return add(add(hip, e, a), side, h)
}

// ---- the mesh
export interface Mark { /** the bone it hangs on */ bone: number; /** which thing it belongs to: where two things meet, the pen draws a line */ thing: number; /** how fat the line round it is, 0 none .. 7 the fattest (LINE in ink.ts) */ line: number; /** how big and round the body is here, in metres */ round: number; /** how its black gets drawn (INK in ink.ts) */ ink: number; /** a second bone that pulls on it too, and how hard (0..1): cloth and elbows bend softly. The body needs `soft: true` then */ also?: number; share?: number }

export class Flesh {
  private p: number[] = []; private n: number[] = []; private paper: number[] = []; private mark: number[] = []; private ink: number[] = []; private i: number[] = []; private both: number[] = []; private soft = false
  get tris(): number { return this.i.length / 3 }
  get points(): number { return this.p.length / 3 }
  /** paper: its place on the painted sheet, in metres of the picture that is drawn from the side */
  point(at: V3, looks: V3, paper: V2, m: Mark): number { this.p.push(...at); this.n.push(...unit(looks)); this.paper.push(...paper); this.mark.push(m.bone, m.thing, m.line, m.round); this.ink.push(m.ink); const k = m.share ?? 0; this.both.push(m.bone, m.also ?? m.bone, k); if (k > 0) this.soft = true; return this.points - 1 }
  /** A triangle always looks the way its corners say, however it was given: where feathers fold over each other nothing turns inside out */
  tri(a: number, b: number, c: number): void {
    const at = (i: number): V3 => [this.p[i * 3]!, this.p[i * 3 + 1]!, this.p[i * 3 + 2]!], n = cross(sub(at(b), at(a)), sub(at(c), at(a))), looks = [a, b, c].reduce((s, i) => s + n[0] * this.n[i * 3]! + n[1] * this.n[i * 3 + 1]! + n[2] * this.n[i * 3 + 2]!, 0)
    if (looks < 0) this.i.push(a, c, b); else this.i.push(a, b, c)
  }
  quad(a: number, b: number, c: number, d: number): void { this.tri(a, b, c); this.tri(a, c, d) }
  /** A skin over rows of points. Every row has the same number of points; `closed` rows end where they began (the point is given twice).
      It is lit like it is bent. A point can say for itself how it faces (looks), or the whole skin is lit like another one (like). */
  sheet(rows: { at: V3; paper: V2; mark: Mark; looks?: V3 }[][], o: { back?: boolean; like?: V3[][] } = {}): number[][] {
    const at = (j: number, k: number): V3 => { const r = clamp(j, 0, rows.length - 1), c = clamp(k, 0, rows[0]!.length - 1); return o.like?.[r]?.[c] ?? rows[r]![c]!.at }, closed = long(sub(at(1, 0), at(1, rows[0]!.length - 1))) < 1e-6, w = rows[0]!.length - 1
    const ids = rows.map((r, j) => r.map((q, k) => {
      const l = closed && k === 0 ? w - 1 : k - 1, m = closed && k === w ? 1 : k + 1, side = sub(at(j, m), at(j, l)); let n = cross(sub(at(j + 1, k), at(j - 1, k)), side); if (long(n) < 1e-7) n = cross(sub(at(j + 1, k), at(j, k)), side)
      return this.point(q.at, q.looks ?? (o.back ? [-n[0], -n[1], -n[2]] : n), q.paper, q.mark)
    }))
    for (let j = 0; j + 1 < rows.length; j++) for (let k = 0; k < w; k++) { const [a, b, c, d] = [ids[j]![k]!, ids[j + 1]![k]!, ids[j + 1]![k + 1]!, ids[j]![k + 1]!]; this.quad(a, b, c, d) }
    return ids
  }
  /** everything the graphics chip needs. aHang: bone, thing, line, roundness */
  geometry(): BufferGeometry {
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new Float32BufferAttribute(this.n, 3)); g.setAttribute('aPaper', new Float32BufferAttribute(this.paper, 2)); g.setAttribute('aHang', new Float32BufferAttribute(this.mark, 4)); g.setAttribute('aInk', new Float32BufferAttribute(this.ink, 1)); g.setIndex(this.i)
    if (this.soft) { const n = this.points, on = new Float32Array(n * 4), hold = new Float32Array(n * 4); for (let i = 0; i < n; i++) { on[i * 4] = this.both[i * 3]!; on[i * 4 + 1] = this.both[i * 3 + 1]!; hold[i * 4] = 1 - this.both[i * 3 + 2]!; hold[i * 4 + 1] = this.both[i * 3 + 2]! } g.setAttribute('aBones', new Float32BufferAttribute(on, 4)); g.setAttribute('aHold', new Float32BufferAttribute(hold, 4)) }
    return g
  }
}

/** a smooth line through these rows of numbers, asked at t = 0 .. rows - 1 */
export function through(rows: number[][], t: number): number[] {
  const i = Math.min(rows.length - 2, Math.max(0, Math.floor(t))), f = t - i, g = (k: number) => rows[clamp(k, 0, rows.length - 1)]!, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]
  return b.map((_, q) => 0.5 * (2 * b[q]! + (c[q]! - a[q]!) * f + (2 * a[q]! - 5 * b[q]! + 4 * c[q]! - d[q]!) * f * f + (3 * b[q]! - a[q]! - 3 * c[q]! + d[q]!) * f * f * f))
}
