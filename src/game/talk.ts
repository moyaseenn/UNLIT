/**
 * Somebody talks to you in the street, while your hands stay on the keys. Their paper hangs over their head, with its tongue on their mouth, also when
 * they are still outside the picture. It never lies on a face, a lamp, the lantern, a key or an answer (stage/room.ts finds the place), and it's hung up
 * for the picture as it will be when the camera has come to rest, because after that it stays where it is and only goes along with them. It's there until
 * it can be read twice slowly, whatever else comes into the picture. Nobody says the same sentence twice, and nobody cuts anybody short.
 */
import { speech } from '../audio/speech'
import type { Rect } from '../stage/plan'
import { readingTime, Say, type Mouth } from '../stage/say'
import type { Folk } from '../world/people'
import type { Game } from './game'
import { OVER } from './hint'
import { around, besideUs, faceOf, faces, lamps, mouthOf, names } from './mouth'

/** so much less is in the picture when the camera has come as near as it does (world/follow.ts) */
const CLOSER = 0.34
/** seconds before anybody may say the same again */
const AGAIN = 240
/** a paper that has been open for so many seconds was seen, and doesn't open a second time */
const SEEN = 0.35
/** A painted name stands further back than whoever talks. When we run on, it moves a bit behind their paper, so there has to be some air. */
const aired = (b: Rect, by: number): Rect => ({ x0: b.x0 - by, y0: b.y0 - by, x1: b.x1 + by, y1: b.y1 + by })

export class Talk {
  private say = new Say()
  private who: Folk | null = null
  private text = ''
  /** seconds until it has been read twice, and they only count while it's open. How long it has been waiting for a place, and how long it has been open */
  private left = 0; private waits = 0; private open = 0
  /** what somebody else wants to say as soon as this has been read, and since when */
  private next: { who: Folk; text: string; more: number; age: number } | null = null
  /** what has been said lately, and when that was */
  private heard = new Map<string, number>()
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
  /** Has this been open long enough to be seen? A paper that's gone before it was open hasn't told anybody anything. */
  told(text: string): boolean { return this.heard.has(text) }
  /** more: how many seconds longer than it takes to read */
  show(who: Folk, text: string, more = 1.5): void {
    if (this.who && text === this.text) return // that's what they are saying
    if ((this.heard.get(text) ?? -Infinity) > this.g.world.clock - AGAIN) return
    if (this.who && this.open > 0 && this.open < readingTime(this.text) / 1000) { this.next = { who, text, more, age: 0 }; return }
    if (this.who && this.who !== who) this.who.voice = 0
    if (this.who !== who) this.off = { on: false, x: 0, y: 0, looks: 0 }
    const off = this.off; this.who = who; this.text = text; this.left = readingTime(text) / 1000 + more; this.waits = this.open = 0; this.next = null; this.near = Infinity
    const w = this.g.world, i = w.island.strip.lotAt(who.along).i
    this.say.show(text, () => this.mouth(who, off), {
      along: true, drift: () => this.drift(who), ready: () => who.there && !this.leaves && this.calm(who), within: { x0: 14, y0: 14, x1: innerWidth - 14, y1: innerHeight * 0.82 },
      clear: () => {
        const k = w.kid.group.position, soon = this.coming(who), calls = Math.abs(who.along - w.body.x) > 7, called = [i - 1, i, i + 1].flatMap(n => names(w, n)).map(b => aired(b, innerHeight * 0.018)), later = [...called, ...lamps(w, i)].map(soon)
        return {
          keep: [...this.taken(who, i), ...called, ...(calls ? [] : later)],
          spare: [
            { box: this.ahead(around(w, [k.x, k.y + 0.6, k.z], 0.5, 0.8, 0.7)), price: 160 + 240 * Math.min(3, Math.abs(this.run)) }, { box: this.between(who), price: 400 }, { box: around(w, [k.x, k.y + OVER, k.z], 0.7, 0.9, 0), price: 40 },
            ...(calls ? later.map(box => ({ box, price: 700 })) : []), // (whoever calls from far away has to be heard, so there it's only better not to)
          ],
        }
      },
    })
  }
  /**
   * When two of them meet, the camera comes closer, and a name or a lamp gets bigger and moves away from their mouth. The paper doesn't: it hangs so many dots from
   * the mouth. So it keeps clear of where such a thing is now, of where it will be, and of the way there.
   */
  private coming(who: Folk): (b: Rect) => Rect {
    const w = this.g.world, z = (1 - CLOSER * w.follow.spot.near) / (1 - CLOSER), { x, y } = this.mouth(who), far = (v: number, o: number): number => o + (v - o) * z
    return b => ({ x0: Math.min(b.x0, far(b.x0, x)), y0: Math.min(b.y0, far(b.y0, y)), x1: Math.max(b.x1, far(b.x1, x)), y1: Math.max(b.y1, far(b.y1, y)) })
  }
  /** A box as wide as one metre round us, and as far as we get in the next second: nobody's paper opens right where we're about to run. */
  private ahead(b: Rect): Rect { const to = this.run * (b.x1 - b.x0); return { ...b, x0: b.x0 + Math.min(0, to), x1: b.x1 + Math.max(0, to) } }
  /** Where we walk when we go up to them or past them: from us to them and a bit further, as high as we jump. */
  private between(who: Folk): Rect {
    const w = this.g.world, k = w.kid.group.position, us = around(w, [k.x, k.y + 0.6, k.z], 1.2, 1.15, 0.7), { x } = mouthOf(w, who), side = (us.x1 - us.x0) / 2
    return { ...us, x0: Math.min(us.x0, x - side), x1: Math.max(us.x1, x + side) }
  }
  /** How far their mouth will have moved on the page when the camera has caught up with us, as if we went on for half a second and then stood still. */
  private drift(who: Folk): { x: number; y: number } {
    const w = this.g.world, from = w.follow.spot, to = w.follow.later(w.body, w.ground), at = this.mouth(who), m = around(w, [who.at.x, who.at.y + 1, who.at.z], 0.5, 0.5, 0.5), metre = m.x1 - m.x0
    const x = Math.max(0, Math.min(innerWidth, at.x + (from.s - to.s) * metre)), y = Math.max(0, Math.min(innerHeight, at.y + (to.lift - from.lift) * metre))
    return { x: x - at.x, y: y - at.y }
  }
  /** Nobody opens a paper while the picture still rushes along, after a fall for instance: it would be out of it again before anybody had read a word. */
  private calm(who: Folk): boolean { const { x, y } = this.drift(who), b = this.g.world.body; return !!(b.on ?? b.rope ?? b.line) && Math.abs(x) < innerWidth * 0.3 && Math.abs(y) < innerHeight * 0.12 }
  hide(): void {
    if (!this.who) return
    if (this.open > SEEN) this.heard.set(this.text, this.g.world.clock)
    this.who.voice = 0; this.who = null; this.say.hide()
  }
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
    const { next } = this; if (next) { next.age += dt; if (next.age > 6 || this.g.busy) this.next = null; else if (!this.who || this.open > readingTime(this.text) / 1000) { this.hide(); this.next = null; this.show(next.who, next.text, next.more) } }
    if (!this.who) return
    if (!this.say.up) { this.hide(); return } // they have gone too far away for that
    // whoever has stood beside them and walks on has heard enough: their paper rolls shut and doesn't come along behind them
    const off = Math.abs(this.who.along - x), left = this.near < 3 && off > Math.max(4.5, this.near + 3); this.near = Math.min(this.near, off)
    this.leaves = this.near < 3 && off > this.near + 0.5 && Math.abs(this.run) > 1.5 && (x - this.who.along) * this.run > 0
    const o = this.off, to = besideUs(this.g.world, mouthOf(this.g.world, this.who)), q = Math.min(1, dt * 14)
    o.x += ((to?.x ?? 0) - o.x) * q; o.y += ((to?.y ?? 0) - o.y) * q; if (to) o.looks = to.looks; o.on = !!to || Math.hypot(o.x, o.y) > 1.5
    if (this.say.legible) { this.open += dt; this.left -= dt } else if (!this.open) this.waits += dt
    if (left || this.waits > 5 || this.left <= 0 || this.g.busy || !this.g.world.folk.includes(this.who)) { this.hide(); return }
    this.who.voice = speech.open('owner')
  }
}
