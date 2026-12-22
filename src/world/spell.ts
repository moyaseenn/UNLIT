/** Letters that lie on a piece of wood, as one drawing for the brush (render/paint/writing.ts). */
import { BufferAttribute, BufferGeometry } from 'three'
import type { Face } from '../render/glyphs'
import type { Ink } from '../render/ink'

/** One letter: where its place begins on the left and how wide that is, where its feet stand, how far out of the wood it lies, how big the font is (all in metres of the wood), its colour 0xrrggbb, and how strong it is: 1 as always, less = paler, 2 = it glows. face: whose hand wrote it, the code's if nobody says anything. */
export interface Letter { ch: string; x: number; wide: number; y: number; z: number; size: number; ink: number; dim: number; face?: Face }

/** One line of the same brush, from here to there. */
export interface Stroke { x0: number; y0: number; x1: number; y1: number; thick: number; ink: number; dim: number }

/** a brush never leans equally hard for long, and no hand draws quite straight */
const hand = (n: number): number => { const v = Math.sin(n * 91.7) * 4375.85; return (v - Math.floor(v)) * 2 - 1 }

/** Letters, and lines of the same brush under them. */
export function spell(ink: Ink, all: readonly Letter[], lines: readonly Stroke[] = []): BufferGeometry {
  const list = all.filter(l => l.ch.trim()), P: number[] = [], U: number[] = [], C: number[] = [], I: number[] = []
  const rgb = (c: number): [number, number, number] => [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255]
  // a line is the long stem of one letter, laid down and made as long as it has to be: so its edges are as soft as all the others, and its ends are round
  for (const [o, l] of lines.entries()) {
    const q = ink.glyphs.get('|', 'voice'), pad = 11 / 60, stem = q.x1 - q.x0 - 2 * pad, s = l.thick / stem, long = Math.hypot(l.x1 - l.x0, l.y1 - l.y0), ex = (l.x1 - l.x0) / long, ey = (l.y1 - l.y0) / long, half = ((q.x1 - q.x0) / 2) * s, cap = (pad + stem) / (q.y1 - q.y0)
    const mid = q.v1 + (q.v0 - q.v1) * cap, steps = Math.max(1, Math.round(long / 0.4)), at: [number, number][] = [[-pad * s, q.v1]]; for (let i = 0; i <= steps; i++) at.push([Math.min(long, stem * s) + (long - 2 * Math.min(long / 2, stem * s)) * (i / steps), mid]); at.push([long + pad * s, q.v1])
    at.forEach(([a, v], i) => {
      const k = 1 + 0.16 * hand(i * 1.7 + o * 7.1 + long), w = half * k, off = i && i < at.length - 1 && long > 1 ? 0.011 * hand(i * 2.3 + o * 3.7) : 0, x = l.x0 + ex * a - ey * off, y = l.y0 + ey * a + ex * off, f = P.length / 3
      P.push(x - ey * w, y + ex * w, 0, x + ey * w, y - ex * w, 0); U.push(q.u0, v, 0.2, q.u1, v, 0.2); for (let j = 0; j < 2; j++) C.push(...rgb(l.ink), l.dim); if (i) I.push(f - 2, f - 1, f, f, f - 1, f + 1)
    })
  }
  list.forEach(l => {
    const q = ink.glyphs.get(l.ch, l.face ?? 'code'), left = l.x + (l.wide - q.adv * l.size) / 2, x0 = left + q.x0 * l.size, x1 = left + q.x1 * l.size, y0 = l.y + q.y0 * l.size, y1 = l.y + q.y1 * l.size
    const f = P.length / 3; P.push(x0, y0, l.z, x1, y0, l.z, x1, y1, l.z, x0, y1, l.z); U.push(q.u0, q.v0, l.size, q.u1, q.v0, l.size, q.u1, q.v1, l.size, q.u0, q.v1, l.size)
    for (let v = 0; v < 4; v++) C.push(...rgb(l.ink), l.dim)
    I.push(f, f + 1, f + 2, f, f + 2, f + 3)
  })
  const geo = new BufferGeometry(); geo.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); geo.setAttribute('aUV', new BufferAttribute(new Float32Array(U), 3)); geo.setAttribute('aInk', new BufferAttribute(new Float32Array(C), 4)); geo.setIndex(new BufferAttribute(new Uint32Array(I), 1))
  return geo
}
