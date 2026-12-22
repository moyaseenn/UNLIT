// Halos, and the parts of buildings that move once their light is on.
import { BufferAttribute, BufferGeometry, Group, Mesh, type RawShaderMaterial } from 'three'
import type { Halo } from './kit'
import { MAT, PAT } from './palette'
import { Pen, Sink, type V3 } from './pen'

export function haloMesh(list: Halo[], mat: RawShaderMaterial) {
  const n = list.length, g = new BufferGeometry(), p = new Float32Array(n * 12), c = new Float32Array(n * 16), h = new Float32Array(n * 16), idx: number[] = []
  list.forEach((q, i) => {
    ;[[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, y], k) => { const o = i * 4 + k; p.set([x!, y!, 0], o * 3); c.set([...q.p, q.zone], o * 4); h.set([q.size, q.power, q.tint, (i * 0.37) % 1], o * 4) })
    idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3)
  })
  g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('aC', new BufferAttribute(c, 4)); g.setAttribute('aH', new BufferAttribute(h, 4)); g.setIndex(idx)
  const m = new Mesh(g, mat); m.frustumCulled = false
  return m
}
export type HaloMesh = ReturnType<typeof haloMesh>

/** A small moving thing: drawn once, then turned or shifted by its own clock. */
export class Mover {
  group = new Group()
  /** paint: for the painted world, does the drawing (prop.ts, `drawn`) */
  constructor(public mat: RawShaderMaterial, public zone: number, at: { pos: V3; yaw: number }, draw: (p: Pen) => void, public move: (g: Group, t: number) => void, paint?: (into: Group, draw: (p: Pen) => void) => void) {
    const inner = new Group()
    if (paint) paint(inner, draw); else { const s = new Sink(), p = new Pen(s); p.free(0, 0, 0); draw(p); const m = new Mesh(s.build(), mat); m.frustumCulled = false; inner.add(m) }
    this.group.position.set(...at.pos); this.group.rotation.y = at.yaw; this.group.add(inner)
  }
  update(t: number) { this.move(this.group.children[0] as Group, t) }
}
export { MAT, PAT }
