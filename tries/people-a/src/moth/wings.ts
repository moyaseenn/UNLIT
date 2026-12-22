/**
 * The shapes of wings. Every shape is a real moth's, chosen so that no two
 * kinds you meet in the street have the same black outline.
 *
 * A wing is drawn as you'd see it in a museum drawer: the right side only, the
 * body at x = 0, the head up. Three lines go round it. The front runs from the
 * shoulder to the tip, the edge from the tip to the far corner, the back from
 * there home to the body.
 *
 * Inside, every spot has two numbers: how far out it is (0 at the body, 1 at
 * the edge) and how far round (0 at the front, 1 at the back). Bands, spots
 * and lines are painted with those two, so they always follow the wing.
 */
import { along, beside, evenly, mix, through, type P2 } from './curve'

export interface Outline { front: P2[]; edge: P2[]; back: P2[]; teeth?: Teeth; /** no corner at the tip and at the back */ soft?: boolean }
/** A row of bites or lobes along the edge. A negative depth makes round lobes, a positive one makes points. */
interface Teeth { n: number; deep: number; uneven?: number }

export type Side = 'fore' | 'hind'
export type Cut = Record<Side, Outline>

const STEPS = 64

/** One curve round the whole wing, cut into its three lines again. */
function around(o: Outline): [P2[], P2[], P2[]] {
  const pts = [...o.front, ...o.edge.slice(1), ...o.back.slice(1)], fine = through(pts, 600)
  const near = (p: P2): number => fine.reduce((best, q, i) => Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(fine[best]![0] - p[0], fine[best]![1] - p[1]) ? i : best, 0)
  const a = near(o.edge[0]!), b = near(o.back[0]!)
  return [evenly(fine.slice(0, a + 1), STEPS), evenly(fine.slice(a, b + 1), STEPS * 2), evenly(fine.slice(b), STEPS)]
}

export class Wing {
  readonly front: P2[]; readonly edge: P2[]; readonly back: P2[]
  /** all the way round, for the brush and for the scissors */
  readonly border: P2[]
  constructor(o: Outline) {
    const all = o.soft ? around(o) : null, t = o.teeth
    this.front = all?.[0] ?? through(o.front, STEPS); this.back = all?.[2] ?? through(o.back, STEPS)
    const plain = all?.[1] ?? through(o.edge, STEPS * 2)
    this.edge = !t ? plain : plain.map((p, i) => {
      const u = i / (plain.length - 1), k = u * t.n, f = k - Math.floor(k), n = beside(plain, i)
      const own = 1 + (t.uneven ?? 0.25) * Math.sin(Math.floor(k) * 2.4 + 1), ends = Math.min(1, Math.min(u, 1 - u) * t.n * 1.2)
      const d = (t.deep > 0 ? Math.sin(f * Math.PI) * t.deep : (1 - Math.pow(Math.sin(f * Math.PI), 0.6)) * -t.deep) * own * ends
      return [p[0] + -n[0] * d, p[1] + -n[1] * d] as P2
    })
    this.border = [...this.front, ...this.edge.slice(1), ...this.back.slice(1)]
  }
  /** The spot that is `out` of the way from body to edge and `round` of the way from front to back. */
  at(out: number, round: number): P2 {
    const f = along(this.front, out), b = along(this.back, 1 - out), e = along(this.edge, round), tip = this.front[STEPS]!, far = this.back[0]!
    const s = (k: 0 | 1): number => mix(f[k], b[k], round) + out * (e[k] - mix(tip[k], far[k], round))
    return [s(0), s(1)]
  }
  /** The wing as a net of points, a little bigger than the wing itself so there's room for the line around it. */
  net(out: number, round: number, room: number): { p: P2; out: number; round: number }[][] {
    const grown = new Wing({ front: this.front, edge: this.edge, back: this.back })
    const push = (line: P2[]): P2[] => { const soft = evenly(line, 16); return evenly(soft.map((p, i) => { const n = beside(soft, i); return [p[0] + n[0] * room, p[1] + n[1] * room] as P2 }), STEPS) }
    const f = push(this.front), e = push(this.edge), b = push(this.back)
    // where two lines meet, both have moved: they share the corner between them
    const meet = (a: P2[], c: P2[]): void => { const p = a[a.length - 1]!, q = c[0]!, m: P2 = [p[0] + q[0] - (a === f ? this.front[STEPS]![0] : this.back[0]![0]), p[1] + q[1] - (a === f ? this.front[STEPS]![1] : this.back[0]![1])]; a[a.length - 1] = m; c[0] = m }
    meet(f, e); meet(e, b)
    Object.assign(grown, { front: f, edge: evenly(e, STEPS * 2), back: b })
    return Array.from({ length: out + 1 }, (_, i) => Array.from({ length: round + 1 }, (_, j) => ({ p: grown.at(i / out, j / round), out: i / out, round: j / round })))
  }
}

const o = (front: P2[], edge: P2[], back: P2[], teeth?: Teeth): Outline => ({ front, edge: [front[front.length - 1]!, ...edge], back: [edge[edge.length - 1]!, ...back], ...(teeth ? { teeth } : {}) })
const soft = (...a: Parameters<typeof o>): Outline => ({ ...o(...a), soft: true })
const F: P2 = [0.05, 0.17], FB: P2 = [0.05, -0.03], H: P2 = [0.05, 0.05], HB: P2 = [0.04, -0.24]

export const CUTS = {
  /** hook-tip: the front edge bends over at the end like a beak */
  hook: {
    fore: o([F, [0.26, 0.36], [0.56, 0.52], [0.86, 0.55], [1.04, 0.42], [1.07, 0.24]], [[0.93, 0.24], [0.86, 0.10], [0.85, -0.08], [0.76, -0.24]], [[0.46, -0.14], [0.2, -0.06], FB]),
    hind: soft([H, [0.32, 0.04], [0.60, -0.08]], [[0.72, -0.28], [0.62, -0.52], [0.40, -0.62]], [[0.2, -0.5], HB]),
  },
  /** hawk moth: narrow wings swept back, made for speed */
  hawk: {
    fore: o([F, [0.36, 0.33], [0.74, 0.42], [1.14, 0.40]], [[0.98, 0.20], [0.76, 0.0], [0.56, -0.14]], [[0.42, -0.05], [0.2, -0.05], FB]),
    hind: soft([H, [0.26, -0.02], [0.50, -0.14]], [[0.47, -0.27], [0.34, -0.36]], [[0.18, -0.34], HB]),
  },
  /** atlas: enormous, and the tip looks like the head of a snake */
  atlas: {
    fore: o([F, [0.22, 0.42], [0.50, 0.63], [0.82, 0.66], [1.06, 0.58], [1.16, 0.42], [1.10, 0.28]], [[0.94, 0.30], [0.84, 0.16], [0.82, -0.04], [0.80, -0.22]], [[0.44, -0.12], [0.2, -0.06], FB]),
    hind: soft([H, [0.36, 0.04], [0.68, -0.10]], [[0.80, -0.34], [0.72, -0.60], [0.44, -0.80]], [[0.22, -0.60], HB]),
  },
  /** plume moth: two feathers, straight out. A cross, or a big T */
  plume: {
    fore: o([F, [0.36, 0.25], [0.72, 0.33], [1.06, 0.40], [1.20, 0.38]], [[1.14, 0.31], [0.92, 0.255], [0.70, 0.215], [0.92, 0.215], [1.10, 0.20], [1.12, 0.14], [0.94, 0.11]], [[0.62, 0.10], [0.34, 0.06], [0.05, 0.04]]),
    hind: o([H, [0.30, 0.03], [0.62, 0.0], [0.86, -0.06]], [[0.84, -0.11], [0.62, -0.09], [0.40, -0.075], [0.60, -0.14], [0.78, -0.24], [0.72, -0.28], [0.52, -0.22], [0.32, -0.13], [0.44, -0.24], [0.54, -0.36], [0.46, -0.39]], [[0.32, -0.30], [0.18, -0.20], [0.04, -0.12]]),
  },
  /** luna: two long tails that turn once on their way down */
  luna: {
    fore: soft([F, [0.24, 0.40], [0.52, 0.58], [0.84, 0.58], [0.98, 0.50]], [[0.90, 0.28], [0.80, 0.06], [0.72, -0.14]], [[0.42, -0.10], [0.2, -0.06], FB]),
    hind: soft([H, [0.32, 0.04], [0.58, -0.10]], [[0.62, -0.30], [0.50, -0.50], [0.44, -0.74], [0.50, -0.98], [0.56, -1.16], [0.44, -1.24], [0.34, -1.08], [0.30, -0.82], [0.28, -0.56]], [[0.16, -0.44], HB]),
  },
  /** tiger moth: a broad, blunt triangle, and a very fat body */
  tiger: {
    fore: soft([F, [0.28, 0.38], [0.60, 0.50], [0.86, 0.46]], [[0.92, 0.24], [0.86, 0.0], [0.70, -0.20]], [[0.42, -0.14], [0.2, -0.07], FB]),
    hind: soft([H, [0.32, 0.03], [0.58, -0.10]], [[0.68, -0.32], [0.58, -0.54], [0.36, -0.60]], [[0.18, -0.48], HB]),
  },
  /** emperor: four round wings, nearly the same */
  emperor: {
    fore: soft([F, [0.20, 0.44], [0.48, 0.64], [0.78, 0.64], [0.94, 0.48]], [[0.94, 0.24], [0.84, 0.0], [0.68, -0.14]], [[0.42, -0.08], [0.2, -0.04], FB]),
    hind: soft([H, [0.32, 0.06], [0.60, -0.02]], [[0.78, -0.22], [0.76, -0.50], [0.56, -0.70], [0.34, -0.68]], [[0.16, -0.50], HB]),
  },
  /** Morgan's hawk moth: wings like the arms of a scale, very long and very thin */
  albatross: {
    fore: o([F, [0.40, 0.26], [0.84, 0.30], [1.36, 0.22]], [[1.18, 0.10], [0.86, 0.0], [0.58, -0.08]], [[0.40, -0.04], [0.2, -0.05], FB]),
    hind: soft([H, [0.28, -0.03], [0.56, -0.14]], [[0.50, -0.24], [0.32, -0.32]], [[0.16, -0.32], HB]),
  },
  /** burnet: slim wings with round ends, like four paddles */
  burnet: {
    fore: soft([F, [0.32, 0.30], [0.62, 0.40], [0.86, 0.42]], [[1.0, 0.34], [0.98, 0.20], [0.84, 0.10]], [[0.52, 0.02], [0.24, -0.03], FB]),
    hind: soft([H, [0.26, -0.01], [0.52, -0.12]], [[0.66, -0.24], [0.62, -0.38], [0.46, -0.40]], [[0.22, -0.32], HB]),
  },
  /** clearwing: narrow panes with nothing painted on them */
  clear: {
    fore: soft([F, [0.34, 0.32], [0.68, 0.42], [0.96, 0.40]], [[0.98, 0.29], [0.86, 0.20]], [[0.56, 0.12], [0.26, 0.02], FB]),
    hind: soft([H, [0.28, 0.04], [0.54, -0.02], [0.66, -0.12]], [[0.60, -0.24], [0.42, -0.28]], [[0.2, -0.24], [0.04, -0.18]]),
  },
  /** hummingbird hawk moth: short wings on something that looks like a bird */
  humming: {
    fore: o([F, [0.28, 0.40], [0.56, 0.56], [0.84, 0.62]], [[0.80, 0.42], [0.64, 0.20], [0.48, 0.06]], [[0.34, 0.06], [0.2, 0.0], FB]),
    hind: soft([H, [0.22, 0.04], [0.42, -0.02]], [[0.46, -0.14], [0.36, -0.26]], [[0.2, -0.24], [0.04, -0.16]]),
  },
  /** angle shades: wings that look folded and torn in steps */
  steps: {
    fore: o([F, [0.24, 0.36], [0.54, 0.46], [0.80, 0.40], [0.96, 0.44]], [[0.90, 0.28], [0.98, 0.16], [0.84, 0.10], [0.86, -0.04], [0.72, -0.08], [0.70, -0.24]], [[0.42, -0.20], [0.2, -0.06], FB]),
    hind: soft([H, [0.32, 0.02], [0.60, -0.14]], [[0.56, -0.28], [0.64, -0.38], [0.48, -0.42], [0.46, -0.56], [0.32, -0.54]], [[0.16, -0.44], HB]),
  },
  /** silver Y: a sharp arrowhead with ruffled fans behind it */
  arrow: {
    fore: o([F, [0.26, 0.30], [0.56, 0.38], [0.92, 0.40]], [[0.84, 0.16], [0.72, -0.10], [0.62, -0.32]], [[0.44, -0.16], [0.2, -0.07], FB], { n: 5, deep: 0.022 }),
    hind: o([H, [0.32, 0.0], [0.56, -0.14]], [[0.60, -0.34], [0.46, -0.54], [0.28, -0.56]], [[0.14, -0.44], HB], { n: 4, deep: 0.045 }),
  },
  /** sunset moth: a kite above, and three streamers on each side */
  stream: {
    fore: o([F, [0.24, 0.42], [0.54, 0.66], [0.88, 0.78]], [[0.82, 0.46], [0.72, 0.14], [0.62, -0.12]], [[0.36, -0.08], [0.2, -0.06], FB]),
    hind: o([H, [0.32, 0.02], [0.56, -0.12]], [[0.72, -0.36], [0.90, -0.60], [0.70, -0.56], [0.62, -0.60], [0.70, -0.88], [0.50, -0.70], [0.42, -0.72], [0.42, -0.96], [0.28, -0.66]], [[0.14, -0.46], HB]),
  },
  /** what is behind looks exactly like what is in front */
  mirror: {
    fore: soft([[0.05, 0.14], [0.22, 0.44], [0.48, 0.66], [0.80, 0.72]], [[0.86, 0.50], [0.74, 0.30], [0.56, 0.14]], [[0.36, 0.05], [0.2, 0.01], [0.05, 0.0]]),
    hind: soft([[0.05, -0.02], [0.2, -0.03], [0.36, -0.07], [0.56, -0.16]], [[0.74, -0.32], [0.86, -0.52], [0.80, -0.74]], [[0.48, -0.68], [0.22, -0.46], [0.05, -0.16]]),
  },
  /** two sails, standing up. Taller than it is wide */
  sail: {
    fore: soft([F, [0.10, 0.52], [0.24, 0.86], [0.46, 1.08]], [[0.60, 0.86], [0.62, 0.50], [0.52, 0.18], [0.40, -0.04]], [[0.28, -0.02], [0.16, -0.02], FB]),
    hind: soft([H, [0.2, 0.03], [0.38, -0.05]], [[0.46, -0.22], [0.40, -0.42], [0.24, -0.50]], [[0.12, -0.40], [0.04, -0.2]]),
  },
  /** bent in the middle, like a door on the wrong hinge */
  gull: {
    fore: o([F, [0.22, 0.46], [0.42, 0.64], [0.62, 0.56], [0.86, 0.32], [1.08, 0.02]], [[0.98, -0.10], [0.80, 0.0], [0.62, 0.06]], [[0.44, 0.10], [0.22, -0.02], FB]),
    hind: soft([H, [0.28, 0.03], [0.48, -0.08]], [[0.56, -0.26], [0.44, -0.46], [0.28, -0.50]], [[0.14, -0.40], HB]),
  },
  /** herald: points all along the edge, as if somebody had counted them */
  points: {
    fore: o([F, [0.24, 0.40], [0.56, 0.54], [0.90, 0.54]], [[0.94, 0.30], [0.86, 0.04], [0.70, -0.20]], [[0.42, -0.14], [0.2, -0.06], FB], { n: 6, deep: 0.085, uneven: 0.1 }),
    hind: o([H, [0.32, 0.03], [0.62, -0.08]], [[0.74, -0.30], [0.64, -0.56], [0.38, -0.66]], [[0.18, -0.50], HB], { n: 5, deep: 0.080, uneven: 0.1 }),
  },
  /** ghost moth: two pairs of the same long wing, with a wide gap between them */
  gap: {
    fore: soft([[0.05, 0.22], [0.30, 0.46], [0.62, 0.62], [0.96, 0.64]], [[1.02, 0.52], [0.88, 0.38]], [[0.58, 0.28], [0.28, 0.16], [0.05, 0.10]]),
    hind: soft([[0.05, -0.10], [0.28, -0.16], [0.58, -0.28], [0.84, -0.42]], [[0.94, -0.54], [0.84, -0.62]], [[0.54, -0.54], [0.26, -0.38], [0.04, -0.22]]),
  },
  /** lappet: a luggage tag, corners cut off, with the hole for the string */
  tag: {
    fore: soft([F, [0.30, 0.36], [0.62, 0.50], [0.86, 0.56]], [[1.02, 0.46], [1.05, 0.24], [0.94, 0.10]], [[0.62, -0.04], [0.30, -0.12], FB]),
    hind: soft([H, [0.28, -0.04], [0.52, -0.18]], [[0.58, -0.36], [0.46, -0.52], [0.28, -0.54]], [[0.14, -0.44], HB]),
  },
  /** the little brown one that comes out of the cupboard */
  plain: {
    fore: soft([F, [0.26, 0.30], [0.54, 0.36], [0.78, 0.30]], [[0.80, 0.12], [0.70, -0.06], [0.54, -0.18]], [[0.36, -0.10], [0.2, -0.05], FB]),
    hind: soft([H, [0.26, 0.0], [0.48, -0.12]], [[0.52, -0.28], [0.42, -0.42], [0.26, -0.46]], [[0.14, -0.38], HB]),
  },
  /** Comma's own: ragged all round, like the butterfly he has his name from */
  ragged: {
    fore: o([F, [0.16, 0.42], [0.42, 0.60], [0.70, 0.58], [0.84, 0.46]], [[0.76, 0.34], [0.80, 0.22], [0.66, 0.12], [0.70, -0.04], [0.58, -0.14]], [[0.38, -0.10], [0.2, -0.05], FB]),
    hind: soft([H, [0.28, 0.04], [0.54, -0.04]], [[0.64, -0.18], [0.54, -0.28], [0.60, -0.44], [0.44, -0.46], [0.40, -0.60], [0.26, -0.54]], [[0.14, -0.40], HB]),
  },
} satisfies Record<string, Cut>
export type CutName = keyof typeof CUTS

/** A spot in the middle of nowhere for people who want a wing without a body. */
export const wingsOf = (cut: CutName): Record<Side, Wing> => ({ fore: new Wing(CUTS[cut].fore), hind: new Wing(CUTS[cut].hind) })
