/**
 * How finely this computer draws. The graphics card itself says how long it worked on a picture (Meter), and from that follows what it can manage: every rung of the ladder has a price.
 * So it's found out in the first second of the title and hardly ever changes afterwards. Where the card doesn't say (Safari, Firefox) the time between two pictures has to do.
 *
 * What doesn't count: a picture in which we had other work to do ourselves (a house was put up, a program opened). That's not the card's fault, and fewer dots wouldn't help.
 * A change costs a few milliseconds and no shaders (warm.ts). It never happens while she's in the air, and going up only when she stands still.
 *
 * Where the numbers come from: docs/research/real/smooth-to-play.md.
 */
import type { Ink } from './ink'

/** level: LEVELS in ink.ts. part: how many of its dots along one side. price: what a picture costs there next to one at level 3 */
export interface Rung { level: number; part: number; price: number }
/** Measured on a Mac with an M6 (December 22): the corners of all things cost the same everywhere, and every dot costs more with hatching and less without small marks. */
const rung = (level: number, part = 1): Rung => ({ level, part, price: 0.15 + [0.17, 0.34, 0.69, 0.85, 1.95, 3.65][level]! * part * part })
/** For a screen whose dots can be seen: sharp comes before hatching. */
const PLAIN: readonly Rung[] = [rung(0), rung(1, 0.86), rung(1), rung(2, 0.85), rung(2), rung(3), rung(4), rung(5)]
/** For a screen that's twice as fine (a Mac): nobody misses a few dots there, but the hatching stays. */
const DENSE: readonly Rung[] = [rung(0), rung(1, 0.86), rung(1), rung(3, 0.7), rung(3, 0.8), rung(3, 0.9), rung(3)]
export const ladder = (dpr: number): readonly Rung[] => (dpr > 1.4 ? DENSE : PLAIN)
/** milliseconds an M6 needs at level 3 for a million dots */
const M6 = 2.9
/** what the rest of the computer needs of every picture. The card gets this much of it, and more than MOST is too much */
const ROOM = 0.76, MOST = 0.88
const middle = (l: readonly number[], at = 0.5): number => [...l].sort((a, b) => a - b)[Math.min(l.length - 1, Math.floor(l.length * at))] ?? 0

/** A guess from the card's name, only for the very first picture. How strong it is next to an M6. */
export function strength(card: string): number {
  if (/swiftshader|llvmpipe|basic render|software/i.test(card)) return 0.01
  const mac = /apple m(\d+)/i.exec(card); if (mac) return (0.3 + 0.12 * Number(mac[1])) * (/max|ultra/i.test(card) ? 3 : /pro/i.test(card) ? 1.7 : 1)
  if (/apple gpu/i.test(card)) return 0.6
  if (/rtx|radeon rx|arc\W* a\d/i.test(card)) return 1.2
  if (/iris.{0,6}xe|arc|radeon.{0,8}(graphics|vega|\d{3}m)|gtx|geforce/i.test(card)) return 0.35
  if (/intel|uhd|hd graphics|mali|adreno|vega/i.test(card)) return 0.11
  return 0.4
}
/** The highest rung a computer like this can manage. dots: of the whole picture at level 3. */
export function guess(card: string, dots: number, all: readonly Rung[]): number {
  let r = 0; all.forEach((q, i) => { if ((q.price * M6 * dots) / 1e6 / strength(card) < 16.7 * ROOM) r = i }); return r
}

/** One picture, as the loop saw it. */
export interface Seen {
  /** seconds since the picture before */ dt: number
  /** milliseconds we worked on it ourselves */ work: number
  /** milliseconds the card worked on one lately, if it says so */ card: number | null
  /** she isn't in the air */ ground: boolean
  /** nothing moves: a change is hardly seen */ still: boolean
  /** the title is up: nobody plays yet, so it may try things */ early: boolean
  /** something else was going on in it, a house was put up or a program opened */ odd: boolean
}

export class Pace {
  /** 2 on a fast screen (120 a second) when the card can't keep up with it: then every second picture, evenly, instead of now one and now two */
  every: 1 | 2 = 1
  /** milliseconds between two pictures of this screen */
  beat = 16.7
  private gaps: number[] = []; private cards: number[] = []; private lately: number[] = []
  private calm = 0; private clock = 0; private wait = 0
  /** until when a rung isn't tried again, and how long the next ban lasts */
  private ban = new Map<number, { until: number; next: number }>()
  private went = -99; private from: { rung: number; gap: number } | null = null; private patience = 0

  private top: number
  constructor(private set: (r: Rung) => void, private steps: readonly Rung[], public rung: number) { this.top = steps.length - 1; this.rung = Math.min(this.top, rung); set(steps[this.rung]!) }

  private banned(i: number): boolean { return (this.ban.get(i)?.until ?? 0) > this.clock }
  private go(to: number, down = false): void {
    to = Math.max(0, Math.min(this.top, to)); if (to === this.rung) return
    // whoever has to come down again soon isn't sent up there a second time for a while
    if (down && this.clock - this.went < 12) { const next = this.ban.get(this.rung)?.next ?? 45; this.ban.set(this.rung, { until: this.clock + next, next: next * 2 }) }
    if (!down) this.went = this.clock
    this.rung = to; this.set(this.steps[to]!); this.gaps = []; this.cards = []; this.calm = 0; this.patience = 0; this.wait = 3
  }
  /** The highest rung that fits, seen from this one. */
  private fits(card: number, room: number): number { const now = this.steps[this.rung]!.price; let r = 0; for (let i = 0; i <= this.top; i++) if ((card * this.steps[i]!.price) / now <= room && !this.banned(i)) r = i; return r }

  tick(p: Seen): void {
    if (p.dt > 0.25 || p.dt <= 0) return // the page was hidden
    const gap = p.dt * 1000; this.clock += p.dt
    // the screen's own beat: the quick ones of the last second and a half, whatever we do in between
    if (this.every === 1) { this.lately.push(gap); if (this.lately.length > 90) this.lately.shift(); if (this.lately.length > 30) { const b = middle(this.lately, 0.12); if (b > 3.5) this.beat = Math.min(16.7, b) } }
    if (this.wait > 0) { this.wait--; return }
    if (p.card !== null) { this.cards.push(p.card); if (this.cards.length > 14) this.cards.shift() }
    if (!p.odd && p.work < 9) { this.gaps.push(gap); if (this.gaps.length > 60) this.gaps.shift() }
    const room = Math.max(this.beat, 16.6), at = this.rung
    if (this.cards.length < 5) { if (p.card === null) this.slow(p, room, 0.7, false); return }
    const card = middle(this.cards), up = this.fits(card, room * ROOM)
    // 120 a second if that's easy for the card, and otherwise an even 60
    if (this.beat < 12) this.every = card > this.beat * (this.every === 2 ? 0.55 : 0.8) ? 2 : 1
    if (card > room * MOST) { if (p.ground || p.early || card > room * 1.6) this.go(Math.min(at - 1, up), true); return }
    if (up > at) { this.calm += p.dt; if (p.early ? this.calm > 0.25 : this.calm > 4 && p.still) this.go(p.early ? up : at + 1); return }
    this.calm = 0
    // A card that has little to do slows down and then looks weaker than it is. So once in a while it may try
    if (card < room * 0.5 && at < this.top && !this.banned(at + 1)) { this.patience += p.dt; if (this.patience > (p.early ? 1.2 : 12) && p.still) { this.go(at + 1); return } } else this.patience = 0
    this.slow(p, room, 1, true)
  }
  /** By the clock alone: pictures come too late although we have little to do. seconds: how long it's looked at. told: the card says it has time. */
  private slow(p: Seen, room: number, seconds: number, told: boolean): void {
    const n = this.gaps.length, sum = this.gaps.reduce((a, b) => a + b, 0), at = this.rung; if (n < 6 || sum < seconds * 1000) return
    const gap = middle(this.gaps); this.gaps = []
    if (gap > room * 1.3) {
      if (!p.ground && gap < 45) return
      this.from ??= { rung: at, gap }
      // half the work and not a bit faster: something else holds it up (a battery, a video call), and the drawing is fine
      if (this.steps[at]!.price < this.steps[this.from.rung]!.price * 0.5 && gap > this.from.gap * 0.93) { this.go(this.from.rung); this.from = null; this.wait = 900; return }
      this.go(at - (gap > 45 ? 3 : 1), true); return
    }
    this.from = null; if (told) return
    if (gap < room * 1.08 && at < this.top && !this.banned(at + 1)) { this.calm += sum / 1000; if (this.calm > (p.early ? 0.6 : 6) && (p.early || p.still)) this.go(at + 1) } else this.calm = 0
  }
}

/** Asks the card how long it worked, one picture in four. Chrome and Edge tell, the others keep it to themselves. */
export class Meter {
  private ext: { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number } | null
  private gl: WebGL2RenderingContext; private free: WebGLQuery[] = []; private out: WebGLQuery[] = []; private on = false; private n = 0; private got: number | null = null
  constructor(ink: Ink) { this.gl = ink.gl.getContext() as WebGL2RenderingContext; this.ext = this.gl.getExtension('EXT_disjoint_timer_query_webgl2') as Meter['ext'] }
  begin(): void {
    const { ext, gl } = this; if (!ext || this.on || this.out.length > 3 || this.n++ % 4) return
    const q = this.free.pop() ?? gl.createQuery(); if (!q) return
    gl.beginQuery(ext.TIME_ELAPSED_EXT, q); this.out.push(q); this.on = true
  }
  end(): void { if (this.on) { this.gl.endQuery(this.ext!.TIME_ELAPSED_EXT); this.on = false } }
  /** The newest answer in milliseconds, once. null: nothing new. */
  read(): number | null {
    const { ext, gl } = this; if (!ext || this.on) return null
    while (this.out.length && gl.getQueryParameter(this.out[0]!, gl.QUERY_RESULT_AVAILABLE)) { const q = this.out.shift()!; if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) this.got = (gl.getQueryParameter(q, gl.QUERY_RESULT) as number) / 1e6; this.free.push(q) }
    const n = this.got; this.got = null; return n
  }
}
/** What the graphics card calls itself. */
export function cardOf(ink: Ink): string { const gl = ink.gl.getContext(), more = gl.getExtension('WEBGL_debug_renderer_info'); return String(gl.getParameter(more ? more.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? '') }
