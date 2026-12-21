/**
 * Moths by the hundred, for the night they come for the words. Each one is a
 * scrap of folded paper somewhere in one long stream through the air.
 * `Theft` is what they came for: the letters of a sign, taken off one by one.
 */
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Mesh, Vector3, type RawShaderMaterial } from 'three'
import { MAT, PAT } from './palette'
import { rng } from './pen'

/** corners of one moth: two scalloped wings, and a body */
const WING = [[0.02, 0.1], [0.16, 0.36], [0.42, 0.52], [0.63, 0.46], [0.6, 0.2], [0.42, 0.04], [0.5, -0.16], [0.36, -0.38], [0.16, -0.34]] as const
const W = WING.length, V = 2 * W + 4
const BODY = [[0, 0.3], [0.07, 0], [0, -0.36], [-0.07, 0]] as const
const STEPS = 72

interface Moth { late: number; x: number; y: number; z: number; size: number; beat: number; turn: number }

export class Swarm {
  readonly mesh: Mesh
  /** seconds since they set out. Below zero nobody is flying. */
  age = -1
  private pos: Float32Array
  private nor: Int8Array
  private moths: Moth[]
  private way: Vector3[] = []
  seconds = 1

  constructor(mat: RawShaderMaterial, n = 230, seed = 77) {
    const r = rng(seed), count = n * V, g = new BufferGeometry(), idx: number[] = []
    this.pos = new Float32Array(count * 3); this.nor = new Int8Array(count * 4)
    const a = new Uint8Array(count * 4), b = new Uint8Array(count * 4), s = new Float32Array(count * 3).fill(-999)
    this.moths = Array.from({ length: n }, () => ({ late: Math.pow(r(), 0.8), x: r() + r() - 1, y: r() + r() - 1, z: r() * 2 - 1, size: 0.7 + Math.pow(r(), 2.2) * 2.1, beat: 9 + r() * 7, turn: r() * 6.28 }))
    this.moths.forEach((_, m) => {
      const o = m * V
      for (let i = 0; i < V; i++) { a.set([MAT[i < 2 * W ? 'moth' : 'ink']!, 0, 60 + (m % 90) * 2 + (i < 2 * W ? 0 : 1), i < 2 * W ? 0 : PAT.ink], (o + i) * 4); b.set([MAT.moth!, 0, 0, 0], (o + i) * 4) }
      for (const w of [0, W]) for (let i = 1; i + 1 < W; i++) idx.push(o + w, o + w + i, o + w + i + 1)
      idx.push(o + 2 * W, o + 2 * W + 1, o + 2 * W + 2, o + 2 * W, o + 2 * W + 2, o + 2 * W + 3)
    })
    g.setAttribute('position', new BufferAttribute(this.pos, 3)); g.setAttribute('normal', new BufferAttribute(this.nor, 4, true))
    g.setAttribute('aA', new BufferAttribute(a, 4)); g.setAttribute('aB', new BufferAttribute(b, 4))
    g.setAttribute('aUV', new BufferAttribute(new Float32Array(count * 2), 2)); g.setAttribute('aS', new BufferAttribute(s, 3)); g.setIndex(idx)
    this.mesh = new Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.visible = false
  }

  /** They come along these points, the first one far away, the last one past whoever is watching. */
  fly(through: Vector3[], seconds: number): void {
    this.way = new CatmullRomCurve3(through).getPoints(STEPS); this.seconds = seconds; this.age = 0; this.mesh.visible = true
  }
  /** Where the middle of the stream is at a moment, 0 to 1. */
  at(u: number, out: Vector3): Vector3 {
    const k = Math.max(0, Math.min(STEPS - 0.001, u * STEPS)), i = Math.floor(k)
    return out.lerpVectors(this.way[i]!, this.way[i + 1]!, k - i)
  }

  update(dt: number, right: Vector3, up: Vector3, out: Vector3): void {
    if (this.age < 0) return
    this.age += dt
    const T = this.seconds, c = new Vector3(), last = this.age > T * 1.7
    this.moths.forEach((m, i) => {
      const o = i * V, u = (this.age - m.late * T * 0.7) / T
      if (u <= 0 || u >= 1) { for (let k = 0; k < V; k++) this.pos.set([0, -900, 0], (o + k) * 3); return }
      // the stream is narrow over the sea and opens where the light is
      const wide = 5 + 12 * Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.62), t = this.age + m.turn
      this.at(u, c).addScaledVector(right, m.x * wide + Math.sin(t * 2.3) * 1.1).addScaledVector(up, m.y * wide * 0.55 + Math.sin(t * 3.1 + m.turn) * 0.9).addScaledVector(out, m.z * wide * 0.5)
      const flap = Math.abs(Math.sin(this.age * m.beat + m.turn)), tilt = Math.sin(t * 1.9) * 0.7, C = Math.cos(tilt), S = Math.sin(tilt)
      for (let k = 0; k < V; k++) {
        const wing = k < 2 * W, [px, py] = wing ? WING[k % W]! : BODY[k - 2 * W]!, x = (k < W ? 1 : wing ? -1 : 1) * px * (wing ? 0.2 + 0.8 * flap : 1), y = py + (wing ? (1 - flap) * px * 0.6 : 0)
        const a = (x * C - y * S) * m.size, b = (x * S + y * C) * m.size, q = (o + k) * 3
        this.pos[q] = c.x + right.x * a + up.x * b; this.pos[q + 1] = c.y + right.y * a + up.y * b; this.pos[q + 2] = c.z + right.z * a + up.z * b + (wing ? 0 : out.z * 0.02)
        this.nor[(o + k) * 4] = out.x * 127; this.nor[(o + k) * 4 + 1] = out.y * 127; this.nor[(o + k) * 4 + 2] = out.z * 127
      }
    })
    const g = this.mesh.geometry; g.getAttribute('position').needsUpdate = true; g.getAttribute('normal').needsUpdate = true
    if (last) { this.age = -1; this.mesh.visible = false }
  }
}

/** One sign losing its letters, and getting them back. Works on any mesh made of letter quads. */
export class Theft {
  private home: Float32Array
  private list: { at: number; mid: Vector3; spin: number; drift: Vector3 }[] = []
  private age = 0
  /** 1 while they fly away, -1 while they come home, 0 at rest */
  private way: 1 | -1 | 0 = 0

  constructor(private mesh: Mesh, seed = 3) {
    this.home = (mesh.geometry.getAttribute('position').array as Float32Array).slice()
    const r = rng(seed), n = this.home.length / 12
    for (let i = 0; i < n; i++) {
      const mid = new Vector3(); for (let k = 0; k < 4; k++) mid.add(new Vector3(...(this.home.slice((i * 4 + k) * 3, (i * 4 + k) * 3 + 3) as unknown as [number, number, number])))
      this.list.push({ at: (i / Math.max(1, n)) * 0.9 + r() * 0.3, mid: mid.multiplyScalar(0.25), spin: (r() - 0.5) * 7, drift: new Vector3(r() - 0.5, r() * 0.6 + 0.3, r() - 0.5) })
    }
  }
  take(): void { this.way = 1; this.age = 0 }
  giveBack(): void { this.way = -1; this.age = 0 }
  /** `to` is where the stream is: letters go after it. */
  update(dt: number, to: Vector3, right: Vector3, up: Vector3): void {
    if (!this.way) return
    this.age += dt
    const pos = this.mesh.geometry.getAttribute('position'), P = pos.array as Float32Array, v = new Vector3(), go = new Vector3()
    let moving = false
    this.list.forEach((l, i) => {
      const t = Math.max(0, this.age - l.at), u = this.way > 0 ? t / 2.4 : 1 - Math.min(1, t / 0.55)
      if (this.way > 0 ? u < 1 : u > 0) moving = true
      const e = Math.max(0, Math.min(1, u)), far = e * e, turn = l.spin * (this.way > 0 ? far : e * 0.25), C = Math.cos(turn), S = Math.sin(turn), size = this.way > 0 ? 1 - 0.75 * far : 1 - e
      go.copy(l.mid)
      if (this.way > 0) go.lerp(to, far * 0.9).addScaledVector(l.drift, Math.sin(e * Math.PI) * 5).addScaledVector(up, Math.min(1, t * 3) * 0.25)
      else go.addScaledVector(up, e * 0.5)
      for (let k = 0; k < 4; k++) {
        const q = (i * 4 + k) * 3
        v.set(this.home[q]! - l.mid.x, this.home[q + 1]! - l.mid.y, this.home[q + 2]! - l.mid.z)
        const x = v.dot(right), y = v.dot(up); v.copy(go).addScaledVector(right, (x * C - y * S) * size).addScaledVector(up, (x * S + y * C) * size)
        if (u <= 0) { P[q] = this.home[q]!; P[q + 1] = this.home[q + 1]!; P[q + 2] = this.home[q + 2]! } else if (this.way > 0 && u >= 1) P[q + 1] = -900
        else { P[q] = v.x; P[q + 1] = v.y; P[q + 2] = v.z }
      }
    })
    pos.needsUpdate = true
    if (!moving) this.way = 0
  }
}
