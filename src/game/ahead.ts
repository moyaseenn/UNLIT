/**
 * Up over the letters, the way you are meant to go, by somebody who knows it: whoever lives in a house goes up in front of you.
 * They walk, jump, get their hands on the edge of the same ledges you stand on, push themselves over it and stand up, so watching them once is the whole lesson (`Climber`).
 * Old and stout ones can't do that. A big paper lantern with a swing comes and carries them (`Carried`): what is lit will hold you.
 *
 * `way` finds the hops from one place to another over whatever holds right now. The same answer tells the player's keys (guide.ts).
 */
import type { Ledge } from '../move/body'
import { farthest, highest } from '../move/reach'
import type { Folk } from '../world/people'
import { yawAt, type Lot } from '../world/strip'
import type { V2, V3 } from '../world/pen'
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

/** a run-up shorter than this is over in a third of a second */
const SOON = 2
/** The keys for this hop, from where she stands right now. Nothing to press on a hoist that brings her up: it goes by itself, and it comes down by itself. */
export function press(h: Hop | undefined, b: { x: number; y: number }): ('→' | '←' | '⇢' | '⇠' | '↓' | 'space')[] {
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
  // The end of what she stands on is only a step or two away, and behind it there's nothing. Whoever reads "walk" there has run off it before the next key is up, so the board says both from the start: to the edge, and jump
  if (gap > 0.5 && left * by > 0 && Math.abs(left) < SOON && Math.abs(to) < farthest(Math.max(-6, up)) * 0.92) return [left > 0 ? '⇢' : '⇠', 'space']
  return [side(left)]
}

/** a jump that's no further away than this many metres is on the board from the start */
const NEARBY = 3
/** What a board says, and what for. */
export interface Told { keys: string[]; hop: Hop | null }
/**
 * One board for a whole jump. `press` says what to do right here, and that changes under her feet while she walks: walk, walk and jump, jump. A board that is hauled up and let down for each of
 * those comes too late for somebody who runs. So this looks along everything she only has to walk over, as far as the next jump, and says both from the start: where to, and jump.
 * Over a gap it's always "to the edge", and else "walk". told: what hangs there now. As long as it's the same jump the same way it stays, because it's still right.
 */
export function whole(hops: readonly Hop[], b: { x: number; y: number }, keys: string[], told: Told): Told {
  const dir = (k: string | undefined): number => (k === '→' || k === '⇢' ? 1 : k === '←' || k === '⇠' ? -1 : 0), jumps = (k: readonly string[]): boolean => k[k.length - 1] === 'space' && k[0] !== '↓'
  const both = (h: Hop, side: number): Told => ({ keys: [Math.max(h.b.x0 - h.a.x1, h.a.x0 - h.b.x1) > 0.5 ? (side > 0 ? '⇢' : '⇠') : side > 0 ? '→' : '←', 'space'], hop: h })
  // (down over a gap somebody who comes running would fly too far, so there it's one step after the other)
  const down = (h: Hop): boolean => h.to.y < h.from.y - 0.4
  const side = dir(keys[0]); let now: Told = side && jumps(keys) && !down(hops[0]!) ? both(hops[0]!, side) : { keys, hop: hops[0] ?? null }
  if (keys.length === 1 && side) for (const h of hops) {
    const there = press(h, h.from), far = (h.from.x - b.x) * side
    if (h.on || h.waits || far < -0.1 || down(h)) break
    if (jumps(there)) { const to = both(h, side); if ((there.length < 2 || dir(there[0]) === side) && (far < NEARBY || dir(to.keys[0]) && to.keys[0] !== '→' && to.keys[0] !== '←')) now = to; break }
    if (there.length !== 1 || dir(there[0]) !== side || Math.abs(h.to.y - h.from.y) > 0.3) break
  }
  const same = jumps(now.keys) && jumps(told.keys) && told.keys.length > 1 && !!told.hop && !!now.hop && Math.abs(now.hop.to.y - told.hop.to.y) < 0.3 && (now.keys.length > 1 ? dir(now.keys[0]) === dir(told.keys[0]) : told.keys[0] === '→' || told.keys[0] === '←')
  return same ? { keys: told.keys, hop: now.hop } : now
}

/** how fast somebody falls and how far above the edge their feet get, as in move/body.ts */
const RISE = 30, FALL = 44, OVER = 0.32
/** crouch before and after a jump, seconds */
const DIP = 0.12, LAND = 0.12
/** higher than this nobody jumps with both feet: they put their hands on the edge and climb */
const HOLD = 0.8, BRISK = 1.18
/** One moment of a climb. body: the ground under them if they stood, near and far: the foot on our side and the other one, each as [how far in over the edge, how high above it]. lean, nod: degrees. holds: both hands are on the edge */
interface Beat { t: number; body: V2; near: V2; far: V2; lean: number; nod: number; holds: boolean }
/** How somebody gets over an edge that's h below their boots' ground at the start. wall: from here on in there's something to stand on. leg: how long theirs are */
function beats(h: number, leg: number, wall: number): Beat[] {
  const out = -0.27, face = -0.07, foot = (u: number): V2 => [face, Math.max(-h + 0.02, u)]
  return [
    { t: 0, body: [out, -h], near: foot(-h + 0.24), far: foot(-h), lean: 2, nod: 14, holds: true },
    { t: 0.16, body: [out + 0.03, Math.max(-h, -leg * 1.15)], near: foot(-leg * 0.86), far: foot(-leg * 1.3), lean: 16, nod: 6, holds: true },
    { t: 0.31, body: [-0.1, -leg * 0.68], near: [wall + 0.14, 0], far: foot(-leg * 0.9), lean: 40, nod: 18, holds: true },
    { t: 0.45, body: [wall * 0.7 + 0.1, -leg * 0.42], near: [wall + 0.14, 0], far: [wall + 0.02, 0.1], lean: 38, nod: 22, holds: true },
    { t: 0.58, body: [wall + 0.18, -leg * 0.22], near: [wall + 0.14, 0], far: [wall + 0.27, 0], lean: 22, nod: 10, holds: false },
    { t: 0.74, body: [wall + 0.22, 0], near: [wall + 0.16, 0], far: [wall + 0.27, 0], lean: 3, nod: 0, holds: false },
  ]
}
/** is it still up there? Then nobody gets on yet */
export const away = (h: Hop | undefined): boolean => !!h?.waits && h.waits.ledge.y > h.waits.y0 + 0.08
/** nobody waits for a hoist longer than this */
const QUEUE = 6
/** where they stand: on the pavement in front of the letters, on top of them, and on a terrace */
const LANE = { street: 0.95, letters: 1.02, terrace: 0.72 }
/** how far out a terrace and the letters reach, and how far a post stands out at the end of a row of letters: whoever climbs there stays in front of it */
const EDGES = { terrace: 1.5, letters: 1.14, post: 0.28 }
const ease = (u: number): number => { const t = Math.max(0, Math.min(1, u)); return t * t * (3 - 2 * t) }

/** A soft line through all moments: it never stops at one, as long as the next one lies further on */
function flow(b: Beat[], t: number, of: (x: Beat) => number): number {
  let k = 0; while (k < b.length - 2 && t > b[k + 1]!.t) k++
  const at = (n: number): Beat => b[Math.max(0, Math.min(b.length - 1, n))]!, slope = (n: number): number => (n <= 0 || n >= b.length - 1 ? 0 : (of(at(n + 1)) - of(at(n - 1))) / (at(n + 1).t - at(n - 1).t))
  const d = at(k + 1).t - at(k).t, u = Math.max(0, Math.min(1, (t - at(k).t) / d)), v = 1 - u
  return of(at(k)) * (1 + 2 * u) * v * v + slope(k) * d * u * v * v + of(at(k + 1)) * u * u * (3 - 2 * u) - slope(k + 1) * d * u * u * v
}

/** How somebody jumps who has to be up by dy and in the air for at least so long: their speed upwards, and how high that gets them */
function flight(dy: number, long: number, over: number): [number, number] {
  let top = Math.max(over, dy + over); while (top < dy + 1.2 && Math.sqrt((2 * top) / RISE) + Math.sqrt((2 * (top - dy)) / FALL) < long) top += 0.03
  return [Math.sqrt(2 * RISE * top), top]
}

/** Somebody on the way up. */
export class Climber {
  private k = 0; private t = 0; private state: 'wait' | 'walk' | 'queue' | 'ride' | 'dip' | 'air' | 'over' | 'land' = 'wait'
  private x: number; private y: number; private z: number; private pace = 0
  /** how the next hop is done: just walk on, jump with both feet, or hands on the edge and over it */
  private how: 'on' | 'leap' | 'climb' = 'on'
  /** where they were when they reached for the edge, from where the climb begins */
  private swing: V3 | null = null
  /** front: over the front of what's right above them, or else over its end. wall: where that end (or that front) is. post: one stands there, so they stay in front of it. hang: how far under the edge they are when their hands get hold of it */
  private front = false; private wall = 0; private post = false; private hang = 0; private beats: Beat[] = []
  /** rest: they look at you for so long before they set out */
  constructor(private w: World, readonly who: Folk, private lot: Lot, private hops: Hop[], private end: { x: number; y: number }, private rest = 0) { this.x = who.along; this.y = who.at.y; this.z = who.out; this.plan() }
  /** how many hops are behind them */
  get done(): number { return this.k }
  private plan(): void {
    const h = this.hops[this.k]; if (!h) return
    const { a, b } = h, dy = h.to.y - h.from.y, { leg, torso, arm } = this.who.shape, dir = Math.sign(h.to.x - h.from.x) || 1, gap = Math.max(0, b.x0 - a.x1, a.x0 - b.x1)
    this.how = Math.abs(dy) < 0.12 && gap < 0.45 ? 'on' : dy > HOLD ? 'climb' : 'leap'
    // from right below something they go up over its front, else over its end
    this.front = this.how === 'climb' && ((!!a.stone && this.y - this.lot.y < 0.7 && h.to.x > a.x0 && h.to.x < a.x1 && h.from.x > b.x0 && h.from.x < b.x1) || (h.from.x > b.x0 && h.from.x < b.x1))
    // a row of letters has a post at both ends of its frame, and a hoist has one on each side
    const row = b.id.startsWith('a') ? b.id.slice(0, b.id.indexOf('.', b.id.indexOf('.') + 1) + 1) : '', all = row && !b.id.endsWith('.top') ? this.w.ground.ledges(this.lot.s, 9).filter(l => l.id.startsWith(row)) : []
    this.post = !!h.waits || !!h.on || (all.length > 0 && (dir > 0 ? b.x0 < Math.min(...all.map(l => l.x0)) + 0.05 : b.x1 > Math.max(...all.map(l => l.x1)) - 0.05))
    if (this.front) this.post = false
    this.wall = this.front ? (row ? EDGES.letters : EDGES.terrace) : (dir > 0 ? b.x0 : b.x1) - (this.post && row ? dir * EDGES.post : 0)
    this.hang = Math.min(dy, leg + torso * 0.92 + arm * 0.78); const inside = this.post && row ? EDGES.post : 0
    this.beats = this.how === 'climb' ? beats(this.hang, leg, inside) : []
  }
  /** where the next hop begins: right below the edge, or a small step away from it */
  private get start(): number {
    const h = this.hops[this.k]!; if (this.how === 'on') return h.to.x; if (this.front) return h.to.x; if (this.how === 'leap') return h.from.x
    const dir = Math.sign(h.to.x - h.from.x) || 1; return Math.max(h.a.x0 + 0.06, Math.min(h.a.x1 - 0.06, this.wall - dir * 0.3))
  }
  /** One moment of the climb: the body goes along its line, and hands and feet stay where they hold on. */
  private over(t: number, h: Hop, dir: number): number {
    const { who, beats: b, front } = this, e = h.to.y, end = b[b.length - 1]!, body = [flow(b, t, q => q.body[0]), flow(b, t, q => q.body[1])] as const, inside = this.post ? EDGES.post : 0
    const rim = h.b.id.startsWith('a') ? EDGES.letters : EDGES.terrace, x0 = this.x
    // over the edge from outside: the body goes past in front of whatever stands out there, a post or a bracket. Hands and feet are on the end itself
    const lane = (a: number): number => rim + 0.15 - 0.3 * ease((a - inside + 0.2) / 0.32)
    const place = ([a, u]: readonly [number, number], side: number): V3 => (front ? this.w.out(this.lot, x0 - this.lot.s + side * dir, e + u - this.lot.y, this.wall - a) : this.w.out(this.lot, this.wall + dir * a - this.lot.s, e + u - this.lot.y, rim - 0.14 + side))
    let k = 0; while (k < b.length - 2 && t > b[k + 1]!.t) k++
    const p = b[k]!, q = b[k + 1]!, u = ease((t - p.t) / (q.t - p.t)), foot = (f: V2, g: V2): V2 => { const far = Math.hypot(g[0] - f[0], g[1] - f[1]); return [f[0] + (g[0] - f[0]) * u, f[1] + (g[1] - f[1]) * u + Math.min(0.07, far * 0.3) * Math.sin(Math.PI * u)] }
    const near = place(foot(p.near, q.near), 0.08), far = place(foot(p.far, q.far), -0.09), on = ease((body[0] + 0.2) / 0.22), hand: V2 = [0.04 + (inside + 0.16) * on, (this.post ? 0.1 : 0.015) * (1 - on) + 0.015]
    const right = front ? dir > 0 : dir > 0, holds = p.holds ? [place(hand, 0.11), place(hand, -0.17)] as const : [null, null] as const
    who.grab = { hands: right ? [holds[0], holds[1]] : [holds[1], holds[0]], feet: right ? [near, far] : [far, near], lean: flow(b, t, q => q.lean), nod: flow(b, t, q => q.nod) }
    who.pose = 'climb'; who.edge = e; this.y = e + body[1]
    if (front) this.z = this.wall - body[0]; else { this.x = this.wall + dir * body[0]; this.z = lane(body[0]) }
    return end.t
  }
  /** true when they have arrived */
  update(dt: number): boolean {
    const { who } = this, h = this.hops[this.k], goal = h ? this.start : this.end.x, fast = Math.max(3.1, Math.min(3.8, who.stroll * 5)); this.t += dt
    const up = this.y - this.lot.y > 0.6; let turn = 0, over = false, lane = !up ? LANE.street : h ? LANE.letters : LANE.terrace
    if (this.state === 'wait') {
      const b = this.w.body, yaw = yawAt(this.x) + Math.max(-0.7, Math.min(0.7, (b.x - this.x) * 0.3)); who.pose = 'idle'; who.look = this.w.kid.light; who.pace = 0
      this.face(yaw, dt, 7); if (this.t > this.rest) this.go('walk'); return false
    }
    who.look = null; who.grab = null
    // what they stand on may be a hoist, and then it carries them. Once they have jumped off it's free for the next one
    const on = this.state === 'air' || this.state === 'over' || this.state === 'land' ? undefined : h?.on
    if (on) { this.y = topOf(on, this.x); this.w.rider = on } else if (h?.on && this.w.rider === h.on) this.w.rider = null
    const dir = h ? Math.sign(h.to.x - h.from.x) || 1 : 1, facing = this.front ? Math.PI - 0.3 * dir : this.how === 'leap' ? dir * 0.8 : dir * 1.38, begin = (): void => this.go(this.how === 'on' ? 'land' : this.how === 'climb' && h!.to.y - h!.from.y < this.hang + 0.02 && (this.front || Math.abs(this.wall - dir * 0.27 - this.x) < 0.12) ? 'over' : 'dip')
    if (this.state === 'queue') { who.pose = 'idle'; if (!away(h) || this.t > QUEUE) begin() } else if (this.state === 'ride') { who.pose = 'idle'; if (h && (this.y > h.from.y - 0.06 || this.t > QUEUE)) { if (this.how === 'on') this.w.rider = null; begin() } } else if (this.state === 'walk') {
      const wait = on && this.how === 'on' && this.y < h!.from.y - 0.06, to = wait ? this.x : goal, left = to - this.x, way = Math.sign(left), want = Math.abs(left) < 0.04 ? 0 : way * Math.min(fast, Math.sqrt(2 * 11 * Math.abs(left)) + 0.1)
      this.pace += Math.max(-14 * dt, Math.min(12 * dt, want - this.pace)); this.x += this.pace * dt; turn = Math.abs(this.pace) > 0.1 ? Math.sign(this.pace) * 1.2 : 0; if (this.how !== 'on' && h && Math.abs(left) < 0.35) turn = facing
      if (this.how === 'on' && this.post && h && Math.abs(this.x - this.wall) < 0.5) lane = 1.27
      if (wait) { who.pose = 'idle' } else { if (Math.abs(goal - this.x) < 0.05) { this.x = goal; this.pace = 0; if (h) { if (on && this.how !== 'on') this.go('ride'); else if (away(h)) this.go('queue'); else begin() } else over = true } who.pose = 'walk' }
      if (this.how === 'on' && h && !wait && !on) this.y += (h.to.y - this.y) * Math.min(1, dt * 12)
    } else if (h) {
      turn = facing
      const climbs = this.how === 'climb', from = { x: this.start, y: h.from.y }, to = climbs ? { x: this.front ? from.x : this.wall - dir * 0.27, y: h.to.y - this.hang } : h.to
      if (this.state === 'dip') { who.pose = 'crouch'; if (this.t > DIP) this.go('air') } else if (this.state === 'air') {
        const [v, top] = flight(to.y - from.y, Math.abs(to.x - from.x) / 4.4, climbs ? 0.015 : OVER), t1 = v / RISE, t2 = Math.sqrt((2 * (from.y + top - to.y)) / FALL), all = t1 + t2, t = Math.min(this.t, all), u = t / all
        this.x = from.x + (to.x - from.x) * u; this.y = t < t1 ? from.y + v * t - (RISE / 2) * t * t : from.y + top - (FALL / 2) * (t - t1) ** 2
        if (climbs) { // arms up to the edge, and the first moment of the climb is waiting there
          const z = this.z, { x, y } = this; this.over(0, h, dir); const g = who.grab as Folk['grab']; this.x = x; this.y = y; const out = this.z; this.z = z + (out - z) * Math.min(1, dt / Math.max(dt, all - this.t + dt)); lane = this.z
          const b = this.w.out(this.lot, x - this.lot.s, y - this.lot.y, this.z), side = this.w.out(this.lot, x - this.lot.s + 0.02 * dir, y - this.lot.y, this.z + 0.08), kick = 0.16 * Math.sin(Math.PI * u)
          const boot = (k: 1 | -1, up: number): V3 => [b[0] + (side[0] - b[0]) * k, b[1] + up, b[2] + (side[2] - b[2]) * k]
          who.grab = { ...g!, feet: dir > 0 !== this.front ? [boot(1, kick), boot(-1, 0)] : [boot(-1, 0), boot(1, kick)] }
        } else { who.pose = 'leap'; if (this.post) lane = LANE.letters + 0.27 * Math.sin(Math.PI * u) }
        if (this.t >= all) { this.x = to.x; this.y = to.y; this.go(climbs ? 'over' : 'land') }
      } else if (this.state === 'over') {
        // whoever reaches for the edge from where they stand swings out in front of it first. After a jump they hang there already
        const { x, y, z } = this, all = this.over(this.t * BRISK, h, dir) / BRISK; this.swing ??= [x - this.x, y - this.y, z - this.z]
        const u = Math.min(1, this.t / 0.3), k = (1 - u) * (1 - u) * (1 + 2 * u); this.x += this.swing[0] * k; this.y += this.swing[1] * k; this.z += this.swing[2] * k; lane = this.z
        if (this.t >= all) { who.grab = null; this.y = h.to.y; this.k++; this.plan(); this.go('walk') }
      } else { who.pose = this.how === 'on' ? 'walk' : 'crouch'; turn = this.how === 'on' ? dir * 1.2 : 0.5 * dir; if (this.how === 'on' || this.t > LAND) { if (this.how === 'on') this.y = h.to.y; this.k++; this.plan(); this.go('walk') } }
    }
    this.z += (lane - this.z) * Math.min(1, dt * (this.state === 'air' ? 14 : 6))
    who.pace = this.state === 'walk' ? this.pace : 0
    this.w.stand(who, this.lot, this.x - this.lot.s, this.y - this.lot.y, this.z)
    this.face(yawAt(this.x) + turn, dt, this.state === 'over' || this.state === 'air' ? 16 : 10)
    // their own lamp hangs at the hip on the side of the house: they need both hands, and it stays out of the way of every letter
    who.hook = over ? null : this.w.out(this.lot, this.x - this.lot.s - dir * 0.04, this.y - this.lot.y + who.shape.leg, this.z - 0.17)
    if (over) { who.pace = 0; who.pose = 'idle' }
    return over
  }
  private face(yaw: number, dt: number, k: number): void { const { who } = this; who.yaw += Math.atan2(Math.sin(yaw - who.yaw), Math.cos(yaw - who.yaw)) * Math.min(1, dt * k) }
  /** Something else happens: then they're simply there. */
  leave(): void { const { who, lot, end } = this; who.grab = who.hook = null; who.pose = 'idle'; who.pace = 0; this.w.stand(who, lot, end.x - lot.s, end.y - lot.y, LANE.terrace) }
  private go(s: Climber['state']): void { this.state = s; this.t = 0; this.swing = null }
}
