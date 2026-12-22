/**
 * What people say. Everybody in town has the same paper, the same ink and the same letters: an owner, Glim, a great moth, somebody in the street.
 *
 * There is one paper for all of them (world/scrap.ts), so there is one voice at a time: before somebody else's words open, the last ones roll up.
 * It looks for the best place there is (room.ts), its tongue ends at the mouth of whoever is talking in every single picture, also when they or the
 * camera move, and the letters are only there where the paper is. It runs on the clock of the game (`step`), so a film shows what a player sees.
 */
import { speech } from '../audio/speech'
import type { Voice } from './balloon'
import { seedOf, words } from './paper'
import type { Rect } from './plan'
import { along, farFrom, price, REACH, room, sideOf, tongue, type Found, type Mouth, type Room, type Side, type Spot, type Tongue } from './room'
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
  for (const n of long ? [27, 21, 16.5] : [22, 16.5, 12.5]) {
    const wide = Math.floor(Math.min(n * em, most - gap * 2)); ruler.style.width = `${wide}px`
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

/** what lies on the paper right now. at: whose mouth its tongue ends at, from the first moment to the last, because one paper belongs to one person. mx, my: that mouth, without the nodding */
interface Sheet { by: Say; turn: number; at: () => Mouth; along: boolean; block: Block; side: Side; x: number; y: number; vx: number; vy: number; mx: number; my: number; /** how steeply the tongue comes and how far in it leaves the paper, both follow their place softly */ bend: number; lean: number; /** 0 rolled up in the mouth, 1 open */ t: number; shut: boolean }
let now: Sheet | null = null
/** everybody who has something to say, whoever spoke up last at the end */
const wants: Say[] = []

/** One picture later. Called when everybody stands where this picture shows them, right before it's drawn. */
export function step(dt: number): void {
  const want = wants[wants.length - 1] ?? null
  if (now) {
    if (!want || now.by !== want || want.elsewhere(now) || want.lost(now)) now.shut = true
    now.t += now.shut ? -dt / SHUT : dt / OPEN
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
/** Where a paper lies right now or is opening, for whatever has to give way to it. */
export const paperAt = (): Rect | null => (now && !now.shut ? now.by.lies : null)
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
  /** where the paper goes, and where the mouth was when that was the best place */
  private place: Found | null = null
  private from: Spot = { x: 0, y: 0 }
  /** seconds since it last looked whether it still lies well, and how often in a row it didn't */
  private looked = 0; private bad = 0
  up = false
  /**
   * A slip that hangs on the lower edge of its paper: the answer is written right under the question, and when it was wrong it hangs under the reason after that. x, y: where the page
   * begins for it. at: where it lies. moves: where it comes from on its way to the next paper, and its box there, which is in nobody's way
   */
  private slip: { el: HTMLElement; x: number; y: number; h: number; at: Spot; moves?: Spot & { box: Rect } } | null = null

  constructor(_near?: HTMLElement) {
    this.el.className = 'say'; this.el.hidden = true; this.el.append(this.p); page().append(this.el)
  }

  /** at: the mouth the words come out of. One that moves is asked again in every picture. */
  show(text: string, at: Mouth | (() => Mouth), o: SayOptions = {}): void {
    const fresh = !this.up || text !== this.text
    this.o = o; this.at = typeof at === 'function' ? at : () => at; this.up = true
    if (fresh) { if (this.slip?.el.isConnected && this.slip.el.matches('.right, .wrong')) this.carries(this.slip.el); else this.holds(null); this.text = text; this.turn++; this.em = 0; this.stuck = false; if (now?.by !== this) this.place = null; const i = wants.indexOf(this); if (i >= 0) wants.splice(i, 1); wants.push(this) }
    else if (now?.by === this) now.at = this.at
    this.find(fresh)
  }
  /** This slip hangs on the paper from now on and comes and goes with it. With other words or null it stays where it is. */
  holds(el: HTMLElement | null): void {
    if (this.slip) { delete this.slip.el.dataset.held; this.slip.el.style.opacity = '' }
    if (!el) { this.slip = null; return }
    const home = el.offsetParent?.getBoundingClientRect(); el.dataset.held = ''; el.style.opacity = '0'
    this.slip = { el, x: home?.left ?? 0, y: home?.top ?? 0, h: el.offsetHeight, at: { x: el.offsetLeft, y: el.offsetTop } }; if (this.up) this.find(true)
  }
  /** What stands on the slip has become longer. If it doesn't fit there any more, the paper moves over together with it. */
  grown(): void { if (this.slip) { this.slip.h = this.slip.el.offsetHeight; if (this.up) this.find(false) } }
  /** The answer goes along to the next paper, because that says something about it. */
  private carries(el: HTMLElement): void {
    const { left, top, right, bottom } = el.getBoundingClientRect(); el.style.opacity = ''
    this.slip = { ...this.slip!, h: el.offsetHeight, moves: { ...this.slip!.at, box: { x0: left, y0: top, x1: right, y1: bottom } } }
  }
  hide(): void {
    if (!this.up) return
    this.up = false; this.place = null; wants.splice(wants.indexOf(this), 1); speech.hush(this.voice)
  }

  get ready(): boolean { return this.o.ready?.() ?? true }

  /** Everything around it may be different now: is it still in a good place? */
  again(s: Sheet | null = now?.by === this ? now : null): void {
    if (!this.up) return
    if (s && this.place && this.o.along) { const { w, h } = s.block; this.place = { ...this.place, x0: s.x, y0: s.y, x1: s.x + w, y1: s.y + h } } // (it has come along with whoever talks)
    this.find(false)
  }
  get voice(): Voice { return this.o.voice ?? 'owner' }
  private cuts(text: string, em: number): Block[] { return this.o.rows ? sheet(text, em, innerWidth - em * 2, this.o.rows) : blocks(text, em, innerWidth - em * 2) }
  would(text: string): Found { return this.best(this.cuts(text, letterSize()), this.at(), null).found }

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
  /** The best place for these words, and what was asked for it. */
  private best(sizes: Block[], mouth: Mouth, was: Spot | null, side: Side | null = null): { found: Found; on: Room } {
    const { within, clear } = this.o, { keep: all, spare } = clear?.() ?? { keep: [], spare: undefined }, own = this.slip?.moves?.box
    const keep = own ? all.filter(k => Math.abs(k.x0 - own.x0) + Math.abs(k.y0 - own.y0) + Math.abs(k.x1 - own.x1) > 12) : all // (the slip that comes along isn't in its way)
    let best: { found: Found; on: Room } | null = null
    for (const area of (within ? [within].flat() : [undefined]).map(whole)) {
      const on: Room = { sizes, mouth, within: area, keep, spare, letter: letterSize(), was, side }, found = room(on)
      if (!best || found.free) best = { found, on }
      if (found.free) break
    }
    return best!
  }
  private find(fresh: boolean): void {
    const em = letterSize(), mouth = this.at()
    if (em !== this.em) { this.em = em; this.blocks = this.cuts(this.text, em) }
    // a slip needs room too, and it may be wider than its paper
    const hangs = this.slip?.h ?? 0, wide = this.slip?.el.offsetWidth ?? 0, beside = (b: Block): number => Math.max(0, (wide - b.w) / 2), sizes = hangs ? this.blocks.map(b => ({ ...b, w: b.w + beside(b) * 2, h: b.h + hangs })) : this.blocks
    let { found: best, on } = this.best(sizes, mouth, this.place && { x: this.place.x0, y: this.place.y0 }, !fresh && this.o.along && now?.by === this && !now.shut && now.turn === this.turn ? now.side : null)
    // words that jump about are hard to read, so it stays where it is as long as that's nearly as good
    const old = this.place, size = old && this.blocks[old.size]
    if (!fresh && old && size && Math.abs(old.x1 - old.x0 - size.w) < 1) {
      const more = beside(size), all = { ...old, x0: old.x0 - more, x1: old.x1 + more, y1: old.y0 + size.h + hangs }, p = price(all, on)
      if (!p.hit && p.cost < best.cost + 45 && all.x0 >= EDGE && all.x1 <= innerWidth - EDGE && all.y1 <= innerHeight - EDGE) best = { ...all, free: true, bend: p.bend, lean: p.lean, cost: p.cost }
    }
    const more = beside(this.blocks[best.size]!); this.place = { ...best, x0: best.x0 + more, x1: best.x1 - more }; this.from = { x: mouth.x, y: mouth.y }; this.looked = this.bad = 0
  }

  /** Is this other words, or a place so far from there that it has to be hung up anew? */
  elsewhere(s: Sheet): boolean {
    const p = this.place!, { w, h } = this.blocks[p.size]!, to = this.goal(s), m = this.at()
    if (s.turn !== this.turn || Math.abs(w - s.block.w) > 1 || Math.abs(h - s.block.h) > 1 || sideOf(p, this.from, this.em) !== s.side || Math.hypot(to.x - s.x, to.y - s.y) > this.em * 9) return true
    // whoever talks has walked round to another side of it
    const past = s.side === 'down' ? s.y + h - m.y : s.side === 'up' ? m.y - s.y : s.side === 'left' ? m.x - s.x : s.x + w - m.x
    if (past < -this.em * 0.2 || this.calm > 0) return false
    this.calm = 0.5; this.again(s); return sideOf(this.place!, this.from, this.em) !== s.side
  }
  /** Where it wants to lie now: its place, moved along with whoever talks, but never out of the picture. */
  private goal(s: Sheet): Spot {
    const p = this.place!, { w, h } = s.block; if (!this.o.along) return { x: p.x0, y: p.y0 }
    return { x: Math.max(EDGE, Math.min(innerWidth - EDGE - w, p.x0 + s.mx - this.from.x)), y: Math.max(EDGE, Math.min(innerHeight - EDGE - h, p.y0 + s.my - this.from.y)) }
  }
  /** In the street everything moves past. Whoever has gone too far for a short tongue isn't heard any more, because nobody follows one across half the picture. */
  lost(s: Sheet): boolean { return !!this.o.along && farFrom({ x0: s.x, y0: s.y, x1: s.x + s.block.w, y1: s.y + s.block.h }, s.at(), this.em) > REACH * 1.3 }
  /** seconds until it looks for a place near enough again */
  private later = 0
  open(dt: number): Sheet | null {
    if ((this.later -= dt) > 0) return null
    this.find(this.place === null || !this.blocks.length); const at = this.at()
    if (this.o.along && farFrom(this.place!, at, this.em) > REACH) { this.later = 0.2; this.place = null; return null }
    const p = this.place!, block = this.blocks[p.size]!, side = sideOf(p, this.from, this.em), s = this.p.style
    this.p.classList.toggle('printed', !!this.o.rows); if (this.o.rows) this.write(); else this.p.replaceChildren(words(this.text)); s.fontSize = `${this.em}px`; s.lineHeight = String(LINE); s.width = `${block.wide}px`; s.left = `${block.left}px`; s.top = `${block.top}px`
    this.el.style.width = `${block.w}px`; this.el.style.height = `${block.h}px`; this.el.hidden = false; layer!.classList.toggle('plain', !press.paper)
    press.paper?.cut(block.w, block.h, side, seedOf(this.text)); speech.say(this.voice, this.o.rows ? (this.text.split('\n')[this.lines - 1] ?? '') : this.text, (at.x / innerWidth) * 2 - 1); this.o.begins?.()
    return { by: this, turn: this.turn, at: this.at, along: !!this.o.along, block, side, x: p.x0, y: p.y0, vx: 0, vy: 0, mx: at.x, my: at.y, bend: p.bend, lean: p.lean, t: 0, shut: false }
  }

  draw(s: Sheet, dt: number): void {
    const m = s.at(), em = this.em, { block: { w, h }, side } = s
    // what a program prints is written down while it's said, letter by letter
    if (this.o.rows && s.t > 0.55 && s.turn === this.turn) { const full = this.text.split('\n')[this.lines - 1]?.length ?? 0; if (this.ink < full) { this.ink = Math.min(full, this.ink + dt * 75); this.write() } }
    // it goes along with whoever talks, also while it rolls up, but it doesn't nod with their head
    if (s.along) { const dx = m.x - s.mx, dy = m.y - s.my, far = Math.hypot(dx, dy), k = far > em * 0.7 ? 1 - (em * 0.7) / far : 0; s.mx += dx * k; s.my += dy * k; s.x += dx * k; s.y += dy * k }
    if (this.up && !s.shut) {
      // it glides to its new place like something light on a string: fast at first, and it doesn't swing past
      const to = this.goal(s), W = 13; s.vx += (W * W * (to.x - s.x) - 2 * W * s.vx) * dt; s.vy += (W * W * (to.y - s.y) - 2 * W * s.vy) * dt; s.x += s.vx * dt; s.y += s.vy * dt
      s.x = inside(s.x, innerWidth - w); s.y = inside(s.y, innerHeight - h) // whoever talks may leave the picture, their words stay in it
      const soft = Math.min(1, dt * 8); s.bend += (this.place!.bend - s.bend) * soft; s.lean += (this.place!.lean - s.lean) * soft
      this.calm -= dt; this.looked += dt; if (this.looked > (this.stuck ? 1 : LOOKS)) this.look(s, m)
    }
    const x = Math.abs(s.vx) < 3 ? Math.round(s.x) : s.x, y = Math.abs(s.vy) < 3 ? Math.round(s.y) : s.y, t = tongue({ x0: x, y0: y, x1: x + w, y1: y + h }, m, em, side, s.bend, s.lean)
    const ease = (q: number, n: number): number => 1 - (1 - Math.max(0, Math.min(1, q))) ** n, grow = ease(s.t / 0.42, 2.6), open = ease((s.t - 0.3) / 0.7, 2)
    press.paper?.lay({ x, y, t, grow, open, foot: em * 0.6, behind: this.o.behind?.() ?? null })
    // the letters are written on it: they grow with it, and where it's still rolled up there are none
    const L = side === 'up' || side === 'down' ? h : w, cut = `${Math.min(L, (1 - open) * L + 9 * Math.min(1, (1 - open) * 12)).toFixed(1)}px`, st = this.el.style
    st.transform = `translate(${(t.tip.x + (x - t.tip.x) * grow).toFixed(2)}px, ${(t.tip.y + (y - t.tip.y) * grow).toFixed(2)}px) scale(${grow.toFixed(4)})`
    st.clipPath = open >= 1 ? 'none' : side === 'down' ? `inset(${cut} 0 0 0)` : side === 'up' ? `inset(0 0 ${cut} 0)` : side === 'left' ? `inset(0 ${cut} 0 0)` : `inset(0 0 0 ${cut})`
    this.lies = { x0: x, y0: y, x1: x + w, y1: y + h, tip: t.tip, tongue: t, open: s.t >= 1 }
    if (this.slip) {
      // it hangs beside the tongue when that comes out below, and else in the middle
      const { el } = this.slip, wide = el.offsetWidth, at = side !== 'down' || wide > w - em * 1.2 ? x + (w - wide) / 2 : t.root.x > x + w / 2 ? x + em * 0.6 : x + w - wide - em * 0.6
      const to = { x: at - this.slip.x, y: y + h - em * 0.3 - this.slip.y }, { moves } = this.slip
      if (!moves) { this.slip.at = to; el.style.opacity = open.toFixed(3) }
      // while the old paper rolls up it hangs still, and while the new one rolls out it slides under it
      else if (s.turn === this.turn && !s.shut) { const q = s.t * s.t * (3 - 2 * s.t); this.slip.at = { x: moves.x + (to.x - moves.x) * q, y: moves.y + (to.y - moves.y) * q } }
      el.style.left = `${this.slip.at.x.toFixed(1)}px`; el.style.top = `${this.slip.at.y.toFixed(1)}px`
    }
  }
  /** Does it still lie well? Something may have come under it, or the mouth has gone away. Whatever only swings by doesn't count. */
  private look(s: Sheet, m: Mouth): void {
    this.looked = 0; const { w, h } = s.block, far = !this.o.along && Math.hypot(m.x - this.from.x, m.y - this.from.y) > this.em * 3.5
    const air = this.em * 0.35, on = this.o.clear?.().keep.some(r => r.x0 < s.x + w - air && r.x1 > s.x + air && r.y0 < s.y + h - air && r.y1 > s.y + air) ?? false // (it lay free, so a hair's breadth more or less while the picture glides is no reason to move)
    this.bad = on ? this.bad + 1 : 0
    if (far || this.bad > 2 || (on && this.stuck)) { this.again(s); this.stuck = !this.place!.free }
  }
  /** there was no place where it covers nothing, so it only looks for one every second */
  private stuck = false
  /** seconds until it may be hung on the other side of whoever walks round it again */
  private calm = 0
  /** where the paper lies in this picture and where its tip is, for whoever checks that */
  lies: (Rect & { tip: Spot; tongue: Tongue; open: boolean }) | null = null

  /** What it covers or is about to cover, or null when nobody talks. */
  get box(): Rect | null { const p = this.up ? this.place : null; return p && { x0: p.x0, y0: p.y0, x1: p.x1, y1: p.y1 } }
}

/** Somewhere on the screen, with a little air to its edges. */
const inside = (at: number, most: number): number => Math.max(8, Math.min(most - 8, at))

/** How long a line needs to be read by someone who reads slowly. */
export const readingTime = (text: string): number => 900 + text.split(/\s+/).length * 330
