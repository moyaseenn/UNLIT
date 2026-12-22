// Paints the sheet of somebody in town: a face that can do everything, hair, a hat, an ear, hands. src/world/life/town says who looks how and where everything lies.
import { mix, type V2 } from '../../../src/world/life/flesh'
import { FINE, HANDS_AT, HALF, mouthAt, PATCH, SHEET, type Patch } from '../../../src/world/life/town/head'
import type { Features } from '../../../src/world/life/town/looks'
import { eye, mouth, paintFace, type FaceDrawing, type FaceInk } from './face'
import { Easel, hand, underLamp } from './easel'
import { paintHand } from './hand'

export interface TownPaint { face: FaceInk; /** the hat's or the scarf's cloth and what trims it, as paint */ hat: string; trim: string; /** 0 a kid .. 1 very old */ old: number }
/** skins as they look in the light of a lamp: plain, light, red, deep */
const SKINS: Record<string, [string, string, string, string]> = { skin: ['#f0b78a', '#fbd3a8', '#dd7f64', '#c07658'], skinMid: ['#d39664', '#eab484', '#c06247', '#9c5b3f'], skinDark: ['#b0714a', '#d09566', '#9f4d38', '#7a442c'], skinDeep: ['#8f5b42', '#b27c58', '#8f4033', '#5a3428'] }
/** hair: plain, light, and the ink that lies between the strands */
const HAIRS: Record<string, [string, string]> = { hair: ['#41302f', '#6d5148'], wood: ['#7a4a30', '#b0744a'], redDark: ['#b04f29', '#e58a45'], cloth: ['#cdbb9c', '#f1e4c8'], mustard: ['#d29a45', '#f3cb7c'], white: ['#ddd3c2', '#fbf4e2'], iron: ['#8f8a86', '#bfb8ae'] }
export function townPaint(q: Features, c: { skin: string; hair: string }, hat: string, trim: string): TownPaint {
  const [skin, skinPale, skinRed, skinDeep] = SKINS[c.skin] ?? SKINS.skin!, [hair, hairPale] = HAIRS[q.hair ?? c.hair] ?? HAIRS.hair!, lit = Object.fromEntries(Object.entries({ skin, skinPale, skinRed, skinDeep, hair, hairPale, white: '#fff4de', mouth: '#7a2230', tongue: '#e0705f', tooth: q.old > 0.6 ? '#f6e3b8' : '#fff2da' }).map(([k, v]) => [k, underLamp(v)])) as unknown as FaceInk
  return { face: lit, hat, trim, old: q.old }
}

/** a colour, this much lighter (more than 1) or darker */
const shade = (c: string, k: number): string => '#' + [1, 3, 5].map(i => Math.round(Math.min(255, parseInt(c.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('')

/** A face in town. The middle of the head is 0. Everybody's drawn with the same few strokes, and nobody with the same measures */
export const townFace = (q: Features, c: FaceInk): FaceDrawing => (e, how) => {
  const X = q.wide, Y = q.high, p = (x: number, y: number): V2 => [x * X, y * Y], old = q.old, eyeY = 0.014, my = mouthAt(q), NOSE = -my - (q.moustache ? 0.046 : 0.034)
  // the big soft shapes: a light forehead, red cheeks, the shade under the brows, under the nose and under the chin
  e.area([p(-0.12, 0.14), p(0.12, 0.14), p(0.09, 0.02), p(-0.09, 0.02)], c.skinPale, { alpha: 0.6, blur: 0.03 }); e.area([p(-0.17, -0.105), p(0, -0.135), p(0.17, -0.105), p(0.13, -0.21), p(-0.13, -0.21)], c.skinDeep, { alpha: 0.6, blur: 0.014 })
  for (const s of [-1, 1]) { e.spot(p(s * (0.094 + 0.008 * q.cheek), -0.05), [0.03 + 0.012 * q.cheek, 0.021 + 0.009 * q.cheek], c.skinRed, { alpha: 0.3 + 0.45 * q.blush, blur: 0.009 }); e.area([p(s * 0.165, 0.12), p(s * 0.19, 0.12), p(s * 0.19, -0.12), p(s * 0.15, -0.1)], c.skinDeep, { alpha: 0.45, blur: 0.014 }) }
  e.spot([0, -NOSE * 0.62], [0.024 * q.noseSize, 0.022 * q.noseSize], c.skinRed, { alpha: 0.35 + 0.35 * q.blush, blur: 0.009 }); e.area([[-0.03 * q.noseSize, -NOSE + 0.004], [0.03 * q.noseSize, -NOSE + 0.004], [0.022, -NOSE - 0.012], [-0.018, -NOSE - 0.013]], c.skinDeep, { alpha: 0.75, blur: 0.005 }); for (const s of [-1, 1]) e.spot([s * 0.0105 * q.noseSize, -NOSE + 0.003], [0.0042, 0.003], c.mouth, { alpha: 0.8 })
  if (q.stubble) e.area([p(-0.12, -0.03), p(-0.05, -0.062), p(0.05, -0.062), p(0.12, -0.03), p(0.13, -0.2), p(-0.13, -0.2)], c.hair, { alpha: 0.32, blur: 0.012 })
  if (q.freckles) for (const [x, y] of [[-0.1, -0.034], [-0.078, -0.04], [-0.09, -0.058], [0.081, -0.036], [0.103, -0.044], [0.091, -0.062]] as const) e.spot(p(x, y), [0.0042, 0.0042], c.skinDeep); if (q.mole) { e.spot(p(q.mole * 0.066, my - 0.004), [0.0058, 0.0055], c.skinDeep); e.spot(p(q.mole * 0.066 - 0.001, my - 0.003), [0.0036, 0.0034], 'ink') }
  // three lines for age at most, and one side always has a little more of them
  const ex = q.apart, w = q.eye, h = q.eye * q.tall, line = (l: V2[], wide: number, colour = c.skinDeep): void => e.stroke(l, colour, { wide: [0, wide, wide * 0.8, 0] })
  // round cheeks of a grown-up have a shape: the light sits high on them, and one short stroke goes round below. On a child it would look like a wrinkle
  if (q.cheek > 0.7 && q.old > 0.3) for (const s of [-1, 1]) { e.spot(p(s * 0.098, -0.034), [0.02, 0.0095], c.skinPale, { alpha: 0.5, blur: 0.006 }); line([p(s * 0.136, -0.05), p(s * 0.127, -0.079), p(s * 0.096, -0.09)], 0.0052) }
  if (old > 0.35) for (const s of [-1, 1]) line([p(s * 0.034 * q.noseSize, -NOSE + 0.012), p(s * 0.058, -NOSE - 0.014), p(s * (0.066 + 0.01 * q.wide2), my - 0.012)], 0.004 + 0.0055 * old)
  if (old > 0.5) for (const s of [-1, 1]) { line([[s * (ex - w * 1.05) * X, eyeY - h * 1.12], [s * ex * X, eyeY - h * 1.52], [s * (ex + w * 1.1) * X, eyeY - h * 1.08]], 0.0065); for (const [dy, l] of [[0.25, 0.75], [-0.2, 0.95], [-0.62, 0.7]] as const) if (old > 0.7 || dy === -0.2) line([[s * (ex + w * 1.45) * X, eyeY + h * dy], [s * (ex + w * (1.45 + l * 0.6)) * X, eyeY + h * dy * 1.35], [s * (ex + w * (1.45 + l)) * X, eyeY + h * dy * 1.9]], 0.005) }
  if (old > 0.65) { line([p(-0.062, 0.098), p(-0.01, 0.106), p(0.05, 0.096)], 0.006); line([p(-0.04, 0.119), p(0.014, 0.124), p(0.064, 0.114)], 0.0052) }
  // the eyes and over them the brows, which do most of the work
  for (const s of [-1, 1]) eye(e, c, { at: [s * ex * X, eyeY + (s > 0 ? 0.0015 : 0)], r: [w * (s > 0 ? 1.03 : 1), h * (s > 0 ? 1.03 : 1)], pupil: old > 0.7 ? 0.7 : 0.73, lash: 0.0078 + w * 0.09, iris: q.iris, lid: q.lid, slant: q.slant, lashes: q.lashes }, how.eyes)
  const white = q.old > 0.6 && parseInt(c.hair.slice(1, 3), 16) > 95, bushy = q.brow > (white ? 0.0135 : 0.0165), BROW = white ? shade(c.hair, bushy ? 0.82 : 0.72) : c.hair // white brows would get lost on the skin
  const b = how.brows, lift = b === 'up' ? 0.024 : b === 'glad' ? 0.012 : b === 'down' ? -0.012 : 0, inner = b === 'down' ? -0.013 : b === 'worried' ? 0.02 : 0, outer = b === 'worried' ? -0.012 : 0, bw = q.brow
  for (const s of [-1, 1]) {
    const y0 = eyeY + q.above * Y + lift + (s > 0 ? 0.006 : 0), arch = 0.011 * q.bend, l: V2[] = [[s * (ex - w * 1.35) * X, y0 + inner - arch * 0.5], [s * (ex + w * 0.1) * X, y0 + arch + outer * 0.2], [s * (ex + w * 1.7) * X, y0 - arch * 0.6 + outer]]
    if (!bushy) { e.stroke(l, BROW, { wide: [bw * 0.75, bw, bw * 0.3] }); continue }
    // Real bushy ones: every hair lies along the brow, the outer ones hang over its end, and below there's the shade they throw. (Hairs that stand up look like the lashes of a shut eye)
    const on = (t: number, up = 0): V2 => { const u = t * 2, i = u < 1 ? 0 : 1, k = u - i; return [mix(l[i]![0], l[i + 1]![0], k), mix(l[i]![1], l[i + 1]![1], k) + up - (t > 0.8 ? (t - 0.8) * 0.02 * (0.4 + q.old) : 0)] }
    e.stroke([on(0.02, -bw * 0.5), on(0.5, -bw * 0.5), on(0.95, -bw * 0.35)], c.skinDeep, { wide: [bw * 0.3, bw * 0.55, 0], alpha: 0.8 }); e.stroke([on(0), on(0.25, bw * 0.06), on(0.5, bw * 0.04), on(0.78), on(1.04, -bw * 0.1)], BROW, { wide: [bw * 0.8, bw * 1.12, bw * 1.05, bw * 0.7, bw * 0.12] })
    for (let i = 0; i < 9; i++) { const t = i / 9, low = i % 3 === 1 ? 0.05 : i % 3 ? -0.3 : 0.3; e.stroke([on(t, bw * (low - 0.16)), on(t + 0.13, bw * (low + 0.06)), on(Math.min(1.12, t + 0.27), bw * (low + 0.12) * (1 - t * 0.5))], i % 2 ? c.hairPale : shade(c.hair, white ? 0.58 : 0.7), { wide: [0.001, 0.0042, 0.0008], seed: i + 3 }) }
    e.stroke([on(0.03, -bw * 0.52), on(0.45, -bw * 0.5), on(0.9, -bw * 0.34)], 'ink', { wide: [0, 0.0034, 0] })
  }
  // the mouth
  const at: V2 = [0.004, my * Y], k = q.wide2, tilt = q.tilt, m = (x: number, y: number): V2 => [at[0] + x * k, at[1] + y * k + x * tilt], ink = (l: V2[], wide = 0.0088): void => e.stroke(l, 'ink', { wide: [wide * 0.4, wide, wide, wide * 0.45] }), low = (y: number): void => line([m(-0.014, y), m(0.003, y - 0.0035), m(0.02, y + 0.001)], 0.006)
  if (how.mouth !== 'rest') mouth(e, c, at, how.mouth, { s: k, tilt, teeth: true })
  else switch (q.mouth) {
    case 'smile': ink([m(-0.046, 0.01), m(-0.018, -0.008), m(0.016, -0.008), m(0.05, 0.012)]); for (const s of [-1, 1]) ink([m(s * 0.05 - 0.003, 0.016), m(s * 0.053, 0.008), m(s * 0.05, 0.002)], 0.0055); low(-0.026); break
    case 'smirk': ink([m(-0.034, -0.002), m(-0.008, -0.008), m(0.022, -0.002), m(0.05, 0.018)]); ink([m(0.05, 0.026), m(0.057, 0.018), m(0.054, 0.009)], 0.006); low(-0.024); break
    case 'grin': case 'gap': case 'tooth': e.area([m(-0.05, 0.008), m(-0.012, 0), m(0.02, 0.001), m(0.054, 0.014), m(0.042, -0.02), m(0.004, -0.034), m(-0.034, -0.02)], c.mouth); if (q.mouth !== 'tooth') e.area([m(-0.04, 0.005), m(-0.01, -0.002), m(0.02, -0.001), m(0.045, 0.008), m(0.038, -0.006), m(0.004, -0.013), m(-0.03, -0.007)], c.tooth); if (q.mouth === 'gap') e.area([m(-0.003, 0), m(0.007, 0), m(0.008, -0.015), m(-0.002, -0.015)], c.mouth, { round: false }); if (q.mouth === 'tooth') { e.area([m(0.012, 0), m(0.025, 0.002), m(0.024, -0.012), m(0.013, -0.013)], c.tooth, { round: false }); e.area([m(-0.022, -0.012), m(-0.011, -0.016), m(-0.012, -0.027), m(-0.022, -0.024)], c.tooth, { round: false }) } ink([m(-0.056, 0.012), m(-0.014, 0), m(0.02, 0.001), m(0.06, 0.018)]); break
    case 'lips': { const r = q.lips ?? c.skinRed; e.area([m(-0.036, -0.001), m(-0.012, 0.0105), m(0.002, 0.006), m(0.016, 0.0115), m(0.04, 0.003), m(0.018, -0.0195), m(-0.012, -0.02)], r); e.stroke([m(-0.01, -0.013), m(0.012, -0.0125)], c.skinPale, { wide: [0, 0.006, 0], alpha: 0.7 }); ink([m(-0.041, 0.002), m(-0.012, -0.003), m(0.016, -0.0025), m(0.045, 0.007)], 0.0066); break }
    case 'line': ink([m(-0.038, -0.004), m(-0.012, 0), m(0.014, -0.004), m(0.04, 0)]); low(-0.02); break
    case 'pout': e.area([m(-0.017, -0.004), m(0.002, 0.001), m(0.021, -0.003), m(0.013, -0.018), m(-0.009, -0.0185)], c.skinRed); ink([m(-0.022, 0.001), m(0.002, -0.004), m(0.026, 0.002)], 0.0078); break
  }
}

/** Paints everything: q how somebody looks, c their colours, on an easel as big as SHEET */
export function paintTown(q: Features, c: TownPaint): Easel {
  const e = new Easel(...SHEET), f = c.face, rnd = hand(q.way + 5), on = (name: Patch, base: string, work: () => void): void => { const [x, y, w, h] = PATCH[name]; e.on({ at: [x - 2, y - 2], from: [-2, 2], k: 1, size: [w + 4, h + 4] }, base, work) }
  paintFace(e, [0, 0], f.skin, townFace(q, f), { fine: FINE })
  // hair: strands from the crown (above) down to its tips, dots are metres here
  for (const name of ['hair', 'beard'] as const) on(name, f.hair, () => { const [, , w, h] = PATCH[name], n = name === 'hair' ? 26 : 14; e.area([[0, 0], [w, 0], [w, -h * 0.22], [0, -h * 0.22]], shade(f.hair, 0.72), { alpha: 0.7, blur: 8, round: false }); for (let i = 0; i < n; i++) { const x = ((i + rnd() * 0.8) / n) * w, y = -h * (0.05 + rnd() * 0.45), l = h * (0.3 + rnd() * 0.55); e.stroke([[x, y], [x + (rnd() - 0.5) * 7, y - l * 0.5], [x + (rnd() - 0.5) * 9, y - l]], i % 3 ? f.hairPale : shade(f.hair, 0.6), { wide: [0, 2.6 + rnd() * 3, 1.6, 0], alpha: 0.85, seed: i + 1 }) } for (let i = 0; i < n * 0.45; i++) { const x = ((i + rnd() * 0.7) / (n * 0.45)) * w; e.stroke([[x, -h * (0.35 + rnd() * 0.3)], [x + (rnd() - 0.5) * 5, -h * 0.8], [x + (rnd() - 0.5) * 6, -h - 2]], 'ink', { wide: [0, 1.6 + rnd() * 1.2, 2.2] }) } })
  // cloth: folds that run down, a hem, and one row of stitches
  const [, , w, h] = PATCH.hat; on('hat', c.hat, () => {
    e.area([[0, 0], [w, 0], [w, -h * 0.3], [0, -h * 0.3]], shade(c.hat, 1.16), { alpha: 0.6, blur: 12, round: false }); for (let i = 0; i < 13; i++) { const x = ((i + rnd() * 0.8) / 13) * w, y = -h * (0.1 + rnd() * 0.3); e.stroke([[x, y], [x + (rnd() - 0.5) * 14, -h * 0.55], [x + (rnd() - 0.5) * 18, -h * (0.75 + rnd() * 0.2)]], shade(c.hat, i % 2 ? 0.72 : 1.22), { wide: [0, 5 + rnd() * 5, 2, 0], alpha: 0.75, seed: i }) }
    const pattern = q.way % 4; if (['headscarf', 'wrap', 'knot'].includes(q.top) && pattern < 3) for (let j = 0; j < 4; j++) for (let i = 0; i < 16; i++) { const x = ((i + (j % 2) * 0.5 + 0.25) / 16) * w, y = -h * (0.16 + j * 0.18); if (pattern === 0) e.spot([x, y], [3.4, 3.4], c.trim); else if (pattern === 1) for (let k = 0; k < 4; k++) e.spot([x + Math.cos(k * 1.57 + 0.4) * 3.4, y + Math.sin(k * 1.57 + 0.4) * 3.4], [2.3, 2.3], c.trim); else e.stroke([[x - 4, y - 3], [x, y + 3], [x + 4, y - 3]], c.trim, { wide: [2.4, 2.8, 2.4], cut: true }) }
    e.area([[0, -h * 0.9], [w, -h * 0.9], [w, -h - 3], [0, -h - 3]], c.trim, { round: false }); e.stroke([[0, -h * 0.895], [w / 2, -h * 0.9], [w, -h * 0.895]], 'ink', { wide: [1.8, 2.2, 1.8] }); for (let i = 0; i < 22; i++) e.stroke([[(i / 22) * w + 3, -h * 0.945], [(i / 22) * w + 9, -h * 0.95]], shade(c.trim, 0.6), { wide: [1.6, 1.6] })
    for (let i = 0; i < 6; i++) { const x = (0.08 + (i + rnd() * 0.5) / 6.4) * w; e.stroke([[x, -h * 0.87], [x + (rnd() - 0.5) * 8, -h * 0.68], [x + (rnd() - 0.5) * 12, -h * (0.5 + rnd() * 0.12)]], 'ink', { wide: [2.6, 1.8, 0] }) }
  })
  on('trim', c.trim, () => { const [, , a, b] = PATCH.trim; for (let i = 0; i < 9; i++) { const x = ((i + rnd() * 0.7) / 9) * a; e.stroke([[x, 0], [x + (rnd() - 0.5) * 6, -b * 0.5], [x + (rnd() - 0.5) * 6, -b]], shade(c.trim, i % 2 ? 0.7 : 1.22), { wide: [0, 5, 3, 0], alpha: 0.7 }) } })
  on('ear', f.skin, () => { const m = 26, n = 27; e.spot([m, -n], [18, 20], f.skinRed, { alpha: 0.75, blur: 3 }); e.stroke([[m - 9, -n + 14], [m + 8, -n + 17], [m + 13, -n + 2], [m + 6, -n - 12], [m - 2, -n - 17]], f.skinDeep, { wide: [2, 5, 5, 4, 1] }); e.stroke([[m - 12, -n + 4], [m - 2, -n + 7], [m + 3, -n - 1], [m - 3, -n - 8]], 'ink', { wide: [0.5, 3, 3.2, 0.5] }) })
  on('skin', f.skin, () => { const [, , a, b] = PATCH.skin; e.area([[-2, -b * 0.35], [a + 2, -b * 0.35], [a + 2, -b - 2], [-2, -b - 2]], f.skinDeep, { alpha: 0.85, blur: 6, round: false }) })
  for (const [name, colour] of [['gold', '#a87322'], ['iron', '#2b2c38'], ['wood', '#8a5630'], ['glass', '#a9c4c0']] as const) on(name, colour, () => { const [, , a, b] = PATCH[name]; e.stroke([[a * 0.35, -4], [a * 0.3, -b * 0.6]], shade(colour, 1.45), { wide: [4, 3, 0] }); e.stroke([[a * 0.8, -b * 0.3], [a * 0.8, -b]], shade(colour, 0.6), { wide: [0, 4, 5] }) })
  paintHand(e, HANDS_AT, { skin: f.skin, skinPale: f.skinPale, skinRed: f.skinRed, skinDeep: f.skinDeep, old: c.old }); void HALF; return e
}
