/**
 * Skeletons. Every bone keeps a turn (a quaternion) and the place its joint is in, both in the
 * person's own space, and writes one matrix that carries the skin from the bind pose to now.
 * In the bind pose no bone is turned, so a joint's place now is simply its parent's matrix
 * applied to the place it has in the bind pose.
 */
import { DataTexture, FloatType, NearestFilter, RGBAFormat } from 'three'
import { FACE_AT, FOLK_BONES, ROW } from '../../render/folk'
import type { V3 } from './skin'

/** Bones that come in pairs: the left one (+x), then the right one. */
export const B = {
  hips: 0, belly: 1, chest: 2, neck: 3, head: 4, clav: 5, arm: 7, shoulder: 9, fore: 11, elbow: 13, hand: 15,
  /** eight for each hand: thumb, then three fingers, two bones each */
  finger: 17, thigh: 33, shin: 35, knee: 37, foot: 39,
  /** eight round the waist, the first in front, then towards the left */
  skirt: 41, tailA: 49, tailB: 52, hat: 55, beard: 56, apron: 58, prop: 59,
  /** whoever sits on a shoulder: body, head, tail, end of the tail */
  pet: 61,
  /** something that hangs from a hand, and a wheel in the right hand */
  dangle: 65, wheel: 66,
  /** the lower half of a skirt: eight more hinges, halfway down */
  hem: 68,
} as const
export const USED = 76

export type Quat = [number, number, number, number]
export const qmul = (a: Quat, b: Quat): Quat => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]
export const qaxis = (x: number, y: number, z: number, a: number): Quat => { const s = Math.sin(a / 2) / (Math.hypot(x, y, z) || 1); return [x * s, y * s, z * s, Math.cos(a / 2)] }
/** Nod (x), then turn (y), then lean (z), the last one first. */
export const qeuler = (x: number, y: number, z: number): Quat => { const a = Math.cos(x / 2), b = Math.sin(x / 2), c = Math.cos(y / 2), d = Math.sin(y / 2), e = Math.cos(z / 2), f = Math.sin(z / 2); return qmul(qmul([0, d, 0, c], [b, 0, 0, a]), [0, 0, f, e]) }
export const qinv = (q: Quat): Quat => [-q[0], -q[1], -q[2], q[3]]
export const qunit = (q: Quat): Quat => { const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1; return [q[0] / l, q[1] / l, q[2] / l, q[3] / l] }
/** Part of the way from a to b. */
export const qmix = (a: Quat, b: Quat, t: number): Quat => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -t : t, k = 1 - t; return qunit([a[0] * k + b[0] * s, a[1] * k + b[1] * s, a[2] * k + b[2] * s, a[3] * k + b[3] * s]) }
export const qrot = (q: Quat, v: V3): V3 => { const [x, y, z, w] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx] }
/** The shortest turn that takes direction a to direction b. */
export const qto = (a: V3, b: V3): Quat => {
  const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; if (d < -0.9999) return Math.abs(a[0]) < 0.9 ? qaxis(0, -a[2], a[1], Math.PI) : qaxis(a[2], 0, -a[0], Math.PI)
  return qunit([a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0], 1 + d])
}
/** The turn whose columns are these three axes. */
export const qaxes = (x: V3, y: V3, z: V3): Quat => {
  const t = x[0] + y[1] + z[2]
  if (t > 0) { const s = Math.sqrt(t + 1) * 2; return [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4] }
  if (x[0] > y[1] && x[0] > z[2]) { const s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2; return [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s] }
  if (y[1] > z[2]) { const s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2; return [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s] }
  const s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2; return [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s]
}
export const NONE: Quat = [0, 0, 0, 1]

/** Everybody's rows side by side in one texture. */
export class Rows {
  readonly data: Float32Array
  readonly tex: DataTexture
  private free: number[] = []; private used = 0
  constructor(readonly most = 72) {
    this.data = new Float32Array(ROW * 4 * most)
    this.tex = new DataTexture(this.data, ROW, most, RGBAFormat, FloatType); this.tex.minFilter = this.tex.magFilter = NearestFilter; this.tex.needsUpdate = true
  }
  take(): number { const r = this.free.pop() ?? this.used++; if (r >= this.most) throw new Error('too many people'); this.data.fill(0, r * ROW * 4, (r + 1) * ROW * 4); return r }
  give(r: number): void { this.free.push(r) }
  /** This row changed: only it goes to the card. */
  send(r: number): void { this.tex.addUpdateRange(r * ROW * 4, ROW * 4); this.tex.needsUpdate = true }
}

export class Rig {
  /** where every joint is in the bind pose */
  readonly at: V3[] = Array.from({ length: USED }, () => [0, 0, 0] as V3)
  readonly q: Quat[] = Array.from({ length: USED }, () => [0, 0, 0, 1] as Quat)
  private m: Float32Array
  private o: number
  constructor(readonly rows: Rows, readonly row: number) { this.m = rows.data; this.o = row * ROW * 4 }

  /** Turn a bone and put its joint somewhere, with a stretch along each of its own axes if you like. */
  set(i: number, q: Quat, p: V3, s?: V3): void {
    this.q[i] = q
    const [x, y, z, w] = q, a = this.at[i]!, o = this.o + (4 + i * 3) * 4, M = this.m, sx = s?.[0] ?? 1, sy = s?.[1] ?? 1, sz = s?.[2] ?? 1
    const r = [(1 - 2 * (y * y + z * z)) * sx, 2 * (x * y - z * w) * sy, 2 * (x * z + y * w) * sz, 2 * (x * y + z * w) * sx, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z - x * w) * sz, 2 * (x * z - y * w) * sx, 2 * (y * z + x * w) * sy, (1 - 2 * (x * x + y * y)) * sz]
    for (let k = 0; k < 3; k++) { M[o + k * 4] = r[k * 3]!; M[o + k * 4 + 1] = r[k * 3 + 1]!; M[o + k * 4 + 2] = r[k * 3 + 2]!; M[o + k * 4 + 3] = p[k]! - r[k * 3]! * a[0] - r[k * 3 + 1]! * a[1] - r[k * 3 + 2]! * a[2] }
  }
  /** A bone on another one: turned by `turn` from it, its joint moved by `off` in the parent's own directions. */
  hang(i: number, parent: number, turn: Quat = NONE, off?: V3, s?: V3): void { const a = this.at[i]!; this.set(i, qmul(this.q[parent]!, turn), this.apply(parent, off ? [a[0] + off[0], a[1] + off[1], a[2] + off[2]] : a), s) }
  /** Where a point of the bind pose is now, if this bone alone holds it. */
  apply(i: number, v: V3): V3 { const M = this.m, o = this.o + (4 + i * 3) * 4; return [0, 4, 8].map(k => M[o + k]! * v[0] + M[o + k + 1]! * v[1] + M[o + k + 2]! * v[2] + M[o + k + 3]!) as V3 }
  joint(i: number): V3 { return this.apply(i, this.at[i]!) }

  /** Where the whole person stands. */
  root(p: V3, yaw: number, sx: number, sy: number, zone: number, seed: number): void {
    const M = this.m, o = this.o, c = Math.cos(yaw), s = Math.sin(yaw)
    M.set([c * sx, 0, s * sx, p[0], 0, sy, 0, p[1], -s * sx, 0, c * sx, p[2], zone, seed, 0, 0], o)
  }
  /** One of the twelve texels the face is drawn from. */
  face(i: number, a: number, b: number, c: number, d: number): void { this.m.set([a, b, c, d], this.o + (FACE_AT + i) * 4) }
  send(): void { this.rows.send(this.row) }
}
if (USED > FOLK_BONES) throw new Error('too many bones')
