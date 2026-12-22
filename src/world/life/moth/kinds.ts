// The kinds of moths in the town: how their wings are cut, how they hold them, how they beat. Every one is a real one (docs/research/real/moth.md).
// All lengths are parts of the wingspan: 1 = from wing tip to wing tip. A wing point is [out from the body, forward], seen from its hinge while the wings are spread.
import { clamp, through, type V2 } from '../flesh'

/** One wing: its front edge and its back edge, both from the shoulder to the tip, where they meet */
export interface Wing { front: V2[]; back: V2[]; /** how the hem is cut: how deep, how many teeth or scallops, from where on (0 shoulder .. 1 tip), round like a scallop or sharp like a tooth */ hem?: [number, number, number, 'round' | 'sharp'] }
export interface Kind {
  name: string; fore: Wing; hind: Wing
  /** how fat and how long the body is, 1 = the white ermine */
  fat: number; long: number
  /** how wide the feathers of its feelers are, 1 = a big comb, .2 = a thread */
  comb: number
  /** how it sits: how far the front wings slide back and how steep they hang, the same for the hind wings (degrees) */
  sits: [number, number, number, number]
  /** how strongly its pale marks shine by themselves in the dark: what it ate */
  glow: number
}

/** The white ermine: a long front wing like a sail, a round hind wing like a fan */
const ERMINE: { fore: Wing; hind: Wing } = {
  fore: { front: [[0, 0.018], [0.1, 0.05], [0.21, 0.073], [0.31, 0.076], [0.385, 0.056], [0.432, 0.012], [0.445, -0.038]], back: [[0, -0.05], [0.07, -0.098], [0.15, -0.148], [0.235, -0.184], [0.315, -0.186], [0.382, -0.152], [0.427, -0.097], [0.445, -0.038]] },
  hind: { front: [[0, 0.012], [0.09, 0.018], [0.18, 0.002], [0.26, -0.036], [0.315, -0.086], [0.332, -0.135]], back: [[0, -0.045], [0.012, -0.12], [0.05, -0.19], [0.115, -0.232], [0.195, -0.24], [0.265, -0.218], [0.315, -0.177], [0.332, -0.135]] },
}
/** The satin moth: broader and rounder all over */
const SATIN: { fore: Wing; hind: Wing } = {
  fore: { front: [[0, 0.02], [0.1, 0.056], [0.21, 0.084], [0.305, 0.086], [0.38, 0.062], [0.425, 0.012], [0.437, -0.045]], back: [[0, -0.055], [0.068, -0.112], [0.145, -0.168], [0.23, -0.204], [0.31, -0.205], [0.376, -0.17], [0.42, -0.11], [0.437, -0.045]] },
  hind: { front: [[0, 0.014], [0.09, 0.024], [0.185, 0.01], [0.27, -0.032], [0.33, -0.09], [0.347, -0.148]], back: [[0, -0.05], [0.008, -0.13], [0.045, -0.208], [0.115, -0.255], [0.205, -0.262], [0.28, -0.237], [0.33, -0.193], [0.347, -0.148]] },
}
/** The canary thorn: a pointed wing whose hem looks bitten */
const THORN: { fore: Wing; hind: Wing } = {
  fore: { front: [[0, 0.018], [0.1, 0.05], [0.21, 0.08], [0.315, 0.094], [0.4, 0.084], [0.448, 0.048], [0.458, 0.008]], back: [[0, -0.045], [0.07, -0.09], [0.15, -0.138], [0.235, -0.172], [0.318, -0.17], [0.388, -0.128], [0.438, -0.062], [0.458, 0.008]], hem: [0.02, 7, 0.52, 'sharp'] },
  hind: { front: [[0, 0.012], [0.09, 0.016], [0.18, 0.0], [0.26, -0.038], [0.315, -0.09], [0.33, -0.14]], back: [[0, -0.045], [0.01, -0.125], [0.05, -0.2], [0.12, -0.245], [0.2, -0.25], [0.27, -0.225], [0.316, -0.182], [0.33, -0.14]], hem: [0.017, 7, 0.3, 'sharp'] },
}
/** The blue underwing: broad gray front wings, and under them a big scalloped fan */
const UNDERWING: { fore: Wing; hind: Wing } = {
  fore: { front: [[0, 0.02], [0.1, 0.054], [0.21, 0.086], [0.31, 0.096], [0.39, 0.08], [0.438, 0.038], [0.45, -0.012]], back: [[0, -0.052], [0.07, -0.105], [0.15, -0.158], [0.235, -0.194], [0.318, -0.194], [0.386, -0.156], [0.432, -0.088], [0.45, -0.012]], hem: [0.012, 9, 0.46, 'round'] },
  hind: { front: [[0, 0.014], [0.09, 0.022], [0.185, 0.008], [0.275, -0.034], [0.335, -0.096], [0.35, -0.155]], back: [[0, -0.05], [0.008, -0.135], [0.045, -0.215], [0.115, -0.265], [0.205, -0.272], [0.285, -0.245], [0.335, -0.2], [0.35, -0.155]], hem: [0.013, 9, 0.24, 'round'] },
}
/** The gothic and its cousins: blunt front wings, cut straight behind */
const GOTHIC: { fore: Wing; hind: Wing } = {
  fore: { front: [[0, 0.02], [0.1, 0.05], [0.21, 0.072], [0.32, 0.076], [0.4, 0.056], [0.44, 0.012], [0.45, -0.036]], back: [[0, -0.05], [0.07, -0.094], [0.155, -0.14], [0.245, -0.172], [0.328, -0.172], [0.395, -0.138], [0.436, -0.088], [0.45, -0.036]], hem: [0.008, 9, 0.5, 'round'] },
  hind: { front: [[0, 0.012], [0.09, 0.016], [0.18, 0.002], [0.26, -0.034], [0.318, -0.084], [0.335, -0.135]], back: [[0, -0.045], [0.012, -0.12], [0.05, -0.19], [0.118, -0.234], [0.2, -0.24], [0.27, -0.216], [0.318, -0.175], [0.335, -0.135]], hem: [0.008, 9, 0.3, 'round'] },
}

const ROOF: Kind['sits'] = [-66, -34, -52, -36], FLAT: Kind['sits'] = [-50, -9, -34, -12]
export const KINDS: Kind[] = [
  { name: 'white ermine', ...ERMINE, fat: 1, long: 1, comb: 0.75, sits: ROOF, glow: 0 },
  { name: 'white satin moth', ...SATIN, fat: 0.92, long: 0.94, comb: 1, sits: ROOF, glow: 0 },
  { name: 'canary thorn', ...THORN, fat: 1.02, long: 0.96, comb: 0.55, sits: [-22, 34, -12, 30], glow: 0 },
  { name: 'blue underwing', ...UNDERWING, fat: 1.06, long: 1.02, comb: 0.2, sits: FLAT, glow: 1 },
  { name: 'gothic', ...GOTHIC, fat: 1.08, long: 1.04, comb: 0.25, sits: FLAT, glow: 0.8 },
  { name: 'silver y', ...GOTHIC, fat: 1.1, long: 1.0, comb: 0.2, sits: ROOF, glow: 1 },
  { name: 'figure of eight', ...ERMINE, fat: 1.14, long: 1.0, comb: 0.8, sits: ROOF, glow: 1 },
]
/** those who come to a lamp, and those who come out of the night to eat it */
export const SMALL = [0, 1, 2], NIGHT = [3, 4, 5, 6]

/** Beats a second for a broad moth this wide, in metres: 13 at a real thirteen centimetres, and slower the bigger it is, by the root of it */
export const beats = (span: number): number => 7.6 * Math.sqrt(0.24 / span)

/** Where the hinges sit on the body: forward, up, out */
export const HINGE = { fore: [0.047, 0.03, 0.03] as const, hind: [-0.022, 0.018, 0.028] as const }

/** A wing as rows of points from the shoulder to the tip. steps + 1 of them, closer together towards the tip, because that's where it is round */
export const STEPS = 24
export function rows(w: Wing, steps = STEPS): [number, number, number, number][] {
  return Array.from({ length: steps + 1 }, (_, i) => { const u = 1 - (1 - i / steps) ** 1.35, f = through(w.front, u * (w.front.length - 1)), b = through(w.back, u * (w.back.length - 1)); return [f[0]!, f[1]!, b[0]!, b[1]!] })
}
/** a place on a wing: t from the shoulder to the tip, v from the front edge (0) to the hem (1) */
export function onWing(w: Wing, t: number, v: number): V2 { const u = clamp(t), f = through(w.front, u * (w.front.length - 1)), b = through(w.back, u * (w.back.length - 1)); return [f[0]! + (b[0]! - f[0]!) * v, f[1]! + (b[1]! - f[1]!) * v] }

// ---- the painted sheet: every kind has one card on it, with a front wing, a hind wing, a strip of fur for the body and a few tufts
/** dots for one wingspan, how big a card is, and how many lie beside each other */
export const DOTS = 640, CARD: V2 = [384, 500], ACROSS = 4
export const SHEET: V2 = [CARD[0] * ACROSS, CARD[1] * Math.ceil(KINDS.length / ACROSS)]
/** where on its card a part lies: left and top in dots, and which corner of the part that is (left, upper), in wingspans */
export const PARTS = { fore: { at: [8, 8] as V2, from: [-0.03, 0.11] as V2, size: [0.51, 0.335] as V2 }, hind: { at: [8, 230] as V2, from: [-0.03, 0.04] as V2, size: [0.41, 0.33] as V2 }, body: { at: [8, 448] as V2, from: [-0.3, 0.07] as V2, size: [0.46, 0.07] as V2 }, tuft: { at: [286, 236] as V2, from: [0, 0.3] as V2, size: [0.14, 0.3] as V2 } }
export const card = (kind: number): V2 => [(kind % ACROSS) * CARD[0], Math.floor(kind / ACROSS) * CARD[1]]
