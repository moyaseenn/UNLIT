// How somebody stands while nothing happens, and what their hands do then. Everybody has three ways of their own and goes from one to the next every ten or fifteen seconds:
// whose back hurts has a hand on it, round people fold their hands over the belly, whoever wears an apron wipes their hands on it. So an arm is only stretched out when somebody really shows us something.
// Where a hand goes is said on our girl's resting body (x ahead, y up from the street) and fitted to whoever it is. z is how far out it is on its own side, less than 0 is over on the other side.
import { type V3 } from '../flesh'
import { dice, moment } from '../gull/acts'
import type { Hold } from '../hand'

/** A hand that rests somewhere: its wrist, which way the elbow points, how it's closed, where its palm looks. In `Stand` z is to their right, as everywhere */
export interface Rest { at: V3; elbow: V3; hold: Hold; palm: V3 }
/** right and left (null: it hangs), and how the body stands with it, in degrees: bent forward, leaning to their right, turned to their right, nose up, head tilted to their right */
export interface Stand { hands: [Rest | null, Rest | null]; lean: number; aside: number; twist: number; nod: number; tilt: number }
/** what counts for how they stand */
export interface Who { seed: number; kid: boolean; /** 0 young .. 1 very old */ old: number; /** 0 thin .. 1 very round */ weight: number; apron: boolean; shawl: boolean; hat: boolean; /** their left hand has a cane, a lantern or a book in it */ busy: boolean }

type Way = 'hips' | 'hip' | 'belt' | 'crossed' | 'belly' | 'round' | 'front' | 'shawl' | 'lapels' | 'shy' | 'back' | 'wipe' | 'rub' | 'cane' | 'hang'
type Body = Partial<Omit<Stand, 'hands'>>
const FIST: Hold = { closed: 0.95, r: 0.004 }, LOOSE: Hold = { closed: 0.35 }, FLAT: Hold = { closed: 0.22, flat: 0.3 }
const rest = (at: V3, elbow: V3, hold: Hold, palm: V3): Rest => ({ at, elbow, hold, palm })

const HIP = rest([0, 0.63, 0.198], [-0.35, 0.05, 1], FIST, [-0.7, -0.3, -0.6])
/** What every way looks like after x seconds: their right hand, their left one, the rest of them */
const WAYS: Record<Way, (x: number) => [Rest | null, Rest | null, Body]> = {
  hang: () => [null, null, {}],
  hips: () => [HIP, HIP, { lean: -3, nod: 2 }],
  hip: () => [HIP, null, { aside: -2.5, tilt: 3 }],
  belt: () => { const h = rest([0.105, 0.578, 0.135], [-0.5, 0.05, 1], { closed: 0.6 }, [-1, 0, -0.3]); return [h, h, { lean: -3.5 }] },
  crossed: () => [rest([0.15, 0.69, -0.012], [-0.15, -1, 0.6], LOOSE, [-1, 0, 0]), rest([0.2, 0.728, -0.014], [-0.1, -0.9, 0.7], FLAT, [-1, -0.2, 0]), { lean: -2, tilt: -3 }],
  belly: () => [rest([0.165, 0.628, 0.045], [-0.5, -0.3, 1], LOOSE, [-1, 0, 0]), rest([0.187, 0.642, 0.042], [-0.5, -0.3, 1], LOOSE, [-1, 0, 0]), { lean: -4 }],
  round: () => { const h = rest([0.122, 0.672, 0.106], [-0.55, -0.35, 1], FLAT, [-0.8, -0.35, -0.5]); return [h, h, { lean: -4, nod: 1 }] }, // a hand on each side of it, elbows out
  front: () => [rest([0.15, 0.576, 0.032], [-0.6, -0.4, 0.8], { closed: 0.5 }, [-1, 0, 0]), rest([0.172, 0.584, 0.03], [-0.6, -0.4, 0.8], { closed: 0.5 }, [-1, 0, 0]), { lean: 1 }],
  shawl: () => [rest([0.15, 0.768, 0.034], [-0.1, -1, 0.6], FIST, [-1, 0, 0]), rest([0.16, 0.636, 0.03], [-0.5, -0.35, 1], LOOSE, [-1, 0, 0]), { lean: 3, nod: 2, tilt: 3 }],
  lapels: () => { const h = rest([0.138, 0.748, 0.086], [-0.25, -0.75, 0.75], FIST, [-1, 0, -0.3]); return [h, h, { lean: -4, nod: 2 }] },
  shy: () => [null, rest([0.135, 0.662, -0.075], [-0.1, -1, 0.5], { closed: 0.55 }, [-1, 0, -0.3]), { lean: 2, twist: 6, tilt: 5 }],
  back: x => { const up = x % 8 > 5.6 ? 1 : 0, h = rest([-0.135, 0.615, 0.078], [-0.55, 0.1, 1], LOOSE, [1, 0, 0]); return [h, up ? h : null, up ? { lean: -9, nod: 7 } : { lean: 6, nod: 3 }] }, // every now and then they straighten up with both hands on it
  wipe: x => { const on = x % 6 < 2.7, go = Math.sin(x * 11), h = (k: 1 | -1): Rest => (on ? rest([0.178 + 0.006 * k, 0.6 + 0.02 * k * go, 0.036], [-0.4, -0.4, 0.95], { closed: 0.4 }, [-0.5, 0, -1]) : rest([0.155, 0.582, 0.078], [-0.5, -0.2, 1], LOOSE, [-1, 0, 0])); return [h(1), h(-1), on ? { lean: 4, nod: -4 } : { lean: 1 }] },
  rub: x => { const on = x % 4 < 2.2, go = on ? Math.sin(x * 13) : 0, h = (k: 1 | -1): Rest => rest([0.19 + 0.018 * k * go, 0.695, 0.034], [-0.3, -0.7, 0.85], FLAT, [0, 0.1, -1]); return [h(1), h(-1), { lean: 5 }] },
  cane: () => [rest([0.215, 0.6, 0.012], [-0.5, -0.4, 0.8], { closed: 0.55 }, [0, -1, 0]), null, { lean: 4, nod: 3 }],
}
/** What they do for a moment, always with the hand that's further from us, so no face is ever covered: rub the neck, scratch the head, push the hat straight */
const HABITS = {
  neck: (x: number): [Rest, Body] => [rest([-0.07, 0.9 + 0.01 * Math.sin(x * 9), 0.128], [0.3, 0.35, 1], LOOSE, [0.3, 0, -1]), { nod: -4, tilt: -6 }],
  scratch: (x: number): [Rest, Body] => [rest([-0.045, 1.045 + 0.008 * Math.sin(x * 21), 0.158 + 0.006 * Math.cos(x * 21)], [0.25, 0.1, 1], { closed: 0.55 }, [0, -0.3, -1]), { nod: -3, tilt: -7 }],
  hat: (): [Rest, Body] => [rest([0.085, 1.03, 0.222], [0.1, -0.35, 1], { closed: 0.55 }, [-0.45, 0.1, -1]), { nod: 3 }], // the thumb under its edge, the fingers in front of it
}
/** On the way from one place to the next a hand first comes out beside them, so it never goes through a belly */
const BESIDE = rest([0.12, 0.585, 0.24], [-0.6, -0.4, 0.8], LOOSE, [-0.6, 0, -1])

export class Stance {
  private ways: Way[]; private left: boolean
  constructor(private who: Who) {
    const { kid, old, weight, apron, shawl, busy, seed } = who, stout = weight > 0.6, likes: [Way, number][] = busy
      ? [['hip', 3], ['back', old * 6], ['cane', old * 5], ['hang', 1.5]]
      : [['hips', kid ? 3 : 2 - old], ['hip', 2], ['belt', kid || old > 0.5 ? 0 : 1.6], ['crossed', stout || old > 0.5 ? 0 : 2.4], [stout && !apron ? 'round' : 'belly', stout ? 5 : old * 2], ['front', 0.8 + old], ['shawl', shawl ? 5 : old * 1.5], ['lapels', kid || shawl || apron ? 0 : 1 + weight], ['shy', kid ? 3 : 0.8 - old], ['back', old * 5], ['wipe', apron ? 6 : 0], ['hang', kid ? 1.5 : 0.4]]
    this.ways = [0, 1, 2].map(i => { const sum = likes.reduce((a, [, k]) => a + Math.max(0, k), 0); let x = dice(seed, 90 + i) * sum; const j = likes.findIndex(([, k]) => (x -= Math.max(0, k)) < 0); return likes.splice(j < 0 ? 0 : j, 1)[0]![0] })
    this.left = !busy && dice(seed, 93) < 0.5
  }
  private wayAt(n: number): Way { const x = dice(n, 94 + this.who.seed); return this.ways[x < 0.55 ? 0 : x < 0.8 ? 1 : 2]! }

  /** How they stand t seconds after they were born. cold: it's dark and nobody comes. far: which hand is further away from us, 0 the right one */
  now(t: number, far: 0 | 1, cold = false): Stand {
    const { seed, busy, hat } = this.who, idea = moment(t, 13, 95 + seed), x = t - idea.from, way = cold ? COLD[Math.floor(dice(seed, 96) * COLD.length)]! : this.wayAt(idea.n), was = cold ? way : this.wayAt(idea.n - 1), swap = this.left && way !== 'cane'
    const [a, b, body] = WAYS[way](x), hands: (Rest | null)[] = swap ? [b, a] : [a, b], o: Stand = { hands: [null, null], lean: 0, aside: 0, twist: 0, nod: 0, tilt: 0 }, add = (q: Body, k: number): void => { o.lean += q.lean ?? 0; o.nod += q.nod ?? 0; o.aside += (q.aside ?? 0) * k; o.twist += (q.twist ?? 0) * k; o.tilt += (q.tilt ?? 0) * k }
    add(body, swap ? -1 : 1); if (way !== was && x < 0.3) hands.forEach((h, i) => { if (h) hands[i] = BESIDE })
    // something small in between, and never twice the same way
    const m = moment(t, 21, 97 + seed), y = t - m.from, s = busy ? 0 : far; if (!cold && y < 2.3 && x > 1.5 && (!busy || far === 0)) { const kind = hat ? 'hat' : dice(m.n, 98 + seed) < 0.5 ? 'neck' : 'scratch', [h, q] = HABITS[kind](y); if (kind !== 'hat' || y < 1.4) { hands[s] = y < 0.22 ? BESIDE : h; add(q, s ? -1 : 1) } }
    o.hands = [side(hands[0]!, 1), side(hands[1]!, -1)]; return o
  }

  /** What their hands do while they talk: they stand as they stand, and every few words one of them, or both, goes up with an open palm and beats time. Some people talk with their hands more than others */
  talk(t: number, stand: Stand): Stand {
    const { seed, busy } = this.who, m = moment(t, 2.9, 99 + seed), x = t - m.from, much = 0.35 + 0.5 * dice(seed, 100), kind = dice(m.n, 101 + seed) / much; if (kind > 1 || x > Math.min(2.3, m.to - m.from - 0.45)) return stand
    const beat = 0.016 * Math.max(0, Math.sin(x * 13)) - 0.02 * Math.min(1, x), h = rest([0.205, 0.7 - beat, 0.165], [-0.45, -0.75, 0.6], { closed: 0.16, flat: 0.45 }, [0.35, 1, -0.25]), right = kind < 0.75, left = !busy && (kind < 0.25 || kind >= 0.75)
    return { ...stand, hands: [right ? side(h, 1) : stand.hands[0], left ? side(h, -1) : stand.hands[1]], lean: stand.lean + 2.5, nod: stand.nod - 2.2 * Math.max(0, Math.sin(x * 13)) }
  }
}
/** in the cold: hands rubbed together, a shawl held shut, arms crossed */
const COLD: Way[] = ['rub', 'shawl', 'crossed']
const side = (r: Rest | null, z: 1 | -1): Rest | null => r && { ...r, at: [r.at[0], r.at[1], r.at[2] * z], elbow: [r.elbow[0], r.elbow[1], r.elbow[2] * z], palm: [r.palm[0], r.palm[1], r.palm[2] * z] }
