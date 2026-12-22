/**
 * Comma's body. A round head that is mostly fluff, a small body, a tail that
 * curls once, so that the whole moth is the mark he has his name from. One
 * feeler stands up, the other is bent, with a thick round end and a tail of its
 * own. His wings hang behind him like a cloak: bark outside, sunset inside.
 *
 * He sits upright and looks at you: x to the right of the picture, y up, z
 * towards you. One unit is about as tall as he is.
 *
 * Paused on Dec 21 before he was ever looked at: see docs/paused/moths.md.
 */
import type { BufferGeometry } from 'three'
import { TAU, clamp, mix, smooth, through, type P2 } from './curve'
import { Clay, Rig, Trunk, add, between, unit, type Fur, type Hoop, type Joint, type Point, type Pull, type V3 } from './clay'
import { EYE, FUR, SKIN, WING } from './light'
import { STRIP, type WingSheet } from './sheet'

/** Which paint is which, for Comma. */
export const CP = { fluff: 0, ruff: 1, belly: 2, dark: 3, hood: 4, limb: 5, eye: 6, feeler: 7, wing: 8, pale: 9, iris: 10, tongue: 11, face: 12, blush: 13, paper: 14, cord: 15 } as const

/** Where everything is while he sits still. */
export const SPOT = {
  head: [0, 0.40, 0.0] as V3, headMid: [0, 0.565, 0.02] as V3, headR: [0.285, 0.235, 0.215] as V3,
  shoulder: [0.150, 0.285, 0.045] as V3, elbow: [0.245, 0.205, 0.105] as V3, hand: [0.190, 0.115, 0.195] as V3,
  waist: [0.150, 0.175, 0.085] as V3, elbow2: [0.205, 0.110, 0.165] as V3, hand2: [0.120, 0.070, 0.235] as V3,
  hip: [0.085, 0.025, 0.085] as V3, knee: [0.110, 0.010, 0.215] as V3, foot: [0.115, -0.125, 0.225] as V3,
  wing: [0.060, 0.300, -0.130] as V3,
}
const TAIL: V3[] = [[0, 0.10, -0.03], [-0.012, -0.02, -0.02], [-0.030, -0.13, 0.0], [-0.075, -0.235, 0.015], [-0.155, -0.315, 0.02], [-0.260, -0.350, 0.02], [-0.345, -0.335, 0.015]]
export const TONGUE = 9
const LIMBS = [['arm', 'shoulder', 'elbow', 'hand'], ['mid', 'waist', 'elbow2', 'hand2'], ['leg', 'hip', 'knee', 'foot']] as const
export type Limb = (typeof LIMBS)[number][0]
export const limbAt = (limb: Limb, side: 'R' | 'L'): [V3, V3, V3] => { const l = LIMBS.find(x => x[0] === limb)!, k = side === 'R' ? 1 : -1; return [l[1], l[2], l[3]].map(n => { const [x, y, z] = SPOT[n]; return [k * x, y, z] }) as [V3, V3, V3] }

export interface CommaBody { geometry: BufferGeometry; rig: Rig; triangles: number }

export function commaBody(sheet: WingSheet): CommaBody {
  const joints: Joint[] = [{ name: 'root', from: null, at: [0, 0, 0] }, { name: 'body', from: 'root', at: [0, 0.03, 0] }, { name: 'ruff', from: 'body', at: [0, 0.33, 0] }, { name: 'head', from: 'body', at: SPOT.head }]
  TAIL.slice(1, 6).forEach((p, i) => joints.push({ name: 'tail' + (i + 1), from: i ? 'tail' + i : 'body', at: p }))
  for (const [s, k] of [['R', 1], ['L', -1]] as const) {
    const [wx, wy, wz] = SPOT.wing, h = SPOT.headMid, R = SPOT.headR
    joints.push({ name: 'fore' + s, from: 'body', at: [k * wx, wy, wz] }, { name: 'fore' + s + '2', from: 'fore' + s, at: [k * 0.36, wy + 0.10, wz] }, { name: 'hind' + s, from: 'body', at: [k * wx, wy - 0.09, wz + 0.02] }, { name: 'hind' + s + '2', from: 'hind' + s, at: [k * 0.27, wy - 0.18, wz + 0.02] })
    joints.push({ name: 'feel' + s, from: 'head', at: [k * 0.075, h[1] + R[1] * 0.93, 0.03] }, { name: 'feel' + s + '2', from: 'feel' + s, at: [k * 0.125, h[1] + R[1] + 0.12, 0.03] }, { name: 'feel' + s + '3', from: 'feel' + s + '2', at: [k * 0.185, h[1] + R[1] + 0.22, 0.03] })
    joints.push({ name: 'brow' + s, from: 'head', at: [k * 0.128, h[1] + 0.125, 0.215] })
    for (const [limb] of LIMBS) { const [a, b, c] = limbAt(limb, s); joints.push({ name: limb + s, from: 'body', at: a }, { name: limb + s + 'b', from: limb + s, at: b }, { name: limb + s + 'c', from: limb + s + 'b', at: c }) }
  }
  // the tongue starts as a straight line and is rolled up by its joints
  for (let i = 0; i < TONGUE; i++) joints.push({ name: 'tongue' + i, from: i ? 'tongue' + (i - 1) : 'head', at: [0, 0.468 - i * 0.026, 0.236] })
  const rig = new Rig(joints), J = (n: string): number => rig.of(n), clay = new Clay()

  // ---------------------------------------------------------------- the cloak
  for (const [s, left] of [['R', false], ['L', true]] as const) {
    const k = left ? -1 : 1, [wx, wy, wz] = SPOT.wing
    const hang = (side: 'fore' | 'hind'): void => {
      const size = side === 'fore' ? 0.86 : 0.82, y0 = side === 'fore' ? wy - 0.07 : wy - 0.06, z0 = side === 'fore' ? wz - 0.012 : wz + 0.012
      clay.of(WING, CP.wing)
      clay.net(sheet.wings[side].net(side === 'fore' ? 7 : 6, 6, 0.028).map(row => {
        const pts: Point[] = row.map(({ p, out, round }) => { const t = smooth(0.30, 0.75, out); return { p: [k * (wx + (p[0] - 0.05) * size), y0 + p[1] * size, z0 - 0.05 * Math.sin(out * Math.PI * 0.75) + 0.02 * out * round], uv: sheet.uv(side, p), pull: [[J(side + s), 1 - t], [J(side + s + '2'), t]] } })
        return left ? pts : pts.reverse()
      }))
    }
    hang('hind'); hang('fore')
  }

  // ---------------------------------------------------------------- the tail and the body, one trunk from the neck to the tip
  const widths = [0.170, 0.150, 0.118, 0.088, 0.062, 0.036, 0.008]
  const pullTail = (i: number): Pull => (i === 0 ? [[J('body'), 1]] : [[J('tail' + Math.min(5, i)), 0.5], [i === 1 ? J('body') : J('tail' + (i - 1)), 0.5]])
  const hoops: Hoop[] = [
    { k: -0.32, p: [0, 0.42, -0.01], w: 0.120, h: 0.110, pull: [[J('body'), 1]] }, { k: -0.24, p: [0, 0.34, -0.01], w: 0.165, h: 0.150, pull: [[J('body'), 1]] }, { k: -0.13, p: [0, 0.23, 0.0], w: 0.196, h: 0.182, pull: [[J('body'), 1]] },
    ...TAIL.map((p, i): Hoop => ({ k: i * 0.118, p, w: widths[i]!, h: widths[i]! * 0.96, pull: pullTail(i) })),
  ]
  const trunk = new Trunk(hoops, [0, 0, -1])
  clay.of(SKIN, CP.belly, { line: 0 }); trunk.core(clay, [-0.30, -0.2, -0.08, 0.04, 0.16, 0.30, 0.44, 0.56, 0.66, 0.708], 9)
  const row = (t: Trunk, paint: number, second: number, o: Fur, line = 1): void => { clay.of(FUR, paint, { second, strip: o.strip, line }); t.fur(clay, o) }
  row(trunk, CP.dark, CP.fluff, { k: 0.60, long: 0.17, n: 6, parts: 7, strip: STRIP.wisp, lift: 0.30 })
  for (const [k, long, n, paint] of [[0.50, 0.15, 7, CP.belly], [0.39, 0.16, 8, CP.dark], [0.28, 0.17, 9, CP.belly], [0.17, 0.18, 10, CP.dark]] as const) row(trunk, paint, paint === CP.belly ? CP.pale : CP.fluff, { k, long, n, parts: 8, strip: STRIP.short, lift: 0.34 })
  row(trunk, CP.belly, CP.pale, { k: 0.03, long: 0.20, n: 11, parts: 10, strip: STRIP.long, lift: 0.42 }); row(trunk, CP.fluff, CP.belly, { k: -0.09, long: 0.21, n: 12, parts: 11, strip: STRIP.long, lift: 0.42 })
  const ruff = { pull: [[J('ruff'), 1]] as Pull, strip: STRIP.long, parts: 12 }
  row(trunk, CP.ruff, CP.pale, { ...ruff, k: -0.20, long: 0.215, n: 12, lift: 0.62 }); row(trunk, CP.ruff, CP.pale, { ...ruff, k: -0.275, long: 0.215, n: 11, lift: 0.86, shift: 0.37 })

  // ---------------------------------------------------------------- limbs: dark, thin, with small round mitts
  for (const s of ['R', 'L'] as const) for (const [limb] of LIMBS) {
    const [a, b, c] = limbAt(limb, s), A = J(limb + s), B = J(limb + s + 'b'), C = J(limb + s + 'c'), thick = limb === 'leg' ? 1.25 : limb === 'arm' ? 1 : 0.86, end = unit([c[0] - b[0], c[1] - b[1], c[2] - b[2]])
    clay.of(SKIN, CP.limb, { line: 0.85 }).tube([{ p: a, r: 0.030 * thick, pull: [[A, 1]] }, { p: add(b, [a[0] - b[0], a[1] - b[1], a[2] - b[2]], 0.18), r: 0.026 * thick, pull: [[A, 0.8], [B, 0.2]] }, { p: add(b, [c[0] - b[0], c[1] - b[1], c[2] - b[2]], 0.18), r: 0.024 * thick, pull: [[A, 0.2], [B, 0.8]] }, { p: add(c, end, -0.022), r: 0.019 * thick, pull: [[B, 0.7], [C, 0.3]] }, { p: add(c, end, 0.004), r: 0.034 * thick, pull: [[C, 1]] }, { p: add(c, end, 0.034), r: 0.030 * thick, pull: [[C, 1]] }, { p: add(c, end, 0.052), r: 0.006, pull: [[C, 1]] }], 6)
    // a thumb, so that he can hold things
    if (limb !== 'leg') { const side: V3 = [s === 'R' ? -0.7 : 0.7, 0.55, 0.45], t = add(c, unit(side), 0.020), go = unit(add(side, end, 0.8)); clay.tube([{ p: t, r: 0.015 * thick, pull: [[C, 1]] }, { p: add(t, go, 0.030), r: 0.011 * thick, pull: [[C, 1]] }, { p: add(t, go, 0.040), r: 0.003, pull: [[C, 1]] }], 4) }
    // fluffy sleeves and trousers
    const sleeve = new Trunk([{ k: 0, p: a, w: 0.036 * thick, h: 0.036 * thick, pull: [[A, 1]] }, { k: 0.5, p: add(a, [b[0] - a[0], b[1] - a[1], b[2] - a[2]], 0.6), w: 0.034 * thick, h: 0.034 * thick, pull: [[A, 1]] }, { k: 1, p: b, w: 0.024, h: 0.024, pull: [[A, 0.4], [B, 0.6]] }], [0, 0.2, -1])
    row(sleeve, CP.fluff, CP.belly, { k: 0.05, long: limb === 'leg' ? 0.105 : 0.095, n: 5, parts: 5, strip: STRIP.short, lift: 0.30 }, 0.8)
  }

  // ---------------------------------------------------------------- the head: a ball, a hood of fluff blown back from the face
  const [hx, hy, hz] = SPOT.headMid, [rx, ry, rz] = SPOT.headR, head: Pull = [[J('head'), 1]]
  const skull = new Trunk([-1, -0.94, -0.80, -0.55, -0.2, 0.2, 0.6, 0.9, 1].map(t => { const r = Math.sqrt(Math.max(0, 1 - t * t)); return { k: (t + 1) * rz, p: [hx, hy + 0.012 * t, hz - t * rz] as V3, w: r * rx, h: r * ry, pull: head } }))
  clay.of(SKIN, CP.face, { line: 0.9 }); skull.core(clay, [0.002, 0.035, 0.075, 0.12, 0.18, 0.25, 0.33, 0.40], 14)
  // longest at the cheeks and at the crown, short under the chin where the ruff begins
  const mane = (a: number): number => { const up = Math.sin(a), side = Math.abs(Math.cos(a)); return 0.74 + 0.40 * Math.pow(side, 3) * (up < 0.15 ? 1 : 0.55) + 0.34 * Math.pow(Math.max(0, up), 6) - 0.34 * Math.max(0, -up - 0.55) }
  row(skull, CP.hood, CP.fluff, { k: 0.27, long: 0.23, n: 12, parts: 14, strip: STRIP.long, lift: 0.80, grow: mane }); row(skull, CP.hood, CP.fluff, { k: 0.185, long: 0.23, n: 12, parts: 14, strip: STRIP.long, lift: 0.84, grow: mane, shift: 0.31 })
  row(skull, CP.fluff, CP.belly, { k: 0.110, long: 0.20, n: 13, parts: 14, strip: STRIP.long, lift: 0.72, grow: mane, shift: 0.62 }); row(skull, CP.belly, CP.pale, { k: 0.062, long: 0.150, n: 13, parts: 14, strip: STRIP.short, lift: 0.50, grow: a => mane(a) * (Math.sin(a) > 0.5 ? 0.8 : 1), shift: 0.13 }, 0.75)

  for (const s of ['R', 'L'] as const) {
    const k = s === 'R' ? 1 : -1
    // ---- an eye: a big shallow dome that sits in the fluff
    const mid: V3 = [k * 0.126, hy - 0.022, 0.158], out = unit([k * 0.30, -0.02, 1]), side = unit([1, 0, -k * 0.30]), up: V3 = unit([0, 1, 0.02]), R = 0.112
    clay.of(EYE, CP.eye, { second: s === 'R' ? 0 : 1, line: 1 })
    clay.net([0, 0.45, 0.85, 1.2, 1.5].map(t => Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * TAU, S = Math.sin(t), d = add(add(out.map(x => x * Math.cos(t) * 0.70) as V3, side, S * Math.cos(a) * 0.94), up, S * Math.sin(a)); return { p: add(mid, d, R), n: unit(add(add(out.map(x => x * Math.cos(t)) as V3, side, S * Math.cos(a)), up, S * Math.sin(a))), uv: [S * Math.cos(a), S * Math.sin(a)] as P2, pull: head } })), true)
    // ---- a brow: a tuft that says what he thinks
    const brow = new Trunk([{ k: 0, p: [k * 0.060, hy + 0.112, 0.205], w: 0.020, h: 0.020, pull: [[J('brow' + s), 1]] }, { k: 0.5, p: [k * 0.125, hy + 0.132, 0.196], w: 0.026, h: 0.024, pull: [[J('brow' + s), 1]] }, { k: 1, p: [k * 0.195, hy + 0.106, 0.160], w: 0.010, h: 0.010, pull: [[J('brow' + s), 1]] }], [0, 1, 0.3])
    clay.of(SKIN, CP.dark, { line: 0.7 }).tube([0, 0.18, 0.5, 0.82, 1].map(t => { const q = brow.slice(t); return { p: q.p, r: 0.007 + 0.017 * Math.sin(Math.PI * clamp(0.12 + t * 0.80)), pull: q.pull } }), 5)
    // ---- a feeler. The left one is a feather. The right one is a comma
    const base = joints.find(j => j.name === 'feel' + s)!.at, bent = s === 'R'
    const way: P2[] = through(bent ? [[0, 0], [0.028, 0.080], [0.040, 0.160], [0.075, 0.222], [0.140, 0.232], [0.176, 0.176], [0.150, 0.110]] : [[0, 0], [0.030, 0.095], [0.075, 0.190], [0.150, 0.275], [0.250, 0.325]], 9)
    const wide = (t: number): number => bent ? 0.012 + 0.058 * smooth(0.34, 0.60, t) * (1 - smooth(0.66, 0.99, t)) : 0.066 * Math.pow(Math.sin(Math.PI * clamp(0.07 + t * 0.90)), 0.8)
    const pull = (t: number): Pull => (t < 0.5 ? between(J('feel' + s), J('feel' + s + '2'), smooth(0.14, 0.48, t)) : between(J('feel' + s + '2'), J('feel' + s + '3'), smooth(0.5, 0.80, t)))
    const quill = way.map(([x, y], i) => ({ p: [base[0] + k * x, base[1] + y, base[2] + 0.03 * Math.sin((i / 9) * 2.4)] as V3, t: i / 9 }))
    for (const e of [-1, 1]) {
      clay.of(FUR, CP.feeler, { second: CP.feeler, strip: bent ? STRIP.short : STRIP.comb, line: 0.75 })
      clay.net([0, 1].map(v => quill.map((q, i) => { const a = quill[Math.max(0, i - 1)]!.p, b = quill[Math.min(9, i + 1)]!.p, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: V3 = [(-(b[1] - a[1]) / l) * e, ((b[0] - a[0]) / l) * e, 0.32]; return { p: add(q.p, n, wide(q.t) * v * 1.25), n: unit([0.25 * n[0], 0.25 * n[1], 1]), uv: [q.t * (bent ? 1.0 : 1.3) + (e > 0 ? 0.4 : 0), v] as P2, pull: pull(q.t) } })))
    }
    clay.of(SKIN, CP.dark, { line: 0.8 }).tube(quill.filter((_, i) => i % 2 === 0 || i === 9).map(q => ({ p: add(q.p, [0, 0, 0.012]), r: mix(0.013, 0.005, q.t), pull: pull(q.t) })), 4)
  }
  // ---- the tongue. He used to eat words with it
  clay.of(SKIN, CP.tongue, { line: 0.7 }).tube(Array.from({ length: TONGUE * 2 + 1 }, (_, i) => { const t = i / 2, j = Math.min(TONGUE - 1, Math.floor(t)), y = 0.468 - t * 0.026; return { p: [0, y, 0.236] as V3, r: mix(0.0155, 0.007, i / (TONGUE * 2)), pull: i % 2 === 0 && j > 0 && t < TONGUE ? [[J('tongue' + j), 0.5], [J('tongue' + (j - 1)), 0.5]] as Pull : [[J('tongue' + j), 1]] as Pull } }), 5)
  return { geometry: clay.build(), rig, triangles: clay.triangles }
}
