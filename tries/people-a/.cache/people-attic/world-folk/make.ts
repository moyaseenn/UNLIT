/**
 * Making a person. One big simple shape each: that comes first, everything else is dressed
 * onto it. The numbers are the drawing; change them while looking at the result.
 */
import type { BufferGeometry } from 'three'
import { beard, brimmed, glasses, headscarf, line, lock, moustache, peaked, pelt, perch, spot } from './heads'
import { along, armWay, button, cols, drawn, FP, head, leg, patch, shoe, side, trunk, type Colours, type Making, type Sizes } from './parts'
import { GAIT, type Gait } from './moves'
import type { Rest } from './poses'
import { B, USED } from './rig'
import type { Sheets } from './sheet'
import { add, frame, hoops, lerp, place, Skin, strand, touch, UP, type Hoop, type Row, type V3 } from './skin'
import { bird, book, bowl, cat, handset, pencil, pinwheel, spoon, watch, wrench } from './things'
import { apron, arms, band, both, buttons, brim, cape, coat, collar, legs, lump, muffler, strap } from './wardrobe'

/** Numbers for the face, in head sizes, and how it rests: lids, cheeks, brows. */
export interface Looks {
  eye: [number, number, number, number]; iris: number; tall: number; style: 0 | 1; round: number; tilt: number; lash: number
  brow: [number, number, number, number]; mouth: [number, number, number]; teeth: number; blush: number; freckles: number; age: number; irisMat: string; browMat: string; lens: number
  /** above this height the hat or the hair throws its shade on the face; how deep the eyes sit; a line under the lip */
  shade: number; deep: number; chin: number
  /** lids open, cheeks pushed up, brows raised, brows slanted, all at rest */
  rest: [number, number, number, number]
}
/** How somebody goes through the day: what they carry (left, right), where an empty hand rests, how they walk, what hangs on strings and from which bone. */
export interface Ways { things: [string | null, string | null]; rests: [Rest, Rest]; gait: Gait; tails: [bone: number, from: number][]; /** the hand something dangles from */ hangs?: 0 | 1 }
export interface Made { geometry: BufferGeometry; sizes: Sizes; at: V3[]; looks: Looks; ways: Ways; tris: number }

export const FACE: Looks = { eye: [0.36, 0, 0.13, 0.19], iris: 0.105, tall: 1.2, style: 0, round: 2.2, tilt: 0, lash: 0.03, brow: [0.09, 0.17, 0.035, 0.05], mouth: [-0.52, 0.24, 0.10], teeth: 1, blush: 0.15, freckles: 0, age: 0, irisMat: 'wood', browMat: 'hair', lens: 0, shade: 9, deep: 0, chin: 0, rest: [0.92, 0, 0, 0] }

/** Put the joints where the sizes say. */
function joints(d: Sizes): V3[] {
  const at: V3[] = Array.from({ length: USED }, () => [...d.hips] as V3)
  at[B.hips] = d.hips; at[B.belly] = d.belly; at[B.chest] = d.chest; at[B.neck] = d.neck; at[B.head] = d.head; at[B.hat] = add(d.skull, [0, d.face * 0.6, 0])
  for (const i of [0, 1] as const) {
    const q = side(i), way = armWay(d, i), S: V3 = [q * d.shoulder[0], d.shoulder[1], d.shoulder[2]]
    at[B.clav + i] = [q * d.clav[0], d.clav[1], d.clav[2]]; at[B.arm + i] = at[B.shoulder + i] = S; at[B.fore + i] = at[B.elbow + i] = add(S, way, d.arm[0]); at[B.hand + i] = at[B.prop + i] = add(S, way, d.arm[0] + d.arm[1])
    const x = q * d.leg.x; at[B.thigh + i] = [x, d.leg.hip, d.leg.z]; at[B.shin + i] = at[B.knee + i] = [x, d.leg.knee, d.leg.z]; at[B.foot + i] = [x, d.leg.ankle, d.leg.z]
    at[B.beard + i] = add(d.skull, [q * 0.02, -d.face * 0.45, d.face])
  }
  for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; at[B.skirt + k] = touch(d.shape, a, d.swing).p; at[B.hem + k] = touch(d.shape, a, (d.swing + d.shape[0]!.c[1]) / 2).p }
  return at
}
const start = (d: Omit<Sizes, 'shape' | 'chin' | 'nose'>, shape: Row[], c: Colours, sheets: Sheets, fine: number): Making => { const D: Sizes = { ...d, shape, chin: d.face, nose: [-0.3, 0.1] }; return { s: new Skin(), d: D, at: joints(D), fine, skin: c.skin, c, sheets } }
const done = (m: Making, looks: Partial<Looks>, ways: Partial<Omit<Ways, 'gait'>> & { gait?: Partial<Gait> } = {}): Made => ({ geometry: m.s.build(), sizes: m.d, at: m.at, tris: m.s.tri, looks: { ...FACE, ...looks }, ways: { things: [null, null], rests: ['belly', 'hip'], tails: [], ...ways, gait: { ...GAIT, ...ways.gait } } })
/** A head from hoops given in head sizes, measured from its middle. */
const skull = (m: Making, list: [y: number, a: number, f: number, b?: number, z?: number][], o: Parameters<typeof head>[2]) => { const F = m.d.face; m.d.chin = -list[0]![0] * F; return head(m, list.map(([y, a, f, b, z]) => ({ y: y * F, a: Math.max(0.002, a * F), f: Math.max(0.002, f * F), b: Math.max(0.002, (b ?? f) * F), z: (z ?? 0) * F })), { ...o, ears: o.ears ? o.ears * F : undefined }).face }

/** Nura of the Radio Tower: an egg on two sticks, bent over what she has to tell you. */
export function nura(c: Colours, sheets: Sheets, fine: number): Made {
  const egg: Hoop[] = [
    { y: 0.285, z: -0.050, a: 0.312, f: 0.285, b: 0.310, t: 0.13 }, { y: 0.40, z: -0.060, a: 0.350, f: 0.322, b: 0.350, t: 0.12 }, { y: 0.58, z: -0.068, a: 0.370, f: 0.338, b: 0.372, t: 0.13 }, { y: 0.76, z: -0.050, a: 0.348, f: 0.308, b: 0.358, t: 0.22 },
    { y: 0.915, z: -0.010, a: 0.300, f: 0.250, b: 0.312, t: 0.42 }, { y: 1.020, z: 0.050, a: 0.242, f: 0.180, b: 0.250, t: 0.70 }, { y: 1.085, z: 0.125, a: 0.172, f: 0.115, b: 0.175, t: 1.0 }, { y: 1.110, z: 0.185, a: 0.105, f: 0.07, b: 0.10, t: 1.2 },
  ]
  const m = start({
    hips: [0, 0.52, -0.06], belly: [0, 0.70, -0.055], chest: [0, 0.88, -0.02], neck: [0, 1.06, 0.15], head: [0, 1.10, 0.20], skull: [0, 1.235, 0.285], face: 0.172, eyes: 0.012,
    clav: [0.08, 0.99, 0.05], shoulder: [0.232, 0.935, 0.045], arm: [0.27, 0.245], spread: 0.62, leg: { x: 0.092, hip: 0.52, knee: 0.29, ankle: 0.075, z: -0.02 }, thigh: 0.045, hand: 1.14, swing: 0.56, waist: [0.36, 0.33, 0.36], sole: 0.205, tall: 1.55,
  }, hoops(UP, egg, 2), c, sheets, fine)
  const { s } = m
  for (const i of both) { s.ink('cloth', FP.hoop, c.extra); s.size = [0.2, 0.45]; s.as(6 + i, 0); leg(m, i, [[0.44, 0.045], [0.30, 0.040], [0.2, 0.034], [0.07, 0.033]], { cols: 6 }); shoe(m, i, { long: 0.205, wide: 0.050, high: 0.082, mat: c.shoe, out: 0.42, toe: 1.2 }) }
  const g = coat(m, egg, { mat: c.top, pat: FP.quilt, size: [2.05, 1.05] }, { hem: c.trim })
  s.ink(c.trim); s.as(2, 1); patch(m, g, -0.021, 0.021, 0.30, 0.99, { cols: 1, rows: 6, off: 0.010 }); buttons(m, g, [0.46, 0.63, 0.80], 0.034, 'wood')
  s.ink(c.trim); s.as(13, 0); patch(m, g, 0.075, 0.175, 0.44, 0.60, { round: 0.4, off: 0.014 }); s.ink(c.extra); s.as(13, 1); patch(m, g, 0.070, 0.180, 0.575, 0.625, { cols: 3, rows: 1, off: 0.022 })
  arms(m, [g], { cloth: { mat: c.top, pat: FP.quilt, size: [0.62, 0.55] }, list: [[0.05, 0.090], [0.14, 0.095], [0.235, 0.096], [0.30, 0.092], [0.40, 0.086]], cuff: { y0: 0.365, y1: 0.470, r0: 0.100, r1: 0.108, mat: c.trim }, hand: { thick: 1.05 } })
  skull(m, [[-1.08, 0.07, 0.07, 0.07, 0.35], [-1.02, 0.29, 0.33, 0.29, 0.29], [-0.78, 0.58, 0.60, 0.64, 0.15], [-0.38, 0.88, 0.90, 0.87], [0, 0.99, 0.93, 0.99], [0.44, 0.95, 0.87, 0.99], [0.81, 0.76, 0.69, 0.81], [1.10, 0.41, 0.35, 0.47], [1.19, 0, 0]], { nose: { path: [[0.20, -0.05, 0.06], [0.02, 0.07, 0.10], [-0.18, 0.21, 0.155], [-0.34, 0.33, 0.19]], wide: 1.12 } })
  headscarf(m, g, { hair: 'cloth' }); glasses(m, 0.425, 0.0, 0.385, 'gold'); handset(m, 0)
  return done(m, { eye: [0.425, 0.0, 0.300, 0.325], iris: 0.195, tall: 1.12, round: 2.0, lash: 0.034, brow: [0.20, 0.20, 0.040, 0.06], mouth: [-0.68, 0.27, 0.13], age: 1, blush: 0.16, irisMat: 'teal', browMat: 'cloth', lens: 0.385, shade: 0.74, deep: 0.5, chin: 0.6 }, { things: ['radio', null], rests: ['belly', 'pocket'], gait: { step: 0.62, sway: 0.75, roll: 0.09, bob: 0.010, arms: 0.7, toes: 0.45, soft: 0.4, nod: 0.30 }, tails: [[B.tailA, B.head], [B.tailB, B.head]] })
}

/** Inspector Dov: a closed umbrella with a hat on. Three cones on top of each other, a long nose, and he bends down to you like a heron. */
export function dov(c: Colours, sheets: Sheets, fine: number): Made {
  const tower: Hoop[] = [
    { y: 0.300, z: -0.040, a: 0.226, f: 0.216, b: 0.232 }, { y: 0.50, z: -0.022, a: 0.208, f: 0.190, b: 0.204 }, { y: 0.78, z: 0.010, a: 0.178, f: 0.156, b: 0.164 }, { y: 1.04, z: 0.030, a: 0.152, f: 0.126, b: 0.138, t: 0.02 },
    { y: 1.24, z: 0.016, a: 0.156, f: 0.120, b: 0.150, t: 0.12 }, { y: 1.42, z: 0.002, a: 0.164, f: 0.116, b: 0.160, t: 0.26 }, { y: 1.535, z: 0.026, a: 0.146, f: 0.096, b: 0.142, t: 0.46 }, { y: 1.605, z: 0.066, a: 0.104, f: 0.073, b: 0.098, t: 0.66 }, { y: 1.640, z: 0.100, a: 0.070, f: 0.055, b: 0.062, t: 0.80 },
  ]
  const m = start({
    hips: [0, 0.98, 0.02], belly: [0, 1.14, 0.02], chest: [0, 1.34, 0.0], neck: [0, 1.595, 0.070], head: [0, 1.705, 0.145], skull: [0, 1.835, 0.190], face: 0.120, eyes: 0.020,
    clav: [0.05, 1.50, 0.02], shoulder: [0.114, 1.470, 0.020], arm: [0.365, 0.345], spread: 0.20, leg: { x: 0.074, hip: 0.94, knee: 0.51, ankle: 0.085, z: -0.01 }, thigh: 0.060, hand: 1.24, swing: 1.00, waist: [0.16, 0.13, 0.14], sole: 0.32, tall: 2.12,
  }, hoops(UP, tower, 2), c, sheets, fine)
  const { s } = m
  legs(m, [[0.47, 0.049], [0.30, 0.046], [0.075, 0.046]], { mat: c.low }, { long: 0.32, wide: 0.048, high: 0.074, mat: c.shoe, out: 0.34, toe: 0.94 }, { cols: 7 })
  const g = coat(m, tower, { mat: c.top, sheet: ['longcoat', 1.2, 1.38, p => {
    const M = 0.6; p.line([[M + 0.012, 0.0], [M + 0.010, 0.62], [M + 0.02, 0.95]], 0.008, [0.9, 0.4]) // where it closes
    for (const q of [-1, 1]) { p.line([[M + q * 0.17, 0.0], [M + q * 0.150, 0.26], [M + q * 0.105, 0.60]], 0.012, [0.9, 0]); p.line([[M + q * 0.34, 0.02], [M + q * 0.31, 0.34]], 0.010, [0.9, 0]); p.line([[M + q * 0.20, 0.74], [M + q * 0.12, 0.79]], 0.008, [0.8, 0]); p.line([[M + q * 0.24, 0.72], [M + q * 0.18, 0.66]], 0.008, [0.8, 0]) }
    p.line([[0.0, 0.0], [0.0, 0.62]], 0.012, [0.9, 0.2]); p.line([[1.2, 0.0], [1.2, 0.62]], 0.012, [0.9, 0.2]) } ] }, { band: 0 })
  buttons(m, g, [0.62, 0.78, 0.92], 0.022, 'gold', 0.050)
  for (const q of [1, -1]) { s.ink(c.top); s.as(12, q > 0 ? 0 : 1); patch(m, g, q * 0.15 - 0.062, q * 0.15 + 0.062, 0.775, 0.835, { cols: 3, rows: 1, off: 0.018, lean: q * 0.02 }) }
  s.ink(c.trim); s.as(13, 0); band(m, g, 1.045, 0.024, 0.012); s.ink('gold'); s.as(13, 1); patch(m, g, -0.048, 0.048, 1.012, 1.078, { cols: 2, rows: 2, off: 0.024 })
  arms(m, [g], { cloth: { mat: c.top }, list: [[0.07, 0.070], [0.19, 0.068], [0.35, 0.063], [0.47, 0.060], [0.62, 0.062]], cuff: { y0: 0.555, y1: 0.660, r0: 0.070, r1: 0.082, mat: c.extra }, hand: { long: 1.30, thick: 0.86 } })
  // the short cape over both shoulders, and a yellow scarf tucked in under it
  cape(m, [{ y: 1.255, z: 0.020, a: 0.266, f: 0.194, b: 0.216, t: 0.06 }, { y: 1.35, z: 0.014, a: 0.244, f: 0.174, b: 0.204, t: 0.14 }, { y: 1.46, z: 0.012, a: 0.207, f: 0.146, b: 0.180, t: 0.28 }, { y: 1.555, z: 0.040, a: 0.142, f: 0.104, b: 0.136, t: 0.48 }, { y: 1.620, z: 0.080, a: 0.090, f: 0.074, b: 0.086, t: 0.70 }], { mat: c.top }, { edge: c.extra })
  s.ink(c.extra); muffler(m, [0, 1.628, 0.098], [0.074, 0.070], 0.030, { mat: c.extra }, { turns: 1.05, from: 0.2 })
  const f = skull(m, [[-1.42, 0.06, 0.06, 0.06, 0.28], [-1.37, 0.28, 0.32, 0.28, 0.20], [-1.10, 0.52, 0.56, 0.56, 0.10], [-0.60, 0.76, 0.80, 0.82], [0, 0.92, 0.92, 1.0], [0.50, 0.95, 0.90, 1.05], [0.95, 0.80, 0.74, 0.90], [1.22, 0.45, 0.4, 0.5], [1.30, 0, 0]], { nose: { path: [[0.40, -0.04, 0.06], [0.22, 0.12, 0.085], [0.02, 0.30, 0.115], [-0.24, 0.43, 0.13], [-0.46, 0.50, 0.135]], wide: 1.0 }, ears: 0.34, neck: [0.052, 0.15] })
  s.ink(c.hair, FP.hair); s.as(14, 2); s.size = [0.7, 0.3]; pelt(m, f, { end: line(0.85, 1.72, 2.25), off: (_, t) => 0.012 - 0.004 * t, cols: 12, rows: 4 })
  brimmed(m, perch(m, 0.02, 0.90, -0.04, 0.02, 0.10), 0.114, { mat: c.top, band: c.extra, wide: 0.180, high: 0.120, top: 0.90, droop: 0.05, flat: true, thick: 0.020 })
  book(m, 0, c.extra, { open: true, w: 0.078, h: 0.100 }); pencil(m, 1, 'mustard', 0.11)
  return done(m, { eye: [0.40, 0.03, 0.235, 0.24], iris: 0.125, tall: 1.1, round: 2.6, lash: 0.050, brow: [0.09, 0.28, 0.068, 0.02], mouth: [-0.92, 0.26, -0.02], blush: 0, irisMat: 'steel', browMat: c.hair, shade: 0.50, deep: 1, chin: 1, rest: [0.52, 0, 0, 0.16] }, { things: ['book', 'pencil'], gait: { step: 1.08, sway: 0.25, roll: 0.03, bob: 0.020, arms: 0.8, toes: 0.12, soft: 0.1, nod: 0.12 } })
}

/** Wen: a bell with boots, somewhere inside a coat to grow into. The cat comes along. */
export function wen(c: Colours, sheets: Sheets, fine: number): Made {
  const bell: Hoop[] = [
    { y: 0.215, a: 0.318, f: 0.300 }, { y: 0.30, a: 0.300, f: 0.284 }, { y: 0.44, a: 0.262, f: 0.246 }, { y: 0.57, a: 0.214, f: 0.196 }, { y: 0.655, a: 0.158, f: 0.140 }, { y: 0.70, a: 0.105, f: 0.095 },
  ]
  const m = start({
    hips: [0, 0.36, 0], belly: [0, 0.45, 0], chest: [0, 0.54, 0], neck: [0, 0.69, 0.005], head: [0, 0.715, 0.01], skull: [0, 0.895, 0.020], face: 0.190, eyes: -0.022,
    clav: [0.05, 0.635, 0], shoulder: [0.140, 0.610, 0], arm: [0.165, 0.155], spread: 0.72, leg: { x: 0.088, hip: 0.36, knee: 0.22, ankle: 0.075, z: 0 }, thigh: 0.062, hand: 0.92, swing: 0.44, waist: [0.262, 0.246, 0.246], sole: 0.235, tall: 1.23,
  }, hoops(UP, bell, 2), c, sheets, fine)
  const { s } = m
  for (const i of both) { s.ink(c.low); s.as(6 + i, 0); leg(m, i, [[0.32, 0.060], [0.20, 0.056], [0.12, 0.056]], { cols: 6 }); shoe(m, i, { long: 0.235, wide: 0.066, high: 0.105, mat: c.shoe, out: 0.30, toe: 1.22, shaft: 0.175, shaftR: 0.068, cuff: c.trim }) }
  const g = coat(m, bell, { mat: c.top, sheet: ['duffle', 1.7, 0.56, p => {
    const M = 0.85; p.line([[M + 0.006, 0.0], [M + 0.004, 0.50]], 0.008, [1, 0.6]); for (const q of [-1, 1]) { p.line([[M + q * 0.52, 0.0], [M + q * 0.48, 0.16], [M + q * 0.40, 0.28]], 0.012, [0.9, 0]); p.line([[M + q * 0.30, 0.0], [M + q * 0.29, 0.12]], 0.010, [0.9, 0]); p.line([[M + q * 0.74, 0.0], [M + q * 0.71, 0.20]], 0.010, [0.9, 0]) } p.stitch([[0.0, 0.075], [0.6, 0.075], [1.1, 0.075], [1.7, 0.075]], 0.03, 0.004) } ] }, { band: 0 })
  // toggles on cords, two big pockets
  for (const [k, y] of [0.33, 0.45, 0.565].entries()) { s.ink('wood'); s.as(12, k); const t = s.on(g, 0.0, along(m, g, 0, y), 0.022); s.sweep(strand([{ p: add(t.p, [-0.036, 0, 0]), a: 0.002 }, { p: add(t.p, [-0.030, 0, 0]), a: 0.011 }, { p: add(t.p, [0, 0, 0.002]), a: 0.015 }, { p: add(t.p, [0.030, 0, 0]), a: 0.011 }, { p: add(t.p, [0.036, 0, 0]), a: 0.002 }], [0, 0, 1], fine > 1 ? 2 : 1), { cols: cols(m, 5), hold: t.hold }); s.ink(c.trim); s.as(13, 4 + k); patch(m, g, -0.055, 0.055, y - 0.006, y + 0.006, { cols: 3, rows: 1, off: 0.010 }) }
  for (const q of [1, -1]) { s.ink(c.top); s.as(13, q > 0 ? 0 : 1); patch(m, g, q * 0.135 - 0.050, q * 0.135 + 0.050, 0.270, 0.385, { round: 0.35, off: 0.012 }); s.ink(c.trim); s.as(13, q > 0 ? 2 : 3); patch(m, g, q * 0.135 - 0.054, q * 0.135 + 0.054, 0.372, 0.400, { cols: 3, rows: 1, off: 0.018 }) }
  arms(m, [g], { cloth: { mat: c.top }, list: [[0.035, 0.074], [0.10, 0.078], [0.17, 0.080], [0.24, 0.080], [0.315, 0.084]], cuff: { y0: 0.285, y1: 0.358, r0: 0.092, r1: 0.098, mat: c.trim }, hand: { thick: 1.1, wrist: 0.10 }, cols: 9 })
  muffler(m, [0, 0.705, 0.006], [0.120, 0.108], 0.046, { mat: c.extra }, { ends: [0.20, 0.13], wide: 0.044, fringe: false, turns: 1.12, from: 0.10 })
  const f = skull(m, [[-0.95, 0.04, 0.04, 0.04, 0.10], [-0.90, 0.32, 0.32, 0.32, 0.08], [-0.68, 0.74, 0.70, 0.70, 0.04], [-0.30, 0.98, 0.93, 0.94], [0.08, 1.02, 0.95, 1.02], [0.45, 0.96, 0.89, 1.0], [0.82, 0.72, 0.66, 0.78], [1.02, 0.38, 0.35, 0.42], [1.09, 0, 0]], { nose: { path: [[-0.06, -0.03, 0.06], [-0.13, 0.05, 0.085], [-0.19, 0.12, 0.10]], wide: 1.1 }, ears: 0.24 })
  s.ink(c.hair, FP.hair); s.as(14, 0); s.size = [1.2, 0.35]; pelt(m, f, { end: th => line(0.98, 1.62, 2.05)(th) + 0.10 * Math.sin(th * 5 + 0.7) * (Math.cos(th) > -0.2 ? 1 : 0), off: (_, t) => 0.020 - 0.006 * t, cols: 16, rows: 4 })
  const P = (x: number, y: number, z: number): V3 => spot(m, x, y, z); s.ink(c.hair)
  s.as(14, 1); lock(m, [P(-0.10, 1.02, 0.62), P(0.04, 0.86, 0.92), P(0.20, 0.62, 1.02), P(0.30, 0.50, 0.98)], 0.036); s.as(14, 2); lock(m, [P(-0.05, 1.0, 0.62), P(-0.22, 0.86, 0.86), P(-0.44, 0.60, 0.92), P(-0.56, 0.46, 0.84)], 0.038); s.as(14, 3); lock(m, [P(0.28, 0.98, 0.52), P(0.50, 0.80, 0.70), P(0.70, 0.50, 0.70), P(0.76, 0.34, 0.66)], 0.034)
  peaked(m, perch(m, 0.02, 0.62, -0.24, 0.62, 0.06), 0.176, { mat: c.extra, band: c.extra, peak: c.trim, high: 0.115, top: 1.14, long: 0.110, soft: 0.02 })
  s.ink(c.trim); s.as(18, 4); lump(m, frame(place(perch(m, 0.02, 0.62, -0.24, 0.62, 0.06), [0, 0.125, -0.02]), [0, 1, -0.5], [0, 0, 1]), [0.022, 0.016, 0.022], [B.head, 1], { cols: 6, fine: 1 })
  cat(m, [0.190, 0.655, -0.030], 0.94, 'copper', 'cloth'); pinwheel(m, 1, 'red', 'cloth')
  return done(m, { eye: [0.40, -0.02, 0.152, 0.245], iris: 0.135, tall: 1.42, round: 2.0, lash: 0.026, brow: [0.13, 0.15, 0.034, 0.03], mouth: [-0.50, 0.17, 0.10], blush: 0.155, freckles: 1, irisMat: 'wood', browMat: c.hair, shade: 0.42, rest: [0.96, 0, 0.02, -0.05] }, { things: [null, 'pinwheel'], rests: ['pocket', 'hip'], gait: { step: 0.95, sway: 0.5, roll: 0.08, bob: 0.050, lift: 0.18, arms: 1.15, toes: 0.3, soft: 0.3, nod: 0.10 }, tails: [[B.tailA, B.neck], [B.tailB, B.neck]] })
}

/** Tomasz: an egg in uniform. The buttons hold, for now. */
export function tomasz(c: Colours, sheets: Sheets, fine: number): Made {
  const egg: Hoop[] = [
    { y: 0.375, a: 0.350, f: 0.335 }, { y: 0.47, a: 0.430, f: 0.425, z: 0.012 }, { y: 0.64, a: 0.490, f: 0.500, b: 0.455, z: 0.025 }, { y: 0.84, a: 0.482, f: 0.490, b: 0.450, z: 0.020 }, { y: 1.03, a: 0.412, f: 0.395, b: 0.39, z: 0.004 }, { y: 1.17, a: 0.305, f: 0.262, b: 0.275 }, { y: 1.255, a: 0.190, f: 0.160, b: 0.175 }, { y: 1.29, a: 0.110, f: 0.10 },
  ]
  const m = start({
    hips: [0, 0.52, 0], belly: [0, 0.70, 0], chest: [0, 0.95, 0], neck: [0, 1.25, 0.005], head: [0, 1.29, 0.01], skull: [0, 1.455, 0.030], face: 0.182, eyes: 0.022,
    clav: [0.08, 1.16, 0], shoulder: [0.352, 1.062, 0.005], arm: [0.275, 0.245], spread: 0.70, leg: { x: 0.135, hip: 0.46, knee: 0.26, ankle: 0.065, z: 0 }, thigh: 0.088, hand: 1.16, swing: 0.50, waist: [0.43, 0.42, 0.42], sole: 0.205, tall: 1.80,
  }, hoops(UP, egg, 2), c, sheets, fine)
  const { s } = m
  for (const i of both) { s.ink(c.low, 0, c.trim); drawn(m, 'stripe', 0.55, 0.4, p => { p.rect(0.105, -0.1, 0.165, 0.5, 1); p.rect(0.385, -0.1, 0.445, 0.5, 1) }); s.as(6 + i, 0); leg(m, i, [[0.44, 0.090], [0.26, 0.084], [0.055, 0.074]], { uv: [0.5, 1.5, 0, 1] }); shoe(m, i, { long: 0.205, wide: 0.050, high: 0.078, mat: c.shoe, out: 0.80, toe: 1.12 }) }
  const g = coat(m, egg, { mat: c.top, sheet: ['uniform', 2.9, 1.0, p => {
    const M = 1.45; for (const [y, l] of [[0.17, 0.10], [0.34, 0.13], [0.51, 0.12]] as const) for (const q of [-1, 1]) { p.line([[M + q * 0.14, y], [M + q * (0.14 + l), y + 0.022]], 0.010, [0.9, 0]); p.line([[M + q * 0.14, y - 0.02], [M + q * (0.14 + l * 0.7), y - 0.035]], 0.008, [0.9, 0]) } // pulled tight by the buttons
    p.line([[M + 0.10, 0.0], [M + 0.115, 0.40], [M + 0.10, 0.78]], 0.008, [0.9, 0.7]); for (const q of [-1, 1]) p.line([[M + q * 0.74, 0.0], [M + q * 0.73, 0.24]], 0.010, [0.8, 0]) } ] }, { hem: c.trim, band: 0.045 })
  buttons(m, g, [0.55, 0.72, 0.89, 1.05], 0.034, 'gold', 0.043)
  s.ink(c.trim); s.as(9, 0); collar(m, 1.215, 1.315, [0.196, 0.165, 0.18], [0.150, 0.135, 0.14], c.trim, { gap: 0.10, z: [0.0, 0.016], thick: 0.014 })
  for (const q of [1, -1]) { s.ink('gold'); s.as(9, q > 0 ? 2 : 3); const t = m.at[B.shoulder + (q > 0 ? 0 : 1)]!; lump(m, frame(add(t, [-q * 0.052, 0.092, 0]), [q * 0.62, 1, 0], [0, 0, 1]), [0.088, 0.020, 0.062], [B.clav + (q > 0 ? 0 : 1), 0.7, B.shoulder + (q > 0 ? 0 : 1), 0.3], { cols: 8, fine: 1 }) }
  arms(m, [g], { cloth: { mat: c.top }, list: [[0.05, 0.100], [0.15, 0.104], [0.26, 0.096], [0.34, 0.086], [0.43, 0.076]], cuff: { y0: 0.385, y1: 0.462, r0: 0.086, r1: 0.090, mat: c.trim }, hand: { thick: 1.18 }, cols: 9 })
  const f = skull(m, [[-1.05, 0.06, 0.06], [-1.0, 0.50, 0.46, 0.46], [-0.74, 0.92, 0.84, 0.80], [-0.36, 1.06, 0.96, 0.96], [0.02, 0.98, 0.93, 1.0], [0.45, 0.84, 0.80, 0.92], [0.80, 0.62, 0.58, 0.68], [1.0, 0.32, 0.3, 0.34], [1.06, 0, 0]], { nose: { path: [[0.10, -0.05, 0.08], [-0.03, 0.12, 0.15], [-0.16, 0.34, 0.215]], wide: 1.1 }, ears: 0.26 })
  s.ink(c.hair, FP.hair); s.as(14, 0); s.size = [1.1, 0.3]; pelt(m, f, { end: line(0.55, 1.66, 1.95), off: (_, t) => 0.012 - 0.003 * t, cols: 12, rows: 4 })
  moustache(m, c.hair, { long: 1.10, thick: 0.23, y: -0.36, curl: 0.30, z: 0.94 })
  peaked(m, perch(m, 0.12, 0.70, 0.02, -0.02, -0.16), 0.122, { mat: c.top, band: c.trim, peak: 'hair', high: 0.120, top: 1.34, long: 0.080, badge: 'gold' })
  s.ink('gold'); s.as(13, 6); const h0 = s.on(g, 0.045, along(m, g, 0.045, 0.72), 0.012), h1 = s.on(g, 0.15, along(m, g, 0.15, 0.665), 0.012), mid = s.on(g, 0.10, along(m, g, 0.10, 0.63), 0.014); s.sweep(strand([{ p: h0.p, a: 0.008 }, { p: mid.p, a: 0.008 }, { p: h1.p, a: 0.008 }], [0, 0, 1], 3), { cols: 4, hold: mid.hold })
  for (const q of [1, -1]) { s.ink(c.top); s.as(12, q > 0 ? 0 : 1); patch(m, g, q * 0.165 - 0.048, q * 0.165 + 0.048, 0.585, 0.655, { cols: 3, rows: 1, off: 0.020, lean: q * 0.02 }) }
  watch(m, 0)
  return done(m, { eye: [0.30, 0.04, 0.070, 0.105], iris: 0.05, tall: 1.2, style: 1, round: 2.0, lash: 0.030, brow: [0.10, 0.145, 0.055, 0.05], mouth: [-0.70, 0.17, 0.09], blush: 0.215, irisMat: 'wood', browMat: c.hair, shade: 0.40, deep: 0.6, chin: 0, rest: [0.95, 0, 0.03, -0.12] }, { things: ['watch', null], rests: ['belly', 'hip'], gait: { step: 0.74, sway: 0.85, roll: 0.11, bob: 0.014, arms: 0.9, toes: 0.75, soft: 1, nod: 0.08 }, hangs: 0 })
}

/** Marisol: a barrel on short legs, with forearms like loaves of bread. */
export function marisol(c: Colours, sheets: Sheets, fine: number): Made {
  const barrel: Hoop[] = [
    { y: 0.42, a: 0.285, f: 0.250 }, { y: 0.52, a: 0.335, f: 0.290 }, { y: 0.72, a: 0.402, f: 0.345, b: 0.33 }, { y: 0.94, a: 0.452, f: 0.375, b: 0.35 }, { y: 1.12, a: 0.440, f: 0.345, b: 0.34 }, { y: 1.245, a: 0.340, f: 0.265, b: 0.28 }, { y: 1.310, a: 0.200, f: 0.165, b: 0.18 }, { y: 1.340, a: 0.120, f: 0.11 },
  ]
  const m = start({
    hips: [0, 0.55, 0], belly: [0, 0.72, 0], chest: [0, 0.98, 0], neck: [0, 1.30, 0.015], head: [0, 1.345, 0.025], skull: [0, 1.500, 0.050], face: 0.172, eyes: 0.020,
    clav: [0.10, 1.22, 0], shoulder: [0.370, 1.125, 0], arm: [0.275, 0.265], spread: 0.52, leg: { x: 0.155, hip: 0.50, knee: 0.29, ankle: 0.085, z: 0 }, thigh: 0.15, hand: 1.55, swing: 0.60, waist: [0.36, 0.31, 0.30], sole: 0.275, tall: 1.74,
  }, hoops(UP, barrel, 2), c, sheets, fine)
  const { s, d } = m, body = trunk(d, { swing: false })
  // overalls: trousers and a bib over a checked shirt
  for (const i of both) { s.ink(c.low); s.as(6 + i, 0); leg(m, i, [[0.54, 0.158], [0.42, 0.156], [0.28, 0.142], [0.13, 0.132]], { cols: 9 }); s.ink(c.low); s.as(6 + i, 1); s.sweep(hoops(frame([side(i) * d.leg.x, 0, 0], [0, 1, 0], [0, 0, 1]), [{ y: 0.170, a: 0.128, f: 0.128, sharp: true }, { y: 0.168, a: 0.146, f: 0.146 }, { y: 0.108, a: 0.144, f: 0.144 }, { y: 0.100, a: 0.11, f: 0.11 }], 1), { cols: cols(m, 9), hold: [B.shin + i, 1] }); shoe(m, i, { long: 0.275, wide: 0.082, high: 0.120, mat: c.shoe, out: 0.36, toe: 1.15 }) }
  s.ink(c.top, FP.check, c.trim); s.as(1, 0); s.size = [2.6, 1.0]; const g = s.sweep(hoops(UP, barrel, fine), { cols: cols(m, 16), hold: body, uv: [0.5, 1.5, 0, 1] })
  const low = (y: number): Hoop => { const k = barrel.findIndex(h => h.y > y), a = barrel[k - 1]!, b = barrel[k]!, t = (y - a.y) / (b.y - a.y), e = 0.016; return { y, a: lerp(a.a, b.a, t) + e, f: lerp(a.f, b.f, t) + e, b: lerp(a.b ?? a.f, b.b ?? b.f, t) + e } }
  s.ink(c.low); s.as(2, 0); drawn(m, 'overalls', 2.6, 0.42, p => { for (const q of [-1, 1]) { p.line([[1.3 + q * 0.35, 0.02], [1.3 + q * 0.42, 0.18], [1.3 + q * 0.62, 0.30]], 0.012, [0.9, 0]); p.line([[1.3 + q * 0.9, 0.0], [1.3 + q * 0.88, 0.2]], 0.010, [0.9, 0]) } p.line([[1.3, 0.0], [1.31, 0.13]], 0.010, [1, 0.3]) })
  const pants = s.sweep(hoops(UP, [{ y: 0.40, a: 0.10, f: 0.10 }, { ...barrel[0]!, y: 0.405, a: 0.24, f: 0.21 }, low(0.45), low(0.56), low(0.72), { ...low(0.80), sharp: true }, { ...low(0.803), a: low(0.80).a - 0.018, f: low(0.80).f - 0.018, b: low(0.80).b! - 0.018 }], fine), { cols: cols(m, 16), hold: body, uv: [0.5, 1.5, 0, 1] })
  s.ink(c.low); s.as(12, 0); patch(m, g, -0.105, 0.105, 0.77, 1.085, { cols: 4, rows: 4, off: 0.022 }); s.as(30, 5); patch(m, g, -0.058, 0.058, 0.90, 1.035, { cols: 3, rows: 2, off: 0.032, round: 0.3 })
  for (const q of [1, -1]) { s.ink(c.low); s.as(12, q > 0 ? 2 : 3); strap(m, g, [[q * 0.085, 1.06], [q * 0.120, 1.20], [q * 0.150, 1.285], [q * 0.32, 1.27], [q * 0.44, 1.10], [q * 0.47, 0.80]], 0.030, 0.020); button(m, g, q * 0.086, 1.052, 0.026, 'gold', { part: q > 0 ? 6 : 7, high: 0.040 }) }
  // the belt, a pouch, and tools that swing
  s.ink('wood'); s.as(13, 0); const belt = (u: number): number => 0.012 * Math.sin(u * Math.PI * 2 + 0.6); band(m, pants, 0.605, 0.030, 0.014, { slope: belt }); s.ink('gold'); s.as(13, 1); patch(m, pants, -0.032, 0.032, 0.575, 0.645, { cols: 2, rows: 2, off: 0.030 })
  for (const [u, k, w] of [[0.17, 1, 0.060], [0.83, 7, 0.052], [0.70, 6, 0.045]] as const) { const t = s.on(pants, u, along(m, pants, u, 0.565), 0.030), hold = [B.skirt + k, 1], f = frame(t.p, [0, 1, 0], [t.n[0], 0, t.n[2]]); s.ink(k === 1 ? 'wood' : 'plum'); s.as(16, k); s.sweep(hoops(f, [{ y: -0.12, a: 0.002, f: 0.002 }, { y: -0.115, a: w * 0.72, f: 0.030, n: 3 }, { y: -0.02, a: w, f: 0.038, n: 3 }, { y: 0.050, a: w * 1.04, f: 0.040, n: 3, sharp: true }, { y: 0.050, a: 0.002, f: 0.002 }], fine > 1 ? 2 : 1), { cols: cols(m, 8), hold })
    if (k === 1) { s.ink('sand'); s.as(17, 0); s.sweep(strand([{ p: place(f, [0.014, 0.03, 0]), a: 0.013 }, { p: place(f, [0.018, 0.135, 0.004]), a: 0.013 }], f.z), { cols: cols(m, 5), hold }); s.ink('steel'); s.as(17, 1); lump(m, frame(place(f, [0.018, 0.150, 0.004]), f.x, f.y), [0.026, 0.062, 0.026], hold, { cols: 6, fine: 1 }) } else { s.ink(k === 7 ? 'red' : 'mustard'); s.as(17, k === 7 ? 2 : 3); s.sweep(strand([{ p: place(f, [0, 0.02, 0]), a: 0.016 }, { p: place(f, [0, 0.105, 0]), a: 0.021 }, { p: place(f, [0, 0.125, 0]), a: 0.002 }], f.z), { cols: cols(m, 6), hold }) } }
  // sleeves rolled up over arms like loaves
  arms(m, [g], { cloth: { mat: c.top, pat: FP.check, mat2: c.trim, size: [0.8, 0.3] }, list: [[0.05, 0.124], [0.13, 0.128], [0.20, 0.122], [0.25, 0.116]], cuff: { y0: 0.215, y1: 0.285, r0: 0.128, r1: 0.126, mat: c.trim, thick: 0.020 }, bare: [[0.20, 0.086], [0.29, 0.106], [0.37, 0.122], [0.44, 0.108], [0.51, 0.070], [0.56, 0.058]], hand: { thick: 1.16, wrist: 0.05 }, cols: 10 })
  s.ink(c.extra); s.as(10, 0); muffler(m, [0, 1.330, 0.018], [0.136, 0.126], 0.036, { mat: c.extra }, { ends: [0.105, 0.085], wide: 0.034, fringe: false, turns: 1.1, from: 0.12 })
  const f = skull(m, [[-1.06, 0.06, 0.06], [-1.0, 0.52, 0.48, 0.48], [-0.76, 0.90, 0.82, 0.80], [-0.35, 1.02, 0.93, 0.95], [0.05, 1.0, 0.94, 1.0], [0.48, 0.92, 0.88, 0.98], [0.84, 0.70, 0.66, 0.76], [1.03, 0.36, 0.34, 0.4], [1.10, 0, 0]], { nose: { path: [[0.12, -0.05, 0.07], [-0.04, 0.08, 0.11], [-0.18, 0.23, 0.155]], wide: 1.42 }, ears: 0.24 })
  // short thick hair held back by a cloth
  s.ink(c.hair, FP.hair); s.as(14, 0); s.size = [1.1, 0.36]; pelt(m, f, { end: line(0.74, 1.70, 2.05), off: (th, t) => 0.040 - 0.014 * t + 0.010 * Math.sin(th * 7) * t, cols: 14, rows: 5 })
  const P = (x: number, y: number, z: number): V3 => spot(m, x, y, z); s.as(14, 1); lock(m, [P(0.05, 1.12, 0.55), P(0.12, 1.26, 0.76), P(0.0, 1.20, 1.02), P(-0.14, 1.0, 1.10)], 0.050); s.as(14, 2); lock(m, [P(-0.12, 1.12, 0.50), P(-0.24, 1.28, 0.62), P(-0.42, 1.20, 0.84), P(-0.52, 1.0, 0.90)], 0.046)
  s.ink(c.extra); s.as(15, 3); const fr = perch(m, 0, 0.66, -0.02, 0.20); s.sweep(hoops(fr, [{ y: -0.028, a: 0.150, f: 0.148 }, { y: -0.024, a: 0.178, f: 0.176 }, { y: 0.020, a: 0.176, f: 0.172 }, { y: 0.026, a: 0.148, f: 0.146 }], 1), { cols: cols(m, 12), hold: [B.head, 1] })
  wrench(m, 0, 'steel', 1.18)
  return done(m, { eye: [0.37, 0.03, 0.150, 0.165], iris: 0.105, tall: 1.12, round: 2.4, lash: 0.046, brow: [0.08, 0.235, 0.070, 0.05], mouth: [-0.52, 0.36, 0.16], blush: 0.17, irisMat: 'wood', browMat: c.hair, shade: 0.60, deep: 0.3, chin: 1, rest: [0.80, 0.12, 0, 0.10] }, { things: ['wrench', null], rests: ['hip', 'hip'], gait: { step: 0.90, sway: 0.7, roll: 0.10, bob: 0.026, lift: 0.13, arms: 1.1, toes: 0.4, soft: 0.8, nod: 0.24 }, tails: [[B.tailA, B.neck], [B.tailB, B.neck]] })
}

/** Auntie Bo: a bean with a bun. Whatever is in the bowl, you're getting some. */
export function bo(c: Colours, sheets: Sheets, fine: number): Made {
  const bean: Hoop[] = [
    { y: 0.215, a: 0.318, f: 0.305, b: 0.31, z: -0.012 }, { y: 0.33, a: 0.350, f: 0.345, b: 0.345, z: -0.004 }, { y: 0.52, a: 0.362, f: 0.375, b: 0.335, z: 0.008 }, { y: 0.70, a: 0.322, f: 0.330, b: 0.285, z: 0.004, t: -0.03 }, { y: 0.85, a: 0.268, f: 0.268, b: 0.235, z: -0.012 },
    { y: 0.985, a: 0.236, f: 0.225, b: 0.215, z: -0.012 }, { y: 1.085, a: 0.188, f: 0.158, b: 0.172, z: 0.0 }, { y: 1.145, a: 0.105, f: 0.092, b: 0.10, z: 0.012 },
  ]
  const m = start({
    hips: [0, 0.48, 0], belly: [0, 0.66, 0], chest: [0, 0.86, -0.005], neck: [0, 1.12, 0.010], head: [0, 1.150, 0.018], skull: [0, 1.310, 0.040], face: 0.180, eyes: 0.004,
    clav: [0.06, 1.04, 0], shoulder: [0.206, 0.985, 0], arm: [0.255, 0.235], spread: 0.60, leg: { x: 0.095, hip: 0.46, knee: 0.26, ankle: 0.07, z: 0 }, thigh: 0.05, hand: 1.08, swing: 0.60, waist: [0.35, 0.36, 0.32], sole: 0.200, tall: 1.74,
  }, hoops(UP, bean, 2), c, sheets, fine)
  const { s } = m
  for (const i of both) { s.ink('cloth'); s.as(6 + i, 0); leg(m, i, [[0.34, 0.050], [0.20, 0.044], [0.06, 0.040]], { cols: 6 }); shoe(m, i, { long: 0.200, wide: 0.052, high: 0.072, mat: c.shoe, out: 0.45, toe: 1.18 }) }
  const g = coat(m, bean, { mat: c.top, pat: FP.dots, mat2: 'cloth', sheet: ['dress', 2.1, 1.0, p => { for (const q of [-1, 1]) { p.line([[1.05 + q * 0.62, 0.0], [1.05 + q * 0.60, 0.16], [1.05 + q * 0.54, 0.30]], 0.012, [0.9, 0]); p.line([[1.05 + q * 0.80, 0.0], [1.05 + q * 0.79, 0.22]], 0.012, [0.9, 0]); p.line([[1.05 + q * 0.95, 0.0], [1.05 + q * 0.94, 0.12]], 0.010, [0.9, 0]) } }] }, { hem: c.trim, band: 0.040 })
  apron(m, g, 0.262, 0.735, 1.010, 'cloth', { wide: 0.215, bib: 0.098, trim: c.extra })
  // the pocket is full
  s.ink(c.extra); s.as(13, 3); patch(m, g, -0.085, 0.085, 0.40, 0.575, { cols: 4, rows: 3, off: (_, b) => 0.022 + 0.022 * b, round: 0.35 })
  { const t = s.on(g, 0.03, along(m, g, 0.03, 0.60), 0.045), u = s.on(g, -0.045, along(m, g, -0.045, 0.59), 0.040); s.ink('sand'); s.as(16, 0); lump(m, frame(t.p, [0.25, 1, 0.1], t.n), [0.030, 0.060, 0.026], t.hold, { cols: 7 }); s.ink('mint'); s.as(16, 1); lump(m, frame(u.p, [-0.4, 1, 0.1], u.n), [0.036, 0.048, 0.022], u.hold, { cols: 6, fine: 1 }) }
  arms(m, [g], { cloth: { mat: c.top, pat: FP.dots, mat2: 'cloth', size: [0.5, 0.35] }, list: [[0.03, 0.088], [0.09, 0.104], [0.16, 0.100], [0.215, 0.078]], cuff: { y0: 0.190, y1: 0.235, r0: 0.086, r1: 0.086, mat: c.trim }, bare: [[0.16, 0.056], [0.25, 0.062], [0.33, 0.062], [0.42, 0.050], [0.48, 0.042]], hand: { thick: 1.14, wrist: 0.05 } })
  s.ink(c.trim); s.as(9, 0); collar(m, 1.128, 1.070, [0.098, 0.090, 0.095], [0.172, 0.160, 0.165], 'cloth', { gap: 0.16, z: [0.012, 0.006], thick: 0.012 })
  const f = skull(m, [[-0.98, 0.06, 0.06], [-0.93, 0.44, 0.42, 0.42], [-0.70, 0.84, 0.78, 0.76], [-0.34, 1.04, 0.94, 0.94], [0.04, 1.02, 0.94, 1.0], [0.44, 0.92, 0.86, 0.96], [0.80, 0.68, 0.64, 0.74], [1.0, 0.34, 0.32, 0.36], [1.06, 0, 0]], { nose: { path: [[0.06, -0.05, 0.07], [-0.05, 0.10, 0.12], [-0.16, 0.25, 0.165]], wide: 1.2 }, ears: 0.20 })
  // hair combed up into a bun as big as a loaf, with a wooden spoon to hold it
  s.ink(c.hair, FP.hair); s.as(14, 0); s.size = [1.1, 0.4]; pelt(m, f, { end: line(0.84, 1.52, 1.92), off: (_, t) => 0.026 - 0.012 * t * t, cols: 14, rows: 5 })
  const K = perch(m, 0.02, 1.62, -0.16, 0.12); s.as(14, 1); s.size = [0.5, 0.3]; lump(m, K, [0.142, 0.122, 0.136], [B.hat, 1], { cols: 12, uv: [0, 1, 0, 1], fine: fine > 1 ? 2 : 1 }); s.ink(c.trim); s.as(15, 3); s.sweep(hoops(perch(m, 0.02, 1.06, -0.12, 0.12), [{ y: -0.02, a: 0.066, f: 0.066 }, { y: -0.012, a: 0.092, f: 0.090 }, { y: 0.014, a: 0.090, f: 0.088 }, { y: 0.024, a: 0.060, f: 0.060 }], 1), { cols: cols(m, 10), hold: [B.hat, 1] })
  s.ink('wood'); s.as(17, 0); s.sweep(strand([{ p: place(K, [0.17, -0.065, 0.02]), a: 0.002 }, { p: place(K, [0.168, -0.064, 0.02]), a: 0.012 }, { p: place(K, [-0.15, 0.075, -0.01]), a: 0.012 }], [0, 0, 1]), { cols: cols(m, 5), hold: [B.hat, 1] }); s.as(17, 1); lump(m, frame(place(K, [-0.195, 0.095, -0.014]), [-1, 0.44, 0], [0, 0, 1]), [0.040, 0.058, 0.018], [B.hat, 1], { cols: 7, fine: 1 })
  bowl(m, 0, 'ice', 'cream', 0.135); spoon(m, 1, 'wood', { long: 0.17, down: true })
  return done(m, { eye: [0.40, 0.02, 0.150, 0.150], iris: 0.10, tall: 1.2, style: 1, round: 2.0, lash: 0.046, brow: [0.17, 0.15, 0.036, 0.07], mouth: [-0.48, 0.33, 0.20], blush: 0.215, irisMat: 'wood', browMat: c.hair, shade: 0.80, chin: 0.5, rest: [0, 1, 0.02, -0.06] }, { things: ['bowl', 'spoon'], gait: { step: 0.72, sway: 0.7, roll: 0.09, bob: 0.018, toes: 0.4, soft: 0.8, nod: 0.26 } })
}
void beard; void bird; void brim
