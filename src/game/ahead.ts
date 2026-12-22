/**
 * Up over the letters, the way you are meant to go, by somebody who knows it: whoever lives in a house goes up in front of you.
 * They walk, crouch and jump onto the same ledges you stand on, pulled down by the same weight, so watching them once is the whole lesson.
 *
 * `way` finds the hops from one place to another over whatever holds right now. The same answer tells the player's keys (guide.ts).
 */
import type { Ledge } from '../move/body'
import type { Folk } from '../world/people'
import { yawAt, type Lot } from '../world/strip'
import type { World } from '../world/world'

/** One hop: walk to `from`, jump, land at `to`. Metres along the street and above the sea. on: a hoist that has to carry them up to `from` first */
export interface Hop { from: { x: number; y: number }; to: { x: number; y: number }; on?: Ledge }
/** A hoist goes up as long as somebody stands on it: from y0 to y1. */
export interface Ride { ledge: Ledge; y0: number; y1: number }

/** the most anybody has to climb at once. How far they get while they are up there: 6.5 m a second, as our own body does it (move/body.ts), less a step to spare */
const HIGH = 2.45, far = (dy: number): number => 6.5 * (0.396 + Math.sqrt((2 * Math.max(0, 2.35 - dy)) / 44)) - 0.5
/** how far from an edge they take off and land, so the plank they want is beside them and never over their heads */
const CLEAR = 0.5, ON = 0.4

const topOf = (l: Ledge, x: number): number => l.y + ((l.y1 ?? l.y) - l.y) * Math.max(0, Math.min(1, (x - l.x0) / Math.max(0.01, l.x1 - l.x0)))

/** Where to take off from a and where to land on b, or null if nobody gets across. lift: how far a has gone up by then */
function hop(a: Ledge, x: number, b: Ledge, lift = 0): Hop | null {
  const at = (from: number, to: number): Hop => ({ from: { x: from, y: topOf(a, from) + lift }, to: { x: to, y: topOf(b, to) }, ...(lift ? { on: a } : {}) })
  const on = Math.min(ON, (b.x1 - b.x0) / 2), lo = a.x0 + 0.15, hi = a.x1 - 0.15, all: Hop[] = []
  if (a.x1 <= b.x0) all.push(at(Math.max(lo, hi), b.x0 + on)); else if (b.x1 <= a.x0) all.push(at(Math.min(lo, hi), b.x1 - on)); else {
    const up = topOf(b, Math.max(a.x0, b.x0)) > topOf(a, Math.max(a.x0, b.x0)) + lift, off = up ? CLEAR : -0.2
    if (b.x0 - off >= lo && b.x0 - off <= hi) all.push(at(b.x0 - off, b.x0 + on))
    if (b.x1 + off >= lo && b.x1 + off <= hi) all.push(at(b.x1 + off, b.x1 - on))
    if (!all.length) { const m = Math.max(Math.max(a.x0, b.x0) + 0.1, Math.min(Math.min(a.x1, b.x1) - 0.1, x)); all.push(at(m, m)) } // right through it from below, as we can
  }
  const ok = all.filter(h => { const dy = h.to.y - h.from.y; return dy <= HIGH && dy > -6 && Math.abs(h.to.x - h.from.x) <= far(dy) })
  return ok.sort((p, q) => Math.abs(p.from.x - x) - Math.abs(q.from.x - x))[0] ?? null
}

/** The hops from here to there over everything that holds, the shortest way. null: there is none. */
export function way(ledges: readonly Ledge[], from: { x: number; y: number }, to: { x: number; y: number }, rides: readonly Ride[] = []): Hop[] | null {
  const all = ledges.filter(l => l.lit || l.stone), under = (p: { x: number; y: number }): number => {
    let best = -1, far = 0.6
    all.forEach((l, i) => { if (p.x < l.x0 - 0.3 || p.x > l.x1 + 0.3) return; const d = Math.abs(topOf(l, p.x) - p.y); if (d < far) { far = d; best = i } })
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
      const r = rides.find(q => q.ledge === all[i]), h = hop(all[i]!, come[i]!.x, b, r ? r.y1 - r.ledge.y : 0); if (!h) return
      const c = cost[i]! + Math.abs(h.from.x - come[i]!.x) + 1.2 + Math.abs(h.to.x - h.from.x) + (h.to.y < h.from.y - 0.4 ? 3 : 0) + (k === z ? Math.abs(h.to.x - to.x) : 0)
      if (c < cost[k]!) { cost[k] = c; come[k] = { x: h.to.x, hops: [...come[i]!.hops, h] } }
    })
  }
}

/** how fast somebody falls and how far above the edge their feet get, as in move/body.ts */
const RISE = 30, FALL = 44, OVER = 0.32
/** crouch before and after a jump, seconds */
const DIP = 0.17, LAND = 0.16

/** Somebody on the way up. */
export class Climber {
  private k = 0; private t = 0; private state: 'walk' | 'ride' | 'dip' | 'air' | 'land' = 'walk'
  private x: number; private y: number; private z: number; private pace = 0
  constructor(private w: World, readonly who: Folk, private lot: Lot, private hops: Hop[], private end: { x: number; y: number }) { this.x = who.along; this.y = who.at.y; this.z = who.out }
  /** true when they have arrived */
  update(dt: number): boolean {
    const { who } = this, h = this.hops[this.k], goal = h ? h.from.x : this.end.x, fast = Math.max(1.5, who.stroll * 1.5); this.t += dt
    let turn = 0, over = false
    // what they stand on may be a hoist, and then it carries them
    const on = h?.on; if (this.state !== 'air' && on) { this.y = topOf(on, this.x); this.w.rider = on }
    if (this.state === 'ride') { who.pose = 'idle'; if (h && this.y > h.from.y - 0.06) this.go('dip') } else if (this.state === 'walk') {
      const left = goal - this.x, dir = Math.sign(left), want = Math.abs(left) < 0.04 ? 0 : dir * Math.min(fast, Math.sqrt(9 * Math.abs(left)) + 0.12)
      this.pace += Math.max(-7 * dt, Math.min(7 * dt, want - this.pace)); this.x += this.pace * dt; turn = Math.abs(this.pace) > 0.1 ? Math.sign(this.pace) : 0
      if (Math.abs(goal - this.x) < 0.05) { this.x = goal; this.pace = 0; if (h) this.go(on ? 'ride' : 'dip'); else over = true }
      who.pose = 'walk'
    } else if (h) {
      const dir = Math.sign(h.to.x - h.from.x) || 1; turn = dir * 0.8
      if (this.state === 'dip') { who.pose = 'crouch'; if (this.t > DIP) { this.w.rider = null; this.go('air') } } else if (this.state === 'air') {
        const up = Math.max(OVER, h.to.y - h.from.y + OVER), v = Math.sqrt(2 * RISE * up), t1 = v / RISE, t2 = Math.sqrt((2 * (h.from.y + up - h.to.y)) / FALL), all = t1 + t2, t = Math.min(this.t, all), u = t / all
        this.x = h.from.x + (h.to.x - h.from.x) * u; this.y = t < t1 ? h.from.y + v * t - (RISE / 2) * t * t : h.from.y + up - (FALL / 2) * (t - t1) ** 2
        who.pose = 'leap'; if (this.t >= all) { this.x = h.to.x; this.y = h.to.y; this.go('land') }
      } else { who.pose = 'crouch'; if (this.t > LAND) { this.k++; this.go('walk') } }
    }
    const deep = this.y - this.lot.y < 0.6 ? 0.95 : h ? 1.05 : 0.72; this.z += (deep - this.z) * Math.min(1, dt * 6)
    who.pace = this.state === 'walk' ? this.pace : 0
    this.w.stand(who, this.lot, this.x - this.lot.s, this.y - this.lot.y, this.z)
    const yaw = yawAt(this.x) + turn * 1.2; who.yaw += Math.atan2(Math.sin(yaw - who.yaw), Math.cos(yaw - who.yaw)) * Math.min(1, dt * 11)
    if (over) { who.pace = 0; who.pose = 'idle' }
    return over
  }
  private go(s: 'walk' | 'ride' | 'dip' | 'air' | 'land'): void { this.state = s; this.t = 0 }
}
