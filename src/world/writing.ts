/**
 * The program on the sign: letters painted on the planks (render/paint/writing.ts), and a pale strip of wood let into a plank wherever a word is
 * missing or a value stands. The page says what stands where (stage/written.ts), and here it is painted anew when something is different.
 */
import { BufferAttribute, BufferGeometry, Group, Mesh } from 'three'
import { writingPaint } from '../render/paint/writing'
import { FACE } from './fronts/tower/kit'
import { loaf } from './fronts/tower/forms'
import { clear, prop } from './prop'
import type { World } from './world'

/** A piece of the program. row: its line from 1. at: how many letters it stands from the left edge of the program. ink: its colour, 0xrrggbb. on: it stands on a pale strip. dim: 1 = as always, less = paler, 2 = it glows */
export interface Run { row: number; at: number; text: string; ink: number; on: boolean; dim: number }
/** A strip let into the plank of a line, from here to there, in letters. */
export interface Strip { row: number; from: number; to: number }
export interface Written { runs: Run[]; strips: Strip[] }
/** Where a letter is on the board, in its own metres: the left edge of column c, the middle of line n. letter: how wide one is, size: how big the font is */
export interface Lines { x(c: number): number; y(n: number): number; letter: number; size: number }

/** how far a strip stands out of the wood, and how far its ends stay away from the letters beside it, in letters */
const OUT = 0.035, APART = 0.16
/** from the middle of a line down to where its letters stand, in sizes of the font */
const FOOT = 0.34

export class Writing {
  readonly group = new Group()
  private strips = new Group()
  private letters: Mesh
  private was = ''; private had = ''

  constructor(private w: World, private lines: Lines) {
    this.letters = new Mesh(new BufferGeometry(), writingPaint(w.ink)); this.letters.frustumCulled = false; this.letters.renderOrder = 5; this.group.add(this.strips, this.letters)
  }

  paint(o: Written): void {
    const now = JSON.stringify(o.runs), strips = JSON.stringify(o.strips)
    if (strips !== this.had) { this.had = strips; this.inlay(o.strips) }
    if (now === this.was) return
    this.was = now
    const n = o.runs.reduce((all, r) => all + [...r.text].filter(c => c.trim()).length, 0), P = new Float32Array(n * 12), U = new Float32Array(n * 12), C = new Float32Array(n * 16), I = new Uint32Array(n * 6), { x, y, letter, size } = this.lines
    let k = 0
    for (const r of o.runs) [...r.text].forEach((ch, i) => {
      if (!ch.trim()) return
      const q = this.w.ink.glyphs.get(ch, 'code'), left = x(r.at + i) + (letter - q.adv * size) / 2, foot = y(r.row) - FOOT * size, z = r.on ? OUT + 0.004 : 0.004, x0 = left + q.x0 * size, x1 = left + q.x1 * size, y0 = foot + q.y0 * size, y1 = foot + q.y1 * size
      P.set([x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z], k * 12); U.set([q.u0, q.v0, size, q.u1, q.v0, size, q.u1, q.v1, size, q.u0, q.v1, size], k * 12)
      const c = [((r.ink >> 16) & 255) / 255, ((r.ink >> 8) & 255) / 255, (r.ink & 255) / 255, r.dim]; for (let v = 0; v < 4; v++) C.set(c, k * 16 + v * 4)
      I.set([0, 1, 2, 0, 2, 3].map(v => v + k * 4), k * 6); k++
    })
    const geo = new BufferGeometry(); geo.setAttribute('position', new BufferAttribute(P, 3)); geo.setAttribute('aUV', new BufferAttribute(U, 3)); geo.setAttribute('aInk', new BufferAttribute(C, 4)); geo.setIndex(new BufferAttribute(I, 1))
    this.letters.geometry.dispose(); this.letters.geometry = geo; this.letters.visible = k > 0
  }

  private inlay(list: readonly Strip[]): void {
    clear(this.strips); const { x, y, size } = this.lines, h = size * 0.6
    list.forEach((s, i) => prop(this.w, this.strips, 311 + i, { strip: ['#f2dfb4 slate', { wear: 0.25, lines: 0.1, ink: 1.5 }] }, put => put('strip', 'strip', loaf(FACE, [[x(s.from + APART), y(s.row) - h], [x(s.to - APART), y(s.row) - h], [x(s.to - APART), y(s.row) + h], [x(s.from + APART), y(s.row) + h]], -0.03, OUT, 0.02))))
    this.strips.traverse(o => { o.frustumCulled = false })
  }

  dispose(): void { clear(this.group); this.group.removeFromParent() }
}
