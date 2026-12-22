/** Nura from the Radio Tower ends everything she says with Over. */
import type { V3 } from '../../pen'
import type { Wt, P3 } from '../cage'
import { Cage } from '../cage'
import type { Features } from '../face'
import type { ChainSpec } from '../hang'
import { SIDES, TAU, V, type Model } from '../model'
import { cuff, folds, hand, head, keepOut, legTube, Maker, patch, PAT, shoe, skirtW, sleeve, torso, type Fine, type Limb } from '../parts'
import type { Vector3 } from 'three'
import { arm, BELLY, CHEST, FOOT, HAND, HIPS, leg, NECK, type Joints, type Rig, type Side } from '../rig'
import { bump, lerp, stroke, type Ring } from '../sheet'
import { band, buttons, cowl, dip, glasses, hoodSheet, wool } from '../wear'

/** Nura: a comma. Everything about her leans in to hear. */
export function nura(fine: Fine): Model {
  const j: Joints = {
    hips: [0, 0.58, -0.04], belly: [0, 0.75, -0.07], chest: [0, 0.92, -0.05], neck: [0, 1.06, 0.12], head: [0, 1.08, 0.20], jaw: [0, 1.10, 0.28],
    clav: [0.05, 1.03, 0.05], shoulder: [0.215, 1.0, 0.02], elbow: [0.365, 0.83, -0.03], wrist: [0.455, 0.655, 0.07], hip: [0.09, 0.52, -0.02], knee: [0.105, 0.30, 0.03], ankle: [0.11, 0.085, -0.03], ball: [0.12, 0.02, 0.06],
    palm: [-0.85, -0.35, 0.15], fingers: [0.40, -0.80, 0.42], hand: 0.185, skirt: { y: 0.64, w: 0.32, f: 0.21, b: 0.30, z: -0.04, mid: 0.44, hem: 0.23 },
  }
  const m = new Maker(j, fine), coat = m.ink('teal', PAT.quilt), band1 = m.ink('mustard'), scarf = m.ink('cream', PAT.flowers, 'coral'), edge = m.ink('coral'), knit = m.ink('mustard', PAT.knit), skin = m.ink('skinMid'), face = m.ink('skinMid', PAT.face, 'blush', skin.id), boot = m.ink('plum'), sole = m.ink('navy'), sock = m.ink('cream', PAT.sailor, 'coral'), dark = m.ink('navy'), fluff = m.ink('cloth')
  // ---- the coat: an egg that leans forward, narrow end down
  const rows: Ring[] = [
    { y: 0.235, z: -0.005, w: 0.240, f: 0.200, b: 0.215 }, { y: 0.31, z: -0.01, w: 0.268, f: 0.212, b: 0.245 }, { y: 0.45, z: -0.02, w: 0.312, f: 0.225, b: 0.285 }, { y: 0.63, z: -0.035, w: 0.345, f: 0.222, b: 0.325, tilt: 0.04 },
    { y: 0.80, z: -0.045, w: 0.345, f: 0.205, b: 0.345, tilt: 0.18 }, { y: 0.945, z: -0.035, w: 0.315, f: 0.185, b: 0.335, tilt: 0.42 }, { y: 1.05, z: 0.015, w: 0.268, f: 0.165, b: 0.30, tilt: 0.76 }, { y: 1.10, z: 0.09, w: 0.20, f: 0.13, b: 0.235, tilt: 1.08 }, { y: 1.09, z: 0.17, w: 0.125, f: 0.09, b: 0.13, tilt: 1.32 },
  ]
  const sk = j.skirt, tOf = (y: number): number => (y >= sk.y ? 0 : y > sk.mid ? (sk.y - y) / (sk.y - sk.mid) : 1 + (sk.mid - y) / (sk.mid - sk.hem))
  const up: Wt[] = [[HIPS, 1], [HIPS, 1], [HIPS, 1], [HIPS, 1], [HIPS, 0.4, BELLY, 0.6], [BELLY, 0.35, CHEST, 0.65], [CHEST, 1], [CHEST, 0.85, NECK, 0.15], [CHEST, 0.4, NECK, 0.6]]
  const T = torso({ rings: rows, hole: 5, look: coat, w: (r, a) => (r <= 3 ? skirtW(a, tOf(rows[r]!.y)) : up[r]!), uv: (r, c) => [(c / 12) * TAU * 0.30, rows[r]!.y + (r > 6 ? (r - 6) * 0.05 : 0)], tone: (r, a) => (r >= 6 ? 0.5 * bump(a, 0, 1.4) : 0) }, m.rig)
  const limbs = SIDES.map(s => sleeve(m, T, s, { rings: [{ t: 0.16, w: 0.112, d: 0.122 }, { t: 0.42, w: 0.104, d: 0.108 }, { t: 0.72, w: 0.096, d: 0.10 }, { t: 0.97, w: 0.092, d: 0.10 }, { t: 1.24, w: 0.090, d: 0.092 }, { t: 1.52, w: 0.088 }, { t: 1.80, w: 0.060 }], uv: (r, c) => [c * 0.078, r * 0.078] })) as [Limb, Limb]
  T.cage.into(m.skin, fine.body)
  // hem, the edge that closes over, pockets, toggles
  cuff(m, T.sheet, -0.02, 0.62, 0.013, band1, { level: fine.body, rows: 2 })
  { const c = new Cage(), sh = T.sheet.over(9, 4, (i, k) => { const r = lerp(0.55, 7.6, i / 8); return { r, c: lerp(-0.42, 0.30, k / 3) + 0.05 * Math.sin(i * 0.7), off: k === 0 || k === 3 ? 0.004 : 0.017 } }); sh.into(c, { look: m.again(coat, PAT.plain) }); c.into(m.skin, 1); buttons(m, sh, [[1.6, 1.7], [3.2, 1.7], [4.8, 1.7], [6.3, 1.7]], 0.021, m.ink('cream')) }
  for (const q of [-1, 1]) { patch(m, T.sheet, 1.75, 3.05, q * 1.72 - 0.78, q * 1.72 + 0.78, 0.017, m.again(coat), { bag: 0.022, lean: q * 0.12 }); patch(m, T.sheet, 2.92, 3.22, q * 1.72 - 0.82, q * 1.72 + 0.82, 0.040, band1, { round: 0, lean: q * 0.12 }) }
  for (const s of SIDES) {
    cuff(m, limbs[s].sheet, 5.72, 6.95, 0.014, knit, { puff: 0.8, flare: -0.010, inside: dark }); folds(m, limbs[s].sheet, s, 4.1, coat); hand(m, s, skin, { fat: 1.12 })
    legTube(m, s, [{ t: 0.9, w: 0.042 }, { t: 1.3, w: 0.040 }, { t: 1.75, w: 0.034 }, { t: 2.05, w: 0.034 }], sock, { uv: (r, c) => [c * 0.03, r * 0.075] })
    shoe(m, s, { long: 0.225, wide: 0.125, high: 0.062, curl: 0.016, look: boot, under: sole, neck: { y: 0.105, w: 0.048 } }); const A = m.rig.rest[leg(s, FOOT)]!; wool(m, V(A.x, 0.108, A.z + 0.012), 0.050, 0.021, [leg(s, FOOT), 1], fluff, { d: 0.058, tilt: 0.1 })
  }
  // ---- the head, deep in its scarf
  const H = head(m, { h: 0.168, w: 0.146, d: 0.150, jaw: 0.80, chin: 0.04, cheek: 0.7, brow: 0.2, c: [0, 0.095, 0.125], nose: { long: 0.46, wide: 0.20, tip: 0.185, drop: 0.07, up: 0, bridge: 0.16, y: -0.02 }, look: skin, face, size: 1.05 })
  const fold = (a: number): number => 0.035 * Math.cos(a * 5 + 0.6)
  const sc = hoodSheet(H, [{ z: 0.22, w: 0.90, t: 0.64, b: 0.97 }, { z: 0.50, w: 0.96, t: 0.70, b: 1.10 }, { z: 0.60, w: 1.05, t: 0.80, b: 1.20 }, { z: 0.44, w: 1.24, t: 1.02, b: 1.34 }, { z: -0.02, w: 1.46, t: 1.32, b: 1.46, out: fold }, { z: -0.60, w: 1.54, t: 1.46, b: 1.40, out: fold }, { z: -1.14, w: 1.34, t: 1.30, b: 1.2, out: fold }, { z: -1.58, w: 0.82, t: 0.86, b: 0.8 }])
  { const c = new Cage(), at = sc.into(c, { look: r => (r <= 2 ? edge : scarf), uv: (r, k) => [k * 0.115, r * 0.10] }); c.cap(at[at.length - 1]!, scarf); c.into(m.skin, fine.hair) }
  for (const [a, b, e] of [[1.5, 2.2, 2.7], [10.5, 9.8, 9.3], [2.6, 3.4, 3.9], [9.4, 8.6, 8.1]] as const) stroke(m.skin, sc, [[3.05, a], [4.0, b], [5.2, e]], 0.0085, m.line(scarf))
  const wrapped = cowl(m, [{ y: 0.955, z: 0.065, w: 0.235, f: 0.18, b: 0.25, tilt: 0.72 }, { y: 0.965, z: 0.075, w: 0.268, f: 0.215, b: 0.28, tilt: 0.74, up: a => -0.05 * bump(a, 0.5, 1.2) }, { y: 1.055, z: 0.13, w: 0.258, f: 0.205, b: 0.26, tilt: 0.86, roll: -0.10 }, { y: 1.11, z: 0.18, w: 0.19, f: 0.17, b: 0.19, tilt: 0.95 }, { y: 1.05, z: 0.18, w: 0.11, f: 0.10, b: 0.11, tilt: 0.95 }], m.again(scarf), { w: (r) => (r > 2 ? [CHEST, 0.45, NECK, 0.55] : [CHEST, 1]), uv: (r, k) => [k * 0.12, r * 0.12] })
  for (const p of [[[2.9, 13.6], [2.3, 12.6], [1.75, 11.6], [1.5, 10.6]], [[2.6, 10.2], [2.0, 10.9], [1.4, 11.5]], [[2.5, 2.4], [1.9, 1.7], [1.5, 0.8]], [[2.8, 7.2], [2.0, 8.0], [1.5, 9.0]]] as [number, number][][]) stroke(m.skin, wrapped, p, 0.0095, m.line(scarf))
  glasses(m, H, { x: 0.405, y: 0.05, r: 0.385, off: 0.05, thick: 0.0095, ink: 'plum', arms: false })
  // ---- the scarf's end, thrown over the front, with a fringe
  const chains: ChainSpec[] = []
  { const b = [m.free(), m.free(), m.free()], pt = [V(-0.115, 1.0, 0.245), V(-0.135, 0.89, 0.255), V(-0.15, 0.78, 0.25), V(-0.155, 0.66, 0.24)], q = pt.map(p => [p.x, p.y, p.z] as P3)
    pt.forEach((p, i) => { if (b[i]) m.rig.rest[b[i]!]!.copy(p) })
    const end = m.again(scarf)
    band(m, [{ p: [-0.09, 1.03, 0.21], w: 0.05, d: 0.03, wt: [CHEST, 1] }, { p: q[0]!, w: 0.062, d: 0.021, wt: [CHEST, 0.5, b[0]!, 0.5] }, { p: q[1]!, w: 0.068, d: 0.017, wt: [b[0]!, 0.5, b[1]!, 0.5] }, { p: q[2]!, w: 0.074, d: 0.016, wt: [b[1]!, 0.5, b[2]!, 0.5] }, { p: q[3]!, w: 0.080, d: 0.015, wt: [b[2]!, 1] }], end, { blunt: true, uv: (r, c) => [c * 0.045, r * 0.1] })
    m.skin.on(b[2]!, p => { dip(p, edge); for (let i = 0; i < 5; i++) p.tube([[-0.215 + i * 0.030, 0.668, 0.24], [-0.217 + i * 0.031, 0.625, 0.242]], t => 0.0105 - 0.006 * t, 4) })
    chains.push({ on: CHEST, bones: b, rest: pt, stiff: 0.05, thick: 0.03 })
  }
  // ---- her microphone, and the cord that runs into her pocket
  const s: Side = 1, prop = m.free(), W = m.rig.rest[arm(s, HAND)]!, fd = m.rig.fingerDir(s), pn = m.rig.palmDir(s), th = m.rig.thumbSide(s), hl = j.hand, grip = W.clone().addScaledVector(fd, 0.44 * hl).addScaledVector(pn, 0.20 * hl)
  m.rig.rest[prop]!.copy(grip)
  const along = (t: number): V3 => { const p = grip.clone().addScaledVector(th, t * hl); return [p.x, p.y, p.z] }
  m.skin.on(prop, p => {
    const n = fine.seg; dip(p, m.thing('plum')); p.tube([along(-0.5), along(0.42)], 0.10 * hl, n)
    dip(p, m.thing('mustard')); p.tube([along(0.40), along(0.50)], 0.17 * hl, n)
    const g = m.thing('silver'); dip(p, g); p.tube([along(0.50), along(0.56), along(0.72), along(0.92), along(1.02), along(1.05)], t => [0.16, 0.225, 0.245, 0.225, 0.13, 0.02][Math.round(t * 5)]! * hl, n + 2)
    dip(p, m.thing('navy')); for (const t of [0.64, 0.76, 0.88]) p.tube([along(t), along(t + 0.045)], (t === 0.76 ? 0.256 : 0.244) * hl, n + 2)
  })
  // the cord runs from the microphone through her other hand and into her pocket
  const plug = T.sheet.at(3.05, 1.55, 0.05).p.clone(), tail = V(...along(-0.5)), n = 9, cord = Array.from({ length: n }, () => m.free())
  cord.forEach((b, i) => m.rig.rest[b]!.lerpVectors(tail, plug, i / (n - 1)))
  { const N = fine.seg > 10 ? 44 : 16, pts = Array.from({ length: N + 1 }, (_, i) => { const t = (i / N) * (n - 1), k = Math.min(n - 2, Math.floor(t)), f = t - k, p = m.rig.rest[cord[k]!]!.clone().lerp(m.rig.rest[cord[k + 1]!]!, f), r = i % 2 ? 0.0115 : 0.0065; return { p: [p.x, p.y, p.z] as P3, w: r, d: r, wt: [cord[k]!, 1 - f, cord[k + 1]!, f] } }); band(m, pts, m.thing('navy'), { cols: 4, level: 0 }) }
  const palm = V(0, 0, 0).copy(m.rig.rest[arm(0, HAND)]!).addScaledVector(m.rig.fingerDir(0), 0.44 * hl).addScaledVector(m.rig.palmDir(0), 0.20 * hl), a = V(0, 0, 0), b = V(0, 0, 0), mid = V(0, 0, 0), h = V(0, 0, 0)
  let held = 1
  /** a rope between two places, sagging as far as it is long */
  const rope = (r: Rig, from: number, to: number, p: Vector3, q: Vector3, long: number): void => { const slack = Math.sqrt(Math.max(0.0004, long * long - p.distanceToSquared(q))) * 0.5; for (let i = from; i <= to; i++) { const t = (i - from) / (to - from), d = 4 * t * (1 - t), k = cord[i]!; r.p[k]!.lerpVectors(p, q, t); r.p[k]!.y -= slack * d; r.p[k]!.z += (0.05 + 0.10 * slack) * d; r.q[k]!.copy(r.q[HIPS]!) } }
  const features: Features = { eye: [0.41, 0.05, 0.270, 0.270], pupil: 0.44, iris: 0.66, tint: 0, brow: [0.42, 0.63, 0.200, 0.066, 0.085], hair: 1, mouth: [0.0, -0.63, 0.215], blush: 1, age: 1, freckles: 0, lashes: 0, rest: 0.96, bags: 0.8, bushy: 0.9, play: [1.1, 1.05], shade: [0.70, 0.12, 0.90, 0.9] }
  return {
    m, features, torso: T, sleeves: limbs, head: H, tall: 1.44, chains, clear: keepOut(T),
    fit: { rig: m.rig, torso: T, hand: hl, chin: H.face(0, -1.0), habit: ['cord', 'mic'], busy: [false, true], full: [null, [0.78, 0.62, 0.75, 1]], mood: 'kind', scene: [['kind', 'you', 3.4], ['think', 1, 1.8], ['oh', 'up', 1.6], ['smile', 'you', 3.0], ['busy', 0, 1.8]], wide: 0.23, heft: 0.35, seat: 0.42, stance: { lean: 0.03, bend: 0.05, wide: 1.0, out: 0.45, sway: 0.5 } },
    carry: (r, dt, _t, pose) => {
      r.hangOn(prop, arm(s, HAND)); r.place(prop, tail, a); r.place(HIPS, plug, b)
      // she lets go of it when the hand has something better to do
      held += ((pose === 'idle' || pose === 'talk' || pose === 'sit' || pose === 'think' ? 1 : 0) - held) * Math.min(1, dt * 6)
      r.place(arm(0, HAND), palm, h); mid.lerpVectors(a, b, 0.5); mid.y -= 0.10; mid.z += 0.05; mid.lerp(h, held)
      rope(r, 0, 4, a, mid, lerp(0.02, 0.62, held)); rope(r, 4, 8, mid, b, lerp(0.02, 0.65, held))
    },
  }
}
