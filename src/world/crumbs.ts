/**
 * Small scraps that fly up when feet meet something: dust from stone, sparks
 * from light. One mesh, a fixed number of scraps, the oldest one is used again.
 */
import { BufferAttribute, BufferGeometry, Mesh, Vector3, type RawShaderMaterial } from 'three'
import { MAT, PAT } from './palette'

const MAX = 72, V = 5
interface Crumb { p: Vector3; v: Vector3; age: number; life: number; size: number; spin: number; heavy: number; grow: number }

export class Crumbs {
  readonly mesh: Mesh
  private list: Crumb[] = Array.from({ length: MAX }, () => ({ p: new Vector3(), v: new Vector3(), age: 9, life: 1, size: 0, spin: 0, heavy: 0, grow: 0 }))
  private pos = new Float32Array(MAX * V * 3)
  private a = new Uint8Array(MAX * V * 4)
  private nor = new Int8Array(MAX * V * 4)
  private next = 0
  private busy = false

  constructor(mat: RawShaderMaterial) {
    const g = new BufferGeometry(), idx: number[] = [], n = MAX * V
    for (let m = 0; m < MAX; m++) for (let i = 1; i + 1 < V; i++) idx.push(m * V, m * V + i, m * V + i + 1)
    g.setAttribute('position', new BufferAttribute(this.pos, 3)); g.setAttribute('normal', new BufferAttribute(this.nor, 4, true)); g.setAttribute('aA', new BufferAttribute(this.a, 4))
    g.setAttribute('aB', new BufferAttribute(new Uint8Array(n * 4), 4)); g.setAttribute('aUV', new BufferAttribute(new Float32Array(n * 2), 2)); g.setAttribute('aS', new BufferAttribute(new Float32Array(n * 3).fill(-999), 3)); g.setIndex(idx)
    this.mesh = new Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.visible = false
  }
  /** @param kind dust hangs and grows, sparks leap and fall */
  throw(kind: 'dust' | 'spark', at: Vector3, along: Vector3, zone: number, n: number, force: number): void {
    for (let k = 0; k < n; k++) {
      const c = this.list[this.next]!, side = (k % 2 ? 1 : -1) * (0.35 + Math.random()), up = Math.random()
      c.p.copy(at).addScaledVector(along, side * 0.12); c.v.copy(along).multiplyScalar(side * force * (kind === 'dust' ? 1.3 : 1.9)); c.v.y = kind === 'dust' ? 0.35 + up * 0.7 * force : 1.6 + up * 2.6 * force
      c.age = 0; c.life = kind === 'dust' ? 0.34 + Math.random() * 0.26 : 0.38 + Math.random() * 0.3; c.size = kind === 'dust' ? 0.09 + Math.random() * 0.1 * force : 0.05 + Math.random() * 0.05; c.grow = kind === 'dust' ? 1.5 : 0; c.heavy = kind === 'dust' ? 0.6 : 11; c.spin = (Math.random() - 0.5) * 9
      const mat = MAT[kind === 'dust' ? 'smoke' : Math.random() < 0.5 ? 'glow' : 'fire']!
      for (let i = 0; i < V; i++) this.a.set([mat, zone, 200 + (this.next % 40), PAT.flat], (this.next * V + i) * 4)
      this.next = (this.next + 1) % MAX
    }
    this.busy = true; this.mesh.geometry.getAttribute('aA').needsUpdate = true
  }
  update(dt: number, right: Vector3, up: Vector3, out: Vector3): void {
    if (!this.busy) return
    this.busy = false
    this.list.forEach((c, m) => {
      c.age += dt; const u = c.age / c.life, alive = u < 1; if (alive) this.busy = true
      if (alive) { c.v.y -= c.heavy * dt; c.v.multiplyScalar(1 - dt * (c.grow ? 4.5 : 0.8)); c.p.addScaledVector(c.v, dt) }
      const r = alive ? c.size * (c.grow ? (1 + c.grow * u) * (u > 0.55 ? 1 - (u - 0.55) / 0.45 : 1) : 1 - u * u) : 0
      for (let i = 0; i < V; i++) {
        const q = (m * V + i) * 3, w = (i / V) * 6.283 + c.spin * c.age, x = Math.cos(w) * r, y = Math.sin(w) * r * (c.grow ? 0.85 : 1)
        this.pos[q] = alive ? c.p.x + right.x * x + up.x * y : 0; this.pos[q + 1] = alive ? c.p.y + right.y * x + up.y * y : -900; this.pos[q + 2] = alive ? c.p.z + right.z * x + up.z * y : 0
        this.nor.set([out.x * 127, out.y * 127, out.z * 127, 0], (m * V + i) * 4)
      }
    })
    this.mesh.visible = this.busy; this.mesh.geometry.getAttribute('position').needsUpdate = true; this.mesh.geometry.getAttribute('normal').needsUpdate = true
  }
}
