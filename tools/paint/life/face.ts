// Paints a face: once whole at rest, then its brows, its eyes and its mouth again for everything they can do (src/world/life/face.ts says where each one lies).
// Everybody's face is a small program that draws itself with the brows, eyes and mouth it is asked for, so a piece always fits exactly into the whole.
import type { V2 } from '../../../src/world/life/flesh'
import { CORNER, FACE_K, faceRoom, type Eye, type Look, type Mouth } from '../../../src/world/life/face'
import type { Easel } from './easel'

/** draws a whole face like this. Metres, seen from in front, x to their right, y up */
export type FaceDrawing = (e: Easel, how: Look) => void
/** at: the corner of its room on the sheet. base: the skin. middle: how high the middle of the head is in the drawing's own metres. size: 1 = our girl's head. fine: as in faceRoom */
export function paintFace(e: Easel, at: V2, base: string, draw: FaceDrawing, o: { middle?: number; size?: number; fine?: number } = {}): void {
  const size = o.size ?? 1, k = (FACE_K * (o.fine ?? 1)) / size, room = faceRoom(o.fine), from = (x: number, y: number): V2 => [CORNER[0] * size + x / k, (o.middle ?? 0) + CORNER[1] * size - y / k]
  e.on({ at, from: from(0, 0), k, size: [room.whole[0] / k, room.whole[1] / k] }, base, () => draw(e, { brows: 'rest', eyes: 'rest', mouth: 'rest' }))
  for (const d of room.drawn) { const [x, y, w, h] = room.pieces[d.part]; e.on({ at: [at[0] + d.at[0] - 2, at[1] + d.at[1] - 2], from: from(x - 2, y - 2), k, size: [(w + 4) / k, (h + 4) / k] }, base, () => draw(e, { brows: d.part === 'brows' && d.name !== 'plain' ? (d.name as Look['brows']) : 'rest', eyes: d.part === 'brows' ? 'none' : d.part === 'eyes' ? (d.name as Eye) : 'rest', mouth: d.part === 'mouth' ? (d.name as Mouth) : 'rest' })) }
}

// ---- what faces are made of
export interface FaceInk { skin: string; skinPale: string; skinRed: string; skinDeep: string; hair: string; hairPale: string; white: string; mouth: string; tongue: string; tooth: string }
export interface EyeShape { at: V2; r: V2; /** how much of it is pupil */ pupil: number; /** how thick the lashes are, in metres */ lash?: number; /** the colour round the pupil, if it has one */ iris?: string; /** how far the upper lid hangs, 0..0.5 */ lid?: number; /** the outer corner: 1 up, -1 down */ slant?: number; /** two lashes that stick out */ lashes?: boolean }
/** one eye: cream, a big dark pupil, one white dot, a thick line of lashes. how: which way it looks, how far its lid is down */
export function eye(e: Easel, c: FaceInk, s: EyeShape, how: Eye): void {
  if (how === 'none') return
  const { at: [x, y], r: [w0, h0] } = s, big = how === 'wide' ? 1.15 : 1, w = w0 * big, h = h0 * big, lash = s.lash ?? 0.0105
  if (how === 'shut') { shut(e, [x, y - h * 0.36], w * 1.2, false, lash * 1.2); return } if (how === 'glad') { shut(e, [x, y], w * 1.2, true, lash * 1.2); return }
  if (how === 'tight') { shut(e, [x, y - h * 0.2], w * 1.15, false, lash * 1.35); const o = Math.sign(x); for (const [dy, l] of [[0.3, 0.55], [-0.45, 0.5]] as const) e.stroke([[x + o * w * 0.95, y - h * 0.2], [x + o * w * (0.95 + l), y - h * 0.2 + h * dy]], 'ink', { wide: [0.006, 0.0015] }); e.stroke([[x - w * 0.7, y + h * 0.35], [x, y + h * 0.18], [x + w * 0.7, y + h * 0.38]], c.skinDeep, { wide: [0, 0.007, 0] }); return }
  const look: V2 = how === 'work' ? [0.05, -0.2] : how === 'left' ? [-0.26, 0.02] : how === 'right' ? [0.32, 0.02] : [0.08, 0], k = how === 'wide' ? s.pupil * 0.7 : s.pupil, p: V2 = [x + look[0] * w, y + look[1] * h]
  const hang = how === 'wide' ? 0 : s.lid ?? 0, out = Math.sign(x) * (s.slant ?? 0) * 0.16
  /** a round dab, cut off where the lid is */
  const lid = how === 'half' ? y - h * 0.06 : hang ? y + h * (1 - hang * 1.6) : 9, dab = (at: V2, r: V2, colour: string, over = false): void => { const l = Array.from({ length: 40 }, (_, i): V2 => { const a = (i / 40) * Math.PI * 2, px = at[0] + Math.cos(a) * r[0]; return [px, Math.min(at[1] + Math.sin(a) * r[1], lid + ((px - x) / w) * h * out - h * 0.1 * ((px - x) / w) ** 2 * Math.sign(hang) + (hang ? 0 : h * 0.16 * ((px - x) / w) ** 2))] }); if (at[1] - r[1] < lid) e.area(l, colour, { round: false, over }) }
  if (how !== 'half') e.spot([x, y], [w + 0.006, h + 0.006], c.skinDeep, { alpha: 0.8 }); dab([x, y], [w, h], c.white); if (s.iris) dab(p, [w * k * 1.28, h * k * 1.24], s.iris); dab(p, [w * k, h * k], 'ink'); if (how !== 'half') dab([p[0] + w * 0.26, p[1] + h * 0.3], [w * 0.24, h * 0.2], c.white, true)
  if (how === 'half') { e.stroke([[x - w * 1.16, y + h * 0.12], [x - w * 0.45, y - h * 0.08], [x + w * 0.45, y - h * 0.08], [x + w * 1.18, y + h * 0.13]], 'ink', { wide: [0.003, lash, lash, 0.003] }); e.stroke([[x - w * 0.9, y + h * 0.62], [x, y + h * 0.82], [x + w * 0.9, y + h * 0.64]], c.skinDeep, { wide: [0, 0.006, 0] }); return } // the lid comes down over it, and its crease shows
  if (hang) { const top = 1 - hang * 1.6, rise = (t: number): number => t * h * out; e.stroke([[x - w * 1.16, y + h * (top - 0.28) + rise(-1.16)], [x - w * 0.5, y + h * top + rise(-0.5)], [x + w * 0.4, y + h * top + rise(0.4)], [x + w * 1.18, y + h * (top - 0.26) + rise(1.18)]], 'ink', { wide: [0.003, lash, lash, 0.003] }); e.stroke([[x - w, y + h * (top + 0.24)], [x, y + h * (top + 0.42)], [x + w, y + h * (top + 0.26)]], c.skinDeep, { wide: [0, 0.007, 0] }) }
  else e.stroke([[x - w * 1.12, y + h * 0.35 - w * out], [x - w * 0.5, y + h * 0.95], [x + w * 0.4, y + h], [x + w * 1.15, y + h * 0.4 + w * out]], 'ink', { wide: [0.003, lash, lash, 0.003] })
  if (s.lashes) for (const [t, u] of [[1.02, 0.5], [0.8, 0.78]] as const) { const o = Math.sign(x); e.stroke([[x + o * w * t, y + h * u], [x + o * w * (t + 0.42), y + h * (u + 0.34)]], 'ink', { wide: [0.007, 0.0015] }) }
}
/** a shut eye: one calm curve that sags, or, upside down, a happy one */
export const shut = (e: Easel, at: V2, w: number, glad: boolean, wide = 0.0125): void => e.stroke([[at[0] - w, at[1] + (glad ? -0.008 : 0.004)], [at[0], at[1] + (glad ? 0.017 : -0.01)], [at[0] + w, at[1] + (glad ? -0.008 : 0.004)]], 'ink', { wide: [0.003, wide, 0.003] })

/** The mouth, wherever a face wears it. at: its middle, s: how wide it is (1 = our girl's), tilt: how much higher its right corner sits. The rest is for the face itself to draw */
export function mouth(e: Easel, c: FaceInk, at: V2, how: Exclude<Mouth, 'rest'>, o: { s?: number; tilt?: number; line?: number; teeth?: boolean } = {}): void {
  const s = o.s ?? 1, tilt = o.tilt ?? 0, line = (o.line ?? 0.009) * Math.sqrt(s), m = (x: number, y: number): V2 => [at[0] + x * s, at[1] + y * s + x * tilt], ink = (l: V2[], k = 1): void => e.stroke(l, 'ink', { wide: [line * 0.4, line * k, line * k, line * 0.45] }), teeth = o.teeth !== false
  /** an open mouth: dark, a strip of teeth above, the tongue below, and the upper lip as one line */
  const open = (w: number, up: number, down: number, tooth: number, tongue: number): void => {
    e.area([m(-w, up * 0.6), m(-w * 0.4, up), m(w * 0.4, up), m(w, up * 0.6), m(w * 0.78, -down * 0.6), m(w * 0.3, -down), m(-w * 0.3, -down), m(-w * 0.78, -down * 0.6)], c.mouth)
    if (tongue) e.area([m(-w * 0.5, -down * 0.72), m(0, -down * 0.72 + tongue), m(w * 0.5, -down * 0.72), m(w * 0.28, -down * 0.96), m(-w * 0.28, -down * 0.96)], c.tongue)
    if (tooth && teeth) e.area([m(-w * 0.8, up * 0.62), m(-w * 0.35, up * 0.95), m(w * 0.35, up * 0.95), m(w * 0.8, up * 0.62), m(w * 0.66, up * 0.7 - tooth), m(0, up * 0.8 - tooth), m(-w * 0.66, up * 0.7 - tooth)], c.tooth)
    ink([m(-w * 1.06, up * 0.55), m(-w * 0.4, up * 1.02), m(w * 0.4, up * 1.02), m(w * 1.08, up * 0.6)])
  }
  switch (how) {
    case 'm': ink([m(-0.036, 0.002), m(-0.012, -0.005), m(0.014, -0.004), m(0.044, 0.007)], 1.15); e.stroke([m(-0.012, -0.018), m(0.004, -0.021), m(0.02, -0.017)], c.skinDeep, { wide: [0, 0.006, 0] }); break
    case 'a': open(0.036, 0.012, 0.043, 0.012, 0.016); break
    case 'e': open(0.046, 0.01, 0.022, 0.013, 0); break
    case 'o': e.spot(m(0.004, -0.012), [0.019 * s, 0.023 * s], c.mouth); e.stroke(Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI * 2 + 0.6; return m(0.004 + Math.cos(a) * 0.0195, -0.012 + Math.sin(a) * 0.0235) }), 'ink', { wide: [line * 0.5, line * 0.85, line * 0.4, line * 0.7, line * 0.5] }); break
    case 'f': e.area([m(-0.024, 0.006), m(0.024, 0.006), m(0.02, -0.012), m(-0.018, -0.013)], c.tooth, { round: false }); ink([m(-0.036, 0.008), m(-0.008, 0.007), m(0.014, 0.008), m(0.042, 0.012)]); e.stroke([m(-0.028, -0.013), m(0.002, -0.017), m(0.034, -0.011)], c.skinDeep, { wide: [0.002, 0.008, 0.002] }); break
    case 'laugh': open(0.056, 0.016, 0.046, 0.015, 0.017); break
    case 'worried': ink([m(-0.04, -0.014), m(-0.016, -0.001), m(0.012, -0.01), m(0.042, -0.004)], 1.1); break
    case 'gasp': open(0.026, 0.012, 0.037, 0, 0); break
    case 'grit': e.area([m(-0.044, 0.006), m(0.05, 0.01), m(0.046, -0.024), m(-0.038, -0.026)], c.tooth, { round: false }); for (const x of [-0.022, 0.002, 0.026]) e.stroke([m(x, 0.006), m(x + 0.001, -0.024)], c.mouth, { wide: [0.003, 0.003] }); e.stroke([m(-0.04, -0.009), m(0.047, -0.007)], c.mouth, { wide: [0.003, 0.004, 0.003] }); ink([m(-0.05, 0.008), m(0, 0.007), m(0.02, 0.009), m(0.056, 0.012)]); ink([m(-0.044, -0.026), m(0, -0.028), m(0.02, -0.027), m(0.05, -0.024)], 0.8); break
    case 'sad': ink([m(-0.036, -0.02), m(-0.012, -0.004), m(0.014, -0.004), m(0.038, -0.018)], 1.1); break
    case 'work': ink([m(-0.034, -0.004), m(-0.008, -0.01), m(0.012, -0.008), m(0.034, 0)], 1.1); e.area([m(0.008, -0.006), m(0.03, -0.003), m(0.032, -0.02), m(0.018, -0.026), m(0.008, -0.018)], c.tongue)
  }
}

/** Our girl with the red hood, exactly as Mo liked her: one brow is always up, a grin to one side with a gap in it, freckles, a short fringe that sticks out. Drawn in the metres of her body, the middle of her head is 1.072 up */
export const herFace = (c: FaceInk): FaceDrawing => (e, how) => {
  e.area([[-0.12, 1.2], [0.12, 1.2], [0.1, 1.08], [-0.1, 1.08]], c.skinPale, { alpha: 0.6, blur: 0.03 }); for (const s of [-1, 1]) e.spot([s * 0.098, 1.022], [0.034, 0.024], c.skinRed, { alpha: 0.75, blur: 0.008 }); e.area([[-0.13, 0.965], [0, 0.945], [0.13, 0.965], [0.1, 0.87], [-0.1, 0.87]], c.skinDeep, { alpha: 0.6, blur: 0.012 })
  for (const [x, y] of [[-0.105, 1.038], [-0.082, 1.03], [-0.093, 1.012], [0.085, 1.034], [0.108, 1.026], [0.096, 1.01]] as const) e.spot([x, y], [0.0042, 0.0042], c.skinDeep)
  eye(e, c, { at: [-0.062, 1.088], r: [0.025, 0.033], pupil: 0.72 }, how.eyes); eye(e, c, { at: [0.062, 1.09], r: [0.026, 0.034], pupil: 0.72 }, how.eyes)
  const b = how.brows, lift = b === 'up' ? 0.028 : b === 'glad' ? 0.014 : b === 'down' ? -0.012 : 0, inner = b === 'down' ? -0.014 : b === 'worried' ? 0.022 : 0, outer = b === 'worried' ? -0.012 : 0
  e.stroke([[-0.098, 1.136 + lift * 0.8 + outer], [-0.065, 1.142 + lift + outer * 0.2], [-0.026, 1.132 + lift + inner]], c.hair, { wide: [0.007, 0.018, 0.013] }); e.stroke([[0.026, 1.148 + lift + inner * 0.9], [0.062, 1.168 + lift + outer * 0.9], [0.102, 1.154 + lift + outer * 1.6]], c.hair, { wide: [0.013, 0.019, 0.006] })
  if (how.mouth !== 'rest') mouth(e, c, [0.006, 0.99], how.mouth, { tilt: 0.12 })
  else { const m = (x: number, y: number): V2 => [0.006 + x, 0.99 + y]; e.area([m(-0.044, 0.006), m(-0.01, -0.002), m(0.03, 0.006), m(0.062, 0.022), m(0.05, -0.018), m(0.012, -0.034), m(-0.026, -0.022)], c.mouth); e.area([m(-0.034, 0.002), m(-0.008, -0.004), m(0.028, 0.003), m(0.052, 0.012), m(0.046, -0.004), m(0.012, -0.015), m(-0.02, -0.011)], c.tooth); e.area([m(0, 0), m(0.011, 0), m(0.012, -0.016), m(0.001, -0.016)], c.mouth, { round: false }); e.stroke([m(-0.05, 0.01), m(-0.01, -0.002), m(0.03, 0.006), m(0.068, 0.028)], 'ink', { wide: [0.004, 0.0085, 0.0085, 0.005] }) }
  e.area([[-0.18, 1.27], [0.18, 1.27], [0.15, 1.2], [0.104, 1.186], [0.088, 1.212], [0.05, 1.178], [0.03, 1.206], [-0.012, 1.168], [-0.03, 1.204], [-0.082, 1.182], [-0.1, 1.21], [-0.15, 1.19]], c.hair); e.stroke([[-0.09, 1.236], [-0.05, 1.216], [-0.016, 1.182]], c.hairPale, { wide: [0, 0.011, 0] }); e.stroke([[0.09, 1.234], [0.07, 1.212], [0.054, 1.19]], c.hairPale, { wide: [0, 0.01, 0] })
  e.stroke(Array.from({ length: 25 }, (_, i): V2 => { const a = (i / 24) * Math.PI * 2; return [Math.sin(a) * 0.175, 1.075 + Math.cos(a) * 0.187] }), 'ink', { wide: [0.05, 0.043, 0.05, 0.043, 0.05] }) // the shade of the hood lies round the face
}
