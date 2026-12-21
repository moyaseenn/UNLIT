// Halos, smoke, and the parts of buildings that move once their light is on.
import { BufferAttribute, BufferGeometry, Group, Mesh, type RawShaderMaterial } from 'three'
import type { Halo } from './kit'
import { MAT, PAT } from './palette'
import { Pen, Sink, type V3 } from './pen'
import { TAU } from './strip'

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

export function smokeMesh(list: { p: V3; zone: number; size: number }[], mat: RawShaderMaterial) {
  const s = new Sink(), p = new Pen(s), N = 12, seg = 20
  for (const e of list) for (let i = 0; i < N; i++) {
    p.free(0, 0, 0); p.zone = e.zone; p.ink('smoke', PAT.cloud, 'smokeB'); p.id = 77; p.flag = 1
    const puff = (x: number, y: number) => { const v = p.vert(0, 0, 0, 0, 0, 1, 0.92 * e.size, i / N + (e.p[0] * 0.13) % 1); s.p.splice(v * 3, 3, ...e.p); s.n.splice(v * 4, 4, Math.round(x * 127), Math.round(y * 127), 0, 0); return v }
    const c = puff(0, 0), rim: number[] = []
    for (let k = 0; k < seg; k++) { const a = (k / seg) * TAU, w = 0.86 + 0.14 * Math.abs(Math.sin(a * (i % 2 ? 2 : 2.5) + i * 1.3)); rim.push(puff(Math.cos(a) * w, Math.sin(a) * w)) }
    for (let k = 0; k < seg; k++) p.face(c, rim[k]!, rim[(k + 1) % seg]!)
  }
  const m = new Mesh(s.build(), mat); m.frustumCulled = false
  return m
}

/** A small moving thing: drawn once, then turned or shifted by its own clock. */
export class Mover {
  group = new Group()
  constructor(public mat: RawShaderMaterial, public zone: number, at: { pos: V3; yaw: number }, draw: (p: Pen) => void, public move: (g: Group, t: number) => void) {
    const s = new Sink(), p = new Pen(s); p.free(0, 0, 0); draw(p)
    const m = new Mesh(s.build(), mat); m.frustumCulled = false
    const inner = new Group(); inner.add(m)
    this.group.position.set(...at.pos); this.group.rotation.y = at.yaw; this.group.add(inner)
  }
  update(t: number) { this.move(this.group.children[0] as Group, t) }
}
export { MAT, PAT }
