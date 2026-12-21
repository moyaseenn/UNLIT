/** Real letters in the world: names over doors, and the writing on every answer. */
import { Mesh, type RawShaderMaterial } from 'three'
import type { Face, Glyphs } from '../render/glyphs'
import type { Words } from './kit'
import { MAT, PAT } from './palette'
import { Pen, Sink } from './pen'

/** One line of writing, its middle at (x, y) on the plane z, y being the line the letters stand on. */
export function write(p: Pen, g: Glyphs, text: string, x: number, y: number, z: number, size: number, o: { face?: Face; outline?: boolean; mid?: boolean } = {}): number {
  const face = o.face ?? 'code', w = g.width(text, face) * size
  let at = o.mid === false ? x : x - w / 2
  p.pat = o.outline ? PAT.outline : PAT.glyph
  for (const ch of text) {
    const q = g.get(ch, face)
    if (ch !== ' ') p.quad([at + q.x0 * size, y + q.y0 * size, z], [at + q.x1 * size, y + q.y0 * size, z], [at + q.x1 * size, y + q.y1 * size, z], [at + q.x0 * size, y + q.y1 * size, z], [[q.u0, q.v0], [q.u1, q.v0], [q.u1, q.v1], [q.u0, q.v1]])
    at += q.adv * size
  }
  return w
}

/** All the names on one building, cut into one mesh. In the dark only their outlines are left. */
export function nameMesh(list: Words[], g: Glyphs, mat: RawShaderMaterial): Mesh | null {
  if (!list.length) return null
  const s = new Sink(), p = new Pen(s)
  for (const n of list) {
    p.free(n.at[0], n.at[1], n.at[2], Math.atan2(-n.tz, n.tx)); p.zone = n.zone; if (n.tilt) p.rz(n.tilt)
    const cap = n.face === 'sign' ? 0.62 : 0.7, wide = (g.width(n.text, n.face) * n.size) / cap, size = (n.size / cap) * (n.fit && !n.up ? Math.min(1, n.fit / wide) : 1)
    p.ink(n.mat); p.id = 250; p.flag = n.own ? 4 : 0
    if (n.up) { let y = 0; for (const ch of n.text) { write(p, g, ch, 0, y, 0, size, { face: n.face }); y -= n.size * 1.25 } }
    else write(p, g, n.text, 0, 0, 0, size, { face: n.face })
  }
  if (!s.count) return null
  void MAT
  const m = new Mesh(s.build(), mat); m.frustumCulled = false
  return m
}
