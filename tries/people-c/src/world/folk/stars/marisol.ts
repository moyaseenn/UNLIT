/** Marisol from The Crane counts under her breath and loses her place. A barrel on short legs, with hands that could hold a door. */
import { belt, pouch, ribbon, shirtCollar, trousers } from '../cloth'
import type { Features } from '../face'
import type { ChainSpec } from '../hang'
import { hair, hatBand, line, lock, strands } from '../hats'
import { SIDES, TAU, V, type Model } from '../model'
import { cuff, hand, head, keepOut, Maker, patch, PAT, shoe, sleeve, torso, type Fine, type Limb } from '../parts'
import { spanner } from '../props'
import { BELLY, CHEST, HEAD, HIPS, NECK, type Joints } from '../rig'
import type { Wt } from '../cage'
import { stroke, type Ring } from '../sheet'
import { buttons, dip } from '../wear'

export function marisol(fine: Fine): Model {
  const j: Joints = {
    hips: [0, 0.74, -0.01], belly: [0, 0.90, 0], chest: [0, 1.06, 0], neck: [0, 1.345, 0.03], head: [0, 1.385, 0.05], jaw: [0, 1.405, 0.13],
    clav: [0.06, 1.275, 0], shoulder: [0.310, 1.225, -0.01], elbow: [0.450, 0.965, -0.06], wrist: [0.495, 0.735, 0.03], hip: [0.125, 0.66, -0.01], knee: [0.145, 0.385, 0.01], ankle: [0.145, 0.10, -0.05], ball: [0.165, 0.02, 0.05],
    palm: [-1, -0.05, 0.1], fingers: [0, -0.97, 0.25], hand: 0.258, skirt: { y: 0.60, w: 0.34, f: 0.3, b: 0.3, z: 0, mid: 0.5, hem: 0.4 },
  }
  const m = new Maker(j, fine), shirt = m.ink('coral', PAT.check, 'cream'), denim = m.ink('pants'), leather = m.ink('wood'), brass = m.ink('mustard'), skin = m.ink('skinGold'), face = m.ink('skinGold', PAT.face, 'blush', skin.id), boot = m.ink('wood'), sole = m.ink('navy'), black = m.ink('hair')
  // ---- shirt and dungarees in one: a barrel
  const rows: Ring[] = [
    { y: 0.575, w: 0.290, f: 0.238, b: 0.250 }, { y: 0.65, w: 0.302, f: 0.254, b: 0.262 }, { y: 0.775, w: 0.318, f: 0.272, b: 0.264 }, { y: 0.905, w: 0.328, f: 0.272, b: 0.256 },
    { y: 1.025, w: 0.342, f: 0.262, b: 0.250 }, { y: 1.13, w: 0.350, f: 0.244, b: 0.246 }, { y: 1.235, w: 0.344, f: 0.214, b: 0.234, tilt: 0.04 }, { y: 1.315, w: 0.252, f: 0.158, b: 0.190, tilt: 0.08 }, { y: 1.360, z: 0.018, w: 0.128, f: 0.108, b: 0.118, tilt: 0.1 },
  ]
  const up: Wt[] = [[HIPS, 1], [HIPS, 1], [HIPS, 0.8, BELLY, 0.2], [HIPS, 0.25, BELLY, 0.75], [BELLY, 0.5, CHEST, 0.5], [CHEST, 1], [CHEST, 1], [CHEST, 0.9, NECK, 0.1], [CHEST, 0.5, NECK, 0.5]]
  const T = torso({ rings: rows, hole: 5, look: shirt, looks: r => (r < 3 ? denim : shirt), w: r => up[r]!, uv: (r, c) => [(c / 12) * TAU * 0.31, rows[r]!.y], tone: r => (r >= 7 ? 0.45 : 0) }, m.rig)
  const limbs = SIDES.map(s => sleeve(m, T, s, { bare: { from: 3, look: skin }, rings: [{ t: 0.14, w: 0.118, d: 0.124 }, { t: 0.42, w: 0.114, d: 0.118 }, { t: 0.66, w: 0.108, d: 0.112 }, { t: 0.82, w: 0.098, d: 0.102 }, { t: 1.0, w: 0.084, d: 0.090 }, { t: 1.24, w: 0.099, d: 0.098 }, { t: 1.55, w: 0.086 }, { t: 1.78, w: 0.066, d: 0.062 }, { t: 1.97, w: 0.050, d: 0.042 }], uv: (r, c) => [c * 0.09, r * 0.09] })) as [Limb, Limb]
  T.cage.into(m.skin, fine.body)
  // the bib, its straps, a pocket with a pencil in it
  const bib = m.again(denim); patch(m, T.sheet, 3.02, 5.75, -1.42, 1.42, 0.015, bib, { round: 0.02 }); belt(m, T.sheet, 2.95, 0.36, 0.022, m.again(denim))
  for (const s of [-1, 1]) { ribbon(m, T.sheet, [[5.55, s * 1.12], [6.5, s * 1.45], [7.25, s * 2.2], [7.45, s * 3.0], [7.15, s * 3.9], [6.1, s * 4.75], [4.6, s * 5.35], [2.9, s * 5.6]], 0.062, 0.015, m.again(denim), { n: 12, off: 0.004 }) }
  buttons(m, T.sheet, [[5.42, 1.12], [5.42, 10.88]], 0.026, brass)
  patch(m, T.sheet, 3.95, 5.15, -0.72, 0.72, 0.028, m.again(denim), { round: 0.04, bag: 0.008 })
  for (const p of [[[4.98, -0.62], [4.94, 0], [4.98, 0.62]]] as [number, number][][]) stroke(m.skin, T.sheet, p, 0.006, m.line(denim), { off: 0.034 })
  { const a = T.sheet.at(4.6, 0.34, 0.034), b = T.sheet.at(6.05, 0.40, 0.030), pen = m.ink('coral'); m.skin.on(CHEST, p => { dip(p, pen); p.tube([[a.p.x, a.p.y, a.p.z], [b.p.x, b.p.y, b.p.z]], 0.0105, 6); dip(p, m.ink('bone')); p.tube([[b.p.x, b.p.y, b.p.z], [b.p.x + 0.001, b.p.y + 0.012, b.p.z - 0.003], [b.p.x + 0.002, b.p.y + 0.030, b.p.z - 0.007]], t => [0.0105, 0.008, 0.001][Math.round(t * 2)]!, 6) }) }
  shirtCollar(m, T, m.again(shirt), { from: 7.55, h: 0.038, point: 0.075, spread: 0.6, out: 0.012 })
  for (const s of SIDES) {
    // sleeves rolled up as far as they go
    cuff(m, limbs[s].sheet, 3.15, 4.15, 0.018, m.again(shirt, PAT.check), { puff: 0.55, rows: 2, flare: 0.004 }); hand(m, s, skin, { fat: 1.26, long: 0.98 })
    const f = s ? 7 : 9, g = s ? 1 : -1; stroke(m.skin, limbs[s].sheet, [[5.0, f - g * 0.2], [5.35, f + g * 0.4], [5.9, f + g * 0.5]], 0.008, m.line(skin))
    shoe(m, s, { long: 0.30, wide: 0.158, high: 0.088, sole: 0.034, curl: 0.012, full: 1, look: boot, under: sole, neck: { y: 0.130, w: 0.062 }, shaft: { top: 0.225, w: 0.072, out: 0.04 } })
  }
  const legs = trousers(m, { waist: { y: 0.80, w: 0.27, f: 0.22, b: 0.22 }, hip: { y: 0.655, w: 0.288, f: 0.232, b: 0.248 }, crotch: 0.525, look: denim, uv: 0.09, rings: [{ t: 0.46, w: 0.132, d: 0.150, x: 0.016 }, { t: 0.8, w: 0.120, d: 0.132, x: 0.008 }, { t: 1.0, w: 0.116, d: 0.124 }, { t: 1.3, w: 0.110, d: 0.116 }, { t: 1.62, w: 0.104, d: 0.112 }] })
  for (const s of SIDES) { cuff(m, legs[s].sheet, 0.62, -0.02, 0.014, m.again(denim), { rows: 1, inside: sole }); stroke(m.skin, legs[s].sheet, [[2.3, s ? 7.2 : 0.8], [2.1, 0], [2.25, s ? 0.9 : 7.1]], 0.008, m.line(denim)); stroke(m.skin, legs[s].sheet, [[1.7, s ? 7.4 : 0.6], [1.55, 0.1], [1.6, s ? 1.0 : 7.0]], 0.007, m.line(denim)) }
  // ---- a belt full of things that swing
  belt(m, T.sheet, 0.98, 0.52, 0.020, leather, { slope: -0.10 }); { const q = T.sheet.at(0.88, 0, 0.026), a = 0.046, b = 0.036; m.skin.on(HIPS, p => { dip(p, brass); p.tube([[-a, q.p.y - b, q.p.z], [a, q.p.y - b, q.p.z], [a, q.p.y + b, q.p.z], [-a, q.p.y + b, q.p.z], [-a, q.p.y - b, q.p.z]], 0.0095, 4) }) }
  const chains: ChainSpec[] = []; pouch(m, V(0.300, 0.665, 0.115), V(0.90, 0, 0.45), 0.080, 0.185, 0.036, leather, brass)
  m.skin.on(HIPS, p => { // what sticks out of it
    for (const [x, z, h, ink] of [[0.315, 0.150, 0.085, 'coral'], [0.345, 0.105, 0.105, 'mint'], [0.365, 0.062, 0.070, 'mustard']] as const) { dip(p, m.ink(ink)); p.tube([[x, 0.63, z], [x + 0.006, 0.66 + h * 0.4, z], [x + 0.010, 0.66 + h * 0.85, z], [x + 0.012, 0.66 + h, z]], t => [0.014, 0.018, 0.016, 0.006][Math.round(t * 3)]!, 6) }
  })
  { // the hammer hangs by its head
    const b = m.free(), a = V(-0.225, 0.640, 0.262), e = V(-0.232, 0.365, 0.275); m.rig.rest[b]!.copy(a); const iron = m.ink('steel')
    m.skin.on(b, p => { dip(p, m.ink('wood')); p.tube([[a.x, a.y + 0.03, a.z], [a.x, a.y - 0.10, a.z], [e.x, e.y + 0.05, e.z], [e.x, e.y, e.z]], t => [0.011, 0.012, 0.018, 0.015][Math.round(t * 3)]!, 6); dip(p, iron); p.tube([[a.x, a.y + 0.045, a.z + 0.085], [a.x, a.y + 0.045, a.z + 0.045], [a.x, a.y + 0.045, a.z - 0.03], [a.x, a.y + 0.028, a.z - 0.095]], t => [0.030, 0.026, 0.024, 0.006][Math.round(t * 3)]!, 7) })
    m.skin.on(HIPS, p => { dip(p, m.again(leather)); p.tube([[a.x + 0.015, a.y - 0.03, a.z - 0.035], [a.x - 0.030, a.y - 0.012, a.z - 0.02], [a.x - 0.030, a.y - 0.012, a.z + 0.02], [a.x + 0.015, a.y - 0.03, a.z + 0.035]], 0.010, 4) })
    chains.push({ on: HIPS, bones: [b], rest: [a, e], stiff: 0.03, calm: 0.03, thick: 0.03 })
  }
  // ---- the head: a jaw to open bottles with, short hair, a scarf tied round it
  const H = head(m, { h: 0.180, w: 0.160, d: 0.158, jaw: 1.0, chin: 0.06, cheek: 0.55, brow: 0.35, neck: 0.66, c: [0, 0.158, 0.035], nose: { long: 0.40, wide: 0.235, tip: 0.195, drop: 0.02, up: 0.03, bridge: 0.10, y: -0.03 }, look: skin, face, ear: 1.05, size: 1.10 })
  const hr = hair(m, H, { look: black, line: line(0.60, -0.16, -0.62, 0.05), cols: 14, thick: (a, t) => 0.15 + 0.10 * t + 0.035 * Math.sin(a * 5 + 1), flare: 0.06 })
  const wrapInk = m.ink('mustard', PAT.dots, 'cream'); hatBand(m, hr, 2.15, 0.95, wrapInk, 0.012)
  for (const [p, w] of [[[[0.10, 0.96], [0.34, 0.86], [0.52, 0.60]], 0.20], [[[-0.02, 0.98], [-0.26, 0.92], [-0.50, 0.70]], 0.19], [[[0.30, 0.92], [0.60, 0.80], [0.80, 0.52]], 0.15]] as [[number, number][], number][]) lock(m, H, p, w, black, { off: 0.045, thick: 0.6 })
  strands(m, hr, black, [[[1.05, 0.9], [1.5, 1.1]], [[3.2, 1.2], [4.2, 2.2]], [[3.2, 12.8], [4.2, 11.8]], [[3.1, 4.0], [4.2, 4.4]], [[3.1, 10.0], [4.2, 9.6]], [[1.05, 4.6], [1.6, 4.8]], [[1.05, 9.4], [1.6, 9.2]]], 0.008)
  { // the knot stands up like two ears
    const q = hr.at(2.4, 0.9, 0.012).p, n = fine.seg; m.skin.on(HEAD, p => { dip(p, wrapInk); for (const s of [-1, 1]) p.tube([[q.x, q.y, q.z], [q.x + s * 0.030, q.y + 0.040, q.z + 0.012], [q.x + s * 0.062, q.y + 0.066, q.z + 0.004], [q.x + s * 0.082, q.y + 0.078, q.z - 0.004]], t => [0.012, 0.026, 0.020, 0.002][Math.round(t * 3)]!, n); p.tube([[q.x, q.y - 0.014, q.z], [q.x, q.y + 0.018, q.z + 0.008]], 0.020, n) })
  }
  const st = spanner(m, 1, m.thing('steel'))
  const features: Features = { eye: [0.355, 0.055, 0.222, 0.180], pupil: 0.46, iris: 0.80, tint: 0, brow: [0.365, 0.44, 0.250, 0.092, 0.030], hair: 0, mouth: [0, -0.61, 0.285], blush: 0.8, age: 0.1, freckles: 0, lashes: 1, rest: 0.90, cut: { tilt: 0.17, point: 0.85 }, lips: [0.95, 0.42], play: [1.1, 1.1] }
  return {
    m, features, torso: T, sleeves: limbs, head: H, tall: 1.75, chains, clear: keepOut(T),
    fit: { rig: m.rig, torso: T, hand: j.hand, chin: H.face(0, -1.0), habit: ['count', 'shoulder'], busy: [false, true], full: [null, [0.80, 0.78, 0.85, 1, 0.46, 0.10]], mood: 'kind', scene: [['busy', 0, 4.4], ['unsure', 'up', 1.7], ['oh', 'you', 1.0], ['grin', 'you', 2.0]], wide: 0.23, heft: 0.5, seat: 0.48, stance: { lean: 0.0, bend: -0.02, wide: 1.22, out: 0.45, sway: 1.35 } },
    live: (w, t, pose) => { if (pose === 'idle' && t % 9.1 > 4.4 && t % 9.1 < 6.1) w.tilt += 0.12; if (pose !== 'walk') for (const f of w.feet) f.at.x *= 1.12 },
    carry: (r, dt, t) => st.ride(r, dt, t),
  }
}
