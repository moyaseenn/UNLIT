/**
 * Balloons. Anyone can talk: an owner, Glim, a moth, a visitor. A balloon looks for the best place there is (room.ts), and its tail points at the mouth
 * of whoever is talking, also when they move. What it looks like is in balloon.ts.
 */
import { speech } from '../audio/speech'
import { balloon, type Voice } from './balloon'
import { seedOf, words } from './paper'
import type { Rect } from './plan'
import { room, tail, type Spot } from './room'

export type { Voice } from './balloon'

export interface SayOptions {
  voice?: Voice
  /** which way the balloon goes from the one who talks, when nobody says what has to stay visible */
  side?: 'left' | 'right' | 'up' | 'down'
  /** widest it may get, in CSS pixels */
  width?: number
  /** letters in CSS pixels */
  size?: number
  /** keep inside this box. With more than one, the first where it covers nothing */
  within?: Rect | Rect[]
  /** never cover these, and better not those: then the balloon finds its place by itself */
  keep?: Rect[]
  spare?: { box: Rect; price: number }[]
  /** the face round the mouth, measured from the mouth: the tail stops in front of it */
  face?: Rect
  /** how long the tail may get, in letters */
  reach?: number
  /** how far it stays away from the mouth, in letters, when nobody says what has to stay visible */
  gap?: number
}

export class Say {
  readonly el = document.createElement('div')
  private svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  private p = document.createElement('p')
  private o: SayOptions = {}
  private text = ''
  private mouth: Spot | (() => Spot) = { x: 0, y: 0 }
  private drawn = ''
  private w = 0
  private h = 0
  /** where it is, and for which mouth that was the best place */
  private lies: (Spot & { mx: number; my: number }) | null = null
  private frame = 0
  up = false

  constructor(parent: HTMLElement) {
    this.el.className = 'say'
    this.el.hidden = true
    this.el.append(this.svg, this.p)
    parent.append(this.el)
  }

  /** at: where the words come from. A mouth that moves is asked again in every picture. */
  show(text: string, at: Spot | (() => Spot), o: SayOptions = {}): void {
    const fresh = !this.up || text !== this.text
    this.o = o
    this.text = text
    this.mouth = at
    this.up = true
    this.el.hidden = false
    this.el.setAttribute('role', 'status')
    if (fresh) { this.p.replaceChildren(words(text)); speech.say(o.voice ?? 'owner', text, ((typeof at === 'function' ? at() : at).x / innerWidth) * 2 - 1) }
    this.again()
    if (fresh) this.el.animate([{ transform: 'scale(.7) rotate(-3deg)', opacity: 0 }, { transform: 'scale(1.05) rotate(.6deg)', opacity: 1, offset: 0.65 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' })
    cancelAnimationFrame(this.frame)
    if (typeof at === 'function') this.frame = requestAnimationFrame(this.follow)
  }

  private follow = (): void => {
    if (!this.up || typeof this.mouth !== 'function') return
    this.move(this.mouth())
    this.frame = requestAnimationFrame(this.follow)
  }

  /** Everything around it may be different now: measure it and look for the best place once more. */
  again(): void {
    if (!this.up) return
    const { width = 320, size = 20 } = this.o, wide = Math.max(...this.boxes.map(b => b.x1 - b.x0))
    this.p.style.fontSize = `${size}px`
    this.p.style.padding = `${size * 0.82}px ${size * 1.2}px ${size * 0.9}px`
    this.el.style.maxWidth = `${Math.min(width, wide)}px`
    this.el.style.width = 'max-content'
    this.w = this.el.offsetWidth
    this.h = this.el.offsetHeight
    this.drawn = ''
    if (this.lies) this.lies.mx = 1e6 // so it looks again, and stays where it is if that's still good
    this.move(typeof this.mouth === 'function' ? this.mouth() : this.mouth)
  }

  private get boxes(): Rect[] {
    const { within } = this.o
    return within ? (Array.isArray(within) ? within : [within]) : [{ x0: 8, y0: 8, x1: innerWidth - 8, y1: innerHeight - 8 }]
  }

  /** The one who talks has moved. */
  move(at: Spot): void {
    if (!this.up) return
    const { size = 20, voice = 'owner', keep, reach = 3.4, face } = this.o, { w, h, lies: was } = this
    // Words that jump about are hard to read, so it only looks for a new place when the old one stopped being good.
    if (!was || Math.hypot(at.x - was.mx, at.y - was.my) > size * 5) {
      let spot: Spot | null = null
      if (keep) for (const within of this.boxes) { const found = room({ w, h, mouth: at, within, keep, spare: this.o.spare, air: size * 1.15, was }); if (!spot || found.free) spot = found; if (found.free) break }
      spot ??= this.beside(at, w, h, size, this.boxes[0]!)
      this.lies = { x: spot.x, y: spot.y, mx: at.x, my: at.y }
    }
    const { x, y } = this.lies!
    const t = tail({ x0: x, y0: y, x1: x + w, y1: y + h }, at, size * reach, size * 0.45, face && { x0: at.x + face.x0, y0: at.y + face.y0, x1: at.x + face.x1, y1: at.y + face.y1 })
    const from = { x: t.from.x - x, y: t.from.y - y }, to = { x: t.to.x - x, y: t.to.y - y }, two = (n: number): number => Math.round(n / 2)
    const key = `${x}|${y}|${w}|${h}|${two(from.x)}|${two(to.x)}|${two(to.y)}`
    if (key === this.drawn) return
    this.drawn = key
    this.el.style.left = `${x}px`
    this.el.style.top = `${y}px`
    this.el.style.transformOrigin = `${to.x}px ${to.y}px`
    this.svg.innerHTML = balloon(w, h, { from, to }, voice, seedOf(this.text), size)
  }

  /** Simply beside whoever talks. */
  private beside(at: Spot, w: number, h: number, size: number, box: Rect): Spot {
    const { side = 'up' } = this.o, gap = size * (this.o.gap ?? 1.25)
    let x = at.x - w / 2, y = at.y - h - gap
    if (side === 'down') y = at.y + gap
    if (side === 'left') [x, y] = [at.x - w - gap, at.y - h * 0.62]
    if (side === 'right') [x, y] = [at.x + gap, at.y - h * 0.62]
    return { x: Math.max(box.x0, Math.min(box.x1 - w, x)), y: Math.max(box.y0, Math.min(box.y1 - h, y)) }
  }

  /** What it covers, or null when nobody talks. */
  get box(): Rect | null {
    return this.up && this.lies ? { x0: this.lies.x, y0: this.lies.y, x1: this.lies.x + this.w, y1: this.lies.y + this.h } : null
  }

  /** The lowest point of the balloon, even while it is still popping up. */
  get bottom(): number {
    return this.box?.y1 ?? 0
  }

  hide(): void {
    if (!this.up) return
    this.up = false
    speech.hush(this.o.voice ?? 'owner')
    this.lies = null
    cancelAnimationFrame(this.frame)
    this.el.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.86)' }], { duration: 120 }).finished.finally(() => {
      if (!this.up) this.el.hidden = true
    })
  }
}

/** How long a line needs to be read by someone who reads slowly. */
export const readingTime = (text: string): number => 900 + text.split(/\s+/).length * 330
