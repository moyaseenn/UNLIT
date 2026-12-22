/**
 * Painted things that can move: the sign with the code, the lanterns with the answer. They are painted like the houses, but they stand
 * in a group of their own. In the zone LIT it's never dark for them: only the lamps near them decide how bright they are.
 */
import { Mesh, type Group, type RawShaderMaterial } from 'three'
import type { Shape } from './fronts/tower/shape'
import { Make } from './make'
import type { Piece, Rule } from './pieces'
import { Pen, Sink, wedges, type V3 } from './pen'
import type { World } from './world'
import { ZONES } from '../render/shaders'

/** the zone that is never dark */
export const LIT = ZONES - 1
/** give a piece a name, say what it's made of, and its shape */
export type Put = (name: string, of: string, S: Shape) => void

/** Paint some pieces and hang them in a group. */
export function prop(w: World, into: Group, seed: number, rules: Record<string, Rule>, draw: (put: Put) => void, zone = LIT): void { props(w, into, rules, [{ at: [0, 0, 0], seed, draw }], zone) }
/** Several things as one piece. Each stands in its own place and has its own dice, so it looks the way it does alone. */
export function props(w: World, into: Group, rules: Record<string, Rule>, things: readonly { at: V3; seed: number; draw: (put: Put) => void }[], zone = LIT): void {
  if (!w.paint) return
  const p = new Pen(new Sink()).free(0, 0, 0); p.zone = zone; p.paint = new Sink(true); p.marks = new Sink(true); p.repaint = true
  for (const { at, seed, draw } of things) {
    const list: Piece[] = []; draw((name, of, S) => { list.push({ name, of, S }) }); if (!list.length) continue
    p.free(...at); new Make(p, seed).pieces(list, rules)
  }
  for (const [sink, mat, order] of [[p.paint, w.paint.solid, 0], [p.marks, w.paint.marks, 3]] as const) {
    const g = sink.count ? wedges(sink, 1, !order)[0] : undefined; if (!g) continue
    const m = new Mesh(g, mat); m.renderOrder = order; m.frustumCulled = false; into.add(m)
  }
}
/** The same for what is drawn with the pen of the sets (islands): painted as they are, but it can move. zone: the place it belongs to, whose light it needs. flat: what it's made of where nobody can paint */
export function drawn(w: World, into: Group, zone: number, flat: RawShaderMaterial, draw: (p: Pen) => void): void {
  const plain = new Sink(), p = new Pen(plain).free(0, 0, 0); p.zone = zone
  if (w.paint) { p.paint = new Sink(true); p.marks = new Sink(true); p.repaint = true }
  draw(p)
  for (const [sink, mat, order] of [[plain, flat, 0], [p.paint, w.paint?.solid, 0], [p.marks, w.paint?.marks, 3]] as const) {
    if (!sink?.count || !mat) continue; const g = sink === plain ? sink.build() : wedges(sink, 1, !order)[0]; if (!g) continue
    const m = new Mesh(g, mat); m.renderOrder = order; m.frustumCulled = false; into.add(m)
  }
}
/** Take everything out of a group and forget it. */
export function clear(g: Group): void { g.traverse(o => { if (o instanceof Mesh) o.geometry.dispose() }); g.clear() }
