// Many moths in one drawing: each is sixteen numbers (where, how it is turned, how its wings beat, what kind it is), the chip does the rest.
import { DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, type BufferGeometry, type RawShaderMaterial } from 'three'
import { FINE, mothShape } from './shape'

/** One moth as it is right now */
export interface Moth {
  x: number; y: number; z: number
  /** from wing tip to wing tip, in metres. 0 = it isn't there */
  size: number
  /** how it is turned, as a quaternion: x to its nose, y to its back, z to its right */
  turn: [number, number, number, number]
  /** beat: 0..1, 0 = wings up. open: half the way of one beat, in radians. middle: where they beat around, 0 = level. folded: 1 = shut */
  beat: number; open: number; middle: number; folded: number
  kind: number; seed: number
  /** 0 in the air with its legs folded, 1 on its feet */
  sits: number
  /** 0..1: how much its marks shine */
  awake: number
  /** So many metres further away from us than it is, it counts as being when something else is in the same place of the picture. So it goes behind a head or a lantern, never in front of it (behind() in fly.ts) */
  deep?: number
}

const shapes = new Map<keyof typeof FINE, BufferGeometry>()
export class Flock {
  readonly mesh: Mesh; private deep: Float32Array; private deeps: InstancedBufferAttribute
  private data: [Float32Array, Float32Array, Float32Array, Float32Array]; private lists: InstancedBufferAttribute[]; private g: InstancedBufferGeometry
  constructor(mat: RawShaderMaterial, readonly most: number, fine: keyof typeof FINE = 'near') {
    const s = shapes.get(fine) ?? mothShape(FINE[fine]); shapes.set(fine, s); const g = this.g = new InstancedBufferGeometry(); g.index = s.index; for (const [k, a] of Object.entries(s.attributes)) g.setAttribute(k, a)
    this.data = [0, 1, 2, 3].map(() => new Float32Array(most * 4)) as [Float32Array, Float32Array, Float32Array, Float32Array]; this.lists = this.data.map((d, i) => { const a = new InstancedBufferAttribute(d, 4); a.setUsage(DynamicDrawUsage); g.setAttribute(['iPlace', 'iTurn', 'iBeat', 'iSort'][i]!, a); return a })
    this.deep = new Float32Array(most); this.deeps = new InstancedBufferAttribute(this.deep, 1); this.deeps.setUsage(DynamicDrawUsage); g.setAttribute('iDeep', this.deeps)
    g.instanceCount = 0; this.mesh = new Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.visible = false
  }
  get tris(): number { return (this.g.index!.count / 3) * this.g.instanceCount }
  /** shows these moths. Those that aren't there (size 0) cost nothing */
  show(list: Iterable<Moth>): void {
    const [a, b, c, d] = this.data; let n = 0
    for (const m of list) { if (m.size <= 0 || n >= this.most) continue; this.deep[n] = m.deep ?? 0; const o = n++ * 4; a[o] = m.x; a[o + 1] = m.y; a[o + 2] = m.z; a[o + 3] = m.size; b.set(m.turn, o); c[o] = m.beat; c[o + 1] = m.open; c[o + 2] = m.middle; c[o + 3] = m.folded; d[o] = m.kind; d[o + 1] = m.seed; d[o + 2] = m.sits; d[o + 3] = m.awake }
    this.g.instanceCount = n; this.mesh.visible = n > 0; for (const l of [...this.lists, this.deeps]) { l.clearUpdateRanges(); l.addUpdateRange(0, n * l.itemSize); l.needsUpdate = true }
  }
}
