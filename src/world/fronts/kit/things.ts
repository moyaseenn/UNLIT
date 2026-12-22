/**
 * The one big thing of a house: what happens in there, so large that everybody knows the house by its outline (docs/OBJECTS.md).
 * Drawn with the same tools and the same paint as the rest, in metres from the middle of the house, with the door on the right.
 * What the real things look like and how they are built: docs/research/real/things-on-houses.md.
 */
import type { V2, V3 } from '../../pen'
import type { Rule } from '../../pieces'
import { DEG, FACE, Shape, UP, Z, bolt, clamp, cloth, cord, curve, cut, lathe, mix, moved, oval, ring as arch, rod, wood, type House } from './house'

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

/** What stands or hangs upright beside a leaning house. */
type Put = (rule: Rule, S: Parameters<House['put']>[1], name: string, crease?: number) => void
const upright = (h: House): Put => (rule, S, name, crease = 50) => void h.put(rule, S, { name, crease, still: true })
const BLACK: Rule = ['#33264a metal', { wear: 0.35, lines: 0.4, ink: 1.7 }], GOLD: Rule = ['brass metal', { wear: 0.35, lines: 0.4, ink: 1.2 }], BRONZE: Rule = ['#a07a30 metal', { wear: 0.7, lines: 0.5, ink: 1.6 }], ROPE: Rule = ['hemp rope', { ink: 1 }]
/** Iron and brass under old paint, for everything flat: bare metal mirrors the lamp all over a flat face, and then a black strap turns white. */
const STRAP: Rule = ['iron skin', { wear: 0.5, lines: 0.3, ink: 1.3 }], PLATE: Rule = ['#a07a30 skin', { wear: 0.6, lines: 0.4, ink: 1.5 }]
/** many small pieces of one kind as one piece, so a chain or a row of rivets isn't a hundred of them */
const all = (l: InstanceType<typeof Shape>[]): InstanceType<typeof Shape> => { const S = new Shape(); for (const q of l) { S.p.push(...q.p); S.uv.push(...q.uv); S.g.push(...q.g) } return S }
/** round nails that hold a plate */
export const rivets = (l: V2[], z: number, r: number): InstanceType<typeof Shape> => all(l.map(([x, y]) => bolt([x, y, z], Z, r, r * 0.7, 6)))
/** An iron chain from a to b, every link turned a quarter against the next one. It hangs through a little. */
const chainOf = (a: V3, b: V3, size = 0.15, sag = 0.06): InstanceType<typeof Shape> => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as V3, L = Math.hypot(...d), u = d.map(q => q / L) as V3, n = Math.max(2, Math.round(L / (size * 1.5))), side: V3 = Math.abs(u[0]) > 0.9 ? [0, 0, 1] : [1, 0, 0], k = u[0] * side[0] + u[1] * side[1] + u[2] * side[2], e = side.map((q, i) => q - k * u[i]!) as V3, m = Math.hypot(...e), e1 = e.map(q => q / m) as V3, e2: V3 = [u[1] * e1[2] - u[2] * e1[1], u[2] * e1[0] - u[0] * e1[2], u[0] * e1[1] - u[1] * e1[0]]
  return all(Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n, c: V3 = [a[0] + d[0] * t, a[1] + d[1] * t - sag * 4 * t * (1 - t), a[2] + d[2] * t], w = i % 2 ? e2 : e1; return cord(Array.from({ length: 9 }, (_, j): V3 => { const q = j * 45 * DEG, x = Math.sin(q) * size * 0.62, y = Math.cos(q) * size; return [c[0] + w[0] * x + u[0] * y, c[1] + w[1] * x + u[1] * y, c[2] + w[2] * x + u[2] * y] }), size * 0.24, { sides: 4 }) }))
}
/** how deep in the gap between two houses the big things hang: whoever walks or jumps by passes in front of them */
const DEPTH = -0.4

/**
 * The Customs House is a pair of scales, and the house is what they stand on. The beam lies across the top of the gable with both ends far out over the gaps, thick in the middle and curled up at the ends like
 * a swan's neck. The pans hang level right under the ends, however crooked the beam is: three brass weights on this side, the rubber stamp on that one, and the weights are heavier.
 */
export function scales(h: House): void {
  const put = upright(h), D = DEPTH, L = 6.45, tip = 4.5 * DEG, c = Math.cos(tip), s = Math.sin(tip), Y = 13.6, DROP = 6.7
  const on = (x: number, y: number, z = 0): V3 => [x * c - y * s, Y + x * s + y * c, D + z], flat = (x: number, y: number): V2 => [x * c - y * s, Y + x * s + y * c]
  const xs = Array.from({ length: 17 }, (_, i) => -L + (i * L) / 8), hi = (x: number) => 0.36 - 0.26 * (Math.abs(x) / L) ** 0.8, lo = (x: number) => -0.22 + 0.13 * (Math.abs(x) / L)
  put(BLACK, cut([...xs.map(x => flat(x, lo(x))), ...[...xs].reverse().map(x => flat(x, hi(x)))], D - 0.14, D + 0.14, 0.045), 'beam', 40)
  // whoever climbs up here can walk along the beam, right behind the top of the gable
  for (let i = 0; i < 18; i++) { const a = -6.3 + i * 0.7, b = a + 0.7, p = flat(a, hi(a)), q = flat(b, hi(b)); h.holds.push([p[0], q[0], (p[1] + q[1]) / 2]) }
  put(GOLD, bolt([0, 13.42, 0.5], Z, 0.32, 0.12, 18), 'pin'); put(BLACK, bolt([0, 13.42, 0.6], Z, 0.13, 0.08, 8), 'pin')
  for (const k of [-1, 1]) {
    const e = on(k * L, 0), y = e[1] - DROP
    put(GOLD, rod([on(k * 1.05, 0.07, 0.15), on(k * 3.4, 0.04, 0.15), on(k * 5.8, 0, 0.15)], 0.036, 5), 'line'); for (const x of [1.05, 3.4, 5.8]) { const q = on(k * x, x > 5 ? 0 : 0.05, 0.13); put(GOLD, bolt(q, Z, x > 5 ? 0.09 : 0.12, 0.06, 10), 'stud') }
    put(BLACK, rod(curve([on(k * (L - 0.3), 0.02), on(k * (L + 0.08), 0.05), on(k * (L + 0.27), 0.32), on(k * (L + 0.08), 0.6), on(k * (L - 0.2), 0.5), on(k * (L - 0.14), 0.28)], 4), t => 0.11 - 0.05 * t, 7, { end: 0.02 }), 'neck'); put(GOLD, bolt([e[0], e[1], D + 0.12], Z, 0.15, 0.12, 12), 'pin')
    put(BLACK, cord(Array.from({ length: 13 }, (_, i): V3 => { const a = i * 30 * DEG; return [e[0] + Math.sin(a) * 0.14, e[1] - 0.2 + Math.cos(a) * 0.17, D] }), 0.04, { sides: 5 }), 'eye')
    // the pan, a flat dish of brass on three ropes
    put(GOLD, lathe([[0.16, y - 0.34], [0.5, y - 0.3], [0.8, y - 0.17], [0.96, y], [1.0, y + 0.07], [0.95, y + 0.07], [0.9, y + 0.01]] as V2[], 26, 0, e[0], D, { capTop: true, capBottom: true }), 'pan', 40)
    for (const a of [0, 125, 235]) { const q: V3 = [e[0] + Math.sin(a * DEG) * 0.98, y + 0.05, D + Math.cos(a * DEG) * 0.98], m: V3 = [(q[0] + e[0]) / 2, (q[1] + e[1]) / 2 - 0.35, (q[2] + D) / 2]; put(ROPE, cord([[e[0], e[1] - 0.35, D], m, q], 0.034, { sides: 5 }), 'rope'); put(GOLD, bolt([q[0], q[1] - 0.05, q[2]], UP, 0.07, 0.12, 8), 'knob') }
    if (k < 0) for (const [x, z, f, n] of [[-0.42, -0.1, 1.32, '5'], [0.3, 0.22, 0.98, '2'], [0.7, -0.16, 0.7, '1']] as const) {
      put(GOLD, lathe(([[0.27, 0], [0.3, 0.03], [0.3, 0.41], [0.285, 0.43], [0.3, 0.45], [0.3, 0.5], [0.27, 0.54], [0.11, 0.56], [0.08, 0.61], [0.14, 0.66], [0.16, 0.73], [0.13, 0.8], [0.05, 0.83]] as V2[]).map(([r, v]): V2 => [r * f, y + v * f]), 18, 0, e[0] + x, D + z, { capTop: true }), 'weight', 40)
      h.then((_, q) => q.words(e[0] + x, y + 0.12 * f, D + z + 0.3 * f + 0.015, n, 0.27 * f, { mat: 'dark' }))
    }
    else { const x = e[0]; put(['#983548 skin', { ink: 1.3 }], cut([[x - 0.52, y], [x + 0.52, y], [x + 0.5, y + 0.12], [x - 0.5, y + 0.12]], D - 0.3, D + 0.3, 0.02), 'rubber'); put(['#cb7a40 planks', { ink: 1.5, wear: 0.4 }], cut([[x - 0.56, y + 0.12], [x + 0.56, y + 0.12], [x + 0.52, y + 0.4], [x - 0.52, y + 0.4]], D - 0.34, D + 0.34, 0.05), 'block'); put(['#cb7a40 post', { ink: 1.5, wear: 0.4 }], lathe(([[0.2, 0.4], [0.14, 0.52], [0.11, 0.82], [0.17, 1.02], [0.26, 1.2], [0.27, 1.36], [0.19, 1.5], [0.07, 1.56]] as V2[]).map(([r, v]): V2 => [r, y + v]), 14, 0, x, D, { capTop: true }), 'grip', 40) }
  }
}

/** A bell with its mouth at y: 1.24 times as wide as it is high, half as wide at the shoulder as at the lip, with a fat ring where the clapper strikes and two bands round its waist. Dark inside. */
function bell(put: Put, x: number, y: number, z: number, r: number, rule: Rule = BRONZE): void {
  const P: V2[] = [[0.9, 0], [1, 0.02], [0.985, 0.07], [0.89, 0.17], [0.86, 0.19], [0.87, 0.23], [0.78, 0.33], [0.69, 0.5], [0.63, 0.74], [0.615, 0.98], [0.65, 1.0], [0.65, 1.07], [0.61, 1.09], [0.6, 1.24], [0.63, 1.26], [0.63, 1.31], [0.59, 1.35], [0.52, 1.47], [0.38, 1.57], [0.2, 1.61]]
  put(rule, lathe(P.map(([a, b]): V2 => [a * r, y + b * r]), r > 0.7 ? 26 : 16, 0, x, z, { capTop: true }), 'bell', 38); put(['soot plain', { ink: 0 }], lathe([[0.02, y + 0.05 * r], [0.9 * r, y + 0.03 * r]], r > 0.7 ? 18 : 12, 0, x, z), 'dark')
  put(IRON, rod([[x, y + 0.5 * r, z], [x, y - 0.05 * r, z]], 0.05 * r, 6), 'clapper'); put(IRON, lathe(([[0.05, -0.16], [0.13, -0.1], [0.15, 0], [0.12, 0.1], [0.05, 0.15]] as V2[]).map(([a, b]): V2 => [a * r, y + (b - 0.05) * r]), 10, 0, x, z, { capBottom: true }), 'clapper', 60)
}
/** The Bell Tower has seven bells: six small ones on a beam over the roof, and the big one in the gap beside the door, with a rope that's worn from all the hands. The rope has a grip of striped wool, as real ones do. */
export function bells(h: House): void {
  const put = upright(h), Z0 = -0.43, X = 6.5, M = 5.6, R = 1, top = M + 1.61 * R, W: Rule = [`${h.pal.wood} planks`, { wear: 0.3, lines: 0.42, ink: 1.8 }]
  const timber = (a: V3, b: V3, w: number, n: string): void => put(W, wood([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.03, (a[2] + b[2]) / 2], b], w, w * 0.95, Z, { seed: `${h.id}${n}`, m: 2, edge: 0.05, chip: 0.04, crooked: 0.012 }), 'timber', 38)
  // the arm it hangs from: out of the side of the house, a brace under it and an iron that holds its end from above
  timber([4.5, 8.42, Z0], [7.62, 8.5, Z0], 0.36, 'arm'); timber([4.95, 7.3, Z0], [5.6, 8.3, Z0], 0.24, 'brace'); put(STRAP, rod([[7.4, 8.65, Z0], [4.85, 10.1, Z0]], 0.06, 6), 'tie'); put(IRON, bolt([7.4, 8.52, Z0 + 0.17], Z, 0.12, 0.08, 6), 'nut')
  h.holds.push([5.3, 6.45, 8.63], [6.45, 7.6, 8.67]) // (this arm and the beam on the roof are wide enough to walk on)
  bell(put, X, M, Z0, R); for (const a of [40, 140, 220, 320]) { const s = Math.sin(a * DEG), c = Math.cos(a * DEG); put(BRONZE, rod(curve([[X + s * 0.3, top - 0.1, Z0 + c * 0.24], [X + s * 0.31, top + 0.12, Z0 + c * 0.25], [X + s * 0.18, top + 0.24, Z0 + c * 0.15], [X + s * 0.04, top + 0.2, Z0 + c * 0.04]], 3), 0.065, 6), 'loop') }
  // a block of old oak, as wide as its shoulder. Its bolts go right through and end in square nuts, and it turns in two irons that hang from the arm
  put(W, wood([[X - 0.74, top + 0.42, Z0], [X, top + 0.44, Z0], [X + 0.74, top + 0.42, Z0]], 0.52, 0.5, Z, { seed: `${h.id}block`, m: 3, edge: 0.06, chip: 0.05 }), 'headstock', 38)
  for (const k of [-1, 1]) { put(IRON, rod([[X + k * 0.22, top + 0.12, Z0 + 0.29], [X + k * 0.24, top + 0.78, Z0 + 0.29]], 0.04, 6), 'bolt'); put(IRON, bolt([X + k * 0.24, top + 0.72, Z0 + 0.29], UP, 0.09, 0.07, 4), 'nut'); put(STRAP, cut([[X + k * 0.62 - 0.07, top + 0.12], [X + k * 0.62 + 0.07, top + 0.12], [X + k * 0.62 + 0.06, 8.62], [X + k * 0.62 - 0.06, 8.62]], Z0 + 0.26, Z0 + 0.33, 0.015), 'hanger'); put(IRON, bolt([X + k * 0.62, top + 0.28, Z0 + 0.32], Z, 0.14, 0.09, 12), 'axle') }
  // the rope, tied to the clapper. The wool begins at the height of a grown-up's hand
  put(ROPE, cord([[X, M - 0.1, Z0], [X + 0.02, 4.4, Z0], [X, 3.2, Z0]], 0.045, { sides: 6 }), 'rope'); put(ROPE, cord([[X, 2.0, Z0], [X - 0.02, 1.5, Z0], [X + 0.05, 1.12, Z0 + 0.03], [X + 0.16, 1.2, Z0 + 0.04], [X + 0.1, 1.6, Z0 + 0.02], [X, 1.95, Z0]], 0.042, { sides: 6 }), 'rope')
  for (let i = 0; i < 6; i++) put([`${['#a33f2b', 'bone', '#3f5f92'][i % 3]} rope`, { ink: 1.3, lines: 0.9 }], lathe([[0.085, 1.98 + i * 0.2], [0.125, 2.02 + i * 0.2], [0.125, 2.14 + i * 0.2], [0.085, 2.18 + i * 0.2]] as V2[], 10, 0, X, Z0, { capTop: true, capBottom: true }), 'wool', 60)
  // the six on the roof
  const Y = 14.0; timber([-4.95, Y, Z0], [4.95, Y + 0.02, Z0], 0.3, 'yoke'); h.holds.push([-4.95, -0.9, Y + 0.15], [0.9, 4.95, Y + 0.17]); for (const k of [-1, 1]) timber([k * 2.5, 11.0, Z0], [k * 2.46, Y - 0.05, Z0], 0.26, 'post' + k)
  for (const k of [-1, 1]) for (const [x, r] of [[1.75, 0.48], [3.2, 0.4], [4.4, 0.32]] as const) { const y = Y - 0.2 - 1.61 * r - 0.08; bell(put, k * x, y, Z0, r); for (const q of [-0.5, 0.5]) put(STRAP, cut([[k * x + q * r * 0.5 - 0.035, Y - 0.34], [k * x + q * r * 0.5 + 0.035, Y - 0.34], [k * x + q * r * 0.5 + 0.035, Y + 0.14], [k * x + q * r * 0.5 - 0.035, Y + 0.14]], Z0 + 0.14, Z0 + 0.18, 0.01), 'strap') }
}

/**
 * Lost Property keeps the biggest umbrella anybody ever forgot. It hangs in the gap by its crook, folded, so its weight pulls it a little askew: free edge with the eight tips of the ribs on top, a strap round its
 * middle, the point down, and on the point hangs a tag that says nobody has asked for it yet.
 */
export function umbrella(h: House): void {
  const put = upright(h), D = DEPTH - 0.25, B = -6.5, y = 9.15, G = 1.32, q = -5 * DEG, c = Math.cos(q), s = Math.sin(q), lay = ([a, b, z]: V3): V3 => [B + 0.42 + (a * c - b * s) * G, y - 0.42 + (a * s + b * c) * G, z * G + D]
  put(STRAP, rod([[-4.7, y, D], [-6.2, y + 0.02, D], [-7.25, y + 0.03, D], [-7.36, y + 0.24, D]], 0.085, 8), 'bar'); put(STRAP, rod(curve([[-4.9, y - 1.15, D], [-5.4, y - 0.95, D], [-5.85, y - 0.1, D]], 4), 0.055, 6), 'brace')
  const bow = curve([[-0.86, -0.42, 0], [-0.88, 0, 0], [-0.76, 0.32, 0], [-0.44, 0.47, 0], [-0.12, 0.32, 0], [0, 0, 0], [0, -0.6, 0], [0, -1.2, 0]], 4); put(['#d8a85a post', { wear: 0.35, lines: 0.4, ink: 1.6 }], moved(rod(bow, 0.105, 9, { end: 0.02 }), lay), 'crook', 60)
  put(['#96622f plain', { ink: 0.9 }], moved(all([1, 5, 9, 13, 17, 21, 24].map(i => rod([bow[i]!, bow[i]!.map((v, d) => v + (bow[i + 1]![d]! - v) * 0.3) as V3], 0.122, 9))), lay), 'knot', 60); put(GOLD, moved(rod([bow[0]!, bow[0]!.map((v, d) => v + (bow[1]![d]! - v) * 0.9) as V3], 0.125, 9, { end: 0.03 }), lay), 'cap', 60); put(GOLD, moved(rod([[0, -0.98, 0], [0, -1.14, 0]], 0.135, 10), lay), 'collar', 60)
  const prof: V2[] = [[0.08, -4.42], [0.14, -4.1], [0.29, -3.5], [0.44, -2.8], [0.57, -2.1], [0.65, -1.5], [0.68, -1.18]], n = 40, pleat = (i: number, j: number): V2 => { const u = (1 - Math.cos(((i % 5) / 5) * 2 * Math.PI)) / 2; return [-u * prof[j]![0] * 0.3, j === prof.length - 1 ? u * 0.18 : 0] }
  for (const k of [0, 1]) put([k ? '#b09d86 cloth' : '#983548 cloth', { wear: 0.4, lines: 0.6, ink: 1.6 }], moved(lathe(prof, n, 9, 0, 0, { wob: pleat, skip: deg => Math.floor((((deg - 9) % 360) + 360) % 360 / 45) % 2 === k }), lay), 'folds', 30)
  put(['soot plain', { ink: 0 }], moved(lathe([[0.6, -1.24], [0.05, -1.2]], 16, 0, 0, 0), lay), 'dark'); for (let i = 0; i < 8; i++) { const a = (9 + i * 45) * DEG; put(GOLD, moved(bolt([Math.sin(a) * 0.68, -1.2, Math.cos(a) * 0.68], UP, 0.05, 0.14, 7), lay), 'tip') }
  put(['#722519 cloth', { ink: 1.3 }], moved(lathe([[0.48, -2.62], [0.52, -2.6], [0.54, -2.4], [0.51, -2.38]], 20, 0, 0, 0), lay), 'strap', 60); put(GOLD, moved(bolt([0.05, -2.5, 0.51], Z, 0.075, 0.07, 10), lay), 'button'); put(GOLD, moved(lathe([[0.03, -4.95], [0.055, -4.9], [0.085, -4.45], [0.11, -4.36]], 9, 0, 0, 0, { capBottom: true, capTop: true }), lay), 'point')
  // the tag
  const P = lay([0, -4.9, 0]), T: V3 = [P[0] + 0.05, P[1] - 0.85, D + 0.1], w = 0.34; put(ROPE, cord([[P[0] + 0.06, P[1] + 0.28, P[2] + 0.1], [P[0] + 0.12, P[1] - 0.1, D + 0.1], [T[0], T[1] + 0.4, T[2]]], 0.02, { sides: 4 }), 'string')
  put(['#d8a85a plain', { ink: 1.5 }], cut([[T[0] - w, T[1] - 0.5], [T[0] + w, T[1] - 0.5], [T[0] + w, T[1] + 0.3], [T[0] + w * 0.45, T[1] + 0.52], [T[0] - w * 0.45, T[1] + 0.52], [T[0] - w, T[1] + 0.3]], T[2] - 0.02, T[2] + 0.02, 0.01), 'tag'); h.then((_, k) => k.words(T[0], T[1] - 0.33, T[2] + 0.03, '?', 0.6, { mat: 'cloth' }))
}
/** An open umbrella as the roof of a turret: eight fields of cloth between eight ribs, each field hangs through and is cut in a bow at the edge, a brass tip on every rib and a long one on top. It gives when somebody lands on it, and throws them up again. */
export function openUmbrella(h: House, x: number, y: number, z: number, R: number, H: number, tilt: number): void {
  const put = (rule: Rule, S: Parameters<House['put']>[1], name: string, crease = 34): void => void h.put(rule, S, { name, crease }), E = 76 * DEG, c = Math.cos(tilt * DEG), s = Math.sin(tilt * DEG), lay = ([a, b, d]: V3): V3 => [x + a * c - b * s, y + a * s + b * c, z + d]
  const P = (a: number, t: number): V3 => { const f = a - Math.floor(a), q = 4 * f * (1 - f), ph = t * E, r = (R * Math.sin(ph)) / Math.sin(E) * (1 - 0.1 * q * t * t), g = a * 45 * DEG; return [Math.sin(g) * r, (H * (Math.cos(ph) - Math.cos(E))) / (1 - Math.cos(E)) + 0.24 * q * t ** 5, Math.cos(g) * r] }
  for (let i = 0; i < 8; i++) put([i % 2 ? '#b09d86 cloth' : '#983548 cloth', { wear: 0.4, lines: 0.6, ink: 1.7 }], moved(cloth((u, v) => P(i + 0.001 + u * 0.998, v), 4, 6, 0.035, [1.5, 2.2]), lay), 'field')
  put(GOLD, moved(all(Array.from({ length: 8 }, (_, i) => { const p = P(i, 1), k = P(i, 0.93); return rod([p, [p[0] + (p[0] - k[0]) * 1.5, p[1] + (p[1] - k[1]) * 1.5, p[2] + (p[2] - k[2]) * 1.5]], 0.045, 7, { end: 0.03 }) })), lay), 'tip', 60)
  put(IRON, moved(all([-1.5, -0.5, 0.5, 1.5].map(i => rod([[Math.sin(i * 45 * DEG) * 0.2, -0.3, Math.cos(i * 45 * DEG) * 0.2], P(i < 0 ? i + 8 : i, 0.66)], 0.03, 5))), lay), 'stretcher', 60)
  put(GOLD, moved(lathe([[0.14, H - 0.04], [0.15, H + 0.05], [0.07, H + 0.12], [0.055, H + 0.5], [0.09, H + 0.56], [0.03, H + 0.66]], 10, 0, 0, 0, { capTop: true }), lay), 'spike', 60)
  h.then((_, k) => { const a = k.p.s0 + k.p.local(...h.lean([x - R * 0.62, y, 0]))[0], b = k.p.s0 + k.p.local(...h.lean([x + R * 0.62, y, 0]))[0]; k.n.platforms.push({ s0: Math.min(a, b), s1: Math.max(a, b), y: k.p.world(0, y + H * 0.84, 0)[1], r: 1.6, kind: 'awning' }) })
}

/** The Laundry has one old shirt on the line that's as big as a boat's sail, held by two pegs as big as cats. It hangs by the shoulders, the sleeves straight down, and the wind that moves everything else moves it, too. */
export function shirt(h: House): void {
  const put = upright(h), D = DEPTH + 0.35, X = -6.5, Y = 8.75 // (as far out as the corner posts, so that one sees all of it from the street, also past the corner of the next house)
  put(ROPE, cord([[-4.8, Y + 0.5, D], [X + 0.7, Y + 0.05, D], [X, Y - 0.03, D], [X - 0.7, Y + 0.04, D], [-8.95, Y + 0.7, D]], 0.045, { sides: 5 }), 'line')
  for (const k of [-1, 1]) { const x = X + k * 0.6; for (const f of [-1, 1]) put(['#cb7a40 planks', { ink: 1.5, wear: 0.4 }], cut([[x + f * 0.014, Y - 0.3], [x + f * 0.12, Y - 0.3], [x + f * 0.16, Y + 0.02], [x + f * 0.14, Y + 0.44], [x + f * 0.06, Y + 0.47], [x + f * 0.035, Y + 0.06]] as V2[], D + 0.1, D + 0.25, 0.02), 'peg'); put(IRON, cord([[x - 0.17, Y + 0.02, D + 0.26], [x, Y + 0.08, D + 0.285], [x + 0.17, Y + 0.02, D + 0.26]], 0.026, { sides: 5 }), 'spring') }
  h.then(m => {
    const body = (x: number, y: number): V3 => [X + (x - 0.5) * (1.32 + 0.2 * y), Y - 0.02 - 0.12 * Math.sin(x * Math.PI) * (1 - y) - y * 3.3 - 0.1 * Math.sin(x * Math.PI * 2 + 0.6) * y, D + 0.1 * Math.sin(x * 9 + y * 2.4) * y]
    for (const k of [-1, 1]) m.cloth((x, y) => [X + k * (0.6 + 0.42 * y) + (x - 0.5) * (0.5 - 0.1 * y), Y - 0.06 - y * 2.35, D - 0.03 + 0.05 * Math.sin(y * 7 + x * 3)], { mat: 'bone', mat2: '#5d758a', stripes: 3, nx: 2, ny: 6, long: 2.3, wide: 0.5, sway: 0.4, seed: 9, ink: 1.6 })
    m.cloth(body, { mat: 'bone', mat2: '#5d758a', stripes: 9, nx: 2, ny: 8, long: 3.3, wide: 1.5, sway: 0.5, seed: 5, ink: 1.6 })
    // the cuffs, the row of buttons and the collar are plain
    for (const k of [-1, 1]) m.cloth((x, y) => [X + k * 1.02 + (x - 0.5) * 0.44, Y - 2.38 - y * 0.26, D - 0.01], { mat: 'cream', nx: 2, ny: 1, long: 0.3, wide: 0.45, sway: 0.03, seed: 3, ink: 1.5 })
    m.cloth((x, y) => { const p = body(0.5 + (x - 0.5) * 0.13, 0.03 + y * 0.96); return [p[0], p[1], p[2] + 0.03] }, { mat: 'cream', nx: 1, ny: 8, long: 3.2, wide: 0.2, sway: 0.5, seed: 4, ink: 1.2 })
    for (const k of [-1, 1]) m.cloth((x, y) => [X + k * (0.03 + 0.36 * x), Y - 0.04 - 0.06 * x - y * (0.46 - 0.26 * x), D + 0.06], { mat: 'cream', nx: 2, ny: 2, long: 0.4, wide: 0.36, sway: 0.03, seed: 3, ink: 1.6 })
  })
  for (let i = 0; i < 5; i++) put(['#643d28 plain', { ink: 0.8 }], bolt([X, Y - 0.68 - i * 0.58, D + 0.12], Z, 0.05, 0.03, 8), 'button')
  // "Come in under the shirts": three small ones hang over her door too, on a line between two iron arms, and they dance as soon as the light is there
  const L = 2.64, R = 4.95, top = 6.8, F = 0.46, at = (x: number): number => top - 0.1 * Math.sin(((x - L) / (R - L)) * Math.PI)
  for (const x of [L, R]) { h.put(STRAP, all([rod([[x, top + 0.01, 0.02], [x, top + 0.01, F + 0.05]], 0.034, 6), rod([[x, top - 0.26, 0.1], [x, top - 0.02, F - 0.12]], 0.026, 6)]), { name: 'arm', crease: 60 }); h.put(IRON, bolt([x, top + 0.01, F + 0.05], Z, 0.055, 0.04, 9), { name: 'end', crease: 60 }) }
  h.put(ROPE, cord(Array.from({ length: 9 }, (_, i): V3 => { const x = L + ((R - L) * i) / 8; return [x, at(x), F] }), 0.026, { sides: 5 }), { name: 'line' })
  for (const [i, [x, W, H, mat, mat2, n]] of ([[3.06, 0.46, 0.78, '#a3432e', '', 0], [3.81, 0.5, 0.86, 'bone', '#407d70', 7], [4.53, 0.42, 0.7, '#cb8a40', '', 0]] as const).entries()) {
    const lines = n ? { mat2, stripes: n } : {}, y = at(x) - 0.02
    h.then(m => {
      m.cloth((u, v) => h.lean([x + (u - 0.5) * (W + 0.05 * v), y - v * H - 0.03 * Math.sin(u * Math.PI) * (1 - v), F + 0.035 * Math.sin(u * 7 + v * 3 + i * 2) * v]), { mat, ...lines, nx: 2, ny: 4, long: H, wide: W, sway: 0.42, seed: 11 + i, ink: 1.5 })
      for (const k of [-1, 1]) m.cloth((u, v) => h.lean([x + k * (W / 2 - 0.01 + 0.09 * v) + (u - 0.5) * 0.17, y - 0.02 - v * 0.33, F - 0.014]), { mat, ...(n ? { mat2, stripes: 3 } : {}), nx: 1, ny: 2, long: 0.33, wide: 0.17, sway: 0.12, seed: 21 + i, ink: 1.5 })
      m.cloth((u, v) => h.lean([x + (u - 0.5) * 0.2 * (1 - 0.35 * v), y - 0.012 - v * 0.1, F + 0.016]), { mat: 'cream', nx: 1, ny: 1, long: 0.1, wide: 0.2, sway: 0.02, seed: 31 + i, ink: 1.2 })
    })
    for (const k of [-1, 1]) { const c = x + k * W * 0.34; h.put(['#cb7a40 planks', { ink: 1.2, wear: 0.3 }], cut([[c - 0.022, y - 0.09], [c + 0.022, y - 0.09], [c + 0.026, y + 0.09], [c - 0.026, y + 0.09]], F + 0.02, F + 0.075, 0.008), { name: 'peg' }) }
  }
}

/**
 * The Drawbridge has its bridge in the gap, pulled up, as on every castle: two little round towers of pale stone with red hats, and between them the road itself, stood on its end. From the street one sees the side the carts roll on:
 * wide planks, two worn tracks along them, red and white kerbs. Two chains go from its end up to the roller, and a painted weight hangs from that, so that one person can turn it. Behind it is nothing but the sea.
 */
export function bridge(h: House): void {
  const put = upright(h), r = h.r, X = 7.36, D = -0.9, A = -8 * DEG, c = Math.cos(A), s = Math.sin(A), L = 4.25, F = ([a, b, d]: V3): V3 => [X + a, 0.34 + b * c - d * s, D + b * s + d * c], STEEL: Rule = ['#6e6a78 metal', { wear: 0.4, lines: 0.4, ink: 1.4 }], PALE = ['#b09d86', '#a8875a', '#b09d86']
  put(['#8d7a64 stone', { ink: 1.7, wear: 0.6, lines: 0.5 }], cut([[X - 1.1, -1.2], [X + 1.1, -1.2], [X + 1.02, 0.3], [X - 1.02, 0.3]], D - 0.5, D + 0.5, 0.05), 'sill')
  // the road: planks across, a little uneven, two tracks of boards along it where the wheels go, kerbs
  for (let i = 0; i < 10; i++) { const v = (i * L) / 10, o = r.s(0.02); put([`${['#cb7a40', '#b36d3d', '#cb8a40'][i % 3]} planks`, { ink: 1.5, wear: 0.4, lines: 0.4 }], moved(cut([[-0.98 + o, v + 0.012], [0.98 + o, v + 0.012], [0.98 + o, v + L / 10 - 0.012], [-0.98 + o, v + L / 10 - 0.012]], -0.12, r.f(0, 0.02), 0.022), F), 'plank', 38) }
  for (const u of [-0.42, 0.42]) for (let i = 0; i < 3; i++) put(['#d8a85a planks', { ink: 1.2, wear: 0.25, lines: 0.45 }], moved(cut([[u - 0.15, 0.1 + (i * (L - 0.3)) / 3 + 0.012], [u + 0.15, 0.1 + (i * (L - 0.3)) / 3 + 0.012], [u + 0.15, 0.1 + ((i + 1) * (L - 0.3)) / 3], [u - 0.15, 0.1 + ((i + 1) * (L - 0.3)) / 3]], 0.01, 0.055, 0.012), F), 'track', 38)
  // (the kerbs are round stones like the ones of the towers: a flat one has only four corners, and its shadow ends in a sharp triangle)
  for (const u of [-0.89, 0.89]) for (let i = 0; i < 8; i++) { const a = (i * L) / 8, b = ((i + 1) * L) / 8, R = 0.105 + r.s(0.004); put([i % 2 ? 'bone stone' : '#a3432e stone', { ink: 1.2, wear: 0.45, lines: 0.35 }], moved(lathe([[R - 0.03, a + 0.004], [R, a + 0.035], [R, (a + b) / 2], [R, b - 0.035], [R - 0.03, b - 0.004]], 12, r.f(0, 30), u, 0.06), F), 'kerb', 40) }
  put(STRAP, moved(cut([[-1.02, L - 0.13], [1.02, L - 0.13], [1.02, L + 0.03], [-1.02, L + 0.03]], -0.14, 0.19, 0.02), F), 'end', 38)
  for (const u of [-0.68, 0.68]) { put(STRAP, moved(cut([[u - 0.09, -0.1], [u + 0.09, -0.1], [u + 0.07, 0.8], [u, 0.98], [u - 0.07, 0.8]], 0.02, 0.07, 0.012), F), 'hinge'); for (const v of [0.18, 0.6]) put(IRON, moved(bolt([u, v, 0.06], Z, 0.04, 0.045, 7), F), 'nail') } put(IRON, rod([[X - 1.04, 0.34, D + 0.1], [X + 1.04, 0.34, D + 0.1]], 0.075, 8), 'pin')
  // the towers
  const T = 6.5, tower = (x: number, k: number): void => {
    for (let j = 0, y = -1.2; y < T - 0.01; j++) { const b = j ? Math.min(T, y + 0.6) : 0.5, R = j ? 0.44 - 0.004 * j : 0.53, o = r.s(0.012); put([`${PALE[(j * 2 + (k > 0 ? 1 : 0)) % 3]} stone`, { ink: 1.5, wear: 0.7, lines: 0.6 }], lathe([[R - 0.03, y + 0.005], [R + o, y + 0.045], [R + o, b - 0.045], [R - 0.03, b - 0.005]], 12, r.f(0, 30), x, D, { capTop: !j }), 'tower', 36); y = b }
    put([`${h.pal.wood2 ?? h.pal.wood} planks`, { ink: 1.7 }], lathe([[0.42, T - 0.1], [0.56, T], [0.6, T + 0.16], [0.44, T + 0.2]], 14, 0, x, D), 'collar', 40); h.hat(x, D, [[0.68, T + 0.2], [0.5, T + 0.66], [0.3, T + 1.32], [0.05, T + 2.4]], { n: 12, mats: ['#8f3a22', '#a3432e', '#8f3a22'], bend: [k * 0.1, 0], flare: 0.05, still: true }); put(GOLD, lathe([[0.02, T + 2.31], [0.08, T + 2.37], [0.1, T + 2.45], [0.07, T + 2.54], [0, T + 2.58]], 9, 0, x + k * 0.1, D), 'knob')
    // a slit of a window, and a lantern on an arm that shines on the road
    for (const y of [1.9, 5.0]) { const z = D + 0.44; put(['#6e6a78 stone', { ink: 1.4, wear: 0.4 }], cut([[x - 0.19, y - 0.08], [x + 0.19, y - 0.08], [x + 0.19, y + 0.68], [x, y + 0.92], [x - 0.19, y + 0.68]], z - 0.12, z, 0.02), 'frame'); put(['glass skin', { lines: 0, ink: 0.7 }], cut([[x - 0.1, y], [x + 0.1, y], [x + 0.1, y + 0.62], [x, y + 0.77], [x - 0.1, y + 0.62]], z, z + 0.02, 0), 'pane') }
    put(IRON, rod([[x, 4.32, D + 0.4], [x, 4.46, D + 0.62], [x, 4.4, D + 0.86]], 0.035, 6), 'arm'); h.then((_, q) => q.lantern(x, 3.72, D + 0.86, 0.72, 5.4, { from: 4.39 }))
  }
  tower(X - 1.44, -1); tower(X + 1.44, 1)
  // between their necks a beam with the roller under it, the chains and the weight
  const Y = 5.98; put([`${h.pal.wood2 ?? h.pal.wood} planks`, { wear: 0.3, lines: 0.42, ink: 1.8 }], wood([[X - 1.1, T + 0.04, D], [X, T + 0.07, D], [X + 1.1, T + 0.04, D]], 0.34, 0.5, Z, { seed: `${h.id}lintel`, m: 3, edge: 0.05, chip: 0.05, crooked: 0.012 }), 'beam', 38); h.holds.push([X - 1.0, X + 1.0, T + 0.24])
  put(['#8f5230 planks', { ink: 1.6 }], moved(lathe([[0.1, -1.06], [0.2, -1.0], [0.21, 1.0], [0.1, 1.06]], 12), ([a, b, d]: V3): V3 => [X + b, Y - a, D + d]), 'roller', 40)
  for (const k of [-1, 1]) { put(STEEL, chainOf(F([k * 0.78, L - 0.02, 0.1]), [X + k * 0.78, Y, D + 0.24], 0.17, 0.05), 'chain', 60); put(STEEL, all([-0.12, 0, 0.12].map(o => cord(Array.from({ length: 13 }, (_, i): V3 => { const q = i * 30 * DEG; return [X + k * 0.74 - o * k, Y + Math.cos(q) * 0.24, D + Math.sin(q) * 0.24] }), 0.045, { sides: 5 }))), 'turns', 60) }
  put(STEEL, chainOf([X, Y - 0.16, D + 0.24], [X, 5.52, D + 0.24], 0.15, 0), 'chain', 60)
  { const y = 5.14, R = 0.36, ball = (a: number, b: number): V2[] => Array.from({ length: 5 }, (_, i) => { const q = (a + ((b - a) * i) / 4) * DEG; return [Math.max(0.01, Math.cos(q)) * R, y + Math.sin(q) * R] }); put(['#a3432e skin', { ink: 1.8, wear: 0.4 }], lathe(ball(-90, -18), 16, 0, X, D + 0.24), 'weight', 60); put(['bone skin', { ink: 1.8, wear: 0.4 }], lathe(ball(-18, 18), 16, 0, X, D + 0.24), 'weight', 60); put(['#a3432e skin', { ink: 1.8, wear: 0.4 }], lathe(ball(18, 90), 16, 0, X, D + 0.24), 'weight', 60); put(STRAP, lathe([[0.12, y + R - 0.03], [0.12, y + R + 0.05], [0.05, y + R + 0.09]], 10, 0, X, D + 0.24, { capTop: true }), 'cap') }
  // the lever, taller than any child
  { const x = X + 1.44, z = -0.12; put(['#6f7467 stone', { ink: 1.6, wear: 0.5 }], cut([[x - 0.34, 0], [x + 0.34, 0], [x + 0.28, 0.34], [x - 0.28, 0.34]], z - 0.22, z + 0.2, 0.04), 'block'); put(PLATE, cut([[x - 0.26, 0.34], [x + 0.26, 0.34], ...Array.from({ length: 7 }, (_, i): V2 => { const q = (i * 30) * DEG; return [x + Math.cos(q) * 0.26, 0.38 + Math.sin(q) * 0.2] })], z - 0.05, z + 0.05, 0.012), 'quadrant'); put(STRAP, rod([[x, 0.36, z + 0.09], [x + 0.24, 1.3, z + 0.11], [x + 0.5, 2.3, z + 0.12]], 0.05, 7), 'lever'); put(['#a3432e skin', { ink: 1.5 }], lathe([[0.02, 2.24], [0.11, 2.29], [0.15, 2.4], [0.11, 2.51], [0.02, 2.55]], 12, 0, x + 0.52, z + 0.12), 'grip', 60); put(IRON, bolt([x, 0.4, z + 0.14], Z, 0.07, 0.05, 8), 'nail') }
}

/** The Fare Machine has a face: two round windows with heavy brass lids, because it has been awake since four, a slot for coins as a nose, and a mouth with the zigzag edge where a ticket gets torn off. One is still hanging out. */
export function fare(h: House): void {
  const z = 0.24, put = (rule: Rule, S: Parameters<House['put']>[1], name: string, crease = 50): void => void h.put(rule, S, { name, crease })
  // inside the two corner posts, so nothing runs through an eye
  for (const x of [-3.42, 3.36]) {
    const y = 5.3, r = 0.92, lid = 0.17, q = r + 0.03; h.window(x, y - r, 2 * r, 2 * r, { z, kind: 'round', bars: 'none', inside: [], fat: 0.26, wood: '#cb7a40', lamp: 2.1 })
    // the eye looks at whoever stands at the door
    const cx = x + 0.12, cy = y - 0.24, gear: V2[] = Array.from({ length: 40 }, (_, i) => { const a = i * 9 * DEG, R = i % 5 < 2 ? 0.45 : 0.36; return [cx + Math.sin(a) * R, cy + Math.cos(a) * R] }); put(['soot plain', { ink: 0 }], cut(gear, z + 0.06, z + 0.075, 0), 'pupil'); put(['glass skin', { lines: 0, ink: 0 }], cut(oval(cx, cy, 0.12, 0.12, 12), z + 0.075, z + 0.08, 0), 'spark')
    const e = Math.asin(lid / q), arc: V2[] = Array.from({ length: 17 }, (_, i) => { const a = e + (i / 16) * (Math.PI - 2 * e); return [x + Math.cos(a) * q, y + Math.sin(a) * q] })
    put(['#96601a skin', { wear: 0.6, lines: 0.4, ink: 1.7 }], cut(arc, z + 0.1, z + 0.22, 0.06), 'lid', 40); put(PLATE, rod([[x - q, y + lid - 0.03, z + 0.18], [x, y + lid - 0.08, z + 0.23], [x + q, y + lid - 0.03, z + 0.18]], 0.085, 8), 'lash'); put(IRON, all([-0.55, -0.2, 0.2, 0.55].map(k => bolt([x + k, y + 0.58 - k * k * 0.6, z + 0.21], Z, 0.05, 0.05, 8))), 'rivet')
  }
  // the nose
  put(PLATE, cut([[-0.4, 4.5], [0.4, 4.5], [0.46, 4.62], [0.46, 5.88], [0.4, 6.0], [-0.4, 6.0], [-0.46, 5.88], [-0.46, 4.62]], z - 0.02, z + 0.14, 0.04), 'plate', 40); put(['soot plain', { ink: 0.6 }], cut([[-0.07, 5.0], [0.07, 5.0], [0.07, 5.72], [-0.07, 5.72]], z + 0.13, z + 0.15, 0), 'slot'); for (const a of [-0.33, 0.33]) for (const b of [4.64, 5.86]) put(IRON, bolt([a, b, z + 0.14], Z, 0.05, 0.05, 8), 'rivet')
  // the mouth
  const a = -4.1, b = 0.75, y0 = 0.98, zz = 0.14; put(['#5d758a skin', { wear: 0.5, lines: 0.3, ink: 1.4 }], cut([[a + 0.05, y0 - 0.02], ...Array.from({ length: 23 }, (_, i): V2 => [a + 0.05 + ((b - a - 0.1) * i) / 22, y0 + (i % 2 ? 0.26 : 0.1)]), [b - 0.05, y0 - 0.02]], zz + 0.06, zz + 0.12, 0.012), 'teeth', 30)
  // the ticket: out over the teeth, round the edge of the sill and straight down, with a bite in each side where the next one begins
  const X = -2.2, w = 0.95, H = 0.74, F = 0.5, way = (t: number): V2 => t < 0.3 ? [zz + 0.02 + (F - zz - 0.02) * (t / 0.3), y0 + 0.12 + 0.05 * Math.sin((t / 0.3) * Math.PI)] : [F + 0.03 * Math.min(1, (t - 0.3) / 0.1), y0 + 0.12 - ((t - 0.3) / 0.7) * (H + 0.06)]
  put(['#b85d72 plain', { ink: 1.6 }], cloth((u, v): V3 => { const t = 1 - v, [d, y] = way(t), bite = 0.075 * Math.max(0, 1 - ((t - 0.34) / 0.045) ** 2) ** 0.5; return [X + (u - 0.5) * 2 * (w - bite), y, d] }, 1, 24, 0.02, [1.2, 1.3]), 'ticket', 60)
  const top = y0 + 0.02, low = y0 + 0.06 - H, f = F + 0.032, line = (x0: number, y1: number, x1: number, y2: number): InstanceType<typeof Shape> => cut([[x0, y1], [x1, y1], [x1, y2], [x0, y2]], f, f + 0.006, 0)
  put(['cream plain', { ink: 0 }], all([line(X - w + 0.09, low + 0.08, X + w - 0.09, low + 0.115), line(X - w + 0.09, top - 0.115, X + w - 0.09, top - 0.08), line(X - w + 0.09, low + 0.08, X - w + 0.125, top - 0.08), line(X + w - 0.125, low + 0.08, X + w - 0.09, top - 0.08)]), 'frame', 60)
  h.then((_, k) => { const p = h.lean([X, (top + low) / 2, 0]); k.words(p[0], p[1] - 0.115, f + 0.01, 'FARE', 0.34, { mat: 'cream', paper: true }) })
}

/**
 * The Ferry Office is where things get names, and one of its drawers is open: a brass frame with a slip of paper, on it a name, and in it what belongs to that name, a bear somebody forgot on a ferry.
 * The front of the drawer is wider than its box, as on any chest, a drooping pull with two posts hangs under the frame, and the bear holds on to the edge and looks down into the street.
 */
export function drawer(h: House): void {
  const put = (rule: Rule, S: Parameters<House['put']>[1], name: string, crease = 40): void => void h.put(rule, S, { name, crease }), a = -5.4, b = -3.12, y0 = 3.86, y1 = 5.38, F = 1.06, m = (a + b) / 2, WOOD: Rule = ['#b36d3d planks', { wear: 0.5, lines: 0.6, ink: 1.6 }], EDGE: Rule = ['#8f5230 planks', { wear: 0.45, lines: 0.5, ink: 1.6 }]
  // the box: two sides and a floor that go back into the wall
  for (const x of [a + 0.32, b - 0.42]) put(EDGE, cut([[x, y0 + 0.12], [x + 0.1, y0 + 0.12], [x + 0.1, y1 - 0.12], [x, y1 - 0.12]], 0.1, F, 0.02), 'side'); put(EDGE, cut([[a + 0.32, y0 + 0.12], [b - 0.32, y0 + 0.12], [b - 0.32, y0 + 0.24], [a + 0.32, y0 + 0.24]], 0.1, F, 0.02), 'bottom'); put(['soot plain', { ink: 0 }], cut([[a + 0.4, y0 + 0.24], [b - 0.4, y0 + 0.24], [b - 0.4, y1 - 0.5], [a + 0.4, y1 - 0.5]], 0.3, 0.32, 0), 'dark')
  // the front with a raised border, the corners cut on the slant
  put(WOOD, cut([[a, y0], [b, y0], [b, y1], [a, y1]], F, F + 0.1, 0.03), 'front'); const w = 0.17, q = 0.012, B = (P: V2[]): void => put(EDGE, cut(P, F + 0.09, F + 0.18, 0.035), 'border')
  B([[a, y0], [b, y0], [b - w, y0 + w - q], [a + w, y0 + w - q]]); B([[a + w, y1 - w + q], [b - w, y1 - w + q], [b, y1], [a, y1]]); B([[a, y0 + q], [a + w - q, y0 + w], [a + w - q, y1 - w], [a, y1 - q]]); B([[b - w + q, y0 + w], [b, y0 + q], [b, y1 - q], [b - w + q, y1 - w]])
  // (she lands on its edge when she jumps down from the ledge above, right before the bear, and it hangs just so low that her head has room under that ledge)
  h.holds.push([a + 0.04, b - 0.04, y1])
  // the slip in its frame, with a screw at each end
  const L = y0 + 1.0, z = F + 0.1, W = 0.7, H = 0.33; put(PLATE, all([cut([[m - W, L - H], [m + W, L - H], [m + W - 0.08, L - H + 0.08], [m - W + 0.08, L - H + 0.08]], z, z + 0.07, 0.015), cut([[m - W + 0.08, L + H - 0.08], [m + W - 0.08, L + H - 0.08], [m + W, L + H], [m - W, L + H]], z, z + 0.07, 0.015), cut([[m - W - 0.2, L - H], [m - W + 0.08, L - H], [m - W + 0.08, L + H], [m - W - 0.2, L + H]], z, z + 0.07, 0.015), cut([[m + W - 0.08, L - H], [m + W + 0.2, L - H], [m + W + 0.2, L + H], [m + W - 0.08, L + H]], z, z + 0.07, 0.015)]), 'frame'); put(IRON, all([-1, 1].map(k => bolt([m + k * (W + 0.07), L, z + 0.07], Z, 0.05, 0.035, 8))), 'screw', 60)
  put(['bone plain', { ink: 0.6 }], cut([[m - W + 0.06, L - H + 0.06], [m + W - 0.06, L - H + 0.06], [m + W - 0.06, L + H - 0.06], [m - W + 0.06, L + H - 0.06]], z, z + 0.02, 0), 'slip'); h.then((_, k) => { const p = h.lean([m, L, 0]); k.words(p[0], p[1] - 0.165, z + 0.035, 'bear', 0.33, { mat: '#33264a', paper: true }) })
  // the pull
  const U = y0 + 0.5; for (const k of [-1, 1]) put(PLATE, bolt([m + k * 0.36, U, F + 0.1], Z, 0.11, 0.05, 14), 'rose', 50), put(GOLD, bolt([m + k * 0.36, U, F + 0.15], Z, 0.06, 0.1, 10), 'post', 60)
  put(GOLD, rod(curve([[m - 0.36, U, F + 0.23], [m - 0.38, U - 0.1, F + 0.25], [m - 0.24, U - 0.23, F + 0.27], [m, U - 0.26, F + 0.275], [m + 0.24, U - 0.23, F + 0.27], [m + 0.38, U - 0.1, F + 0.25], [m + 0.36, U, F + 0.23]], 4), t => 0.045 + 0.025 * Math.sin(t * Math.PI), 8), 'pull', 60)
  // the bear: a round head with a muzzle of lighter cloth, two ears, button eyes, and its two paws over the edge
  const FUR: Rule = ['#96601a skin', { ink: 1.7, lines: 0.2, wear: 0.2 }], PALE: Rule = ['#a8875a skin', { ink: 1.2, lines: 0.2 }], X = m, Y = 5.92, D = 0.62, ball = (x: number, y: number, d: number, rx: number, ry: number, rz: number, n = 16): InstanceType<typeof Shape> => moved(lathe(Array.from({ length: 9 }, (_, i): V2 => [Math.max(0.02, Math.sin((i / 8) * Math.PI)), -Math.cos((i / 8) * Math.PI)]), n, 0, 0, 0), ([p, r, v]: V3): V3 => [x + p * rx, y + r * ry, d + v * rz])
  put(FUR, ball(X, Y - 0.85, D - 0.05, 0.52, 0.6, 0.36), 'body', 60); put(FUR, ball(X, Y, D, 0.5, 0.45, 0.4, 20), 'head', 60); for (const k of [-1, 1]) { put(FUR, ball(X + k * 0.38, Y + 0.36, D - 0.02, 0.18, 0.18, 0.1), 'ear', 60); put(PALE, ball(X + k * 0.38, Y + 0.35, D + 0.06, 0.105, 0.105, 0.05, 12), 'inner', 60); put(FUR, ball(X + k * 0.62, y1 + 0.02, F + 0.1, 0.17, 0.2, 0.19), 'paw', 60); put(['soot plain', { ink: 0 }], ball(X + k * 0.19, Y + 0.08, D + 0.36, 0.055, 0.06, 0.04, 10), 'eye', 60); put(['bone plain', { ink: 0 }], bolt([X + k * 0.19 - 0.018, Y + 0.103, D + 0.39], Z, 0.014, 0.012, 7), 'shine')
    // five stitches of black wool on every paw, like the old ones have
    put(['soot plain', { ink: 0 }], all([-2, -1, 0, 1, 2].map(i => { const at = (dx: number, dy: number): V3 => [X + k * 0.62 + dx, y1 + 0.02 + dy, F + 0.1 + 0.19 * Math.sqrt(Math.max(0, 1 - (dx / 0.17) ** 2 - (dy / 0.2) ** 2)) + 0.006], dx = i * 0.045; return rod([at(dx, -0.07 - 0.012 * Math.abs(i)), at(dx * 1.06, -0.115), at(dx * 1.08, -0.15 + 0.014 * Math.abs(i))], 0.011, 5) })), 'claw') }
  put(PALE, ball(X, Y - 0.13, D + 0.33, 0.22, 0.17, 0.14), 'muzzle', 60); put(['soot plain', { ink: 0 }], ball(X, Y - 0.06, D + 0.46, 0.075, 0.05, 0.04, 10), 'nose', 60)
  { const at = (dx: number, dy: number): V3 => [X + dx, Y - 0.13 + dy, D + 0.338 + 0.14 * Math.sqrt(Math.max(0, 1 - (dx / 0.22) ** 2 - (dy / 0.17) ** 2))]; put(['soot plain', { ink: 0 }], all([rod([at(0, 0.03), at(0, -0.045)], 0.011, 5), rod(curve([at(-0.105, -0.03), at(-0.085, -0.06), at(-0.045, -0.072), at(0, -0.045), at(0.045, -0.072), at(0.085, -0.06), at(0.105, -0.03)], 2), 0.011, 5)]), 'mouth') }
  // his fur: short dark strokes that lie the way it grows, away from the nose and down, and a seam from the top of his head to his nose
  { const r = h.r, hair: InstanceType<typeof Shape>[] = [], tuft = (cx: number, cy: number, cd: number, rx: number, ry: number, rz: number, dx: number, dy: number, way: number, l: number): void => {
      const at = (p: number, q: number): V3 | null => { const w = 1 - (p / rx) ** 2 - (q / ry) ** 2; return w < 0.03 ? null : [cx + p, cy + q, cd + rz * Math.sqrt(w) + 0.008] }, ux = Math.sin(way), uy = Math.cos(way), a = at(dx - uy * 0.008, dy + ux * 0.008), b = at(dx + uy * 0.008, dy - ux * 0.008), c = at(dx + ux * l + uy * 0.006, dy + uy * l - ux * 0.006); if (!a || !b || !c) return
      const S = new Shape(); S.tri(a, b, c, [0, 0], [0.02, 0], [0.01, l], 0, Z); hair.push(S) }
    for (const [n, q] of [[15, 0.56], [21, 0.74], [26, 0.9]] as const) for (let i = 0; i < n; i++) { const w = ((i + r.f(-0.3, 0.3)) / n) * 360 * DEG, dx = Math.sin(w) * 0.5 * q, dy = Math.cos(w) * 0.45 * q; if (Math.abs(dx) < 0.05 && dy > 0) continue; if (Math.hypot(Math.abs(dx) - 0.19, dy - 0.08) < 0.1 || Math.hypot(dx / 0.25, (dy + 0.13) / 0.2) < 1) continue; tuft(X, Y, D, 0.5, 0.45, 0.4, dx, dy, Math.atan2(dx, dy - 0.12) + r.s(0.25), r.f(0.055, 0.085)) }
    for (const k of [-1, 1]) for (let i = 0; i < 9; i++) { const dx = r.s(0.12), dy = 0.13 - i * 0.022; tuft(X + k * 0.62, y1 + 0.02, F + 0.1, 0.17, 0.2, 0.19, dx, dy, Math.PI + r.s(0.35) - dx * 2, 0.05) }
    for (let i = 0; i < 14; i++) tuft(X, Y - 0.85, D - 0.05, 0.52, 0.6, 0.36, r.s(0.4), 0.22 + r.f(0, 0.22), Math.PI + r.s(0.3), 0.07)
    put(['#4f2412 plain', { ink: 0 }], all(hair), 'fur', 80)
    const on = (dx: number, dy: number): V3 => [X + dx, Y + dy, D + 0.4 * Math.sqrt(Math.max(0, 1 - (dx / 0.5) ** 2 - (dy / 0.45) ** 2)) + 0.004]; put(['#4f2412 plain', { ink: 0 }], all([rod([0.44, 0.36, 0.26, 0.16, 0.05].map(q => on(0, q)), 0.007, 5), ...[0.4, 0.34, 0.28, 0.22, 0.16, 0.1].map((q, i) => rod([on(-0.024, q + (i % 2 ? 0.008 : -0.004)), on(0.024, q)], 0.006, 4))]), 'seam', 60) }
  // one striped sock hangs over the corner. It comes out of the drawer, goes over the edge and turns its foot to the side
  const way: V3[] = [[0, 0.03, -0.1]]; for (let k = 1, x = 0, y = 0.03; k <= 14; k++) { const t = k / 14, turn = 1.2 * clamp((t - 0.62) / 0.3); if (k > 2) { x -= Math.sin(turn) * 0.075; y -= Math.cos(turn) * 0.075 } way.push([x, y, k < 2 ? 0.08 : 0.2]) }
  h.then(n => { const o = h.lean([a + 0.09, y1, 0]), at = (u: number, v: number): V3 => { const q = clamp(v) * 14, i = Math.min(13, Math.floor(q)), f = q - i, A = way[i]!, B = way[i + 1]!, l = i < 2 ? 1 : Math.hypot(B[0] - A[0], B[1] - A[1]), nx = i < 2 ? 1 : (A[1] - B[1]) / l, ny = i < 2 ? 0 : (B[0] - A[0]) / l, w = (u - 0.5) * (0.2 + 0.05 * clamp((v - 0.6) / 0.2) - 0.08 * clamp((v - 0.93) / 0.07)); return [o[0] + mix(A[0], B[0], f) + nx * w, o[1] + mix(A[1], B[1], f) + ny * w, F + mix(A[2], B[2], f)] }
    const rings = [0, 0.26, 0.38, 0.5, 0.62, 0.74, 0.86, 1]; for (let k = 0; k < rings.length - 1; k++) n.cloth((u, v) => at(u, mix(rings[k]!, rings[k + 1]!, v)), { mat: k % 2 ? 'bone' : '#a3432e', nx: 2, ny: k ? 2 : 5, long: 0.2, wide: 0.2, seed: 7 + k, ink: 1.4 }) })
  { const e = way[way.length - 1]!; put(['#a3432e skin', { ink: 1.4 }], ball(a + 0.09 + e[0], y1 + e[1], F + e[2] - 0.01, 0.095, 0.1, 0.055, 12), 'toe', 60) }
  // and a lantern on a bracket at the end of the ledge keeps the bear company
  h.put(STRAP, rod(curve([[-4.9, 7.16, 1.1], [-5.4, 7.2, 1.1], [-5.72, 7.14, 1.1], [-5.8, 6.98, 1.1]], 4), 0.045, 6), { name: 'bracket', crease: 60, still: true }); h.then((_, k) => { k.lantern(-5.8, 6.2, 1.1, 0.85, 1.4, { from: 6.98 }); k.lamp(-5.3, 5.8, 2.1, 3.3, 0) })
}

/**
 * The boat of the Sweet Boat, pulled up in the place beside the shop: folded out of one enormous sheet of ruled paper, with a pink hem, a stamp, and a spoon for an anchor. It's full of sweets.
 * Every line of it is a fold, so every field is flat and has its own light. x 0 is the middle of the place, everything stays behind z .4.
 */
export function paperBoat(h: House): void {
  const put = upright(h), C = -1.0, T = 4 * DEG, c = Math.cos(T), s = Math.sin(T), lay = ([a, b, d]: V3): V3 => [0.35 + a * c - b * s, 0.16 + a * s + b * c, C + d], PAPER: Rule = ['cream plaster', { wear: 0.25, lines: 0.25, ink: 1.8 }], INSIDE: Rule = ['#b09d86 plaster', { wear: 0.3, lines: 0.25, ink: 1.6 }], BLUE: Rule = ['#5d758a plain', { ink: 0 }], PINK: Rule = ['#b85d72 plain', { ink: 0.6 }], SILVER: Rule = ['#6e6a78 metal', { wear: 0.35, lines: 0.4, ink: 1.6 }]
  type Field = (u: number, v: number) => V3
  const mixed = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]
  /** a strip of a field, a hair in front of it */
  const strip = (P: Field, u0: number, u1: number, v0: number, v1: number, off: number, n = 5): InstanceType<typeof Shape> => { const S = new Shape(), o = (p: V3): V3 => lay([p[0], p[1], p[2] + off]); for (let i = 0; i < n; i++) { const a = mix(u0, u1, i / n), b = mix(u0, u1, (i + 1) / n); S.quad(o(P(a, v0)), o(P(b, v0)), o(P(b, v1)), o(P(a, v1)), [a * 3, v0 * 2], [b * 3, v0 * 2], [b * 3, v1 * 2], [a * 3, v1 * 2], 0, [0, 0.1, 1]) } return S }
  const tipL: V3 = [-3.0, 2.0, 0], tipR: V3 = [3.0, 2.0, 0], low = 1.42, rimM: V3 = [0, low, 1.24], keel: V3 = [0, 0, 0.68], footL: V3 = [-1.45, 0, 0.3], footR: V3 = [1.45, 0, 0.3]
  // the far side, one looks into it over the near one
  put(INSIDE, all([[tipL, [0, low, -0.98]], [[0, low, -0.98], tipR]].map(([a, b]) => { const S = new Shape(), p = a as V3, q = b as V3; S.quad(lay([p[0], p[1] - 0.05 - 0.75 * (p === tipL ? 0 : 1), p[2]]), lay([q[0], q[1] - 0.05 - 0.75 * (q === tipR ? 0 : 1), q[2]]), lay(q), lay(p), [0, 0], [3, 0], [3, 1], [0, 1], 0, [0, 0.2, 1]); return S })), 'inside')
  // the sail: one triangle with a crease down its middle
  const top: V3 = [0, 4.35, -0.02], sailL: V3 = [-1.95, 1.62, -0.06], sailR: V3 = [1.95, 1.62, -0.06], sailM: V3 = [0, 1.2, 0.36]
  const sail = (k: number): Field => (u, v) => mixed(top, mixed(k < 0 ? sailL : sailM, k < 0 ? sailM : sailR, u), v)
  for (const k of [-1, 1]) { put(k < 0 ? PAPER : ['bone plaster', { wear: 0.25, lines: 0.25, ink: 1.8 }], strip(sail(k), 0, 1, 0.002, 1, 0, 4), 'sail', 20); put(BLUE, all([0.36, 0.48, 0.6, 0.72, 0.84].map(v => strip(sail(k), 0.05, 0.96, v, v + 0.012, 0.014, 2))), 'rule', 20) } put(['#983548 plain', { ink: 0 }], strip(sail(-1), 0.3, 0.325, 0.16, 0.98, 0.016, 1), 'margin', 20)
  // sweets: three wrapped ones as big as pumpkins and a lollipop as big as a wheel. They lie in the boat: whatever sticks out goes up over the rim, never through the paper
  const sweet = (x: number, y: number, z: number, r: number, one: string, two: string, turn: number): void => { const a = Math.cos(turn * DEG), b = Math.sin(turn * DEG), at = ([p, q, d]: V3): V3 => lay([x + q * a + p * b, y + q * b - p * a, z + d]), ball = Array.from({ length: 9 }, (_, i): V2 => [Math.max(0.02, Math.sin((i / 8) * Math.PI)) * r, -Math.cos((i / 8) * Math.PI) * r]); for (const k of [0, 1]) put([`${k ? two : one} skin`, { ink: 1.4, wear: 0.3 }], moved(lathe(ball, 32, 0, 0, 0, { skip: d => (Math.floor((((d + 0.1) % 360) + 360) % 360 / 11.25) % 4 === 3) !== !!k }), at), 'sweet', 40) // the colour goes all the way round, with thin pale stripes in it
    for (const k of [-1, 1]) put([`${one} plain`, { ink: 1.4 }], moved(lathe((k > 0 ? [[r * 0.2, r * 0.94], [r * 0.3, r * 1.2], [r * 0.6, r * 1.58], [r * 0.42, r * 1.54]] : [[r * 0.42, -r * 1.54], [r * 0.6, -r * 1.58], [r * 0.3, -r * 1.2], [r * 0.2, -r * 0.94]]) as V2[], 12, 0, 0, 0, { wob: (i, j) => [(i % 2 ? -0.12 : 0.05) * r * (k > 0 ? (j > 1 ? 1 : 0) : j < 2 ? 1 : 0), 0] }), at), 'twist', 30) }
  sweet(-1.34, 1.76, 0.16, 0.42, '#983548', 'cream', -24); sweet(-0.34, 1.52, 0.62, 0.4, '#5aa090', 'cream', -14); sweet(0.68, 1.62, 0.34, 0.44, '#b87a22', 'cream', 20)
  { const x = 1.75, y = 3.05, r = 0.66, z = 0.34; put(['bone plank', { ink: 1.4 }], moved(rod([[1.2, 1.1, z], [x - 0.12, y - r + 0.04, z]], 0.07, 8), lay), 'stick', 60); put(['cream skin', { ink: 1.7, wear: 0.2 }], moved(cut(oval(x, y, r, r, 26), z - 0.1, z + 0.1, 0.05), lay), 'pop', 40)
    put(['#983548 skin', { ink: 0.7 }], moved(cord(Array.from({ length: 34 }, (_, i): V3 => { const q = i * 26 * DEG, d = 0.03 + (r - 0.12) * (i / 33); return [x + Math.sin(q) * d, y + Math.cos(q) * d, z + 0.1] }), t => 0.05 + 0.03 * t, { sides: 6 }), lay), 'swirl', 60) }
  // the near side: two fields, folded where the keel is
  const hull = (k: number): Field => (u, v) => (k < 0 ? mixed(mixed(tipL, rimM, u), mixed(footL, keel, u), v) : mixed(mixed(rimM, tipR, u), mixed(keel, footR, u), v))
  for (const k of [-1, 1]) { put(k < 0 ? PAPER : ['bone plaster', { wear: 0.25, lines: 0.25, ink: 1.8 }], strip(hull(k), 0, 1, 0, 1, 0, 6), 'hull', 20); put(PINK, strip(hull(k), 0, 1, 0.03, 0.17, 0.012, 6), 'hem', 20); put(BLUE, all([0.34, 0.48, 0.62, 0.76, 0.9].map(v => strip(hull(k), k < 0 ? 0.12 : 0.02, k < 0 ? 0.98 : 0.88, v, v + 0.013, 0.014, 4))), 'rule', 20) }
  // a stamp with a little boat on it, stuck on a bit crooked
  { const P = hull(1), o = P(0.52, 0.54), a = P(0.7, 0.54), b = P(0.52, 0.3), n3 = (v: V3): V3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l] }, x3 = (p: V3, q: V3): V3 => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], ex = n3([a[0] - o[0], a[1] - o[1], a[2] - o[2]]), up = n3([b[0] - o[0], b[1] - o[1], b[2] - o[2]]), N = n3(x3(ex, up)), ey = x3(N, ex), at = ([p, q, d]: V3): V3 => lay([o[0] + ex[0] * p + ey[0] * q + N[0] * (d + 0.02), o[1] + ex[1] * p + ey[1] * q + N[1] * (d + 0.02), o[2] + ex[2] * p + ey[2] * q + N[2] * (d + 0.02)])
    const edge: V2[] = []; const side = (x0: number, y0: number, x1: number, y1: number, k: number): void => { for (let i = 0; i < k * 2; i++) { const t = i / (k * 2), w = i % 2 ? 0.03 : 0; edge.push([mix(x0, x1, t) + Math.sign(y1 - y0) * -w, mix(y0, y1, t) + Math.sign(x1 - x0) * w]) } }; side(-0.36, -0.42, 0.36, -0.42, 6); side(0.36, -0.42, 0.36, 0.42, 7); side(0.36, 0.42, -0.36, 0.42, 6); side(-0.36, 0.42, -0.36, -0.42, 7)
    put(['cream plain', { ink: 1.3 }], moved(cut(edge, 0, 0.02, 0), at), 'stamp', 20); put(['#407d70 plain', { ink: 0.6 }], moved(cut([[-0.26, -0.32], [0.26, -0.32], [0.26, 0.32], [-0.26, 0.32]], 0.02, 0.03, 0), at), 'stamp', 20); put(['cream plain', { ink: 0.5 }], moved(all([cut([[-0.15, -0.14], [0.15, -0.14], [0.21, 0.0], [-0.21, 0.0]], 0.03, 0.04, 0), cut([[-0.1, 0.04], [0.1, 0.04], [0, 0.25]], 0.03, 0.04, 0)]), at), 'stamp', 20) }
  // two wedges keep it upright, and the spoon leans on it with a rope round its neck
  for (const x of [-1.15, 1.05]) put(['#8f5230 planks', { ink: 1.5, wear: 0.4 }], cut([[0.35 + x - 0.34, 0], [0.35 + x + 0.34, 0], [0.35 + x + 0.2, 0.3], [0.35 + x - 0.2, 0.3]], C - 0.4, C + 0.62, 0.03), 'wedge', 38)
  { const at = ([a, b, d]: V3): V3 => { const q = -22 * DEG; return [-2.86 + a * Math.cos(q) - b * Math.sin(q), 0.06 + a * Math.sin(q) + b * Math.cos(q), C + 0.92 + d - b * 0.12] }; put(SILVER, moved(cut(curve([[0, 0], [0.34, 0.12], [0.44, 0.5], [0.3, 0.92], [0.1, 1.16], [-0.1, 1.16], [-0.3, 0.92], [-0.44, 0.5], [-0.34, 0.12], [0, 0]].map(([a, b]): V3 => [a!, b!, 0]), 3).slice(0, -1).map((p): V2 => [p[0], p[1]]), -0.04, 0.05, 0.04), at), 'spoon', 40); put(['#5d758a metal', { wear: 0.4, lines: 0.4, ink: 0.8 }], moved(cut(oval(0, 0.56, 0.3, 0.4, 18), 0.05, 0.06, 0), at), 'bowl', 40)
    put(SILVER, moved(rod([[0, 1.1, 0], [0, 1.9, 0.02], [0, 2.75, 0]], t => 0.075 + 0.05 * Math.max(0, t - 0.6), 8, { end: 0.05 }), at), 'handle', 50); put(ROPE, cord([at([0, 1.32, 0.08]), at([0.13, 1.4, 0]), [-2.0, 1.75, C + 0.75], lay([-2.7, 1.92, 0.12])], 0.035, { sides: 5 }), 'rope') }
  h.lamp(0.2, 2.3, 0.75, 3.0)
}
