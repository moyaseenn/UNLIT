/**
 * What moths are modelled with: tubes, eggs, strips of fur, wings and feelers,
 * all in one mesh that bends with a small skeleton. Anything with an outline is
 * put in twice, once as itself and once as the dark copy behind it (`light.ts`).
 */
import { BufferAttribute, BufferGeometry, Matrix4, Quaternion, Vector3 } from 'three'
import { TAU, clamp, mix, type P2 } from './curve'
import { FUR, SKIN, WING } from './light'
import { TUFTS, type WingSheet } from './sheet'
import type { Side } from './wings'

export type V3 = [number, number, number]
export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
export const mix3 = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]

/** Which joints pull at a point, and how hard. They add up to one. */
export type Pull = [joint: number, weight: number][]
export const between = (a: number, b: number, t: number): Pull => (t <= 0 ? [[a, 1]] : t >= 1 ? [[b, 1]] : [[a, 1 - t], [b, t]])
export interface Point { p: V3; n?: V3; uv?: P2; pull: Pull }

// ---------------------------------------------------------------- the skeleton
export interface Joint { name: string; from: string | null; at: V3 }
export class Rig {
  readonly names = new Map<string, number>()
  readonly turn: Quaternion[]; readonly move: Vector3[]; readonly size: Vector3[]; readonly world: Matrix4[]
  private up: number[]; private step: Vector3[]
  constructor(readonly joints: Joint[]) {
    joints.forEach((j, i) => this.names.set(j.name, i))
    this.up = joints.map(j => (j.from === null ? -1 : this.of(j.from)))
    this.step = joints.map((j, i) => new Vector3(...j.at).sub(new Vector3(...(this.up[i]! < 0 ? [0, 0, 0] as V3 : joints[this.up[i]!]!.at))))
    this.turn = joints.map(() => new Quaternion()); this.move = joints.map(() => new Vector3()); this.size = joints.map(() => new Vector3(1, 1, 1)); this.world = joints.map(() => new Matrix4())
  }
  of(name: string): number { const i = this.names.get(name); if (i === undefined) throw new Error('no joint called ' + name); return i }
  /** From the turns of all joints to what the shader wants: three rows for each. */
  send(out: Float32Array): void {
    const at = new Vector3(), m = new Matrix4()
    this.joints.forEach((j, i) => {
      m.compose(at.copy(this.step[i]!).add(this.move[i]!), this.turn[i]!, this.size[i]!)
      const w = this.world[i]!
      if (this.up[i]! < 0) w.copy(m); else w.multiplyMatrices(this.world[this.up[i]!]!, m)
      const e = w.elements, [x, y, z] = j.at
      for (let r = 0; r < 3; r++) out.set([e[r]!, e[r + 4]!, e[r + 8]!, e[r + 12]! - (e[r]! * x + e[r + 4]! * y + e[r + 8]! * z)], i * 12 + r * 4)
    })
  }
}

// ---------------------------------------------------------------- the mesh
export class Clay {
  private pos: number[] = []; private nor: number[] = []; private uvs: number[] = []; private bone: number[] = []; private weight: number[] = []; private part: number[] = []; private note: number[] = []; private idx: number[] = []
  private kind = SKIN; private paint = 0; private paint2 = 0; private line = 128; private strip = 0; private tone = 127
  /** What comes next is made of this. `line` is how heavy its outline is, 0 for none; `tone` a step darker (-1) or lighter (1). */
  of(kind: number, paint: number, o: { second?: number; line?: number; strip?: number; tone?: number } = {}): this {
    this.kind = kind; this.paint = paint; this.paint2 = o.second ?? paint; this.line = Math.round((o.line ?? 1) * 128); this.strip = o.strip ?? 0; this.tone = Math.round(127 + (o.tone ?? 0) * 127); return this
  }
  private put(v: Point, n: V3, copy: boolean): number {
    const i = this.pos.length / 3, w = [...v.pull].filter(x => x[1] > 0.004).sort((a, b) => b[1] - a[1]).slice(0, 4), all = w.reduce((a, x) => a + x[1], 0)
    this.pos.push(...v.p); this.nor.push(...n); this.uvs.push(...(v.uv ?? [0, 0]))
    const share = w.map(x => Math.floor((x[1] / all) * 255)); share[0]! += 255 - share.reduce((a, b) => a + b, 0)
    for (let k = 0; k < 4; k++) { this.bone.push(w[k]?.[0] ?? 0); this.weight.push(share[k] ?? 0) }
    this.part.push(this.kind, this.paint, this.paint2, this.line || 128); this.note.push(copy ? 1 : 0, this.strip, this.tone, 0)
    return i
  }
  /** A net of points, rows and columns, made into cloth. `closed` joins the last column to the first. */
  net(rows: Point[][], closed = false): this {
    const R = rows.length, C = rows[0]!.length
    const normal = (r: number, c: number): V3 => {
      if (rows[r]![c]!.n) return rows[r]![c]!.n!
      const col = (k: number): number => (closed ? (k + C) % C : clamp(k, 0, C - 1)), a = rows[Math.min(R - 1, r + 1)]![c]!.p, b = rows[Math.max(0, r - 1)]![c]!.p
      return unit(cross(sub(rows[r]![col(c + 1)]!.p, rows[r]![col(c - 1)]!.p), sub(a, b)))
    }
    for (const copy of this.line ? [false, true] : [false]) {
      const at = rows.map((row, r) => row.map((v, c) => this.put(v, normal(r, c), copy)))
      for (let r = 0; r + 1 < R; r++) for (let c = 0; c < (closed ? C : C - 1); c++) {
        const d = (c + 1) % C, q = [at[r]![c]!, at[r]![d]!, at[r + 1]![d]!, at[r + 1]![c]!]
        const same = (a: number, b: number): boolean => Math.hypot(...sub(this.pos.slice(a * 3, a * 3 + 3) as V3, this.pos.slice(b * 3, b * 3 + 3) as V3)) < 1e-5
        if (!same(q[0]!, q[1]!)) this.idx.push(q[0]!, q[1]!, q[2]!)
        if (!same(q[2]!, q[3]!)) this.idx.push(q[0]!, q[2]!, q[3]!)
      }
    }
    return this
  }
  /** A round thing along a line: a leg, a stalk, a tongue. */
  tube(spine: { p: V3; r: number; pull: Pull }[], sides = 5): this {
    let side: V3 = [0, 0, 0]
    return this.net(spine.map((s, i) => {
      const go = unit(sub(spine[Math.min(spine.length - 1, i + 1)]!.p, spine[Math.max(0, i - 1)]!.p)), ref: V3 = i ? side : Math.abs(go[1]) < 0.8 ? [0, 1, 0] : [1, 0, 0]
      side = unit(sub(ref, go.map(x => x * (ref[0] * go[0] + ref[1] * go[1] + ref[2] * go[2])) as V3)); const up = cross(go, side)
      return Array.from({ length: sides }, (_, k) => { const a = (k / sides) * TAU, n = add(side.map(x => x * Math.cos(a)) as V3, up, Math.sin(a)); return { p: add(s.p, n, s.r), n, pull: s.pull, uv: [k / sides, i / (spine.length - 1)] as P2 } })
    }), true)
  }
  /** One wing. `lift` is how high each spot lies, `pull` which joints it follows. `left` turns it into its mirror. */
  wing(sheet: WingSheet, side: Side, left: boolean, fine: [number, number], lift: (out: number, round: number) => number, pull: (out: number, round: number) => Pull, paint: number): this {
    const s = left ? -1 : 1
    this.of(WING, paint)
    return this.net(sheet.wings[side].net(fine[0], fine[1], 0.028).map(row => row.map(({ p, out, round }) => ({ p: [s * p[0], lift(out, round), p[1]] as V3, uv: sheet.uv(side, p), pull: pull(out, round) }))).map(row => (left ? row : [...row].reverse())))
  }

  build(): BufferGeometry {
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(this.pos), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(this.nor), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(this.uvs), 2))
    g.setAttribute('aBone', new BufferAttribute(new Uint8Array(this.bone), 4)); g.setAttribute('aWeight', new BufferAttribute(new Uint8Array(this.weight), 4, true))
    g.setAttribute('aPart', new BufferAttribute(new Uint8Array(this.part), 4)); g.setAttribute('aNote', new BufferAttribute(new Uint8Array(this.note), 4)); g.setIndex(this.idx)
    return g
  }
  get triangles(): number { return this.idx.length / 3 }
}

// ---------------------------------------------------------------- a body with fur on it
/** One slice of a body: where its middle is, half its width and height, and how far along it lies. */
export interface Hoop { k: number; p: V3; w: number; h: number; pull: Pull }
export interface Fur {
  /** where it grows, and how long it is */
  k: number; long: number
  /** how many tufts go round, how many pieces of cloth carry them, and which strip they come from */
  n: number; parts: number; strip: number
  /** how far the tips stand off, 0 to 1 */
  lift?: number
  /** only a piece of the way round: 0 is the right side, a quarter turn is the back */
  from?: number; to?: number
  /** longer or shorter on some sides */
  grow?: (a: number) => number
  push?: number; shift?: number; pull?: Pull
}
/** A long soft body along a line, from its head end to its tail. */
export class Trunk {
  constructor(readonly hoops: Hoop[], private back: V3 = [0, 1, 0]) {}
  slice(k: number): Hoop {
    const H = this.hoops; let i = 0
    while (i + 2 < H.length && H[i + 1]!.k < k) i++
    const a = H[Math.max(0, i - 1)]!, b = H[i]!, c = H[i + 1]!, d = H[Math.min(H.length - 1, i + 2)]!, t = clamp((k - b.k) / (c.k - b.k + 1e-9))
    const soft = (p: number, q: number, r: number, u: number): number => 0.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - u) * t * t + (3 * q - p - 3 * r + u) * t * t * t)
    const pull = new Map<number, number>(); for (const [h, w] of [[b, 1 - t], [c, t]] as const) for (const [j, x] of h.pull) pull.set(j, (pull.get(j) ?? 0) + x * w)
    return { k, p: [0, 1, 2].map(n => soft(a.p[n]!, b.p[n]!, c.p[n]!, d.p[n]!)) as V3, w: Math.max(0, soft(a.w, b.w, c.w, d.w)), h: Math.max(0, soft(a.h, b.h, c.h, d.h)), pull: [...pull] }
  }
  /** The skin at a place along the body and an angle round it. */
  at(k: number, a: number): { p: V3; n: V3; go: V3; pull: Pull } {
    const H = this.hoops, lo = H[0]!.k, hi = H[H.length - 1]!.k, e = (hi - lo) * 0.02, r = this.slice(clamp(k, lo, hi)), f = this.slice(clamp(k - e, lo, hi)), b = this.slice(clamp(k + e, lo, hi))
    const go = unit(sub(b.p, f.p)), side = unit(cross(go, this.back)), up = cross(side, go), C = Math.cos(a), S = Math.sin(a), slim = (f.w + f.h - b.w - b.h) / (2 * Math.max(1e-6, Math.hypot(...sub(b.p, f.p))))
    const n = unit(add(add(side.map(x => (x * C) / Math.max(0.02, r.w)) as V3, up, S / Math.max(0.02, r.h)), go, slim / Math.max(0.02, (r.w + r.h) / 2)))
    return { p: add(add(r.p, side, C * r.w), up, S * r.h), n, go, pull: r.pull }
  }
  core(clay: Clay, ks: number[], sides: number): void {
    clay.net(ks.map(k => Array.from({ length: sides }, (_, i) => { const q = this.at(k, (i / sides) * TAU); return { p: q.p, n: q.n, pull: q.pull, uv: [i / sides, k] as P2 } })), true)
  }
  /** One row of fur round the body. It lies towards the tail and lifts off at its tips. */
  fur(clay: Clay, o: Fur): void {
    const { k, long, n, strip, parts, lift = 0.35, from = 0, to = TAU, grow = () => 1, push = 0.004, shift = k * 3.7 } = o, tufts = n / TUFTS[strip as 0 | 1 | 2 | 3], end = this.hoops[this.hoops.length - 1]!.k
    clay.net([0, 0.5, 1].map(v => Array.from({ length: parts + 1 }, (_, i) => {
      const a = from + ((to - from) * i) / parts, L = long * grow(a), q = this.at(k, a), low = this.at(Math.min(end, k + L * v * 0.92), a), lying = Math.sqrt(Math.max(0.08, 1 - lift * lift * 0.85))
      // the fur follows the body it lies on, but not all the way: hair is a little stiff
      const straight = add(q.p, q.go, L * v * lying), p = add(mix3(straight, add(low.p, q.go, L * v * (lying - 0.92)), 0.62), q.n, lift * L * v * (1.15 - 0.15 * v) + push)
      return { p, n: unit(add(q.n, q.go, -lift * 0.4)), pull: o.pull ?? q.pull, uv: [shift + (i / parts) * tufts, v] as P2 }
    })))
  }
}
export { FUR, SKIN }
