// The small moths of the town: three that follow our lantern wherever it goes, and a few at the street lamps. Who flies where is decided here, how they fly in fly.ts.
// While somebody writes the three have nothing to circle, so each sits down on a spot of its own on the wall behind her (seats.ts), and when she goes on they follow one after the other.
import { Group } from 'three'
import { noise } from '../../../audio/noise'
import type { Ink } from '../../../render/ink'
import { sheetOf } from '../paper'
import { Flock } from './flock'
import { behind, Flyer, type Clear, type P3 } from './fly'
import { SMALL } from './kinds'
import { mothMaterial } from './look'
import { seek, type Seat, type Wall } from './seats'

/** What is around right now. All places are in the world */
export interface Around {
  /** our lantern, or null while nobody carries one */
  lantern: P3 | null; face: P3
  /** the front of the houses here, and level out of it towards us */
  wall: P3; out: P3; ground: number
  /** street lamps that are lit, each with a name of its own that never changes */
  lamps: { id: string; p: P3 }[]
  /** where we look from. Only lamps near it get moths */
  eye: P3; calm: number
  /** the wall behind whoever writes, and a name for it that never changes. null: nobody writes, or there's no wall */
  nook: { id: string; wall: () => Wall } | null
  /** how many dots a metre has on the screen, one metre in front of us */
  dots: number
}
/** how many moths there are at most, and how far away a street lamp may be to get its own */
const MOST = 26, NEAR = 30
const GLASS = 0.15, STILL: P3 = { x: 0, y: 0, z: 0 }
/** the same name always gets the same number, 0..1 */
const dice = (id: string, n: number): number => { let h = 2166136261 ^ n; for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619) } h ^= h >>> 13; h = Math.imul(h, 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }
const apart = (a: P3, b: P3): number => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)

export class LampMoths {
  /** two drawings: the few that are big enough on the screen to see their fur, and all the others */
  readonly mesh = new Group()
  private near: Flock; private far: Flock; private own: Flyer[]; private street = new Map<string, Flyer[]>(); private last: P3 | null = null; private carried: P3 = { x: 0, y: 0, z: 0 }; private still = 0
  /** what nobody flies in front of right now (game/feel.ts) */
  clear: Clear[] = []
  /** where the three sit down now, every wall that has been asked already, and the one that is being asked */
  private nook = ''; private seats = new Map<string, Seat[]>(); private asks: Generator<void, Seat[]> | null = null
  constructor(ink: Ink) {
    const mat = mothMaterial(ink, sheetOf('moth', [196, 186, 170])); this.near = new Flock(mat, MOST); this.far = new Flock(mat, MOST, 'far'); this.mesh.add(this.near.mesh, this.far.mesh)
    this.own = [[0, 0.36, 0.31], [1, 0.3, 0.62], [2, 0.25, 0.87]].map(([k, span, seed]) => new Flyer(SMALL[k!]!, span!, seed!))
  }
  /** The moth that is nearest to this place, how far it is and where it's going. For somebody who flinches */
  nearest(p: P3): { moth: Flyer; far: number } | null { let best: { moth: Flyer; far: number } | null = null; for (const m of this.own) { const far = m.far(p); if (m.size && (!best || far < best.far)) best = { moth: m, far } } return best }

  /** Everybody gets a seat, or when somebody has stopped writing everybody leaves theirs. One after the other, because nobody does anything at the same moment as somebody else */
  private rest(a: Around): void {
    const id = a.nook?.id ?? '', after = (i: number): number => 0.3 + (0.7 + 0.5 * Math.random()) * i
    if (id !== this.nook) {
      this.nook = id; this.asks = null; const wall = a.nook && !this.seats.has(id) ? a.nook.wall() : null
      if (wall) { // (never on a word)
        const free = (x: number, y: number): boolean => wall.free(x, y) && !this.clear.some(q => q.half !== undefined && Math.abs(q.y - wall.at.y - y) < q.r + 0.22 && Math.abs((q.x - wall.at.x) * wall.right.x + (q.z - wall.at.z) * wall.right.z - x) < q.half + 0.25)
        this.asks = seek({ ...wall, free }, this.own.length, n => dice(id, n)); this.own.forEach((m, i) => m.sit(null, after(i))); return
      }
      const known = this.seats.get(id) ?? []; this.own.forEach((m, i) => m.sit(known[i] ?? null, after(i)))
    }
    const got = this.asks?.next(); if (got?.done) { this.asks = null; this.seats.set(id, got.value); this.own.forEach((m, i) => m.sit(got.value[i] ?? null, 0.2 + after(i))) }
  }

  update(dt: number, a: Around): void {
    dt = Math.min(dt, 0.1); const all: Flyer[] = []; this.rest(a)
    if (a.lantern) {
      // how fast the lantern is carried, without its swinging
      const L = a.lantern, far = this.last ? apart(L, this.last) : 99, k = Math.min(1, dt * 7); if (far > 2.5) { this.carried = { x: 0, y: 0, z: 0 }; if (far > 9) this.own.forEach((m, i) => this.arrive(m, L, a, i)) } // (a few metres they fly by themselves)
      else if (dt > 0) for (const q of ['x', 'y', 'z'] as const) this.carried[q] += (Math.max(-9, Math.min(9, (L[q] - this.last![q]) / dt)) - this.carried[q]) * k
      this.last = { x: L.x, y: L.y, z: L.z }; const air = { lamp: L, glass: GLASS, carried: this.carried, wall: { x: a.wall.x + a.out.x * 0.3, y: 0, z: a.wall.z + a.out.z * 0.3 }, out: a.out, ground: a.ground, face: a.face, calm: a.calm, clear: this.clear, others: this.own }
      this.own.forEach((m, i) => { if (m.doing === 'flies' && m.far(L) > 5.5 && m.fades(dt)) this.arrive(m, L, a, i); m.fly(dt, air); m.deep = behind(m, air) * (1 - m.sits); all.push(m) }) // (whoever sits is on the wall, not behind it)
    } else this.last = null
    const near = a.lamps.map(l => ({ l, d: apart(l.p, a.eye) })).filter(q => q.d < NEAR).sort((p, q) => p.d - q.d), here = new Set<string>()
    for (const { l } of near) {
      const some = dice(l.id, 1), n = some < 0.3 ? 0 : some < 0.62 ? 1 : some < 0.86 ? 2 : 3; if (!n || all.length + n > MOST) continue; here.add(l.id)
      let own = this.street.get(l.id); if (!own) { own = Array.from({ length: n }, (_, i) => { const m = new Flyer(SMALL[Math.floor(dice(l.id, 10 + i) * 3)]!, 0.2 + 0.12 * dice(l.id, 20 + i), dice(l.id, 30 + i)); this.arrive(m, l.p, a, i); return m }); this.street.set(l.id, own) }
      const air = { lamp: l.p, glass: GLASS, carried: STILL, wall: { x: l.p.x - a.out.x * 0.55, y: 0, z: l.p.z - a.out.z * 0.55 }, out: a.out, ground: l.p.y - 2.4, clear: this.clear, others: own }; for (const m of own) { m.fly(dt, air); m.deep = behind(m, air); all.push(m) }
    }
    for (const id of this.street.keys()) if (!here.has(id)) this.street.delete(id)
    this.still -= dt; for (const m of this.own) if (m.bumped !== m.heard) { m.heard = m.bumped; if (this.still < 0) { this.still = 0.7; noise('moth', { at: m, size: m.size * 0.6 }) } } // a small one knocks on the glass
    const big = (m: Flyer): boolean => (m.size * a.dots) / Math.max(apart(m, a.eye), 0.1) > 30; this.near.show(all.filter(big)); this.far.show(all.filter(m => !big(m)))
  }
  /** a new one comes down out of the dark */
  private arrive(m: Flyer, lamp: P3, a: Around, i: number): void { const side = (i % 2 ? 1 : -1) * (1.6 + 0.7 * i); m.from({ x: lamp.x + a.out.z * side + a.out.x * 0.7, y: lamp.y + 2.6 + 0.5 * i, z: lamp.z - a.out.x * side + a.out.z * 0.7 }, lamp) }
}
