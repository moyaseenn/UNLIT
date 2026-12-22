/**
 * Somebody talks to you in the street, while your hands stay on the keys. Their paper goes along with them, close to their head and never over
 * a face or a lamp, with its tongue on their mouth, also when they are still outside the picture. It stays until it can be read twice slowly.
 */
import { speech } from '../audio/speech'
import { readingTime, Say, type Mouth } from '../stage/say'
import type { Folk } from '../world/people'
import type { Game } from './game'
import { around, faceOf, faces, lamps, mouthOf, names } from './mouth'

export class Talk {
  private say = new Say()
  private who: Folk | null = null
  private left = 0
  constructor(private g: Game) {
    g.each(dt => this.step(dt))
  }
  /** Who is talking right now? */
  get on(): Folk | null { return this.who }
  /** more: how many seconds longer than it takes to read */
  show(who: Folk, text: string, more = 1.5): void {
    if (this.who && this.who !== who) this.who.voice = 0
    this.who = who; this.left = readingTime(text) / 1000 + more
    const w = this.g.world, i = w.island.strip.lotAt(who.along).i, out = this.away(who) > 0, k = w.kid.group.position
    // over their head and before us: whoever we run towards comes into the picture there
    this.say.show(text, () => this.mouth(who), { along: true, within: { x0: 14, y0: 14, x1: innerWidth - 14, y1: innerHeight * 0.86 }, keep: [...faces(w, who), ...(out ? [] : [faceOf(w, who)]), ...lamps(w, i)], spare: [...names(w, i).map(box => ({ box, price: 160 })), { box: around(w, [k.x, k.y + 0.6, k.z], 0.5, 0.8, 0.7), price: 160 }] })
  }
  hide(): void { if (!this.who) return; this.who.voice = 0; this.who = null; this.say.hide() }
  /** Somebody outside the picture calls from its edge, at the height of our own head: the street bends away there, and their real place would be far too low. */
  private mouth(who: Folk): Mouth {
    const w = this.g.world, p = mouthOf(w, who), out = this.away(who); if (!out) return p
    const b = w.kid.group.position, own = w.project([b.x, b.y + 1.9 + who.at.y - w.island.strip.ground(who.along), b.z]), k = Math.min(1, out / (innerWidth * 0.25))
    return { x: p.x < 0 ? -6 : innerWidth + 6, y: Math.max(innerHeight * 0.2, Math.min(innerHeight * 0.7, p.y + (own.y - p.y) * k)) }
  }
  /** how many dots their mouth is outside the picture */
  private away(who: Folk): number { const { x } = this.g.world.project([who.lips.x, who.lips.y, who.lips.z]); return Math.max(-x, x - innerWidth, 0) }
  private step(dt: number): void {
    if (!this.who) return
    this.left -= dt
    if (this.left <= 0 || this.g.busy || !this.g.world.folk.includes(this.who)) { this.hide(); return }
    this.who.voice = speech.open('owner')
  }
}
