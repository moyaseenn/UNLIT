/**
 * Somebody talks to you in the street, while your hands stay on the keys. One balloon at a time, always above whoever is talking and
 * never over them, with its tail on their mouth, also when they are still outside the picture. It stays until it can be read twice slowly.
 */
import { speech } from '../audio/speech'
import { readingTime, Say } from '../stage/say'
import type { Folk } from '../world/people'
import type { Game } from './game'

export class Talk {
  private box = document.createElement('div')
  private say: Say
  private who: Folk | null = null
  private left = 0
  constructor(private g: Game) {
    this.box.className = 'stage talk'; document.body.append(this.box); this.say = new Say(this.box)
    g.each(dt => this.step(dt))
  }
  /** Who is talking right now? */
  get on(): Folk | null { return this.who }
  /** more: how many seconds longer than it takes to read */
  show(who: Folk, text: string, more = 1.5): void {
    if (this.who && this.who !== who) this.who.voice = 0
    this.who = who; this.left = readingTime(text) / 1000 + more
    const size = Math.max(16, Math.min(34, innerHeight * 0.03))
    this.say.show(text, this.mouth(who), { side: 'up', size, width: size * 15, within: { x0: 12, y0: 12, x1: innerWidth - 12, y1: innerHeight - 12 } })
  }
  hide(): void { if (!this.who) return; this.who.voice = 0; this.who = null; this.say.hide() }
  /** Somebody outside the picture calls from its edge, at the height of our own head: the street bends away there, and their real place would be far too low. */
  private mouth(who: Folk): { x: number; y: number } {
    const w = this.g.world, p = w.project([who.at.x, who.at.y + who.tall + 0.12, who.at.z]), out = Math.max(-p.x, p.x - innerWidth, 0); if (!out) return p
    const b = w.kid.group.position, own = w.project([b.x, b.y + 1.9 + who.at.y - w.island.strip.ground(who.along), b.z]), k = Math.min(1, out / (innerWidth * 0.25))
    return { x: p.x < 0 ? -40 : innerWidth + 40, y: Math.max(innerHeight * 0.2, Math.min(innerHeight * 0.7, p.y + (own.y - p.y) * k)) }
  }
  private step(dt: number): void {
    if (!this.who) return
    this.left -= dt
    if (this.left <= 0 || this.g.busy || !this.g.world.folk.includes(this.who)) { this.hide(); return }
    this.who.voice = speech.open('owner'); this.say.move(this.mouth(this.who))
  }
}
