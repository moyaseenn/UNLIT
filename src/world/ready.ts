/**
 * A finished place as plain numbers, the way the graphics card wants them.
 *
 * Building a house takes a tenth of a second here and half a second on a weak laptop, so a helper beside the
 * game does it (raise.worker.ts). Between the two only plain numbers can travel, no objects of three.js. They
 * travel without being copied: whoever gives them away doesn't have them any more.
 */
import { Box3, BufferAttribute, BufferGeometry, Sphere, Vector3 } from 'three'
import { PAINT } from '../render/paint/names'
import type { Built } from './island'
import type { Notes } from './kit'
import { wedges, type Sink } from './pen'

type Row = [name: string, data: Float32Array | Int8Array | Uint8Array | Uint16Array, size: number, share: boolean]
/** One mesh: its corners row by row (place, look, paint ...), which three make a face, the ball and the box around it, and where among the faces the small ones begin. */
export interface Numbers { rows: Row[]; faces: Uint16Array | Uint32Array; ball: [number, number, number, number]; box: [number, number, number, number, number, number]; cuts: number[] }
/** town: what is still drawn the old way. paint: everything painted. marks: what lies on the paint. */
export interface Ready { notes: Notes; town?: Numbers; paint?: Numbers; marks?: Numbers }

function numbers(k: Sink | undefined, sorted: boolean): Numbers | undefined {
  const g = k?.count ? wedges(k, 1, sorted)[0] : undefined; if (!g) return undefined
  const s = g.boundingSphere!, b = g.boundingBox!
  return { rows: Object.entries(g.attributes).map(([name, a]) => [name, a.array as Row[1], a.itemSize, a.normalized]), faces: g.index!.array as Uint16Array | Uint32Array, ball: [...s.center.toArray(), s.radius], box: [...b.min.toArray(), ...b.max.toArray()], cuts: g.userData.cuts as number[] }
}
/** (marks keep their order, they lie on top of each other) */
export const ready = (b: Built): Ready => ({ notes: b.notes, town: numbers(b.sink, true), paint: numbers(b.paint, true), marks: numbers(b.marks, false) })
const meshes = (r: Ready): Numbers[] => [r.town, r.paint, r.marks].filter(n => n !== undefined)
/** what changes hands when the place does */
export const buffersOf = (r: Ready): ArrayBuffer[] => meshes(r).flatMap(n => [n.faces.buffer as ArrayBuffer, ...n.rows.map(q => q[1].buffer as ArrayBuffer)])

/** ... and back into something that can be drawn. */
export function geometry(n: Numbers): BufferGeometry {
  const g = new BufferGeometry(); for (const [name, data, size, share] of n.rows) g.setAttribute(name, new BufferAttribute(data, size, share))
  const [x, y, z, r] = n.ball, b = n.box; g.setIndex(new BufferAttribute(n.faces, 1)); g.boundingSphere = new Sphere(new Vector3(x, y, z), r); g.boundingBox = new Box3(new Vector3(b[0], b[1], b[2]), new Vector3(b[3], b[4], b[5])); g.userData.cuts = n.cuts
  return g
}
/** Only the places of the corners and the faces, for whoever looks for something to stand on (roost.ts). */
export const solids = (r: Ready): { p: ArrayLike<number>; i: ArrayLike<number> }[] => [r.paint, r.town].filter(n => n !== undefined).map(n => ({ p: n.rows.find(q => q[0] === 'position')![1], i: n.faces }))

/** The helper's numbers for paints and for the buildings' own sheets become ours. paints: ours for each of theirs. */
export function renumber(r: Ready, paints: ArrayLike<number>, owners: ArrayLike<number>): void {
  for (const n of [r.paint, r.marks]) {
    if (!n) continue; const a = n.rows.find(q => q[0] === 'aA')![1], e = n.rows.find(q => q[0] === 'aE')?.[1]
    for (let k = 0; k < a.length; k += 4) { a[k] = paints[a[k]!] ?? a[k]!; if (e && a[k + 3] === PAINT.own) e[k + 3] = owners[e[k + 3]!] ?? e[k + 3]! }
  }
}
