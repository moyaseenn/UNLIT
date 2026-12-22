/** Auntie Bo from the Sweet Boat hands you a sweet, thinks again, and takes it back. A bean with a bun. */
import type { V3 } from '../../pen'
import type { Wt } from '../cage'
import { apron, bow, ribbon, shirtCollar } from '../cloth'
import type { Features } from '../face'
import { ball, bun, hair, line, Seat, strands } from '../hats'
import { SIDES, TAU, type Model } from '../model'
import { cuff, folds, hand, head, keepOut, legTube, Maker, patch, PAT, shoe, skirtW, sleeve, torso, type Fine, type Limb } from '../parts'
import { sweet, sweetJar } from '../props'
import { BELLY, CHEST, HEAD, HIPS, NECK, type Joints } from '../rig'
import { bump, stroke, type Ring } from '../sheet'
import { dip } from '../wear'

export function bo(fine: Fine): Model {
  const j: Joints = {
    hips: [0, 0.60, -0.03], belly: [0, 0.72, -0.015], chest: [0, 0.86, -0.005], neck: [0, 1.055, 0.02], head: [0, 1.095, 0.035], jaw: [0, 1.115, 0.11],
    clav: [0.045, 1.0, 0], shoulder: [0.188, 0.968, -0.015], elbow: [0.295, 0.765, -0.055], wrist: [0.335, 0.580, 0.03], hip: [0.088, 0.55, -0.02], knee: [0.095, 0.315, 0], ankle: [0.095, 0.085, -0.045], ball: [0.110, 0.02, 0.035],
    palm: [-0.95, -0.15, 0.1], fingers: [0.1, -0.95, 0.3], hand: 0.168, skirt: { y: 0.68, w: 0.31, f: 0.31, b: 0.27, z: -0.01, mid: 0.43, hem: 0.21, room: 0.07 },
  }
  const m = new Maker(j, fine), dress = m.ink('bloom', PAT.dots, 'cream'), linen = m.ink('cream'), edge = m.ink('coral'), skin = m.ink('skinDeep'), face = m.ink('skinDeep', PAT.face, 'blushDeep', skin.id), white = m.ink('silver'), sock = m.ink('mustard', PAT.sailor, 'cream'), clog = m.ink('teal'), sole = m.ink('wood'), gold = m.ink('mustard')
  // ---- all curve: the belly goes first, the shoulders come after
  const rows: Ring[] = [
    { y: 0.205, z: -0.01, w: 0.292, f: 0.250, b: 0.262, up: a => 0.012 * Math.sin(a * 4) }, { y: 0.27, z: -0.01, w: 0.312, f: 0.270, b: 0.282 }, { y: 0.43, z: 0.0, w: 0.336, f: 0.316, b: 0.300 }, { y: 0.60, z: 0.01, w: 0.332, f: 0.338, b: 0.292 },
    { y: 0.745, z: 0.012, w: 0.294, f: 0.306, b: 0.252 }, { y: 0.855, z: 0.004, w: 0.246, f: 0.246, b: 0.208, tilt: -0.05 }, { y: 0.950, z: -0.008, w: 0.216, f: 0.184, b: 0.182, tilt: -0.04 }, { y: 1.022, z: -0.004, w: 0.160, f: 0.134, b: 0.146 }, { y: 1.055, z: 0.010, w: 0.095, f: 0.086, b: 0.090 },
  ]
  const sk = j.skirt, tOf = (y: number): number => (y >= sk.y ? 0 : y > sk.mid ? (sk.y - y) / (sk.y - sk.mid) : 1 + (sk.mid - y) / (sk.mid - sk.hem))
  const up: Wt[] = [[HIPS, 1], [HIPS, 1], [HIPS, 1], [HIPS, 1], [HIPS, 0.35, BELLY, 0.65], [BELLY, 0.3, CHEST, 0.7], [CHEST, 1], [CHEST, 0.9, NECK, 0.1], [CHEST, 0.5, NECK, 0.5]]
  const T = torso({ rings: rows, hole: 5, look: dress, w: (r, a) => (r <= 3 ? skirtW(a, tOf(rows[r]!.y)) : up[r]!), uv: (r, c) => [(c / 12) * TAU * 0.29, rows[r]!.y], tone: (r, a) => (r >= 7 ? 0.45 : r === 6 ? 0.2 * bump(a, 0, 1.5) : 0) }, m.rig)
  const limbs = SIDES.map(s => sleeve(m, T, s, { bare: { from: 4, look: skin }, rings: [{ t: 0.14, w: 0.092, d: 0.098 }, { t: 0.42, w: 0.096, d: 0.100 }, { t: 0.72, w: 0.088, d: 0.092 }, { t: 0.96, w: 0.072, d: 0.076 }, { t: 1.10, w: 0.060, d: 0.064 }, { t: 1.36, w: 0.058 }, { t: 1.62, w: 0.048 }, { t: 1.82, w: 0.038, d: 0.034 }, { t: 1.97, w: 0.030, d: 0.026 }], uv: (r, c) => [c * 0.07, r * 0.08] })) as [Limb, Limb]
  T.cage.into(m.skin, fine.body)
  cuff(m, T.sheet, -0.02, 0.40, 0.011, gold, { level: fine.body, rows: 1 })
  // ---- the apron, starched, and its pocket full of sweets
  apron(m, T, { low: 0.72, waist: 4.45, bib: 6.25, hem: 2.75, mid: 2.15, top: 1.25, look: linen, edge, thick: 0.015, scallop: 0.05 })
  for (const s of [-1, 1]) ribbon(m, T.sheet, [[6.1, s * 1.05], [6.9, s * 1.35], [7.6, s * 2.2], [7.9, s * 3.6], [7.9, s * 5.0]], 0.034, 0.012, m.again(linen), { n: 7, off: 0.004 })
  bow(m, T, 4.45, m.again(linen), 0.95)
  patch(m, T.sheet, 2.05, 3.35, -0.98, 1.02, 0.030, m.again(linen), { round: 0.10, bag: 0.020 })
  { const q = [[3.42, -0.62, 'coral'], [3.52, -0.22, 'mint'], [3.44, 0.18, 'mustard'], [3.50, 0.58, 'bloom']] as const; m.skin.on(HIPS, p => { for (const [r, c, ink] of q) { const a = T.sheet.at(r, c, 0.022).p; dip(p, m.ink(ink)); p.tube([[a.x, a.y - 0.03, a.z], [a.x, a.y - 0.018, a.z], [a.x, a.y, a.z], [a.x, a.y + 0.018, a.z], [a.x, a.y + 0.026, a.z]], t => [0.012, 0.022, 0.026, 0.020, 0.006][Math.round(t * 4)]!, 7) } }) }
  shirtCollar(m, T, m.again(linen), { from: 7.4, h: 0.024, point: 0.05, spread: 1.0, out: 0.010 })
  for (const [c, r0, r1] of [[3.4, 0.4, 3.3], [8.6, 0.4, 3.3], [5.0, 0.4, 3.0], [7.0, 0.4, 3.0]] as const) stroke(m.skin, T.sheet, [[r1, c], [(r0 + r1) / 2, c + 0.08], [r0, c - 0.05]], 0.010, m.line(dress))
  for (const s of SIDES) {
    cuff(m, limbs[s].sheet, 4.0, 4.95, 0.012, m.again(linen), { flare: 0.012, rows: 1 }); folds(m, limbs[s].sheet, s, 3.2, dress, 0.008); hand(m, s, skin, { fat: 1.10, long: 0.96 })
    legTube(m, s, [{ t: 0.7, w: 0.044 }, { t: 1.2, w: 0.042 }, { t: 1.7, w: 0.036 }, { t: 2.05, w: 0.036 }], sock, { uv: (r, c) => [c * 0.03, r * 0.08] })
    shoe(m, s, { long: 0.205, wide: 0.105, high: 0.052, sole: 0.030, curl: 0.022, full: 0.9, look: clog, under: sole, neck: { y: 0.098, w: 0.044 } })
  }
  // two bangles
  for (const r of [6.55, 6.95]) cuff(m, limbs[1].sheet, r, r + 0.16, 0.008, gold, { rows: 1, level: 0 })
  // ---- the head, and the bun that is nearly as big
  const H = head(m, { h: 0.172, w: 0.168, d: 0.160, jaw: 0.94, chin: 0.03, cheek: 1.15, brow: 0.15, neck: 0.50, c: [0, 0.150, 0.030], nose: { long: 0.32, wide: 0.225, tip: 0.185, drop: 0.0, up: 0.02, bridge: 0.06, y: -0.05 }, look: skin, face, ear: 0.95, size: 1.10 })
  const hr = hair(m, H, { look: white, line: line(0.66, -0.10, -0.56), thick: (a, t) => 0.13 + 0.05 * (1 - t) + 0.02 * Math.sin(a * 4) })
  strands(m, hr, white, [[[1.1, 0.2], [2.2, 0.8], [3.6, 2.0]], [[1.1, 11.8], [2.2, 11.2], [3.6, 10.0]], [[1.1, 2.0], [2.3, 2.6], [3.8, 3.4]], [[1.1, 10.0], [2.3, 9.4], [3.8, 8.6]], [[1.1, 4.4], [2.4, 4.8]], [[1.1, 7.6], [2.4, 7.2]]], 0.0075)
  const S = new Seat(H, 0.02, 1.36, -0.30, 0.16, 0.06); bun(m, S, 0.84, m.again(white), { squash: 0.84 })
  { const wood = m.ink('wood'), a = S.at(-1.28, -0.30, 0.10), b = S.at(1.10, 0.34, 0.02), c = S.at(1.62, 0.50, 0.0), n = fine.seg, P = (t: number): V3 => { const q = a.clone().lerp(b, t); return [q.x, q.y, q.z] }, Q = (t: number): V3 => { const q = b.clone().lerp(c, t); return [q.x, q.y, q.z] }
    m.skin.on(HEAD, p => { dip(p, wood); p.tube([P(0), P(0.03), P(0.5), P(1)], t => [0.006, 0.013, 0.0105, 0.012][Math.round(t * 3)]!, 6); p.tube([Q(0), Q(0.22), Q(0.55), Q(0.85), Q(1)], t => [0.012, 0.030, 0.036, 0.026, 0.006][Math.round(t * 4)]!, n) }) }
  for (const s of [-1, 1]) ball(m, HEAD, [H.c.x + s * H.w * 1.10, H.c.y - 0.36 * H.h, H.c.z - 0.05 * H.d], 0.016, gold)
  // ---- a jar under one arm, a sweet in the other hand
  const jar = sweetJar(m, 0, T, 1.12), candy = sweet(m, 1, m.thing('coral'), m.thing('cream'))
  const features: Features = { eye: [0.375, 0.04, 0.190, 0.178], pupil: 0.54, iris: 0.86, tint: 0, brow: [0.375, 0.52, 0.170, 0.040, 0.10], hair: 1, mouth: [0, -0.56, 0.270], blush: 1.4, age: 0.75, freckles: 0, lashes: 0.5, rest: 0.95, cheek: 0.52, cut: { tilt: -0.22, point: 0.35 }, bags: 0.5, lips: [0.6, 0.30], play: [1, 1.1] }
  return {
    m, features, torso: T, sleeves: limbs, head: H, tall: 1.62, chains: [], clear: keepOut(T),
    fit: { rig: m.rig, torso: T, hand: j.hand, chin: H.face(0, -1.0), habit: ['jar', 'offer'], busy: [true, false], full: [null, [0.42, 0.40, 0.62, 0]], mood: 'smile', scene: [['smile', 'you', 2.9], ['kind', 1, 1.1], ['doubt', 1, 1.6], ['smirk', 'you', 1.9]], wide: 0.23, heft: 0.3, seat: 0.40, stance: { lean: 0.03, bend: 0.09, nod: -0.06, wide: 0.95, out: 0.35, sway: 0.95, knees: 0.02 } },
    live: (w, t, pose) => { if (pose === 'idle') { const u = t % 7.5; w.lean += 0.05 * (u > 0.4 && u < 4.2 ? 1 : 0); w.tilt += u > 4.2 && u < 6.4 ? 0.10 : 0 } else if (pose !== 'walk') w.lean -= 0.02 },
    carry: (r, dt, t) => { jar(r, dt, t); candy.ride(r, dt, t) },
  }
}
