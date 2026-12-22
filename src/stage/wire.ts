/**
 * The line the lanterns hang on. It is tied to the building and runs out over
 * the dark street. Names are tags: `=` finds or makes a lantern on the right,
 * then ties the name on the left to it, so two names given to one list are two
 * tags on one lantern, and they swing together.
 *
 * Going into a function hangs a new line in front of the old one with only its
 * own lanterns. Coming back takes it down.
 *
 * In the street the lanterns are real ones of paper and wood (world/values.ts).
 * Then this only writes on them, and `built` says what hangs where.
 */
import type { Val } from '../engine/types'
import { INK, lantern, toolName, type Drawn, type Part } from './lantern'
import type { Picture } from './picture'

/** A function hangs only under a name that somebody else gave it: `sieve`, when `coarse` was handed over. */
const shown = (v: Val, name = ''): boolean => v.t !== 'other' && (v.t !== 'fn' || toolName(v) !== name)
/** lists, dictionaries, sets and objects can carry two names; numbers and words are redrawn */
const shares = (v: Val): boolean => v.id !== undefined && (v.t === 'list' || v.t === 'dict' || v.t === 'set' || v.t === 'obj')
/** how many of the lines behind the front one can still be seen */
const BEHIND = 2
/** the smallest letters anybody has to read here, in CSS pixels */
const READ = 13

/** One thing on the line: the middle of its upper edge and how big its letters are, in CSS pixels, how wide it is and what it's made of, in tenths of that size. back: how many calls it hangs behind the front one */
export interface Hung { key: string; el: HTMLElement; x: number; y: number; em: number; w: number; back: number; parts: readonly Part[]; row?: readonly string[] }
/** Whoever builds the lanterns: told what hangs there every time that changes, and which one is being looked at. uses: are these words still on one of them? */
export interface Builder { show(list: Hung[]): void; touch(key: string): void; uses(words: Element): boolean }

interface Lamp {
  names: string[]
  v: Val
  given: boolean
  /** what it is, in a few words, on the same tag as its name */
  note?: string
  el: HTMLElement
  d: Drawn
}

interface Room {
  /** `fare(6, 3)`, or null for the main program */
  call: string | null
  el: HTMLElement
  lamps: Lamp[]
  /** where the first one begins, in CSS pixels: with no paper on this rope, beside it, and when they have its place too */
  left: [number?, number?, number?]
}

export interface HangOptions {
  given?: string | true
  quick?: boolean
  depth?: number
}

export class Wire {
  readonly el = document.createElement('div')
  private rope = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  private rooms: Room[] = []
  private board: HTMLElement | null = null
  private box = { w: 700, h: 200 }
  /** how much of the rope belongs to the paper, on the left, in CSS pixels. open: it's up, so its place may be taken by whatever doesn't fit beside it. taken: and it has been */
  private kept = 0; private open = true; private taken = false
  /** where the two chains of the sign come down behind the lanterns */
  private chains: readonly number[] = []
  /** how wide everything gets that will hang here on this floor, in sizes of a letter */
  private whole = 0
  /** size of a lantern, in CSS pixels */
  size = 20
  /** how big the small words on the tags are, in tenths of that: never so small that nobody can read them */
  private small = 9
  /** what the values of tonight are, by their names. They stay on the tags while the program runs */
  private notes = new Map<string, string>()
  still = false
  /** The values of the program itself always hang in the same place, whatever night it is: nothing moves to the side only because a word is shorter. */
  private left: [number?, number?, number?] = []
  private builder: Builder | null = null
  /** Words that have been replaced or that go up with their lantern. In the street a lantern turns round to show something new, and until then the old words are on its front. */
  private past = document.createElement('div')
  /** they hang in the street and aren't only drawn */
  get real(): boolean { return !!this.builder }
  /** From now on somebody builds the lanterns, or nobody does and they are drawn here. */
  set built(b: Builder | null) { this.builder = b; this.el.classList.toggle('built', !!b); this.layout(); this.tidy() }
  /** do the pieces of paper here move by themselves? */
  private get calm(): boolean { return this.still || !!this.builder }
  /** some names hang in a picture of their own instead */
  picture: Picture | null = null

  /** One more hangs here, so it may need more room. */
  onNew?: () => void

  constructor(parent: HTMLElement) {
    this.el.className = 'wires'
    this.rope.setAttribute('class', 'rope')
    this.rope.setAttribute('aria-hidden', 'true')
    this.past.className = 'wire'
    this.el.append(this.rope, this.past)
    parent.append(this.el)
    this.clear()
  }

  /** Where the line hangs, in pixels, how much of its left end is the paper's, whether that hangs there right now, where the chains are, and how wide everything gets that will hang here. */
  place(w: number, h: number, size: number, kept = 0, open = true, chains: readonly number[] = [], whole = 0): void {
    this.box = { w, h }
    this.size = size
    if (kept || !this.rooms.some(r => r.lamps.length)) this.kept = kept // (what hangs there stays there when the paper is gone for good)
    this.open = open; this.chains = chains; this.whole = whole; if (!open) this.taken = false
    this.layout()
  }

  /** new: other values hang there from now on, not the same ones once more */
  clear(anew = false): void {
    if (anew) this.notes.clear()
    this.taken = false
    this.board = null
    this.empty()
    this.enter(null)
  }
  /** Nothing hangs here any more. */
  private empty(): void {
    for (const r of this.rooms) this.takeDown(r)
    this.rooms = []
  }
  /** The words of the front rope stay with their lanterns until those are out of the picture. */
  private takeDown(r: Room): void {
    if (this.builder && !r.el.classList.contains('behind')) this.past.append(...r.el.children)
    r.el.remove()
  }
  /** Whatever isn't on a lantern any more goes. */
  tidy(): void { for (const e of [...this.past.children]) if (!this.builder?.uses(e)) e.remove() }

  private get room(): Room {
    return this.rooms[this.rooms.length - 1]!
  }

  /** Go into a function: a new rope in front, with what was asked on a board. */
  enter(call: string | null, quick = false): void {
    const el = document.createElement('div')
    el.className = 'wire'
    if (call) {
      const sign = document.createElement('div')
      sign.className = 'room'
      sign.textContent = call
      el.append(sign)
      if (!quick && !this.calm) el.animate([{ transform: 'translateY(-40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.2,1.3,.4,1)' })
    }
    this.el.append(el)
    this.rooms.push({ call, el, lamps: [], left: this.rooms.length ? [] : this.left })
    this.layout()
  }

  leave(): void {
    if (this.rooms.length < 2) return
    const r = this.rooms.pop()!
    if (this.calm) this.takeDown(r)
    else r.el.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-60px)' }], { duration: 170, easing: 'ease-in' }).finished.finally(() => r.el.remove())
    this.layout()
  }

  /** How far down the rope hangs at x. */
  private sag(x: number): number {
    const { w, h } = this.box
    const t = Math.min(1, Math.max(0, x / w))
    return h * 0.03 + Math.sin(Math.PI * Math.min(1, t * 1.02)) * h * 0.1
  }

  /** The first place, as near as it gets to the one we want, where no chain comes down right beside the edge of a lantern: it hangs behind one of them or in the gap between two. widths and gap: in CSS pixels, most: so far they can move to the right */
  private free(from: number, widths: readonly number[], gap: number, most: number, want: number): number {
    const touches = (x: number): number => { let n = 0; for (const w of widths) { for (const c of this.chains) for (const e of [x, x + w]) if (Math.abs(c - e) < 15) n++; x += w + gap } return n }
    let best = want, least = touches(from + want)
    for (let d = 3; least && d < 260; d += 3) for (const o of [want + d, want - d]) if (o >= 0 && o <= most) { const n = touches(from + o); if (n < least) { least = n; best = o } }
    return best
  }

  /** Everything has its place on the rope beside the paper's, whether that hangs there or not: nothing moves or gets smaller only because the paper goes up. Only what doesn't fit there takes the paper's place too, as long as it's free. */
  layout(): void {
    const { w, h } = this.box
    if (!w) return
    this.el.style.width = `${w}px`
    this.el.style.height = `${h}px`
    this.el.style.fontSize = `${this.size}px`
    this.rope.setAttribute('viewBox', `0 0 ${w} ${h}`)
    const line = (dy: number, sag: number): string => {
      let d = `M${-w * 0.06} ${dy - h * 0.02}`
      for (let i = 0; i <= 16; i++) d += `L${((w * 1.2 * i) / 16).toFixed(1)} ${(dy + this.sag((w * 1.2 * i) / 16) * sag).toFixed(1)}`
      return d
    }
    const front = this.rooms.length - 1, empty = !this.board && this.rooms.every(r => !r.call && !r.lamps.length)
    this.rope.innerHTML = empty ? '' : this.rooms
      .map((_, i) => ({ i, back: front - i }))
      .filter(r => r.back <= BEHIND)
      .map(r => {
        const d = line(-r.back * h * 0.16, 1 - r.back * 0.2)
        const dim = r.back ? 0.5 : 1
        return `<g opacity="${dim}"><path d="${d}" stroke="${INK}" stroke-width="7"/><path d="${d}" stroke="${r.back ? '#8f92d6' : '#f6e7c6'}" stroke-width="2.6"/></g>`
      })
      .join('')

    const hung: Hung[] = []
    this.rooms.forEach((room, i) => {
      const back = front - i, deep = Math.min(back, BEHIND + 1), k = 1 - 0.12 * Math.min(back, BEHIND)
      room.el.style.opacity = back > BEHIND ? '0' : back ? '.42' : '1'
      room.el.style.transform = back && !this.builder ? `translateY(${-h * 0.16 * deep}px) scale(${k})` : ''
      room.el.classList.toggle('behind', back > 0)
      const gap = 1.1, across = (): number => room.lamps.reduce((all, l) => all + l.d.w / 10, 0) + gap * Math.max(0, room.lamps.length - 1)
      // (the call the town asked for is on one board, also while the program works on it)
      const board = room.call ? room.el.querySelector<HTMLElement>('.room') : i || this.rooms.some(r => r.call === this.board?.textContent) ? null : this.board
      if (board) board.style.fontSize = ''
      if (!back && this.open && this.kept && (board?.offsetWidth ?? 0) + (board && room.lamps.length ? this.size * 1.4 : 0) + across() * this.size > w - this.kept) this.taken = true
      const start = this.taken ? 0 : this.kept
      if (board) {
        // A long question is written smaller, so that it always fits on the rope.
        const room = (w - start) * (i || !this.rooms[0]!.lamps.length ? 0.96 : 0.5)
        if (board.offsetWidth > room) board.style.fontSize = `${Math.max(0.55, room / board.offsetWidth)}em`
        board.style.left = `${start}px`
        const em = parseFloat(getComputedStyle(board).fontSize), wide = (board.offsetWidth / em) * 10, x = start + board.offsetWidth / 2, y = this.builder ? h * 0.2 : this.sag(x)
        board.style.top = `${y}px`
        if (this.builder && !back) hung.push({ key: `call ${board.textContent}`, el: board, x, y, em, w: wide, back, parts: [{ kind: 'cord', x: wide * 0.16, y: 0, w: 0, h: 10 }, { kind: 'cord', x: wide * 0.84, y: 0, w: 0, h: 10 }, { kind: 'board', x: 0, y: 10, w: wide, h: (board.offsetHeight / em) * 10 }] })
      }
      // The lanterns say it all when there is no room for the board that asks.
      const tight = !!board && !room.call && room.lamps.length > 0 && w - start - board.offsetWidth - this.size < across() * this.size * 0.86
      if (board && !room.call) board.style.visibility = tight ? 'hidden' : ''
      if (tight) hung.pop()
      const from = start + (board && !tight ? board.offsetWidth + this.size * 1.4 : 0), free = w - from
      // As big as asked for, unless the row or the tallest one would not fit. The small words on the tags stay big enough to read, whatever that does to the lanterns
      const fits = (): number => Math.min(this.size, free / Math.max(1, across()), (h * 0.86) / Math.max(1, ...room.lamps.map(l => l.d.h / 10)))
      let size = fits()
      if (!i && !back && room.lamps.some(l => l.note)) {
        const was = this.small, draw = (small: number): number => { this.small = small; for (const l of room.lamps) if (l.note) l.d = this.shape(l); return fits() }
        for (let small = 9; small <= 14; small++) { size = draw(small); if (size * small >= READ * 10) break }
        if (this.small !== was) for (const l of room.lamps) if (l.note) this.draw(l)
      }
      // What hangs there stays where it is as long as all of them fit: a list gets longer to the right, and a new one comes after it, always with the same gap. So the first one hangs where all of them together will hang over the middle of the sign
      const widths = room.lamps.map(l => (l.d.w / 10) * size), all = Math.max(board ? 0 : this.whole, across()) * size, wide = size * gap + Math.min(size * 0.9, Math.max(0, free - all) / Math.max(4, room.lamps.length)), most = Math.max(0, free - all - (wide - size * gap) * (room.lamps.length - 1))
      const which = this.taken ? 2 : +(start > 0), was = room.left[which], [a, b] = this.chains, want = board || a === undefined || b === undefined ? most * 0.1 : Math.min(most, Math.max(0, (a + b - all) / 2 - from))
      let x = from + (was === undefined ? this.free(from, widths, wide, most, want) : Math.min(most, Math.max(0, was - from)))
      if (room.lamps.length && !this.hushed) room.left[which] = x
      room.lamps.forEach((l, k) => {
        const lw = widths[k]!, mid = x + lw / 2
        l.el.style.fontSize = `${size}px`
        l.el.style.left = `${mid}px`
        l.el.style.top = `${this.sag(mid)}px`
        if (this.builder && !back) hung.push({ key: `${i} ${l.names[0]}`, el: l.el, x: mid, y: this.sag(mid), em: size, w: l.d.w, back, parts: l.d.parts ?? [], row: l.d.row })
        x += lw + wide
      })
    })
    if (!this.hushed && this.builder) { this.builder.show(hung); this.tidy() }
  }
  /** Many changes that are one: whoever builds the lanterns only hears of the last state, so nothing goes up and comes down again in between. */
  all(change: () => void): void {
    this.hushed++
    try { change() } finally { this.hushed--; this.layout() }
  }
  private hushed = 0

  private shape(l: Lamp): Drawn { return lantern(l.names, l.v, { given: l.given, note: l.note, small: this.small }) }
  private draw(l: Lamp): void {
    l.d = this.shape(l)
    const old = l.el.querySelector('.body')
    const body = document.createElement('div')
    body.className = 'body'
    body.innerHTML = l.d.svg
    // real lanterns turn round to show something new: it's written on the other side, and the old words go with the old one
    if (old && this.builder && old.textContent !== body.textContent) { const next = l.el.cloneNode(false) as HTMLElement; l.el.after(next); this.past.append(l.el); l.el = next }
    else old?.remove()
    l.el.prepend(body)
    l.el.dataset.names = l.names.join(' ')
  }

  /**
   * Tie a name to a value. A name that is already tied is untied first, and a
   * lantern nobody has a name for any more goes out.
   */
  hang(name: string, v: Val, o: HangOptions = {}): HTMLElement | null {
    if (!shown(v, name)) return null
    const room = this.rooms[Math.min(o.depth ?? this.rooms.length - 1, this.rooms.length - 1)] ?? this.room
    const quick = o.quick || this.still
    const mine = room.lamps.find(l => l.names.includes(name))
    if (this.picture?.takes(name, v)) {
      if (mine) { this.untie(room, mine, name, quick); this.layout() }
      return null
    }
    const twin = shares(v) ? room.lamps.find(l => shares(l.v) && l.v.id === v.id) : undefined

    if (mine && (mine === twin || (!twin && mine.names.length === 1))) {
      // Same lantern with something new inside.
      const changed = mine.v.r !== v.r
      mine.v = v
      this.draw(mine)
      if (changed && !this.builder) this.look(room, mine)
      if (changed && !quick && !this.calm) mine.el.querySelector('.lit')?.animate([{ filter: 'brightness(.35)', transform: 'translateY(3px) scale(.92)' }, { filter: 'brightness(1.5)', transform: 'translateY(-1px) scale(1.05)', offset: 0.55 }, { filter: 'none', transform: 'none' }], { duration: 300, easing: 'ease-out' })
      this.layout()
      return mine.el
    }
    if (mine) this.untie(room, mine, name, quick)
    if (twin) {
      twin.names.push(name)
      twin.v = v
      this.draw(twin)
      this.look(room, twin)
      if (!quick && !this.calm) twin.el.querySelector('.body')?.animate([{ transform: 'rotate(5deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'none' }], { duration: 520, easing: 'ease-out' })
      this.layout()
      return twin.el
    }

    const el = document.createElement('div')
    el.className = 'lantern'
    el.style.setProperty('--k', String((room.lamps.length * 7 + name.length * 3) % 11))
    const l: Lamp = { names: [name], v, given: !!o.given, el, d: lantern([name], v) }
    if (typeof o.given === 'string' && o.given) this.notes.set(name, o.given)
    if (o.given) l.note = this.notes.get(name)
    this.draw(l)
    room.el.append(el)
    room.lamps.push(l)
    this.onNew?.()
    this.layout()
    if (!quick && !this.calm) el.querySelector('.body')!.animate([{ transform: 'translateY(-46px) rotate(-9deg)', opacity: 0 }, { transform: 'translateY(4px) rotate(5deg)', opacity: 1, offset: 0.55 }, { transform: 'rotate(-2deg)', offset: 0.8 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' })
    return el
  }

  private look(room: Room, l: Lamp): void { this.builder?.touch(`${this.rooms.indexOf(room)} ${l.names[0]}`) }

  private untie(room: Room, l: Lamp, name: string, quick: boolean): void {
    l.names = l.names.filter(n => n !== name)
    if (l.names.length) {
      this.draw(l)
      return
    }
    room.lamps = room.lamps.filter(x => x !== l)
    if (this.builder) this.past.append(l.el)
    else if (quick || this.calm) l.el.remove()
    else l.el.animate([{ opacity: 1 }, { opacity: 0, transform: 'translate(-50%, 34px) rotate(8deg)', filter: 'brightness(.3)' }], { duration: 260, easing: 'ease-in' }).finished.finally(() => l.el.remove())
  }

  drop(name: string): void {
    const l = this.room.lamps.find(x => x.names.includes(name))
    if (!l) return
    this.untie(this.room, l, name, this.calm)
    this.layout()
  }

  private find(name: string): Lamp | undefined {
    // A function sees its own names, then the ones at the top of the program.
    return this.room.lamps.find(l => l.names.includes(name)) ?? this.rooms[0]?.lamps.find(l => l.names.includes(name))
  }

  has(name: string): boolean {
    return !!this.find(name) || !!this.picture?.takes(name)
  }

  /** The middle of a lantern, or of one thing in it, on the screen. */
  spot(name: string, cell?: number): { x: number; y: number } | null {
    if (this.picture?.takes(name)) return this.picture.spot(name, cell)
    const l = this.find(name)
    const r = l?.el.querySelector('svg')?.getBoundingClientRect()
    if (!l || !r || !r.width) return null
    const p = (cell === undefined ? undefined : l.d.cells[cell]) ?? l.d.at
    return { x: r.left + (p.x / l.d.w) * r.width, y: r.top + (p.y / l.d.h) * r.height }
  }

  /** Someone looks at it: it brightens for a moment. */
  touch(name: string, cell?: number): { x: number; y: number } | null {
    if (this.picture?.takes(name)) return this.picture.touch(name, cell)
    const l = this.find(name)
    if (!l) return null
    // Something from the main program, read inside a function: it shows itself for a moment.
    if (l.el.closest('.behind')) {
      l.el.classList.add('peek')
      setTimeout(() => l.el.classList.remove('peek'), 700)
    }
    this.look(this.room, l)
    if (!this.calm) l.el.querySelector('.body')!.animate([{ filter: 'brightness(1)', transform: 'none' }, { filter: 'brightness(1.28)', transform: 'scale(1.06)', offset: 0.3 }, { filter: 'brightness(1)', transform: 'none' }], { duration: 340 })
    return this.spot(name, cell)
  }

  /** What the town asks of the program: `fare(6, 3)`, on a board at the start of the main rope. */
  plate(text: string | null): void {
    if (this.board && this.builder) this.past.append(this.board)
    else this.board?.remove()
    this.board = null
    if (text) {
      this.board = document.createElement('div')
      this.board.className = 'room'
      this.board.textContent = text
      this.rooms[0]!.el.append(this.board)
    }
    this.layout()
  }

  /** Would these have room as well, beside what hangs there already and beside the order, without getting tiny? */
  takes(more: ReadonlyMap<string, Val>): boolean {
    const wide = [...this.room.lamps.map(l => l.d.w), ...[...more].filter(([n, v]) => shown(v, n) && !this.has(n)).map(([n, v]) => lantern([n], v).w)]
    return (this.box.w - this.kept) / (wide.reduce((a, b) => a + b, 0) / 10 + 1.1 * (wide.length - 1)) >= READ
  }

  /** Which name is under this point? */
  at(x: number, y: number): string | null {
    for (const l of this.room.lamps) {
      const r = l.el.querySelector('svg')!.getBoundingClientRect()
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return l.names[0]!
    }
    return null
  }

  get names(): string[] {
    return this.room.lamps.flatMap(l => l.names)
  }

  mark(name: string | null, cls = 'picked'): void {
    for (const r of this.rooms) for (const l of r.lamps) l.el.classList.toggle(cls, !!name && l.names.includes(name))
  }

  /** Show a whole state at once, for stepping backwards. */
  show(frames: readonly { call: string | null; names: ReadonlyMap<string, Val> }[], given: ReadonlySet<string> = new Set()): void { this.all(() => this.set(frames, given)) }
  private set(frames: readonly { call: string | null; names: ReadonlyMap<string, Val> }[], given: ReadonlySet<string>): void {
    const asked = this.board?.textContent ?? null
    this.board = null
    this.empty()
    for (const [i, f] of frames.entries()) {
      this.enter(f.call, true)
      for (const [n, v] of f.names) this.hang(n, v, { quick: true, depth: i, given: i === 0 && given.has(n) ? true : undefined })
    }
    if (!this.rooms.length) this.enter(null, true)
    this.plate(asked)
  }
}
