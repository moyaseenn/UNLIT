// Our own plants, as they lie on the painted layer `leaf` (5 x 1.25 m, 204.8 dots a metre). A harbour by the sea: tough things that live on salt and stone.
// Every leaf lies flat and straight, its foot on the left, its tip on the right: a middle line and a few cuts across it.
// The painter (tools/paint/leaves.ts) fills exactly these outlines, and the plants (world/plants.ts) bend exactly these strips. That is why the black border always sits on the edge of the shape, and why nothing is ever cut out: the shape is the outline.
export type Cut = readonly [t: number, up: number, down: number]
/** blade: shore grass. dry: a dead one. ear: grass with seeds. spoon: a thick salty leaf. vine: what climbs. small: a bush. coin: round like a saucer, grows in cracks. stalk: only a part of the picture of another one. */
export type LeafKind = 'blade' | 'dry' | 'ear' | 'stalk' | 'spoon' | 'vine' | 'small' | 'coin'
export interface LeafDef {
  kind: LeafKind
  /** where it lies on the layer, metres from the left and from the top: the foot of its middle line (a coin: its middle) */
  at: readonly [number, number]
  /** how long it is (a coin: its radius) */
  long: number
  /** how far along, how wide above the middle line, how wide below it (metres). The side above is the one in the light */
  cuts: readonly Cut[]
}
export const LEAVES = {
  // shore grass: widest at two fifths, stiff, a little crooked
  blade0: { kind: 'blade', at: [0.06, 0.14], long: 1.22, cuts: [[0, 0.05, 0.06], [0.2, 0.08, 0.088], [0.42, 0.104, 0.095], [0.66, 0.072, 0.082], [0.87, 0.043, 0.03], [1, 0, 0]] },
  blade1: { kind: 'blade', at: [1.36, 0.14], long: 1.1, cuts: [[0, 0.05, 0.045], [0.24, 0.08, 0.085], [0.48, 0.09, 0.096], [0.72, 0.066, 0.058], [0.9, 0.026, 0.036], [1, 0, 0]] },
  blade2: { kind: 'blade', at: [2.54, 0.14], long: 0.95, cuts: [[0, 0.046, 0.05], [0.2, 0.082, 0.078], [0.4, 0.094, 0.088], [0.64, 0.064, 0.076], [0.86, 0.036, 0.03], [1, 0, 0]] },
  blade3: { kind: 'blade', at: [0.06, 0.385], long: 0.78, cuts: [[0, 0.055, 0.05], [0.24, 0.09, 0.084], [0.5, 0.094, 0.098], [0.76, 0.05, 0.062], [1, 0, 0]] },
  dry: { kind: 'dry', at: [3.57, 0.14], long: 0.95, cuts: [[0, 0.04, 0.045], [0.26, 0.066, 0.06], [0.5, 0.07, 0.078], [0.74, 0.056, 0.044], [0.9, 0.022, 0.032], [1, 0, 0]] },
  ear: { kind: 'ear', at: [0.92, 0.385], long: 1.25, cuts: [[0, 0.024, 0.024], [0.55, 0.02, 0.02], [0.62, 0.058, 0.05], [0.76, 0.074, 0.076], [0.9, 0.05, 0.054], [1, 0, 0]] },
  stalk: { kind: 'stalk', at: [0.92, 0.385], long: 0.68, cuts: [[0, 0.024, 0.024], [1, 0.02, 0.02]] },
  // thick leaves that lie at the foot, wavy like sea kale
  spoon0: { kind: 'spoon', at: [0.06, 0.875], long: 0.85, cuts: [[0, 0.03, 0.034], [0.14, 0.05, 0.046], [0.28, 0.16, 0.135], [0.42, 0.228, 0.19], [0.56, 0.212, 0.236], [0.7, 0.232, 0.188], [0.86, 0.125, 0.15], [1, 0, 0]] },
  spoon1: { kind: 'spoon', at: [0.99, 0.8], long: 0.7, cuts: [[0, 0.026, 0.028], [0.16, 0.045, 0.05], [0.33, 0.165, 0.125], [0.51, 0.196, 0.19], [0.69, 0.158, 0.196], [0.86, 0.108, 0.088], [1, 0, 0]] },
  spoon2: { kind: 'spoon', at: [1.77, 0.76], long: 0.5, cuts: [[0, 0.024, 0.024], [0.2, 0.07, 0.062], [0.42, 0.16, 0.138], [0.64, 0.148, 0.164], [0.84, 0.094, 0.08], [1, 0, 0]] },
  // the one that climbs: a heart with two shoulders, never the same on both sides. It has no stalk, its foot sits right on the stem
  vine0: { kind: 'vine', at: [2.36, 0.88], long: 0.5, cuts: [[0, 0.05, 0.044], [0.07, 0.17, 0.15], [0.31, 0.285, 0.255], [0.47, 0.155, 0.118], [0.68, 0.17, 0.15], [1, 0, 0]] },
  vine1: { kind: 'vine', at: [2.96, 0.84], long: 0.44, cuts: [[0, 0.044, 0.04], [0.08, 0.138, 0.12], [0.33, 0.23, 0.205], [0.5, 0.128, 0.098], [0.69, 0.142, 0.118], [1, 0, 0]] },
  vine2: { kind: 'vine', at: [3.5, 0.78], long: 0.34, cuts: [[0, 0.036, 0.034], [0.09, 0.106, 0.11], [0.38, 0.162, 0.168], [0.68, 0.1, 0.092], [1, 0, 0]] },
  vine3: { kind: 'vine', at: [1.8, 1.08], long: 0.25, cuts: [[0, 0.02, 0.02], [0.4, 0.09, 0.094], [0.7, 0.064, 0.058], [1, 0, 0]] },
  small0: { kind: 'small', at: [2.26, 0.385], long: 0.3, cuts: [[0, 0.018, 0.018], [0.22, 0.066, 0.056], [0.52, 0.086, 0.084], [0.8, 0.052, 0.056], [1, 0, 0]] },
  small1: { kind: 'small', at: [2.64, 0.385], long: 0.26, cuts: [[0, 0.016, 0.018], [0.24, 0.054, 0.064], [0.54, 0.078, 0.076], [0.82, 0.046, 0.042], [1, 0, 0]] },
  small2: { kind: 'small', at: [4.62, 0.14], long: 0.22, cuts: [[0, 0.016, 0.016], [0.3, 0.056, 0.05], [0.64, 0.056, 0.06], [1, 0, 0]] },
  // a coin has corners all round instead of cuts: how far each one is from the middle, against the clock, beginning on the right
  coin0: { kind: 'coin', at: [4.12, 0.8], long: 0.19, cuts: [[1, 0, 0], [0.88, 0, 0], [1, 0, 0], [0.9, 0, 0], [1.02, 0, 0], [0.88, 0, 0], [0.98, 0, 0], [0.86, 0, 0], [1, 0, 0], [0.9, 0, 0], [0.97, 0, 0], [0.86, 0, 0]] },
  coin1: { kind: 'coin', at: [3.66, 1.1], long: 0.14, cuts: [[0.97, 0, 0], [0.86, 0, 0], [1.02, 0, 0], [0.88, 0, 0], [1, 0, 0], [0.85, 0, 0], [0.98, 0, 0], [0.88, 0, 0], [1.02, 0, 0], [0.86, 0, 0]] },
} as const satisfies Record<string, LeafDef>
export type LeafName = keyof typeof LEAVES
/** Moss is a mark (see-through, laid on by hand), but it lies on this layer too: left, top, wide, high. */
export const MOSS: Record<'moss' | 'moss2' | 'cushion', [number, number, number, number]> = { moss: [3.0, 0.27, 1.0, 0.28], moss2: [4.06, 0.27, 0.9, 0.28], cushion: [4.36, 0.6, 0.62, 0.62] }

/** The outline of a leaf on the layer, metres. */
export function outline(d: LeafDef): [number, number][] {
  const [x, y] = d.at
  if (d.kind === 'coin') return d.cuts.map(([r], i) => { const a = (i / d.cuts.length) * Math.PI * 2; return [x + Math.cos(a) * r * d.long, y - Math.sin(a) * r * d.long] })
  const up = d.cuts.map(([t, u]): [number, number] => [x + t * d.long, y - u]), down = d.cuts.map(([t, , w]): [number, number] => [x + t * d.long, y + w]).reverse()
  return [...up, ...down].filter((q, i, l) => { const p = l[(i + l.length - 1) % l.length]!; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6 })
}
