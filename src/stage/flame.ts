/**
 * Glim. A small flame with two eyes that does exactly what the line says.
 * Drawn on one canvas that lies over the code, with its sparks and the values
 * it carries. Everything here is in CSS pixels.
 */

export type Mood = 'calm' | 'work' | 'wide' | 'shut' | 'proud' | 'flat' | 'sad'

interface Spark {
  x: number
  y: number
  vx: number
  vy: number
  age: number
  life: number
  size: number
  hue: number
  /** sparks that fly to a place instead of falling */
  to?: { x: number; y: number }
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

// The flame is cut from flat colours with one heavy ink line, in a box 120 wide and 142 high.
const P = (d: string): Path2D => new Path2D(d)
let art: { ink: Path2D; red: Path2D; gold: Path2D; pale: Path2D; foot: Path2D[] } | null = null
const paths = () =>
  (art ??= {
    ink: P('M61 141C24 141 9 118 12 89c2-20 17-29 24-44 6-13 0-27 12-44-1 18 15 23 24 37 4 6 5 13 4 19 6-4 9-10 9-18 17 13 26 33 24 54-3 30-19 48-48 48Z'),
    red: P('M58 134C28 134 16 114 19 91c2-18 16-27 23-42 5-10 3-21 7-31 4 13 15 18 21 28 5 9 4 17 0 25 9-3 16-9 19-17 9 11 14 24 12 40-3 25-17 40-43 40Z'),
    gold: P('M58 131c-21 0-31-15-29-34 2-16 14-23 20-37 3 11 13 16 17 24 3 6 2 11 0 16 7-1 14-5 18-12 6 8 8 16 6 24-3 13-14 19-32 19Z'),
    pale: P('M57 128c-14 0-22-9-21-21 1-13 11-19 17-30 9 9 26 16 26 31 0 12-8 20-22 20Z'),
    foot: [P('M37 128c-9 2-13 6-11 9 3 4 17 3 21-2Z'), P('M81 128c9 2 14 6 12 9-3 4-17 3-21-2Z')],
  })

/** One flame, drawn around its feet. `size` is about the width of its body. Used on the stage, in the lantern and on the title. */
export function drawGlim(
  c: CanvasRenderingContext2D,
  o: { x: number; y: number; size: number; time: number; mood?: Mood; lean?: number; squash?: number; look?: { x: number; y: number }; blink?: number; alpha?: number },
): void {
  const { x, y, size: s, time: t } = o
  const lean = o.lean ?? 0
  const q = o.squash ?? 0
  const mood = o.mood ?? 'calm'
  const a = paths()
  const k = (s * 1.32) / 120
  c.save()
  c.translate(x, y)
  c.globalAlpha = o.alpha ?? 1
  c.scale(k * (1 + q * 0.32), k * (1 - q * 0.32))
  // Two flat rings of light behind it, the way every lamp in the town glows.
  c.fillStyle = 'rgba(255,170,70,.20)'
  c.beginPath()
  c.arc(0, -66, 104 + Math.sin(t * 5) * 3, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = 'rgba(255,196,96,.20)'
  c.beginPath()
  c.arc(0, -64, 82 + Math.sin(t * 7 + 1) * 3, 0, Math.PI * 2)
  c.fill()

  c.lineJoin = 'round'
  c.strokeStyle = '#120a2a'
  /** Bend the tongue around its foot: higher parts trail further. */
  const tongue = (p: Path2D, colour: string, wob: number, phase: number, about: number) => {
    c.save()
    c.translate(0, -(140 - about))
    c.transform(1, 0, lean * 0.34 + Math.sin(t * 9 + phase) * wob, 1 + Math.sin(t * 11 + phase) * wob * 0.5, 0, 0)
    c.translate(-60, -about)
    c.fillStyle = colour
    c.fill(p)
    c.restore()
  }
  if (q < 0.25) {
    c.save()
    c.translate(-60, -140)
    for (const p of a.foot) {
      c.fillStyle = '#c4452f'
      c.lineWidth = 5
      c.fill(p)
      c.stroke(p)
    }
    c.restore()
  }
  tongue(a.ink, '#120a2a', 0.05, 0, 136)
  tongue(a.red, '#f0593b', 0.05, 0, 136)
  tongue(a.gold, '#ffb03f', 0.075, 1.4, 132)
  tongue(a.pale, '#fff1c4', 0.03, 2.2, 128)

  // The eyes sit low and wide, and they look where it is about to go.
  const lx = (o.look?.x ?? 0) * 6 + lean * 7
  const ly = (o.look?.y ?? 0) * 4
  const blink = Math.max(0.08, 1 - (o.blink ?? 0))
  c.fillStyle = '#1a0f30'
  c.strokeStyle = '#1a0f30'
  c.lineCap = 'round'
  for (const side of [-1, 1]) {
    const px = side * 13.5 + lx
    const py = -41 + ly
    c.beginPath()
    c.lineWidth = 5
    if (mood === 'shut') {
      c.arc(px, py - 3, 7.5, 0.12 * Math.PI, 0.88 * Math.PI)
      c.stroke()
    } else if (mood === 'proud') {
      c.arc(px, py + 5, 8, 1.1 * Math.PI, 1.9 * Math.PI)
      c.stroke()
    } else if (mood === 'flat') {
      c.moveTo(px - 7, py)
      c.lineTo(px + 7, py)
      c.stroke()
    } else {
      const big = mood === 'wide' ? 1.28 : 1
      c.ellipse(px, py, 7 * big, 11.5 * big * blink, 0, 0, Math.PI * 2)
      c.fill()
      if (blink > 0.5) {
        c.fillStyle = '#fff'
        c.beginPath()
        c.arc(px + 2.8 * big, py - 5 * big, 3 * big, 0, Math.PI * 2)
        c.fill()
        c.fillStyle = '#1a0f30'
      }
      if (mood === 'work' || mood === 'sad') {
        const tilt = (mood === 'work' ? 1 : -1) * side * 3
        c.lineWidth = 4
        c.beginPath()
        c.moveTo(px - 7, py - 17 - tilt * -side)
        c.lineTo(px + 7, py - 17 + tilt * -side)
        c.stroke()
      }
    }
  }
  c.lineWidth = 3.4
  c.beginPath()
  if (mood === 'wide') c.ellipse(lx, -22 + ly, 5, 6.5, 0, 0, Math.PI * 2)
  else if (mood === 'proud') c.arc(lx, -29 + ly, 8, 0.1 * Math.PI, 0.9 * Math.PI)
  else if (mood === 'flat' || mood === 'work') {
    c.moveTo(lx - 4, -25 + ly)
    c.lineTo(lx + 4, -25 + ly)
  } else if (mood === 'sad') c.arc(lx, -18 + ly, 6, 1.2 * Math.PI, 1.8 * Math.PI)
  else {
    c.moveTo(lx - 4.5, -26 + ly)
    c.quadraticCurveTo(lx, -22 + ly, lx + 4.5, -26 + ly)
  }
  if (mood === 'wide') c.fill()
  else c.stroke()
  c.restore()
}

export class Flame {
  readonly canvas = document.createElement('canvas')
  private c: CanvasRenderingContext2D
  x = 0
  y = 0
  size = 34
  mood: Mood = 'calm'
  /** 0 hidden, 1 there */
  shown = 0
  private want = 0
  private hop: { x0: number; y0: number; x1: number; y1: number; lift: number; t: number; life: number; done: () => void } | null = null
  private sparks: Spark[] = []
  private parcels: Parcel[] = []
  private squash = 0
  private lean = 0
  private lookAt: { x: number; y: number } | null = null
  private time = 0
  private blink = 0
  private nextBlink = 2
  private frame = 0
  private last = 0
  /** 1 is normal; the stage raises it when somebody presses skip */
  speed = 1
  still = false
  /** small enough to walk between the lines without standing on the one above */
  small = false
  private grown = 1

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
    this.canvas.remove()
  }

  show(on: boolean): void {
    this.want = on ? 1 : 0
  }
  /** out of the lantern: there is only one Glim, so the lantern is empty then */
  get out(): boolean {
    return this.want > 0
  }

  at(x: number, y: number): void {
    this.x = x
    this.y = y
    this.hop?.done()
    this.hop = null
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
      return Promise.resolve()
    }
    return new Promise(done => {
      this.hop = { x0: this.x, y0: this.y, x1: x, y1: y, lift: Math.min(70, 10 + far * 0.2), t: 0, life: ms / 1000, done }
      this.squash = 0.5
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
      this.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - push * 0.4, age: 0, life: 0.4 + Math.random() * 0.5, size: 1.4 + Math.random() * 2.6, hue: 22 + Math.random() * 26 })
    }
  }

  private step(real: number): void {
    const dt = real * this.speed
    this.time += real
    this.shown += (this.want - this.shown) * Math.min(1, real * 12)
    this.grown += ((this.small ? 0.68 : 1) - this.grown) * Math.min(1, real * 10)
    if (this.hop) {
      const h = this.hop
      const before = this.x
      h.t = Math.min(1, h.t + dt / h.life)
      const e = ease(h.t)
      this.x = mix(h.x0, h.x1, e)
      this.y = mix(h.y0, h.y1, e) - Math.sin(Math.PI * e) * h.lift
      this.lean += ((this.x - before) / Math.max(0.001, dt) / 900 - this.lean) * 0.3
      if (!this.still && Math.random() < 0.7) this.sparks.push({ x: this.x + (Math.random() - 0.5) * 8, y: this.y - this.size * 0.4, vx: (Math.random() - 0.5) * 30, vy: -10 - Math.random() * 30, age: 0, life: 0.35 + Math.random() * 0.3, size: 1 + Math.random() * 2, hue: 26 + Math.random() * 20 })
      if (h.t >= 1) {
        this.hop = null
        this.squash = -0.5
        h.done()
      }
    } else this.lean += (0 - this.lean) * Math.min(1, real * 9)
    this.lean = Math.max(-1.1, Math.min(1.1, this.lean))
    this.squash += (0 - this.squash) * Math.min(1, real * 11)

    this.nextBlink -= real
    if (this.nextBlink < 0) {
      this.blink = 1
      this.nextBlink = 1.6 + Math.random() * 3.4
    }
    this.blink = Math.max(0, this.blink - real * 7)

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
    if (this.shown > 0.02) {
      const l = this.lookAt
      const d = l ? Math.hypot(l.x - this.x, l.y - this.y) || 1 : 1
      drawGlim(c, {
        x: this.x,
        y: this.y,
        size: this.size * this.grown * (0.4 + 0.6 * this.shown),
        time: this.time,
        mood: this.mood,
        lean: this.lean,
        squash: this.squash,
        look: l && d > 4 ? { x: (l.x - this.x) / d, y: (l.y - this.y) / d } : { x: 0, y: 0 },
        blink: this.blink,
        alpha: this.shown,
      })
    }
  }
}
