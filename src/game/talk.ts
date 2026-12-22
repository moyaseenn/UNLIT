/**
 * Somebody talks to you in the street, while your hands stay on the keys. Their paper goes along with them, close to their head, with its tongue on
 * their mouth, also when they are still outside the picture. It never lies on a face, a lamp, the lantern, a key or an answer (stage/room.ts finds the
 * place, and say.ts looks again and again whether it's still good). It stays until it can be read twice slowly.
 */
import { speech } from '../audio/speech'
import type { Rect } from '../stage/plan'
import { readingTime, Say, type Mouth } from '../stage/say'
import type { Folk } from '../world/people'
import type { Game } from './game'
import { OVER } from './hint'
import { around, besideUs, faceOf, faces, lamps, mouthOf, names } from './mouth'

/** A painted name stands further back than whoever talks. When we run on, it moves a bit behind their paper, so there has to be some air. */
const aired = (b: Rect, by: number): Rect => ({ x0: b.x0 - by, y0: b.y0 - by, x1: b.x1 + by, y1: b.y1 + by })

export class Talk {
  private say = new Say()
  private who: Folk | null = null
  private left = 0
  /** how far the tip is off their mouth, because our own head is in front of it. It slides there */
  private off = { on: false, x: 0, y: 0, looks: 0 }
  /** how fast we run along the street right now, in metres a second, where we were, and how near we have come to whoever talks */
  private run = 0; private was = NaN; private near = Infinity
  /** we have stood beside them and run on: nobody opens a paper behind our back */
  private leaves = false
  constructor(private g: Game) {
    g.each(dt => this.step(dt))
  }
  /** Who is talking right now? */
  get on(): Folk | null { return this.who }
  /** more: how many seconds longer than it takes to read */
  show(who: Folk, text: string, more = 1.5): void {
    if (this.who && this.who !== who) this.who.voice = 0
    if (this.who !== who) this.off = { on: false, x: 0, y: 0, looks: 0 }
    const off = this.off; this.who = who; this.left = readingTime(text) / 1000 + more; this.near = Infinity
    const w = this.g.world, i = w.island.strip.lotAt(who.along).i
    this.say.show(text, () => this.mouth(who, off), {
      along: true, ready: () => who.there && !this.leaves, within: { x0: 14, y0: 14, x1: innerWidth - 14, y1: innerHeight * 0.82 },
      clear: () => { const k = w.kid.group.position; return { keep: [...this.taken(who, i), ...[i - 1, i, i + 1].flatMap(n => names(w, n)).map(b => aired(b, innerHeight * 0.018))], spare: [{ box: this.ahead(around(w, [k.x, k.y + 0.6, k.z], 0.5, 0.8, 0.7)), price: 160 + 240 * Math.min(3, Math.abs(this.run)) }, { box: around(w, [k.x, k.y + OVER, k.z], 0.7, 0.9, 0), price: 40 }] } },
    })
  }
  /** A box as wide as one metre round us, and as far as we get in the next second: nobody's paper opens right where we're about to run. */
  private ahead(b: Rect): Rect { const to = this.run * (b.x1 - b.x0); return { ...b, x0: b.x0 + Math.min(0, to), x1: b.x1 + Math.max(0, to) } }
  hide(): void { if (!this.who) return; this.who.voice = 0; this.who = null; this.say.hide() }
  /** What nobody may talk over: every face, every lamp, and what the house beside them says. (The key over our head gives way to the paper, see hint.ts.) */
  private taken(who: Folk, i: number): Rect[] {
    const w = this.g.world, all = [...faces(w, who), ...lamps(w, i)]; if (!this.away(who)) all.push(faceOf(w, who))
    for (let j = Math.max(0, i - 1); j <= Math.min(w.places.length - 1, i + 1); j++) for (let n = 0; n < Math.min(4, w.level(j)); n++) { const f = w.answer(j, n as 0 | 1 | 2 | 3).front; if (f) all.push(f) }
    return all
  }
  /** Somebody outside the picture calls from its edge, at the height of our own head: the street bends away there, and their real place would be far too low. */
  private mouth(who: Folk, o = this.off): Mouth {
    const w = this.g.world, p = mouthOf(w, who), out = this.away(who)
    if (!out) return o.on ? { ...p, x: p.x + o.x, y: p.y + o.y, looks: o.looks, near: p.near! * 0.4, far: p.far! * 0.4 } : p
    const b = w.kid.group.position, own = w.project([b.x, b.y + 1.9 + who.at.y - w.island.strip.ground(who.along), b.z]), k = Math.min(1, out / (innerWidth * 0.25))
    return { x: p.x < 0 ? -6 : innerWidth + 6, y: Math.max(innerHeight * 0.2, Math.min(innerHeight * 0.7, p.y + (own.y - p.y) * k)) }
  }
  /** how many dots their mouth is outside the picture */
  private away(who: Folk): number { const { x } = mouthOf(this.g.world, who); return Math.max(-x, x - innerWidth, 0) }

  private step(dt: number): void {
    const x = this.g.world.body.x, fast = dt > 0 && Math.abs(x - this.was) < 2 ? Math.max(-7, Math.min(7, (x - this.was) / dt)) : 0
    this.was = x; this.run += (fast - this.run) * Math.min(1, dt * 9)
    if (!this.who) return
    // whoever has stood beside them and walks on has heard enough: their paper rolls shut and doesn't come along behind them
    const off = Math.abs(this.who.along - x), left = this.near < 3 && off > Math.max(4.5, this.near + 3); this.near = Math.min(this.near, off)
    this.leaves = this.near < 3 && off > this.near + 0.5 && Math.abs(this.run) > 1.5 && (x - this.who.along) * this.run > 0
    const o = this.off, to = besideUs(this.g.world, mouthOf(this.g.world, this.who)), q = Math.min(1, dt * 14)
    o.x += ((to?.x ?? 0) - o.x) * q; o.y += ((to?.y ?? 0) - o.y) * q; if (to) o.looks = to.looks; o.on = !!to || Math.hypot(o.x, o.y) > 1.5
    this.left -= dt
    if (left || this.left <= 0 || this.g.busy || !this.g.world.folk.includes(this.who)) { this.hide(); return }
    this.who.voice = speech.open('owner')
  }
}
