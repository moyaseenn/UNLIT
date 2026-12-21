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

/** One flame, drawn around its feet. Used on the stage, in the lantern and on the title. */
export function drawGlim(
  c: CanvasRenderingContext2D,
  o: { x: number; y: number; size: number; time: number; mood?: Mood; lean?: number; squash?: number; look?: { x: number; y: number }; blink?: number; alpha?: number },
): void {
  const { x, y, size: s, time: t } = o
  const lean = o.lean ?? 0
  const q = o.squash ?? 0
  const mood = o.mood ?? 'calm'
  const a = o.alpha ?? 1
  c.save()
  c.translate(x, y)
  c.globalAlpha = a

  c.globalCompositeOperation = 'lighter'
  const halo = c.createRadialGradient(0, -s * 0.5, 0, 0, -s * 0.5, s * 2.6)
  halo.addColorStop(0, 'rgba(255,176,82,.42)')
  halo.addColorStop(0.35, 'rgba(255,132,48,.15)')
  halo.addColorStop(1, 'rgba(255,120,40,0)')
  c.fillStyle = halo
  c.fillRect(-s * 2.7, -s * 3.2, s * 5.4, s * 5.4)
  c.globalCompositeOperation = 'source-over'

  // Three tongues inside one another. The tip trails behind, like cloth.
  const tongue = (k: number, wob: number, phase: number) => {
    const w = s * 0.46 * k * (1 + q * 0.5)
    const h = s * 1.28 * k * (1 - q * 0.45)
    const tip = -lean * s * 0.62 * k + Math.sin(t * 9 + phase) * s * wob
    const side = Math.sin(t * 7.3 + phase * 1.7) * s * wob * 0.5
    c.beginPath()
    c.moveTo(0, 0)
    c.bezierCurveTo(w * 1.18, 0, w * 1.28 + side, -h * 0.5, w * 0.5 + tip * 0.3, -h * 0.72)
    c.bezierCurveTo(w * 0.24 + tip * 0.6, -h * 0.84, tip * 0.9 + w * 0.1, -h * 0.9, tip, -h * 1.06)
    c.bezierCurveTo(tip * 0.7 - w * 0.2, -h * 0.86, -w * 0.62 + tip * 0.3, -h * 0.76, -w * 0.94 + side, -h * 0.5)
    c.bezierCurveTo(-w * 1.34, -h * 0.24, -w * 1.02, 0, 0, 0)
    c.closePath()
  }
  const g1 = c.createLinearGradient(0, 0, 0, -s * 1.3)
  g1.addColorStop(0, '#ff7a1f')
  g1.addColorStop(0.55, '#ff9a34')
  g1.addColorStop(1, '#ff6a1a')
  tongue(1, 0.075, 0)
  c.fillStyle = g1
  c.fill()
  tongue(0.76, 0.06, 1.1)
  c.fillStyle = '#ffc24a'
  c.fill()
  tongue(0.52, 0.045, 2.3)
  c.fillStyle = '#fff1c2'
  c.fill()

  // The eyes sit low and wide, and they look where it is about to go.
  const lx = (o.look?.x ?? 0) * s * 0.07 - lean * s * -0.04
  const ly = (o.look?.y ?? 0) * s * 0.05
  const ex = s * 0.155
  const ey = -s * 0.4 * (1 - q * 0.3)
  const blink = Math.max(0.08, 1 - (o.blink ?? 0))
  c.fillStyle = '#43160a'
  c.strokeStyle = '#43160a'
  c.lineCap = 'round'
  c.lineWidth = s * 0.055
  for (const side of [-1, 1]) {
    const px = side * ex + lx
    const py = ey + ly
    c.beginPath()
    if (mood === 'shut') {
      c.arc(px, py - s * 0.03, s * 0.065, 0.15 * Math.PI, 0.85 * Math.PI)
      c.stroke()
    } else if (mood === 'proud') {
      c.arc(px, py + s * 0.05, s * 0.075, 1.12 * Math.PI, 1.88 * Math.PI)
      c.stroke()
    } else if (mood === 'flat') {
      c.moveTo(px - s * 0.07, py)
      c.lineTo(px + s * 0.07, py)
      c.stroke()
    } else {
      const big = mood === 'wide' ? 1.35 : 1
      c.ellipse(px, py, s * 0.058 * big, s * 0.1 * big * blink, 0, 0, Math.PI * 2)
      c.fill()
      if (mood === 'work' || mood === 'sad') {
        c.lineWidth = s * 0.05
        c.beginPath()
        const tilt = (mood === 'work' ? 1 : -1) * side * s * 0.035
        c.moveTo(px - s * 0.08, py - s * 0.17 - tilt * side * -1)
        c.lineTo(px + s * 0.08, py - s * 0.17 + tilt * side * -1)
        c.stroke()
      }
    }
  }
  if (mood === 'wide') {
    c.beginPath()
    c.ellipse(lx, ey + s * 0.2, s * 0.045, s * 0.06, 0, 0, Math.PI * 2)
    c.fill()
  }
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
    c.save()
    c.globalCompositeOperation = 'lighter'
    for (const s of this.sparks) {
      const k = 1 - s.age / s.life
      c.fillStyle = `hsla(${s.hue},100%,${58 + k * 18}%,${k})`
      c.beginPath()
      c.arc(s.x, s.y, s.size * (0.4 + k * 0.6), 0, Math.PI * 2)
      c.fill()
    }
    c.restore()
    for (const p of this.parcels) {
      const e = ease(p.t)
      const x = mix(p.x0, p.x1, e)
      const y = mix(p.y0, p.y1, e) - Math.sin(Math.PI * e) * p.lift
      c.save()
      c.translate(x, y)
      c.rotate(Math.sin(p.t * Math.PI * 2) * 0.06)
      const k = 1 + Math.sin(Math.PI * e) * 0.18
      c.scale(k, k)
      c.font = `640 ${p.size}px "Unlit Code", ui-monospace, monospace`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.shadowColor = 'rgba(255,150,50,.95)'
      c.shadowBlur = 18
      c.fillStyle = p.colour
      c.fillText(p.text, 0, 0)
      c.shadowBlur = 0
      c.restore()
    }
    if (this.shown > 0.02) {
      const l = this.lookAt
      const d = l ? Math.hypot(l.x - this.x, l.y - this.y) || 1 : 1
      drawGlim(c, {
        x: this.x,
        y: this.y,
        size: this.size * (0.4 + 0.6 * this.shown),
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
