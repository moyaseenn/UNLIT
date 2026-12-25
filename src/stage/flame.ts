/**
 * Glim on the page. Its body burns in the world (world/life/flame.ts paints it, flame-glim.ts carries it out of the lantern and home again), so it is
 * one flame, lit and painted like everything else, and never two. Here the page only says where it should be, what it feels and what it looks at.
 * On the canvas over the code are only sparks: its embers, and the one that burns along under a line it reads. Everything here is in CSS pixels.
 */
import type { Mood } from '../world/life/flame'
import { errand } from '../world/life/flame-errand'
import type { Text } from '@codemirror/state'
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
  /** glowing coal from the fuse: it is heavy and falls. Embers go up with the hot air */
  falls?: boolean
}

const mix = (a: number, b: number, t: number): number => a + (b - a) * t
/** how far left of the first column its foot stands, in its own size. The board keeps a strip free there (FACE.left in plan.ts), and in that strip it stands on every line, on indented ones too: so there is never a letter over it, and at least half a letter of air beside it */
export const BESIDE = 0.85
/** under letters: how high it burns there when it's calm, in its own size, and how much air stays free up to them */
const TALL = 1.25, AIR = 0.2
/** this part of a run it needs to get going, and the same again to stop */
const SPURT = 0.15

/** A piece of its way. run: along a line, in the gap over the letters. jump: up or down in the free strip on the left. over: from the strip up on to the words, off: back again, round the corner of the first letter both times. throw: through the air, where nothing is written */
interface Leg {
  how: 'run' | 'jump' | 'over' | 'off' | 'throw'
  x0: number
  y0: number
  x1: number
  y1: number
  /** how far it swings out: up in a throw or a run, to the left in a jump */
  lift: number
  /** how high it stands on this piece, 1 = as high as always */
  low: number
  /** a run is made of so many small hops */
  hops: number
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

/** A line of the code as it stands on the page: how high, and from where to where something is written (null: nothing is). */
interface Row {
  y0: number
  y1: number
  x0: number | null
  x1: number | null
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
  /** the letters over it end here, plus some air, or it's the upper beam of the sign: its tongues get no higher, like a flame under a pot. (a place on the page) */
  private sky = -1e4
  private sparks: Spark[] = []
  private lookAt: { x: number; y: number } | null = null
  private frame = 0
  private last = 0
  /** 1 is normal; the stage raises it when somebody presses skip */
  speed = 1
  still = false
  /** (from the time when it walked between the lines. In its strip it never has to be small) */
  small = false
  /** it stands on something, over the words, under the upper beam or on the lower one, and there it is this many times as high. 1 = it's in its strip */
  low = 1
  /** the upper edge of the free wood the code is painted on */
  top = -1e3
  private grown = 1
  private words = 0
  private waiting: (() => void)[] = []
  /** so many of its own seconds somebody waits for it already */
  private late = 0
  private spits = 0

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
    this.landed()
    this.canvas.remove()
  }

  /** Is it on its way from one place on the code to another? */
  get going(): boolean {
    return this.legs.length > 0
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
    this.show(false)
    let last = performance.now(), took = 0
    await new Promise<void>(done => {
      const look = (now: number): unknown => { took += Math.min(50, Math.max(0, now - last)); last = now; return errand.home || this.want || this.speed > 8 || took > 1600 ? done() : requestAnimationFrame(look) }
      requestAnimationFrame(look)
    })
  }

  /** Out of the lantern and on to a place. Resolves when it has landed there. */
  out(x: number, y: number, ms = 520): Promise<void> {
    if (this.shown) return this.go(x, y, ms)
    this.at(x, y)
    this.show(true)
    this.late = 0
    return new Promise(done => void this.waiting.push(done))
  }

  private landed(): void {
    for (const done of this.waiting.splice(0)) done()
  }

  /** To another place at once. When it is standing there for everybody to see it hops over, because nothing here jumps from one picture to the next. */
  at(x: number, y: number): void {
    if (!Number.isFinite(x + y)) return
    if (this.shown && !this.still && Math.hypot(x - this.x, y - this.y) > 2) return void this.go(x, y, 240)
    this.halt()
    this.x = x
    this.y = y
    this.low = 1
    this.room = this.free(x, y, 1)
    this.sky = this.eaves
    errand.put = true
  }

  look(x: number, y: number): void {
    if (Number.isFinite(x + y)) this.lookAt = { x, y }
  }

  /**
   * It sends a spark along under the words, as along a fuse, and stays where it is. Where the spark has been, the stroke
   * under the line glows. Resolves at the end of the line.
   */
  burn(x0: number, x1: number, y: number, ms: number, thick: number): Promise<void> {
    this.snuff()
    if (!Number.isFinite(x0 + x1 + y + ms) || ms < 24 || this.still) return Promise.resolve()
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
   * To another place on the code, and never over a letter. Resolves on landing. low: less than 1 means on top of
   * something. Over a word it keeps half a letter of air, and it is as big there as the room over it allows.
   */
  go(x: number, y: number, ms: number, low = 1): Promise<void> {
    this.halt()
    if (!Number.isFinite(x + y)) return Promise.resolve() // no such place: it stays, and the light of the whole street with it
    if (low < 1) { y = this.over(y); low = this.fits(x, y) }
    this.lookAt = { x, y }
    this.room = this.free(x, y, low)
    // along a beam all the letters on the way count
    this.sky = low < 1 ? Math.max(...(this.low < 1 ? [0, 0.25, 0.5, 0.75, 1] : [1]).map(t => this.roof(mix(this.x, x, t), y))) + this.size * AIR : this.eaves
    if (ms < 24 || Math.hypot(x - this.x, y - this.y) < 1) {
      this.x = x
      this.y = y
      this.low = low
      return Promise.resolve()
    }
    const legs = this.way(x, y, low, ms < 90)
    for (const l of legs) l.life = ms / 1000 / legs.length
    this.legs = legs
    return new Promise(done => (this.arrived = done))
  }

  /** Nobody can read a word with a flame in front of it. So it only goes where nothing is written: up and down in its strip on the left, along a beam or the gap over the words of a short program, and through the air round the board. */
  private way(x: number, y: number, low: number, hasty: boolean): Leg[] {
    const leg = (how: Leg['how'], lift = 0, hops = 1): Leg[] => [{ how, x0: this.x, y0: this.y, x1: x, y1: y, lift, low, hops, t: 0, life: 0 }]
    const far = Math.hypot(x - this.x, y - this.y), beside = Math.abs(x - this.x) < this.size * 0.6
    if (this.low < 1 && low < 1 && Math.abs(y - this.y) < this.size * 0.2) {
      // a hop along the beam is only as high as the room up to the letters allows, everywhere on the way
      const hops = Math.max(1, Math.round(far / (this.size * 1.4)))
      return leg('run', Math.max(0, Math.min(this.high * 0.3, (far / hops) * 0.1, y - this.sky - this.size * TALL * Math.max(this.low, low))), hops)
    }
    if (!hasty) {
      if (beside && Math.abs(y - this.y) > this.size * 0.2) return leg('jump')
      if (low < 1) return leg('over')
      if (this.low < 1) return leg('off')
    }
    return leg('throw', Math.min(this.size * 2, this.size * 0.3 + far * 0.2))
  }

  private measured = { at: -1e4, doc: null as Text | null, rows: [] as Row[] }
  /** Every line as it stands on the page. The browser lays out the whole page for that, so it's asked a few times a second at most, and not for every spark in every picture. */
  private rows(): Row[] {
    const e = this.editor, doc = e?.view.state.doc, now = performance.now()
    if (!e || !doc) return []
    if (this.measured.doc === doc && now - this.measured.at < 250) return this.measured.rows
    const rows: Row[] = []
    for (let n = 1; n <= doc.lines; n++) {
      const text = e.lineText(n).trimEnd(), first = text.search(/\S/), b = e.box(n), w = first < 0 ? null : e.box(n, first, text.length)
      rows.push({ y0: b?.y0 ?? -1e4, y1: b?.y1 ?? -1e4, x0: w?.x0 ?? null, x1: w?.x1 ?? null })
    }
    this.measured = { at: now, doc, rows }
    return rows
  }

  /** The line of code at this height, 0 = none. */
  private lineAt(y: number): number {
    return this.rows().findIndex(r => y > r.y0 && y <= r.y1) + 1
  }

  /** Is something written in this line at x, or nearly? */
  private inked(r: Row | undefined, x: number): boolean {
    return !!r && r.x0 !== null && r.x1 !== null && x > r.x0 - this.size * 0.3 && x < r.x1 + this.size * 0.3
  }

  /** Standing on a word: this much over its line, so there is air between its foot and the letters. */
  private over(y: number): number {
    const r = this.rows().find(r => y > r.y0 - (r.y1 - r.y0) * 0.5 && y < r.y0 + (r.y1 - r.y0) * 0.3)
    return r ? Math.min(y, r.y0 - (r.y1 - r.y0) * 0.22) : y
  }

  /** The upper beam of the sign: its tongues may lick at it, but never get past it, because the paper with the wish hangs right over it. */
  private get eaves(): number {
    return this.top - this.size * 0.5
  }

  /** What is over its head here: the letters of the next line, or the upper beam. */
  private roof(x: number, y: number): number {
    return this.rows().findLast(r => r.y1 <= y + 2 && this.inked(r, x))?.y1 ?? this.eaves - this.size * AIR
  }

  /** How big it is here: as big as anywhere, unless the letters over it are too low for that. */
  private fits(x: number, y: number): number {
    return Math.max(0.6, Math.min(0.9, (y - this.roof(x, y) - this.size * AIR) / (this.size * TALL)))
  }

  /** How many dots are free on its right before the first letter of the line it stands on. */
  private free(x: number, y: number, low: number): number {
    const left = low < 1 ? null : (this.rows()[this.lineAt(y) - 1]?.x0 ?? null)
    return left !== null && left > x ? left - x : 1e3
  }

  /** Embers. They fly out of its sides, to the left and to the right, and the hot air carries them up, as over a real fire. So none of them lies on its face or rains down on the words. */
  burst(x: number, y: number, n = 14, push = 170): void {
    if (this.still) return
    const beside = Math.hypot(x - this.x, y - this.y) < this.high * 1.2 ? this.high * 0.3 : 0 // (its own ones begin where its body ends)
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1, up = 0.1 + Math.random() * 0.75, v = push * (0.35 + Math.random() * 0.75)
      this.sparks.push({ x: (beside ? this.x : x) + side * beside * (0.8 + Math.random() * 0.5), y: y - Math.random() * beside * 0.6, vx: side * Math.cos(up) * v, vy: -Math.sin(up) * v, age: 0, life: 0.4 + Math.random() * 0.5, size: 1.4 + Math.random() * 2.6 })
    }
  }

  /** Is there a letter of the code at this place, or nearly? */
  private written(x: number, y: number): boolean {
    return this.inked(this.rows()[this.lineAt(y) - 1], x)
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
    const see = (): void => {
      const { view } = editor
      if (!view.hasFocus || !this.shown || this.legs.length || view.state.readOnly) return
      const head = view.state.selection.main.head, at = view.coordsAtPos(head), now = view.state.doc.lineAt(head).number
      if (at) this.look(at.left, (at.top + at.bottom) / 2)
      const to = home(now)
      if (Math.hypot(to.x - this.x, to.y - this.y) > 2) void this.go(to.x, to.y, 260).then(() => at && this.look(at.left, at.top))
    }
    // (not when the cursor only comes back by itself: then it stays at the line it is talking about)
    for (const what of ['keyup', 'pointerup', 'input']) editor.view.dom.addEventListener(what, () => requestAnimationFrame(see))
  }

  /** Where its words come from. */
  mouth(): { x: number; y: number } {
    return { x: this.x, y: this.y - this.high * 0.21 }
  }

  /** How high it stands. */
  get high(): number {
    return this.size * 1.22 * this.grown
  }

  private told = false
  private tell(): void {
    if (!this.want && !this.told) return // it's in the lantern, and somebody else may want it (world/hung.ts)
    this.told = this.want
    const l = this.lookAt, y = this.y - this.high * 0.35, dx = l ? l.x - this.x : 0, dy = l ? l.y - y : 0, d = Math.max(this.high * 0.8, Math.hypot(dx, dy))
    Object.assign(errand, { out: this.want, x: this.x, y: this.y, high: this.high, mood: this.mood, speed: this.speed, room: this.room, head: this.y - this.sky })
    errand.look = [dx / d, -dy / d]
    errand.talk = this.words > 0 ? Math.abs(Math.sin(this.words * 17) * Math.sin(this.words * 7.3 + 1)) : 0
  }

  private step(real: number): void {
    const dt = real * this.speed
    this.words = Math.max(0, this.words - real)
    this.grown += (this.low - this.grown) * Math.min(1, real * 14)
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
        // one hop is thrown and caught. Many of them are a run: it gets going, then it's just as fast all the way, and it brakes
        const s = l.hops < 2 ? t * t * (3 - 2 * t) : t < SPURT ? (t * t) / (2 * SPURT * (1 - SPURT)) : t > 1 - SPURT ? 1 - (1 - t) ** 2 / (2 * SPURT * (1 - SPURT)) : (t - SPURT / 2) / (1 - SPURT)
        const hop = l.hops < 2 ? t : (s * l.hops) % 1
        this.x = mix(l.x0, l.x1, s)
        this.y = mix(l.y0, l.y1, t) - 4 * l.lift * hop * (1 - hop)
      } else if (l.how === 'over') {
        // first up beside the first letter, then over the words
        this.x = mix(l.x0, l.x1, t * t * t)
        this.y = mix(l.y0, l.y1, 1 - (1 - t) ** 3) - this.size * 0.5 * t * (1 - t)
      } else if (l.how === 'off') {
        this.x = mix(l.x0, l.x1, 1 - (1 - t) ** 3)
        this.y = mix(l.y0, l.y1, t * t * t) - this.size * 0.5 * t * (1 - t)
      } else {
        // down it falls, faster and faster. Up it is thrown, slower and slower
        this.x = mix(l.x0, l.x1, t)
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
      // a fuse spits: small glowing bits that fall and are out at once
      for (this.spits += real * 34; this.spits > 1; this.spits--) this.sparks.push({ x, y: f.y + f.thick * 0.3, vx: (Math.random() - 0.62) * this.size * 2.6, vy: (Math.random() - 0.45) * this.size * 0.9, age: 0, life: 0.1 + Math.random() * 0.16, size: this.size * (0.016 + Math.random() * 0.022), falls: true })
      if (f.t >= 1) this.snuff()
    }
    this.tell()
    if (this.waiting.length && (errand.there || this.speed > 8 || (this.late += real) > 2.6)) this.landed() // (nobody waits for a world that isn't there. Its own seconds count and not the clock's: on a slow laptop the flight takes longer, and nothing else may start before it's there)

    for (const s of this.sparks) {
      s.age += real
      s.vy += s.falls ? 260 * real : -(60 + s.vy * 2.4) * real
      s.vx *= 1 - 2.4 * real
      s.x += s.vx * real
      s.y += s.vy * real
    }
    if (this.sparks.length) this.sparks = this.sparks.filter(s => s.age < s.life && !this.written(s.x, s.y))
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
      // and in front the point that burns: three dabs of the brush over each other, red, gold and nearly white, never quite the same from one drawing to the next
      const n = Math.floor(performance.now() / 83), wild = (k: number): number => { const v = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) }
      for (const [k, big, colour] of [[0, 1, '#e8502c'], [1, 0.7, '#ffb93d'], [2, 0.4, '#fff6d6']] as const) {
        const r = f.thick * 1.25 * big * (0.86 + 0.28 * wild(k)), tail = r * (2.1 + wild(k + 5))
        c.fillStyle = colour
        c.beginPath()
        c.moveTo(x - tail, f.y + r * (wild(k + 9) - 0.5) * 0.7)
        c.quadraticCurveTo(x - r * 0.5, f.y - r * 1.05, x + r * 0.35, f.y - r * 0.8)
        c.quadraticCurveTo(x + r * 1.15, f.y, x + r * 0.3, f.y + r * 0.8)
        c.quadraticCurveTo(x - r * 0.6, f.y + r * 1.05, x - tail, f.y + r * (wild(k + 9) - 0.5) * 0.7)
        c.fill()
      }
    }
  }
}
