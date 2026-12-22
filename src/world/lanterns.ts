/**
 * Lanterns that show an answer, wherever they hang: big on the front of a house, small under the sign with the code. When something about one of
 * them changes it turns round its rod, one after the other, and swings until it hangs still. After that all of them are drawn as one piece.
 */
import { Group, Mesh, Vector3, type RawShaderMaterial } from 'three'
import { noise } from '../audio/noise'
import type { Glyphs } from '../render/glyphs'
import { write } from './letters'
import { Pen, Sink, type V3 } from './pen'
import type { Shape } from './fronts/tower/shape'
import { clear, LIT, prop, props, type Put } from './prop'
import { DEEP, grips, lantern, OUT, RULES, type Look } from './rack'
import type { Roll } from './roll'
import type { World } from './world'

/** One lantern: a letter, or a whole word when there are many. x and y: its middle. words: what stands on it, seen from its middle. fixed: it doesn't hang on a rod, so it can't turn. */
export interface Box { row: number; col: number; x: number; y: number; w: number; h: number; look: Look; words: { text: string; x: number; y: number; size: number }[]; fixed: boolean; /** whose word it is when both of us wrote one: blue burns behind mint paper */ coat?: 'red' | 'blue' }

/** what can be read on it */
const read = (b: Box): string => b.words.map(w => w.text).join(' ')
/** how fast one turns when there's something else to read, in radians a second */
const ROUND = 13

const INK: Record<Look, string> = { blank: 'paperInk', want: 'ghost', said: 'paperInk', lit: 'paperInk', burns: 'paperInk', wrong: 'paperInk' }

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
  /** It comes from its thin edge and falls round to where it can be read. */
  come(): void { this.angle = 1.5; this.speed = 0.01 }
  /** It turns away until only its thin edge is left, and is gone then. @returns whether it's still there */
  private going = false
  leave(): void { this.next = null; this.going = true }
  get left(): boolean { return this.going && Math.abs(this.angle) > 1.45 && Math.abs(this.angle) < 1.7 }
  get still(): boolean { return !this.next && this.speed === 0 }
  step(dt: number): void {
    if (this.going) { const to = this.angle > 1.6 ? 1.57 : this.angle < -0.4 ? -1.57 : 1.57; this.angle += (to - this.angle) * Math.min(1, dt * 14); this.set(); return }
    if (this.next && (this.wait -= dt) <= 0) {
      const other = !this.box.fixed && this.box.look !== 'blank' && this.goal.look !== 'blank' && read(this.box) !== read(this.goal)
      if (other && this.angle > -Math.PI / 2) { this.angle -= dt * ROUND; this.speed = 0; if (this.angle > -Math.PI / 2) { this.set(); return } } // the old letter goes round to the edge
      const f = this.next, was = this.box.look; this.next = null; f()
      if (this.box.fixed) this.angle = 0
      else if (other) { this.angle = Math.PI / 2; this.speed = -ROUND * 0.55 }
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

const P = new Vector3()
/** seconds until a rack is folded up, and until it's drawn open */
const SHUT = 0.16, OPEN = 0.4
const soft = (k: number): number => k * k * (3 - 2 * k)

export class Lanterns {
  readonly group = new Group()
  /** the ones that ride up when somebody stands on them */
  readonly lift = new Group()
  private frame = new Group(); private frameFor = ''
  /** they turn away, and then they are gone */
  private leaving: Turning[] = []
  private one = new Map<string, Turning>(); private each = new Group(); private whole = new Group()
  /** zone: whose light they stand in, a house's or their own (LIT). roll: the small ones hang on a rope ladder */
  constructor(private w: World, private g: Glyphs, private mat: RawShaderMaterial, private zone = LIT, readonly roll: Roll | null = null) { this.group.add(this.frame, this.each, this.whole, this.lift); if (roll) this.group.add(roll.group) }

  /** How far a rack is drawn open, like a curtain on its rods: 0 folded together at the hinge, 1 open. Which way it goes, and what comes then */
  private open = 1; private way = 1; private hinge = 0; private then: (() => void) | null = null
  /** Fold them together at x, and go on from there. */
  fold(x: number, then: () => void): void { this.hinge = x; this.way = -1; this.then = then }
  /** They come folded together at x, and are drawn open in so many seconds. */
  unfold(x: number, wait = 0): void { this.hinge = x; this.open = -wait / OPEN; this.way = 1; this.spread() }
  private spread(): void { this.group.visible = this.open > 0 || this.way < 0; const k = Math.max(0.002, soft(Math.max(0, this.open))); for (const g of [this.frame, this.each, this.whole, this.lift]) { g.scale.x = k; g.position.x = this.hinge * (1 - k) } }

  /** What holds them. key: for what it was built, it is only built again when that changes. */
  hold(key: string, draw: (put: Put) => void): void { if (key === this.frameFor) return; this.frameFor = key; clear(this.frame); prop(this.w, this.frame, key.length, RULES, draw, this.zone) }

  /** Show these. The first one that changes does so after `start` seconds, the last one `spread` later. */
  show(boxes: Box[], start = 0, spread = 0): void {
    clear(this.whole); if (!this.one.size) clear(this.lift) // what hung there as one piece
    const hung = this.one.size > 0, seen = new Set<string>(), key = (b: Box): string => `${b.row},${b.col}`, order = boxes; let k = 0
    const gap = Math.min(0.13, spread / Math.max(1, order.length)), quick = Math.min(0.02, gap); let j = 0
    for (const b of order) {
      const home = b.fixed ? this.lift : this.roll?.rung(b.row) ?? this.each, old = this.one.get(key(b)), was = old?.group.parent === home ? old : undefined, o = was?.goal; seen.add(key(b)) // (what hung on a rung that is being rolled up goes away with it)
      if (was && o && o.x === b.x && o.y === b.y && o.w === b.w && o.h === b.h) { if (JSON.stringify(o) !== JSON.stringify(b)) was.change(b, start + (o.look !== 'blank' && read(o) !== read(b) ? j++ * quick : k++ * gap), this.shows(was, b, k, gap, order.length)); continue }
      if (was ?? (old && old.group.parent === this.lift)) this.drop(old!)
      const from: Box = b.look === 'blank' || b.look === 'want' || b.fixed ? b : { ...b, look: 'blank', words: [] }, t = new Turning(from)
      this.one.set(key(b), t); this.paint(t.group, from); home.add(t.group)
      if (b.look === 'want') { if (hung) t.come(); else t.kick(-1.6) } // on a rod that is there already it comes from its edge, with a new rope it swings
      if (from !== b) t.change(b, start + k++ * gap, this.shows(t, b, k, gap, order.length))
    }
    for (const [name, t] of this.one) if (!seen.has(name)) { if (this.roll && t.group.parent === this.roll.rung(t.box.row)) { t.leave(); this.leaving.push(t) } else if (!this.roll) this.drop(t); this.one.delete(name) }
  }
  /** All of them as one piece, hanging still. */
  rest(boxes: Box[]): void {
    for (const t of this.one.values()) this.drop(t); this.one.clear(); clear(this.whole); clear(this.lift)
    for (const [into, list] of [[this.whole, boxes.filter(b => !b.fixed)], [this.lift, boxes.filter(b => b.fixed)]] as const) {
      props(this.w, into, RULES, list.map(b => ({ at: [b.x, b.y, OUT], seed: diceOf(b), draw: put => { for (const q of partsOf(b, b.look === 'blank' && !b.fixed)) put(...q) } })), this.zone)
      this.write(into, list, true)
    }
  }
  /** What happens when its turn comes: it shows its other side, and one hears it in the same picture. A letter that takes fire sings, one that's wrong is only wood, and on the house they climb. n: the how manieth it is of so many, every so many seconds one */
  private shows(t: Turning, b: Box, n: number, gap: number, of: number): () => void {
    return () => {
      const was = t.box.look; t.box = b; this.paint(t.group, b); if (b.look === was || !b.words.length || (n - 1) % Math.max(1, Math.ceil(0.08 / Math.max(gap, 0.001))) > 0) return
      const at = t.group.getWorldPosition(P), steps = Math.min(of, 9)
      if (this.roll) { if (b.look === 'burns') noise('letter', { at }); else if (b.look === 'wrong') noise('set', { at, force: 0.4, n: 0, gain: 0.8 }) } else if (b.look === 'lit') noise('lamp', { at, n: Math.round(((n - 1) / Math.max(1, of - 1)) * (steps - 1)), of: steps, gain: 0.7 })
    }
  }
  touch(row: number, col: number): void { this.one.get(`${row},${col}`)?.kick(1.8) }
  /** True when none of them moves any more. */
  step(dt: number): boolean {
    let still = this.open === 1 && !this.then; this.roll?.step(dt)
    if (!still) {
      this.open = Math.min(1, this.open + this.way * dt / (this.way > 0 ? OPEN : SHUT)); if (this.way < 0) this.open = Math.max(0, this.open); this.spread()
      if (this.way < 0 && this.open === 0) { const f = this.then; this.then = null; this.way = 1; f?.() }
    }
    for (const t of this.one.values()) { t.step(dt); still &&= t.still }
    this.leaving = this.leaving.filter(t => { t.step(dt); if (!t.left) return true; this.drop(t); return false })
    return still
  }
  get loose(): boolean { return this.one.size > 0 }
  /** One of them still turns. */
  get moves(): boolean { return this.open < 1 || this.leaving.length > 0 || !!this.then || [...this.one.values()].some(t => !t.still) }
  /** Do they hang in these places already? */
  hangs(boxes: Box[]): boolean { return this.one.size === boxes.length && boxes.every(b => { const o = this.one.get(`${b.row},${b.col}`)?.goal; return !!o && Math.abs(o.x - b.x) + Math.abs(o.y - b.y) + Math.abs(o.w - b.w) + Math.abs(o.h - b.h) < 1e-3 }) }
  dispose(): void { clear(this.group); this.group.removeFromParent() }

  private drop(t: Turning): void { clear(t.group); t.group.removeFromParent() }
  private paint(into: Group, b: Box): void { clear(into); prop(this.w, into, diceOf(b), RULES, put => { for (const q of partsOf(b)) put(...q) }, this.zone); this.write(into, [b], false) }
  private write(into: Group, list: Box[], placed: boolean): void {
    const s = new Sink(), p = new Pen(s).free(0, 0, 0); p.zone = this.zone; p.flag = 4
    for (const b of list) { p.ink(INK[b.look]); p.id = 250; for (const q of b.words) write(p, this.g, q.text, (placed ? b.x : 0) + q.x, (placed ? b.y : 0) + q.y, (placed ? OUT : 0) + DEEP / 2 - 0.022, q.size) }
    if (!s.count) return
    const m = new Mesh(s.build(), this.mat); m.frustumCulled = false; into.add(m)
  }
}
/** Every lantern has its own dice: how worn it is. It keeps them, whether it turns or hangs still with the others. */
const diceOf = (b: Box): number => b.row * 31 + b.col + 3
/**
 * What a lantern this big is made of, with its middle at 0. All the letters of a program are equally big, and each of them turns again and again, so
 * their shapes are worked out only once: that was two thirds of the time it took to turn one, in the very picture in which somebody pressed a key.
 * back: seen from behind, for one that hangs still.
 */
const shapes = new Map<string, readonly [name: string, of: string, S: Shape][]>()
function partsOf(b: Box, back = false): readonly [name: string, of: string, S: Shape][] {
  const mint = b.coat === 'blue', k = [b.w.toFixed(4), b.h.toFixed(4), b.look, mint, b.fixed, back].join(' '), was = shapes.get(k); if (was) return was
  const list: [string, string, Shape][] = [], put: Put = (name, of, S) => { list.push([name, of, back ? turned(S) : S]) }
  if (b.fixed) grips(put, b.w, b.h); lantern(put, b.w, b.h, b.look, '', [0, 0, 0], mint)
  if (shapes.size > 60) shapes.clear(); shapes.set(k, list); return list
}
/** the same shape with its back to us */
function turned(S: Shape): Shape { const o = Object.assign(Object.create(Object.getPrototypeOf(S) as object) as Shape, S); o.p = S.p.map(([x, y, z]): V3 => [x, -y, -z]); return o }
