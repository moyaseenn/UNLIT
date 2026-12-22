/**
 * Glim on the page. Its body burns in the world (world/life/flame.ts paints it, flame-glim.ts carries it out of the lantern and home again), so it is
 * one flame, lit and painted like everything else, and never two. Here the page only says where it should be, what it feels and what it looks at.
 * On the canvas over the code are only sparks and the values it carries. Everything here is in CSS pixels.
 */
import type { Mood } from '../world/life/flame'
import { errand } from '../world/life/flame-errand'
import type { Editor } from './editor'
import './flame.css'

export type { Mood }

interface Spark {
  x: number
  y: number
  vx: number
  vy: number
  age: number
  life: number
  size: number
}

interface Parcel {
  text: string
  x0: number
  y0: number
  x1: number
  y1: number
  lift: number
  t: number
  life: number
  size: number
  colour: string
  done: () => void
}

const ease = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const mix = (a: number, b: number, t: number): number => a + (b - a) * t

export class Flame {
  readonly canvas = document.createElement('canvas')
  private c: CanvasRenderingContext2D
  /** the middle of its foot */
  x = 0
  y = 0
  /** one size of it is a little more than half as high as it stands */
  size = 34
  mood: Mood = 'calm'
  private want = false
  private hop: { x0: number; y0: number; x1: number; y1: number; lift: number; t: number; life: number; done: () => void } | null = null
  private sparks: Spark[] = []
  private parcels: Parcel[] = []
  private lookAt: { x: number; y: number } | null = null
  private frame = 0
  private last = 0
  /** 1 is normal; the stage raises it when somebody presses skip */
  speed = 1
  still = false
  /** small enough to walk between the lines without standing on the one above */
  small = false
  /** it runs along a line in the gap over the letters, this many times as small. 1 = it doesn't */
  low = 1
  private grown = 1
  private words = 0
  private waiting: (() => void)[] = []

  constructor(parent: HTMLElement) {
    this.canvas.className = 'flame'
    this.canvas.setAttribute('aria-hidden', 'true')
    this.c = this.canvas.getContext('2d')!
    parent.append(this.canvas)
    this.resize()
    const loop = (now: number) => {
      this.frame = requestAnimationFrame(loop)
      const dt = Math.min(0.05, (now - (this.last || now)) / 1000)
      this.last = now
      this.step(dt)
      this.draw()
    }
    this.frame = requestAnimationFrame(loop)
  }

  resize(): void {
    const r = Math.min(2, devicePixelRatio || 1)
    const w = this.canvas.clientWidth || innerWidth
    const h = this.canvas.clientHeight || innerHeight
    this.canvas.width = Math.round(w * r)
    this.canvas.height = Math.round(h * r)
    this.c.setTransform(r, 0, 0, r, 0, 0)
  }

  stop(): void {
    cancelAnimationFrame(this.frame)
    this.show(false)
    this.canvas.remove()
  }

  /** 1 when it stands on the page, 0 while it is in the lantern or on its way */
  get shown(): number {
    return this.want && errand.there ? 1 : 0
  }

  /** Out on the page, or home into the lantern. */
  show(on: boolean): void {
    this.want = on
    this.tell()
  }

  /** Out of the lantern and on to a place. Resolves when it has landed there. */
  out(x: number, y: number, ms = 520): Promise<void> {
    if (this.shown) return this.go(x, y, ms)
    this.at(x, y)
    this.show(true)
    return new Promise(done => {
      this.waiting.push(done)
      setTimeout(() => this.landed(), 2600) // (nobody waits for a world that isn't there)
    })
  }

  private landed(): void {
    for (const done of this.waiting.splice(0)) done()
  }

  at(x: number, y: number): void {
    this.x = x
    this.y = y
    this.hop?.done()
    this.hop = null
    errand.put = true
  }

  look(x: number, y: number): void {
    this.lookAt = { x, y }
  }

  /** Jump to a place on the code. Resolves on landing. */
  go(x: number, y: number, ms: number): Promise<void> {
    this.hop?.done()
    const far = Math.hypot(x - this.x, y - this.y)
    this.lookAt = { x, y }
    if (ms < 24 || far < 1) {
      this.x = x
      this.y = y
      this.hop = null
      return Promise.resolve()
    }
    return new Promise(done => {
      this.hop = { x0: this.x, y0: this.y, x1: x, y1: y, lift: this.low < 1 ? Math.min(this.high * 0.4, far * 0.12) : Math.min(this.size * 2, this.size * 0.3 + far * 0.2), t: 0, life: ms / 1000, done }
    })
  }

  /** Something flies from one place to another: a value to its lantern, a letter to the sign. */
  send(text: string, from: { x: number; y: number }, to: { x: number; y: number }, ms: number, colour = '#ffe2a6', size = 24): Promise<void> {
    if (ms < 24) return Promise.resolve()
    return new Promise(done => {
      this.parcels.push({ text, x0: from.x, y0: from.y, x1: to.x, y1: to.y, lift: Math.min(90, 16 + Math.hypot(to.x - from.x, to.y - from.y) * 0.16), t: 0, life: ms / 1000, size, colour, done })
    })
  }

  burst(x: number, y: number, n = 14, push = 170): void {
    if (this.still) return
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2
      const v = push * (0.3 + Math.random() * 0.8)
      this.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - push * 0.4, age: 0, life: 0.4 + Math.random() * 0.5, size: 1.4 + Math.random() * 2.6 })
    }
  }

  /** It says something: its mouth moves for as long as that takes. */
  talk(text: string): void {
    this.words = Math.min(4, 0.35 + text.length * 0.045)
  }

  /** A push of its own: more than 0 and it shoots up for a moment, less than 0 and it ducks. */
  puff(k: number): void {
    errand.kick += k
  }

  /** While you write it watches: its eyes go along with your cursor, and when you go to another line it comes too. */
  follow(editor: Editor, home: (line: number) => { x: number; y: number }): void {
    let line = 0
    const see = (): void => {
      const { view } = editor
      if (!view.hasFocus || !this.shown || this.hop || view.state.readOnly) return void (line = 0)
      const head = view.state.selection.main.head, at = view.coordsAtPos(head), now = view.state.doc.lineAt(head).number
      if (at) this.look(at.left, (at.top + at.bottom) / 2)
      if (now === line) return
      line = now
      const to = home(now)
      if (Math.hypot(to.x - this.x, to.y - this.y) > 2) void this.go(to.x, to.y, 260).then(() => at && this.look(at.left, at.top))
    }
    for (const what of ['keyup', 'pointerup', 'focusin', 'input']) editor.view.dom.addEventListener(what, () => requestAnimationFrame(see))
  }

  /** Where its words come from. */
  mouth(): { x: number; y: number } {
    return { x: this.x, y: this.y - this.high * 0.21 }
  }

  /** How high it stands. */
  get high(): number {
    return this.size * 1.22 * this.grown
  }

  private tell(): void {
    const l = this.lookAt, y = this.y - this.high * 0.35, dx = l ? l.x - this.x : 0, dy = l ? l.y - y : 0, d = Math.max(this.high * 0.8, Math.hypot(dx, dy))
    Object.assign(errand, { out: this.want, x: this.x, y: this.y, high: this.high, mood: this.mood, speed: this.speed })
    errand.look = [dx / d, -dy / d]
    errand.talk = this.words > 0 ? Math.abs(Math.sin(this.words * 17) * Math.sin(this.words * 7.3 + 1)) : 0
  }

  private step(real: number): void {
    const dt = real * this.speed
    this.words = Math.max(0, this.words - real)
    this.grown += (Math.min(this.low, this.small ? 0.68 : 1) - this.grown) * Math.min(1, real * 14)
    if (this.hop) {
      // a throw: just as fast sideways all the way, and up and down under gravity
      const h = this.hop
      h.t = Math.min(1, h.t + dt / h.life)
      this.x = mix(h.x0, h.x1, h.t)
      this.y = mix(h.y0, h.y1, h.t) - 4 * h.lift * h.t * (1 - h.t)
      if (h.t >= 1) {
        this.hop = null
        h.done()
      }
    }
    this.tell()
    if (this.waiting.length && (errand.there || this.speed > 8)) this.landed()

    for (const s of this.sparks) {
      s.age += real
      s.vy += 260 * real
      s.vx *= 1 - 1.5 * real
      s.x += s.vx * real
      s.y += s.vy * real
    }
    this.sparks = this.sparks.filter(s => s.age < s.life)
    for (const p of [...this.parcels]) {
      p.t = Math.min(1, p.t + dt / p.life)
      if (p.t >= 1) {
        this.parcels.splice(this.parcels.indexOf(p), 1)
        p.done()
      }
    }
  }

  private draw(): void {
    const c = this.c
    const r = Math.min(2, devicePixelRatio || 1)
    c.clearRect(0, 0, this.canvas.width / r, this.canvas.height / r)
    // Sparks are little cuts of flat colour, thrown the way they fly.
    for (const s of this.sparks) {
      const k = 1 - s.age / s.life
      const long = s.size * (1.2 + Math.min(2.4, Math.hypot(s.vx, s.vy) / 90)) * (0.5 + k * 0.5)
      const wide = s.size * (0.35 + k * 0.65)
      c.save()
      c.translate(s.x, s.y)
      c.rotate(Math.atan2(s.vy, s.vx))
      c.fillStyle = k > 0.62 ? '#fff1c4' : k > 0.3 ? '#ffc64b' : '#f0593b'
      c.beginPath()
      c.moveTo(long, 0)
      c.lineTo(0, wide)
      c.lineTo(-long, 0)
      c.lineTo(0, -wide)
      c.closePath()
      c.fill()
      c.restore()
    }
    for (const p of this.parcels) {
      const e = ease(p.t)
      const x = mix(p.x0, p.x1, e)
      const y = mix(p.y0, p.y1, e) - Math.sin(Math.PI * e) * p.lift
      c.save()
      c.translate(x, y)
      c.rotate(Math.sin(p.t * Math.PI * 2) * 0.09)
      const k = 1 + Math.sin(Math.PI * e) * 0.22
      c.scale(k, k)
      c.font = `800 ${p.size}px "Unlit Code", ui-monospace, monospace`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.lineJoin = 'round'
      c.strokeStyle = 'rgba(240,89,59,.55)'
      c.lineWidth = p.size * 0.62
      c.strokeText(p.text, 0, 0)
      c.strokeStyle = '#120a2a'
      c.lineWidth = p.size * 0.3
      c.strokeText(p.text, 0, 0)
      c.fillStyle = p.colour
      c.fillText(p.text, 0, 0)
      c.restore()
    }
  }
}
