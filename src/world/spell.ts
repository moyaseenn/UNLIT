/** Letters that lie on a piece of wood, as one drawing for the brush (render/paint/writing.ts). */
import { BufferAttribute, BufferGeometry } from 'three'
import type { Face } from '../render/glyphs'
import type { Ink } from '../render/ink'

/** One letter: where its place begins on the left and how wide that is, where its feet stand, how far out of the wood it lies, how big the font is (all in metres of the wood), its colour 0xrrggbb, and how strong it is: 1 as always, less = paler, 2 = it glows. face: whose hand wrote it, the code's if nobody says anything. */
export interface Letter { ch: string; x: number; wide: number; y: number; z: number; size: number; ink: number; dim: number; face?: Face }

export function spell(ink: Ink, all: readonly Letter[]): BufferGeometry {
  const list = all.filter(l => l.ch.trim()), n = list.length, P = new Float32Array(n * 12), U = new Float32Array(n * 12), C = new Float32Array(n * 16), I = new Uint32Array(n * 6)
  list.forEach((l, k) => {
    const q = ink.glyphs.get(l.ch, l.face ?? 'code'), left = l.x + (l.wide - q.adv * l.size) / 2, x0 = left + q.x0 * l.size, x1 = left + q.x1 * l.size, y0 = l.y + q.y0 * l.size, y1 = l.y + q.y1 * l.size
    P.set([x0, y0, l.z, x1, y0, l.z, x1, y1, l.z, x0, y1, l.z], k * 12); U.set([q.u0, q.v0, l.size, q.u1, q.v0, l.size, q.u1, q.v1, l.size, q.u0, q.v1, l.size], k * 12)
    const c = [((l.ink >> 16) & 255) / 255, ((l.ink >> 8) & 255) / 255, (l.ink & 255) / 255, l.dim]; for (let v = 0; v < 4; v++) C.set(c, k * 16 + v * 4)
    I.set([0, 1, 2, 0, 2, 3].map(v => v + k * 4), k * 6)
  })
  const geo = new BufferGeometry(); geo.setAttribute('position', new BufferAttribute(P, 3)); geo.setAttribute('aUV', new BufferAttribute(U, 3)); geo.setAttribute('aInk', new BufferAttribute(C, 4)); geo.setIndex(new BufferAttribute(I, 1))
  return geo
}
