/** Wen from the Drawbridge makes the noises of the machine herself. A bell with boots, and a cat. */
import type { V3 } from '../../pen'
import type { Wt } from '../cage'
import { placket, shirtCollar } from '../cloth'
import type { Features } from '../face'
import { ball, crown, hair, lock, peak, plait, Seat, strands } from '../hats'
import type { ChainSpec } from '../hang'
import { SIDES, TAU, V, type Model } from '../model'
import { cuff, folds, hand, head, keepOut, Maker, patch, PAT, shoe, skirtW, sleeve, torso, legTube, type Fine, type Limb } from '../parts'
import { cat, paddle } from '../props'
import { BELLY, CHEST, HEAD, HIPS, NECK, type Joints } from '../rig'
import { bump, hill, lerp, stroke, wrap, type Ring } from '../sheet'
import { buttons, cowl } from '../wear'

export function wen(fine: Fine): Model {
  const j: Joints = {
    hips: [0, 0.40, 0], belly: [0, 0.50, 0], chest: [0, 0.60, 0], neck: [0, 0.79, 0.015], head: [0, 0.82, 0.03], jaw: [0, 0.84, 0.10],
    clav: [0.03, 0.745, 0], shoulder: [0.135, 0.725, -0.005], elbow: [0.235, 0.585, -0.045], wrist: [0.295, 0.445, 0.03], hip: [0.072, 0.38, 0], knee: [0.08, 0.235, 0.02], ankle: [0.085, 0.085, -0.02], ball: [0.095, 0.02, 0.06],
    palm: [-0.9, -0.2, 0.1], fingers: [0.25, -0.92, 0.25], hand: 0.145, skirt: { y: 0.46, w: 0.27, f: 0.21, b: 0.23, z: -0.005, mid: 0.33, hem: 0.20, room: 0.07 },
  }
  const m = new Maker(j, fine), coat = m.ink('mustard'), trim = m.ink('teal'), inside = m.ink('plum'), boot = m.ink('jade'), sole = m.ink('navy'), sock = m.ink('navy'), skin = m.ink('skin'), face = m.ink('skin', PAT.face, 'blush', skin.id), tuft = m.ink('wood'), wool = m.ink('teal', PAT.tweed)
  // ---- a coat to be grown into: a bell
  const rows: Ring[] = [
    { y: 0.205, z: -0.01, w: 0.335, f: 0.265, b: 0.285, up: a => 0.018 * Math.sin(a * 3 + 0.5) }, { y: 0.265, z: -0.01, w: 0.322, f: 0.256, b: 0.276 }, { y: 0.37, z: -0.005, w: 0.282, f: 0.234, b: 0.248 }, { y: 0.47, w: 0.244, f: 0.208, b: 0.216 },
    { y: 0.56, w: 0.212, f: 0.182, b: 0.188 }, { y: 0.64, w: 0.186, f: 0.158, b: 0.166 }, { y: 0.712, w: 0.170, f: 0.138, b: 0.152, tilt: 0.08 }, { y: 0.768, z: 0.004, w: 0.130, f: 0.110, b: 0.124, tilt: 0.14 }, { y: 0.798, z: 0.012, w: 0.085, f: 0.082, b: 0.086, tilt: 0.16 },
  ]
  const up: Wt[] = [[HIPS, 1], [HIPS, 1], [HIPS, 1], [HIPS, 1], [HIPS, 0.35, BELLY, 0.65], [BELLY, 0.3, CHEST, 0.7], [CHEST, 1], [CHEST, 0.9, NECK, 0.1], [CHEST, 0.5, NECK, 0.5]]
  const T = torso({ rings: rows, hole: 5, look: coat, w: (r, a) => (r <= 2 ? skirtW(a, 1) : up[r]!), uv: (r, c) => [(c / 12) * TAU * 0.24, rows[r]!.y], tone: (r, a) => (r >= 7 ? 0.5 : r === 6 ? 0.25 * bump(a, 0, 1.6) : 0) }, m.rig)
  const limbs = SIDES.map(s => sleeve(m, T, s, { rings: [{ t: 0.14, w: 0.070, d: 0.076 }, { t: 0.40, w: 0.068, d: 0.072 }, { t: 0.72, w: 0.068, d: 0.071 }, { t: 0.98, w: 0.071, d: 0.075 }, { t: 1.26, w: 0.074 }, { t: 1.62, w: 0.081 }, { t: 2.03, w: 0.086 }], uv: (r, c) => [c * 0.055, r * 0.07] })) as [Limb, Limb]
  T.cage.into(m.skin, fine.body)
  cuff(m, T.sheet, -0.02, 0.36, 0.010, trim, { level: fine.body, rows: 1 })
  const sh = placket(m, T, 0.42, 7.2, 0.62, m.again(coat), { n: 7, thick: 0.013, c: 0.05 }), horn = m.ink('bone')
  buttons(m, sh, [[1.35, 1.5], [3.1, 1.5], [4.8, 1.5]], 0.024, horn)
  for (const q of [-1, 1]) patch(m, T.sheet, 1.35, 2.75, q * 1.95 - 0.72, q * 1.95 + 0.72, 0.012, m.again(coat), { bag: 0.02, lean: q * 0.10 })
  // the cloth falls from the shoulders in three or four folds
  for (const [c, r0, r1] of [[1.55, 0.3, 3.4], [10.2, 0.3, 3.0], [8.3, 0.25, 3.6], [3.8, 0.25, 3.6], [6, 0.3, 4.2]] as const) stroke(m.skin, T.sheet, [[r1, c - 0.12], [(r0 + r1) / 2, c + 0.05], [r0, c - 0.05]], 0.010, m.line(coat))
  shirtCollar(m, T, trim, { from: 7.35, h: 0.030, point: 0.06, spread: 0.7, out: 0.012 })
  for (const s of SIDES) {
    cuff(m, limbs[s].sheet, 5.95, 7.0, 0.013, trim, { flare: 0.010, inside }); folds(m, limbs[s].sheet, s, 4.1, coat, 0.008); hand(m, s, skin, { fat: 1.22, long: 0.94 })
    legTube(m, s, [{ t: 0.6, w: 0.046 }, { t: 1.0, w: 0.044 }, { t: 1.4, w: 0.042 }], sock)
    shoe(m, s, { long: 0.215, wide: 0.135, high: 0.078, sole: 0.026, curl: 0.018, full: 1, look: boot, under: sole, neck: { y: 0.128, w: 0.050 }, shaft: { top: 0.232, w: 0.059, out: 0.16, sag: 0.02 } })
  }
  // ---- the head: round as an apple, cap pushed back
  const H = head(m, { h: 0.176, w: 0.176, d: 0.168, jaw: 0.86, chin: 0.0, cheek: 1.1, brow: 0.1, neck: 0.42, c: [0, 0.170, 0.030], nose: { long: 0.30, wide: 0.155, tip: 0.135, drop: -0.04, up: 0.07, bridge: 0.05, y: -0.02 }, look: skin, face, ear: 1.15 })
  const locks = (a: number): number => { const k = Math.abs(wrap(a)); return (k < 1.0 ? 0.60 - 0.16 * Math.sin(a * 5.2 + 1) : lerp(0.42, -0.52, Math.min(1, (k - 1.0) / 1.1))) }
  const hr = hair(m, H, { look: tuft, line: locks, cols: 14, thick: (a, t) => 0.13 + 0.07 * (1 - t) + 0.05 * Math.sin(a * 7), flare: 0.14 })
  // tufts that got away
  for (const [p, w] of [[[[0.30, 0.78], [0.08, 0.66], [-0.14, 0.44]], 0.15], [[[-0.16, 0.80], [-0.42, 0.62], [-0.60, 0.40]], 0.14], [[[0.62, 0.72], [0.52, 0.52], [0.36, 0.36]], 0.13], [[[0.92, 0.50], [1.06, 0.22], [1.02, -0.02]], 0.13], [[[-0.92, 0.50], [-1.06, 0.20], [-1.0, -0.06]], 0.13]] as [[number, number][], number][]) lock(m, H, p, w, m.again(tuft))
  strands(m, hr, tuft, [[[1.05, 0.6], [1.9, 0.9], [2.8, 1.5]], [[1.05, 13.2], [1.9, 12.7], [2.8, 12.2]], [[1.05, 2.2], [2.0, 2.4], [2.9, 2.9]], [[1.05, 11.6], [2.0, 11.3], [2.9, 11.0]]], 0.0065)
  const S = new Seat(H, 0.04, 0.50, -0.26, 0.52, 0.10), puff = (a: number): number => 0.05 * Math.cos(a * 4 + 0.4)
  const cap = crown(m, S, [{ y: 0.0, w: 1.06, f: 1.10, b: 1.04 }, { y: 0.13, w: 1.10, f: 1.14, b: 1.08 }, { y: 0.24, w: 1.44, f: 1.42, b: 1.46, out: puff }, { y: 0.46, w: 1.54, f: 1.50, b: 1.58, out: puff }, { y: 0.68, w: 1.18, f: 1.14, b: 1.26, out: puff }, { y: 0.76, w: 0.62, f: 0.6, b: 0.66 }], wool, { lift: 0.0 })
  for (const c of [1.2, 3.2, 5.2, 7.2, 9.2, 11.2]) stroke(m.skin, cap, [[1.7, c], [2.9, c + 0.15], [4.8, c]], 0.007, m.line(wool))
  peak(m, S, m.again(wool), { y: 0.10, w: 1.04, f: 1.12, long: 0.62, drop: 0.14, thick: 0.07 }); ball(m, HEAD, S.p(0, 0.80, 0) as V3, 0.028, trim, 0.7)
  // ---- the scarf, twice round
  const scarf = m.ink('coral', PAT.sailor, 'cream'); cowl(m, [{ y: 0.765, z: 0.01, w: 0.135, f: 0.125, b: 0.13, tilt: 0.10 }, { y: 0.780, z: 0.012, w: 0.158, f: 0.150, b: 0.15, tilt: 0.14, roll: 0.06, out: a => 0.012 * hill(wrap(a - 0.8), 0, 1) }, { y: 0.825, z: 0.018, w: 0.150, f: 0.142, b: 0.14, tilt: 0.12, roll: -0.05 }, { y: 0.850, z: 0.018, w: 0.105, f: 0.10, b: 0.10, tilt: 0.12 }], scarf, { w: r => (r > 1 ? [CHEST, 0.45, NECK, 0.55] : [CHEST, 1]), uv: (r, k) => [k * 0.07, r * 0.055 + k * 0.01467] })
  // two plaits too short to hang
  const chains: ChainSpec[] = []
  for (const s of [-1, 1]) { const b = [m.free(), m.free()], a = V(H.c.x + s * H.w * 0.92, H.c.y - 0.34 * H.h, H.c.z - 0.34 * H.d), pt = [a, a.clone().add(V(s * 0.062, -0.030, -0.012)), a.clone().add(V(s * 0.108, -0.090, -0.004))]; b.forEach((i, q) => m.rig.rest[i]!.copy(pt[q]!)); plait(m, pt, b, HEAD, 0.036, m.again(tuft), trim); chains.push({ on: HEAD, bones: b, rest: pt, stiff: 0.22, calm: 0.05 }) }
  const pet = cat(m, -0.36, 0.13, m.ink('copper'), m.ink('bone'), m.ink('lime'), [])
  const sign = paddle(m, 1)
  const features: Features = { eye: [0.365, 0.03, 0.198, 0.285], pupil: 0.50, iris: 0.70, tint: 2, brow: [0.385, 0.50, 0.130, 0.046, 0.05], hair: 4, mouth: [0.0, -0.56, 0.235], blush: 1.1, age: 0, freckles: 1, lashes: 0, rest: 1, gap: 0.017, play: [1.1, 1.15], shade: [0.58, 0.05, 0, 0.8] }
  return {
    m, features, torso: T, sleeves: limbs, head: H, tall: 1.27, chains, clear: keepOut(T),
    fit: { rig: m.rig, torso: T, hand: j.hand, chin: H.face(0, -1.0), habit: ['pet', 'paddle'], pet: V(-0.36, 0.425, 0.165), busy: [false, true], full: [null, [0.82, 0.76, 0.8, 1, 0.37, 0.14]], mood: 'smile', scene: [['smile', 'you', 2.6], ['oh', 1, 1.4], ['grin', 0, 2.4], ['kind', 'you', 2.0], ['tongue', 1, 1.6]], wide: 0.27, heft: 0, seat: 0.36, stance: { lean: -0.03, bend: -0.05, wide: 1.1, out: -0.12, sway: 0.9 } },
    carry: (r, dt, t) => { pet(r, dt, t); sign.flip(r, dt, t) },
  }
}
