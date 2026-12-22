/**
 * Lanterns that show an answer, wherever they hang: big on the front of a house, small under the sign with the code. When something about one of
 * them changes it turns round its rod, one after the other, and swings until it hangs still. After that all of them are drawn as one piece.
 */
import { Group, Mesh, type RawShaderMaterial } from 'three'
import type { Glyphs } from '../render/glyphs'
import { write } from './letters'
import { Pen, Sink, type V3 } from './pen'
import { clear, LIT, prop, type Put } from './prop'
import { DEEP, lantern, OUT, RULES, type Look } from './rack'
import type { World } from './world'

/** One lantern: a letter, or a whole word when there are many. x and y: its middle. words: what stands on it, seen from its middle. fixed: it doesn't hang on a rod, so it can't turn. */
export interface Box { row: number; col: number; x: number; y: number; w: number; h: number; look: Look; words: { text: string; x: number; y: number; size: number }[]; fixed: boolean; /** whose word it is when both of us wrote one: blue burns behind mint paper */ coat?: 'red' | 'blue' }

const INK: Record<Look, string> = { blank: 'paperInk', want: 'ghost', said: 'paperInk', lit: 'paperInk', wrong: 'paperInk' }

/** One lantern on its rod. Its heavy side wants to be down, so it falls round, swings and comes to rest like anything that hangs. */
class Turning {
  readonly group = new Group()
  private angle: number
  private speed = 0
  private wait = 0
  private next: (() => void) | null = null
  /** what it is, or will be as soon as its turn has come */
  goal: Box
  constructor(public box: Box) { this.goal = box; this.angle = !box.fixed && box.look === 'blank' ? Math.PI : 0; this.group.position.set(box.x, box.y, OUT); this.set() }
  private set(): void { this.group.rotation.set(this.angle, 0, this.box.look === 'wrong' ? 0.05 + (((this.box.col * 37 + this.box.row * 11) % 5) - 2) * 0.02 : 0) }
  /** In so many seconds it changes, and gets a push then. */
  change(goal: Box, wait: number, then: () => void): void { this.next?.(); this.goal = goal; this.wait = wait; this.next = then }
  kick(speed: number): void { if (!this.box.fixed) this.speed += speed }
  get still(): boolean { return !this.next && this.speed === 0 }
  step(dt: number): void {
    if (this.next && (this.wait -= dt) <= 0) {
      const f = this.next, was = this.box.look; this.next = null; f()
      if (this.box.fixed) this.angle = 0
      else if (was === 'blank' && this.box.look !== 'blank') { this.angle = Math.PI - 0.1; this.speed = -2.4 }
      else if (this.box.look === 'blank') { this.angle = Math.PI; this.speed = 0 }
      else this.kick(2.6)
    }
    if (this.speed !== 0) {
      // a pendulum: how fast it swings goes with the root of its height, and the rod rubs
      const w = Math.sqrt(9.81 / (this.box.h * 0.42)), n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n
      for (let i = 0; i < n; i++) { this.speed -= (w * w * Math.sin(this.angle) + 0.66 * w * this.speed) * h; this.angle += this.speed * h }
      if (Math.abs(this.angle) < 0.012 && Math.abs(this.speed) < 0.12) { this.angle = 0; this.speed = 0 }
    }
    this.set()
  }
}

export class Lanterns {
  readonly group = new Group()
  /** the ones that ride up when somebody stands on them */
  readonly lift = new Group()
  private frame = new Group(); private frameFor = ''
  private one = new Map<string, Turning>(); private each = new Group(); private whole = new Group()
  /** @param zone whose light they stand in: a house's, or their own (LIT) */
  constructor(private w: World, private g: Glyphs, private mat: RawShaderMaterial, private zone = LIT) { this.group.add(this.frame, this.each, this.whole, this.lift) }

  /** What holds them. key: for what it was built, it is only built again when that changes. */
  hold(key: string, draw: (put: Put) => void): void { if (key === this.frameFor) return; this.frameFor = key; clear(this.frame); prop(this.w, this.frame, key.length, RULES, draw, this.zone) }

  /** Show these. The first one that changes does so after `start` seconds, the last one `spread` later. */
  show(boxes: Box[], start = 0, spread = 0): void {
    clear(this.whole); if (!this.one.size) clear(this.lift) // what hung there as one piece
    const seen = new Set<string>(), key = (b: Box): string => `${b.row},${b.col}`, order = boxes; let k = 0
    const gap = Math.min(0.13, spread / Math.max(1, order.length))
    for (const b of order) {
      const was = this.one.get(key(b)), o = was?.goal; seen.add(key(b))
      if (was && o && o.x === b.x && o.y === b.y && o.w === b.w && o.h === b.h) { if (JSON.stringify(o) !== JSON.stringify(b)) was.change(b, start + k++ * gap, () => { was.box = b; this.paint(was.group, b) }); continue }
      if (was) this.drop(was)
      const from: Box = b.look === 'blank' || b.look === 'want' || b.fixed ? b : { ...b, look: 'blank', words: [] }, t = new Turning(from)
      this.one.set(key(b), t); this.paint(t.group, from); (b.fixed ? this.lift : this.each).add(t.group)
      if (b.look === 'want') t.kick(-1.6) // it has just been hung up
      if (from !== b) t.change(b, start + k++ * gap, () => { t.box = b; this.paint(t.group, b) })
    }
    for (const [name, t] of this.one) if (!seen.has(name)) { this.drop(t); this.one.delete(name) }
  }
  /** All of them as one piece, hanging still. */
  rest(boxes: Box[]): void {
    for (const t of this.one.values()) this.drop(t); this.one.clear(); clear(this.whole); clear(this.lift)
    for (const [into, list] of [[this.whole, boxes.filter(b => !b.fixed)], [this.lift, boxes.filter(b => b.fixed)]] as const) {
      prop(this.w, into, 5, RULES, put => list.forEach((b, i) => lantern((n, of, S) => put(n, of, b.look === 'blank' && !b.fixed ? turned(S, b) : S), b.w, b.h, b.look, 'b' + i, [b.x, b.y, OUT], b.coat === 'blue')), this.zone)
      this.write(into, list, true)
    }
  }
  touch(row: number, col: number): void { this.one.get(`${row},${col}`)?.kick(1.8) }
  /** True when none of them moves any more. */
  step(dt: number): boolean { let still = true; for (const t of this.one.values()) { t.step(dt); still &&= t.still } return still }
  get loose(): boolean { return this.one.size > 0 }
  dispose(): void { clear(this.group); this.group.removeFromParent() }

  private drop(t: Turning): void { clear(t.group); t.group.removeFromParent() }
  private paint(into: Group, b: Box): void { clear(into); prop(this.w, into, b.row * 31 + b.col + 3, RULES, put => lantern(put, b.w, b.h, b.look, '', [0, 0, 0], b.coat === 'blue'), this.zone); this.write(into, [b], false) }
  private write(into: Group, list: Box[], placed: boolean): void {
    const s = new Sink(), p = new Pen(s).free(0, 0, 0); p.zone = this.zone; p.flag = 4
    for (const b of list) { p.ink(INK[b.look]); p.id = 250; for (const q of b.words) write(p, this.g, q.text, (placed ? b.x : 0) + q.x, (placed ? b.y : 0) + q.y, (placed ? OUT : 0) + DEEP / 2 - 0.022, q.size) }
    if (!s.count) return
    const m = new Mesh(s.build(), this.mat); m.frustumCulled = false; into.add(m)
  }
}
/** the same shape with its back to us */
function turned<S extends { p: V3[] }>(S: S, b: Box): S { const o = Object.assign(Object.create(Object.getPrototypeOf(S) as object) as S, S); o.p = S.p.map(([x, y, z]): V3 => [x, 2 * b.y - y, 2 * OUT - z]); return o }
