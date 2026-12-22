/**
 * The boards of the nights, and of an owner's wishes, beside the sign with the code. Two iron bars hang from an arm on the sign's left post, and between
 * them sits one slat of wood for each, as on the old boards in a harbour that say which boats are in. A slat turns round its own long axis: its
 * dark side says what has to come true, its golden side says the same once it does. Where a night went wrong one pin has slipped out and the slat hangs
 * crooked. A brass hand slides down the left bar to the one that is looked at.
 *
 * The page says where each of them is and what stands on it (stage/nights.ts). Here it's built, painted and moved.
 * In the sign's own metres, DOTS of the page long each: x to the right from the middle of the face, y up from its upper edge.
 */
import { BufferAttribute, BufferGeometry, Group, Mesh } from 'three'
import { noise } from '../audio/noise'
import { writingPaint } from '../render/paint/writing'
import type { Night } from '../stage/nights'
import { lathe, rod } from './fronts/tower/build'
import { loaf, wood } from './fronts/tower/forms'
import { FACE, moved, shift } from './fronts/tower/kit'
import type { Rule } from './pieces'
import { clear, prop } from './prop'
import type { World } from './world'

/** how far in front of the sign's face the slats sit */
const OUT = 0.05
/** how far behind the sign they slide in and out, so they never pass in front of the job or the code */
const BEHIND = 0.5
const PALE = 0xf6e6c0, DARK = 0x2a1440
const RULES: Record<string, Rule> = {
  iron: ['iron metal', { ink: 1.2 }], brass: ['#d9a03f metal', { ink: 1.3 }], dark: ['#6b4226 plank', { wear: 0.35, lines: 0.08, ink: 1.4 }], gold: ['#eeb74a plank', { wear: 0.3, lines: 0.06, ink: 1.4 }], // (each is one plank, without joints, and nearly no lines: a dark one right through a word looks as if somebody had struck it out)
}

/** One line of painted words, its middle at x and its letters standing on y. */
export interface Line { text: string; x: number; y: number; size: number; ink: number; dim?: number }
/** Words painted on a board with a brush, in the light that falls on the board. */
export function painted(w: World, lines: readonly Line[], face: 'sign' | 'code' = 'sign'): Mesh {
  const g = w.ink.glyphs, P: number[] = [], U: number[] = [], C: number[] = [], I: number[] = []
  for (const l of lines) {
    let at = l.x - (g.width(l.text, face) * l.size) / 2
    for (const ch of l.text) {
      const q = g.get(ch, face), n = P.length / 3
      if (ch.trim()) {
        const x0 = at + q.x0 * l.size, x1 = at + q.x1 * l.size, y0 = l.y + q.y0 * l.size, y1 = l.y + q.y1 * l.size
        P.push(x0, y0, 0, x1, y0, 0, x1, y1, 0, x0, y1, 0); U.push(q.u0, q.v0, l.size, q.u1, q.v0, l.size, q.u1, q.v1, l.size, q.u0, q.v1, l.size); I.push(n, n + 1, n + 2, n, n + 2, n + 3)
        for (let v = 0; v < 4; v++) C.push(((l.ink >> 16) & 255) / 255, ((l.ink >> 8) & 255) / 255, (l.ink & 255) / 255, l.dim ?? 1)
      }
      at += q.adv * l.size
    }
  }
  const geo = new BufferGeometry(); geo.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); geo.setAttribute('aUV', new BufferAttribute(new Float32Array(U), 3)); geo.setAttribute('aInk', new BufferAttribute(new Float32Array(C), 4)); geo.setIndex(I)
  const m = new Mesh(geo, writingPaint(w.ink)); m.frustumCulled = false; m.renderOrder = 5; return m
}

/** One slat. It hangs on the pin at its left end, so it can also hang crooked. */
class Slat {
  readonly pin = new Group(); private axis = new Group(); private words = new Group()
  /** where it is, how far it has turned over (0 dark, 1 golden), how crooked it hangs, and how fast all of that goes */
  y = 0; private vy = 0; turn = 0; private vt = 0; lean = 0; private vl = 0
  private was = ''; private wide = 0; private high = 0
  constructor(private w: World, private seed: number) { this.pin.add(this.axis); this.axis.add(this.words) }
  dress(n: Night, wide: number, high: number, size: number): void {
    if (Math.abs(wide - this.wide) + Math.abs(high - this.high) > 0.004) {
      this.wide = wide; this.high = high; for (const c of [...this.axis.children]) if (c !== this.words) { c.traverse(o => { if (o instanceof Mesh) o.geometry.dispose() }); this.axis.remove(c) }
      const body = new Group(); this.axis.add(body); this.axis.position.x = wide / 2
      prop(this.w, body, 91 + this.seed, RULES, put => {
        for (const [side, name] of [[1, 'dark'], [-1, 'gold']] as const) put(name, name, wood([[-wide / 2, 0, side * 0.032], [0, 0.004, side * 0.032], [wide / 2, 0, side * 0.032]], high, 0.062, [0, 0, side], { seed: name + this.seed, n: 2, edge: 0.03, crooked: 0.006, chip: 0.02 }))
        put('pin', 'iron', rod([[-wide / 2 - 0.09, 0, 0], [wide / 2 + 0.09, 0, 0]], 0.03, 6))
      })
      body.traverse(o => { o.frustumCulled = false })
    }
    const now = JSON.stringify([n.lines, size.toFixed(4), n.state === 'shut']); if (now === this.was) return; this.was = now
    clear(this.words)
    for (const side of [1, -1]) {
      const m = painted(this.w, n.lines.map((text, k): Line => ({ text, x: 0, y: ((n.lines.length - 1) / 2 - k) * size * 1.1 - size * 0.3, size, ink: side > 0 ? PALE : DARK, dim: n.state === 'shut' ? 0.88 : 1 })))
      if (side > 0) m.position.z = 0.068; else { m.rotation.x = Math.PI; m.position.z = -0.068 }
      this.words.add(m)
    }
  }
  /** @param y where it belongs @returns whether it still moves */
  step(dt: number, n: Night, y: number, still: boolean): void {
    const turn = n.state === 'pass' ? 1 : 0, lean = n.state === 'fail' ? -Math.min(0.15, 0.2 / this.wide) : 0
    if (still) { this.y = y; this.turn = turn; this.lean = lean; this.vy = this.vt = this.vl = 0 }
    // a spring each: it slides to its place and stops, it turns over and swings once past the end, and out of its pin it wobbles for a moment
    const pull = (at: number, to: number, v: number, W: number, damp: number): number => v + (W * W * (to - at) - 2 * damp * W * v) * dt
    this.vy = pull(this.y, y, this.vy, 13, 1); this.y += this.vy * dt; this.vt = pull(this.turn, turn, this.vt, 12, 0.55); { const was = this.turn; this.turn += this.vt * dt; if (turn && was < 0.5 && this.turn >= 0.5) noise('shutter', { yes: true, n: this.seed }) } // (its golden side is there)
    this.vl = pull(this.lean, lean, this.vl, 11, 0.22); this.lean += this.vl * dt
    this.pin.position.set(-this.wide / 2, this.y, n.now ? 0.05 : 0); this.pin.rotation.z = this.lean; this.axis.rotation.x = -this.turn * Math.PI
  }
}

export class NightBoards {
  readonly group = new Group()
  private frame = new Group(); private bars = new Group(); private hand = new Group(); private slats: Slat[] = []; private list: readonly Night[] = []
  /** where they hang, how far they slide in behind the sign, and how far that has come: 0 they are out, 1 they are gone */
  private at = 0; private deep = 1; private up = 1
  /** they come after the paper and the values: so many seconds later */
  private wait = 0
  /** how much of their full length they hang at: pulled together like a blind while they are behind the sign, or the last one would stick out under it. short: how much that is */
  private open = 1; private vo = 0; private short = 1
  private built = ''; private going = false; private handAt = 0; private handV = 0
  constructor(private w: World, private dots: number) { this.group.add(this.frame, this.bars, this.hand); this.group.visible = false }

  /** These hang there from now on. x and y in dots of the page, from the middle of the face's upper edge. post: where the sign's own post begins, low: where its frame ends below, in own metres. still: they were there before, only the sign is new */
  show(list: readonly Night[], post: number, low: number, still = false): void {
    if (!list.length) { this.going = true; return } // it's hauled up, and only then forgotten
    const fresh = this.going || !this.list.length, d = this.dots, a = list[0]!, wide = a.w / d; this.going = false; this.list = list
    // the same letters on all of them, so big that the longest words have some wood left beside them
    const most = Math.max(...list.flatMap(n => n.lines.map(l => this.w.ink.glyphs.width(l, 'sign')))), size = Math.min(a.em, (a.w * 0.82) / most) / d
    while (this.slats.length > list.length) { const s = this.slats.pop()!; clear(s.pin); s.pin.removeFromParent() }
    list.forEach((n, i) => {
      let s = this.slats[i]; if (!s) { s = new Slat(this.w, i); this.slats.push(s); this.group.add(s.pin); s.y = i && !fresh ? this.y(i - 1) : this.y(i); if (fresh) s.turn = n.state === 'pass' ? 1 : 0 }
      s.dress(n, n.w / d, n.h / d, size)
    })
    this.at = a.x / d + wide / 2; this.deep = wide + 0.5; this.group.position.set(this.at, 0, OUT); const first = this.y(0), end = this.y(list.length - 1); this.short = Math.min(1, Math.max(0.3, (first - low - list[list.length - 1]!.h / d / 2 - 0.2) / Math.max(0.01, first - end)))
    if (fresh) { this.up = still ? 0 : 1; this.open = still ? 1 : this.short; this.vo = 0; this.wait = still ? 0 : 0.7; this.handAt = this.y(Math.max(0, list.findIndex(n => n.now))) }
    this.hangers(wide, post - this.group.position.x)
    this.step(0)
  }
  /** how long the two bars are */
  private long = 1
  private y(i: number): number { const n = this.list[i]!; return -(n.y + n.h / 2) / this.dots }
  /** the two bars, the arm they hang from, and the hand */
  private hangers(wide: number, post: number): void {
    const n = this.list, last = n[n.length - 1]!, x = wide / 2 + 0.07, top = -n[0]!.y / this.dots + 0.2, low = -(last.y + last.h) / this.dots - 0.1, key = [wide.toFixed(2), post.toFixed(2), top.toFixed(2), low.toFixed(2)].join(); if (key === this.built) return
    this.built = key; clear(this.frame); clear(this.bars); clear(this.hand); this.bars.position.y = top; this.long = top - low
    prop(this.w, this.frame, 67, RULES, put => {
      put('arm', 'iron', rod([[-x - 0.12, top, 0], [post + 0.06, top, 0]], 0.045, 7)); put('brace', 'iron', rod([[x * 0.3, top, 0], [(x * 0.3 + post) / 2 + 0.1, top - 0.1, 0], [post + 0.05, top - 0.42, 0]], 0.03, 6))
      put('tip', 'iron', moved(lathe([[0, -0.06], [0.06, -0.02], [0.06, 0.03], [0, 0.07]], 9), shift([-x - 0.14, top, 0])))
    })
    prop(this.w, this.bars, 69, RULES, put => {
      for (const s of [-1, 1]) { put('bar' + s, 'iron', rod([[s * x, 0, 0], [s * x, low - top, 0]], 0.028, 6)); put('knob' + s, 'iron', moved(lathe([[0, -0.05], [0.05, -0.02], [0.05, 0.03], [0, 0.06]], 9), shift([s * x, low - top, 0]))) }
    })
    prop(this.w, this.hand, 68, RULES, put => {
      put('ring', 'brass', moved(lathe([[0.03, -0.09], [0.066, -0.075], [0.066, 0.075], [0.03, 0.09]], 10), shift([-x, 0, 0])))
      put('point', 'brass', loaf(FACE, [[-x - 0.25, -0.032], [-x - 0.16, -0.032], [-x - 0.16, 0.032], [-x - 0.25, 0.032]], -0.02, 0.03, 0.01))
      put('head', 'brass', loaf(FACE, [[-x - 0.18, -0.085], [-x - 0.04, 0], [-x - 0.18, 0.085]], -0.02, 0.03, 0.01))
    })
    this.group.traverse(o => { o.frustumCulled = false })
  }
  step(dt: number): void {
    const { list } = this; if (!list.length) { this.group.visible = false; return }
    // they come out short and let themselves down, and pull themselves up again before they go
    const to_ = this.going || this.wait > 0 || this.up > 0.08 ? this.short : 1; this.vo += (170 * (to_ - this.open) - 19 * this.vo) * dt; this.open += this.vo * dt
    this.up = this.going ? (this.open - this.short > 0.03 ? this.up : this.up + dt * (1.2 + this.up * 5)) : (this.wait -= dt) > 0 ? this.up : this.up * Math.exp(-dt * 8); const in_ = Math.min(1, this.up) * this.deep; this.group.position.x = this.at + in_; this.group.position.z = OUT - Math.min(1, in_ * 12) * BEHIND
    if (this.going && this.up > 1) { this.list = []; for (const s of this.slats) { clear(s.pin); s.pin.removeFromParent() } this.slats = []; this.group.visible = false; return }
    this.group.visible = true; const still = !dt && this.up > 0.98
    const first = this.y(0), pulled = (y: number): number => first + (y - first) * this.open, shut = this.short < 1 ? Math.max(0, (1 - this.open) / (1 - this.short)) : 0
    for (const [i, s] of this.slats.entries()) { s.step(dt, list[i]!, this.y(i), still); s.pin.position.y = pulled(s.y); s.pin.position.z -= i * 0.075 * shut }
    this.bars.scale.y = 1 - ((first - this.y(list.length - 1)) * (1 - this.open)) / this.long
    const at = list.findIndex(n => n.now), to = this.y(Math.max(0, at)); this.handV += (196 * (to - this.handAt) - 28 * this.handV) * dt; this.handAt += this.handV * dt
    this.hand.visible = at >= 0; this.hand.position.y = pulled(this.handAt)
  }
  dispose(): void { clear(this.group); this.group.removeFromParent() }
}
