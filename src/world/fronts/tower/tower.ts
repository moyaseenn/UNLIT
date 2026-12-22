// @ts-nocheck -- shapes are long lists of corners read by number. Under the game's strict rules every single one would need a "!", so these files are checked in their own workshop instead.
// THE RADIO TOWER, bare shape. A giant old radio that people live in. It wears grandmother's headphones and listens to itself.
// One unit is one metre: x along the street, y up, z out to the reader. The four ledges are level because the people here own a level; everything else leans.
// Climbing numbers (src/world/lot.ts): keys x 1.7..5.2 at y 3.6, long sill x -5.2..-1.7 at y 7.2, lid x -3..3 at y 10.8, head pad x -.9..0.9 at y 14.4, bulb at y 15.9.
import { pieces, part, moved, turnX, turnY, turnZ, shift, chain, bendy, plane, FACE, FLOOR, lathe, rod, bolt, curve, dice, wave, add, sub, mul, mad, mix, norm, cross, dot, len, clamp, smooth, DEG, TAU, Shape, own, type V2, type V3, type Mat } from './kit'
import { wood, plank, loaf, cord, coil, cloth, stuffed, type WoodOpt } from './forms'
import { tris as ears } from './build'
export type { V2, V3 }
const Z: V3 = [0, 0, 1], UP: V3 = [0, 1, 0]
/** The first gull and the first cat, made before anybody had looked at a real one. They stay out; the new ones stand on the tower through src/world/life. */
const OLD_ANIMALS = false
/** where things lie on the tower's own sheet, in metres from its upper left corner: left, top, wide, high */
export const ON: Record<string, [number, number, number, number]> = { dial: [0, 0, 4.12, 2.06], cloth: [4.2, .04, 1.25, 1.25], lace: [4.2, 1.36, 1.04, .7], plate: [.02, 2.12, 1.48, .38], title: [1.6, 2.12, 2.1, .3], crochet: [3.98, 2.085, 1.08, .655], days: [.02, .02, .52, .26], turn: [3.56, .06, .5, .44],
  // small things are painted on, never built: letters on the keys, front of the tiny radio, nail, brass stud, a row of stitches (src/paint.ts lays them on)
  kH: [1.565, 2.445, .29, .295], kE: [1.865, 2.445, .29, .295], kL: [2.165, 2.445, .29, .295], kO: [2.47, 2.445, .29, .295], face: [2.785, 2.435, .56, .305], nail: [3.295, 2.455, .13, .13], stud: [3.445, 2.445, .15, .15], seam: [.02, 2.56, 1.5, .08], sock: [5.1, 2.1, .37, .61] }

// ------------------------------------------------------------------ 1. the outline of the box, seen from the front, from the foot up to the lid
const LEFT = bendy([[-3.52, .72], [-3.8, 1.5], [-4.04, 2.7], [-3.98, 4.1], [-3.64, 5.6], [-3.38, 7.1], [-3.33, 8.5], [-3.38, 9.5], [-3.34, 10.2]], 5)
const RIGHT_ = bendy([[4.84, .84], [5.1, 1.6], [5.1, 2.6], [4.56, 3.9], [3.88, 5.2], [3.47, 6.7], [3.38, 7.9], [3.42, 9.2], [3.36, 10.2]], 5)
/** a line you can ask: where is it after s metres, which way is out, where is it at a height */
function rail(l: V2[], side: -1 | 1) {
  const s = [0]; for (let i = 1; i < l.length; i++) s.push(s[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]))
  const all = s[s.length - 1], find = (q: number) => { let i = 1; while (i < s.length - 1 && s[i] < q) i++; return i }
  const at = (q: number): V2 => { const i = find(q), t = (q - s[i - 1]) / (s[i] - s[i - 1]); return [mix(l[i - 1][0], l[i][0], t), mix(l[i - 1][1], l[i][1], t)] }
  const out = (q: number): V2 => { const a = at(Math.max(0, q - .25)), b = at(Math.min(all, q + .25)), x = b[0] - a[0], y = b[1] - a[1], d = Math.hypot(x, y); return side < 0 ? [-y / d, x / d] : [y / d, -x / d] }
  const x = (y: number) => { for (let i = 1; i < l.length; i++) if (l[i][1] >= y) { const t = (y - l[i - 1][1]) / (l[i][1] - l[i - 1][1]); return mix(l[i - 1][0], l[i][0], t) } return l[l.length - 1][0] }
  const up = (y: number) => { for (let i = 1; i < l.length; i++) if (l[i][1] >= y) return mix(s[i - 1], s[i], (y - l[i - 1][1]) / (l[i][1] - l[i - 1][1])); return all }
  return { all, at, out, x, up, side }
}
type Rail = ReturnType<typeof rail>
/** how much fuller the front is at a height: most at the hip */
const hip = (y: number) => Math.exp(-(((y - 2.1) / 1.5) ** 2))
const L = rail(LEFT, -1), R = rail(RIGHT_, 1)
/** how the box gets smaller to the back and swells a little in between */
const deep = (p: V2, z: number): V3 => { const t = clamp(-z / 3.6), k = 1 + .035 * Math.sin(t * Math.PI) - .07 * t * t; return [.35 + (p[0] - .35) * k, .3 + (p[1] - .3) * (1 + .012 * Math.sin(t * Math.PI) - .03 * t * t), z] }

// ------------------------------------------------------------------ 2. the sides, planked like a boat: every plank lies over the one below
function strakes(r: Rail, name: string, cuts: number[]) {
  const d = dice(name)
  for (let k = 0; k + 1 < cuts.length; k++) {
    const a = cuts[k] * r.all, b = cuts[k + 1] * r.all, m = (a + b) / 2, P = r.at(a), Q = r.at(b), n = r.out(m), w = Math.hypot(Q[0] - P[0], Q[1] - P[1]) + .16, tip = 5.5 + d.s(1.6), up: V2 = [-n[1] * r.side, n[0] * r.side]
    const f = add(mul([n[0], n[1], 0], Math.cos(tip * DEG)), mul([up[0], up[1], 0], Math.sin(tip * DEG))), c = r.at(m), out = .02 + d.s(.025), z0 = -3.5 + d.s(.12), z1 = -.06 + d.s(.05), tilt = d.s(.05)
    part(name + k, 'painted plank', wood([0, 1, 2, 3, 4].map(i => { const z = mix(z0, z1, i / 4), t = (i / 4 - .5) * tilt; return deep([c[0] + n[0] * out + up[0] * t, c[1] + n[1] * out + up[1] * t], z) }), w, .24, f, { seed: name + k, edge: .06, crooked: .025, chip: .05, belly: .03, twist: d.s(2) }))
  }
}
strakes(L, 'left', [.0, .085, .185, .28, .385, .485, .58, .68, .775, .865, .985])
strakes(R, 'right', [.0, .09, .18, .285, .385, .48, .585, .69, .785, .88, .985])
{ // the back, the floor and the dark inside, so that nobody looks through the gaps
  const ring = (k: number, q: number): V2[] => [...LEFT.filter((_, i) => i % 5 === 0), ...[...RIGHT_].reverse().filter((_, i) => i % 5 === 0)].map(p => { const c = deep(p, k); return [.35 + (c[0] - .35) * q, 5 + (c[1] - 5) * q] })
  part('back', 'bare wood', loaf(FACE, ring(-3.4, .965), -3.62, -3.36, .08, { grain: 90 }))
  part('inside', 'plaster', loaf(FACE, ring(-1, .955), -3.3, -1.15, .02))
  part('crown', 'bare wood', plank([-3.2, 10.08, -1.75], [3.16, 10.08, -1.75], 3.3, .56, UP, { seed: 'crown', n: 1, m: 1 }))
  part('floor', 'bare wood', plank([-3.4, .84, -1.8], [2.1, .94, -1.8], 3.1, .24, UP, { seed: 'floor' })); part('floor-right', 'bare wood', plank([2.0, .93, -2.25], [4.7, .98, -2.25], 2.2, .24, UP, { seed: 'floor2' }))
}

// ------------------------------------------------------------------ 3. the front: upright planks that fan out like a skirt, with holes for loudspeaker, dial, window and door
interface Hole { x: number; y: number; r: number; half?: boolean }
const SPEAKER = { x: -1.08, y: 4.06, r: 2.22 }, DIAL = { x: .24, y: 7.36, r: 2.5 }, PORT = { x: 2.56, y: 5.62, r: .8 }, DOOR = { x: 3.42, y: 1.5, r: 1.18 }
const HOLES: Hole[] = [{ ...SPEAKER, r: 1.98 }, { ...DIAL, r: 2.26, half: true }, { ...PORT, r: .66 }, { ...DOOR, r: 1.12 }]
/** fewer corners where the line is straight anyway */
function lean(l: V2[], tol: number): V2[] { if (l.length < 3) return l; const a = l[0], b = l[l.length - 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let m = 0, k = 0; l.forEach((p, i) => { const q = Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / d; if (q > m) { m = q; k = i } }); return m <= tol ? [a, b] : [...lean(l.slice(0, k + 1), tol).slice(0, -1), ...lean(l.slice(k), tol)] }
/** A flat painted shape that looks at the reader: no thickness and no line of its own. Its paper is measured from its middle (or from c), because whatever shines is palest there. */
function flat(pts: V2[], z: number, k: V2 = [1, 1], c: V2 = [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length]): Shape {
  const S = new Shape(), t = (p: V2): V2 => [(p[0] - c[0]) * k[0], (p[1] - c[1]) * k[1]]; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; S.tri([c[0], c[1], z], [p[0], p[1], z], [q[0], q[1], z], [0, 0], t(p), t(q), 0, Z) }); return S }
/** a brush stroke that looks at the reader: a wire, a line. w: how wide, at t = 0..1. (Its paper is tiny, so a wire that shines is pale all along.) Painted shapes lie at most 5 cm in front of each other, then none throws a shadow on the next. */
function stroke(l: V2[], w: (t: number) => number, z: number): Shape {
  const S = new Shape(), N = l.length - 1, e = l.map((p, i): [V2, V2] => { const a = l[Math.max(0, i - 1)], b = l[Math.min(N, i + 1)], x = b[0] - a[0], y = b[1] - a[1], d = Math.hypot(x, y) || 1, h = w(i / N) / 2; return [[p[0] - y / d * h, p[1] + x / d * h], [p[0] + y / d * h, p[1] - x / d * h]] }); let u = 0
  for (let i = 0; i < N; i++) { const [a, b] = e[i], [c, d] = e[i + 1], q = Math.hypot(l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]) * .002; S.quad([a[0], a[1], z], [b[0], b[1], z], [d[0], d[1], z], [c[0], c[1], z], [u, .0005], [u, -.0005], [u + q, -.0005], [u + q, .0005], 0, Z); u += q } return S }
/** every board of the front: how far it goes to the left and right at a height, and the way from the drawing to its place */
const BOARDS = new Map<string, { rows: [number, number, number][]; put: (p: V3) => V3 }>()
/** one row of boards. fr: where the joints are, 0 = left edge, 1 = right edge; bow: how far each joint bends sideways; crack: one joint that has opened */
function front(name: string, fr: number[], bow: number[], y0: number, y1: number, crack?: { i: number; y: number; wide: number }) {
  const d = dice(name), open = (i: number, y: number) => .02 + (crack?.i === i ? crack.wide * Math.exp(-(((y - crack.y) / .75) ** 2)) : 0)
  const edges = fr.map((f, i) => { const w = wave(name + i), inn = i === 0 ? .2 : i === fr.length - 1 ? -.2 : 0; return (y: number) => mix(L.x(y), R.x(y), f) + inn + (inn ? 0 : bow[i] * Math.sin(clamp((y - y0) / (y1 - y0)) * Math.PI) + .03 * w(y * .6)) })
  for (let k = 0; k + 1 < fr.length; k++) {
    const runs: [number, number, number][][] = []; let run: [number, number, number][] = []; const lo = y0 + d.s(.07), hi = y1 + d.s(.07)
    for (let i = 0, n = Math.round((hi - lo) / .07); i <= n; i++) {
      const y = mix(lo, hi, i / n); let a = edges[k](y) + open(k, y), b = edges[k + 1](y) - open(k + 1, y)
      for (const h of HOLES) { const q = h.r * h.r - (y - h.y) ** 2; if (q <= 0 || (h.half && y < h.y - .3)) continue; const w = Math.sqrt(q), l = h.x - w, r = h.x + w; if (r <= a || l >= b) continue; if (l - a >= b - r) b = Math.max(a, l); else a = Math.min(b, r) }
      if (b - a > .1) run.push([y, a, b]); else if (run.length) { runs.push(run); run = [] }
    }
    if (run.length) runs.push(run)
    runs.filter(r => r[r.length - 1][0] - r[0][0] > .2).forEach((r, j) => {
      const pts = [...lean(r.map(([y, , b]): V2 => [b, y]), .014), ...lean(r.map(([y, a]): V2 => [a, y]), .014).reverse()], cy = (r[0][0] + r[r.length - 1][0]) / 2, cx = (r[0][1] + r[0][2]) / 2, z = .05 + d.s(.045) + .1 * hip(cy)
      const put = chain(shift([-cx, -cy, 0]), turnX(d.s(.6) - Math.atan(.1 * hip(cy) * -2 * (cy - 2.1) / 2.25) / DEG), turnY(d.s(1.8)), shift([cx, cy, z])), n = name + k + (runs.length > 1 ? 'abc'[j] : '')
      BOARDS.set(n, { rows: r, put }); const S = loaf(FACE, pts, -.24, 0, .055, { grain: 90 })
      part(n, 'painted plank', moved(S, put))
    })
  }
}
front('low', [0, .17, .35, .53, .7, .86, 1], [0, .06, -.06, .08, .12, .08, 0], 1.21, 7.24)
front('high', [0, .21, .42, .61, .81, 1], [0, .06, -.05, .05, -.05, 0], 7.3, 10.4)

// ------------------------------------------------------------------ 4. the frame: fat bent beams, joined where the boat builders ran out of wood
function beam(name: string, r: Rail, a: number, b: number, w: number, o: WoodOpt & { z?: number; d?: number; inn?: number } = {}) {
  const n = o.n ?? 6; part(name, 'bare wood', wood(Array.from({ length: n + 1 }, (_, i): V3 => { const s = mix(a, b, i / n), p = r.at(s), q = r.out(s), k = o.inn ?? w * .42; return [p[0] - q[0] * k, p[1] - q[1] * k, (o.z ?? .1) + .11 * hip(p[1])] }), w, o.d ?? .6, Z, { seed: name, edge: .09, crooked: .035, chip: .06, belly: .03, ...o }))
}
beam('frame-left-low', L, L.up(1.04), L.up(5.05), .62, { wide: t => 1.08 - .16 * t + .05 * Math.sin(t * 9), nicks: [[.62, -1, .1, .16]] })
beam('frame-left-high', L, L.up(4.95), L.all - .1, .56, { z: .07, n: 8, wide: t => 1 + .08 * Math.sin(t * 6 + 1), nicks: [[.3, 1, .06, .2], [.72, 1, .04, .1]] })
beam('frame-right-low', R, R.up(1.17), R.up(3.6), .66, { z: .08, wide: t => 1.06 - .12 * t, nicks: [[.3, 1, .08, .2]] })
beam('frame-right-high', R, R.up(3.45), R.up(8.3), .56, { z: .06, n: 7, wide: t => 1.02 + .07 * Math.sin(t * 7 + 2), nicks: [[.7, 1, .09, .12]] })
// a board down each corner covers the cut ends of the planks at the sides, as on a real clapboard house
beam('corner-left', L, L.up(1.12), L.all - .1, .3, { z: -.05, d: .2, inn: -.09, n: 10 }); beam('corner-right', R, R.up(1.25), R.all - .1, .3, { z: -.05, d: .2, inn: -.09, n: 10 })
beam('frame-right-shoulder', R, R.up(8.18), R.all - .1, .58, { z: .07, n: 4, wide: t => 1.04 - .06 * t })
/** an iron cuff bent round a beam, with two fat bolts */
function cuff(name: string, r: Rail, y: number, w: number, z: number, h = .34, tilt = 0) {
  const s = r.up(y), p = r.at(s), q = r.out(s), k = .26, c: V3 = [p[0] - q[0] * k, p[1] - q[1] * k, z], x: V3 = norm([Math.abs(q[0]), Math.sign(q[0]) * q[1] + tilt, 0]), a = w / 2 + .03
  const l: V2[] = [[-a, -.45], [-a, .2], [-a + .09, .33], [a - .09, .33], [a, .2], [a, -.45]], n: V2[] = [[-1, 0], [-1, .15], [-.4, 1], [.4, 1], [1, .15], [1, 0]]
  part(name, 'iron', wood(l.map(([u, v]) => add(add(c, mul(x, u)), [0, 0, v])), h, .06, t => { const i = Math.min(5, Math.round(t * 5)); return add(mul(x, n[i][0]), [0, 0, n[i][1]]) }, { seed: name, edge: .02, crooked: .012, chip: 0, m: 1 }), { crease: 50 })
}
cuff('cuff-right-high', R, 8.24, .58, .06, .3)
// the cornice and the plinth are wider than the box: that is what makes it a piece of furniture, also in pure black
part('cornice', 'bare wood', wood([[-3.7, 10.23, .12], [-2.1, 10.2, .14], [-.2, 10.18, .13], [1.8, 10.2, .14], [3.74, 10.25, .12]], .44, .66, Z, { seed: 'ft', edge: .1, crooked: .022, chip: .07, m: 3, nicks: [[.62, 1, .06, .07]] }))
part('cornice-left', 'bare wood', wood([[-3.52, 10.21, -.16], [-3.5, 10.19, -1.9], [-3.36, 10.2, -3.56]], .42, .36, [-1, 0, 0], { seed: 'cl', edge: .09, crooked: .02, chip: .05 })); part('cornice-right', 'bare wood', wood([[3.55, 10.23, -.16], [3.53, 10.2, -1.9], [3.38, 10.2, -3.56]], .42, .36, [1, 0, 0], { seed: 'cr', edge: .09, crooked: .02, chip: .05 }))
part('plinth', 'bare wood', wood([[-3.98, .87, .12], [-2.4, .85, .15], [-.9, .88, .15], [.4, .91, .15], [2.07, .95, .12]], .48, .72, Z, { seed: 'foot', edge: .1, crooked: .025, chip: .07, m: 3, nicks: [[.62, 1, .06, .1]] })); part('plinth-corner', 'bare wood', wood([[4.62, 1.0, .1], [5.38, 1.02, .1]], .46, .66, Z, { seed: 'foot2', edge: .1, crooked: .02, chip: .05 }))
part('plinth-left', 'bare wood', wood([[-3.76, .87, -.2], [-3.8, .86, -1.9], [-3.6, .88, -3.6]], .46, .36, [-1, 0, 0], { seed: 'pl', edge: .09, crooked: .02, chip: .06 })); part('plinth-right', 'bare wood', wood([[5.14, 1.02, -.2], [5.16, 1.0, -1.9], [4.88, 1.0, -3.6]], .46, .36, [1, 0, 0], { seed: 'pr', edge: .09, crooked: .02, chip: .06 }))

// ------------------------------------------------------------------ 5. the loudspeaker: a wheel rim of bent wood, a deep cloth cone, and a sun that rises in front of it
/** a ring made of bent pieces like a wheel, seen from the front. Angles in degrees, 0 = up, clockwise */
function rim(name: string, mat: Mat, c: { x: number; y: number }, r: number, joints: number[], w: number, z0: number, z1: number, o: WoodOpt & { open?: boolean } = {}) {
  const d = dice(name), N = o.open ? joints.length - 1 : joints.length
  for (let k = 0; k < N; k++) {
    const a = joints[k], b = joints[(k + 1) % joints.length] + (k + 1 >= joints.length ? 360 : 0), n = Math.max(3, Math.round((b - a) / 14)), rr = r + d.s(w * .06), ww = w * (1 + d.s(.07)), lift = d.s(.03), slip = d.s(w * .05) * Math.min(1, r / 2)
    part(name + k, mat, wood(Array.from({ length: n + 1 }, (_, i): V3 => { const t = i / n, q = mix(a - .6, b + .6, t) * DEG, R = rr + slip * (t - .5) * 2; return [c.x + Math.sin(q) * R, c.y + Math.cos(q) * R, (z0 + z1) / 2 + lift] }), ww, z1 - z0, Z, { seed: name + k, edge: w * .17, crooked: .018, chip: .035, belly: .02, ...o }))
  }
}
/** a round thing turned on a lathe, lying with its axis to the reader; rings are [r, z] */
const dish = (rings: V2[], n: number, c: { x: number; y: number }, z = 0, turn = 0) => moved(lathe(rings, n, turn), chain(turnX(90), shift([c.x, c.y, z])))
{
  // two of three fresh pairs of eyes saw a wagon wheel in the first one: so few joints, short rays, and the cone with its rings stays in sight
  const S = SPEAKER; rim('speaker-rim', 'bare wood', S, 2.03, [-38, 62, 158, 236], .5, .02, .63)
  part('speaker-lip', 'brass', dish([[1.8, .1], [1.81, .36], [1.74, .45], [1.66, .4], [1.64, .2]], 30, S), { twoSided: true })
  part('speaker-roll', 'cloth', dish([[1.7, .08], [1.68, .2], [1.6, .28], [1.5, .26], [1.42, .15], [1.4, .06]], 28, S), { twoSided: true })
  /** lays the gold diamonds of the own sheet over a piece, as seen from the front. The pattern repeats every .3125 m, so every triangle takes the nearest copy that fits on the sheet */
  // the cloth is one picture: the sky of a sunrise, brightest round the sun, painted for the whole disc (own sheet, 80 dots to the metre as everywhere). It glows when the radio plays
  const sky = (P: Shape) => { const [x, y, w, h] = ON.cloth, k = w / 2.9; P.p.forEach((p, i) => { P.uv[i] = [x + w / 2 + (p[0] - S.x) * k, y + h / 2 - (p[1] - S.y) * k] }); return P }
  own.add('speaker-cone'); part('speaker-cone', 'cloth', sky(dish([[1.44, .08], [1.27, -.07], [1.21, -.05], [1.05, -.2], [.99, -.18], [.83, -.34], [.77, -.32], [.6, -.52], [.56, -.38], [.42, -.22], [.22, -.13], [0, -.1]], 30, S)), { twoSided: true, crease: 26 })
  // a sunrise over the sea, sawn out of wood as on grandmother's radio: two waves, half a sun, and rays up to the ring, cut by hand, none like its neighbour. Between them you look into the cone
  const y0 = S.y - .86, px = S.x + .06, d = dice('sun'), disc = (r: number, a0: number, a1: number, n: number, x = px, y = y0): V2[] => Array.from({ length: n + 1 }, (_, i) => { const a = mix(a0, a1, i / n) * DEG; return [x + Math.sin(a) * r, y + Math.cos(a) * r] })
  part('sun', 'bare wood', loaf(FACE, disc(.82, -104, 104, 16), .14, .5, .12, { steps: 3 }))
  for (const [i, deg] of [-79, -54, -27, -1, 25, 53, 78].entries()) {
    const a = (deg + d.s(1.5)) * DEG, ux = Math.sin(a), uy = Math.cos(a), z = .3 + d.s(.03), q = (px - S.x) * ux + (y0 - S.y) * uy, far = -q + Math.sqrt(q * q - (px - S.x) ** 2 - (y0 - S.y) ** 2 + 1.77 ** 2), bend = d.s(.05), w = .4 + d.s(.05)
    part('ray' + i, 'bare wood', plank([px + ux * .78, y0 + uy * .78, z], [px + ux * far, y0 + uy * far, z + .02], w, .22, Z, { seed: 'ray' + i, n: 4, edge: .06, wide: t => .42 + .72 * t, crooked: .014, chip: .02, belly: .03, twist: d.s(4), bow: t => [uy * bend * Math.sin(t * Math.PI), -ux * bend * Math.sin(t * Math.PI), 0] }))
  }
  for (const [i, y, z, shiftX] of [[0, S.y - .84, .3, .0], [1, S.y - 1.1, .48, .29]] as [number, number, number, number][]) {
    const half = Math.sqrt(1.8 ** 2 - (S.y - y) ** 2), crest: V2[] = []; for (let k = 0; k <= 30; k++) { const x = mix(-half, half, k / 30), c = ((x + 9 + shiftX) / .62) % 1; crest.push([S.x + x, y - .03 + .17 * (1 - Math.sin(clamp(c < .62 ? c / .62 : (1 - c) / .38) * Math.PI / 2)) * (1 + .3 * Math.sin(x * 2.3 + i))]) }
    const e = Math.acos((y - S.y) / 1.8) / DEG; part('wave' + i, 'bare wood', loaf(FACE, [...crest, ...disc(1.8, e, 360 - e, 12, S.x, S.y).slice(1, -1)], z - .12, z + .1, .05, { steps: 1 }))
  }
}

// ------------------------------------------------------------------ 6. the dial: a half moon of glass behind an arch of bent wood, one long needle
{
  const D = DIAL; rim('dial-arch', 'bare wood', D, 2.27, [-91, -47, 6, 44, 91], .46, -.04, .36, { open: true })
  part('dial-lip', 'brass', moved(rod(Array.from({ length: 21 }, (_, i): V3 => { const a = (-90 + 9 * i) * DEG; return [D.x + Math.sin(a) * 2.03, D.y + Math.cos(a) * 2.03, .2] }), .075, 6), p => p))
  // the glass bulges like an old watch glass
  const half = (r: number, n = 16): V2[] => Array.from({ length: n + 1 }, (_, i) => { const a = (-90 + 180 * i / n) * DEG; return [D.x + Math.sin(a) * r, D.y + Math.cos(a) * r] })
  { const S = new Shape(), rs = [2.06, 1.7, 1.2, .56], bow = (r: number) => .1 + .15 * (1 - (r / 2.06) ** 2), P = (r: number, i: number): V3 => { const q = half(r)[i]; return [q[0], q[1], bow(r)] }, uv = (r: number, i: number): V2 => { const q = half(r)[i]; return [q[0] - D.x + 2.06, D.y + 2.06 - q[1]] } // flat, like a picture 4.12 wide and 2.06 high
    for (let k = 0; k + 1 < rs.length; k++) for (let i = 0; i < 16; i++) S.quad(P(rs[k], i), P(rs[k], i + 1), P(rs[k + 1], i + 1), P(rs[k + 1], i), uv(rs[k], i), uv(rs[k], i + 1), uv(rs[k + 1], i + 1), uv(rs[k + 1], i), 0, Z); part('dial-glass', 'glass', S, { ink: 0 }); own.add('dial-glass') }
  part('dial-moon', 'brass', loaf(FACE, half(.6, 12), .06, .34, .1, { steps: 3 })); part('dial-hub', 'brass', dish([[.26, .3], [.26, .4], [.21, .47], [.09, .51], [0, .52]], 12, { x: D.x, y: D.y + .16 }))
  const a = 28 * DEG; /* tuned to GRANDMA */ part('needle', 'iron', plank([D.x - Math.sin(a) * .1, D.y + .16 - Math.cos(a) * .1, .42], [D.x + Math.sin(a) * .74, D.y + .16 + Math.cos(a) * .74, .36], .21, .07, Z, { seed: 'needle', edge: .02, wide: t => 1.5 - 1.1 * t, chip: 0, n: 3 }))
}

// ------------------------------------------------------------------ 7. the long sill under the dial: one plank all the way across, a second one in front of it on the left. That is the high ledge.
const Y1 = 3.6, Y2 = 7.2, Y3 = 10.8, Y4 = 14.4
part('sill-back', 'bare wood', wood([[-5.18, Y2 - .185, .3], [-3.6, Y2 - .18, .31], [-1.7, Y2 - .185, .3], [.2, Y2 - .19, .31], [2.0, Y2 - .2, .3], [3.28, Y2 - .22, .28]], .86, .36, UP, { seed: 'sill1', edge: .07, keep: true, deep: t => .9 + .09 * Math.sin(t * 11), crooked: .02, chip: .07, m: 3, nicks: [[.93, -1, .12, .1]] }))
part('sill-front', 'bare wood', wood([[-5.27, Y2 - .18, 1.13], [-4.1, Y2 - .175, 1.12], [-2.8, Y2 - .18, 1.13], [-1.58, Y2 - .18, 1.1]], .76, .35, UP, { seed: 'sill2', edge: .08, keep: true, n: 6, deep: t => .93 + .09 * Math.sin(t * 9 + 1), crooked: .022, chip: .09, m: 3, nicks: [[.36, -1, .07, .12]] }))
part('sill-end', 'bare wood', wood([[-1.72, Y2 - .2, .92], [-.4, Y2 - .2, .9], [1.0, Y2 - .21, .88], [2.72, Y2 - .23, .84]], .34, .24, UP, { seed: 'sill3', edge: .06, crooked: .02, chip: .06 }))
/** a knee: a bent piece of tree that carries a ledge. a = foot on the wall, b = under the ledge, c = where it wants to bend to */
const knee = (name: string, a: V3, c: V3, b: V3, w: number, d: number, face: V3, o: WoodOpt = {}) => part(name, 'bare wood', wood(Array.from({ length: 6 }, (_, i): V3 => { const t = i / 5, u = 1 - t; return [0, 1, 2].map(k => u * u * a[k] + 2 * u * t * c[k] + t * t * b[k]) as V3 }), w, d, face, { seed: name, edge: .07, crooked: .025, chip: .05, ...o }))
knee('knee-left', [-3.62, 4.95, .3], [-3.72, 6.4, .3], [-4.98, 6.96, .3], .46, .5, Z, { wide: t => 1.25 - .45 * Math.sin(t * Math.PI) })

// ------------------------------------------------------------------ 8. five fat keys, one of them pushed in. That is the low ledge.
{
  const d = dice('keys'), x0 = 1.68, w = .705
  for (let i = 0; i < 5; i++) { const x = x0 + w * (i + .5), z1 = i === 2 ? 1.24 : 1.5 + d.s(.03), yaw = d.s(.014), sag = d.s(.014); // the letters on their ends are painted on: H E L L O, the first word every programmer lets a machine say
    part('key' + i, 'ivory', wood([[x - yaw, Y1 - .262, -.12], [x, Y1 - .258, .5], [x, Y1 - .26, 1.0], [x + yaw, Y1 - .265 + sag, z1]], w - .05, .53, UP, { seed: 'key' + i, edge: .075, crooked: .006, chip: .01, m: 4, belly: -.012 })) }
  part('key-tray', 'bare wood', wood([[1.52, 2.93, .5], [2.8, 2.89, .5], [4.0, 2.9, .51], [5.24, 2.95, .5]], 1.1, .32, UP, { seed: 'tray', edge: .08, crooked: .025, chip: .06, m: 3 }))
  part('key-cheek', 'bare wood', loaf(plane([1, 0, 0], 1.36), [[.1, 2.7], [.1, 3.72], [-1.12, 3.72], [-1.22, 3.62], [-1.22, 2.7]], 0, .24, .06, { grain: 0 }))
  // its name hangs over the door, on the same board as at every other house. The dial never says it: the third floor's answer hangs in front of that, and half a name is worse than none
  part('name-board', 'bare wood', plank([2.24, 2.765, 1.18], [5.12, 2.765, 1.18], .634, .14, Z, { n: 4, m: 3, seed: 'name-board', edge: .04, chip: .05, crooked: .012 })); for (const x of [2.62, 4.74]) part('name-nail' + (x > 3 ? 1 : 0), 'iron', bolt([x, 2.99, 1.25], Z, .034, .03, 7))
  part('key-strut', 'iron', rod(curve([[4.86, 1.9, .28], [5.02, 2.2, .3], [4.96, 2.55, .3], [5.12, 2.96, .32]], 4), .085, 7)); part('key-strut-foot', 'iron', bolt([4.84, 1.86, .4], [0, 0, 1], .15))
}

// ------------------------------------------------------------------ 9. the lid: thick boards along the street, a fat worn one in front. That is the roof.
{
  const d = dice('lid'), row = (name: string, x0: number, x1: number, z: number, w: number, t: number, o: WoodOpt = {}) => part(name, 'bare wood', wood([0, 1, 2, 3, 4].map((i): V3 => [mix(x0, x1, i / 4), Y3 - .032 - t / 2 + d.s(.006), z + d.s(.012)]), w, t, UP, { seed: name, edge: .08, crooked: .018, chip: .08, m: 3, ...o }))
  row('lid-front', -3.1, 3.12, 1.24, .56, .32, { edge: .1, nicks: [[.24, -1, .07, .06], [.71, -1, .05, .1]] }); row('lid-two', -3.22, 3.08, .64, .6, .32); row('lid-three', -3.12, 3.2, -.02, .7, .42); row('lid-four', -3.26, 3.1, -.78, .78, .4); row('lid-five', -3.14, 3.18, -1.64, .88, .42); row('lid-six', -3.22, 3.08, -2.58, .96, .4); row('lid-seven', -3.12, 3.12, -3.42, .7, .42)
  // a round moulding under it, and a knee out of the corner post on the side where nobody writes
  part('lid-neck', 'bare wood', wood([[-2.9, 10.22, .46], [-1.2, 10.3, .46], [.4, 10.27, .45], [3.0, 10.24, .45]], .42, .4, [0, .5, 1], { seed: 'neck', edge: .12, crooked: .02, chip: .05 }))
}

// ------------------------------------------------------------------ 10. grandmother's headphones: two cups, two steel bands, a leather pad. They sit crooked and slide forward over the forehead.
{
  /** the bands lean to the reader: the higher, the further out */
  const slope = (y: number) => clamp((y - 6) / 8.4) * 1.45, arch: V3[] = curve([[-5.38, 8.7, 0], [-5.8, 10.4, 0], [-5.5, 11.9, 0], [-3.95, 13.42, 0], [-1.4, 14.0, 0], [1.3, 13.99, 0], [3.84, 13.38, 0], [5.5, 11.8, 0], [5.92, 10.5, 0], [5.44, 8.7, 0], [5.4, 7.1, 0]], 4)
  for (const [k, z] of [['front', -.98], ['back', -2.34]] as [string, number][]) part('band-' + k, 'iron', cord(arch.map(([x, y]): V3 => [x, y, z + slope(y)]), t => .19 + .05 * Math.sin(t * Math.PI), { sides: 8, seed: k }))
  for (const [k, x, y, b] of [['a', -5.42, 8.98, -.98], ['b', -5.42, 8.98, -2.34], ['c', 5.4, 7.44, -.98], ['d', 5.4, 7.44, -2.34]] as [string, number, number, number][]) part('collar-' + k, 'brass', moved(lathe([[.24, -.2], [.31, -.16], [.32, .04], [.29, .1], [.24, .12]], 10), chain(turnZ(x < 0 ? 10 : -2), shift([x, y, b + slope(y)]))))
  // the pad: three leather pillows, sewn round the bands like sleeves, so every end is one clean fat edge. The middle one is broad and level, because people stand on it
  { const line = arch.map(([x, y]): V2 => [x, y]), mid = (x: number) => { for (let i = 1; i < line.length; i++) if (line[i][0] >= x && line[i - 1][0] < x && line[i][1] > 13) return mix(line[i - 1][1], line[i][1], (x - line[i - 1][0]) / (line[i][0] - line[i - 1][0])); return 14 }
    const pillow = (name: string, a: number, b: number, st: [number, number][]) => { const l = Math.abs(b - a), q = [0, .045, .13, .3, .55, .8, 1].map(t => t * l / 2), ds = [...q, ...q.slice(0, -1).map(v => l - v).reverse()], k = [.84, .95, 1.0], at = (x: number) => { for (let i = 1; i < st.length; i++) if (Math.abs(x) <= st[i][0]) return mix(st[i - 1][1], st[i][1], smooth(st[i - 1][0], st[i][0], Math.abs(x))); return st[st.length - 1][1] }
      part(name, 'leather', stuffed(ds.map((v, i) => { const x = mix(a, b, v / l), g = k[Math.min(i, ds.length - 1 - i)] ?? 1, level = Math.abs(x) < 1.02, top = level ? Y4 - .004 - (1 - g) * .06 : mid(x) + .3 * g, low = level ? 13.79 + (1 - g) * .3 : mid(x) - .3 * g, z1 = at(x) - (1 - g) * .5, z0 = -1.3 + (1 - g) * .3, e = .05; return { c: [x, (top + low) / 2, (z1 + z0) / 2] as V3, w: (z1 - z0) / 2, h: (top - low) / 2, side: Z, up: level ? UP : norm([-(mid(x + e) - mid(x - e)) / (2 * e), 1, 0]) } }), 14, [.3, .6]), { crease: 60 }) }
    pillow('pad0', -2.5, -1.0, [[1, 1.34], [1.5, 1.0], [2.0, .78], [2.5, .74]]); pillow('pad1', -1.0, 1.0, [[0, 1.5], [1, 1.5]]); pillow('pad2', 1.0, 2.5, [[1, 1.34], [1.5, 1.0], [2.0, .78], [2.5, .74]]) }
  // the box has ears: two round pegs in its sides. The cups sit on them, with sky all round
  for (const [n, x, y, side, tip, r] of [['left', -4.36, 8.86, -1, 7, 1.58], ['right', 4.38, 7.1, 1, -7, 1.58]] as [string, number, number, -1 | 1, number, number][]) {
    const put = chain(turnZ(-90 * side + tip), turnY(side * 9), shift([x, y, -1.62])), m = (S: Shape) => moved(S, put)
    part('ear-' + n, 'bare wood', moved(lathe([[.78, -.1], [.8, .06], [.7, .14], [.56, .18], [.54, .72]], 16), chain(turnZ(-90 * side), shift([side * 3.5, y - .04, -1.62]))))
    part('cushion-' + n, 'leather', m(lathe([[r * .52, .1], [r * .56, -.12], [r * .84, -.2], [r * .98, -.06], [r * 1.02, .14], [r * .98, .32], [r * .88, .42]], 28, 6)))
    part('cup-' + n, 'iron', m(lathe([[r * .84, .36], [r * .95, .42], [r * .97, .56], [r * .96, .8], [r * .9, .92], [r * .74, 1.01], [r * .72, 1.06], [r * .56, 1.12], [r * .3, 1.17], [0, 1.18]], 28)))
    part('cup-cloth-' + n, 'cloth', m(lathe([[0, .3], [r * .9, .34]], 14))) // through the hole in the cushion you look at it and not through the shell at the sky
    part('cup-ring-' + n, 'brass', m(lathe([[r * .95, .58], [r * 1.02, .6], [r * 1.02, .71], [r * .95, .73]], 28)))
    // the fork that holds the cup, and the block where the bands go in
    const f = (a: number): V3 => put([Math.cos(a) * r * 1.13, .65, Math.sin(a) * r * 1.13]); part('fork-' + n, 'iron', cord(Array.from({ length: 13 }, (_, i) => f((side < 0 ? 180 : 0) * DEG + (-90 + 15 * i) * DEG)), .1, { sides: 6 }))
    for (const [q, a] of [['a', -90], ['b', 90]] as [string, number][]) part('fork-' + n + '-bolt-' + q, 'brass', bolt(put([0, .65, Math.sin(a * DEG) * r * 1.16]), norm(sub(put([0, .65, Math.sin(a * DEG) * 9]), put([0, .65, 0]))), .2))
  }
}

// ------------------------------------------------------------------ 11. the idea above its head: a bulb as big as an armchair, on a spring, so that it wobbles when it comes
{
  const at: V3 = [0, 15.36, -.62], f = chain(turnZ(4), shift(at)), m = (S: Shape) => moved(S, f)
  part('bulb-foot', 'brass', moved(lathe([[.42, 0], [.42, .07], [.3, .13], [.2, .15]], 14), shift([0, Y4 - .06, at[2]]))); part('bulb-spring', 'iron', coil([0, Y4 + .04, at[2]], [-.02, 15.4, at[2]], .21, .045, 4.6, { per: 10 }))
  part('bulb-cup', 'brass', m(lathe([[0, -.02], [.2, .0], [.33, .1], [.39, .13], [.34, .19], [.4, .25], [.35, .31], [.41, .37], [.36, .43], [.42, .5], [.38, .56]], 18, 0)))
  part('bulb-stem', 'porcelain', m(lathe([[.15, .5], [.12, .8], [.05, .94], [0, .96]], 8)))
  // two holders and a curly wire, painted: first a fat stroke in burnt orange, on it a thin pale one
  { const n = 40, curl = Array.from({ length: n + 1 }, (_, i): V2 => { const t = i / n, a = t * 3 * TAU - Math.PI / 2; return [mix(-.27, .27, t) + Math.cos(a) * .085, 1.5 + .09 * Math.sin(t * Math.PI) + Math.sin(a) * .1] }), arm = (x: number): V2[] => [[x * .16, .88], [x * .6, 1.16], [x, 1.42]]
    const B = new Shape(), W = new Shape(); for (const x of [-.27, .27]) { B.add(stroke(arm(x), () => .06, -.035)) } B.add(stroke(curl, () => .076, -.03)); W.add(stroke(curl, t => .036 + .008 * Math.sin(t * 50), -.012)); part('bulb-wire-edge', 'brass', m(B)); part('bulb-wire', 'brass', m(W)) }
  part('bulb-fire', 'glass', m(flat(([[-.16, .7], [.16, .7], [.3, .82], [.46, 1.02], [.57, 1.26], [.6, 1.48], [.55, 1.7], [.4, 1.9], [.2, 2.01], [0, 2.03], [-.22, 2.0], [-.42, 1.88], [-.56, 1.69], [-.61, 1.46], [-.56, 1.24], [-.45, 1.0], [-.3, .81]] as V2[]), -.06, [1, 1], [0, 1.44])))
  part('bulb', 'clear glass', m(lathe([[.34, .52], [.38, .68], [.55, .9], [.74, 1.18], [.8, 1.46], [.74, 1.74], [.56, 1.97], [.32, 2.1], [.12, 2.15], [.08, 2.22], [0, 2.25]], 20, 0)))
}

// ------------------------------------------------------------------ 12. three valves on the lid. Sockets as high as a person, so that it is calm and dark behind a head; the glass begins above
function valve(name: string, x: number, z: number, r: number, h: number, tilt: number, sock: number): V3 {
  const f = chain(turnZ(tilt), shift([x, Y3 - .04, z])), m = (S: Shape) => moved(S, f), k = (t: number) => sock + h * t
  part(name + '-cup', 'brass', m(lathe([[r * 1.06, 0], [r * 1.12, .06], [r * 1.16, sock - .3], [r * 1.34, sock - .24], [r * 1.36, sock - .06], [r * 1.24, sock], [r * .9, sock - .06]], 16)))
  part(name + '-glass', 'clear glass', m(lathe([[r * .98, k(-.05)], [r, k(.06)], [r, k(.66)], [r * .94, k(.77)], [r * .74, k(.87)], [r * .42, k(.94)], [r * .17, k(.965)], [r * .12, k(1)], [0, k(1.02)]], 16)))
  // what glows in it is painted: a deep orange body, a pale one inside it, two dark posts with a little plate on top, and a wire that climbs up between them
  const blob = (w: number, t0: number, t1: number, s: number): V2[] => { const q = wave(name + s); return Array.from({ length: 18 }, (_, i): V2 => { const a = i / 18 * TAU, x = Math.sin(a), y = -Math.cos(a), n = 1 + .05 * q(i * .7); return [Math.sign(x) * Math.abs(x) ** .6 * w * r * n * (1 - .16 * y), k(mix(t0, t1, (Math.sign(y) * Math.abs(y) ** .7 * n + 1) / 2))] }) }
  part(name + '-fire', 'glass', m(flat(blob(.8, .0, .82, 1), -.05, [1.1, .7]))); part(name + '-core', 'glass', m(flat(blob(.5, .05, .62, 2), -.04, [.8, .5])))
  { const S = new Shape(); for (const x of [-.6, .6]) S.add(stroke([[x * r, k(.0)], [x * r * 1.02, k(.3)], [x * r * .98, k(.66)]], () => r * .1, -.03)); S.add(stroke([[-.74 * r, k(.655)], [0, k(.668)], [.74 * r, k(.655)]], t => r * (.09 + .05 * Math.sin(t * Math.PI)), -.028)); part(name + '-post', 'iron', m(S)) }
  { const n = 30, S = stroke(Array.from({ length: n + 1 }, (_, i): V2 => { const t = i / n; return [Math.sin(t * 3.5 * TAU) * r * .3 * Math.min(1, 6 * t + .1, 6 * (1 - t) + .1), k(.02 + .58 * t)] }), t => r * (.095 + .02 * Math.sin(t * 40)), -.014); part(name + '-heater', 'brass', m(S)) }
  part(name + '-cap', 'iron', m(lathe([[r * .24, k(.95)], [r * .26, k(1.05)], [r * .18, k(1.09)], [0, k(1.1)]], 10))); return f([0, k(1.09), 0]) }
{
  const a = valve('valve-one', -.52, -1.45, .57, 1.8, 2.5, 1.2), b = valve('valve-two', .96, -1.7, .47, 1.36, -4, 1.0), c = valve('valve-three', 1.98, -1.35, .37, 1.0, 5, .82)
  // one calm wire hangs from cap to cap (it was a coiled spring, and from the street that was only dark crumbs)
  const hop = (name: string, a: V3, b: V3, sag: number) => part(name, 'iron', cord(Array.from({ length: 11 }, (_, i): V3 => { const t = i / 10; return [mix(a[0], b[0], t), mix(a[1], b[1], t) - sag * 4 * t * (1 - t), mix(a[2], b[2], t)] }), .042, { sides: 6 }))
  hop('wire-one', a, b, .3); hop('wire-two', b, c, .2)
}

// ------------------------------------------------------------------ 13. the aerial: straight, pulled out as far as it goes, with a ball at the end. In black it is what says radio
{
  const a: V3 = [2.6, 10.8, -2.4], b: V3 = [6.1, 17.1, -1.9], p = (t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)], T = norm(sub(b, a))
  part('aerial-foot', 'brass', moved(lathe([[.5, 0], [.5, .16], [.36, .26], [.3, .46], [.16, .56], [0, .58]], 14), shift([a[0], a[1] - .04, a[2]])))
  for (const [i, [t0, t1, r]] of ([[.03, .38, .19], [.36, .63, .145], [.61, .83, .105], [.81, .98, .07]] as [number, number, number][]).entries()) part('aerial' + i, 'iron', cord([p(t0), p(mix(t0, t1, .5)), p(t1 - .012), p(t1 - .01), p(t1)], t => r * (t > .74 ? 1.22 : 1), { sides: 8 }))
  { // somebody tied a wind sock to it, striped cream and sea blue. It is the one thing up here that never keeps still: `sock` hangs in SOCK, wind lifts it, and a slow wave runs down it
    const c = p(.885), M: V3 = [c[0] - .3, c[1] - .02, c[2] + .16], d = norm([-.82, -.07, -.5]), X = norm(cross([0, 1, 0], d)), Y = cross(d, X), n = 14, long = 1.75, w = dice('sock'), fold = Array.from({ length: n }, () => w.s(.05)), mid = (t: number): V3 => add(mad(M, d, long * t), [0, -.34 * t * t, 0]), rad = (t: number) => mix(.29, .15, t) * (1 + .1 * Math.sin(t * 9))
    const cut = [0, .19, .39, .585, .79, 1], S = new Shape(), at = (t: number, j: number): V3 => { const a = j % n / n * TAU, r = rad(t) * (1 + (.3 + t) * fold[j % n] * (t < .02 ? 0 : 1)), q = t + (t > .02 && t < .98 ? .022 * Math.sin(j % n * 2.1 + t * 40) : t >= .98 ? .03 * Math.sin(j % n * 2.7) : 0); return add(mid(q), add(mul(X, Math.cos(a) * r), mul(Y, Math.sin(a) * r * (1 - .12 * t)))) }
    const paper = (k: number, f: number, j: number): V2 => { const u = (j % n) / n * 2, e = u > 1 ? 2 - u : u; return [ON.sock[0] + .015 + e * .34, ON.sock[1] + (k % 2 ? .012 : .332) + f * .265] }
    for (let k = 0; k < 5; k++) for (let h = 0; h < 2; h++) { const t0 = mix(cut[k], cut[k + 1], h / 2), t1 = mix(cut[k], cut[k + 1], (h + 1) / 2); for (let j = 0; j < n; j++) S.quad(at(t0, j), at(t0, j + 1), at(t1, j + 1), at(t1, j), paper(k, h / 2, j), paper(k, h / 2, j + 1 === n ? 0 : j + 1), paper(k, (h + 1) / 2, j + 1 === n ? 0 : j + 1), paper(k, (h + 1) / 2, j), 0, sub(mul(add(at(t0, j), at(t1, j + 1)), .5), mid((t0 + t1) / 2))) }
    own.add('sock'); part('sock', 'cloth', S, { twoSided: true }); part('sock-hoop', 'iron', cord(Array.from({ length: 15 }, (_, j) => at(0, j)), .035, { sides: 5 }))
    // tied on with rope: five tight turns round the rod, and two short ends to the hoop
    const b0 = p(.862), b1 = p(.905), tie = new Shape(); tie.add(coil(b0, b1, .1, .036, 5, { per: 7, sides: 4 })); for (const [e, j] of [[b1, 3.5], [b0, 10.5]] as [V3, number][]) { const h = mul(add(at(0, Math.floor(j)), at(0, Math.ceil(j))), .5); tie.add(cord([add(e, [-.06, 0, .06]), add(mul(add(e, h), .5), [0, -.02, 0]), h], .028, { sides: 4 })) } part('sock-rope', 'rope', tie) }
  part('aerial-tip', 'brass', moved(lathe([[0, -.21], [.12, -.18], [.21, -.05], [.21, .06], [.12, .18], [0, .21]], 10), chain(turnZ(-Math.atan2(T[0], T[1]) / DEG), shift(p(1.0)))))
}
if (OLD_ANIMALS) { // a fat gull stands on the headphones and stares at the bulb
  const g: V3 = [-3.02, 14.02, .3], G = chain(turnY(180), turnZ(7), turnY(18), shift([g[0], g[1], g[2]])), m = (S: Shape) => moved(S, G)
  part('gull-body', 'feather', m(moved(lathe([[0, -.56], [.15, -.49], [.33, -.25], [.4, .04], [.35, .3], [.19, .5], [0, .56]], 11), chain(turnZ(62), shift([0, .62, 0])))))
  part('gull-head', 'feather', m(moved(lathe([[0, -.23], [.16, -.17], [.23, 0], [.18, .15], [0, .23]], 9), shift([-.5, 1.06, 0])))); part('gull-beak', 'bare wood', m(moved(lathe([[.09, -.05], [.09, .12], [.05, .33], [0, .4]], 6), chain(([x, y, c]) => [x - (y > .3 ? .05 : 0), y, c], turnZ(97), shift([-.66, 1.02, 0])))))
  for (const [name, r, d] of [['gull-eye', .105, .235], ['gull-pupil', .055, .252]] as [string, number, number][]) for (const z of [-1, 1]) part(name + (z > 0 ? 1 : 0), 'feather', m(moved(lathe([[r, -.05], [r * .92, .01], [0, .02]], 9), chain(turnX(90 * z), shift([-.55 - (r < .06 ? .025 : 0), 1.08, z * d]))))) // it has heard this programme before
  for (const z of [-1, 1]) part('gull-lid' + (z > 0 ? 1 : 0), 'feather', m(loaf(FACE, [[-.69, 1.115], [-.41, 1.15], [-.42, 1.21], [-.67, 1.19]], z * .2 - .035, z * .2 + .035, .01, { steps: 1 })))
  for (const z of [-1, 1]) part('gull-wing' + (z > 0 ? 1 : 0), 'feather', m(moved(lathe([[0, -.46], [.15, -.37], [.23, -.06], [.2, .26], [.08, .56], [0, .72]], 8), ([x, y, c]) => chain(turnZ(-104), shift([.16, .68, z * .35]))([x, y, c * .35])))); part('gull-tail', 'feather', m(plank([.42, .44, 0], [.95, .3, 0], .26, .08, UP, { seed: 'tail', edge: .02, chip: 0, n: 1, m: 1 })))
  for (const z of [-.12, .12]) part('gull-leg' + (z > 0 ? 1 : 0), 'bare wood', m(rod([[.02, .3, z], [-.02, .02, z * .8]], .04, 4)))
}

// ------------------------------------------------------------------ 14. the door is the big knob: a round door of blue planks in a ribbed brass rim, with a ring to pull it. It stands open, and you see right into the hall
{
  const D = DOOR; rim('door-ring', 'bare wood', D, 1.19, [20, 118, 205, 300], .25, .0, .38, { n: 5 }); part('door-sleeve', 'bare wood', dish([[1.075, -.5], [1.075, .1], [1.1, .3]], 22, D), { twoSided: true })
  { // the hall. Everything in it is painted on flat shapes, one close in front of the other: a bright wall, dark panels below, a rail with a coat and an umbrella, and a pair of boots
    const Zw = -.68, UX = 3.2, CX = 2.87, at = (z: number, x = 0, y = 0) => (S: Shape) => moved(S, shift([x, y, Zw + z])), quad = (x0: number, y0: number, x1: number, y1: number, z: number): Shape => { const S = new Shape(), t = (x: number, y: number): V2 => [y, x]; S.quad([x0, y0, Zw + z], [x1, y0, Zw + z], [x1, y1, Zw + z], [x0, y1, Zw + z], t(x0, y0), t(x1, y0), t(x1, y1), t(x0, y1), 0, Z); return S }
    part('hall-wall', 'glass', quad(2.1, .56, 4.1, 2.9, 0)); part('hall-panel', 'bare wood', quad(2.1, .5, 4.3, 1.1, .02)); { const S = new Shape(); S.quad([2.2, .55, Zw], [2.2, .55, -.1], [4.3, .55, -.1], [4.3, .55, Zw], [0, 1], [0, 0], [2.3, 0], [2.3, 1], 0, UP); part('hall-floor', 'bare wood', S) }
    part('hall-rail', 'bare wood', quad(1.95, 2.2, 4.3, 2.32, .02)); { const S = quad(1.95, 1.08, 4.3, 1.15, .035); part('hall-ledge', 'bare wood', S) }
    // the umbrella hangs by its handle, closed
    const U = at(.05, UX, 2.2), stick = (l: V2[], w: number, z: number) => at(z, UX, 2.2)(stroke(l, () => w, 0))
    part('hall-umbrella', 'cloth', U(flat([[-.035, -.3], [.035, -.3], [.075, -.42], [.066, -.7], [.022, -1.04], [-.022, -1.04], [-.07, -.7], [-.078, -.42]], 0)))
    { const S = new Shape(); S.add(stick([[.09, -.06], [.075, .0], [.03, .035], [-.015, .01], [-.022, -.06], [-.004, -.18], [0, -.32]], .036, .056)); S.add(stick([[0, -1.03], [0, -1.12]], .022, .056)); part('hall-umbrella-stick', 'bare wood', S) }
    { const S = new Shape(); for (const l of [[[-.028, -.33], [-.022, -.7], [-.004, -1.0]], [[.03, -.34], [.028, -.7], [.008, -1.0]]] as V2[][]) S.add(stick(l, .014, .06)); S.add(stick([[-.075, -.52], [0, -.55], [.074, -.51]], .03, .064)); part('hall-umbrella-lines', 'cloth', S) }
    // the coat hangs by its collar, its arms down
    const K = (l: V2[]): V2[] => l.map(([x, y]) => [x * .86, y * .92]), C = at(.06, CX, 2.2), line = (l: V2[], w: number, z = .068) => at(z, CX, 2.2)(stroke(K(l), t => w * (.55 + .45 * Math.sin(Math.PI * clamp(t * .9 + .08))), 0))
    part('hall-coat', 'cloth', C(flat(K([[-.05, -.03], [.05, -.03], [.1, -.07], [.2, -.13], [.25, -.24], [.29, -.56], [.27, -.76], [.19, -.76], [.17, -.6], [.2, -1.08], [.02, -1.12], [-.2, -1.09], [-.16, -.6], [-.18, -.77], [-.27, -.76], [-.285, -.55], [-.245, -.24], [-.2, -.13], [-.1, -.07]]), 0, [1, 1], [0, -.4])))
    { const S = new Shape(); S.add(line([[-.145, -.28], [-.165, -.5], [-.16, -.66]], .02)); S.add(line([[.145, -.28], [.16, -.5], [.165, -.66]], .02)); S.add(line([[.0, -.2], [.012, -.6], [.005, -1.1]], .018)); S.add(line([[-.085, -.06], [-.05, -.16], [.0, -.23]], .026)); S.add(line([[.085, -.06], [.05, -.16], [.0, -.23]], .026)); S.add(line([[-.14, -.68], [-.06, -.7]], .02)); S.add(line([[.06, -.7], [.14, -.68]], .02)); S.add(line([[-.09, -.85], [-.11, -1.06]], .014)); part('hall-coat-lines', 'cloth', S) }
    { const S = new Shape(); S.add(line([[-.2, -.17], [-.225, -.4], [-.23, -.7]], .035)); S.add(line([[.07, -.3], [.09, -.6], [.1, -1.04]], .05)); part('hall-coat-light', 'cloth', S) }
    { const S = new Shape(); for (const y of [-.34, -.5, -.66]) S.add(at(.075, CX, 2.2)(flat([[.03, y - .018], [.055, y - .008], [.055, y + .014], [.034, y + .022], [.016, y + .004]], 0))); part('hall-buttons', 'ivory', S) }
    // the boots
    const boot = (x: number, y: number, z: number) => { const B = at(z, x, y); part('hall-boot' + (x > 3 ? 1 : 0), 'leather', B(flat([[-.2, 0], [.1, 0], [.105, .1], [.1, .37], [-.045, .38], [-.05, .17], [-.12, .13], [-.2, .09]], 0, [1, 1], [.02, .1]))); const S = new Shape(); S.add(stroke([[-.215, .012], [-.05, .016], [.112, .012]], () => .036, 0)); S.add(stroke([[-.052, .325], [.03, .335], [.105, .32]], () => .02, 0)); part('hall-boot-line' + (x > 3 ? 1 : 0), 'leather', at(z + .008, x, y)(S)); part('hall-boot-light' + (x > 3 ? 1 : 0), 'leather', at(z + .008, x, y)(stroke([[-.15, .085], [-.06, .11], [-.01, .16], [-.008, .29]], t => .02 + .012 * Math.sin(t * 3), 0))) }
    boot(3.14, .56, .36); boot(2.94, .54, .42) }
  // the drum has fat ribs for the fingers, the face is sunk a little, the bar goes across with a nose that points
  const n = 48, rib = (i: number, j: number): V2 => [j >= 1 && j <= 3 ? (i % 4 < 2 ? .03 : -.045) : 0, 0], swing = chain(shift([-1.02, 0, 0]), turnY(43), shift([D.x + 1.02, D.y, -.4])), hang = (S: Shape) => moved(S, swing)
  part('door-knob', 'brass', hang(moved(lathe([[.88, .0], [.99, .02], [1.0, .05], [1.0, .2], [.96, .3], [.89, .35], [.82, .34], [.79, .28], [.79, .1]], n, 0, 0, 0, { wob: rib }), turnX(90))), { crease: 36 })
  { const cut = [-.8, -.44, -.03, .38, .8], face = chain(shift([0, 0, .285]), swing)
    for (let k = 0; k < 4; k++) { const rows: [number, number, number][] = []; for (let i = 0; i <= 32; i++) { const y = -.8 + i * .05, w = Math.sqrt(Math.max(0, .8 * .8 - y * y)), a = Math.max(cut[k] + .014, -w), b = Math.min(cut[k + 1] - .014, w); if (b - a > .04) rows.push([y, a, b]) }
      const pts = [...lean(rows.map(([y, , b]): V2 => [b, y]), .012), ...lean(rows.map(([y, a]): V2 => [a, y]), .012).reverse()]; BOARDS.set('door-plank' + k, { rows, put: face }); part('door-plank' + k, 'painted plank', moved(loaf(FACE, pts, -.16, 0, .035, { grain: 90, steps: 1 }), face)) }
  }
  // a lamp over the step, so that everybody sees: this knob is the way in
  { const f = shift([1.86, 2.34, .84]), m = (S: Shape) => moved(S, f); part('door-lamp', 'porcelain', m(lathe([[.34, -.02], [.35, .02], [.25, .15], [.13, .21], [.1, .3], [0, .31]], 16)), { twoSided: true }); part('door-lamp-arm', 'iron', m(rod([[0, .29, 0], [0, .46, 0]], .035, 5))); part('door-lamp-bulb', 'glass', m(lathe([[0, -.27], [.09, -.25], [.17, -.16], [.17, -.06], [.12, .02]], 10))) }
  // a ring to pull it open by, on the side that opens and as high as a hand: it hangs from an eye in a round plate, so its own weight keeps it straight
  { const x = -.42, y = .0, r = .2, z = .4, at = (S: Shape) => hang(S)
    part('pull-plate', 'iron', at(moved(lathe([[.15, 0], [.155, .02], [.12, .045], [0, .055]], 12), chain(turnX(90), shift([x, y + .01, .28])))))
    part('pull-ring', 'brass', at(rod(Array.from({ length: 23 }, (_, i): V3 => { const a = i / 22 * Math.PI * 2; return [x + r * Math.sin(a), y - r + r * Math.cos(a), z] }), .036, 7)))
    part('pull-eye', 'iron', at(rod([[x, y + .07, .3], [x, y + .075, z + .02], [x, y + .01, z + .075], [x, y - .06, z + .02], [x, y - .06, .3]], .026, 6))) }
  for (const [k, y] of [['a', .62], ['b', -.36]] as [string, number][]) { const z = .53; part('hinge-' + k, 'iron', rod([[D.x + 1.13, D.y + y - .2, z - .06], [D.x + 1.13, D.y + y + .2, z - .06]], .095, 8)); part('hinge-leaf-' + k, 'iron', plank([D.x + 1.16, D.y + y, z - .02], [D.x + 1.7, D.y + y + .02, z - .01], .26, .07, Z, { seed: 'h' + k, edge: .02, chip: .01, n: 2, wide: t => 1 - .45 * t * t })) }
  part('door-step', 'stone', loaf(FLOOR, [[2.2, -.2], [2.14, -.98], [2.3, -1.14], [3.2, -1.2], [4.0, -1.14], [4.16, -.94], [4.14, -.2]], 0, .23, .09, { grain: 0 }))
  part('door-step-two', 'stone', loaf(FLOOR, [[2.46, -.1], [2.42, -.66], [2.56, -.8], [3.76, -.82], [3.94, -.66], [3.92, -.1]], .18, .4, .07, { grain: 0 }))
}

// ------------------------------------------------------------------ 15. the other knob became a window: its cap hangs open on a hinge, somebody's pot stands on the sill
{
  const W = PORT; rim('port-rim', 'bare wood', W, .74, [12, 100, 196, 290], .27, -.04, .34, { n: 5 })
  part('port-glass', 'glass', dish([[.66, .04], [.4, .09], [0, .11]], 20, W), { ink: 0 }); part('port-bar-up', 'bare wood', plank([W.x - .02, W.y - .64, .16], [W.x + .03, W.y + .64, .16], .12, .12, Z, { seed: 'pb', edge: .03, chip: 0 })); part('port-bar-across', 'bare wood', plank([W.x - .64, W.y + .05, .17], [W.x + .64, W.y + .02, .17], .11, .11, Z, { seed: 'pc', edge: .03, chip: 0 }))
  const C = { x: 1.05, y: 5.96 }, n = 32, K = .87, tip = (S: Shape) => moved(S, chain(([x, y, z]) => [x * K, y, z * K], turnX(90), turnY(-14), shift([C.x, C.y, .2])))
  part('port-sill', 'bare wood', plank([1.38, 4.2, .19], [3.36, 4.16, .19], .17, .42, Z, { seed: 'ps', edge: .05, chip: .05, crooked: .012 }))
  // the cat: it sleeps here because an old radio is warm. Its tail hangs over the end of the shelf and beats time
  if (OLD_ANIMALS) {
  const y = 4.25, up = UP, side = Z, H: V3 = [2.12, y + .225, .15]
  part('cat-body', 'feather', stuffed(([[2.2, .1, .11, .13], [2.34, .165, .155, .165], [2.56, .19, .165, .175], [2.8, .2, .185, .19], [2.98, .19, .2, .205], [3.12, .15, .17, .185], [3.21, .09, .1, .13]] as [number, number, number, number][]).map(([x, w, h, cy]) => ({ c: [x, y + cy, .12] as V3, w, h, side, up })), 10, [.85, .85]))
  part('cat-paw', 'feather', stuffed(([[1.93, .05, .04, .045], [1.99, .08, .06, .06], [2.34, .085, .065, .065]] as [number, number, number, number][]).map(([x, w, h, cy]) => ({ c: [x, y + cy, .23] as V3, w, h, side, up })), 7, [.8, .8]))
  part('cat-head', 'feather', moved(lathe([[0, -.165], [.14, -.14], [.215, -.04], [.205, .07], [.12, .15], [0, .165]], 11), chain(([a, b, c]) => [a * 1.12, b, c * .82], turnZ(7), shift(H))))
  for (const [i, dx] of [-.145, .135].entries()) part('cat-ear' + i, 'feather', moved(lathe([[.105, 0], [.07, .1], [0, .21]], 5), chain(([a, b, c]) => [a, b, c * .55], turnZ(dx < 0 ? 20 : -14), shift([H[0] + dx, H[1] + (dx < 0 ? .075 : .1), H[2] - .02]))))
  // two shut eyes, a nose and three broad stripes: at the size of a thumb they are what says cat
  for (const [i, dx] of [-.095, .1].entries()) part('cat-eye' + i, 'feather', cord([[H[0] + dx - .062, H[1] + .02 + dx * .12, H[2] + .172], [H[0] + dx, H[1] - .025 + dx * .12, H[2] + .186], [H[0] + dx + .062, H[1] + .02 + dx * .12, H[2] + .172]], .017, { sides: 3 }))
  part('cat-nose', 'feather', moved(lathe([[0, -.022], [.026, 0], [0, .018]], 4), shift([H[0] + .005, H[1] - .062, H[2] + .178])))
  for (const [i, x, t] of [[0, 2.5, .172], [1, 2.71, .185], [2, 2.92, .2]] as [number, number, number][]) part('cat-stripe' + i, 'feather', cord(curve([[x + .03, y + t * .9, .287], [x + .01, y + t * 1.5, .277], [x - .02, y + t * 1.86, .19], [x - .03, y + t * 1.92, .06]], 2), u => .062 - .03 * Math.abs(u - .5), { sides: 5 }))
  part('cat-haunch', 'feather', moved(lathe([[.175, -.08], [.175, .03], [.12, .075], [0, .09]], 10), chain(turnX(90), ([a, b, c]) => [a * 1.05, b * .95, c], shift([3.03, y + .17, .215]))))
  part('cat-tail', 'feather', cord(curve([[3.14, y + .12, .24], [3.33, y + .1, .27], [3.455, y - .02, .28], [3.47, y - .25, .28], [3.45, y - .42, .28], [3.52, y - .53, .28], [3.63, y - .5, .28]], 3), t => .066 - .02 * t, { sides: 6 }))
  }
}

// ------------------------------------------------------------------ 16. what it stands on: one turned foot is left, the other corner rests on quay stones and a wedge
{
  // bun feet as under a chest of drawers; where one is missing lie two of grandmother's books
  const foot = (name: string, x: number, z: number, h: number, r = .5, n = 16) => part(name, 'bare wood', moved(lathe([[r * .5, 0], [r * .86, h * .1], [r, h * .34], [r * .92, h * .6], [r * .6, h * .78], [r * .62, h * .84], [r * .8, h * .9], [r * .8, h]], n, 11), chain(turnZ(3), shift([x, 0, z]))))
  foot('foot-right', 4.96, -.14, .82, .56); foot('foot-right-back', 4.3, -3.1, .8, .5, 9); foot('foot-left-back', -3.1, -3.1, .66, .5, 9)
  if (typeof location === 'undefined' || location.port === '4188') { const d = dice('quay'), row = (name: string, xs: number[], z0: number, z1: number) => { for (let i = 0; i + 1 < xs.length; i++) { const a = xs[i] + .035, b = xs[i + 1] - .035, q = () => d.s(.07), y = .012 + d() * .03; part(name + i, 'stone', loaf(FLOOR, [[a + q() + .1, -z1 + q()], [(a + b) / 2, -z1 + q()], [b + q() - .1, -z1 + q()], [b, -z1 + .16], [b + q() * .4, -z0], [a + q() * .4, -z0], [a, -z1 + .16]], -.16, y, .04, { steps: 1 })) } }
    row('quay-front', [-5.5, -4.1, -2.2, -.7, .9, 2.0, 4.5, 5.6], -.1, 1.2); row('quay-back', [-5.1, -2.6, .1, 2.7, 5.3], -3.9, -.17) }
  // the left corner rests on two of grandmother's books, because the fourth foot is gone
  const book = (name: string, w: number, d: number, h: number, f: (p: V3) => V3, spine: 1 | -1) => {
    const box = (x0: number, x1: number, z0: number, z1: number, a: number, b: number, r: number) => moved(loaf(FLOOR, [[x0, -z1], [x1, -z1], [x1, -z0], [x0, -z0]], a, b, r, { steps: 1 }), f)
    part(name + '-under', 'cloth', box(-w / 2, w / 2, -d / 2, d / 2, 0, .055, .02)); part(name + '-over', 'cloth', box(-w / 2 + .02, w / 2 + .01, -d / 2, d / 2 + .01, h - .055, h, .02)); part(name + '-pages', 'paper', box(-w / 2 + .07, w / 2 - .07, -d / 2 + (spine < 0 ? .02 : .07), d / 2 - (spine > 0 ? .02 : .07), .05, h - .05, .01))
    part(name + '-spine', 'cloth', moved(wood([[-w / 2 + .005, h / 2, spine * (d / 2 - .02)], [0, h / 2, spine * (d / 2 - .02)], [w / 2 - .005, h / 2, spine * (d / 2 - .02)]], h, .1, [0, 0, spine], { seed: name, edge: .03, chip: 0, belly: .06, m: 4 }), f), { crease: 60 })
    if (spine > 0) for (const [i, x] of [-.436, -.356, .356, .436].entries()) part(name + '-band' + i, 'cloth', moved(cord([[x * w, .02, d / 2 + .01], [x * w, h * .3, d / 2 + .075], [x * w, h * .7, d / 2 + .075], [x * w, h - .02, d / 2 + .01]], .035, { sides: 4 }), f))
  }
  book('book-low', 2.1, 1.4, .34, chain(turnY(-3), shift([-3.36, .03, -.2])), 1)
  { const f = chain(turnY(-3), shift([-3.36, .03, -.2])), S = new Shape(), [x, y, w, h] = ON.title, P = (i: number, j: number): V3 => { const t = j / 4, b = Math.sin((.12 + .76 * t) * Math.PI); return f([(i / 4 - .5) * 2.04, .03 + .28 * t, .735 + .078 * b]) }, U = (i: number, j: number): V2 => [x + .03 + i / 4 * 2.04, y + h - .01 - .28 * j / 4]
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) S.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), U(i, j), U(i + 1, j), U(i + 1, j + 1), U(i, j + 1), 0, Z); part('book-title', 'cloth', S, { ink: 0 }); own.add('book-title') }
  book('book-high', 1.7, 1.24, .27, chain(turnY(9), turnZ(1), shift([-3.3, .37, -.2])), -1)
}

// ------------------------------------------------------------------ 18. the cable: out at the side, over a hook under the sill, and at its end hangs the plug, as big as a bucket. It isn't even plugged in
{
  part('cable-hook', 'iron', cord(curve([[-5.02, 7.06, .26], [-5.02, 6.82, .26], [-4.88, 6.66, .26], [-4.98, 6.5, .27], [-5.16, 6.56, .28], [-5.2, 6.74, .28]], 3), .06, { sides: 6 }))
  part('cable', 'cloth', cord(curve([[-3.3, 6.7, -.9], [-3.9, 6.5, -.7], [-4.5, 6.44, -.35], [-4.86, 6.6, .02], [-5.0, 6.7, .28], [-5.14, 6.4, .44], [-5.18, 5.6, .46], [-5.12, 4.66, .44]], 3), .13, { sides: 8, lump: .04 }))
  const P: V3 = [-5.12, 4.66, .44], m = (S: Shape) => moved(S, chain(turnZ(4), shift(P)))
  part('plug', 'iron', m(lathe([[0, -1.0], [.36, -1.0], [.42, -.92], [.42, -.62], [.38, -.44], [.25, -.3], [.24, -.2], [.17, -.12], [.15, .02], [0, .04]], 18)))
  for (const x of [-.17, .17]) part('plug-pin' + (x > 0 ? 1 : 0), 'brass', m(moved(lathe([[0, -.43], [.05, -.42], [.075, -.36], [.075, 0]], 8), shift([x, -.98, 0]))))
}

// ------------------------------------------------------------------ 19. a doily, as on every grandmother's radio. Its lace is the edge you stand on; one corner hangs down on the left
{
  const X0 = -2.96, X1 = 2.92, teeth = 17, n = teeth * 4, bow = (x: number) => { const k = (x - X0) / (X1 - X0) * teeth % 1; return Math.sqrt(Math.max(0, 1 - (2 * k - 1) ** 2)) }, w = wave('doily')
  const corner = (x: number) => Math.max(0, 1 - Math.abs(x + 2.1) / .82) * .9, low = (x: number) => 10.625 - .13 * bow(x) - corner(x), top = Y3 - .012
  const lace = cloth((u, v) => {
    const x = mix(X0, X1, u), f = .035 * w(x * 2.1), k = 1 + Math.round(v * 4); if (k === 1) return [x, top, 1.44]
    if (k === 2) return [x, top - .03, 1.52]
    const t = (k - 3) / 2; return [x + corner(x) * t * .1 * w(x), mix(top - .1, low(x), t), 1.55 + f * t + .04 * corner(x) * Math.sin(t * 5)] }, n, 4, .035, [X1 - X0, 3])
  { const [sx, sy, , sh] = ON.lace, per = (X1 - X0) / teeth; for (let i = 0; i < lace.p.length; i += 3) { const x = [0, 1, 2].map(k => lace.uv[i + k][0]), tooth = Math.floor((x[0] + x[1] + x[2]) / 3 / per); for (let k = 0; k < 3; k++) { const row = 1 + Math.round(lace.uv[i + k][1] / 3 * 4), wx = X0 + lace.uv[i + k][0], up = row < 3 ? .66 : Math.min(.66, (1 - (row - 3) / 2) * (top - .1 - low(wx))); lace.uv[i + k] = [sx + .015 + (lace.uv[i + k][0] / per - tooth + tooth % 3) * 1.01 / 3, sy + sh - .012 - up] } } }
  part('doily', 'cloth', lace); own.add('doily')
  // what lies flat on the lid: a crocheted pattern with holes, one picture for three teeth, three times from front to back. Its back edge is wavy
  const S = new Shape(), [cx, cy, cw, ch] = ON.crochet, per = (X1 - X0) / teeth, W = cw - .04, H = ch - .03, z = (r: number, i: number) => r === 3 ? -.42 + .13 * (i % 2) : 1.45 - r * .63
  for (let r = 0; r < 3; r++) for (let i = 0; i < teeth * 2; i++) { const a = i / 2 % 3 / 3 * W, b = a + W / 6, P = (i: number, r: number): V3 => [X0 + i / 2 * per, top, z(r, i)], U = (u: number, i: number, r: number, base: number): V2 => [cx + .02 + u, cy + .015 + (1.45 - base * .63 - z(r, i)) / .63 * H]; S.quad(P(i, r), P(i + 1, r), P(i + 1, r + 1), P(i, r + 1), U(a, i, r, r), U(b, i + 1, r, r), U(b, i + 1, r + 1, r), U(a, i, r + 1, r), 0, UP) }
  part('doily-top', 'cloth', S, { ink: 0 }); own.add('doily-top')
}

// ------------------------------------------------------------------ 20. somebody's old armchair, looking at the sea
{
  const C = chain(([x, y, z]) => [x * .88, y * .92, z * .9], turnY(-24), shift([-2.34, Y3 - .02, -1.2])), m = (S: Shape) => moved(S, C), box = (x0: number, x1: number, z0: number, z1: number, a: number, b: number, r: number, steps = 3) => loaf(FLOOR, [[x0, -z1 + .1], [x0 + .1, -z1], [x1 - .1, -z1], [x1, -z1 + .1], [x1, -z0], [x0, -z0]], a, b, r, { steps })
  part('chair-seat', 'cloth', m(box(-.66, .66, -.6, .6, .26, .62, .07, 2))); part('chair-cushion', 'cloth', m(moved(box(-.52, .52, -.5, .74, .58, .92, .15), turnX(3))))
  part('chair-back', 'cloth', m(moved(loaf(FACE, bendy([[-.62, .5], [-.7, 1.3], [-.66, 1.86], [-.3, 2.16], [.12, 2.2], [.52, 2.02], [.72, 1.66], [.7, 1.1], [.64, .5]], 2), -.2, .2, .16, { steps: 3 }), chain(turnX(-13), shift([0, .02, -.36])))))
  { const f = chain(turnY(16), shift([.8, 1.24, .3])), t = (S: Shape) => m(moved(S, f)) // the people who live in a radio listen to a very small one
    part('tiny-radio', 'bare wood', t(loaf(FACE, [[-.34, 0], [.34, 0], [.35, .42], [.27, .51], [-.27, .51], [-.35, .42]], -.15, .15, .045, { steps: 2 }))); part('tiny-aerial', 'iron', t(rod([[.24, .48, -.05], [.46, 1.0, -.05]], .02, 4))) }
  for (const [k, x, h] of [['l', -.8, 0], ['r', .8, .05]] as [string, number, number][]) {
    part('chair-side-' + k, 'cloth', m(box(x - .15, x + .15, -.62, .58, .26, .98 + h, .06, 1))); part('chair-roll-' + k, 'cloth', m(moved(lathe([[0, -.56], [.1, -.56], [.2, -.5], [.225, .1], [.235, .64], [.2, .73], [.1, .77], [0, .76]], 12), chain(turnX(90), shift([x, .98 + h, 0])))))
    part('chair-wing-' + k, 'cloth', m(moved(loaf(plane([1, 0, 0], x * .86 - .08), [[.5, 1.1], [.52, 1.9], [.32, 2.02], [.08, 1.86], [-.02, 1.5], [-.1, 1.1]], 0, .17, .06, { steps: 2 }), chain(turnX(-6), shift([0, -.04, 0]))))); part('chair-leg-' + k, 'bare wood', m(moved(lathe([[.05, 0], [.1, .16], [.12, .3]], 7), shift([x * .86, 0, .46]))))
  }
}

// ------------------------------------------------------------------ 21. what nobody can ever see goes: the backs of everything that is nailed to the front, and the inner sides of the side planks. They would only cost triangles
for (const P of pieces) {
  const to: V3 | undefined = /^(low|high)\d+[a-c]?$|^(wave|ray|door-plank|speaker-rim|dial-arch|port-rim)\d|^(sun|patch|book-title|plate)$/.test(P.name) ? [0, 0, -1] : /^left\d/.test(P.name) ? [1, 0, 0] : /^right\d/.test(P.name) ? [-1, 0, 0] : undefined; if (!to) continue
  const S = P.S, keep: number[] = []; for (let i = 0; i < S.p.length; i += 3) if (dot(norm(cross(sub(S.p[i + 1], S.p[i]), sub(S.p[i + 2], S.p[i]))), to) < .86) keep.push(i / 3)
  const three = keep.flatMap(k => [k * 3, k * 3 + 1, k * 3 + 2]), each = S.g.length === S.p.length ? three : keep; S.g = each.map(i => S.g[i]); S.p = three.map(i => S.p[i]); S.uv = three.map(i => S.uv[i])
}
