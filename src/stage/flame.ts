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

const mix = (a: number, b: number, t: number): number => a + (b - a) * t
/** how far left of the first letter it stands, in its own size: far enough that no hand reaches into the word */
export const BESIDE = 0.64

/** A piece of its way. run: along a line, in the gap over the letters. jump: up or down in the free strip on the left. throw: through the air, where nothing is written */
interface Leg {
  how: 'run' | 'jump' | 'throw'
  x0: number
  y0: number
  x1: number
  y1: number
  /** how far it swings out: up in a throw or a run, to the left in a jump */
  lift: number
  /** how high it stands on this piece, 1 = as high as always */
  low: number
  t: number
  life: number
}

/** The line under the words burns like a fuse: from here to there, just as fast all the way. */
interface Fuse {
  x0: number
  x1: number
  y: number
  t: number
  life: number
  /** how thick the stroke is that it leaves behind */
  thick: number
  done: () => void
}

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
  private legs: Leg[] = []
  private arrived: (() => void) | null = null
  private fuse: Fuse | null = null
  private editor: Editor | null = null
  /** how many dots are free on its right before the first letter begins: its hands stay on its side */
  private room = 1e3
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
    if (!on) this.snuff()
    this.tell()
  }

  /** Home into the lantern. Ends when it's in there and the glass is bright again, so nothing else moves while it flies. */
  async home(): Promise<void> {
    if (!this.want) return
    const n = this.shown ? this.lineAt(this.y) : 0, left = n ? this.left(n) : null
    if (left !== null && this.x > left - this.size * 0.5) await this.go(left - this.size * BESIDE, this.y, 240, this.low)
    this.show(false)
    const from = performance.now()
    await new Promise<void>(done => {
      const look = (): unknown => (errand.home || this.want || this.speed > 8 || performance.now() - from > 1600 ? done() : requestAnimationFrame(look))
      requestAnimationFrame(look)
    })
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
    this.halt()
    this.x = x
    this.y = y
    this.low = 1
    this.room = this.free(x, y, 1)
    errand.put = true
  }

  look(x: number, y: number): void {
    this.lookAt = { x, y }
  }

  /**
   * It sends a spark along under the words, as along a fuse, and stays where it is. Where the spark has been, the stroke
   * under the line glows. Resolves at the end of the line.
   */
  burn(x0: number, x1: number, y: number, ms: number, thick: number): Promise<void> {
    this.snuff()
    if (ms < 24 || this.still) return Promise.resolve()
    return new Promise(done => {
      this.fuse = { x0, x1, y, t: 0, life: ms / 1000, thick, done }
      this.char(x0)
    })
  }

  /** The spark goes out, and whoever waits for it goes on. */
  private snuff(): void {
    const f = this.fuse
    this.fuse = null
    errand.spark = null
    this.char(null)
    f?.done()
  }

  /** The chalk under the line is only there as far as the spark has come. null: all of it. */
  private char(x: number | null): void {
    const chalk = this.editor?.view.scrollDOM.querySelector<SVGElement>('.chalk')
    if (!chalk) return
    const b = chalk.getBoundingClientRect()
    chalk.style.clipPath = x === null ? '' : `inset(-60px ${(b.right - x).toFixed(1)}px -60px -60px)`
  }

  /** Whatever way it was on ends here. */
  private halt(): void {
    this.legs = []
    const done = this.arrived
    this.arrived = null
    done?.()
  }

  /**
   * To another place on the code, and never over a letter. Resolves on landing. low: how high it stands there, 1 = as
   * high as always. Over the words of a line there is only the gap to the line above, so there it makes itself small.
   */
  go(x: number, y: number, ms: number, low = 1): Promise<void> {
    this.halt()
    if (!Number.isFinite(x + y)) return Promise.resolve() // no such place: it stays, and the light of the whole street with it
    this.lookAt = { x, y }
    this.room = this.free(x, y, low)
    if (ms < 24 || Math.hypot(x - this.x, y - this.y) < 1) {
      this.x = x
      this.y = y
      this.low = low
      return Promise.resolve()
    }
    const legs = this.way(x, y, low, ms < 90)
    if (!legs.length) { this.x = x; this.y = y; this.low = low; return Promise.resolve() } // a step too small to see: nobody waits for a landing that never comes
    const long = legs.map(l => Math.max(16, Math.hypot(l.x1 - l.x0, l.y1 - l.y0)) * (l.how === 'jump' ? 1.6 : 1))
    const all = long.reduce((a, b) => a + b, 0)
    legs.forEach((l, i) => (l.life = ((ms / 1000) * long[i]!) / all))
    this.legs = legs
    return new Promise(done => (this.arrived = done))
  }

  /** Nobody can read a word with a flame in front of it. So it only goes where nothing is written: along the gap over the words, and up or down in the free strip on the left. */
  private way(x: number, y: number, low: number, hasty: boolean): Leg[] {
    const leg = (how: Leg['how'], x0: number, y0: number, x1: number, y1: number, lift: number, size: number): Leg => ({ how, x0, y0, x1, y1, lift, low: size, t: 0, life: 0 })
    const far = Math.hypot(x - this.x, y - this.y)
    const a = hasty ? 0 : this.lineAt(this.y), b = hasty ? 0 : this.lineAt(y)
    if (!a || !b) return [leg('throw', this.x, this.y, x, y, Math.min(this.size * 2, this.size * 0.3 + far * 0.2), low)]
    if (a === b && this.low < 1 && low < 1) return [leg('run', this.x, this.y, x, y, Math.min(this.high * 0.4, far * 0.12), low)]
    // the free strip: left of everything between here and there
    let strip = Infinity
    for (let n = Math.min(a, b); n <= Math.max(a, b); n++) strip = Math.min(strip, (this.left(n) ?? Infinity) - this.size * BESIDE)
    const legs: Leg[] = []
    let at = this.x
    if (at > strip + 2) {
      legs.push(leg('run', at, this.y, strip, this.y, 0, this.low))
      at = strip
    }
    const into = Math.min(x, strip)
    if (Math.abs(y - this.y) > 2 || Math.abs(into - at) > 2) legs.push(leg('jump', at, this.y, low < 1 ? Math.min(at, strip) : into, y, y < this.y ? Math.min(this.size * 0.7, (this.y - y) * 0.2) : 0, low))
    const last = legs[legs.length - 1]?.x1 ?? at
    if (x > last + 2) legs.push(leg('run', last, y, x, y, 0, low))
    return legs
  }

  /** The line of code at this height, 0 = none. */
  private lineAt(y: number): number {
    const e = this.editor
    if (e) for (let n = 1; n <= e.view.state.doc.lines; n++) {
      const b = e.box(n)
      if (b && y > b.y0 && y <= b.y1) return n
    }
    return 0
  }

  /** Where the first letter of a line begins. */
  private left(line: number): number | null {
    const text = this.editor?.lineText(line) ?? ''
    const first = text.search(/\S/)
    return first < 0 ? null : (this.editor!.box(line, first, first + 1)?.x0 ?? null)
  }

  private free(x: number, y: number, low: number): number {
    const n = low < 1 ? 0 : this.lineAt(y)
    const left = n ? this.left(n) : null
    return left !== null && left > x ? left - x : 1e3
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
    this.editor = editor
    let line = 0
    const see = (): void => {
      const { view } = editor
      if (!view.hasFocus || !this.shown || this.legs.length || view.state.readOnly) return void (line = 0)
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
    Object.assign(errand, { out: this.want, x: this.x, y: this.y, high: this.high, mood: this.mood, speed: this.speed, room: this.room })
    errand.look = [dx / d, -dy / d]
    errand.talk = this.words > 0 ? Math.abs(Math.sin(this.words * 17) * Math.sin(this.words * 7.3 + 1)) : 0
  }

  private step(real: number): void {
    const dt = real * this.speed
    this.words = Math.max(0, this.words - real)
    const ducks = this.mood === 'wrong' || this.mood === 'sad' // (then it's low by itself, and has to be seen all the more)
    this.grown += (Math.min(this.low, this.small && !ducks ? 0.68 : 1) - this.grown) * Math.min(1, real * 14)
    for (let rest = dt; rest > 0 && this.legs.length; ) {
      const l = this.legs[0]!
      const takes = Math.min(rest, l.life * (1 - l.t))
      rest -= takes
      const t = (l.t = takes >= l.life * (1 - l.t) - 1e-6 ? 1 : l.t + takes / l.life)
      this.low = l.low
      if (l.how === 'throw') {
        // just as fast sideways all the way, and up and down under gravity
        this.x = mix(l.x0, l.x1, t)
        this.y = mix(l.y0, l.y1, t) - 4 * l.lift * t * (1 - t)
      } else if (l.how === 'run') {
        this.x = mix(l.x0, l.x1, t * t * (3 - 2 * t))
        this.y = mix(l.y0, l.y1, t) - 4 * l.lift * t * (1 - t)
      } else {
        // down it falls, faster and faster. Up it is thrown, slower and slower, and swings out to the left: that is how a loop goes back
        this.x = mix(l.x0, l.x1, t) - 4 * l.lift * t * (1 - t)
        this.y = mix(l.y0, l.y1, l.y1 > l.y0 ? t * t : 1 - (1 - t) ** 2)
      }
      if (t < 1) break
      this.legs.shift()
      if (!this.legs.length) this.halt()
    }
    const f = this.fuse
    if (f) {
      f.t = Math.min(1, f.t + dt / f.life)
      const x = mix(f.x0, f.x1, f.t)
      errand.spark = { x, y: f.y }
      this.lookAt = { x, y: f.y - this.size * 0.4 }
      this.char(x)
      if (f.t >= 1) {
        this.burst(x, f.y, 5, 70)
        this.snuff()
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
    // The stroke behind the spark is still hot: nearly white right behind it, then gold, and further back it is only chalk again.
    const f = this.fuse
    if (f) {
      const x = mix(f.x0, f.x1, f.t), from = Math.max(f.x0, x - this.size * 3.2), hot = c.createLinearGradient(from, 0, x, 0)
      hot.addColorStop(0, 'rgba(255, 190, 70, 0)')
      hot.addColorStop(0.55, 'rgba(255, 202, 84, .85)')
      hot.addColorStop(1, '#fff6d6')
      c.fillStyle = hot
      c.beginPath()
      c.moveTo(from, f.y - f.thick * 0.2)
      c.lineTo(x, f.y - f.thick * 0.55)
      c.lineTo(x, f.y + f.thick * 0.55)
      c.lineTo(from, f.y + f.thick * 0.2)
      c.closePath()
      c.fill()
    }
    // What it carries is thrown: just as fast sideways all the way, up and down under gravity. Bare letters, with the dark line everything here has.
    for (const p of this.parcels) {
      c.save()
      c.translate(mix(p.x0, p.x1, p.t), mix(p.y0, p.y1, p.t) - 4 * p.lift * p.t * (1 - p.t))
      c.rotate((p.t - 0.5) * 0.5 * Math.sign(p.x1 - p.x0))
      c.font = `800 ${p.size}px "Unlit Code", ui-monospace, monospace`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.lineJoin = 'round'
      c.strokeStyle = '#120a2a'
      c.lineWidth = p.size * 0.2
      c.strokeText(p.text, 0, 0)
      c.fillStyle = p.colour
      c.fillText(p.text, 0, 0)
      c.restore()
    }
  }
}
