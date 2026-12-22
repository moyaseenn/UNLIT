/**
 * Balloons. Anyone can talk: an owner, Glim, a moth, a visitor. A balloon finds
 * room for itself beside whoever is talking, stays inside its part of the
 * screen, and its tail always points at them.
 */
import { speech } from '../audio/speech'
import { balloon, seedOf, words } from './paper'

export type Voice = 'owner' | 'glim' | 'moth' | 'none'
const FILL: Record<Voice, string> = { owner: '#fdf0d2', glim: '#ffd676', moth: '#d9d2ff', none: '#fdf0d2' }

export interface SayOptions {
  voice?: Voice
  /** which way the balloon goes from the one who talks */
  side?: 'left' | 'right' | 'up' | 'down'
  /** widest it may get, in CSS pixels */
  width?: number
  /** letters in CSS pixels */
  size?: number
  /** keep inside this box */
  within?: { x0: number; y0: number; x1: number; y1: number }
}

export class Say {
  readonly el = document.createElement('div')
  private svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  private p = document.createElement('p')
  private o: SayOptions = {}
  private text = ''
  private point = { x: 0, y: 0 }
  private drawn = ''
  up = false

  constructor(parent: HTMLElement) {
    this.el.className = 'say'
    this.el.hidden = true
    this.el.append(this.svg, this.p)
    parent.append(this.el)
  }

  show(text: string, at: { x: number; y: number }, o: SayOptions = {}): void {
    const fresh = !this.up || text !== this.text
    this.o = o
    this.text = text
    this.up = true
    this.el.hidden = false
    this.el.setAttribute('role', 'status')
    if (fresh) { this.p.replaceChildren(words(text)); speech.say(o.voice ?? 'owner', text, (at.x / innerWidth) * 2 - 1) }
    this.drawn = ''
    this.move(at)
    if (fresh) this.el.animate([{ transform: 'scale(.7) rotate(-3deg)', opacity: 0 }, { transform: 'scale(1.05) rotate(.6deg)', opacity: 1, offset: 0.65 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' })
  }

  /** The one who talks has moved. */
  move(at: { x: number; y: number }): void {
    if (!this.up) return
    this.point = at
    const { side = 'up', width = 320, size = 20, voice = 'owner' } = this.o
    const box = this.o.within ?? { x0: 8, y0: 8, x1: innerWidth - 8, y1: innerHeight - 8 }
    const padX = size * 1.15
    const padY = size * 0.86
    this.p.style.fontSize = `${size}px`
    this.p.style.padding = `${padY}px ${padX}px`
    this.el.style.maxWidth = `${Math.min(width, box.x1 - box.x0)}px`
    this.el.style.width = 'max-content'
    const w = this.el.offsetWidth
    const h = this.el.offsetHeight
    const gap = size * 1.25
    let x = at.x - w / 2
    let y = at.y - h - gap
    if (side === 'down') y = at.y + gap
    if (side === 'left') [x, y] = [at.x - w - gap, at.y - h * 0.62]
    if (side === 'right') [x, y] = [at.x + gap, at.y - h * 0.62]
    x = Math.max(box.x0, Math.min(box.x1 - w, x))
    y = Math.max(box.y0, Math.min(box.y1 - h, y))
    this.el.style.left = `${x}px`
    this.el.style.top = `${y}px`
    const tx = Math.max(-gap * 2.4, Math.min(w + gap * 2.4, at.x - x))
    const ty = Math.max(-gap * 2.4, Math.min(h + gap * 2.4, at.y - y))
    const key = `${w}|${h}|${tx.toFixed(0)}|${ty.toFixed(0)}`
    if (key === this.drawn) return
    this.drawn = key
    this.el.style.transformOrigin = `${tx}px ${ty}px`
    this.svg.innerHTML = balloon(w, h, tx, ty, FILL[voice], seedOf(this.text), Math.max(2.4, size * 0.16))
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
    this.up = false; speech.hush(this.o.voice ?? 'owner')
    this.el.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.86)' }], { duration: 120 }).finished.finally(() => {
      if (!this.up) this.el.hidden = true
    })
  }
}

/** How long a line needs to be read by someone who reads slowly. */
export const readingTime = (text: string): number => 900 + text.split(/\s+/).length * 330
