/**
 * A dial in the code: a wooden roller with six sides in a slot of the plank. The word that counts lies in front. When somebody turns it, it goes round
 * by one side and clicks in, so the next word comes up from below. The one whose turn it is has an arrow over and under it, pushed out of the wood.
 */
import { Group, Mesh } from 'three'
import { writingPaint } from '../render/paint/writing'
import { loaf } from './fronts/tower/forms'
import { FACE, RIGHT } from './fronts/tower/kit'
import type { V2 } from './pen'
import type { Rule } from './pieces'
import { clear, prop } from './prop'
import { spell } from './spell'
import type { World } from './world'

/** row: its line from 1. from, to: where the slot begins and ends, in letters. text: the word in front, the at-th of so many (from 0). on: it's this one's turn */
export interface Dial { row: number; from: number; to: number; text: string; at: number; of: number; on: boolean }

const RULES: Record<string, Rule> = { roller: ['#f2dfb4 slate', { wear: 0.3, lines: 0.15, ink: 1.4 }], rim: ['iron metal', { ink: 1.2 }], arrow: ['#ffc93c slate', { wear: 0.2, lines: 0.1, ink: 1.4 }] }
const INK = 0x24123f, SIDES = 6, STEP = (Math.PI * 2) / SIDES
/** how far the front side and the arrows stand out of the wood, and how thick the iron round the slot is, in sizes of the font */
const OUT = 0.05, RIM = 0.09
const box = (x0: number, y0: number, x1: number, y1: number): V2[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]

export class Roller {
  readonly group = new Group()
  private roller = new Group(); private arrows = [new Group(), new Group()]
  private sides = new Map<number, { text: string; mesh: Mesh }>()
  private deep: number; private now: Dial | null = null
  private angle = 0; private speed = 0

  /** wide: from one end of the slot to the other, letter: how wide a letter is, size: how big the font is, foot: how far under the middle the letters stand. */
  constructor(private w: World, wide: number, private letter: number, private size: number, private foot: number) {
    const x = wide / 2, y = size * 0.64, t = size * RIM, f = y - t, hex: V2[] = Array.from({ length: SIDES }, (_, i) => { const a = (i + 0.5) * STEP; return [Math.cos(a) * 2 * f, Math.sin(a) * 2 * f] })
    this.deep = f * 2 * Math.cos(STEP / 2); this.roller.position.z = OUT - this.deep
    prop(w, this.roller, 7, RULES, put => put('roller', 'roller', loaf(RIGHT, hex, -x + t * 0.8, x - t * 0.8, 0.02)))
    prop(w, this.group, 9, RULES, put => [box(-x, f, x, y), box(-x, -y, x, -f), box(-x, -f, -x + t, f), box(x - t, -f, x, f)].forEach((b, i) => put('rim' + i, 'rim', loaf(FACE, b, -0.04, OUT + 0.02, 0.012))))
    this.arrows.forEach((g, i) => { const s = i ? -1 : 1, a = size * 0.24, b = y + size * 0.07; prop(w, g, 11 + i, RULES, put => put('arrow', 'arrow', loaf(FACE, [[-a, s * b], [a, s * b], [0, s * (b + size * 0.2)]], -0.05, OUT, 0.012))); g.position.z = IN })
    this.group.add(this.roller, ...this.arrows); this.group.traverse(o => { o.frustumCulled = false })
  }

  show(d: Dial): void {
    if (this.sides.get(d.at)?.text !== d.text) this.side(d.at, d.text)
    if (!this.now) this.angle = -d.at * STEP
    this.now = d
  }
  private side(k: number, text: string): void {
    this.drop(k); const mesh = new Mesh(spell(this.w.ink, [...text].map((ch, i) => ({ ch, x: (i - text.length / 2) * this.letter, wide: this.letter, y: -this.foot, z: this.deep + 0.004, size: this.size, ink: INK, dim: 1 }))), writingPaint(this.w.ink))
    mesh.rotation.x = k * STEP; mesh.frustumCulled = false; mesh.renderOrder = 5; this.roller.add(mesh); this.sides.set(k, { text, mesh })
  }
  private drop(k: number): void { const s = this.sides.get(k); if (!s) return; s.mesh.geometry.dispose(); s.mesh.removeFromParent(); this.sides.delete(k) }

  step(dt: number): void {
    const d = this.now; if (!d) return
    // a spring holds it on its side, so it goes a little too far and comes back
    const goal = -d.at * STEP; for (let rest = Math.min(dt, 0.1); rest > 0; rest -= 1 / 240) { const h = Math.min(rest, 1 / 240); this.speed -= (620 * (this.angle - goal) + 26 * this.speed) * h; this.angle += this.speed * h }
    if (Math.abs(this.angle - goal) < 0.003 && Math.abs(this.speed) < 0.05) { this.angle = goal; this.speed = 0; for (const k of [...this.sides.keys()]) if (k !== d.at) this.drop(k) }
    this.roller.rotation.x = this.angle
    this.arrows.forEach((g, i) => { const out = d.on && (i ? d.at > 0 : d.at < d.of - 1) ? 0 : IN; g.position.z += (out - g.position.z) * Math.min(1, dt * 18); g.visible = g.position.z > IN * 0.9 })
  }
  dispose(): void { clear(this.group); this.group.removeFromParent() }
}
/** how deep in the plank an arrow is when nobody needs it */
const IN = -0.12
