// The Great Moths, one for every gate. Each is a real kind (docs/research/real/moth.md, "The Great Moths"), blown up to the width of a house, and wears what it ate as its pattern.
// All of them are the same mesh and the same drawing as the small ones (shape.ts, look.ts). What's here is only how their wings are cut, where the eyes on them are, and their colours. The paint is made in tools/paint/life/great.ts.
import type { V2 } from '../flesh'
import type { Kind, Wing } from './kinds'
import type { Family } from './look'

export interface Great {
  kind: Kind
  /** metres from wing tip to wing tip */
  span: number
  /** where the eye of the front wing and of the hind wing is (out from the shoulder, forward), and how big, in wingspans */
  eyes: { fore: [number, number, number]; hind: [number, number, number] }
  /** the fur that shuts over an eye, and the fire in it */
  lid: string; iris: string
  /** how far it pulls the front wings forward when it shows them, and the hind wings, in radians */
  pose?: V2
}

const FLAT: Kind['sits'] = [-52, -7, -30, -10]
const w = (front: V2[], back: V2[], hem?: Wing['hem']): Wing => ({ front, back, ...(hem ? { hem } : {}) })
const kind = (name: string, fore: Wing, hind: Wing, o: Partial<Kind> = {}): Kind => ({ name, fore, hind, fat: 1.12, long: 1, comb: 0.8, sits: FLAT, glow: 0.25, ...o })

export const GREATS: Record<string, Great> = {
  // The Hush: a luna moth. Its long twisted tails really do silence something: bats hear the tails and miss the moth
  'saltwick-1': { span: 8.7, lid: '#7fb08c', iris: '#ffb545', pose: [0.2, 0.05], eyes: { fore: [0.262, -0.012, 0.034], hind: [0.158, -0.112, 0.036] }, kind: kind('luna moth',
    w([[0, 0.02], [0.1, 0.062], [0.2, 0.094], [0.3, 0.108], [0.385, 0.092], [0.432, 0.052], [0.446, 0.004]], [[0, -0.05], [0.07, -0.104], [0.15, -0.148], [0.235, -0.163], [0.315, -0.146], [0.384, -0.102], [0.428, -0.05], [0.446, 0.004]]),
    w([[0, 0.012], [0.1, 0.014], [0.2, -0.018], [0.266, -0.078], [0.276, -0.15], [0.238, -0.214], [0.186, -0.262], [0.166, -0.32], [0.172, -0.386], [0.186, -0.44], [0.166, -0.482]], [[0, -0.045], [0.008, -0.12], [0.032, -0.19], [0.072, -0.244], [0.104, -0.294], [0.112, -0.352], [0.11, -0.41], [0.118, -0.455], [0.134, -0.482], [0.15, -0.488], [0.166, -0.482]]), { comb: 1.15 }) },
  // The Miscount: a giant leopard moth, white with black rings in rows
  'saltwick-2': { span: 10.4, lid: '#e9e6dc', iris: '#7cc4ff', pose: [0.3, -0.02], eyes: { fore: [0.272, 0.006, 0.036], hind: [0.17, -0.128, 0.037] }, kind: kind('giant leopard moth',
    w([[0, 0.018], [0.1, 0.052], [0.21, 0.08], [0.31, 0.09], [0.395, 0.074], [0.443, 0.034], [0.456, -0.016]], [[0, -0.05], [0.07, -0.098], [0.15, -0.146], [0.235, -0.178], [0.32, -0.176], [0.392, -0.138], [0.438, -0.08], [0.456, -0.016]]),
    w([[0, 0.012], [0.09, 0.016], [0.185, -0.004], [0.27, -0.048], [0.324, -0.108], [0.334, -0.162]], [[0, -0.045], [0.01, -0.125], [0.045, -0.2], [0.112, -0.25], [0.198, -0.262], [0.274, -0.24], [0.318, -0.204], [0.334, -0.162]]), { comb: 0.3, glow: 0.1 }) },
  // The Haggler: an imperial moth, yellow and purple, and its spots are coins with a bite out of them
  'saltwick-3': { span: 10.4, lid: '#c98a3a', iris: '#ffd45a', pose: [0.2, -0.02], eyes: { fore: [0.25, 0.018, 0.036], hind: [0.17, -0.12, 0.04] }, kind: kind('imperial moth',
    w([[0, 0.02], [0.1, 0.066], [0.2, 0.106], [0.3, 0.13], [0.392, 0.124], [0.446, 0.09], [0.458, 0.046]], [[0, -0.055], [0.065, -0.125], [0.14, -0.186], [0.225, -0.212], [0.305, -0.19], [0.374, -0.128], [0.428, -0.04], [0.458, 0.046]]),
    w([[0, 0.014], [0.09, 0.02], [0.19, 0.0], [0.278, -0.05], [0.332, -0.118], [0.33, -0.18]], [[0, -0.05], [0.006, -0.135], [0.04, -0.215], [0.11, -0.268], [0.2, -0.278], [0.276, -0.248], [0.318, -0.212], [0.33, -0.18]]), { comb: 0.7 }) },
  // The Unraveller: a Brahmin moth, whose wings really look sewn, line beside line
  'saltwick-4': { span: 10.6, lid: '#6b4a45', iris: '#ff9a3c', pose: [0.08, -0.02], eyes: { fore: [0.285, 0.05, 0.036], hind: [0.13, -0.118, 0.04] }, kind: kind('Brahmin moth',
    w([[0, 0.02], [0.1, 0.075], [0.2, 0.128], [0.3, 0.164], [0.386, 0.164], [0.438, 0.126], [0.45, 0.064]], [[0, -0.05], [0.07, -0.1], [0.15, -0.138], [0.24, -0.158], [0.322, -0.15], [0.392, -0.102], [0.438, -0.022], [0.45, 0.064]]),
    w([[0, 0.01], [0.1, 0.004], [0.195, -0.028], [0.268, -0.086], [0.298, -0.152], [0.29, -0.2]], [[0, -0.05], [0.01, -0.145], [0.042, -0.23], [0.105, -0.28], [0.185, -0.284], [0.25, -0.256], [0.282, -0.228], [0.29, -0.2]]), { comb: 0.42, fat: 1.2 }) },
  // The Smudge: a garden tiger, brown ink on cream, and under it a hot orange with blue-black blots
  'saltwick-5': { span: 10.4, lid: '#6a3a2c', iris: '#ff7a35', pose: [0.26, -0.02], eyes: { fore: [0.27, 0.0, 0.036], hind: [0.165, -0.115, 0.042] }, kind: kind('garden tiger',
    w([[0, 0.018], [0.1, 0.05], [0.21, 0.078], [0.31, 0.088], [0.392, 0.074], [0.438, 0.036], [0.45, -0.014]], [[0, -0.05], [0.07, -0.106], [0.15, -0.16], [0.235, -0.194], [0.318, -0.192], [0.388, -0.152], [0.434, -0.088], [0.45, -0.014]]),
    w([[0, 0.012], [0.09, 0.016], [0.185, -0.002], [0.27, -0.046], [0.322, -0.106], [0.33, -0.158]], [[0, -0.045], [0.01, -0.13], [0.046, -0.21], [0.112, -0.26], [0.198, -0.268], [0.272, -0.242], [0.316, -0.203], [0.33, -0.158]]), { comb: 0.4, fat: 1.26, glow: 0.15 }) },
  // The Wrecker: a death's head hawk moth. The skull on its back is real, and it really squeaks
  'saltwick-6': { span: 10.8, lid: '#3a3044', iris: '#d9f06a', pose: [0.3, 0.0], eyes: { fore: [0.255, 0.006, 0.034], hind: [0.142, -0.092, 0.034] }, kind: kind("death's head hawk moth",
    w([[0, 0.022], [0.1, 0.056], [0.2, 0.082], [0.3, 0.09], [0.39, 0.064], [0.448, 0.01], [0.466, -0.03]], [[0, -0.055], [0.07, -0.094], [0.15, -0.126], [0.24, -0.154], [0.322, -0.156], [0.392, -0.128], [0.44, -0.08], [0.466, -0.03]]),
    w([[0, 0.012], [0.09, 0.008], [0.172, -0.018], [0.24, -0.066], [0.27, -0.122]], [[0, -0.05], [0.014, -0.122], [0.055, -0.186], [0.118, -0.216], [0.186, -0.206], [0.242, -0.17], [0.27, -0.122]]), { comb: 0.26, fat: 1.42, long: 1.08, glow: 0.3 }) },
}
/** a gate without one of its own borrows the paint of another */
export const greatOf = (id: string): { id: string; it: Great } => { const own = GREATS[id]; if (own) return { id, it: own }; const all = Object.keys(GREATS), k = all[[...id].reduce((n, c) => n + c.charCodeAt(0), 0) % all.length]!; return { id: k, it: GREATS[k]! } }

/** the sheet of a Great Moth: bigger, and one kind on it */
export const BIG = { dots: 1200, steps: 48, sheet: [1128, 690] as V2, parts: {
  fore: { at: [8, 8] as V2, from: [-0.03, 0.21] as V2, k: 1200, size: [0.51, 0.47] as V2 }, hind: { at: [628, 8] as V2, from: [-0.03, 0.05] as V2, k: 1200, size: [0.41, 0.56] as V2 },
  body: { at: [8, 580] as V2, from: [-0.3, 0.07] as V2, k: 1200, size: [0.46, 0.07] as V2 }, tuft: { at: [568, 580] as V2, from: [0, 0.3] as V2, k: 340, size: [0.14, 0.3] as V2 } } }
export const familyOf = (g: Great): Family => ({ kinds: [g.kind], steps: BIG.steps, sheet: BIG.sheet, place: (_, part) => BIG.parts[part], great: true })
