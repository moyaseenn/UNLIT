/** Real letters in the world: names over doors, and the writing on every answer. */
import { Mesh, type RawShaderMaterial } from 'three'
import type { Face, Glyphs } from '../render/glyphs'
import type { Words } from './kit'
import { PAINT } from '../render/paint/names'
import { MAT, PAT } from './palette'
import { Pen, Sink } from './pen'
import { smoothY } from './strip'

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

/** Things of the old houses say `pane` when they mean the palest letters there are. */
const BRUSH: Record<string, string> = { pane: 'bone', cloth: 'bone', plum: 'bone' }
/**
 * The names in the painted town: every letter is wood paint on the board behind it, in the board's own light (WORDS in render/paint/shaders.ts). Its
 * corners also say where on the board they are, so one grain runs through all of them. Four corners a letter, as the moths need them (Theft in swarm.ts).
 */
export function paintedNames(list: Words[], g: Glyphs, mat: RawShaderMaterial): Mesh | null {
  const s = new Sink(true), p = new Pen(s)
  for (const n of list) {
    p.free(n.at[0], n.at[1], n.at[2], Math.atan2(-n.tz, n.tx)); p.zone = n.zone; if (n.tilt) p.rz(n.tilt)
    const cap = n.face === 'sign' ? 0.62 : 0.7, wide = (g.width(n.text, n.face) * n.size) / cap, size = (n.size / cap) * (n.fit && !n.up ? Math.min(1, n.fit / wide) : 1), step = n.size * 1.25
    p.ink(BRUSH[n.mat] ?? n.mat, PAINT.board); p.wear = n.paper ? 0 : 0.35; p.weight = 0
    let x = n.up ? 0 : (-g.width(n.text, n.face) * size) / 2, y = 0
    for (const ch of n.text) {
      const q = g.get(ch, n.face), at = n.up ? (-q.adv * size) / 2 : x
      if (ch !== ' ') p.face(...([[q.x0, q.y0, q.u0, q.v0], [q.x1, q.y0, q.u1, q.v0], [q.x1, q.y1, q.u1, q.v1], [q.x0, q.y1, q.u0, q.v1]] as const).map(([a, b, u, v]) => {
        const X = at + a * size, Y = y + b * size; p.top = 20 + X; p.bot = 20 + Y; const i = p.vert(X, Y, 0, 0, 0, 1, u, v, 0)
        s.q[i * 3] = n.s + X; s.q[i * 3 + 1] = s.p[i * 3 + 1]! - smoothY(n.s); s.q[i * 3 + 2] = n.r; return i
      }))
      if (n.up) y -= step; else x += q.adv * size
    }
  }
  if (!s.count) return null
  const m = new Mesh(s.build(), mat); m.frustumCulled = false; m.renderOrder = 3
  return m
}
