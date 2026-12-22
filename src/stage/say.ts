/**
 * Balloons. Anyone can talk: an owner, Glim, a moth, a visitor. A balloon looks for the best place there is (room.ts), and its tail always points at
 * the mouth of whoever is talking. What it looks like is in balloon.ts.
 */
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
  /** keep inside this box */
  within?: Rect
  /** never cover these, and better not those: then the balloon finds its place by itself */
  keep?: Rect[]
  spare?: { box: Rect; price: number }[]
  /** nothing may stand between the balloon and its place: the tail's longest way, in letters */
  reach?: number
}

export class Say {
  readonly el = document.createElement('div')
  private svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  private p = document.createElement('p')
  private o: SayOptions = {}
  private text = ''
  private point: Spot = { x: 0, y: 0 }
  private drawn = ''
  /** where it is, and for which mouth and size that was the best place */
  private lies: (Spot & { mx: number; my: number; w: number; h: number }) | null = null
  up = false

  constructor(parent: HTMLElement) {
    this.el.className = 'say'
    this.el.hidden = true
    this.el.append(this.svg, this.p)
    parent.append(this.el)
  }

  show(text: string, at: Spot, o: SayOptions = {}): void {
    const fresh = !this.up || text !== this.text
    this.o = o
    this.text = text
    this.up = true
    this.el.hidden = false
    this.el.setAttribute('role', 'status')
    if (fresh) this.p.replaceChildren(words(text))
    this.drawn = ''
    if (this.lies) this.lies.w = 0 // everything around it may be different now
    this.move(at)
    if (fresh) this.el.animate([{ transform: 'scale(.7) rotate(-3deg)', opacity: 0 }, { transform: 'scale(1.05) rotate(.6deg)', opacity: 1, offset: 0.65 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' })
  }

  /** The one who talks has moved. */
  move(at: Spot): void {
    if (!this.up) return
    this.point = at
    const { width = 320, size = 20, voice = 'owner', keep, reach = 3.4 } = this.o
    const box = this.o.within ?? { x0: 8, y0: 8, x1: innerWidth - 8, y1: innerHeight - 8 }
    this.p.style.fontSize = `${size}px`
    this.p.style.padding = `${size * 0.82}px ${size * 1.2}px ${size * 0.9}px`
    this.el.style.maxWidth = `${Math.min(width, box.x1 - box.x0)}px`
    this.el.style.width = 'max-content'
    const w = this.el.offsetWidth, h = this.el.offsetHeight, was = this.lies
    let spot: Spot
    // Words that jump about are hard to read. It only looks for a new place when the old one stopped being good.
    if (keep) spot = was && was.w === w && was.h === h && Math.hypot(at.x - was.mx, at.y - was.my) < size * 4 ? was : room({ w, h, mouth: at, within: box, keep, spare: this.o.spare, air: size * 1.15, was })
    else spot = this.beside(at, w, h, size, box)
    this.lies = spot === was ? was : { x: spot.x, y: spot.y, mx: at.x, my: at.y, w, h }
    const { x, y } = spot
    this.el.style.left = `${x}px`
    this.el.style.top = `${y}px`
    const t = tail({ x0: x, y0: y, x1: x + w, y1: y + h }, at, size * reach, size * 0.5)
    const from = { x: t.from.x - x, y: t.from.y - y }, to = { x: t.to.x - x, y: t.to.y - y }
    const key = `${w}|${h}|${from.x.toFixed(0)}|${to.x.toFixed(0)}|${to.y.toFixed(0)}`
    if (key === this.drawn) return
    this.drawn = key
    this.el.style.transformOrigin = `${to.x}px ${to.y}px`
    this.svg.innerHTML = balloon(w, h, { from, to }, voice, seedOf(this.text), size)
  }

  /** Simply beside whoever talks. */
  private beside(at: Spot, w: number, h: number, size: number, box: Rect): Spot {
    const { side = 'up' } = this.o, gap = size * 1.25
    let x = at.x - w / 2, y = at.y - h - gap
    if (side === 'down') y = at.y + gap
    if (side === 'left') [x, y] = [at.x - w - gap, at.y - h * 0.62]
    if (side === 'right') [x, y] = [at.x + gap, at.y - h * 0.62]
    return { x: Math.max(box.x0, Math.min(box.x1 - w, x)), y: Math.max(box.y0, Math.min(box.y1 - h, y)) }
  }

  /** What it covers now, or null. */
  get box(): Rect | null {
    return this.up && this.lies ? { x0: this.lies.x, y0: this.lies.y, x1: this.lies.x + this.lies.w, y1: this.lies.y + this.lies.h } : null
  }

  /** The lowest point of the balloon, even while it is still popping up. */
  get bottom(): number {
    return this.up ? this.el.offsetTop + this.el.offsetHeight : 0
  }

  again(): void {
    this.move(this.point)
  }

  hide(): void {
    if (!this.up) return
    this.up = false
    this.el.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.86)' }], { duration: 120 }).finished.finally(() => {
      if (!this.up) this.el.hidden = true
    })
  }
}

/** How long a line needs to be read by someone who reads slowly. */
export const readingTime = (text: string): number => 900 + text.split(/\s+/).length * 330
