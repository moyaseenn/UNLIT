/**
 * Up over the letters, the way you are meant to go, by somebody who knows it: whoever lives in a house goes up in front of you.
 * They walk, hop up to the edge of the same ledges you stand on, hold on and pull themselves over, so watching them once is the whole lesson.
 *
 * `way` finds the hops from one place to another over whatever holds right now. The same answer tells the player's keys (guide.ts).
 */
import type { Ledge } from '../move/body'
import { farthest, highest } from '../move/reach'
import type { Folk } from '../world/people'
import { yawAt, type Lot } from '../world/strip'
import type { World } from '../world/world'

/** One hop: walk to `from`, jump, land at `to`. Metres along the street and above the sea. a, b: off this ledge and on to that one. on: a hoist that has to carry them up to `from` first. waits: a hoist they get on, which may still be on its way down */
export interface Hop { from: { x: number; y: number }; to: { x: number; y: number }; a: Ledge; b: Ledge; on?: Ledge; waits?: Ride }
/** A hoist goes up as long as somebody stands on it, from y0 to y1, and comes down again for the next one. */
export interface Ride { ledge: Ledge; y0: number; y1: number }

/** How far over somebody gets while they go up by dy, with a step to spare: as our own body does it (move/reach.ts) */
const far = (dy: number): number => farthest(dy) * 0.9
/** how far from an edge they take off and land, so the plank they want is beside them and never over their heads */
const CLEAR = 0.5, ON = 0.4

const topOf = (l: Ledge, x: number): number => l.y + ((l.y1 ?? l.y) - l.y) * Math.max(0, Math.min(1, (x - l.x0) / Math.max(0.01, l.x1 - l.x0)))

/** Where to take off from a and where to land on b, or null if nobody gets across. lift: how far a has gone up by then. low: how far b still comes down */
function hop(a: Ledge, x: number, b: Ledge, lift = 0, low = 0): Hop | null {
  // too high or too far, whatever they do
  const rise = Math.min(b.y, b.y1 ?? b.y) - low - Math.max(a.y, a.y1 ?? a.y) - lift; if (rise > highest() || Math.max(b.x0 - a.x1, a.x0 - b.x1) > far(Math.max(-6, rise))) return null
  const at = (from: number, to: number): Hop => ({ from: { x: from, y: topOf(a, from) + lift }, to: { x: to, y: topOf(b, to) - low }, a, b, ...(lift ? { on: a } : {}) })
  const on = Math.min(ON, (b.x1 - b.x0) / 2), lo = a.x0 + 0.15, hi = a.x1 - 0.15, all: Hop[] = []
  if (a.x1 <= b.x0 + 0.05) all.push(at(Math.max(lo, hi), b.x0 + on)); else if (b.x1 <= a.x0 + 0.05) all.push(at(Math.min(lo, hi), b.x1 - on)); else {
    if (topOf(b, Math.max(a.x0, b.x0)) - low > topOf(a, Math.max(a.x0, b.x0)) + lift) {
      if (b.x0 - CLEAR >= lo && b.x0 - CLEAR <= hi) all.push(at(b.x0 - CLEAR, b.x0 + on))
      if (b.x1 + CLEAR >= lo && b.x1 + CLEAR <= hi) all.push(at(b.x1 + CLEAR, b.x1 - on))
    } else { // down: over the end of what they stand on
      if (b.x1 > a.x1 + 0.4) all.push(at(Math.max(lo, hi), a.x1 + 0.4))
      if (b.x0 < a.x0 - 0.4) all.push(at(Math.min(lo, hi), a.x0 - 0.4))
    }
    if (!all.length) { const m = Math.max(Math.max(a.x0, b.x0) + 0.1, Math.min(Math.min(a.x1, b.x1) - 0.1, x)); all.push(at(m, m)) } // right through it from below, as we can
  }
  const ok = all.filter(h => { const dy = h.to.y - h.from.y; return dy <= highest() && dy > -6 && Math.abs(h.to.x - h.from.x) <= far(dy) })
  return ok.sort((p, q) => Math.abs(p.from.x - x) - Math.abs(q.from.x - x))[0] ?? null
}

/** Is this one a hop somebody new may miss: nearly as far as she gets at all, or so high that she only just gets her feet up there? Then there had better be no other way */
const hard = (h: Hop): boolean => { const dy = h.to.y - h.from.y; return Math.abs(h.to.x - h.from.x) > farthest(Math.max(-6, dy)) * 0.75 || dy > highest() - 0.12 }
const RISKY = 14
/** Something as small as a single letter is easy to fly past, so rather over something wide */
const small = (l: Ledge): boolean => l.x1 - l.x0 < 1, NARROW = 5

/** how far past the end of a letter somebody may stand and still stands on it: her toes hold her for 32 cm (move/body.ts), and a little more so that nobody ever stands nowhere */
const TOES = 0.4

/** Everything that holds right now. Letters side by side are one plank, because nobody hops from letter to letter through a word. of: which plank a letter belongs to */
function planks(ledges: readonly Ledge[], rides: readonly Ride[]): { all: Ledge[]; of: Map<Ledge, number> } {
  const all: Ledge[] = [], of = new Map<Ledge, number>(); let last: Ledge | null = null // the plank that may still get longer
  for (const l of ledges.filter(l => l.lit || l.stone).sort((p, q) => Math.round((p.y - q.y) * 50) || p.x0 - q.x0)) {
    const alone = l.stone || !!l.bounce || l.y1 !== undefined || rides.some(r => r.ledge === l)
    if (!alone && last && Math.abs(l.y - last.y) < 0.02 && l.x0 > last.x1 - 0.1 && l.x0 - last.x1 < 0.55) last.x1 = Math.max(last.x1, l.x1); else { last = alone ? null : { ...l }; all.push(last ?? l) }
    of.set(l, all.length - 1)
  }
  return { all, of }
}

/** The hops from here to there over everything that holds, the shortest way. null: there is none. A hoist counts from the bottom, wherever it hangs right now: that's where you get on. on: what they stand on, if somebody knows it for sure */
export function way(ledges: readonly Ledge[], from: { x: number; y: number; on?: Ledge | null }, to: { x: number; y: number }, rides: readonly Ride[] = []): Hop[] | null {
  const { all, of } = planks(ledges, rides), under = (p: { x: number; y: number; on?: Ledge | null }): number => {
    let best = (p.on && of.get(p.on)) ?? -1, far = 0.6; if (best >= 0) return best
    all.forEach((l, i) => { const off = Math.max(l.x0 - p.x, p.x - l.x1, 0); if (off > TOES) return; const d = Math.abs(topOf(l, p.x) - p.y) + off * 0.1; if (d < far) { far = d; best = i } })
    return best
  }
  const a = under(from), z = under(to); if (a < 0 || z < 0) return null
  if (a === z) return []
  const cost = all.map(() => Infinity), come = all.map((): { x: number; hops: Hop[] } => ({ x: 0, hops: [] })), done = new Set<number>()
  cost[a] = 0; come[a] = { x: from.x, hops: [] }
  for (;;) {
    let i = -1; cost.forEach((c, k) => { if (!done.has(k) && c < Infinity && (i < 0 || c < cost[i]!)) i = k })
    if (i < 0) return null
    if (i === z) return come[i]!.hops
    done.add(i)
    all.forEach((b, k) => {
      if (done.has(k)) return
      const r = rides.find(q => q.ledge === all[i]), q = rides.find(q => q.ledge === b), h = hop(all[i]!, come[i]!.x, b, r ? r.y1 - r.ledge.y : 0, q ? q.ledge.y - q.y0 : 0); if (!h) return; if (q) h.waits = q
      const c = cost[i]! + (hard(h) ? RISKY : 0) + (small(b) ? NARROW : 0) + Math.abs(h.from.x - come[i]!.x) + 1.2 + Math.abs(h.to.x - h.from.x) + (h.to.y < h.from.y - 0.4 ? 3 : 0) + (k === z ? Math.abs(h.to.x - to.x) : 0) + (b.id.startsWith('x') ? 9 : 0) // over the letters, that's what they are there for, and not round them over somebody's wall
      if (c < cost[k]!) { cost[k] = c; come[k] = { x: h.to.x, hops: [...come[i]!.hops, h] } }
    })
  }
}

/** The keys for this hop, from where she stands right now. Nothing to press on a hoist that brings her up: it goes by itself, and it comes down by itself. */
export function press(h: Hop | undefined, b: { x: number; y: number }): ('→' | '←' | '↓' | 'space')[] {
  if (!h || (h.on && b.y < h.from.y - 0.3 && h.to.y > b.y - 0.4)) return []
  const left = h.from.x - b.x, by = h.to.x - h.from.x, up = h.to.y - h.from.y, side = (d: number): '→' | '←' => (d > 0 ? '→' : '←')
  if (away(h) && Math.abs(left) < 1.6) return []
  // on to what lies beside it, or down over the end: just walk on
  const gap = Math.max(h.b.x0 - h.a.x1, h.a.x0 - h.b.x1)
  if (by && !h.on && !h.waits && ((up < -0.4 && gap < 0.6) || (Math.abs(up) < 0.3 && gap > -0.06 && gap < 0.5))) return [side(by)]
  // straight down: through what she stands on
  if (!by && up < -0.4) return h.a.stone ? [side(left || 1)] : ['↓', 'space']
  // something small right over what she stands on: get under it and go straight up, or she flies past it
  const mid = (h.b.x0 + h.b.x1) / 2 - b.x
  if (up > 0.4 && small(h.b) && h.b.x0 > h.a.x0 && h.b.x1 < h.a.x1 && Math.abs(mid) < 3) return Math.abs(mid) < 0.35 ? ['space'] : [side(mid)]
  // from anywhere she gets there, and not only from the one best place
  const over = Math.min(0.3, (h.b.x1 - h.b.x0) / 2), to = Math.max(h.b.x0 + over, Math.min(h.b.x1 - over, b.x)) - b.x
  if (Math.abs(to) < 0.1 && up > 0.3) return ['space']
  if (Math.abs(to) < farthest(Math.max(-6, up)) * 0.6 || Math.abs(left) < 0.35) return [side(to || by), 'space']
  return [side(left)]
}

/** how fast somebody falls and how far above the edge their feet get, as in move/body.ts */
const RISE = 30, FALL = 44, OVER = 0.32
/** crouch before and after a jump, seconds */
const DIP = 0.17, LAND = 0.16
/** higher than this nobody jumps with both feet: they hop up to the edge, hold on to it and pull themselves over */
const HOLD = 0.8
/** is it still up there? Then nobody gets on yet */
export const away = (h: Hop | undefined): boolean => !!h?.waits && h.waits.ledge.y > h.waits.y0 + 0.08
/** nobody waits for a hoist longer than this */
const QUEUE = 6
/** where they stand: on the pavement in front of the letters, on top of them, and on a terrace */
const LANE = { street: 0.95, front: 1.5, letters: 1.02, terrace: 0.72 }
const ease = (u: number): number => { const t = Math.max(0, Math.min(1, u)); return t * t * (3 - 2 * t) }

/** Somebody on the way up. */
export class Climber {
  private k = 0; private t = 0; private state: 'wait' | 'walk' | 'queue' | 'ride' | 'dip' | 'air' | 'pull' | 'land' = 'wait'
  private x: number; private y: number; private z: number; private pace = 0
  /** this hop: straight up over the front of the letters, or over their end. Where the hands hold on, and where the feet hang then */
  private front = false; private hang = { x: 0, y: 0 }; private pulls = false
  /** rest: they look at you for so long before they set out */
  constructor(private w: World, readonly who: Folk, private lot: Lot, private hops: Hop[], private end: { x: number; y: number }, private rest = 0) { this.x = who.along; this.y = who.at.y; this.z = who.out; this.plan() }
  /** how many hops are behind them */
  get done(): number { return this.k }
  /** How the next hop is done. From right below something they go up over its front, where there is no post in the way, else over its end. */
  private plan(): void {
    const h = this.hops[this.k]; if (!h) return
    const { a, b } = h, dy = h.to.y - h.from.y; this.pulls = dy > HOLD
    this.front = dy > 0 && ((!!a.stone && this.y - this.lot.y < 0.7 && h.to.x > a.x0 && h.to.x < a.x1) || (h.from.x > b.x0 && h.from.x < b.x1))
    const reach = (this.who.shape.leg + this.who.shape.torso) * 1.12, side = h.from.x < h.to.x ? b.x0 - 0.24 : b.x1 + 0.24
    this.hang = { x: this.front || (h.from.x > b.x0 && h.from.x < b.x1) ? h.to.x : side, y: Math.max(h.from.y, h.to.y - reach) }
  }
  private get start(): number { const h = this.hops[this.k]!; return this.front ? h.to.x : h.from.x }
  /** true when they have arrived */
  update(dt: number): boolean {
    const { who } = this, h = this.hops[this.k], goal = h ? this.start : this.end.x, fast = Math.max(1.15, who.stroll * 1.6); this.t += dt
    const up = this.y - this.lot.y > 0.6; let turn = 0, over = false, lane = !up ? (this.front && Math.abs(goal - this.x) < 1.2 ? LANE.front : LANE.street) : h ? LANE.letters : LANE.terrace
    if (this.state === 'wait') {
      const b = this.w.body, yaw = yawAt(this.x) + Math.max(-0.7, Math.min(0.7, (b.x - this.x) * 0.3)); who.pose = 'idle'; who.look = this.w.kid.light; who.pace = 0
      this.face(yaw, dt, 7); if (this.t > this.rest) this.go('walk'); return false
    }
    who.look = null
    // what they stand on may be a hoist, and then it carries them. Once they have jumped off it's free for the next one
    const on = this.state === 'air' || this.state === 'pull' || this.state === 'land' ? undefined : h?.on
    if (on) { this.y = topOf(on, this.x); this.w.rider = on } else if (h?.on && this.w.rider === h.on) this.w.rider = null
    if (this.state === 'queue') { who.pose = 'idle'; if (!away(h) || this.t > QUEUE) this.go('dip') } else if (this.state === 'ride') { who.pose = 'idle'; if (h && (this.y > h.from.y - 0.06 || this.t > QUEUE)) this.go('dip') } else if (this.state === 'walk') {
      const left = goal - this.x, dir = Math.sign(left), want = Math.abs(left) < 0.04 ? 0 : dir * Math.min(fast, Math.sqrt(6 * Math.abs(left)) + 0.1)
      this.pace += Math.max(-5 * dt, Math.min(5 * dt, want - this.pace)); this.x += this.pace * dt; turn = Math.abs(this.pace) > 0.1 ? Math.sign(this.pace) * 1.2 : 0
      if (Math.abs(goal - this.x) < 0.05) { this.x = goal; this.pace = 0; if (h) this.go(on ? 'ride' : away(h) ? 'queue' : 'dip'); else over = true }
      who.pose = 'walk'
    } else if (h) {
      const dir = Math.sign(h.to.x - h.from.x) || 1; turn = this.front ? Math.PI - 0.5 * dir : this.pulls ? dir * 1.35 : dir * 0.8
      // to where the hands hold on, or all the way over
      const to = this.pulls ? this.hang : h.to, from = { x: this.start, y: h.from.y }
      if (this.state === 'dip') { who.pose = 'crouch'; if (this.t > DIP) this.go('air') } else if (this.state === 'air') {
        const top = Math.max(this.pulls ? 0.1 : OVER, to.y - from.y + (this.pulls ? 0.04 : OVER)), v = Math.sqrt(2 * RISE * top), t1 = v / RISE, t2 = Math.sqrt((2 * (from.y + top - to.y)) / FALL), all = t1 + t2, t = Math.min(this.t, all)
        this.x = from.x + ((to.x - from.x) * t) / all; this.y = t < t1 ? from.y + v * t - (RISE / 2) * t * t : from.y + top - (FALL / 2) * (t - t1) ** 2
        if (this.pulls) { who.pose = 'climb'; who.edge = h.to.y } else who.pose = 'leap'
        if (this.t >= all) { this.x = to.x; this.y = to.y; this.go(this.pulls ? 'pull' : 'land') }
      } else if (this.state === 'pull') {
        // a short hang, then up over the edge: the feet go a little higher than the edge before they come down on it, so nobody goes through the post at the end
        const high = h.to.y - this.hang.y, all = 0.42 + 0.3 * high, u = (this.t - 0.1) / all, knee = this.front ? 0.06 : 0.34
        this.y = this.hang.y + (high + knee) * ease(u / 0.72) - knee * ease((u - 0.72) / 0.28); this.x = this.hang.x + (h.to.x - this.hang.x) * ease((u - 0.5) / 0.5)
        if (this.front && u < 0.62) lane = LANE.front; who.pose = u > 0.8 ? 'crouch' : 'climb'; who.edge = h.to.y
        if (u >= 1) { this.x = h.to.x; this.y = h.to.y; this.go('land') }
      } else { who.pose = 'crouch'; turn = 0.5 * dir; if (this.t > LAND) { this.k++; this.plan(); this.go('walk') } }
      if ((this.state === 'dip' || this.state === 'air') && this.front) lane = LANE.front
    }
    this.z += (lane - this.z) * Math.min(1, dt * (this.state === 'pull' ? 9 : 5))
    who.pace = this.state === 'walk' ? this.pace : 0
    this.w.stand(who, this.lot, this.x - this.lot.s, this.y - this.lot.y, this.z)
    this.face(yawAt(this.x) + turn, dt, 10)
    if (over) { who.pace = 0; who.pose = 'idle' }
    return over
  }
  private face(yaw: number, dt: number, k: number): void { const { who } = this; who.yaw += Math.atan2(Math.sin(yaw - who.yaw), Math.cos(yaw - who.yaw)) * Math.min(1, dt * k) }
  private go(s: Climber['state']): void { this.state = s; this.t = 0 }
}
