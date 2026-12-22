/** Inspector Dov from the Customs House answers only yes or no, and enjoys no. An exclamation mark with a hat. */
import { belt, lapels, placket, standCollar, trousers, vee } from '../cloth'
import type { Features } from '../face'
import { ball, crown, hair, line, Seat, strands } from '../hats'
import { SIDES, TAU, type Model } from '../model'
import { cuff, folds, hand, head, keepOut, Maker, patch, PAT, shoe, skirtW, sleeve, torso, type Fine, type Limb } from '../parts'
import { openBook, stamp } from '../props'
import { BELLY, CHEST, HIPS, NECK, type Joints } from '../rig'
import type { Wt } from '../cage'
import type { V3 } from '../../pen'
import { bump, stroke, type Ring } from '../sheet'
import { buttons } from '../wear'

export function dov(fine: Fine): Model {
  const j: Joints = {
    hips: [0, 0.93, -0.01], belly: [0, 1.10, -0.005], chest: [0, 1.27, 0], neck: [0, 1.55, 0.035], head: [0, 1.60, 0.055], jaw: [0, 1.62, 0.12],
    clav: [0.05, 1.50, 0], shoulder: [0.225, 1.465, -0.005], elbow: [0.295, 1.155, -0.065], wrist: [0.32, 0.875, 0], hip: [0.068, 0.90, -0.02], knee: [0.066, 0.50, -0.01], ankle: [0.066, 0.085, -0.06], ball: [0.076, 0.02, 0.04],
    palm: [-1, -0.05, 0.05], fingers: [-0.02, -0.97, 0.22], hand: 0.235, skirt: { y: 0.98, w: 0.18, f: 0.14, b: 0.15, z: -0.02, mid: 0.555, hem: 0.31, room: 0.082 },
  }
  const m = new Maker(j, fine), coat = m.ink('plum'), gold = m.ink('mustard'), lining = m.ink('coral'), cloth = m.ink('iron', PAT.stripes, 'navy'), shoeInk = m.ink('navy'), sole = m.ink('wood'), skin = m.ink('skinFair'), face = m.ink('skinFair', PAT.face, 'blush', skin.id), felt = m.ink('iron'), dark = m.ink('navy')
  // ---- the coat: broad on top, then nothing but length
  const rows: Ring[] = [
    { y: 0.30, z: -0.035, w: 0.128, f: 0.112, b: 0.118 }, { y: 0.39, z: -0.035, w: 0.134, f: 0.114, b: 0.122 }, { y: 0.68, z: -0.030, w: 0.158, f: 0.126, b: 0.138 }, { y: 0.96, z: -0.020, w: 0.188, f: 0.142, b: 0.150 },
    { y: 1.13, z: -0.008, w: 0.222, f: 0.164, b: 0.155 }, { y: 1.285, z: 0.004, w: 0.268, f: 0.186, b: 0.165 }, { y: 1.42, z: 0.004, w: 0.292, f: 0.182, b: 0.180, tilt: 0.08 }, { y: 1.52, w: 0.226, f: 0.140, b: 0.158, tilt: 0.14 }, { y: 1.575, w: 0.108, f: 0.095, b: 0.095, z: 0.016, tilt: 0.16 },
  ]
  const sk = j.skirt, tOf = (y: number): number => (y >= sk.y ? 0 : y > sk.mid ? (sk.y - y) / (sk.y - sk.mid) : 1 + (sk.mid - y) / (sk.mid - sk.hem))
  const up: Wt[] = [[HIPS, 1], [HIPS, 1], [HIPS, 1], [HIPS, 1], [HIPS, 0.35, BELLY, 0.65], [BELLY, 0.3, CHEST, 0.7], [CHEST, 1], [CHEST, 0.9, NECK, 0.1], [CHEST, 0.5, NECK, 0.5]]
  const T = torso({ rings: rows, hole: 5, look: coat, w: (r, a) => (r <= 3 ? skirtW(a, tOf(rows[r]!.y)) : up[r]!), uv: (r, c) => [(c / 12) * TAU * 0.2, rows[r]!.y], tone: (r, a) => (r >= 7 ? 0.35 : r === 3 ? 0.12 * bump(a, 0, 2) : 0) }, m.rig)
  const limbs = SIDES.map(s => sleeve(m, T, s, { rings: [{ t: 0.14, w: 0.086, d: 0.094 }, { t: 0.40, w: 0.076, d: 0.082 }, { t: 0.74, w: 0.064, d: 0.070 }, { t: 0.98, w: 0.062, d: 0.068 }, { t: 1.24, w: 0.062 }, { t: 1.55, w: 0.064 }, { t: 1.86, w: 0.068 }], uv: (r, c) => [c * 0.05, r * 0.09] })) as [Limb, Limb]
  T.cage.into(m.skin, fine.body)
  // what lies on it: lining at the hem, shirt, tie, lapels like blades, two rows of buttons, a belt that means it
  cuff(m, T.sheet, -0.02, 0.30, 0.010, lining, { level: fine.body, rows: 1 })
  const shirt = m.ink('bone'), tie = m.ink('coral')
  vee(m, T, 5.0, 1.0, shirt, { top: 8, off: 0.011 }); vee(m, T, 5.0, 0.32, tie, { top: 7.7, off: 0.021 })
  lapels(m, T, 4.7, 1.28, m.again(coat), { top: 7.75, open: 0.98, notch: 0.62, thick: 0.026 })
  placket(m, T, 0.5, 4.75, 0.1, m.again(coat), { c: 1.05, thick: 0.009, n: 6 })
  buttons(m, T.sheet, [[4.55, 0.7], [4.55, 11.1], [3.05, 0.66], [3.05, 11.1], [2.2, 0.62], [2.2, 11.12]], 0.0215, gold)
  belt(m, T.sheet, 3.82, 0.32, 0.013, m.ink('navy')); { const q = T.sheet.at(3.82, 0.02, 0.016), n = 0.036; m.skin.on(BELLY, p => { p.mat = gold.mat; p.mat2 = gold.mat2; p.pat = 0; p.id = gold.id; p.tube([[q.p.x - n, q.p.y - n, q.p.z], [q.p.x + n, q.p.y - n, q.p.z], [q.p.x + n, q.p.y + n, q.p.z], [q.p.x - n, q.p.y + n, q.p.z], [q.p.x - n, q.p.y - n, q.p.z]], 0.0075, 4) }) }
  for (const q of [-1, 1]) patch(m, T.sheet, 2.45, 2.98, q * 2.35 - 1.05, q * 2.35 + 1.05, 0.014, m.again(coat), { round: 0, lean: q * 0.16 })
  standCollar(m, T, 0.135, m.again(coat), { from: 7.5, flare: 0.060, open: 0.95, dip: 0.50, back: 0.45, inside: lining })
  for (const s of SIDES) {
    cuff(m, limbs[s].sheet, 5.55, 6.95, 0.012, gold, { flare: 0.010, inside: dark }); folds(m, limbs[s].sheet, s, 4.0, coat); hand(m, s, skin, { fat: 0.86, long: 1.18 })
    shoe(m, s, { long: 0.27, wide: 0.098, high: 0.052, sole: 0.018, curl: 0.020, full: 0.35, look: shoeInk, under: sole, neck: { y: 0.098, w: 0.040 } })
  }
  trousers(m, { waist: { y: 1.0, w: 0.14, f: 0.10, b: 0.11 }, hip: { y: 0.90, w: 0.155, f: 0.11, b: 0.12 }, crotch: 0.80, look: cloth, uv: 0.045, rings: [{ t: 0.35, w: 0.080 }, { t: 0.8, w: 0.062 }, { t: 1.0, w: 0.060 }, { t: 1.25, w: 0.060 }, { t: 1.65, w: 0.056 }, { t: 1.93, w: 0.060 }] })
  // ---- a very small head, most of it chin and nose
  const H = head(m, { h: 0.172, w: 0.112, d: 0.126, jaw: 0.76, chin: 0.16, cheek: 0.05, brow: 0.9, long: 1.04, neck: 0.56, c: [0, 0.150, 0.040], nose: { long: 0.66, wide: 0.165, tip: 0.115, drop: 0.12, up: 0, bridge: 0.34, y: -0.04 }, look: skin, face, ear: 0.9, size: 1.15 })
  const grey = m.ink('steel'), hr = hair(m, H, { look: grey, line: line(0.62, -0.22, -0.62), thick: (_, t) => 0.10 + 0.05 * (1 - t) })
  strands(m, hr, grey, [[[1.1, 3.3], [1.9, 3.8], [2.8, 4.6]], [[1.1, 8.7], [1.9, 8.2], [2.8, 7.4]]], 0.006)
  // a hat as flat as an answer
  const S = new Seat(H, 0, 0.72, -0.10, 0.10, 0.05), wob = (a: number): number => 0.035 * Math.sin(a * 2 + 0.6)
  const hat = crown(m, S, [{ y: -0.03, w: 1.02, f: 1.08, b: 1.08 }, { y: -0.035, w: 2.25, f: 1.85, b: 2.05, up: wob }, { y: 0.035, w: 2.34, f: 1.93, b: 2.12, up: wob }, { y: 0.07, w: 1.18, f: 1.22, b: 1.22, look: lining }, { y: 0.21, w: 1.13, f: 1.17, b: 1.17 }, { y: 0.36, w: 1.22, f: 1.26, b: 1.26 }, { y: 0.40, w: 1.0, f: 1.05, b: 1.05 }], felt, { crease: [1, 2, 5], lift: -0.03 })
  ball(m, 4, S.p(0.02, 0.19, 1.2) as V3, 0.020, gold, 1.2)
  for (const p of [[[2.3, 1.2], [2.7, 1.9], [2.85, 2.8]], [[2.25, 9.4], [2.6, 10.2], [2.85, 11.0]]] as [number, number][][]) stroke(m.skin, hat, p, 0.007, m.line(felt))
  // ---- the ledger and the stamp
  const book = openBook(m, 0, m.thing('teal'), m.thing('bone'), 1.2), st = stamp(m, 1, m.thing('wood'), m.thing('mustard'), m.thing('coral'))
  const features: Features = { eye: [0.280, 0.09, 0.190, 0.172], pupil: 0.36, iris: 0.74, tint: 1, brow: [0.290, 0.44, 0.250, 0.050, -0.012], hair: 0, mouth: [0.02, -0.70, 0.20], blush: 0.35, age: 0.55, freckles: 0, lashes: 0, rest: 0.70, cut: { flat: 1, tilt: -0.10, point: 0.25 }, bags: 1, play: [1.25, 0.8], shade: [0.36, 0.16, 0, 1] }
  return {
    m, features, torso: T, sleeves: limbs, head: H, tall: 2.02, chains: [], clear: keepOut(T),
    fit: { rig: m.rig, torso: T, hand: j.hand, chin: H.face(0, -1.0), habit: ['book', 'stamp'], busy: [true, false], full: [null, [0.78, 0.72, 0.8, -1, 0.20, 0.08]], mood: 'doubt', scene: [['stern', 0, 3.4], ['doubt', 'you', 2.8], ['stern', 0, 1.6], ['smirk', 1, 2.0], ['doubt', 'you', 2.2]], wide: 0.19, heft: 0.15, seat: 0.5, stance: { lean: -0.045, bend: -0.03, nod: -0.02, wide: 0.75, out: 0.5, sway: 0.6 } },
    live: (w, _t, pose) => { if (pose === 'talk' || pose === 'work' || pose === 'idle') { w.bend += pose === 'idle' ? 0.03 : 0.16; w.lean += pose === 'idle' ? 0 : 0.05; w.nod -= pose === 'talk' ? 0.08 : 0 } },
    carry: (r, dt, t) => { book.ride(r, dt, t); st.ride(r, dt, t) },
  }
}
