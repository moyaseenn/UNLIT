/**
 * The picture beside the sign: what a program works on, on a board of its own,
 * so that a tree is a tree and a map is a map. views.ts says which thing stands
 * where. This file moves them, and a `Show` builds them: in the street out of
 * wood, stone, rope and paper (world/shelf.ts), on the workshop page flat
 * (picture-flat.ts).
 *
 * Nothing in it moves by itself, and nothing is there from one moment to the
 * next. A line of the player's program changes a value, and then something is
 * done to a thing, one after the other: it's let down on a cord, lifted over
 * the others and set down, pushed along its shelf, turned round, or hauled up.
 * How long a hand takes for that, and why it starts and stops softly:
 * docs/research/real/pictures-of-data.md.
 */
import type { Picture as Def } from '../content/town'
import type { Val } from '../engine/types'
import type { Bit } from './bits'
import { built, painted } from './bits'
import { Flat } from './picture-flat'
import type { Frame, Moment } from './script'
import { board } from './shown'
import { takenBy, viewOf, wild, type Call, type Line, type Pt, type Seen, type Thing, type View } from './views'

/** Milliseconds, at the pace of a hand that isn't in a hurry. */
const LIFT = 170, SET = 190, COMES = 430, GOES = 330, TURN = 280, OUT = 400, WIPE = 300
/** how long it takes to carry or push something this far, in dots */
const travel = (far: number): number => 230 + 22 * Math.sqrt(Math.max(0, far))
/** how far light runs in a second, in dots */
const LIGHT = 330
/** how long everything that moves in one run may take together: a sort with thirty swaps isn't watched for a minute */
const LONG = 12000
/** the size of the board on the page: its frame, the room inside it, and the row its names hang in */
const RIM = 13, PAD = 9, NAMES = 27
/** how far in front of the others something is while it's carried, in dots */
const FRONT = 24, LANE = 15, BEHIND = -13

export interface Pose {
  x: number; y: number
  /** dots in front of where everything hangs */
  z: number
  /** degrees it's turned round itself, and how far it swings, in radians */
  turn: number; lean: number
  /** how far the cord has come down to it: 0 it's gone, 1 it holds it */
  cord: number
}
/** Whoever builds the picture. Things and lines are measured in the picture's own dots. */
export interface Show {
  /** The board hangs here on the page, with these names on it. null: it's hauled up. */
  board(at: { x0: number; y0: number; x1: number; y1: number } | null, tags: View['tags']): void
  /** Where the picture's corner is on the page, and how big one of its dots is. */
  aim(k: number, x: number, y: number): void
  /** What this thing is made of from now on, or null: take it away. */
  thing(k: string, bits: readonly Bit[] | null): void
  pose(k: string, p: Pose): void
  line(k: string, is: Line['is'], runs: Pt[][] | null): void
  spark(k: string, at: Pt | null): void
  /** Somebody looks at this spot. */
  look(at: Pt): void
}

type P3 = [x: number, y: number, z: number]
/** One way somewhere: when it's lifted, carried and set down, in ms after it began. */
interface Trip { /** it comes out from behind something, or goes back there: it's only in front once it's past its edge */ hides?: 'first' | 'last'; t0: number; from: P3; to: P3; hop: number; lane: number; rise: [number, number]; over: [number, number]; fall: [number, number]; cord: boolean; gone?: boolean }
interface Body extends Pose { t: Thing; made: string; swing: number; vx: number; trip: Trip | null; /** what it will be made of, and when: `turns` shows its back first */ next: { bits: Bit[]; made: string; t0: number; turns: boolean } | null; gone: boolean }
interface Spark { a: string; b: string; t0: number; ms: number }

/** A hand's way from rest to rest, with the least jerk (Flash and Hogan 1985): 0 to 1. */
const hand = (t: number): number => { const u = Math.max(0, Math.min(1, t)); return u * u * u * (10 - 15 * u + 6 * u * u) }
const part = (t: number, [a, b]: [number, number]): number => hand((t - a) / Math.max(1, b - a))
const paint = (bits: readonly Bit[]): string => JSON.stringify(bits.map(({ glow: _g, here: _h, dim: _d, ...b }) => b))
const wiped = (bits: readonly Bit[]): Bit[] => bits.map(b => ({ ...b, off: true }))

export class Picture {
  private show: Show
  private flat: Flat
  private def: Def | null = null
  private bodies = new Map<string, Body>()
  private lines = new Map<string, Line>()
  private sparks = new Map<string, Spark>()
  private view: View | null = null
  private keep = new Map<string, unknown>()
  private rect = { x: 0, y: 0, w: 400, h: 240 }
  /** how much room this step has needed so far. It only grows, so the board hardly ever has to be another one */
  private size = { w: 0, h: 0 }
  private fit = { k: 1, x: 0, y: 0 }
  private goal = { k: 1, x: 0, y: 0 }
  private frame: { x0: number; y0: number; x1: number; y1: number } | null = null
  private moments: readonly Moment[] = []
  private i = -1
  /** what hangs there before anything runs, and the question that will be asked */
  private hung: ReadonlyMap<string, Val> = new Map()
  private asked: { fn: string; args: [string, Val][] } | null = null
  private dirty = false
  /** how many ms one change may take in this run, and how many there have been */
  private pace = 1e9
  private changes = 0
  /**
   * The first and the last moment of this run in which something hangs here. The board comes one moment before that with its empty shelves, and then
   * it stays, even when nothing stands on it for a while.
   */
  private early = 0
  private later = -1
  private empty: View | null = null
  /** the first moment in which somebody has called the player's function: before that its lanterns only wait */
  private called = 0
  /** Nights that only flash by: they leave the picture as it is. */
  quiet = false
  /** words behind the board, as boxes on the page. It hides them as a whole or not at all, and never cuts one in two */
  words: () => { x0: number; y0: number; x1: number; y1: number }[] = () => []
  private raf = 0
  private last = 0
  private clock = 0
  /** no movement: for people who asked for calm, and for pictures of the stage */
  still = false
  /** how much faster everything goes, for somebody who is in a hurry */
  speed: () => number = () => 1

  constructor(parent: HTMLElement) { this.show = this.flat = new Flat(parent) }

  /** From now on it's built by this one, or flat on the page again. */
  on(show: Show | null): void {
    const to = show ?? this.flat; if (to === this.show) return
    this.show.board(null, []); for (const k of this.bodies.keys()) this.show.thing(k, null); for (const [k, l] of this.lines) this.show.line(k, l.is, null)
    this.show = to
    if (!this.view?.things.length) return
    to.board(this.frame, this.view.tags); to.aim(this.fit.k, this.fit.x, this.fit.y); for (const [k, b] of this.bodies) to.thing(k, b.t.bits); this.draw()
  }

  /** What to show from now on. null takes it down. */
  set(def: Def | null): void {
    if (def === this.def) return
    if (this.frame) this.show.board(null, []) // first it goes, with everything that hangs on it
    this.def = def; this.frame = null; this.wipe(); this.moments = []; this.i = -1; this.hung = new Map(); this.asked = null
  }
  get up(): boolean { return !!this.def && !!this.frame }
  /** Will there be a picture here, even if nothing hangs yet? And who builds it. */
  get has(): boolean { return !!this.def }
  get by(): Show { return this.show }
  /** Where the board ends, on the screen. 0 when none hangs. */
  get bottom(): number { return this.up ? this.frame!.y1 + 6 : 0 }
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
    cancelAnimationFrame(this.raf); this.raf = 0
    for (const k of this.bodies.keys()) this.show.thing(k, null)
    for (const [k, l] of this.lines) this.show.line(k, l.is, null)
    for (const k of this.sparks.keys()) this.show.spark(k, null)
    this.bodies.clear(); this.lines.clear(); this.sparks.clear(); this.keep.clear(); this.view = null; this.size = { w: 0, h: 0 }; this.changes = 0
  }

  place(r: { x0: number; y0: number; x1: number; y1: number }): void {
    const to = { x: r.x0, y: r.y0, w: r.x1 - r.x0, h: r.y1 - r.y0 }
    if (to.x === this.rect.x && to.y === this.rect.y && to.w === this.rect.w && to.h === this.rect.h) return
    this.rect = to; if (this.view) { this.aim(true); this.draw() }
  }

  // ---- what there is to see ----

  /** A night's lanterns, before the program runs. */
  before(names: ReadonlyMap<string, Val>, asked: { fn: string; args: [string, Val][] } | null): void {
    if (!this.def || this.quiet) return
    this.hung = asked ? new Map([...names, ...asked.args]) : names
    this.asked = asked; this.moments = []; this.i = this.later = -1; this.called = this.changes = 0; this.empty = null
    this.fresh(); this.pace = 1e9; this.look()
  }
  /** Another run or another night. Whatever is the same thing there stays, only what was known about its order is forgotten. */
  private fresh(): void { for (const k of [...this.keep.keys()]) if (!k.startsWith('ids ') && k !== 'count') this.keep.delete(k) }
  /** On the way back every answer goes through every door. That is the part people miss, so it gets its time. */
  get waysBack(): boolean {
    const d = this.def
    return d?.as === 'calls' || d?.as === 'nest' || (d?.as === 'map' && !!d.way?.startsWith('calls '))
  }
  /**
   * The run as it stands after moment `i`. Forwards, backwards, anywhere. `dial`: the same program with another number in it, so what is there moves
   * to its new place. Whoever plays the run waits for that with `settled`.
   */
  at(moments: readonly Moment[], i: number, dial = false): void {
    if (!this.def) return
    if (moments !== this.moments && !dial) { this.fresh(); this.changes = 0; this.moments = moments; const n = this.asked ? moments.findIndex(m => m.kind === 'call') : 0; this.called = n < 0 ? 1e9 : n; this.measure() }
    if (dial) this.keep.set('dial', true)
    this.moments = moments; this.i = i
    this.look()
  }
  /** When everything stands where it belongs. Somebody who's in a hurry doesn't wait for it, and nothing in a picture can hold up a program for good: where nothing moves nobody waits, and six seconds are the most. */
  settled(): Promise<void> {
    const from = performance.now()
    return new Promise(done => {
      const look = (): void => { if (this.still || this.speed() > 8 || !this.def || !this.raf || performance.now() - from > 6000 || (this.clock > this.down && !this.sparks.size && ![...this.bodies.values()].some(b => b.trip || b.next))) done(); else requestAnimationFrame(look) }
      look()
    })
  }
  /** Go through the whole run once, to know how much room it needs and how often something moves: then the board is big enough from the start, and a long run keeps a quick pace. */
  private measure(): void {
    const { moments, i, keep } = this; if (!this.def) return
    this.keep = new Map(keep)
    this.later = -1; this.early = 1e9; this.empty = null; const n = moments.length, step = Math.max(1, Math.ceil(n / 160)); let was = '', moves = 0
    const one = (k: number): void => { this.i = k; const v = viewOf(this.state(), this.def!), now = v.things.map(t => `${t.k} ${Math.round(t.x)} ${Math.round(t.y)}`).join(); this.room(v); if (now !== was) moves++; was = now; if (now) { this.later = k; if (!this.empty) { this.early = k - step; this.empty = { ...v, things: v.things.filter(t => t.fix), lines: [], cells: {} } } } }
    for (let k = 0; k < n; k += step) one(k)
    if (n) one(n - 1)
    this.pace = moves ? LONG / (moves * step) : 1e9; this.keep = keep; this.i = i
  }
  private room(v: View): void { if (v.things.length) this.size = { w: Math.max(this.size.w, v.w, 150), h: Math.max(this.size.h, v.h, 52) } }

  private state(): Seen {
    const { moments, i, hung } = this
    const m = moments[i]
    const rooms: readonly Frame[] = !m ? [{ call: null, names: hung }] : i < this.called ? [{ call: null, names: new Map([...m.frames.flatMap(f => [...f.names]), ...hung]) }] : m.frames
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
        out.push({ k: out.length, up: open.at(-1) ?? -1, fn: m.fn!, args: m.args ?? [], open: n <= this.i, seen: n <= this.i || !out.length }) // the first house stands there before anybody asks
        open.push(out.length - 1)
      } else if (m.kind === 'return') {
        const c = out[open.pop() ?? -1]
        if (c && n <= this.i) { c.open = false; c.value = m.value }
      }
    })
    return out
  }

  // ---- what has to be done, and in which order ----

  /** Look at the program again, and do what's needed. */
  private look(): void {
    this.dirty = false
    if (!this.def) return
    let v = viewOf(this.state(), this.def); const had = !!this.frame
    if (!v.things.length && this.empty && this.i >= Math.max(0, this.early) && this.i < this.later) v = this.empty
    this.view = v
    if (!v.things.length && v !== this.empty) { if (had) { this.frame = null; this.show.board(null, []) } for (const [k, b] of this.bodies) this.drop(k, b); return }
    this.room(v); this.aim(!had)
    const live = new Set(v.things.map(t => t.k)), gone: Body[] = [], came: Body[] = [], moved: Body[] = []
    for (const [k, b] of this.bodies) if (!live.has(k) && !b.gone) gone.push(b)
    for (const t of v.things) {
      const b = this.bodies.get(t.k)
      if (b && !b.gone) { if (Math.abs(b.t.x - t.x) + Math.abs(b.t.y - t.y) + Math.abs((b.t.z ?? 0) - (t.z ?? 0)) > 0.05) moved.push(b); this.looks(b, t); b.t = t; continue }
      if (b) this.drop(t.k, b)
      const n: Body = { t, made: paint(t.bits), x: t.x, y: t.y, z: t.z ?? 0, turn: 0, lean: 0, cord: 0, swing: 0, vx: 0, trip: null, next: null, gone: false }
      this.bodies.set(t.k, n); this.show.thing(t.k, t.bits); came.push(n)
    }
    this.tie(v)
    if (!had) this.down = this.clock + 700
    // the first time everything is already there when the board comes down
    if (this.still || !had) { for (const b of gone) this.drop(b.t.k, b); this.rest() } else this.script(gone, moved, came)
    this.draw(); this.wake()
  }

  private tie(v: View): void {
    const now = new Set(v.lines.map(l => l.k))
    for (const [k, l] of this.lines) if (!now.has(k)) { this.show.line(k, l.is, null); this.lines.delete(k) }
    for (const l of v.lines) this.lines.set(l.k, l)
  }
  /** It's made of something else now. Another light is only another light, for other writing it turns round once, and behind its back the letters change. */
  private looks(b: Body, t: Thing): void {
    const now = b.next?.bits ?? b.t.bits; if (JSON.stringify(now) === JSON.stringify(t.bits)) return
    if (painted(t.bits) && !this.still) { this.show.thing(b.t.k, wiped(b.t.bits)); b.next = { bits: t.bits, made: paint(t.bits), t0: this.clock + WIPE, turns: false }; return }
    if (built(t.bits)) { this.wear(b, t.bits, paint(t.bits)); return }
    const made = paint(t.bits), turns = made !== (b.next?.made ?? b.made), by = t.by ? this.bodies.get(t.by) : undefined
    if (this.still) { this.wear(b, t.bits, made); return }
    let t0 = this.clock
    if (by && !turns) { // the light sets out from over there and takes as long as the road is
      const ms = (Math.hypot(t.x - by.t.x, t.y - by.t.y) / LIGHT) * 1000; this.sparks.set(`${t.by} ${t.k}`, { a: t.by!, b: t.k, t0, ms }); t0 += ms
    }
    b.next = { bits: t.bits, made, t0, turns }
  }
  private wear(b: Body, bits: Bit[], made: string): void { b.made = made; b.next = null; this.show.thing(b.t.k, bits) }

  /** Who does what when. First what goes, then what changes its place, then what comes. */
  private script(gone: Body[], moved: Body[], came: Body[]): void {
    if (!gone.length && !moved.length && !came.length) return
    const now = this.clock, up = (this.show === this.flat ? -60 : -(this.fit.y + 60) / this.fit.k) - 30
    const trip = (b: Body, t: number, over: number, o: Partial<Trip> = {}): Trip => ({ t0: now, from: [b.x, b.y, b.z], to: [b.t.x, b.t.y, b.t.z ?? 0], hop: 0, lane: 0, rise: [t, t], over: [t, t + over], fall: [t + over, t + over], cord: false, ...o })
    let t = 0, end = 0
    for (const b of gone.filter(b => painted(b.t.bits))) { b.gone = true; this.show.thing(b.t.k, wiped(b.t.bits)); b.trip = { ...trip(b, 0, WIPE), to: [b.x, b.y, b.z], gone: true } }
    gone = gone.filter(b => !b.gone); came = came.filter(b => !painted(b.t.bits)) // what is only paint is there where it belongs, and gets its light slowly
    gone.forEach((b, i) => {
      b.gone = true; const at = Math.min(i * 45, 180), flag = /^(flag|mark|here|says|top|v\d|at \d)/.test(b.t.k) && b.t.comes === 'behind' && b.t.from
      b.trip = flag ? { ...trip(b, at, GOES * 0.8), to: [flag.x, flag.y, BEHIND], hides: 'last', gone: true } : { ...trip(b, at, GOES), to: [b.x, up, FRONT + 8], cord: true, gone: true }
      end = Math.max(end, at + GOES)
    })
    if (gone.length) t = end * 0.6
    // On one shelf most of them are pushed along together. Whoever goes the other way, or over somebody's head, is lifted.
    const shelves = new Map<string, Body[]>(), free: Body[] = []
    for (const b of moved) { const k = b.t.on; if (k && b.t.hop) shelves.set(k, [...(shelves.get(k) ?? []), b]); else free.push(b) }
    for (const b of free) { const far = Math.hypot(b.t.x - b.x, b.t.y - b.y); b.trip = trip(b, t, travel(far)); end = Math.max(end, t + travel(far)) }
    for (const [k, all] of shelves) {
      const stays = [...this.bodies.values()].filter(b => b.t.on === k && !b.gone && !moved.includes(b) && !came.includes(b))
      const right = all.filter(b => b.t.x > b.x), left = all.filter(b => b.t.x <= b.x)
      /** does it have to go over somebody who stays? */
      const over = (b: Body): boolean => Math.abs(b.t.y - b.y) > 2 || stays.some(s => (s.t.x - b.x) * (s.t.x - b.t.x) < 0 && Math.abs(s.t.y - b.y) < 2)
      const few = right.length < left.length ? right : left
      const lifted = all.filter(b => few.includes(b) && few.length < all.length || over(b)), pushed = all.filter(b => !lifted.includes(b))
      const start = t, first = lifted.length ? start + LIFT * 0.75 : start
      let slid = first
      for (const b of pushed) { const ms = travel(Math.abs(b.t.x - b.x)); b.trip = trip(b, first, ms); slid = Math.max(slid, first + ms) }
      lifted.forEach((b, i) => {
        const at = start + i * (LIFT + 60), ms = travel(Math.hypot(b.t.x - b.x, b.t.y - b.y)), o: [number, number] = [at + LIFT * 0.6, at + LIFT * 0.6 + ms]
        // it comes down when its place is free: the ones that are pushed are out of the way, and whoever stood there has been lifted
        const down = Math.max(o[1] - SET * 0.45, slid - SET * 0.35, lifted.length > 1 ? start + lifted.length * (LIFT + 60) - 40 : 0)
        b.trip = { ...trip(b, at, ms), hop: b.t.hop!, lane: FRONT + i * LANE, rise: [at, at + LIFT], over: o, fall: [down, down + SET], cord: true }
        slid = Math.max(slid, first); end = Math.max(end, down + SET)
      })
      end = Math.max(end, slid)
    }
    const n0 = Math.max(0, moved.length ? end - 70 : t), order = came.sort((a, b) => a.t.x - b.t.x)
    order.forEach((b, i) => {
      const at = n0 + Math.min(i * 55, 330), from = b.t.from
      if (from && b.t.comes === 'behind') { b.x = from.x; b.y = from.y; b.z = BEHIND; b.trip = trip(b, at, OUT, { hides: 'first' }); end = Math.max(end, at + OUT) }
      else if (from && b.t.comes === 'off') {
        b.x = from.x; b.y = from.y; b.z = 1.5; const ms = travel(Math.hypot(b.t.x - from.x, b.t.y - from.y)) + 60, o: [number, number] = [at + LIFT * 0.5, at + LIFT * 0.5 + ms]
        b.trip = { ...trip(b, at, ms), hop: 16, lane: FRONT, rise: [at, at + LIFT], over: o, fall: [o[1] - SET * 0.5, o[1] + SET * 0.5], cord: true }; end = Math.max(end, o[1] + SET * 0.5)
      } else { b.y = up; b.z = FRONT; b.cord = 1; b.trip = trip(b, at, COMES, { cord: true }); end = Math.max(end, at + COMES) }
    })
    // A hand gets quicker when it does the same thing again and again, and in a long run all of it goes faster, in the same order.
    this.changes++
    const k = Math.min(1, Math.max(0.42, 1.05 - this.changes * 0.045), Math.max(130, this.pace) / end)
    if (k < 1) for (const b of this.bodies.values()) if (b.trip?.t0 === now) for (const x of [b.trip.rise, b.trip.over, b.trip.fall]) { x[0] *= k; x[1] *= k }
  }
  private drop(k: string, b: Body): void { this.show.thing(k, null); if (this.bodies.get(k) === b) this.bodies.delete(k) }

  /** As big as the place allows, never so big that letters look silly. The board is as wide as the place and as high as what's on it. */
  private aim(now: boolean): void {
    if (!this.size.w || !this.view) return
    const r = this.rect, names = this.view.tags.length ? NAMES : PAD, wide = r.w - 2 * (RIM + PAD), high = r.h - 2 * RIM - names - PAD
    let k = Math.min(wide / this.size.w, high / this.size.h, 1.75), low = r.y + Math.min(r.h, Math.ceil((this.size.h * k + 2 * RIM + names + PAD) / 12) * 12)
    // Would its lower edge run through the name of the house? Then it ends under the name, or over it when there's no room for that.
    for (const q of this.words()) if (q.x1 > r.x && q.x0 < r.x + r.w && low > q.y0 - 7 && low < q.y1 + 9) low = q.y1 + 9 <= r.y + r.h * 1.12 ? q.y1 + 9 : Math.max(r.y + 110, q.y0 - 7)
    k = Math.min(k, (low - r.y - 2 * RIM - names - PAD) / this.size.h)
    const board = { x0: r.x, y0: r.y, x1: r.x + r.w, y1: low }
    this.goal = { k, x: r.x + (r.w - this.size.w * k) / 2, y: r.y + RIM + names + Math.max(0, board.y1 - r.y - 2 * RIM - names - PAD - this.size.h * k) / 2 }
    if (now || this.still) this.fit = { ...this.goal }
    if (JSON.stringify(board) !== JSON.stringify(this.frame) || JSON.stringify(this.view.tags) !== this.named) { this.frame = board; this.named = JSON.stringify(this.view.tags); this.show.board(board, this.view.tags) }
  }
  private named = ''
  /** when the board hangs still, once it has been let down */
  private down = 0

  // ---- moving ----

  private wake(): void { if (this.raf) return; this.last = performance.now(); this.raf = requestAnimationFrame(t => this.tick(t)) }
  private tick(t: number): void {
    this.raf = 0
    const dt = Math.min(0.05, Math.max(0.001, (t - this.last) / 1000)) * Math.min(6, this.speed()); this.last = t
    if (this.step(dt)) this.raf = requestAnimationFrame(x => this.tick(x))
  }
  /** Some time goes by. True while something still moves. */
  step(dt: number): boolean {
    this.clock += dt * 1000; let busy = this.sparks.size > 0 || this.clock <= this.down
    for (const [k, b] of this.bodies) {
      const p = b.trip, x0 = b.x
      if (p) {
        const s = this.clock - p.t0, up = part(s, p.rise) - part(s, p.fall), w = part(s, p.over)
        b.x = p.from[0] + (p.to[0] - p.from[0]) * w; b.y = p.from[1] + (p.to[1] - p.from[1]) * w - p.hop * up; b.z = p.from[2] + (p.to[2] - p.from[2]) * (p.hides ? hand(p.hides === 'first' ? w * 3 - 2 : w * 3) : w) + p.lane * up
        // somebody else's hand is quick at the end: when it goes for good it gets faster and faster
        if (p.gone && p.cord) { const u = Math.max(0, Math.min(1, (s - p.over[0]) / Math.max(1, p.over[1] - p.over[0]))); b.y = p.from[1] + (p.to[1] - p.from[1]) * u * u; b.z = p.from[2] + (p.to[2] - p.from[2]) * Math.min(1, u * 3) }
        const holds = p.cord && s >= Math.min(p.rise[0], p.over[0]) - 60; b.cord = holds ? Math.min(1, b.cord + dt / 0.09) : b.cord
        if (s >= Math.max(p.over[1], p.fall[1])) { if (p.gone) { this.drop(k, b); continue } b.trip = null }
        busy = true
      } else if (b.t.held ? b.cord < 1 : b.cord > 0) { b.cord = Math.max(0, Math.min(1, b.cord + (b.t.held ? dt / 0.09 : -dt / 0.22))); busy = true }
      // What hangs on a cord stays behind when it's pulled away, and swings on when it's stopped. What stands doesn't.
      const v = (b.x - x0) / Math.max(dt, 0.001), a = (v - b.vx) / Math.max(dt, 0.001); b.vx = v
      if (b.cord > 0.5 && p?.cord) { b.swing += (-95 * b.lean - 7 * b.swing + Math.max(-14, Math.min(14, a * 0.0011))) * dt; b.lean += b.swing * dt } else if (b.lean || b.swing) { b.lean *= Math.exp(-dt * 22); b.swing = 0; if (Math.abs(b.lean) < 0.002) b.lean = 0; else busy = true }
      const n = b.next
      if (n) {
        const s = this.clock - n.t0; busy = true
        if (!n.turns) { if (s >= 0) this.wear(b, n.bits, n.made) }
        else { const u = Math.max(0, s / TURN); b.turn = u < 0.5 ? 180 * hand(u) : 180 * hand(Math.min(1, u)) - 180; if (u >= 0.5 && b.made !== n.made) { b.made = n.made; this.show.thing(k, n.bits) } if (u >= 1) { b.turn = 0; this.wear(b, n.bits, n.made) } }
      }
    }
    for (const c of ['k', 'x', 'y'] as const) { const d = this.goal[c] - this.fit[c]; if (Math.abs(d) > (c === 'k' ? 0.002 : 0.3)) { busy = true; this.fit[c] += d * Math.min(1, dt * 9) } else this.fit[c] = this.goal[c] }
    this.draw(); return busy
  }
  /** Everything where it belongs, at once. */
  private rest(): void {
    for (const b of this.bodies.values()) { b.x = b.t.x; b.y = b.t.y; b.z = b.t.z ?? 0; b.trip = null; b.cord = b.t.held ? 1 : 0; b.lean = b.swing = b.turn = 0; if (b.next) this.wear(b, b.next.bits, b.next.made) }
    for (const k of this.sparks.keys()) this.show.spark(k, null); this.sparks.clear(); this.fit = { ...this.goal }
  }
  private draw(): void {
    this.show.aim(this.fit.k, this.fit.x, this.fit.y)
    for (const [k, b] of this.bodies) this.show.pose(k, b)
    const at = (k: string): Pt => this.bodies.get(k) ?? { x: 0, y: 0 }
    for (const [k, l] of this.lines) this.show.line(k, l.is, l.run(at))
    for (const [k, s] of this.sparks) {
      const p = (this.clock - s.t0) / s.ms, a = at(s.a), b = at(s.b)
      if (p >= 1) { this.show.spark(k, null); this.sparks.delete(k) } else this.show.spark(k, { x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p })
    }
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
    return { x: x + mid.x * k, y: y + mid.y * k }
  }
  touch(name: string, cell?: number): Pt | null {
    const p = this.spot(name, cell)
    if (p && !this.still && cell !== undefined) { const { k, x, y } = this.goal; this.show.look({ x: (p.x - x) / k, y: (p.y - y) / k }) }
    return p
  }
}
