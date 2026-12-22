/**
 * Somebody talks to you in the street, while your hands stay on the keys. Their paper goes along with them, close to their head, with its tongue on
 * their mouth, also when they are still outside the picture. It never lies on a face, a lamp, the lantern, a key or an answer (stage/room.ts finds the
 * place), and when its place isn't good any more it glides to a better one. It stays until it can be read twice slowly.
 */
import { speech } from '../audio/speech'
import type { Rect } from '../stage/plan'
import { readingTime, Say, type Mouth } from '../stage/say'
import type { V3 } from '../world/pen'
import type { Folk } from '../world/people'
import type { Game } from './game'
import { around, faceOf, faces, lamps, mouthOf, names } from './mouth'

/** seconds a paper may lie on something before it looks for another place, and how often it looks */
const BAD = 0.12, LOOKS = 0.3
/** so many metres over our feet hangs every key that is for us */
const KEY = 1.8

export class Talk {
  private say = new Say()
  private who: Folk | null = null
  private text = ''
  private left = 0
  private bad = 0; private since = 0
  /** how fast we go by, metres a second, and where we were */
  private run = 0; private last = 0
  constructor(private g: Game) {
    g.each(dt => this.step(dt))
  }
  /** Who is talking right now? */
  get on(): Folk | null { return this.who }
  /** more: how many seconds longer than it takes to read */
  show(who: Folk, text: string, more = 1.5): void {
    if (this.who && this.who !== who) this.who.voice = 0
    this.who = who; this.text = text; this.left = readingTime(text) / 1000 + more; this.bad = this.since = 0; this.lay()
  }
  hide(): void { if (!this.who) return; this.who.voice = 0; this.who = null; this.say.hide() }

  private lay(): void {
    const who = this.who!, w = this.g.world, i = w.island.strip.lotAt(who.along).i, k = w.kid.group.position
    this.say.show(this.text, () => this.mouth(who), {
      along: true, within: { x0: 14, y0: 14, x1: innerWidth - 14, y1: innerHeight * 0.86 }, keep: this.taken(who, i),
      spare: [...names(w, i).map(box => ({ box, price: 160 })), { box: around(w, [k.x, k.y + 0.6, k.z], 0.5, 0.8, 0.7), price: 160 }],
    })
  }
  /** What nobody may talk over: every face, every lamp, the keys that hang in the air, and what the house beside them says. */
  private taken(who: Folk, i: number): Rect[] {
    const w = this.g.world, b = w.body, k = w.kid.group.position, all = [...faces(w, who), ...lamps(w, i)]; if (!this.away(who)) all.push(faceOf(w, who))
    for (const e of document.querySelectorAll('.hint.on')) { const r = e.getBoundingClientRect(); if (r.width) all.push({ x0: r.left, y0: r.top, x1: r.right, y1: r.bottom }) }
    // the place over our heads belongs to the key, also before it's there, so nobody has to move over for it. It's wider where we run to
    if (Math.abs(who.along - b.x) < 7) { const m = w.project([k.x, k.y + KEY, k.z]), half = Math.min(74, innerHeight * 0.095), on = (this.run * innerHeight) / 32; all.push({ x0: m.x - half + Math.min(0, on), y0: m.y - innerHeight * 0.095, x1: m.x + half + Math.max(0, on), y1: m.y }) }
    for (let n = 0; n < Math.min(4, w.level(i)); n++) { const f = w.answer(i, n as 0 | 1 | 2 | 3).front; if (f) all.push(f) }
    return all
  }
  /** Somebody outside the picture calls from its edge, at the height of our own head: the street bends away there, and their real place would be far too low. */
  private mouth(who: Folk): Mouth {
    const w = this.g.world, p = mouthOf(w, who), out = this.away(who); if (!out) return p
    const b = w.kid.group.position, own = w.project([b.x, b.y + 1.9 + who.at.y - w.island.strip.ground(who.along), b.z]), k = Math.min(1, out / (innerWidth * 0.25))
    return { x: p.x < 0 ? -6 : innerWidth + 6, y: Math.max(innerHeight * 0.2, Math.min(innerHeight * 0.7, p.y + (own.y - p.y) * k)) }
  }
  /** how many dots their mouth is outside the picture */
  private away(who: Folk): number { const { x } = mouthOf(this.g.world, who); return Math.max(-x, x - innerWidth, 0) }

  /** While two of them talk her lantern stays out of the way, or it would hang in front of a face, and she looks at whoever is talking. */
  private listens(): void {
    const w = this.g.world, k = w.kid as { aside?: number; reacts?: { listen?(place: V3 | null): void } }, who = this.who, by = who && Math.abs(who.along - w.body.x) < 3.2 && Math.abs(who.at.y - w.body.y) < 2.5
    k.aside = by || w.shot.k === 'stage' ? 1 : 0
    k.reacts?.listen?.(who ? [who.at.x, who.at.y + who.tall - 0.12, who.at.z] : null)
  }
  private step(dt: number): void {
    const x = this.g.world.body.x; if (dt > 0) this.run += (Math.max(-7, Math.min(7, (x - this.last) / dt)) - this.run) * Math.min(1, dt * 9); this.last = x
    this.listens(); if (!this.who) return
    this.left -= dt; this.since += dt
    if (this.left <= 0 || this.g.busy || !this.g.world.folk.includes(this.who)) { this.hide(); return }
    this.who.voice = speech.open('owner')
    // does it still lie well? What is in its way moves too
    const l = this.say.lies; if (!l || !this.say.up || this.since < LOOKS) return
    const i = this.g.world.island.strip.lotAt(this.who.along).i, on = this.taken(this.who, i).some(r => r.x0 < l.x1 && r.x1 > l.x0 && r.y0 < l.y1 && r.y1 > l.y0)
    this.bad = on ? this.bad + dt : 0; if (this.bad > BAD) { this.bad = this.since = 0; this.lay() }
  }
}
