/**
 * Somebody from the town in the painted world. people.ts draws a person in pieces, each in the space of the bone it
 * hangs on. Here the pieces become one body for the town's painter (render/paint/body.ts): cloth, leather and skin
 * come from the same painted strips as the houses, the same pen draws round it, and big black shapes lie where it
 * turns away from the lamp.
 */
import { BufferAttribute, BufferGeometry, Vector3, type Matrix4, type Mesh, type PerspectiveCamera } from 'three'
import type { Ink } from '../render/ink'
import { Body } from '../render/paint/body'
import { Pen, type Sink, type V2, type V3 } from './pen'

/** Which part of somebody a piece belongs to. Two parts meet in a line. One with a half grows out of its neighbour: there is a line only where it hangs in front of it. */
export const PART = { trunk: 0, head: 1, hair: 2, armL: 3.5, armR: 4.5, legL: 5.5, legR: 6.5, thing: 7 } as const
/** How black lies on it (aInk in body.ts): with brush strokes on something round, calm on a head, along a limb, in long waves on cloth, never on hands and faces. */
export const DARK = { round: 0, calm: 1, small: 2, limb: 3, cloth: 4, never: 9 } as const
/** From this corner of the drawing on, everything hangs on `bone`, belongs to `part`, and has a line this fat (0 none, 4 normal, 7 fat). */
export interface Piece { from: number; bone: number; part: number; dark: number; line: number }

/** A pen that turns things rounder. The painted light lies in hard steps, and on a coarse shape its border would have corners. */
export class RoundPen extends Pen {
  override lathe(prof: V2[], seg = 20, o: Parameters<Pen['lathe']>[2] = {}): void {
    const wide = Math.max(...prof.map(q => q[0])); super.lathe(rounder(prof, o.soft ?? 0.8, 0.04 + wide * 0.4), Math.max(seg, Math.min(32, Math.round(9 + wide * 95))), o)
  }
}
/** The same outline with more points on its bends. Corners stay corners (soft: up to which cosine it counts as a bend), and no piece is longer than `most`. */
function rounder(prof: V2[], soft: number, most: number): V2[] {
  const way = prof.slice(1).map((q, i): V2 => { const d: V2 = [q[0] - prof[i]![0], q[1] - prof[i]![1]], m = Math.hypot(...d) || 1; return [d[0] / m, d[1] / m] })
  const along = (i: number, own: number): V2 => { const a = way[i - 1], b = way[i], w = way[own]!; if (!a || !b || a[0] * b[0] + a[1] * b[1] < soft) return w; const m = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1; return [(a[0] + b[0]) / m, (a[1] + b[1]) / m] }
  return prof.flatMap((q, i): V2[] => {
    const to = prof[i + 1]; if (!to) return [q]
    const long = Math.hypot(to[0] - q[0], to[1] - q[1]), n = Math.min(4, Math.ceil(long / most)), a = along(i, i), b = along(i + 1, i)
    return Array.from({ length: n }, (_, k): V2 => { const t = k / n, h = 2 * t ** 3 - 3 * t ** 2 + 1, g = t ** 3 - 2 * t ** 2 + t, e = t ** 3 - t ** 2; return [0, 1].map(d => Math.max(d ? -9 : 0, h * q[d]! + g * long * a[d]! + (1 - h) * to[d]! + e * long * b[d]!)) as V2 })
  })
}

/** The drawing in the words of body.ts. */
function geometry(sink: Sink, pieces: Piece[]): BufferGeometry {
  const n = sink.count, g = new BufferGeometry(), put = (name: string, a: Float32Array | Int8Array, size: number, whole = false) => g.setAttribute(name, new BufferAttribute(a, size, whole))
  const hang = new Float32Array(n * 4), dark = new Float32Array(n), coat = new Float32Array(n * 2)
  for (let i = 0, k = 0; i < n;) {
    while (pieces[k + 1] && pieces[k + 1]!.from <= i) k++
    // one ball, one sleeve, one button after the other: they have the same number from the pen
    const end = pieces[k + 1]?.from ?? n, id = sink.a[i * 4 + 2]; let to = i; while (to < end && sink.a[to * 4 + 2] === id) to++
    const q = pieces[k]!, round = roundOf(sink, i, to)
    for (; i < to; i++) { hang.set([q.bone, q.part, q.line, round], i * 4); dark[i] = q.dark; coat.set([sink.a[i * 4]!, sink.a[i * 4 + 3]!], i * 2) }
  }
  put('position', new Float32Array(sink.p), 3); put('normal', new Int8Array(sink.n), 4, true); put('aPaper', new Float32Array(sink.t), 2)
  put('aHang', hang, 4); put('aInk', dark, 1); put('aPaint', coat, 2); g.setIndex(sink.i); return g
}
/** How round a piece is, in metres: half of its second smallest side. A sleeve gives its thickness, a ball its radius. */
function roundOf(sink: Sink, from: number, to: number): number {
  const lo = [9, 9, 9], hi = [-9, -9, -9]
  for (let i = from * 3; i < to * 3; i++) { const v = sink.p[i]!, d = i % 3; if (v < lo[d]!) lo[d] = v; if (v > hi[d]!) hi[d] = v }
  return Math.max(0.012, hi.map((h, d) => h - lo[d]!).sort((a, b) => a - b)[1]! / 2)
}

/** The town shares three sets of numbers, so that two neighbours who overlap still get a line between them (what lives has 200 to 255, eight each: ours 200 and 208, cat 240, gull 248). */
let next = 0
const MIDDLE = new Vector3()

export class Dressed {
  private body: Body
  /** the first of its numbers. Their head and hands take the same ones */
  readonly number: number
  constructor(ink: Ink, sink: Sink, pieces: Piece[], bones: number) {
    const joints: V3[] = Array.from({ length: bones }, () => [0, 0, 0]) // every piece is drawn round its own joint
    this.number = 216 + (next++ % 3) * 8; this.body = new Body(ink, geometry(sink, pieces), { bones, joints, number: this.number, dial: 0.12 })
  }
  get mesh(): Mesh { return this.body.mesh }
  pose(bones: readonly Matrix4[]): void { this.body.pose(bones) }
  /** s and back: where they stand, in metres along the street and back from its front edge. */
  light(at: Vector3, tall: number, where: { time: number; zone: number; camera: PerspectiveCamera; s: number; back: number }): void {
    this.body.light({ at: MIDDLE.set(at.x, at.y + tall / 2, at.z), time: where.time, zone: where.zone, camera: where.camera, s: where.s, z: where.back, ground: at.y })
  }
  dispose(): void { this.body.mesh.geometry.dispose(); this.body.mesh.removeFromParent(); this.body.dispose() }
}
