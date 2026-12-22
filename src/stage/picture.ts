/**
 * The picture over the street: what a program works on, hung up on a cloth, so
 * that a tree is a tree and a map is a map. views.ts says which thing stands
 * where. This file hangs the cloth and moves the things.
 *
 * Nothing in it moves by itself. A line of the player's program changes a value,
 * every thing has a new place to be, and a spring pulls it there, a little too
 * far and back, like anything that hangs. What is tied to it follows. Light runs
 * along a road at one speed, so a long road takes longer.
 */
import type { Picture as Def } from '../content/town'
import type { Val } from '../engine/types'
import { INK, text } from './lantern'
import type { Frame, Moment } from './script'
import { board } from './shown'
import { takenBy, viewOf, wild, type Call, type Line, type Pt, type Seen, type Thing, type View } from './views'

const NS = 'http://www.w3.org/2000/svg'
/** how hard things are pulled to their place, and how soon the swinging dies: once over and back in 0.4 s */
const PULL = 230
const BRAKE = 18.5
/** how far light runs in a second, in the picture's own dots */
const LIGHT = 330
const PAD = { x: 17, top: 31, low: 15 }
const f = (n: number): string => String(+n.toFixed(1))

interface Body {
  el: SVGGElement
  html: string
  x: number; y: number
  vx: number; vy: number
  to: Pt
  /** where this way began, to know how much of it is done */
  way: { from: Pt; hop: number }
  gone: boolean
  /** what it will look like once the light has got here */
  later?: { html: string; at: number }
}
interface Tie { el: SVGGElement; line: Line }
interface Spark { el: SVGGElement; a: string; b: string; t0: number; ms: number }

const same = (a: Pt, b: Pt): boolean => Math.abs(a.x - b.x) < 0.05 && Math.abs(a.y - b.y) < 0.05

export class Picture {
  readonly el = document.createElementNS(NS, 'svg')
  private all = document.createElementNS(NS, 'g')
  private cloth = document.createElementNS(NS, 'g')
  private ties = document.createElementNS(NS, 'g')
  private stand = document.createElementNS(NS, 'g')
  private def: Def | null = null
  private bodies = new Map<string, Body>()
  private lines = new Map<string, Tie>()
  private sparks: Spark[] = []
  private view: View | null = null
  private keep = new Map<string, unknown>()
  private rect = { x: 0, y: 0, w: 400, h: 240 }
  private size = { w: 0, h: 0 }
  private fit = { k: 1, x: 0, y: 0 }
  private moments: readonly Moment[] = []
  private i = -1
  /** what hangs there before anything runs, and the question that will be asked */
  private hung: ReadonlyMap<string, Val> = new Map()
  private asked: { fn: string; args: [string, Val][] } | null = null
  private dirty = false
  private raf = 0
  private last = 0
  /** no swinging: for people who asked for calm, and for pictures of the stage */
  still = false

  constructor(parent: HTMLElement) {
    this.el.setAttribute('class', 'picture')
    this.el.setAttribute('role', 'img')
    this.stand.setAttribute('class', 'stand')
    this.all.append(this.cloth, this.ties, this.stand)
    this.el.append(this.all)
    this.el.style.display = 'none'
    parent.append(this.el)
  }

  /** What to show from now on. null takes it down. */
  set(def: Def | null): void {
    if (def === this.def) return
    this.def = def
    this.wipe()
    this.moments = []
    this.i = -1
    this.hung = new Map()
    this.asked = null
    this.el.style.display = 'none'
  }
  get up(): boolean {
    return !!this.def && this.el.style.display !== 'none'
  }
  /** Where the cloth ends, on the screen. 0 when none hangs. */
  get bottom(): number {
    return this.up ? this.rect.y + (this.size.h + PAD.top + PAD.low) * this.fit.k + 8 : 0
  }
  /** Does this name hang here and not on the rope? A name for a part of the picture is a flag on that part. */
  takes(name: string, v?: Val): boolean {
    if (takenBy(this.def).includes(name) || (v?.id !== undefined && !!this.view?.parts?.has(v.id))) return true
    const { lists, places } = wild(this.def)
    if (!lists && !places) return false
    if (this.dirty) this.look()
    if (this.view?.cells[name]) return true
    // One that comes up for the first time. It isn't in the picture yet and will be in a moment.
    if (!v || this.hung.has(name)) return false
    const row = Object.values(this.view?.cells ?? {})[0]
    return (lists && (v.t === 'list' || v.t === 'set')) || (places && v.t === 'int' && this.places().includes(name) && Number(v.r) >= 0 && Number(v.r) <= (row?.length ?? -1))
  }
  /** the player's program, to know which names say where in a list */
  code: () => string = () => ''
  private places(): string[] {
    const code = this.code(), out: string[] = []
    for (const m of code.matchAll(/[\w\])]\[([^[\]\n]*)\]|\.(?:pop|insert)\(([^()\n]*)\)|\bfor\s+(\w+)\s*,[^\n]*\benumerate\(/g)) out.push(...((m[1] ?? m[2] ?? m[3])!.replace(/"[^"]*"|'[^']*'/g, '').match(/[A-Za-z_]\w*/g) ?? []))
    return [...new Set(out)]
  }
  /** `path([6, [3, [1…, 7)` on a board says less than `path(tree, 7)` when the tree hangs right beside it. */
  call(fn: string, args: readonly [string, Val][]): string | null {
    if (!this.def || !args.some(([n]) => this.takes(n))) return null
    return board(fn, args.filter(([n]) => n !== 'self'), n => this.takes(n))
  }

  private wipe(): void {
    cancelAnimationFrame(this.raf)
    this.raf = 0
    this.stand.replaceChildren()
    this.ties.replaceChildren()
    this.cloth.replaceChildren()
    this.bodies.clear()
    this.lines.clear()
    this.sparks = []
    this.keep.clear()
    this.view = null
    this.size = { w: 0, h: 0 }
  }

  place(r: { x0: number; y0: number; x1: number; y1: number }): void {
    this.rect = { x: r.x0, y: r.y0, w: r.x1 - r.x0, h: r.y1 - r.y0 }
    this.aim(true)
  }

  // ---- what there is to see ----

  /** A night's lanterns, before the program runs. */
  before(names: ReadonlyMap<string, Val>, asked: { fn: string; args: [string, Val][] } | null): void {
    if (!this.def) return
    this.hung = asked ? new Map([...names, ...asked.args]) : names
    this.asked = asked
    this.moments = []
    this.i = -1
    // Another night is another tree, it doesn't grow out of the last one.
    this.wipe()
    this.look()
  }
  /** On the way back every answer goes through every door. That is the part people miss, so it gets its time. */
  get waysBack(): boolean {
    const d = this.def
    return d?.as === 'calls' || d?.as === 'nest' || (d?.as === 'map' && !!d.way?.startsWith('calls '))
  }
  /** The run as it stands after moment `i`. Forwards, backwards, anywhere. `dial`: the same program with another number in it, so what is there moves to its new place. */
  at(moments: readonly Moment[], i: number, dial = false): void {
    if (!this.def) return
    if (moments !== this.moments && !dial) { this.keep.clear(); this.size = { w: 0, h: 0 } }
    if (dial) this.keep.set('dial', true)
    this.moments = moments
    this.i = i
    this.dirty = true
    this.wake()
  }

  private state(): Seen {
    const { moments, i, hung } = this
    const m = moments[i]
    const rooms: readonly Frame[] = m?.frames ?? [{ call: null, names: hung }]
    const inside = (names: ReadonlyMap<string, Val> | undefined, path: string): Val | undefined => {
      const [first, ...rest] = path.split('.')
      let v = names?.get(first!)
      for (const p of rest) v = v?.kv?.find(([k]) => k === p)?.[1]
      return v
    }
    const inRooms = (r: readonly Frame[], path: string): Val | undefined => {
      for (let k = r.length - 1; k >= 0; k--) { const v = inside(r[k]!.names, path); if (v) return v }
      return undefined
    }
    const get = (path: string): Val | undefined => {
      for (let k = i; k >= 0; k--) { const v = inRooms(moments[k]!.frames, path); if (v) return v }
      return inside(hung, path)
    }
    /** Is this one a part of that one? Then only that part is new. */
    const put = (all: Val, part: Val): Val | null => {
      if (part.id !== undefined && all.id === part.id) return part
      for (const [n, x] of all.xs?.entries() ?? []) { const y = put(x, part); if (y) return { ...all, xs: all.xs!.map((z, k) => (k === n ? y : z)) } }
      for (const [n, x] of all.kv?.entries() ?? []) { const y = put(x[1], part); if (y) return { ...all, kv: all.kv!.map((z, k) => (k === n ? [z[0], y] : z)) } }
      return null
    }
    const whole = (path: string): Val | undefined => {
      let all = inside(hung, path)
      let seen: Val | undefined
      for (let k = 0; k <= i; k++)
        for (const r of moments[k]!.frames) {
          const v = inside(r.names, path)
          if (!v || v === seen || v.t === 'none' || v.xs?.length === 0) continue
          seen = v
          // A branch of what we know is still the same tree. Anything else is a new one.
          all = (all && put(all, v)) ?? (all && r !== moments[k]!.frames.find(q => inside(q.names, path)) ? all : v)
        }
      return all
    }
    return { rooms, calls: this.calls(), get, now: path => inside(rooms[rooms.length - 1]!.names, path), whole, keep: this.keep, given: new Set(hung.keys()), places: wild(this.def).places ? this.places() : [] }
  }

  /** Every call of the run. The ones that come later have their place already, so nothing has to move over for them. */
  private calls(): Call[] {
    if (this.def?.as !== 'calls') return []
    if (this.i < 0) return this.asked ? [{ k: 0, up: -1, fn: this.asked.fn, args: this.asked.args, open: false, seen: true }] : []
    const out: Call[] = []
    const open: number[] = []
    this.moments.forEach((m, n) => {
      if (m.kind === 'call') {
        out.push({ k: out.length, up: open.at(-1) ?? -1, fn: m.fn!, args: m.args ?? [], open: n <= this.i, seen: n <= this.i })
        open.push(out.length - 1)
      } else if (m.kind === 'return') {
        const c = out[open.pop() ?? -1]
        if (c && n <= this.i) { c.open = false; c.value = m.value }
      }
    })
    return out
  }

  // ---- hanging it up ----

  private look(): void {
    this.dirty = false
    if (!this.def) return
    const v = viewOf(this.state(), this.def)
    this.view = v
    const none = !v.things.length
    this.el.style.display = none ? 'none' : ''
    if (none) return
    // Within one run the cloth only ever grows.
    const w = Math.max(this.size.w, v.w, 150), h = Math.max(this.size.h, v.h, 52)
    const first = !this.size.w
    if (w !== this.size.w || h !== this.size.h) { this.size = { w, h }; this.sew(v) }
    this.aim(first)
    const was = this.bodies.size > 0
    const now = performance.now()
    const live = new Set<string>()
    for (const t of v.things) {
      live.add(t.k)
      const b = this.bodies.get(t.k)
      if (b && !b.gone) this.move(b, t, now)
      else this.add(t, was)
    }
    for (const [k, b] of this.bodies) if (!live.has(k) && !b.gone) this.leave(k, b)
    // What is in front is drawn last.
    const order = [...v.things].sort((a, b) => (a.z ?? 0) - (b.z ?? 0))
    for (const t of order) this.stand.append(this.bodies.get(t.k)!.el)
    const tied = new Set(v.lines.map(l => l.k))
    for (const [k, l] of this.lines) if (!tied.has(k)) { l.el.remove(); this.lines.delete(k) }
    for (const line of v.lines) {
      const old = this.lines.get(line.k)
      if (old) { old.line = line; old.el.setAttribute('class', line.cls); continue }
      const el = document.createElementNS(NS, 'g')
      el.setAttribute('class', line.cls)
      el.append(document.createElementNS(NS, 'path'), document.createElementNS(NS, 'path'))
      this.ties.append(el)
      this.lines.set(line.k, { el, line })
    }
    if (this.still || !was) this.rest()
    this.draw(now)
  }

  private add(t: Thing, comes: boolean): void {
    const el = document.createElementNS(NS, 'g')
    el.innerHTML = `<g class="in">${t.html}</g>`
    const from = comes && t.from ? t.from : t
    const b: Body = { el, html: t.html, x: from.x, y: from.y, vx: 0, vy: 0, to: { x: t.x, y: t.y }, way: { from: { x: from.x, y: from.y }, hop: t.hop ?? 0 }, gone: false }
    this.bodies.get(t.k)?.el.remove()
    this.bodies.set(t.k, b)
    if (comes && !this.still) (el.firstElementChild as SVGGElement).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 130 })
  }
  private leave(k: string, b: Body): void {
    b.gone = true
    const out = (): void => { b.el.remove(); if (this.bodies.get(k) === b) this.bodies.delete(k) }
    if (this.still) out()
    else b.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160 }).finished.finally(out)
  }
  private move(b: Body, t: Thing, now: number): void {
    if (!same(b.to, t)) {
      b.way = { from: { x: b.x, y: b.y }, hop: t.hop && Math.hypot(t.x - b.x, t.y - b.y) > 14 ? t.hop : 0 }
      b.to = { x: t.x, y: t.y }
    }
    if (b.html === t.html) return
    b.html = t.html
    const from = t.by ? this.bodies.get(t.by) : undefined
    if (!from || this.still || b.later) { b.later = undefined; b.el.firstElementChild!.innerHTML = t.html; return }
    // The light sets out from over there and takes as long as the road is.
    const ms = (Math.hypot(b.to.x - from.to.x, b.to.y - from.to.y) / LIGHT) * 1000
    const el = document.createElementNS(NS, 'g')
    el.innerHTML = `<circle r="11" fill="#ffce52" opacity=".3"/><circle r="5.5" fill="#fff0c4" stroke="${INK}" stroke-width="1.6"/>`
    this.stand.append(el)
    this.sparks.push({ el, a: t.by!, b: t.k, t0: now, ms })
    b.later = { html: t.html, at: now + ms }
  }

  /** The cloth: a beam on two ropes, a blue sheet with a hem that nobody cut straight, and the names of what you see. */
  private sew(v: View): void {
    const w = this.size.w + PAD.x * 2, h = this.size.h + PAD.top + PAD.low
    const n = Math.max(4, Math.round(w / 38))
    let hem = ''
    for (let i = n; i >= 0; i--) hem += `L${f((w * i) / n)} ${f(h + Math.sin(i * 2.4 + w) * 2.6)}`
    const rope = (x: number): string => `<path d="M${f(x)} 5V-600" stroke="${INK}" stroke-width="6"/><path d="M${f(x)} 5V-600" stroke="#f6e7c6" stroke-width="2.4"/>`
    let x = 12
    let tags = ''
    for (const t of v.tags) {
      const tw = t.name.length * 12 * 0.6 + 14
      tags += `<g transform="translate(${f(x + tw / 2)} 18) rotate(-1.4)"><path d="M${f(-tw / 2 + 5)} -8V-14M${f(tw / 2 - 5)} -8V-14" stroke="${INK}" stroke-width="2.4"/><path d="M${f(-tw / 2 + 1)} -8.5h${f(tw - 2)}l1.4 8l-2.4 8.6h${f(-(tw - 5))}l-1.6 -8z" fill="${t.fill}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>${text(t.name, 0, 0, 12, '#1a0f30')}</g>`
      x += tw + 8
    }
    this.cloth.innerHTML = `${rope(w * 0.11)}${rope(w * 0.89)}<g transform="translate(0 0)"><path d="M3 4L-1 ${f(h * 0.5)}L2 ${f(h)}${hem.slice(hem.indexOf('L', 1))}L${f(w - 2)} 4z" transform="translate(4 6)" fill="${INK}" opacity=".45"/><path d="M3 4L-1 ${f(h * 0.5)}L2 ${f(h)}${[...hem.matchAll(/L[^L]+/g)].map(m => m[0]).reverse().join('')}L${f(w - 1)} ${f(h * 0.45)}L${f(w - 3)} 4z" fill="#1b1f58" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M9 ${f(h - 6)}H${f(w - 10)}" stroke="#3b3f86" stroke-width="1.6" stroke-dasharray="6 5"/><path d="M${f(w * 0.3)} 8L${f(w * 0.27)} ${f(h * 0.75)}M${f(w * 0.72)} 8L${f(w * 0.745)} ${f(h * 0.6)}" stroke="#14174a" stroke-width="3" opacity=".6"/></g><path d="M-9 -4.5H${f(w + 9)}v9.5H-9z" fill="#d98a4b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-6 -2.2H${f(w + 5)}" stroke="#f3b87a" stroke-width="1.8"/>${tags}`
  }

  /** As big as the place allows, never so big that letters look silly, in the middle, hung from the top. */
  private aim(now: boolean): void {
    if (!this.size.w) return
    const w = this.size.w + PAD.x * 2 + 18, h = this.size.h + PAD.top + PAD.low
    const k = Math.min(this.rect.w / w, this.rect.h / (h + 14), 1.75)
    const to = { k, x: this.rect.x + (this.rect.w - w * k) / 2 + 9 * k, y: this.rect.y + 10 * k }
    if (now || this.still) this.fit = to
    this.goal = to
  }
  private goal = { k: 1, x: 0, y: 0 }

  // ---- moving ----

  private wake(): void {
    if (this.raf) return
    this.last = performance.now()
    this.raf = requestAnimationFrame(t => this.tick(t))
  }
  private tick(t: number): void {
    this.raf = 0
    if (this.dirty) this.look()
    const dt = Math.min(0.04, Math.max(0.001, (t - this.last) / 1000))
    this.last = t
    let busy = this.sparks.length > 0
    const n = Math.ceil(dt / 0.008)
    for (const b of this.bodies.values()) {
      for (let i = 0; i < n; i++) {
        const h = dt / n
        b.vx += ((b.to.x - b.x) * PULL - b.vx * BRAKE) * h
        b.vy += ((b.to.y - b.y) * PULL - b.vy * BRAKE) * h
        b.x += b.vx * h
        b.y += b.vy * h
      }
      if (Math.abs(b.to.x - b.x) + Math.abs(b.to.y - b.y) > 0.15 || Math.abs(b.vx) + Math.abs(b.vy) > 2) busy = true
      else { b.x = b.to.x; b.y = b.to.y; b.vx = b.vy = 0; b.way.hop = 0 }
    }
    for (const k of ['k', 'x', 'y'] as const) {
      const d = this.goal[k] - this.fit[k]
      this.fit[k] += d * Math.min(1, dt * 11)
      if (Math.abs(d) > (k === 'k' ? 0.002 : 0.3)) busy = true
      else this.fit[k] = this.goal[k]
    }
    this.draw(t)
    if (busy || this.dirty) this.raf = requestAnimationFrame(x => this.tick(x))
  }
  /** Everything where it belongs, at once. */
  private rest(): void {
    for (const b of this.bodies.values()) { b.x = b.to.x; b.y = b.to.y; b.vx = b.vy = 0; b.way.hop = 0; if (b.later) { b.el.firstElementChild!.innerHTML = b.later.html; b.later = undefined } }
    for (const s of this.sparks) s.el.remove()
    this.sparks = []
    this.fit = { ...this.goal }
  }
  private draw(t: number): void {
    const { k, x, y } = this.fit
    this.all.setAttribute('transform', `translate(${f(x)} ${f(y)}) scale(${k.toFixed(4)})`)
    const off = `translate(${PAD.x} ${PAD.top})`
    this.ties.setAttribute('transform', off)
    this.stand.setAttribute('transform', off)
    for (const b of this.bodies.values()) {
      // Something carried goes up on its way and down again: 4p(1 - p), the path of anything thrown.
      const all = Math.hypot(b.to.x - b.way.from.x, b.to.y - b.way.from.y)
      const p = b.way.hop && all > 1 ? Math.max(0, Math.min(1, 1 - Math.hypot(b.to.x - b.x, b.to.y - b.y) / all)) : 1
      b.el.setAttribute('transform', `translate(${f(b.x)} ${f(b.y - b.way.hop * 4 * p * (1 - p))})`)
      if (b.later && t >= b.later.at) {
        b.el.firstElementChild!.innerHTML = b.later.html
        b.later = undefined
        if (!this.still) b.el.firstElementChild!.animate([{ filter: 'brightness(1.7)' }, { filter: 'none' }], { duration: 320 })
      }
    }
    const at = (key: string): Pt => this.bodies.get(key) ?? { x: 0, y: 0 }
    for (const l of this.lines.values()) {
      const d = l.line.d(at)
      for (const p of l.el.children) p.setAttribute('d', d)
    }
    this.sparks = this.sparks.filter(s => {
      const p = (t - s.t0) / s.ms
      if (p >= 1) return void s.el.remove(), false
      const a = at(s.a), b = at(s.b)
      s.el.setAttribute('transform', `translate(${f(a.x + (b.x - a.x) * p)} ${f(a.y + (b.y - a.y) * p)})`)
      return true
    })
  }

  // ---- for the flame, which reads things here like it reads lanterns ----

  /** Where a name, or one part of it, is on the screen. */
  spot(name: string, cell?: number): Pt | null {
    if (this.dirty) this.look()
    const at = this.view?.cells[name]
    if (!this.up || !at?.length) return null
    const p = at[cell ?? 0] ?? at[at.length - 1]!
    const mid = cell === undefined && at.length > 1 ? { x: at.reduce((n, q) => n + q.x, 0) / at.length, y: at.reduce((n, q) => n + q.y, 0) / at.length } : p
    const { k, x, y } = this.goal
    return { x: x + (mid.x + PAD.x) * k, y: y + (mid.y + PAD.top) * k }
  }
  touch(name: string, cell?: number): Pt | null {
    const p = this.spot(name, cell)
    if (!p || this.still || cell === undefined) return p
    const el = document.createElementNS(NS, 'circle')
    const { k, x, y } = this.goal
    el.setAttribute('cx', f((p.x - x) / k))
    el.setAttribute('cy', f((p.y - y) / k))
    el.setAttribute('fill', 'none')
    el.setAttribute('stroke', '#fff0c4')
    this.all.append(el)
    el.animate([{ r: '12px', opacity: 0.95, strokeWidth: '4px' }, { r: '26px', opacity: 0, strokeWidth: '1px' }], { duration: 420, easing: 'ease-out' }).finished.finally(() => el.remove())
    return p
  }
}
