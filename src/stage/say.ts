/**
 * What people say. Everybody in town has the same paper, the same ink and the same letters: an owner, Glim, a great moth, somebody in the street.
 *
 * There is one paper for all of them (world/scrap.ts), so there is one voice at a time: before somebody else's words open, the last ones roll up.
 * It looks for the best place there is (room.ts) once, when it opens, and for the picture as it will be in a moment. There it stays until the sentence is
 * over, because words that wander can't be read: it only goes along with whoever is talking. Its tongue ends at their mouth in every single picture, and the
 * letters are only there where the paper is. It runs on the clock of the game (`step`), so a film shows what a player sees.
 */
import { speech } from '../audio/speech'
import type { Voice } from './balloon'
import { seedOf, words } from './paper'
import type { Rect } from './plan'
import { along, farFrom, footOf, past, price, REACH, room, tongue, type Found, type Mouth, type Room, type Side, type Spot, type Tongue } from './room'
import './say.css'

export type { Voice } from './balloon'
export type { Mouth } from './room'

export interface SayOptions {
  voice?: Voice
  /** the part of the screen it may use. With more than one, the first where it covers nothing */
  within?: Rect | Rect[]
  /** what it never covers, and what it better doesn't. Asked again and again while it lies there, because lanterns swing and people walk */
  clear?: () => { keep: readonly Rect[]; spare?: readonly { box: Rect; price: number }[] }
  /** it goes along with whoever talks: in the street everything moves past */
  along?: boolean
  /** how far the mouth will have moved on the page when the camera has come to rest. The paper is hung up so that it's still in the picture then */
  drift?: () => Spot
  /** where the mouth will be as well before these words are over */
  also?: () => readonly Mouth[]
  /** may it open yet? Glim first jumps out, lands and looks at you */
  ready?: () => boolean
  /** it opens now */
  begins?: () => void
  /**
   * A program talks: every line it prints gets a row of its own, from the left edge, in the letters of the code. The paper is cut for all of
   * them at once, so many at a time, and stays as it is while they come in one after another (`line`).
   */
  rows?: number
  /** what hangs in front of the tongue: that goes behind it and comes out on the other side. Asked in every picture, because the sign can still be moving */
  behind?: () => Rect | null
}

/** What the words are written on. The game puts the painted paper here; without one it's a plain sheet of the page. */
export interface Press {
  cut(w: number, h: number, side: Side, seed: number): void
  lay(o: { x: number; y: number; t: Tongue; grow: number; open: number; foot: number; behind?: Rect | null }): void
  hide(): void
}
export const press: { paper: Press | null } = { paper: null }

/** Seconds it takes to open and to roll up again, and how often it looks whether something came under it. */
const OPEN = 0.42, SHUT = 0.22, LOOKS = 0.1
/** A paper is always whole: 16 dots of air to every side of the picture, and a little more for the ink round it. Nobody's own part of the screen goes nearer. */
const EDGE = 20
const whole = (a?: Rect): Rect => ({ x0: Math.max(EDGE, a?.x0 ?? 0), y0: Math.max(EDGE, a?.y0 ?? 0), x1: Math.min(innerWidth - EDGE, a?.x1 ?? innerWidth), y1: Math.min(innerHeight - EDGE, a?.y1 ?? innerHeight) })
/** the same letters for everybody, everywhere */
export const letterSize = (): number => Math.max(16, Math.min(innerHeight, innerWidth * 0.5625) * 0.0262)
/** from the letters to the edge of the paper, the same on every side, in letters */
const GAP = 0.95, LINE = 1.27

let layer: HTMLElement | null = null, ruler: HTMLElement
function page(): HTMLElement {
  if (layer) return layer
  layer = document.createElement('div'); layer.className = 'says'; layer.setAttribute('role', 'status')
  ruler = document.createElement('p'); ruler.className = 'ruler'; ruler.setAttribute('aria-hidden', 'true')
  layer.append(ruler); document.body.append(layer); Object.assign(layer, { showing })
  return layer
}

/** The same words in one shape: how big the paper is for them, how wide the lines may get, and where they begin on it. */
interface Block { w: number; h: number; wide: number; left: number; top: number }
const rests = new Map<number, [number, number]>()
/** What is empty over the capitals of the first line and under the letters of the last one. */
function rest(em: number): [number, number] {
  let r = rests.get(em)
  if (!r) {
    const c = document.createElement('canvas').getContext('2d')!; c.font = `600 ${em}px "Unlit Voice"`
    const m = c.measureText('H'), up = m.fontBoundingBoxAscent, base = (em * LINE - up - m.fontBoundingBoxDescent) / 2 + up
    r = [base - m.actualBoundingBoxAscent, em * LINE - base - em * 0.1]
    if (document.fonts.check(c.font)) rests.set(em, r)
  }
  return r
}
/** The words in a wide, a middle and a narrow block, each paper just as big as its lines. */
function blocks(text: string, em: number, most: number): Block[] {
  page(); ruler.replaceChildren(words(text)); ruler.style.fontSize = `${em}px`; ruler.style.lineHeight = String(LINE)
  const out: Block[] = [], gap = em * GAP, [over, under] = rest(em), long = text.length > 125
  // a piece of code never breaks, and where it's wider than the lines the words over it still have to stand in the middle
  const code = Math.max(0, ...[...ruler.querySelectorAll('code')].map(c => Math.ceil(c.getBoundingClientRect().width) + 1))
  for (const n of long ? [27, 21, 16.5] : [22, 16.5, 12.5]) {
    const wide = Math.max(Math.min(code, most - gap * 2), Math.floor(Math.min(n * em, most - gap * 2))); ruler.style.width = `${wide}px`
    const from = ruler.getBoundingClientRect(), r = document.createRange(); r.selectNodeContents(ruler)
    const lines = [...r.getClientRects(), ...[...ruler.querySelectorAll('code')].map(c => c.getBoundingClientRect())].filter(b => b.width > 0.5); if (!lines.length) continue
    const x0 = Math.min(...lines.map(b => b.left)) - from.left, x1 = Math.max(...lines.map(b => b.right)) - from.left, w = Math.ceil(x1 - x0 + gap * 2), h = Math.ceil(from.height - over - under + gap * 2)
    if (!out.some(b => Math.abs(b.w - w) < 6 && Math.abs(b.h - h) < 6)) out.push({ w, h, wide, left: gap - x0, top: gap - over })
  }
  return out
}

/** A sheet for everything a program prints: as wide as its longest line, and as high as the most that lies on it at once. */
function sheet(text: string, em: number, most: number, rows: number): Block[] {
  page(); const gap = em * GAP, [over, under] = rest(em), r = document.createRange(), high: number[] = []; let wide = 0, tall = 0
  ruler.className = 'ruler printed'; ruler.style.fontSize = `${em}px`; ruler.style.lineHeight = String(LINE); ruler.style.width = `${Math.floor(Math.min(25 * em, most - gap * 2))}px`
  for (const l of text.split('\n').slice(0, 80)) { ruler.textContent = l || ' '; r.selectNodeContents(ruler); wide = Math.max(wide, r.getBoundingClientRect().width); high.push(Math.max(1, Math.round(ruler.offsetHeight / (em * LINE)))) }
  ruler.className = 'ruler'; high.forEach((_, i) => { tall = Math.max(tall, high.slice(i, i + rows).reduce((a, b) => a + b, 0)) })
  return [{ w: Math.ceil(wide + gap * 2), h: Math.ceil(tall * em * LINE - over - under + gap * 2), wide: Math.ceil(wide) + 1, left: gap, top: gap - over }]
}

/** what lies on the paper right now */
interface Sheet {
  by: Say; turn: number
  /** whose mouth its tongue ends at, from the first moment to the last, because one paper belongs to one person */
  at: () => Mouth; along: boolean; block: Block; side: Side
  /** where it hangs, picked once when it opened: so far from the mouth in the street, where it goes along, and else a place on the page. x, y: where it is right now, and how fast */
  home: Spot; x: number; y: number; vx: number; vy: number
  /** the mouth, without the nodding */
  mx: number; my: number
  /** how steeply the tongue comes to the mouth and how far in it leaves the paper, where both are going, and where its two ends really are: when a head turns it goes round the face, and doesn't jump to the other cheek */
  bend: number; lean: number; to: { bend: number; lean: number }; tail: { tip: Spot; root: Spot; way: Spot } | null
  /** 0 rolled up in the mouth, 1 open */
  t: number; shut: boolean
  /** the size of the window it was cut for, and whether there was a place for it where it covers nothing */
  page: string; free: boolean
}
let now: Sheet | null = null
/** everybody who has something to say, whoever spoke up last at the end */
const wants: Say[] = []
/** seconds since the first picture, and the last words of everybody's: where they hung, how, and when they were over */
let clock = 0
const windowNow = (): string => `${innerWidth} ${innerHeight}`
/** seconds after which nobody remembers any more where the last words hung */
const FORGETS = 12

/** a film counts its own seconds, and everybody else the real ones */
const asked = typeof location === 'undefined' ? '' : location.search, filmed = /[?&]film\b/.test(asked) && !/[?&]real\b/.test(asked)
let seen = 0
/** One picture later. Called when everybody stands where this picture shows them, right before it's drawn. */
export function step(dt: number): void {
  // The game goes slower when a laptop can't keep up, so nobody runs through a wall. A paper opens and rolls up by the real clock: nobody waits for an answer longer because of that.
  const t = performance.now(), real = filmed ? dt : Math.max(dt, Math.min(0.15, (t - seen) / 1000)); seen = t
  clock += dt
  if (now?.by.up && now.by.lost(now)) now.by.hide()
  const want = wants[wants.length - 1] ?? null
  if (now) {
    if (!want || now.by !== want || want.elsewhere(now)) now.shut = true
    now.t += now.shut ? -real / SHUT : real / OPEN
    if (now.t <= 0) { now.by.el.hidden = true; press.paper?.hide(); now = null } else now.t = Math.min(1, now.t)
  }
  if (!now && want?.ready) now = want.open(dt)
  now?.by.draw(now, dt)
}
/** What lies there in this picture, for whoever checks it (tools/watch/bubbles.js). `would`: where other words of the same speaker would lie now. */
function showing(): object | null {
  if (!now?.by.lies) return null
  const { by, side, block } = now, l = by.lies!
  return { voice: by.voice, text: by.text, up: by.up, ...l, side, block, line: Array.from({ length: 13 }, (_, i) => along(l.tongue, i / 12)), would: (text: string) => by.would(text) }
}
/** Where a paper lies right now or will open in a moment, for whatever has to give way to it. */
export const paperAt = (): Rect | null => (now && !now.shut ? now.by.lies : wants[wants.length - 1]?.box ?? null)
/** Is a paper on its way or lying there? */
export const speaking = (): boolean => !!now || wants.length > 0

export class Say {
  readonly el = document.createElement('div')
  private p = document.createElement('p')
  private o: SayOptions = {}
  private at: () => Mouth = () => ({ x: 0, y: 0 })
  /** what it says, or said last */
  text = ''
  /** it counts its sentences, so the paper knows that these are new ones */
  private turn = 0
  private blocks: Block[] = []
  private em = 0
  /** where the paper goes when it opens */
  private place: Found | null = null
  /** where the last words of this one hung */
  private last: { x: number; y: number; side: Side; when: number } | null = null
  /** seconds since it last looked what is round it, how often in a row something lay under it, and whether it has to be hung up anew because of that */
  private looked = 0; private bad = 0; private stale = false
  up = false
  /** these words are there, all of them, and can be read */
  get legible(): boolean { return !!now && now.by === this && now.turn === this.turn && !now.shut && now.t >= 1 }
  /**
   * A slip that hangs on the lower edge of its paper: the answer is written right under the question, and when it was wrong it hangs under the reason after that. x, y: where the page
   * begins for it. at: where it lies. moves: where it comes from on its way to the next paper, and its box there, which is in nobody's way
   */
  private slip: {
    el: HTMLElement; x: number; y: number; h: number; at: Spot; moves?: Spot & { box: Rect }
    /** as wide as it gets while somebody writes on it, and so much longer it gets on the right when the answer comes beside that. Its place is made for both at once */
    most: number; later: number
    /** how far from the paper's left edge it hangs since the answer has come: what stands on it stays where it is */
    off?: number
  } | null = null

  constructor(_near?: HTMLElement) {
    this.el.className = 'say'; this.el.hidden = true; this.el.append(this.p); page().append(this.el)
  }

  /** at: the mouth the words come out of. One that moves is asked again in every picture. */
  show(text: string, at: Mouth | (() => Mouth), o: SayOptions = {}): void {
    const fresh = !this.up || text !== this.text
    // (a mouth that is nowhere for one picture, because the page is being laid out anew, is where it was: the paper carries the lamp it's read by, and that one shines on the board as well)
    let last: Mouth = { x: innerWidth / 2, y: innerHeight / 2 }; const ask = typeof at === 'function' ? at : () => at
    this.o = o; this.at = () => { const m = ask(); return Number.isFinite(m.x + m.y) ? (last = m) : last }; this.up = true
    if (!fresh) { if (now?.by === this) now.at = this.at; return } // the same words: they hang where they hang
    if (this.slip?.el.isConnected && this.slip.el.matches('.right, .wrong, .again')) this.carries(this.slip.el); else this.holds(null)
    this.text = text; this.turn++; this.em = 0; this.stale = false; this.place = null; const i = wants.indexOf(this); if (i >= 0) wants.splice(i, 1); wants.push(this)
    this.find()
  }
  /** This slip hangs on the paper from now on and comes and goes with it. With other words or null it stays where it is. most, later: how wide it will be at the end, in dots */
  holds(el: HTMLElement | null, most = 0, later = 0): void {
    if (this.slip) { delete this.slip.el.dataset.held; this.slip.el.style.opacity = '' }
    if (!el) { this.slip = null; return }
    const home = el.offsetParent?.getBoundingClientRect(); el.dataset.held = ''; el.style.opacity = '0'
    this.slip = { el, x: home?.left ?? 0, y: home?.top ?? 0, h: el.offsetHeight, most, later, at: { x: el.offsetLeft, y: el.offsetTop } }; if (this.up) this.find()
  }
  /** The answer stands on the slip now, beside what was there. Its place was made for that. Only when it's longer than anybody thought, the paper moves over together with it. */
  grown(): void {
    const { slip } = this, s = now; if (!slip) return
    slip.h = slip.el.offsetHeight; slip.later = 0; if (s?.by !== this || s.turn !== this.turn) return
    const wide = slip.el.offsetWidth, off = slip.at.x + slip.x - s.x; slip.off = s.side === 'down' && s.tail ? (s.tail.root.x > off && s.tail.root.x < off + wide + this.em ? s.tail.root.x - wide - this.em : off) : off; slip.most = wide
    if (s.along) return
    const on = this.room(this.at(), s); if (price(this.whole(s), on).hit || !this.fits(this.whole(s), on)) this.nudge(s, on, 9)
  }
  /** The answer goes along to the next paper, because that says something about it. */
  private carries(el: HTMLElement): void {
    const { left, top, right, bottom } = el.getBoundingClientRect(); el.style.opacity = ''
    this.slip = { ...this.slip!, h: el.offsetHeight, most: el.offsetWidth, later: 0, off: undefined, moves: { ...this.slip!.at, box: { x0: left, y0: top, x1: right, y1: bottom } } }
  }
  hide(): void {
    if (!this.up) return
    this.up = false; this.place = null; wants.splice(wants.indexOf(this), 1); speech.hush(this.voice)
  }

  get ready(): boolean { return this.o.ready?.() ?? true }

  get voice(): Voice { return this.o.voice ?? 'owner' }
  private cuts(text: string, em: number): Block[] { return this.o.rows ? sheet(text, em, innerWidth - em * 2, this.o.rows) : blocks(text, em, innerWidth - em * 2) }
  would(text: string): Found { return this.best(this.cuts(text, letterSize()), this.at()) }

  /** So many lines of a program have come, and how many letters of the newest one are written down already. */
  private lines = 0; private ink = 0
  line(n: number): void {
    if (n === this.lines) return
    const more = n > this.lines; this.lines = n; this.ink = more ? 0 : 1e6; if (now?.by !== this || now.turn !== this.turn) return // (the last sheet still rolls up)
    if (more) speech.say(this.voice, this.text.split('\n')[n - 1] ?? '', (this.at().x / innerWidth) * 2 - 1)
    this.write()
  }
  /** the last rows of what has come so far */
  private write(): void {
    const all = this.text.split('\n').slice(0, this.lines), last = all.length - 1; if (last >= 0) all[last] = all[last]!.slice(0, Math.floor(this.ink))
    this.p.textContent = all.slice(-this.o.rows!).map(l => l || ' ').join('\n')
  }
  /** What counts for a place: everything that is in the way right now, and where the last words hung. s: the paper hangs there already, and only its tongue can still go another way */
  private room(mouth: Mouth, s: Sheet | null = null, sizes: Block[] = this.blocks): Room {
    const { clear, along, also } = this.o, { keep: all, spare } = clear?.() ?? { keep: [], spare: undefined }, own = this.slip?.moves?.box
    const keep = own ? all.filter(k => Math.abs(k.x0 - own.x0) + Math.abs(k.y0 - own.y0) + Math.abs(k.x1 - own.x1) > 12) : all // (the slip that comes along isn't in its way)
    const last = !s && !along && this.last && clock - this.last.when < FORGETS ? this.last : null
    return { sizes, mouth, within: whole(), keep, spare, letter: letterSize(), was: last, side: last?.side ?? null, also: s ? undefined : also?.(), over: along, hung: !!this.slip, ...(s && { tied: s.side }) }
  }
  private best(sizes: Block[], mouth: Mouth): Found {
    const { within } = this.o, on = this.room(mouth, null, sizes); let best: Found | null = null
    for (const area of (within ? [within].flat() : [undefined]).map(whole)) {
      const found = room({ ...on, within: this.soon(area, sizes[0]?.w ?? 0) })
      if (!best || found.free) best = found
      if (found.free) break
    }
    return best!
  }
  /** Of this part of the page only as much as will still be in the picture when the camera has come to rest: whoever talks takes the paper along. */
  private soon(a: Rect, wide: number): Rect {
    const d = this.o.drift?.(); if (!d) return a
    const room = Math.max(0, a.x1 - a.x0 - wide * 1.05), high = Math.max(0, (a.y1 - a.y0) * 0.45), dx = Math.max(-room, Math.min(room, d.x)), dy = Math.max(-high, Math.min(high, d.y))
    return { x0: a.x0 + Math.max(0, -dx), y0: a.y0 + Math.max(0, -dy), x1: a.x1 - Math.max(0, dx), y1: a.y1 - Math.max(0, dy) }
  }
  /** so far a slip sticks out from its paper on the left and on the right, at the end */
  private beside(b: Block): { left: number; right: number } {
    const { slip } = this; if (!slip) return { left: 0, right: 0 }
    const wide = Math.max(slip.most, slip.el.offsetWidth), left = slip.off !== undefined ? -slip.off : (wide + slip.later - b.w) / 2; return { left: Math.max(0, left), right: Math.max(0, wide - left - b.w + slip.later) }
  }
  private find(): void {
    const em = letterSize(), mouth = this.at()
    if (em !== this.em) { this.em = em; this.blocks = this.cuts(this.text, em) }
    const hangs = this.slip?.h ?? 0, best = this.best(hangs ? this.blocks.map(b => { const q = this.beside(b); return { ...b, w: b.w + q.left + q.right, h: b.h + hangs } }) : this.blocks, mouth)
    const q = this.beside(this.blocks[best.size]!); this.place = { ...best, x0: best.x0 + q.left, x1: best.x1 - q.right }
  }
  /** the paper as it lies there, with the slip that hangs on it */
  private whole(s: Sheet, x = s.x, y = s.y): Rect { const q = this.beside(s.block); return { x0: x - q.left, y0: y, x1: x + s.block.w + q.right, y1: y + s.block.h + (this.slip?.h ?? 0) } }
  private fits(b: Rect, on: Room): boolean { const a = on.within; return b.x0 >= a.x0 - 1 && b.x1 <= a.x1 + 1 && b.y0 >= a.y0 - 1 && b.y1 <= a.y1 + 1 }
  /** Something has grown under it, a sign with one more line, say. It gives way a little, as far as it has to and no further than so many letters. false: there's no room so near */
  private nudge(s: Sheet, on: Room, most = 3): boolean {
    for (let r = 0.5; r <= most; r += 0.5) for (let i = 0; i < 12; i++) {
      const x = s.home.x + Math.cos((i * Math.PI) / 6) * r * this.em, y = s.home.y + Math.sin((i * Math.PI) / 6) * r * this.em, b = this.whole(s, x, y)
      if (this.fits(b, on) && past(b, on.mouth, s.side) < 0 && !price(b, on).hit) { s.home = { x, y }; return true }
    }
    return false
  }

  /** Are these other words, or is it another window, so that it has to be hung up anew? */
  elsewhere(s: Sheet): boolean { return s.turn !== this.turn || s.page !== windowNow() || this.stale }
  /** Where it wants to lie now: so far from whoever talks in the street, but never out of the picture. */
  private goal(s: Sheet): Spot {
    const { w, h } = s.block; if (!s.along) return s.home
    return { x: Math.max(EDGE, Math.min(innerWidth - EDGE - w, s.mx + s.home.x)), y: Math.max(EDGE, Math.min(innerHeight - EDGE - h, s.my + s.home.y)) }
  }
  /** In the street everything moves past. Whoever has gone too far for a short tongue isn't heard any more, because nobody follows one across half the picture. */
  lost(s: Sheet): boolean { const b = { x0: s.x, y0: s.y, x1: s.x + s.block.w, y1: s.y + s.block.h }; return s.along && !s.shut && (farFrom(b, s.at(), this.em) > REACH * 1.5 || past(b, s.at(), s.side) > this.em * 0.8) }
  /** seconds until it looks for a place near enough again */
  private later = 0
  open(dt: number): Sheet | null {
    if ((this.later -= dt) > 0) return null
    this.find(); const at = this.at(), p = this.place!
    if (this.o.along && farFrom(p, at, this.em) > REACH) { this.later = 0.2; return null }
    const block = this.blocks[p.size]!, { side } = p, s = this.p.style; this.stale = false; this.bad = this.looked = 0
    this.p.classList.toggle('printed', !!this.o.rows); if (this.o.rows) this.write(); else this.p.replaceChildren(words(this.text)); s.fontSize = `${this.em}px`; s.lineHeight = String(LINE); s.width = `${block.wide}px`; s.left = `${block.left}px`; s.top = `${block.top}px`
    this.el.style.width = `${block.w}px`; this.el.style.height = `${block.h}px`; this.el.hidden = false; layer!.classList.toggle('plain', !press.paper)
    press.paper?.cut(block.w, block.h, side, seedOf(this.text)); speech.say(this.voice, this.o.rows ? (this.text.split('\n')[this.lines - 1] ?? '') : this.text, (at.x / innerWidth) * 2 - 1); this.o.begins?.()
    const along = !!this.o.along
    return { by: this, turn: this.turn, at: this.at, along, block, side, home: along ? { x: p.x0 - at.x, y: p.y0 - at.y } : { x: p.x0, y: p.y0 }, x: p.x0, y: p.y0, vx: 0, vy: 0, mx: at.x, my: at.y, bend: p.bend, lean: p.lean, to: p, tail: null, t: 0, shut: false, page: windowNow(), free: p.free }
  }

  draw(s: Sheet, dt: number): void {
    const m = s.at(), em = this.em, { block: { w, h }, side } = s
    // what a program prints is written down while it's said, letter by letter
    if (this.o.rows && s.t > 0.55 && s.turn === this.turn) { const full = this.text.split('\n')[this.lines - 1]?.length ?? 0; if (this.ink < full) { this.ink = Math.min(full, this.ink + dt * 75); this.write() } }
    // it goes along with whoever talks, also while it rolls up, but it doesn't nod with their head
    if (s.along) { const dx = m.x - s.mx, dy = m.y - s.my, far = Math.hypot(dx, dy), k = far > em * 0.7 ? 1 - (em * 0.7) / far : 0; s.mx += dx * k; s.my += dy * k; s.x += dx * k; s.y += dy * k }
    if (this.up && !s.shut) {
      // at the edge of the picture it stays in it, and when something has grown under it, it goes there like something light on a string: fast at first, and it doesn't swing past
      const to = this.goal(s); [s.x, s.vx] = glide(s.x, s.vx, to.x, dt); [s.y, s.vy] = glide(s.y, s.vy, to.y, dt)
      s.x = inside(s.x, innerWidth - w); s.y = inside(s.y, innerHeight - h) // whoever talks may leave the picture, their words stay in it
      const soft = 1 - Math.exp(-dt * 8); s.bend += (s.to.bend - s.bend) * soft; s.lean += (s.to.lean - s.lean) * soft
      this.looked += dt; if (this.looked > LOOKS) this.look(s, m)
      this.last = { x: s.x, y: s.y, side, when: clock }
    }
    const x = Math.abs(s.vx) < 3 ? Math.round(s.x) : s.x, y = Math.abs(s.vy) < 3 ? Math.round(s.y) : s.y, b = { x0: x, y0: y, x1: x + w, y1: y + h }, t = swung(s, tongue(b, m, em, side, s.bend, s.lean), m, x, y, dt)
    const ease = (q: number, n: number): number => 1 - (1 - Math.max(0, Math.min(1, q))) ** n, grow = ease(s.t / 0.42, 2.6), open = ease((s.t - 0.3) / 0.7, 2)
    press.paper?.lay({ x, y, t, grow, open, foot: footOf(b, t.side, em), behind: this.o.behind?.() ?? null })
    // the letters are written on it: they grow with it, and where it's still rolled up there are none
    const L = side === 'up' || side === 'down' ? h : w, cut = `${Math.min(L, (1 - open) * L + 9 * Math.min(1, (1 - open) * 12)).toFixed(1)}px`, st = this.el.style
    st.transform = `translate(${(t.tip.x + (x - t.tip.x) * grow).toFixed(2)}px, ${(t.tip.y + (y - t.tip.y) * grow).toFixed(2)}px) scale(${grow.toFixed(4)})`
    st.clipPath = open >= 1 ? 'none' : side === 'down' ? `inset(${cut} 0 0 0)` : side === 'up' ? `inset(0 0 ${cut} 0)` : side === 'left' ? `inset(0 ${cut} 0 0)` : `inset(0 0 0 ${cut})`
    this.lies = { x0: x, y0: y, x1: x + w, y1: y + h, tip: t.tip, tongue: t, open: s.t >= 1 }
    if (this.slip) {
      // it hangs beside the tongue when that comes out below, and else so that it's in the middle once the answer stands on it as well: then nothing has to move for that
      const { el } = this.slip, wide = el.offsetWidth
      const off = (s.turn === this.turn ? this.slip.off : undefined) ?? (side !== 'down' || wide > w - em * 1.2 ? (w - wide - this.slip.later) / 2 : t.root.x > x + w / 2 ? em * 0.6 : w - wide - em * 0.6)
      const to = { x: x + off - this.slip.x, y: y + h - em * 0.3 - this.slip.y }, { moves } = this.slip
      if (!moves) { this.slip.at = to; el.style.opacity = open.toFixed(3) }
      // while the old paper rolls up it hangs still, and while the new one rolls out it slides under it
      else if (s.turn === this.turn && !s.shut) { const q = s.t * s.t * (3 - 2 * s.t); this.slip.at = { x: moves.x + (to.x - moves.x) * q, y: moves.y + (to.y - moves.y) * q } }
      el.style.left = `${this.slip.at.x.toFixed(1)}px`; el.style.top = `${this.slip.at.y.toFixed(1)}px`
    }
  }
  /**
   * What is round it now? Its tongue may look for another way. The paper stays: in the street it was hung over everybody's heads, and beside a program only something that has grown
   * lies under it, a sign with one more line. Then it gives way a little. Only when there's no room at all near by does it roll up and open somewhere else.
   */
  private look(s: Sheet, m: Mouth): void {
    this.looked = 0; const on = this.room(m, s), p = price(this.whole(s), on); s.to = p
    if (s.along || !s.free) return
    this.bad = p.hit || past(this.whole(s), m, s.side) > 0 ? this.bad + 1 : 0
    if (this.bad > 2 && this.bad % 3 === 0 && this.nudge(s, on)) this.bad = 0; else if (this.bad > 11) this.stale = true
  }
  /** where the paper lies in this picture and where its tip is, for whoever checks that */
  lies: (Rect & { tip: Spot; tongue: Tongue; open: boolean }) | null = null

  /** What it covers or is about to cover, or null when nobody talks. */
  get box(): Rect | null { if (this.legible) return this.lies; const p = this.up ? this.place : null; return p && { x0: p.x0, y0: p.y0, x1: p.x1, y1: p.y1 } }
}

/** One picture nearer to where it wants to be, worked out exactly: it never swings past, however long a picture takes on a slow computer. */
const W = 13
function glide(x: number, v: number, to: number, dt: number): [number, number] { const e = Math.exp(-W * dt), d = x - to, k = v + W * d; return [to + (d + k * dt) * e, (v - W * k * dt) * e] }
/** The tongue on its way to where it should be. Its tip and its root turn there, and don't jump. */
function swung(s: Sheet, t: Tongue, m: Spot, x: number, y: number, dt: number): Tongue {
  if (s.tail && !Number.isFinite(s.tail.tip.x + s.tail.tip.y + s.tail.root.x + s.tail.root.y + s.tail.way.x + s.tail.way.y)) s.tail = null
  const to = { tip: { x: t.tip.x - m.x, y: t.tip.y - m.y }, root: { x: t.root.x - x, y: t.root.y - y }, way: t.way }, k = s.tail ? 1 - Math.exp(-dt * 15) : 1, was = s.tail ?? to
  const mid = (a: Spot, b: Spot): Spot => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }), way = mid(was.way, to.way), l = Math.hypot(way.x, way.y) || 1
  s.tail = { tip: mid(was.tip, to.tip), root: mid(was.root, to.root), way }
  return { side: t.side, tip: { x: m.x + s.tail.tip.x, y: m.y + s.tail.tip.y }, root: { x: x + s.tail.root.x, y: y + s.tail.root.y }, way: { x: way.x / l, y: way.y / l } }
}

/** Somewhere on the screen, with a little air to its edges. */
const inside = (at: number, most: number): number => Math.max(8, Math.min(most - 8, at))

/** How long a line needs to be read by someone who reads slowly. */
export const readingTime = (text: string): number => 900 + text.split(/\s+/).length * 330
