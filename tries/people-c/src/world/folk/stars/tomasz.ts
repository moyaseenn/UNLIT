/** Tomasz from the Ferry Office says everything as if he were announcing it to a platform. An egg in a uniform. */
import type { V3 } from '../../pen'
import type { Wt } from '../cage'
import { belt, placket, ribbon, standCollar, trousers } from '../cloth'
import type { Features } from '../face'
import type { ChainSpec } from '../hang'
import { ball, crown, hair, line, moustache, peak, Seat, strands } from '../hats'
import { SIDES, TAU, V, type Model } from '../model'
import { cuff, folds, hand, head, keepOut, Maker, patch, PAT, shoe, skirtW, sleeve, torso, type Fine, type Limb } from '../parts'
import { bell, cord, pocketWatch } from '../props'
import { BELLY, CHEST, HEAD, HIPS, NECK, type Joints } from '../rig'
import { bump, stroke, type Ring } from '../sheet'
import { buttons, dip } from '../wear'

export function tomasz(fine: Fine): Model {
  const j: Joints = {
    hips: [0, 0.55, -0.02], belly: [0, 0.70, -0.02], chest: [0, 0.86, -0.02], neck: [0, 1.13, 0.0], head: [0, 1.17, 0.015], jaw: [0, 1.20, 0.10],
    clav: [0.05, 1.08, -0.02], shoulder: [0.245, 1.03, -0.035], elbow: [0.405, 0.86, -0.09], wrist: [0.465, 0.66, 0.02], hip: [0.105, 0.47, -0.02], knee: [0.115, 0.28, 0.005], ankle: [0.115, 0.085, -0.045], ball: [0.135, 0.02, 0.035],
    palm: [-0.95, -0.2, 0.15], fingers: [0.1, -0.95, 0.35], hand: 0.185, skirt: { y: 0.60, w: 0.36, f: 0.36, b: 0.29, z: 0.02, mid: 0.50, hem: 0.40, room: 0.10 },
  }
  const m = new Maker(j, fine), coat = m.ink('stripeB'), gold = m.ink('mustard'), pants = m.ink('navy'), leather = m.ink('navy'), sole = m.ink('wood'), skin = m.ink('skin'), face = m.ink('skin', PAT.face, 'blush', skin.id), hairInk = m.ink('wood'), white = m.ink('bone'), dark = m.ink('navy')
  // ---- the jacket is mostly belly
  const rows: Ring[] = [
    { y: 0.405, z: 0.0, w: 0.335, f: 0.325, b: 0.275 }, { y: 0.46, z: 0.0, w: 0.362, f: 0.362, b: 0.298 }, { y: 0.575, z: 0.004, w: 0.402, f: 0.412, b: 0.325 }, { y: 0.71, z: 0.004, w: 0.415, f: 0.428, b: 0.335 },
    { y: 0.845, z: -0.004, w: 0.392, f: 0.388, b: 0.325, tilt: -0.05 }, { y: 0.955, z: -0.012, w: 0.345, f: 0.310, b: 0.300, tilt: -0.08 }, { y: 1.045, z: -0.018, w: 0.290, f: 0.225, b: 0.250, tilt: -0.05 }, { y: 1.108, z: -0.012, w: 0.215, f: 0.160, b: 0.175 }, { y: 1.135, z: 0, w: 0.125, f: 0.115, b: 0.115 },
  ]
  const up: Wt[] = [[HIPS, 1], [HIPS, 1], [HIPS, 1], [HIPS, 1], [HIPS, 0.35, BELLY, 0.65], [BELLY, 0.3, CHEST, 0.7], [CHEST, 1], [CHEST, 0.9, NECK, 0.1], [CHEST, 0.5, NECK, 0.5]]
  const T = torso({ rings: rows, hole: 5, look: coat, w: (r, a) => (r <= 1 ? skirtW(a, 1) : up[r]!), uv: (r, c) => [(c / 12) * TAU * 0.36, rows[r]!.y], tone: (r, a) => (r >= 7 ? 0.45 : r === 0 ? 0.25 : r === 6 ? 0.2 * bump(a, 0, 1.4) : 0) }, m.rig)
  const limbs = SIDES.map(s => sleeve(m, T, s, { rings: [{ t: 0.16, w: 0.108, d: 0.112 }, { t: 0.42, w: 0.102, d: 0.105 }, { t: 0.74, w: 0.092, d: 0.096 }, { t: 0.98, w: 0.084, d: 0.090 }, { t: 1.25, w: 0.078 }, { t: 1.55, w: 0.070 }, { t: 1.84, w: 0.064 }], uv: (r, c) => [c * 0.07, r * 0.07] })) as [Limb, Limb]
  T.cage.into(m.skin, fine.body)
  // gold where a railwayman wants it, and buttons that would like to go home
  cuff(m, T.sheet, -0.02, 0.30, 0.011, gold, { level: fine.body, rows: 1 })
  const front = placket(m, T, 0.32, 7.6, 0.72, m.again(coat), { n: 7, thick: 0.012, c: 0.06 })
  buttons(m, front, [[2.35, 1.5], [3.45, 1.5], [4.5, 1.5], [5.5, 1.5]], 0.028, gold)
  for (const r of [2.0, 3.05, 4.0]) for (const s of [-1, 1]) stroke(m.skin, T.sheet, [[r, s * 0.42], [r + 0.03, s * 0.85], [r - 0.10, s * 1.35]], 0.010, m.line(coat))
  belt(m, T.sheet, 1.45, 0.44, 0.014, leather); { const q = T.sheet.at(1.45, 0.06, 0.022), n = 0.036; m.skin.on(HIPS, p => { dip(p, gold); p.tube([[q.p.x - n, q.p.y - n, q.p.z], [q.p.x + n, q.p.y - n, q.p.z], [q.p.x + n, q.p.y + n, q.p.z], [q.p.x - n, q.p.y + n, q.p.z], [q.p.x - n, q.p.y - n, q.p.z]], 0.008, 4) }) }
  for (const q of [-1, 1]) { patch(m, T.sheet, 4.35, 5.05, q * 1.55 - 0.52, q * 1.55 + 0.52, 0.012, m.again(coat), { bag: 0.010 }); patch(m, T.sheet, 4.95, 5.25, q * 1.55 - 0.56, q * 1.55 + 0.56, 0.022, m.again(coat), { round: 0 }) }
  standCollar(m, T, 0.050, m.again(coat), { from: 7.6, flare: 0.016, open: 0.5, dip: 0.1, back: 0.2, thick: 0.014, inside: white })
  for (const s of SIDES) {
    // boards on the shoulders
    ribbon(m, T.sheet, [[7.75, s ? 3 : 9], [7.35, s ? 3 : 9], [6.95, s ? 3 : 9]], 0.085, 0.016, gold, { n: 4, off: 0.004 })
    cuff(m, limbs[s].sheet, 5.75, 6.95, 0.012, gold, { rows: 1, inside: dark }); folds(m, limbs[s].sheet, s, 4.0, coat); hand(m, s, skin, { fat: 1.18, long: 0.90 })
    shoe(m, s, { long: 0.185, wide: 0.098, high: 0.050, sole: 0.018, curl: 0.010, full: 0.7, look: leather, under: sole, neck: { y: 0.092, w: 0.040 } })
  }
  trousers(m, { waist: { y: 0.56, z: 0.01, w: 0.30, f: 0.28, b: 0.25 }, hip: { y: 0.455, z: 0.0, w: 0.300, f: 0.265, b: 0.245 }, crotch: 0.355, look: pants, uv: 0.07, rings: [{ t: 0.55, w: 0.112, d: 0.125, x: 0.016 }, { t: 1.0, w: 0.092, d: 0.098, x: 0.006 }, { t: 1.4, w: 0.078, d: 0.082 }, { t: 1.72, w: 0.070, d: 0.074 }, { t: 1.95, w: 0.072, d: 0.078 }] })
  // ---- the head: all cheeks, hardly any neck, a moustache with opinions
  const H = head(m, { h: 0.182, w: 0.178, d: 0.166, jaw: 1.04, chin: 0.04, cheek: 1.1, brow: 0.25, neck: 0.55, c: [0, 0.160, 0.025], nose: { long: 0.40, wide: 0.24, tip: 0.21, drop: 0.0, up: 0.02, bridge: 0.10, y: -0.03 }, look: skin, face, ear: 1.0, size: 1.10 })
  const hr = hair(m, H, { look: hairInk, line: line(0.70, -0.10, -0.50), thick: (_, t) => 0.09 + 0.05 * (1 - t) })
  strands(m, hr, hairInk, [[[1.1, 3.3], [1.8, 3.9], [2.7, 4.6]], [[1.1, 8.7], [1.8, 8.1], [2.7, 7.4]]], 0.007)
  moustache(m, H, { look: hairInk, wide: 1.14, thick: 0.165, drop: 0.12, curl: 0.34, y: -0.36 })
  // the cap is one size too small and he will not hear about it
  const S = new Seat(H, -0.10, 0.86, -0.04, 0.10, -0.16, 0, 0.80), cap = m.ink('stripeB')
  crown(m, S, [{ y: 0.0, w: 0.98, f: 1.02, b: 1.02, look: gold }, { y: 0.20, w: 1.0, f: 1.04, b: 1.04 }, { y: 0.24, w: 1.06, f: 1.10, b: 1.08 }, { y: 0.52, w: 1.34, f: 1.36, b: 1.24, up: a => 0.10 * Math.cos(a) }, { y: 0.60, w: 1.30, f: 1.32, b: 1.20, up: a => 0.12 * Math.cos(a) }, { y: 0.63, w: 0.8, f: 0.82, b: 0.76, up: a => 0.07 * Math.cos(a) }], cap, { crease: [1, 3], lift: 0.0 })
  peak(m, S, leather, { y: 0.02, w: 0.96, f: 1.0, long: 0.52, drop: 0.16, thick: 0.05 }); ball(m, HEAD, S.p(0, 0.36, 1.18) as V3, 0.024, gold, 1.2)
  // ---- a bell in one hand, the time in the other, on a chain
  const ringer = bell(m, 1), watch = pocketWatch(m, 0), hole = front.at(2.35, 1.5, 0.02).p.clone(), crown0 = V(...watch.p(-0.57, 0.10, 0.14)), chain = cord(m, hole, crown0, 0.49, 0.0085, m.thing('mustard'), HIPS)
  const chains: ChainSpec[] = [], a = V(0, 0, 0), b = V(0, 0, 0)
  const features: Features = { eye: [0.345, 0.07, 0.100, 0.138], pupil: 0.52, iris: 0.80, tint: 0, brow: [0.355, 0.43, 0.275, 0.120, 0.085], hair: 4, mouth: [0.0, -0.70, 0.20], blush: 1.35, age: 0.35, freckles: 0, lashes: 0, rest: 0.98, cut: { white: 0 }, bushy: 1, bags: 0.7, play: [1.2, 1], shade: [0.56, 0.10, 0, 0.9] }
  return {
    m, features, torso: T, sleeves: limbs, head: H, tall: 1.63, chains, clear: keepOut(T),
    fit: { rig: m.rig, torso: T, hand: j.hand, chin: H.face(0, -1.0), habit: ['watch', 'bell'], busy: [true, true], full: [[0.30, 0.22, 0.05, 0], [0.85, 0.8, 0.85, -1, 0.34, 0.11]], mood: 'kind', scene: [['busy', 0, 2.5], ['ah', 'you', 1.9], ['kind', 'you', 2.4], ['proud', 'you', 2.0]], wide: 0.26, heft: 0.7, seat: 0.40, stance: { lean: -0.07, bend: -0.06, wide: 0.9, out: 0.75, sway: 0.55 } },
    live: (w, _t, pose) => { if (pose !== 'walk') { w.lean -= 0.05; w.nod += 0.03 } for (const f of w.feet) f.yaw *= 1.9 },
    carry: (r, dt, t) => { ringer.ride(r, dt, t); watch.ride(r, dt, t); chain(r, r.place(HIPS, hole, a), r.place(watch.bone, crown0, b)) },
  }
}
