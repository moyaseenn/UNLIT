/**
 * The one big thing of a house: what happens in there, so large that everybody knows the house by its outline (docs/OBJECTS.md).
 * Drawn with the same tools and the same paint as the rest, in metres from the middle of the house, with the door on the right.
 * What the real things look like and how they are built: docs/research/real/things-on-houses.md.
 */
import type { V2, V3 } from '../../pen'
import type { Rule } from '../../pieces'
import { DEG, FACE, Z, bolt, cord, curve, cut, lathe, moved, oval, ring as arch, rod, type House } from './house'

const CANE: Rule = ['#b9803f post', { wear: 0.5, lines: 0.7, ink: 1.5 }], KNOT: Rule = ['#e0b878 post', { lines: 0.4, ink: 0.8 }], SILK: Rule = ['#a33f2b rope', { wear: 0.3, lines: 1, ink: 0.9 }]
const STEEL: Rule = ['#3f5f92 metal', { wear: 0.45, lines: 0.5, ink: 1.5 }], DARK: Rule = ['#2f3a52 metal', { wear: 0.5, lines: 0.3, ink: 1.6 }], BRASS: Rule = ['brass metal', { wear: 0.6, lines: 0.4, ink: 1.1 }], IRON: Rule = ['iron metal', { wear: 0.6, lines: 0.4, ink: 1.2 }], LINE: Rule = ['bone rope', { lines: 0.6, ink: 0.7 }]

/**
 * The Crane is a fishing rod with its reel. The reel is as big as a cartwheel, its foot is held to the rod by two brass bands. The rod is six strips of cane, held to the corner of the house by two irons: it gets
 * thinner all the way, bends most where it's thinnest, and stands as high over the roof as the roof over the street. The line comes off the drum behind the wheel, runs through rings with wound feet to the tip, and
 * hangs from there straight down through the gap beside the house, with a hook one could stand in.
 * All of it stands upright while the house leans, and behind the plane she walks and climbs in (z .9), so whoever jumps over the gap passes in front of it.
 */
export function crane(h: House): void {
  const X = -4.3, Y = 5.1, R = 1.16, D = 0.45, at = (r: number, a: number, z: number): V3 => [X + Math.sin(a * DEG) * r, Y + Math.cos(a * DEG) * r, z], ring = (r0: number, r1: number, z0: number, z1: number, n = 40, bevel = 0.02) => arch(FACE, X, Y, r0, r1, z0, z1, 0, 360, n, { bevel, end: false })
  const put = (rule: Rule, S: Parameters<House['put']>[1], name: string, crease = 50): void => void h.put(rule, S, { name, crease, still: true })
  // ---- the reel: a dark plate behind, the line in fine rounds on the drum, and in front of it the wheel you turn. Flat enough that an answer can hang in front of its edge
  put(DARK, cut(oval(X, Y, R + 0.06, R + 0.06, 36), 0.24, 0.36, 0.04), 'plate'); put(DARK, cut(oval(X, Y, 0.76, 0.76, 28), 0.34, 0.42, 0.01), 'drum')
  for (let i = 0; i < 5; i++) put(LINE, ring(0.38 + i * 0.075, 0.449 + i * 0.075, 0.4, 0.465, 32, 0.022), 'round')
  put(STEEL, ring(0.75, R, 0.48, 0.62, 40, 0.03), 'rim', 40); put(BRASS, ring(R - 0.05, R + 0.03, 0.46, 0.66, 40, 0.02), 'edge'); put(BRASS, ring(0.73, 0.78, 0.47, 0.645, 36, 0.012), 'edge'); put(STEEL, ring(0.22, 0.36, 0.48, 0.6, 22, 0.025), 'ring')
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const a = 30 + i * 60, side = (r: number, z: number): V3 => { const p = at(r, a, z), t = a * DEG; return [p[0] + Math.cos(t) * s * 0.075, p[1] - Math.sin(t) * s * 0.075, z] }; put(STEEL, rod([side(0.3, 0.54), side(0.79, 0.54)], 0.04, 6), 'spoke') }
  put(BRASS, lathed(X, Y, [[0.26, 0.58], [0.26, 0.66], [0.21, 0.7], [0.13, 0.71], [0.12, 0.9], [0.06, 0.93]], 16), 'hub')
  // one long crank that reaches over the rim, between the 4 and the 5, with a fat knob at its end and the weight that balances it on the other side
  const W = 202.5, arm = (r: number, z: number): V3 => at(r, W, z), wide = (r: number, e: number): V2 => { const p = at(r, W, 0), t = W * DEG; return [p[0] + Math.cos(t) * e, p[1] - Math.sin(t) * e] }
  put(STEEL, cut([wide(-0.46, -0.07), wide(0, -0.15), wide(1.5, -0.085), wide(1.62, 0), wide(1.5, 0.085), wide(0, 0.15), wide(-0.46, 0.07)], 0.74, 0.84, 0.025), 'crank', 40); put(BRASS, bolt(arm(-0.5, 0.7), Z, 0.17, 0.18, 14), 'weight'); put(BRASS, bolt(arm(1.5, 0.82), Z, 0.12, 0.07, 12), 'seat')
  { const p = arm(1.5, 0); put(['#7a2f22 leather', { lines: 0.5, ink: 1.4 }], lathed(p[0], p[1], [[0.09, 0.88], [0.13, 0.94], [0.18, 1.08], [0.185, 1.2], [0.15, 1.3], [0.07, 1.34]], 14), 'knob') }
  // turn it and the number changes, and the hook hangs exactly that high
  h.then((_, k) => { const way = k.p.mirrored ? -45 : 45; for (let n = 0; n < 8; n++) { const p = at(0.955, n * way, 0.635); k.words(p[0], p[1] - 0.13, 0.635, String(n), 0.26, { mat: 'bone' }) } })
  // ---- the rod: up through the gap beside the corner, past the eaves, over the roof, and there it bends over the gap
  const path = curve([[-5.82, 2.5, D], [-5.82, 5.1, D], [-5.81, 7.7, D], [-5.64, 10.0, D], [-5.2, 12.1, D], [-4.74, 14.0, D], [-4.66, 15.4, D], [-5.1, 16.42, D], [-5.9, 16.58, D], [-6.48, 15.94, D]], 6), long = path.slice(1).map((q, i) => Math.hypot(q[0] - path[i]![0], q[1] - path[i]![1])), all = long.reduce((a, b) => a + b, 0)
  const thick = (t: number): number => 0.21 - 0.168 * t ** 0.9
  /** the place t (0 butt, 1 tip) along it, and which way it goes there */
  const on = (t: number): { p: V3; d: V3 } => { let s = t * all, i = 0; while (i < long.length - 1 && s > long[i]!) s -= long[i++]!; const a = path[i]!, b = path[i + 1]!, k = s / long[i]!; return { p: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, D], d: [(b[0] - a[0]) / long[i]!, (b[1] - a[1]) / long[i]!, 0] } }
  const band = (t: number, wide: number, fat: number, rule: Rule, name: string, sides = 8): void => { const { p, d } = on(t), r = thick(t) * fat, e = wide / 2; put(rule, rod([[p[0] - d[0] * e, p[1] - d[1] * e, D], p, [p[0] + d[0] * e, p[1] + d[1] * e, D]], r, sides), name) }
  put(CANE, rod(path, thick, 6, { end: 0.01 }), 'cane', 25)
  band(0.045, 0.9, 1.2, ['#5a3a28 leather', { lines: 0.8, ink: 1.5 }], 'grip', 10); band(0.004, 0.2, 1.42, BRASS, 'cap', 10); band(0.078, 0.1, 1.32, BRASS, 'lip', 10)
  for (const t of [0.3, 0.41, 0.52, 0.62, 0.72, 0.81, 0.9]) band(t, 0.07, 1.16, KNOT, 'knot', 6)
  // the reel's foot lies along the rod with two pointed ends, a brass band round each, and reaches behind the wheel to the plate. Two irons hold the rod to the corner of the house
  put(IRON, cut([[-5.64, 3.94], [-5.55, 4.28], [-5.53, 5.92], [-5.64, 6.26], [-5.72, 5.92], [-5.72, 4.28]], 0.3, 0.52, 0.03), 'foot'); put(IRON, cut([[-5.62, 4.6], [-5.2, 4.84], [-5.2, 5.36], [-5.62, 5.6]], 0.26, 0.38, 0.02), 'neck')
  put(STEEL, cut([[-6.02, 4.62], [-5.92, 4.5], [-5.66, 4.5], [-5.56, 4.62], [-5.56, 5.58], [-5.66, 5.7], [-5.92, 5.7], [-6.02, 5.58]], 0.6, 0.72, 0.03), 'saddle', 40); for (const u of [-5.9, -5.68]) for (const v of [4.68, 5.52]) put(BRASS, bolt([u, v, 0.7], Z, 0.075, 0.07, 6), 'nut')
  for (const v of [4.86, 5.34]) put(STEEL, rod([[-5.62, v, 0.64], [-5.5, v, 0.6], [-5.4, v, 0.42], [-5.2, v, 0.32]], 0.075, 7), 'arm')
  for (const y of [4.12, 6.08]) { const t = (y - 2.5) / all; band(t, 0.2, 1.34, BRASS, 'band', 10); band(t, 0.07, 1.48, BRASS, 'lip', 10) }
  for (const [y, x] of [[3.32, -4.86], [8.12, -4.7]] as const) { const t = (y - 2.5) / all; band(t, 0.16, 1.3, IRON, 'iron', 10); put(IRON, rod([[x + 0.1, y, 0.24], [-5.52, y, 0.26], [-5.72, y, 0.36]], 0.055, 6), 'iron'); put(IRON, cut([[x - 0.02, y - 0.2], [x + 0.08, y - 0.2], [x + 0.08, y + 0.2], [x - 0.02, y + 0.2]], 0.1, 0.4, 0.015), 'plate') }
  // the rings the line runs through, closer together towards the tip, their feet wound tight with red silk
  const guides: V3[] = []
  for (const [i, t] of [0.232, 0.36, 0.475, 0.58, 0.68, 0.77, 0.845, 0.91, 0.962].entries()) {
    const { p, d } = on(t), n: V3 = [d[1], -d[0], 0], r = i ? 0.175 - i * 0.01 : 0.115, out = thick(t) + r + 0.03, c: V3 = [p[0] + n[0] * out, p[1] + n[1] * out, D]; guides.push(c)
    for (const s of [-1, 1]) band(t + s * 0.0155, 0.24 - i * 0.012, 1.17, SILK, 'silk')
    put(IRON, cord(Array.from({ length: 15 }, (_, q): V3 => { const a = (q * 360) / 14 * DEG, e = Math.cos(a) * r, z = Math.sin(a) * r * 0.8; return [c[0] + n[0] * e, c[1] + n[1] * e, D + z] }), 0.032, { sides: 5 }), 'guide')
    for (const s of [-1, 1]) put(IRON, cord([[p[0] + d[0] * s * 0.22, p[1] + d[1] * s * 0.22, D], [c[0] - n[0] * r, c[1] - n[1] * r, D]], 0.026, { sides: 4 }), 'leg')
  }
  const tip = on(1).p, x = tip[0] - 0.09; put(BRASS, bolt([tip[0], tip[1], D - 0.08], Z, 0.11, 0.16, 12), 'tip')
  put(LINE, cord([at(0.755, -104, 0.415), ...guides, [x, tip[1] - 0.03, D]], 0.024, { sides: 5 }), 'line')
  // ---- and what hangs from it, heavy enough that the line is straight
  const H = 8.3
  put(LINE, cord([[x, tip[1] - 0.03, D], [x, (tip[1] + H) / 2, D], [x, H, D]], 0.028, { sides: 5 }), 'line')
  put(['#a33f2b skin', { wear: 0.8, lines: 0.5, ink: 1.4 }], lathe([[0.17, H - 0.34], [0.23, H - 0.2], [0.2, H - 0.05], [0.07, H + 0.12]] as V2[], 14, 0, x, D, { capTop: true }), 'float'); put(['bone skin', { wear: 0.8, lines: 0.4, ink: 1.4 }], lathe([[0.06, H - 0.68], [0.12, H - 0.56], [0.17, H - 0.34]] as V2[], 14, 0, x, D, { capBottom: true }), 'float')
  put(BRASS, bolt([x, H - 0.82, D - 0.08], Z, 0.14, 0.16, 12), 'eye')
  put(IRON, rod(curve([[x, H - 0.8, D], [x, H - 1.5, D], [x - 0.08, H - 1.92, D], [x - 0.4, H - 2.16, D], [x - 0.72, H - 1.98, D], [x - 0.84, H - 1.52, D]], 5), t => 0.1 - 0.07 * Math.max(0, t - 0.6), 8, { end: 0.02 }), 'hook', 40)
  put(IRON, cut([[x - 0.92, H - 1.6], [x - 0.6, H - 1.68], [x - 0.78, H - 1.6], [x - 0.85, H - 1.24]] as V2[], D - 0.045, D + 0.045, 0.012), 'barb')
}
/** turned round an axis that looks at us: rings [radius, z] from back to front */
const lathed = (x: number, y: number, rings: V2[], n: number) => moved(lathe(rings, n, 0, 0, 0, { capTop: true }), ([a, b, c]: V3): V3 => [x + a, y - c, b])
