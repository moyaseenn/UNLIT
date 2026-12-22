// The six islands as little painted models on the captain's table, a hand's span wide, the way the old French town models were made (docs/research/real/chart-table.md):
// wooden houses with steep roofs side by side, few colours, rock at the foot, and the famous building of each island two or three times too big, so you know it at once.
// They are made out of the real islands: every lesson is one little house, in the order of its street, in the colours of its street, with the names and numbers from content/path.ts. So they always match.
// A house's number goes into the mesh. Whether it's lit is looked up while drawing (chart-light.ts), nothing is built again when a new one lights up.
import { BufferAttribute, BufferGeometry, Mesh, type RawShaderMaterial } from 'three'
import { road } from '../content/path'
import type { IslandId } from '../content/town'
import { PAINT } from '../render/paint/names'
import type { Shore } from './chart-paper'
import { islands } from './islands'
import type { Make } from './make'
import { rng, type Pen, type Rng, type V2, type V3 } from './pen'

const TAU = Math.PI * 2, { cos, sin, min, max, abs, PI } = Math
const mixed = (a: number, b: number, t: number): number => a + (b - a) * t, soft = (t: number): number => { t = max(0, min(1, t)); return t * t * (3 - 2 * t) }

/** how much bigger than drawn they stand on the table */
export const SIZE = 1.17
/** Where each of them stands on the table (its middle), how far its coast reaches on the chart, and a number of its own. From left to right they come in the order of the classes. */
export const PLACES: Record<IslandId, Shore> = {
  saltwick: { x: -6.22, z: 1.5, r: 1.7, seed: 2 }, deepwick: { x: -4.5, z: -2.15, r: 1.66, seed: 5 }, cogwick: { x: -2.82, z: 1.6, r: 1.68, seed: 9 },
  foxwick: { x: -1.1, z: -2.15, r: 1.68, seed: 12 }, starwick: { x: 0.6, z: 1.58, r: 1.66, seed: 15 }, dawnwick: { x: 2.32, z: -2.15, r: 1.66, seed: 21 },
}
/** every lesson's number, from 1 (0 is everything that has no light of its own) */
export const NUMBER = new Map<string, number>(road.flatMap(r => r.lessons).map((id, i) => [id, i + 1]))
/** From here on up, one number for every island: how much of it is lit. The carousel shines with it. */
export const WHOLE = 250
/** the number of what always stands in our own light */
export const SHOWN = 249
/** From here on up, one number for every island's ground, rocks, trees and works. They sleep, too, and wake up where the light of a lit house falls on them. */
export const LAND = 240
/** the foot they stand on: how wide it is and how high */
export const FOOT = 1.2, TOP = 0.2

/** Small panes and glows. They are in a mesh of their own, because they shine. */
export class Panes {
  private p: number[] = []; private c: number[] = []; private k: number[] = []; private i: number[] = []; private gp: number[] = []; private gc: number[] = []; private gk: number[] = []; private gi: number[] = []; private wp: number[] = []; private wc: number[] = []; private wk: number[] = []; private wi: number[] = []
  /** a pane in the pen's own measure, looking along its z. how: 0 a window, 1 a door that stands open a little, 2 paper or canvas with a light inside, 3 a lamp */
  add(pen: Pen, n: number, x0: number, y0: number, x1: number, y1: number, z: number, how = 0): void { this.face(pen, n, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], how) }
  face(pen: Pen, n: number, q: V3[], how = 0): void { const a = this.p.length / 3; q.forEach((v, i) => { this.p.push(...pen.world(...v)); this.c.push(i === 1 || i === 2 ? 1 : 0, i > 1 ? 1 : 0); this.k.push(n, how) }); for (let i = 2; i < q.length; i++) this.i.push(a, a + i - 1, a + i) }
  /** every light that stands on the table: its number, where it is, how far it reaches */
  readonly lights: [n: number, x: number, z: number, reach: number][] = []
  /** light that hangs in the air round a lit thing: its middle, how far it goes, how strong. tint: 0 warm, 1 jade, 2 pale */
  glow(pen: Pen, n: number, at: V3, r: number, k = 1, tint = 0): void { const a = this.gp.length / 3, w = pen.world(...at); if (n) this.lights.push([n, w[0], w[2], 0.3 + r * 1.35]); for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { this.gp.push(...w); this.gc.push(x!, y!); this.gk.push(n, r * SIZE, k, tint) } this.gi.push(a, a + 1, a + 2, a, a + 2, a + 3) }
  /** a round pool, r wide, its water at height y. n: whose light lies on it, jade: the water of a well that glows by itself */
  pool(pen: Pen, n: number, r: number, y: number, jade = false): void { const a = this.wp.length / 3, k = 32; this.wp.push(...pen.world(0, y, 0)); this.wc.push(0, 0); this.wk.push(n, jade ? 1 : 0); for (let i = 0; i <= k; i++) { const q = (i / k) * TAU; this.wp.push(...pen.world(cos(q) * r, y, sin(q) * r)); this.wc.push(cos(q), sin(q)); this.wk.push(n, jade ? 1 : 0); if (i) this.wi.push(a, a + i + 1, a + i) } }
  meshes(pane: RawShaderMaterial, glow: RawShaderMaterial, water: RawShaderMaterial): Mesh[] {
    const build = (p: number[], c: number[], k: number[], per: number, i: number[]): BufferGeometry => { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('aC', new BufferAttribute(new Float32Array(c), 2)); g.setAttribute('aK', new BufferAttribute(new Float32Array(k), per)); g.setIndex(i); return g }
    const a = new Mesh(build(this.p, this.c, this.k, 2, this.i), pane), b = new Mesh(build(this.gp, this.gc, this.gk, 4, this.gi), glow), c = new Mesh(build(this.wp, this.wc, this.wk, 2, this.wi), water); a.frustumCulled = b.frustumCulled = c.frustumCulled = false; b.renderOrder = 6; return [a, b, c]
  }
}

/** One finished model: its houses' streets, where a flag for each street is pinned, and where the boat lies. */
export interface Isle { id: IslandId; at: Shore; /** the place over the roofs where each street's pin stands, on the table */ pins: V3[]; /** and where the boat waits, on the chart */ dock: V3 }
interface House { n: number; /** which street, and how far along the whole island it is (0 to 1) */ part: number; t: number; j: number; wall: string; roof: string; trim: string }

/** Turns to an angle round the middle and steps out. out: the thing drawn there looks outwards, else to the middle. */
const round = (p: Pen, a: number, r: number, y: number, out: boolean, draw: () => void): void => { p.group(() => { p.move(cos(a) * r, y, sin(a) * r); p.ry(Math.atan2(cos(a), sin(a)) + (out ? 0 : PI)); draw() }) }

/** Where the boat lies at an island: on its right, where one sees both. */
export const dock = (id: IslandId): V3 => [PLACES[id].x + 1.36 * SIZE, 0, PLACES[id].z + 0.72 * SIZE]
/** One island. Its houses are its lessons, in their order, in the colours of their street. */
export function buildIsle(id: IslandId, p: Pen, m: Make, w: Panes): Isle {
  const at = PLACES[id], r = rng(at.seed * 101 + 7), isle = islands[id](), parts = road.filter(q => q.island === id), all = parts.reduce((s, q) => s + q.lessons.length, 0), list: House[] = []; let pins: V3[] = []
  parts.forEach((q, part) => q.lessons.forEach(l => { const s = isle.dress[part]!.back, pick = (x: readonly string[]) => x[(NUMBER.get(l)! * 7 + part) % x.length]!; list.push({ n: NUMBER.get(l)!, part, j: list.length, t: (list.length + 0.5) / all, wall: pick(s.walls), roof: r.pick(s.roof), trim: r.pick(s.trim) }) }))
  p.group(() => { p.move(at.x, 0, at.z); p.scale(SIZE, SIZE, SIZE); foot(m); p.zone = LAND + Object.keys(PLACES).indexOf(id); pins = MODELS[id](p, m, w, list, r).map(q => p.world(...q)) }); p.zone = 0
  return { id, at, pins, dock: dock(id) }
}
/** the turned wooden foot, dark and polished, with a thin brass ring let into it */
function foot(m: Make): void {
  m.turned([[FOOT + 0.02, 0], [FOOT + 0.06, 0.035], [FOOT + 0.05, 0.07], [FOOT - 0.03, 0.1], [FOOT - 0.02, 0.15], [FOOT - 0.07, TOP], [0.02, TOP]], 44, { mat: 'dark', paint: 'plank', wear: 0.5 })
  m.turned([[FOOT - 0.028, 0.098], [FOOT + 0.002, 0.112], [FOOT + 0.002, 0.13], [FOOT - 0.02, 0.142]], 44, { mat: 'brass', paint: 'metal', ink: 0 }); m.under(0, 0, 0.06, FOOT * 2.75, FOOT * 2.7, 0.8)
}

// ---- small pieces
/** a box that stands on y0, its front at z1 */
const box = (p: Pen, mat: string, paint: number, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, k = 1): void => { p.ink(mat, paint); p.wear = 0.4 * k; p.lines = 0.4; p.box(x0, y0, z0, x1, y1, z1) }
interface Look { w: number; h: number; d: number; /** gable: its point looks at the street, side: the ridge runs along it, tent, flat, dome */ roof?: 'gable' | 'side' | 'tent' | 'flat' | 'dome'; rise?: number; /** how many windows side by side and floors */ wide?: number; floors?: number; glow?: number; tint?: number }
/** A little house: its front is at z 0 and looks along z, it stands on y 0. */
function house(p: Pen, w: Panes, h: House, r: Rng, o: Look): void {
  const W = o.w / 2, H = o.h, D = o.d, rise = o.rise ?? o.w * 0.62, over = 0.018, kind = o.roof ?? 'gable', land = p.zone; p.zone = h.n
  p.ink(h.wall, PAINT.plaster); p.wear = 0.5; p.lines = 0.35; p.box(-W, 0, -D, W, H, 0)
  if (kind === 'gable') { p.poly([[-W, H], [W, H], [0, H + rise]], 0); p.group(() => { p.move(0, 0, -D); p.ry(PI); p.poly([[-W, H], [W, H], [0, H + rise]], 0) }) }
  if (kind === 'side') for (const s of [-1, 1]) p.group(() => { p.move(s * W, 0, -D / 2); p.ry((s * PI) / 2); p.poly([[-D / 2, H], [D / 2, H], [0, H + rise]], 0) })
  p.ink(h.roof, PAINT.boards); p.wear = 0.5; p.lines = 0.6; const T = 0.02
  if (kind === 'gable') for (const s of [-1, 1]) { const e: V2 = [s * (W + over), H - (over * rise) / W], g: V2 = [0, H + rise + 0.004], q = (v: V2, z: number, up: number): V3 => [v[0], v[1] + up, z]; const z0 = -D - over, z1 = over; if (s > 0) { p.quad(q(e, z1, T), q(e, z0, T), q(g, z0, T), q(g, z1, T)); p.quad(q(e, z1, 0), q(e, z1, T), q(g, z1, T), q(g, z1, 0)); p.quad(q(e, z1, 0), q(e, z0, 0), q(e, z0, T), q(e, z1, T)) } else { p.quad(q(e, z0, T), q(e, z1, T), q(g, z1, T), q(g, z0, T)); p.quad(q(e, z1, 0), q(g, z1, 0), q(g, z1, T), q(e, z1, T)); p.quad(q(e, z0, 0), q(e, z1, 0), q(e, z1, T), q(e, z0, T)) } }
  if (kind === 'side') { const m = -D / 2, dz = D / 2 + over, y = H - (over * rise) / (D / 2), g = H + rise + 0.004, X = W + 0.008; p.quad([-X, y + T, m + dz], [X, y + T, m + dz], [X, g + T, m], [-X, g + T, m]); p.quad([X, y + T, m - dz], [-X, y + T, m - dz], [-X, g + T, m], [X, g + T, m]); p.quad([-X, y, m + dz], [X, y, m + dz], [X, y + T, m + dz], [-X, y + T, m + dz]); for (const s of [-1, 1]) { const a: V3 = [s * X, y, m + dz], b: V3 = [s * X, g, m], c: V3 = [s * X, y, m - dz], u = (v: V3): V3 => [v[0], v[1] + T, v[2]]; if (s > 0) { p.quad(a, b, u(b), u(a)); p.quad(b, c, u(c), u(b)) } else { p.quad(b, a, u(a), u(b)); p.quad(c, b, u(b), u(c)) } } }
  if (kind === 'flat') p.box(-W - 0.012, H, -D - 0.012, W + 0.012, H + 0.03, 0.014)
  if (kind === 'dome') p.group(() => { p.move(0, H, -D / 2); p.lathe([[W + 0.012, 0], [W + 0.006, 0.02], [W * 0.92, rise * 0.45], [W * 0.62, rise * 0.8], [W * 0.2, rise * 0.97], [0.004, rise]], 12, { soft: 0.4 }) })
  if ((kind === 'gable' || kind === 'side') && r.chance(0.55)) { const x = (kind === 'side' ? r.pick([-0.78, 0.78]) : r.range(-0.4, 0.4)) * W, z = -D * (kind === 'side' ? r.range(0.35, 0.65) : r.pick([0.12, 0.9])); box(p, r.pick(['brick', 'stone']), PAINT.stone, x - 0.014, H + rise * 0.3, z - 0.014, x + 0.014, H + rise + 0.045, z + 0.014) }
  // its door, and windows in rows. They hold the light
  const cols = o.wide ?? 2, floors = o.floors ?? 1, pw = min(0.066, (o.w * 0.72) / cols), lift = H / (floors + 0.3), ph = min(0.085, lift * 0.7)
  for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) { const x = ((c + 0.5) / cols - 0.5) * o.w * 0.86, y = H - lift * (f + 0.5) - ph / 2 + lift * 0.12; if (f === floors - 1 && floors > 1 && c === (h.j % cols)) { p.ink(h.trim, PAINT.board); p.box(x - pw * 0.62, 0, 0, x + pw * 0.62, min(lift * 0.85, 0.085), 0.008); continue } p.ink(h.trim, PAINT.board); p.box(x - pw / 2 - 0.007, y - 0.007, 0, x + pw / 2 + 0.007, y + ph + 0.007, 0.006, { skip: 'bu' }); w.add(p, h.n, x - pw / 2, y, x + pw / 2, y + ph, 0.0085) }
  if (kind === 'gable' && rise > 0.09) w.add(p, h.n, -0.014, H + rise * 0.22, 0.014, H + rise * 0.22 + 0.03, 0.004)
  // We look down on the table, so what one sees of a house is its roof. A window in every slope shows its light from any side
  const eye = (a: number, b: number): void => { p.ink('dark', PAINT.board); p.wear = 0.2; p.box(-a - 0.008, T - 0.004, -b - 0.008, a + 0.008, T + 0.009, b + 0.008, { skip: 'b' }); w.face(p, h.n, [[-a, T + 0.0105, b], [a, T + 0.0105, b], [a, T + 0.0105, -b], [-a, T + 0.0105, -b]]) }
  if (kind === 'gable') for (const s of [-1, 1]) p.group(() => { const l = Math.hypot(W, rise); p.move(s * W * 0.52, H + rise * 0.48, -D * 0.5); p.rz(-s * Math.atan2(rise, W)); eye(min(0.034, l * 0.27), min(0.032, D * 0.21)) })
  if (kind === 'side') for (const s of [-1, 1]) for (const x of o.w > 0.22 ? [-0.36, 0.36] : [0]) p.group(() => { const l = Math.hypot(D / 2, rise); p.move(x * W, H + rise * 0.48, -D / 2 + s * D * 0.26); p.rx(s * Math.atan2(rise, D / 2)); eye(min(0.034, W * 0.36), min(0.032, l * 0.27)) })
  if (kind === 'flat') p.group(() => { p.move(0, H + 0.014, -D / 2); eye(min(0.05, W * 0.52), min(0.036, D * 0.26)) })
  if (kind === 'dome') p.group(() => { p.move(0, H + rise - 0.006, -D / 2); p.ink(h.trim, PAINT.board); p.lathe([[0.027, 0], [0.027, 0.007], [0.02, 0.009]], 8); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU, b = ((i + 1) / 6) * TAU; w.face(p, h.n, [[sin(a) * 0.021, 0.008, cos(a) * 0.021], [sin(b) * 0.021, 0.008, cos(b) * 0.021], [sin(b) * 0.021, 0.042, cos(b) * 0.021], [sin(a) * 0.021, 0.042, cos(a) * 0.021]], 3) } p.ink(h.roof, PAINT.boards); p.lathe([[0.03, 0.04], [0.03, 0.045], [0.002, 0.066]], 8) })
  w.glow(p, h.n, [0, H + rise * 0.35, -D * 0.3], (o.glow ?? 1) * 0.36, 1.05, o.tint); p.zone = land
}
/** cypress, round tree or bush */
function tree(p: Pen, x: number, y: number, z: number, s: number, kind: 'cypress' | 'round', r: Rng): void {
  p.group(() => { p.move(x, y, z); p.ink('bark', PAINT.post); p.lathe([[0.009 * s, 0], [0.007 * s, 0.07 * s]], 5); p.ink(r.pick(['shore', 'leaf', 'ivy', 'bush']), PAINT.cloth); p.wear = 0.4; if (kind === 'cypress') p.lathe([[0.004, 0.03 * s], [0.042 * s, 0.075 * s], [0.036 * s, 0.14 * s], [0.018 * s, 0.22 * s], [0.002, 0.27 * s]], 7, { soft: -1 }); else { p.move(0, 0.115 * s, 0); p.ball(0, 0, 0, 0.062 * s, { seg: 7, rings: 5, sy: 0.9 }) } })
}
/** a ring of land with its own height at every angle. y, r0 and r1 may depend on the angle */
type At = number | ((a: number) => number); const val = (v: At, a: number): number => (typeof v === 'number' ? v : v(a))
/** flat ring from r0 to r1 at height y, looking up */
function ledge(p: Pen, mat: string, paint: number, a0: number, a1: number, r0: At, r1: At, y: At, n = 40, k = 1): void {
  p.ink(mat, paint); p.wear = 0.5; p.lines = 0.45 * k; for (let i = 0; i < n; i++) { const a = mixed(a0, a1, i / n), b = mixed(a0, a1, (i + 1) / n), P = (q: number, r: At): V3 => [cos(q) * val(r, q), val(y, q), sin(q) * val(r, q)]; const c = [P(a, r1), P(b, r1), P(b, r0), P(a, r0)] as const; p.face(...c.map(v => p.vert(...v, 0, 1, 0, v[0], -v[2]))) }
}
/** upright (or leaning) ring: a wall from (r0, y0) below to (r1, y1) above. out: it looks away from the middle */
function wall(p: Pen, mat: string, paint: number, a0: number, a1: number, r0: At, y0: At, r1: At, y1: At, out = true, n = 40, lines = 0.6): void {
  p.ink(mat, paint); p.wear = 0.6; p.lines = lines; let run = 0
  for (let i = 0; i < n; i++) {
    const a = mixed(a0, a1, i / n), b = mixed(a0, a1, (i + 1) / n), P = (q: number, r: At, y: At): V3 => [cos(q) * val(r, q), val(y, q), sin(q) * val(r, q)], c = [P(a, r0, y0), P(b, r0, y0), P(b, r1, y1), P(a, r1, y1)] as const, len = Math.hypot(c[1][0] - c[0][0], c[1][2] - c[0][2])
    const N = (q: number): V3 => { const dr = val(r1, q) - val(r0, q), dy = val(y1, q) - val(y0, q), l = Math.hypot(dr, dy) || 1, s = out ? 1 : -1; return [cos(q) * s * (dy / l), (-dr / l) * s, sin(q) * s * (dy / l)] }, na = N(a), nb = N(b)
    p.face(p.vert(...c[0], ...na, run, c[0][1]), p.vert(...c[1], ...nb, run + len, c[1][1]), p.vert(...c[2], ...nb, run + len, c[2][1]), p.vert(...c[3], ...na, run, c[3][1])); run += len
  }
}
/** rocks at the foot of a shore */
function rocks(p: Pen, r: Rng, a0: number, a1: number, rad: number, n: number, mat = 'stone', s = 1): void { for (let i = 0; i < n; i++) { const a = r.range(a0, a1), q = rad + r.range(-0.03, 0.05), k = r.range(0.05, 0.12) * s; p.group(() => { p.move(cos(a) * q, TOP - 0.01, sin(a) * q); p.ry(r() * 6); p.ink(mat, PAINT.stone); p.wear = 0.6; p.lathe([[k, 0], [k * 0.96, k * 0.4], [k * 0.55, k * r.range(0.75, 1.2)], [0.003, k * r.range(0.9, 1.35)]], 6, { soft: 0.99, mod: (w, y) => 1 + 0.18 * sin(w * 2 + i) + 0.1 * sin(w * 3 + y * 40) }) }) } }

// ---- the six
type Model = (p: Pen, m: Make, w: Panes, list: House[], r: Rng) => V3[]
/** where a street's pin stands: over the middle house of each street */
const pinned = (list: House[], at: (h: House) => V3): V3[] => { const n = max(...list.map(h => h.part)) + 1; return Array.from({ length: n }, (_, k) => { const s = list.filter(h => h.part === k), v = at(s[Math.floor(s.length / 2)]!); return v }) }

/** A harbour town once round a lagoon, from the quay on the left up to the lighthouse on the right. It is open to the front, so one looks in. */
const saltwick: Model = (p, _m, w, list, r) => {
  const a0 = PI / 2 + 0.74, a1 = a0 + TAU - 1.48, t = (a: number): number => max(0, min(1, (a - a0) / (a1 - a0))), low = (a: number): number => TOP + 0.075 + 0.2 * soft(t(a)) ** 1.4 + 0.02 * sin(a * 7), high = (a: number): number => low(a) + 0.13 + 0.05 * t(a), rim = (a: number): number => 1.09 + 0.035 * sin(a * 5 + 1) + 0.02 * sin(a * 11), angle = (h: House): number => mixed(a0 + 0.36, a1 - 0.1, h.t)
  // the lagoon
  w.pool(p, WHOLE, 1.12, TOP + 0.014)
  wall(p, 'stone', PAINT.blocks, a0, a1, 0.6, TOP, 0.6, low, false, 54); ledge(p, 'sand', PAINT.cobble, a0, a1, 0.6, 0.875, low, 54); wall(p, 'stone', PAINT.blocks, a0, a1, 0.875, low, 0.875, high, false, 54); ledge(p, 'sand', PAINT.cobble, a0, a1, 0.875, rim, high, 54)
  wall(p, 'stone', PAINT.plaster, a0, a1, (a: number) => rim(a) + 0.05, TOP, rim, high, true, 54, 1); for (const a of [a0, a1]) round(p, a, 0.84, TOP, false, () => { p.ink('stone', PAINT.blocks); p.box(-0.012, 0, -0.27, 0.012, (a === a0 ? low(a0) : high(a1)) - TOP - 0.002, 0.24) })
  rocks(p, r, a0 + 0.1, a1 - 0.05, 1.09, 26); rocks(p, r, a1 - 0.4, a1 + 0.1, 0.98, 9, 'stone', 1.35)
  // the first house of the town is the Radio Tower. It stands on a round pier head at the left end and looks out to sea, like the lighthouse at the other end
  const RA = a0 + 0.17, RY = high(RA) + 0.03; p.group(() => { p.move(cos(RA) * 0.86, TOP, sin(RA) * 0.86); p.ry(-0.16); p.ink('stone', PAINT.blocks); p.wear = 0.6; p.lines = 0.7; const y = RY - TOP; p.lathe([[0.325, 0], [0.312, y - 0.02], [0.325, y - 0.018], [0.325, y], [0.002, y + 0.002]], 26); p.move(0, y, 0.09); radioTower(p, w, list[0]!.n) })
  for (const h of list) { if (!h.j) continue; const a = angle(h), back = h.j % 2 === 1, tall = r.range(0.15, 0.2) + (r.chance(0.25) ? 0.05 : 0); round(p, a, back ? 0.905 : 0.73, back ? high(a) : low(a), false, () => { p.rz(r.range(-0.02, 0.02)); house(p, w, h, r, { w: back ? r.range(0.165, 0.19) : r.range(0.135, 0.155), h: tall, d: back ? 0.14 : 0.13, roof: r.chance(0.66) ? 'gable' : 'side', rise: r.range(0.085, 0.12), wide: 2, floors: tall > 0.18 ? 2 : 1 }) }) }
  for (let i = 0; i < 13; i++) { const a = r.range(a0 + 0.2, a1 - 0.5); tree(p, cos(a) * 1.07, high(a), sin(a) * 1.07, r.range(0.8, 1.25), r.chance(0.7) ? 'cypress' : 'round', r) }
  // the quay: posts and planks out into the lagoon, and two small boats
  p.group(() => { p.ry(-a0 - 0.32); p.move(0.42, TOP + 0.05, 0); for (let i = 0; i < 6; i++) { p.ink('wood', PAINT.plank); p.box(-0.17 + i * 0.06, 0, -0.05, -0.115 + i * 0.06, 0.016, 0.05) } for (const x of [-0.15, 0.02, 0.17]) for (const z of [-0.045, 0.045]) { p.ink('dark', PAINT.post); p.group(() => { p.move(x, -0.05, z); p.lathe([[0.01, 0], [0.01, 0.085]], 6) }) } })
  for (const [x, z, y] of [[0.05, 0.3, 0.6], [-0.2, -0.18, 2.4], [0.24, -0.02, 1.1]] as const) p.group(() => { p.move(x, TOP + 0.014, z); p.ry(y); dinghy(p, r.pick(['coral', 'mint', 'mustard']), 0.15) })
  // the lighthouse on its rock at the end of the road
  round(p, a1 - 0.05, 0.93, high(a1) - 0.03, false, () => { lighthouse(p, w, list[list.length - 1]!.n, 0.86) })
  return pinned(list, h => { const a = angle(h), q = h.j % 2 ? 0.98 : 0.8; return [cos(a) * q, (h.j % 2 ? high(a) : low(a)) + 0.26, sin(a) * q] })
}
/** The Radio Tower, small: turquoise boards between timbers that lean, the dial, the sun in its round loudspeaker, the round door, three glowing valves on the roof, and grandmother's headphones over all of it with the big bulb on top. */
function radioTower(p: Pen, w: Panes, n: number): void {
  const land = p.zone, D = 0.17, H = 0.4, X = (y: number): number => mixed(0.185, 0.14, y / H), wood = (a: V3, b: V3, r: number): void => { p.ink('wood', PAINT.post); p.tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], b], r, 6) }, arc = (x: number, y: number, R: number, a: number, b: number, z: number, k = 12): V3[] => Array.from({ length: k + 1 }, (_, i): V3 => { const q = mixed(a, b, i / k); return [x + cos(q) * R, y + sin(q) * R, z] }); p.zone = n
  p.ink('#27b9ad', PAINT.boards); p.wear = 0.4; p.lines = 0.7; p.poly([[-X(0), 0], [X(0), 0], [X(H), H], [-X(H), H]], 0); p.quad([X(0), 0, 0], [X(0), 0, -D], [X(H), H, -D], [X(H), H, 0]); p.quad([-X(0), 0, -D], [-X(0), 0, 0], [-X(H), H, 0], [-X(H), H, -D]); p.group(() => { p.move(0, 0, -D); p.ry(PI); p.poly([[-X(0), 0], [X(0), 0], [X(H), H], [-X(H), H]], 0) })
  for (const s of [-1, 1]) for (const z of [0.004, -D]) wood([s * X(0), 0, z], [s * X(H), H, z], 0.019); box(p, 'wood', PAINT.plank, -0.2, -0.005, -D - 0.02, 0.2, 0.028, 0.026); box(p, 'wood', PAINT.plank, -0.178, H - 0.012, -D - 0.025, 0.178, H + 0.026, 0.034); box(p, 'wood', PAINT.plank, -0.215, 0.232, 0, 0.172, 0.25, 0.05)
  // the dial, and the sun going down in the loudspeaker
  w.face(p, n, [[0, 0.252, 0.012], ...arc(0, 0.252, 0.098, 0, PI, 0.012)], 0); p.ink('wood', PAINT.post); p.tube(arc(0, 0.252, 0.103, 0, PI, 0.014), 0.015, 6); p.ink('brick', PAINT.metal); p.group(() => { p.move(0, 0.256, 0.014); p.ball(0, 0, 0, 0.017, { seg: 8, rings: 5 }); p.rz(-0.35); p.box(-0.003, 0.01, 0.002, 0.003, 0.075, 0.007) })
  w.face(p, n, arc(-0.07, 0.127, 0.074, 0, TAU, 0.012, 18).slice(0, -1), 2); p.ink('wood', PAINT.post); p.tube(arc(-0.07, 0.127, 0.077, 0, TAU, 0.014, 18), 0.014, 6); for (const q of [0.3, 0.93, 1.57, 2.21, 2.84]) wood([-0.07, 0.108, 0.016], [-0.07 + cos(q) * 0.07, 0.108 + sin(q) * 0.07, 0.016], 0.006); p.ink('sea', PAINT.board); p.poly([...arc(-0.07, 0.127, 0.068, PI + 0.3, TAU - 0.3, 0.02, 8)].map((v): V2 => [v[0], v[1]]), 0.02)
  // the round window over the round door
  for (const [x, y, R] of [[0.085, 0.183, 0.029], [0.098, 0.066, 0.05]] as const) { w.face(p, n, arc(x, y, R, 0, TAU, 0.012, 14).slice(0, -1), 0); p.ink(R > 0.04 ? 'brass' : 'wood', R > 0.04 ? PAINT.metal : PAINT.post); p.tube(arc(x, y, R + 0.003, 0, TAU, 0.014, 14), 0.009, 5) }
  // valves on the lace
  for (const [x, z, h] of [[-0.03, -0.09, 0.105], [0.045, -0.06, 0.08], [0.1, -0.09, 0.066]] as const) p.group(() => { p.move(x, H + 0.026, z); p.ink('copper', PAINT.metal); p.lathe([[0.03, 0], [0.03, 0.018], [0.022, 0.022]], 10); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, b = ((i + 1) / 8) * TAU, q = (t: number, r: number, y: number): V3 => [sin(t) * r, y, cos(t) * r]; w.face(p, n, [q(a, 0.022, 0.02), q(b, 0.022, 0.02), q(b, 0.021, h), q(a, 0.021, h)], 3); w.face(p, n, [q(a, 0.021, h), q(b, 0.021, h), [0, h + 0.016, 0]], 3) } })
  box(p, 'teal', PAINT.cloth, -0.14, H + 0.026, -0.13, -0.075, H + 0.062, -0.06) // the armchair
  // the headphones, and the bulb that is the light of the house
  const z = -D * 0.5, band: V3[] = [[-0.225, 0.2, z], [-0.262, 0.32, z], [-0.245, 0.47, z], [-0.15, 0.6, z], [0, 0.645, z], [0.15, 0.6, z], [0.245, 0.47, z], [0.262, 0.32, z], [0.225, 0.2, z]]; p.ink('dark', PAINT.metal); p.tube(band, 0.017, 7)
  for (const s of [-1, 1]) p.group(() => { p.move(s * 0.205, 0.265, z); p.rz(-s * PI / 2); p.ink('dark', PAINT.metal); p.lathe([[0.072, 0.012], [0.066, 0.04], [0.02, 0.05], [0.002, 0.05]], 14); p.ink('brick', PAINT.leather); p.lathe([[0.03, -0.016], [0.06, -0.022], [0.08, 0], [0.074, 0.02], [0.05, 0.024]], 14); p.ink('wood', PAINT.post); p.lathe([[0.026, -0.05], [0.026, -0.01]], 8) })
  p.group(() => { p.move(0, 0.655, z); p.ink('brass', PAINT.metal); p.lathe([[0.03, 0], [0.03, 0.026], [0.02, 0.03]], 10); const prof: V2[] = [[0.018, 0.028], [0.044, 0.062], [0.046, 0.09], [0.028, 0.118], [0.002, 0.128]]; for (let i = 0; i < 10; i++) for (let k = 1; k < prof.length; k++) { const a = (i / 10) * TAU, b = ((i + 1) / 10) * TAU, [r0, y0] = prof[k - 1]!, [r1, y1] = prof[k]!, q = (t: number, r: number, y: number): V3 => [sin(t) * r, y, cos(t) * r]; w.face(p, n, [q(a, r0, y0), q(b, r0, y0), q(b, r1, y1), q(a, r1, y1)], 3) } })
  w.glow(p, n, [0, 0.72, z], 0.3, 1.1); w.glow(p, n, [0, 0.2, 0.08], 0.36, 1); p.zone = land
}
function dinghy(p: Pen, mat: string, l: number): void { p.ink(mat, PAINT.board); p.wear = 0.4; const n = 7, st = Array.from({ length: n + 1 }, (_, i) => { const t = i / n * 2 - 1, b = l * 0.24 * (1 - abs(t) ** 2.4), y = l * (0.2 + 0.09 * t * t); return [t * l * 0.5, b, y] as const }); for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const [x0, b0, y0] = st[i]!, [x1, b1, y1] = st[i + 1]!, q: V3[] = [[x0, 0, s * b0 * 0.6], [x1, 0, s * b1 * 0.6], [x1, y1, s * b1], [x0, y0, s * b0]]; p.quad(...(s > 0 ? q : [q[1]!, q[0]!, q[3]!, q[2]!]) as [V3, V3, V3, V3]) } p.ink('wood', PAINT.plank); for (let i = 0; i < n; i++) { const [x0, b0, y0] = st[i]!, [x1, b1, y1] = st[i + 1]!; p.quad([x0, y0 * 0.6, b0 * 0.9], [x1, y1 * 0.6, b1 * 0.9], [x1, y1 * 0.6, -b1 * 0.9], [x0, y0 * 0.6, -b0 * 0.9]) } }
/** white and red, thinner to the top, a gallery with a rail, and the lamp under its copper cap */
function lighthouse(p: Pen, w: Panes, n: number, H: number): void {
  const R = (y: number): number => mixed(0.105, 0.068, y / (H * 0.74)); p.ink('stone', PAINT.blocks); p.lathe([[0.15, 0], [0.145, 0.05], [0.12, 0.06]], 16)
  for (let i = 0; i < 5; i++) { const y0 = 0.055 + (i * (H * 0.74 - 0.055)) / 5, y1 = 0.055 + ((i + 1) * (H * 0.74 - 0.055)) / 5; p.ink(i % 2 ? 'coral' : 'bone', PAINT.plaster); p.wear = 0.5; p.lines = 0.4; p.lathe([[R(y0), y0], [R(y1), y1]], 18) }
  const y = H * 0.74; p.ink('iron', PAINT.metal); p.lathe([[0.066, y - 0.02], [0.1, y], [0.1, y + 0.016], [0.05, y + 0.016]], 18); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; p.group(() => { p.move(cos(a) * 0.092, y + 0.014, sin(a) * 0.092); p.lathe([[0.004, 0], [0.004, 0.046]], 4) }) } p.part(); p.lathe([[0.095, y + 0.056], [0.099, y + 0.06], [0.095, y + 0.064], [0.09, y + 0.06]], 18)
  p.ink('brass', PAINT.metal); p.lathe([[0.052, y + 0.016], [0.052, y + 0.03]], 14); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; p.group(() => { p.move(cos(a) * 0.05, y + 0.03, sin(a) * 0.05); p.lathe([[0.005, 0], [0.005, 0.105]], 4) }) }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, b = ((i + 1) / 12) * TAU; w.face(p, n, [[sin(a) * 0.043, y + 0.03, cos(a) * 0.043], [sin(b) * 0.043, y + 0.03, cos(b) * 0.043], [sin(b) * 0.043, y + 0.135, cos(b) * 0.043], [sin(a) * 0.043, y + 0.135, cos(a) * 0.043]], 3) }
  p.ink('coral', PAINT.metal); p.lathe([[0.076, y + 0.13], [0.074, y + 0.142], [0.045, y + 0.185], [0.012, y + 0.205], [0.012, y + 0.225], [0.002, y + 0.24]], 16); for (const [h, a] of [[0.2, 0.3], [0.38, 0.1], [0.52, 0.4]] as const) p.group(() => { p.ry(a + PI * 0.12); w.add(p, n, -0.014, H * h, 0.014, H * h + 0.04, R(H * h) + 0.003) })
  w.glow(p, n, [0, y + 0.085, 0], 0.5, 1.15)
}

/** A city down the inside of a well. The front of the rock is cut away, as in a model in a school, so one looks down on all of its streets and on the water at the bottom. */
const deepwick: Model = (p, m, w, list, r) => {
  const rim = (a: number): number => mixed(0.44, 1.24, soft((1 - sin(a)) / 2)) + 0.025 * sin(a * 6) + 0.018 * sin(a * 13), out = (a: number): number => 1.1 + 0.03 * sin(a * 5 + 2) + 0.02 * sin(a * 12), Y = [0.93, 0.64, 0.38], O = [0.99, 0.8, 0.6], I = [0.8, 0.6, 0.4]
  wall(p, 'rock', PAINT.plaster, 0, TAU, (a: number) => out(a) + 0.03, TOP, out, rim, true, 56, 1); ledge(p, 'moss', PAINT.cobble, 0, TAU, 0.985, out, rim, 56, 1); rocks(p, r, 0, TAU, 1.08, 24, 'rock')
  // the shaft: three streets, each a step further in and down. In front they run into the cut and end there
  for (let k = 0; k < 3; k++) { const top = k ? (a: number): number => min(rim(a), Y[k - 1]!) : rim, here = (a: number): number => min(rim(a) - 0.004, Y[k]!); wall(p, k === 1 ? 'jade' : 'rock', PAINT.blocks, 0, TAU, O[k]!, here, O[k]!, top, false, 56); ledge(p, 'rock', PAINT.cobble, 0, TAU, I[k]!, O[k]!, here, 56) }
  wall(p, 'teal', PAINT.blocks, 0, TAU, I[2]!, TOP + 0.05, I[2]!, (a: number) => min(rim(a) - 0.004, Y[2]!), false, 40); w.pool(p, WHOLE + 1, I[2]! + 0.01, TOP + 0.06, true)
  const share = [15, 14, 11], arcs = [1.36, 1.86, 2.42], spot = (h: House): [number, number, number] => { let j = h.j, k = 0; while (k < 2 && j >= share[k]!) { j -= share[k]!; k++ } const n = k < 2 ? share[k]! : list.length - share[0]! - share[1]!; return [k, -PI / 2 + ((j + 0.5) / n - 0.5) * 2 * arcs[k]!, j] }
  for (const h of list) { const [k, a] = spot(h), wide = ((2 * arcs[k]! * (O[k]! - 0.07)) / (k === 2 ? 11 : share[k]!)) * 0.9; round(p, a, O[k]! - 0.075, Y[k]!, false, () => { p.move(0, 0, 0); house(p, w, h, r, { w: min(0.19, wide), h: r.range(0.12, 0.155), d: 0.075, roof: r.pick(['flat', 'dome', 'gable'] as const), rise: 0.065, wide: 2, floors: 1, tint: k === 2 ? 1 : 0 }) }) }
  // a crane on the rim holds a bucket over the middle of the well
  p.group(() => { const e = 0.98, y = rim(0) - 0.02, top = y + 0.62; m.post([e, y, 0], [e, top, 0], 0.036, { sides: 7, crooked: 0 }); m.post([e, y + 0.2, 0], [e - 0.42, top + 0.02, 0], 0.022, { sides: 6, crooked: 0 }); m.post([e + 0.08, top + 0.03, 0], [0.02, top + 0.09, 0], 0.03, { sides: 7, crooked: 0 }); m.rope([[0.06, top + 0.06, 0], [0.06, 0.78, 0]], 0.01, { ink: 0.5 }); p.move(0.06, 0.66, 0); p.ink('copper', PAINT.metal); p.lathe([[0.05, 0], [0.074, 0.115]], 10); p.ink('dark', PAINT.plank); p.lathe([[0.068, 0.1], [0.002, 0.1]], 10) })
  for (let i = 0; i < 12; i++) { const a = r.range(-PI * 1.05, 0.05 * PI); tree(p, cos(a) * 1.05, rim(a), sin(a) * 1.05, r.range(0.7, 1.05), 'round', r) }
  for (let i = 0; i < 5; i++) w.glow(p, list[list.length - 1 - i * 2]!.n, [r.range(-0.2, 0.2), TOP + 0.1, r.range(-0.2, 0.2)], 0.24, 0.5, 1)
  return pinned(list, h => { const [k, a] = spot(h); return [cos(a) * (O[k]! - 0.1), Y[k]! + 0.24, sin(a) * (O[k]! - 0.1)] })
}

/** A wheel with teeth, standing upright, its axle along z. n: how many teeth. */
export function gear(p: Pen, mat: string, rad: number, thick: number, n: number, hole = 0.2, spokes = 5): void {
  const ring: V2[] = []; for (let i = 0; i < n; i++) for (const [q, d] of [[0, 0], [0.18, 1], [0.44, 1], [0.62, 0]] as const) { const a = ((i + q) / n) * TAU, R = rad * (d ? 1 : 0.84); ring.push([cos(a) * R, sin(a) * R]) }
  const holes: V2[][] = Array.from({ length: spokes }, (_, k) => { const c = (k / spokes) * TAU, half = (TAU / spokes) * 0.36, A: V2[] = []; for (let i = 0; i <= 5; i++) { const a = c - half + (2 * half * i) / 5; A.push([cos(a) * rad * 0.68, sin(a) * rad * 0.68]) } for (let i = 5; i >= 0; i--) { const a = c - half * 0.72 + (2 * half * 0.72 * i) / 5; A.push([cos(a) * rad * (hole + 0.12), sin(a) * rad * (hole + 0.12)]) } return A })
  p.ink(mat, PAINT.metal); p.wear = 0.5; p.slab(ring, 0, thick, { holes, back: true }); p.ink('iron', PAINT.metal); p.group(() => { p.rx(PI / 2); p.lathe([[rad * hole * 0.62, 0], [rad * hole * 0.62, thick + 0.018], [0.002, thick + 0.024]], 10) })
}
/** What turns on the models, in their own measure: chart.ts makes a mesh of each. by: how fast and which way, so that teeth meet (a wheel with half as many turns twice as fast) */
export const WHEELS: { on: IslandId; at: V3; r: number; teeth: number; by: number; mat: string; yaw: number }[] = [
  { on: 'cogwick', at: [0.12, TOP + 1.3, 0.1], r: 0.42, teeth: 14, by: 0.5, mat: 'brass', yaw: 0 }, { on: 'cogwick', at: [-0.41, TOP + 1.16, 0.11], r: 0.2, teeth: 7, by: -1, mat: 'copper', yaw: 0 },
]
/** how high the carousel stands */
export const RIDE = TOP + 0.075
/** A clockwork foundry wound round a tower. */
const TURNS = 2.3
const cogwick: Model = (p, m, w, list, r) => {
  const a0 = PI * 1.06, y = (t: number): number => TOP + 0.06 + 0.62 * t, a = (t: number): number => a0 - t * TURNS * TAU, R = (t: number): number => mixed(1.09, 0.8, t), I = (t: number): number => mixed(0.78, 0.5, t), core = 0.5, top = TOP + 0.86
  p.ink('#6d4636', PAINT.cobble); p.lathe([[1.13, TOP], [1.11, TOP + 0.05], [0.4, TOP + 0.05]], 44); rocks(p, r, 0, TAU, 1.1, 18, 'stone', 0.7)
  // the works: a drum of brick that gets narrower with the street, copper bands round it, windows of its own between the houses
  p.ink('brick', PAINT.brick); p.wear = 0.8; p.lines = 0.7; p.lathe([[0.82, TOP + 0.04], [0.68, TOP + 0.3], [0.56, TOP + 0.56], [core, top]], 30, { soft: 0.99 }); for (const [q, h] of [[0.56, 0.62], [core + 0.01, 0.8]] as const) { p.ink('copper', PAINT.metal); p.lathe([[q + 0.004, TOP + h], [q + 0.026, TOP + h + 0.008], [q + 0.024, TOP + h + 0.034], [q, TOP + h + 0.042]], 30) }
  // the street that climbs round it, a ramp of iron plates with a copper edge
  const n = 108, P = (i: number, q: number, d: number): V3 => { const t = i / n; return [cos(a(t)) * q, y(t) + d, sin(a(t)) * q] }; p.ink('steel', PAINT.planks); p.lines = 0.7; p.wear = 0.6
  for (let i = 0; i < n; i++) { const t = i / n, u = (i + 1) / n; p.quad(P(i, R(t), 0), P(i, I(t) - 0.08, 0), P(i + 1, I(u) - 0.08, 0), P(i + 1, R(u), 0)) } p.ink('copper', PAINT.metal); for (let i = 0; i < n; i++) { const t = i / n, u = (i + 1) / n; p.quad(P(i + 1, R(u), -0.04), P(i, R(t), -0.04), P(i, R(t), 0.004), P(i + 1, R(u), 0.004)) } p.quad(P(n, R(1), -0.04), P(n, I(1) - 0.08, -0.04), P(n, I(1) - 0.08, 0), P(n, R(1), 0))
  p.ink('brick', PAINT.brick); for (let i = 0; i < n; i++) { const t = i / n, u = (i + 1) / n; p.quad(P(i + 1, R(u) - 0.03, -y(u) + TOP + 0.05), P(i, R(t) - 0.03, -y(t) + TOP + 0.05), P(i, R(t) - 0.03, -0.03), P(i + 1, R(u) - 0.03, -0.03)) }
  // the houses stand in front, where one can see them. Behind the tower the street runs through the works
  const spot = (h: House): number => { const u = h.t * TURNS, k = Math.floor(u); return max(0.012, min(0.99, (k - 0.03 + 0.62 * (u - k)) / TURNS)) }
  for (const h of list) { const t = spot(h); round(p, a(t), R(t) - 0.06, y(t), true, () => house(p, w, h, r, { w: r.range(0.2, 0.235), h: r.range(0.14, 0.17), d: 0.17, roof: r.pick(['gable', 'side', 'side'] as const), rise: 0.085, wide: 2, floors: 1 })) }
  // its roof, two chimneys behind it, and the bearing the great wheel turns in
  p.ink('teal', PAINT.tile); p.wear = 0.5; p.lathe([[core + 0.06, top - 0.012], [core + 0.06, top + 0.016], [core * 0.5, top + 0.15], [0.002, top + 0.17]], 26); p.ink('copper', PAINT.metal); p.lathe([[core + 0.066, top - 0.012], [core + 0.074, top + 0.006], [core + 0.062, top + 0.022]], 26)
  for (const [x, z, h] of [[-0.24, -0.22, 0.4], [0.02, -0.32, 0.32]] as const) p.group(() => { p.move(x, top, z); p.ink('brick', PAINT.brick); p.lathe([[0.07, 0], [0.052, h]], 12); p.ink('copper', PAINT.metal); p.lathe([[0.052, h], [0.068, h + 0.012], [0.068, h + 0.045], [0.044, h + 0.045], [0.044, h]], 12) })
  p.ink('iron', PAINT.metal); for (const x of [-0.05, 0.05]) p.box(0.12 + x - 0.018, top + 0.04, 0.0, 0.12 + x + 0.018, top + 0.5, 0.09)
  // the yard: heaps of coal, crates, a barrow's worth of iron
  for (const [q, k] of [[2.55, 0.09], [2.8, 0.06], [0.5, 0.07]] as const) p.group(() => { p.move(cos(q) * 0.98, TOP + 0.04, sin(q) * 0.98); p.ink('dark', PAINT.stone); p.lathe([[k, 0], [k * 0.6, k * 0.5], [0.004, k * 0.85]], 7, { soft: 0.99, mod: w => 1 + 0.15 * sin(w * 3 + q) }) }); void m
  return pinned(list, h => { const t = spot(h), q = a(t); return [cos(q) * (R(t) - 0.14), y(t) + 0.24, sin(q) * (R(t) - 0.14)] })
}

/** A night fair on one flat ring, with the great carousel in the middle. Its canvas glows from inside. */
const foxwick: Model = (p, m, w, list, r) => {
  const y = TOP + 0.07, land = p.zone; p.ink('#5d3b72', PAINT.cobble); p.lathe([[1.12, TOP], [1.09, y], [0.002, y]], 44); ledge(p, 'sand', PAINT.cobble, 0, TAU, 0.5, 0.66, y + 0.004, 40); rocks(p, r, 0, TAU, 1.08, 16, 'rock', 0.8)
  const angle = (h: House): number => PI * 0.5 + 0.35 + (h.j / list.length) * TAU
  for (const h of list) round(p, angle(h), 0.86, y, sin(angle(h)) > -0.2, () => { tent(p, w, h, r, 0.15 + 0.012 * (h.j % 3), 0.32 + 0.035 * (h.j % 2)) })
  // strings of lamps from the carousel's top to every tent
  const hub: V3 = [0, y + 0.98, 0]; for (const h of list) { const a = angle(h), end: V3 = [cos(a) * 0.86, y + 0.33 + 0.035 * (h.j % 2), sin(a) * 0.86], path = Array.from({ length: 9 }, (_, i): V3 => { const t = i / 8; return [mixed(hub[0], end[0], t), mixed(hub[1], end[1], t) - 0.13 * sin(PI * t), mixed(hub[2], end[2], t)] }); m.rope(path, 0.0045, { mat: 'dark', ink: 0 }); for (const i of [2, 4, 6]) { const q = path[i]!; p.zone = h.n; p.ink(['lampGold', 'lampCoral', 'lampMint'][(i / 2 + h.j) % 3]!, PAINT.plaster); p.zone = land; w.glow(p, h.n, [q[0], q[1] - 0.012, q[2]], 0.07, 1.2); for (const s of [0, 1]) p.group(() => { p.move(q[0], q[1] - 0.014, q[2]); p.ry((s * PI) / 2); w.add(p, h.n, -0.013, -0.015, 0.013, 0.013, 0, 3) }) } }
  for (let i = 0; i < 7; i++) { const a = r() * TAU; tree(p, cos(a) * 1.02, y, sin(a) * 1.02, 0.8, 'round', r) }
  return pinned(list, h => { const a = angle(h); return [cos(a) * 0.86, y + 0.4, sin(a) * 0.86] })
}
/** a striped tent with a scalloped rim and a ball on top. All of its canvas is a pane: lit, it glows */
function tent(p: Pen, w: Panes, h: House, r: Rng, R: number, H: number): void {
  const n = 12, wallY = H * 0.46, pt = (i: number, q: number, y: number): V3 => { const a = (i / n) * TAU; return [sin(a) * q, y, cos(a) * q - R * 0.4] }, land = p.zone; p.zone = h.n
  for (let i = 0; i < n; i++) { p.ink(i % 2 ? h.wall : h.trim, PAINT.cloth); p.wear = 0.2; const a = pt(i, R * 0.92, 0), b = pt(i + 1, R * 0.92, 0), c = pt(i + 1, R, wallY), d = pt(i, R, wallY); if (i === 0 || i === n - 1) w.face(p, h.n, [a, b, c, d], 2); else p.quad(a, b, c, d); p.quad(pt(i, R * 1.14, wallY - 0.012), pt(i + 1, R * 1.14, wallY - 0.012), pt(i + 1, 0.004, H), pt(i, 0.004, H)); p.tri(pt(i, R * 1.14, wallY - 0.012), pt(i + 0.5, R * 1.13, wallY - 0.045), pt(i + 1, R * 1.14, wallY - 0.012)) }
  p.zone = land; p.ink('gold', PAINT.metal); p.group(() => { p.move(0, H, -R * 0.4); p.lathe([[0.004, -0.01], [0.004, 0.02], [0.013, 0.03], [0.004, 0.045]], 7) }); w.glow(p, h.n, [0, H * 0.35, R * 0.4], 0.26, 0.9); void r
}
/** The carousel turns, so it is drawn by itself: everything of it round x 0, z 0, standing on y 0. */
export function carousel(p: Pen, w: Panes, n: number): void {
  p.ink('violet', PAINT.board); p.lathe([[0.42, 0], [0.42, 0.05], [0.002, 0.05]], 28); p.ink('gold', PAINT.metal); p.lathe([[0.425, 0.012], [0.436, 0.02], [0.425, 0.034]], 28)
  p.ink('cream', PAINT.board); p.lathe([[0.11, 0.05], [0.1, 0.5]], 14); const k = 16
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; p.group(() => { p.move(cos(a) * 0.33, 0.05, sin(a) * 0.33); p.ink('gold', PAINT.metal); p.lathe([[0.008, 0], [0.008, 0.46]], 6); p.ry(-a); p.move(0, 0.13 + 0.05 * (i % 2), 0); fox(p, ['copper', 'bone', 'coral', 'mustard'][i % 4]!) }) }
  for (let i = 0; i < k; i++) { const a = (i / k) * TAU, b = ((i + 1) / k) * TAU, q = (x: number, R: number, y: number): V3 => [sin(x) * R, y, cos(x) * R]; p.ink(i % 2 ? 'violet' : 'lime', PAINT.cloth); p.wear = 0.2; p.quad(q(a, 0.47, 0.5), q(b, 0.47, 0.5), q(b, 0.05, 0.76), q(a, 0.05, 0.76)); p.quad(q(a, 0.47, 0.44), q(b, 0.47, 0.44), q(b, 0.47, 0.5), q(a, 0.47, 0.5)) }
  p.ink('gold', PAINT.metal); p.lathe([[0.06, 0.75], [0.05, 0.79], [0.012, 0.81], [0.012, 0.85], [0.036, 0.875], [0.036, 0.9], [0.002, 0.935]], 12); for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * TAU; p.group(() => { p.ry(a); w.add(p, n, -0.02, 0.455, 0.02, 0.487, 0.476, 3) }) } w.glow(p, n, [0, 0.3, 0.1], 0.62, 0.8)
}
/** a wooden fox to ride on */
function fox(p: Pen, mat: string): void {
  p.ink(mat, PAINT.board); p.wear = 0.4; const B = (x: number, y: number, z: number, a: number, b: number, c: number): void => { p.box(x - a, y - b, z - c, x + a, y + b, z + c, { tx: a * 0.2, tz: c * 0.2, skip: '' }) }
  B(0, 0.055, 0, 0.022, 0.024, 0.058); B(0, 0.1, 0.06, 0.018, 0.02, 0.022); p.poly([[-0.018, 0.118], [-0.006, 0.118], [-0.014, 0.142]], 0.06); p.poly([[0.018, 0.118], [0.006, 0.118], [0.014, 0.142]], 0.06); for (const [x, z] of [[-0.014, 0.04], [0.014, 0.04], [-0.014, -0.04], [0.014, -0.04]] as const) B(x, 0.015, z, 0.006, 0.02, 0.007); p.group(() => { p.move(0, 0.075, -0.06); p.rx(-0.7); p.lathe([[0.004, -0.01], [0.02, 0.03], [0.014, 0.06], [0.002, 0.085]].map(([a, b]) => [a!, b!] as V2), 7) })
}

/** An observatory of glass and silver on three steps, above a sea of cloud. */
const starwick: Model = (p, _m, w, list, r) => {
  const Rt = [1.02, 0.77, 0.52], Yt = [TOP + 0.13, TOP + 0.37, TOP + 0.61], top = TOP + 0.84, share = [13, 11, 8]
  for (let k = 0; k < 3; k++) { p.ink(k === 1 ? 'ice' : 'silver', PAINT.blocks); p.wear = 0.3; p.lines = 0.5; p.lathe([[Rt[k]!, (k ? Yt[k - 1]! : TOP) - 0.01], [Rt[k]! - 0.015, Yt[k]!]], 40); p.ink('snow', PAINT.board); p.lathe([[Rt[k]! - 0.016, Yt[k]! - 0.03], [Rt[k]! + 0.018, Yt[k]! - 0.02], [Rt[k]! + 0.018, Yt[k]!], [k < 2 ? Rt[k + 1]! - 0.03 : 0.3, Yt[k]!]], 40) }
  p.ink('ice', PAINT.blocks); p.lathe([[0.31, Yt[2]!], [0.3, top]], 28)
  const spot = (h: House): [number, number] => { let j = h.j, k = 0; while (k < 2 && j >= share[k]!) { j -= share[k]!; k++ } return [k, PI / 2 + (0.5 - (j + 0.5) / share[k]!) * 2 * [2.05, 2.05, 2.0][k]!] }
  for (const h of list) { const [k, a] = spot(h); round(p, a, Rt[k]! - 0.035, Yt[k]!, true, () => house(p, w, h, r, { w: r.range(0.165, 0.195), h: r.range(0.13, 0.17), d: 0.15, roof: r.pick(['dome', 'gable', 'dome', 'flat'] as const), rise: 0.09, wide: 2, floors: 1, tint: 2 })) }
  // the great dome, open by a slit, the telescope looks out of it at the sky on the left
  const last = list[list.length - 1]!; p.ink('silver', PAINT.board); p.lathe([[0.345, top - 0.02], [0.345, top + 0.02], [0.32, top + 0.03]], 30)
  const D = 0.31, slit = PI * 0.62, half = 0.24, prof = Array.from({ length: 8 }, (_, i): V2 => { const q = (i / 7) * (PI / 2); return [max(0.003, cos(q) * D), top + 0.03 + sin(q) * D * 0.96] }); p.ink('#7f9cc4', PAINT.boards); p.wear = 0.3; p.lathe(prof, 26, { soft: 0.3, a0: slit + half, a1: slit + TAU - half }); p.ink('dark', PAINT.metal); p.lathe(prof.map(([q, h]): V2 => [q * 0.93, h - 0.006]), 8, { soft: 0.3, a0: slit - half * 1.2, a1: slit + half * 1.2 })
  p.group(() => { p.move(0, top + 0.12, 0); p.ry(slit); p.rx(PI / 2 - 0.62); p.ink('gold', PAINT.metal); p.lathe([[0.034, 0], [0.034, 0.24], [0.046, 0.245], [0.046, 0.36], [0.054, 0.365], [0.054, 0.46], [0.047, 0.46], [0.045, 0.44]], 12); p.move(0, 0.445, 0); p.rx(-PI / 2); w.face(p, last.n, Array.from({ length: 10 }, (_, i): V3 => { const q = (i / 10) * TAU; return [cos(q) * 0.044, sin(q) * 0.044, 0] }), 3); w.glow(p, last.n, [0, 0, 0.03], 0.3, 1, 2) })
  // golden rings of the planets round the dome
  for (const [R, tilt, t] of [[0.47, 0.34, 0.2], [0.56, -0.26, 1.5]] as const) p.group(() => { p.move(0, top + 0.16, 0); p.ry(t); p.rx(tilt); p.ink('gold', PAINT.metal); p.lathe([[R, -0.007], [R + 0.012, 0], [R, 0.007], [R - 0.012, 0], [R, -0.007]], 44); p.group(() => { p.move(R, 0, 0); p.ink(t > 1 ? 'violet' : 'coral', PAINT.board); p.ball(0, 0, 0, 0.034, { seg: 9, rings: 6 }) }) })
  for (const s of [-1, 1]) { p.ink('gold', PAINT.metal); p.box(s * 0.335 - 0.008, top + 0.0, -0.012, s * 0.335 + 0.008, top + 0.17, 0.012) }
  clouds(p, r)
  return pinned(list, h => { const [k, a] = spot(h); return [cos(a) * (Rt[k]! - 0.1), Yt[k]! + 0.27, sin(a) * (Rt[k]! - 0.1)] })
}
/** clouds of cotton wool round the foot, low in front so nothing is hidden */
function clouds(p: Pen, r: Rng): void { for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU + r.range(-0.08, 0.08), front = (1 + sin(a)) / 2, k = mixed(0.17, 0.1, front) * r.range(0.85, 1.15); p.group(() => { p.move(cos(a) * 1.05, TOP + k * 0.35, sin(a) * 1.05); if (i % 3 === 0) p.ink('snow', PAINT.cloth); p.wear = 0; p.lines = 0; p.ball(0, 0, 0, k, { seg: 9, rings: 6, sy: 0.74 }) }) } }

/** A mountain of lanterns. The street winds up to the Great Lamp. */
const dawnwick: Model = (p, _m, w, list, r) => {
  const turns = 1.95, a0 = PI * 1.12, y = (t: number): number => TOP + 0.09 + 0.86 * t, a = (t: number): number => a0 - t * turns * TAU, R = (t: number): number => mixed(1.0, 0.42, t), top = TOP + 1.16
  // the rock: at every height it's as wide as the road up there, with folds and steps in it
  const hill = (h: number, q: number): number => { const t = max(0, min(1, (h - TOP - 0.05) / 0.92)); return mixed(0.97, 0.3, t) * (1 + 0.045 * sin(q * 5 + h * 4) + 0.03 * sin(q * 9 + h * 11)) }, rows = 11
  p.ink('sand', PAINT.plaster); p.wear = 0.7; p.lines = 0.9; for (let i = 0; i < rows; i++) { const h0 = mixed(TOP, top, i / rows), h1 = mixed(TOP, top, (i + 1) / rows); if (i % 3 === 0) p.ink(i ? 'stone' : 'sand', PAINT.plaster); p.wear = 0.7; let prev: [number, number] | null = null; for (let j = 0; j <= 40; j++) { const q = (j / 40) * TAU, A = hill(h0, q) + (i === 0 ? 0.12 : 0), B = hill(h1, q), n: V3 = [cos(q), (A - B) / (h1 - h0), sin(q)], u = q * 0.8, v: [number, number] = [p.vert(cos(q) * A, h0, sin(q) * A, ...n, u, h0), p.vert(cos(q) * B, h1, sin(q) * B, ...n, u, h1)]; if (prev) p.face(prev[0], v[0], v[1], prev[1]); prev = v } }
  p.ink('sand', PAINT.cobble); p.lathe([[0.36, top - 0.01], [0.002, top + 0.005]], 24)
  const n = 96, P = (i: number, q: number, d: number): V3 => { const t = i / n; return [cos(a(t)) * q, y(t) + d, sin(a(t)) * q] }, inner = (t: number): number => max(0.2, R(t) - 0.24); p.ink('sand', PAINT.cobble); p.lines = 0.5; for (let i = 0; i < n; i++) { const t = i / n, u = (i + 1) / n; p.quad(P(i, R(t) + 0.03, 0), P(i, inner(t), 0), P(i + 1, inner(u), 0), P(i + 1, R(u) + 0.03, 0)) }
  p.ink('stone', PAINT.blocks); for (let i = 0; i < n; i++) { const t = i / n, u = (i + 1) / n; p.quad(P(i + 1, R(u) + 0.05, -0.11), P(i, R(t) + 0.05, -0.11), P(i, R(t) + 0.03, 0), P(i + 1, R(u) + 0.03, 0)) }
  const spot = (h: House): number => { const u = h.t * turns, k = Math.floor(u), f = u - k; return max(0.01, min(0.985, (k + 0.02 + 0.6 * f) / turns)) }
  for (const h of list) { const t = spot(h); round(p, a(t), R(t) - 0.05, y(t), true, () => { house(p, w, h, r, { w: mixed(0.23, 0.185, t), h: r.range(0.13, 0.16), d: 0.15, roof: r.pick(['side', 'gable', 'side'] as const), rise: 0.095, wide: 2, floors: 1, glow: 1.1 }); for (const s of [-1, 1]) paperLamp(p, w, h.n, [s * mixed(0.15, 0.12, t), 0.12, 0.03], 0.02) }) }
  for (let i = 0; i < 16; i++) { const t = r.range(0.05, 0.85), q = a(t) + (r.chance(0.5) ? 0.15 : 0); const e = hill(y(t) + 0.12, q) * 0.99; tree(p, cos(q) * e, y(t) + 0.1, sin(q) * e, r.range(0.7, 1.15), 'cypress', r) } rocks(p, r, 0, TAU, 1.07, 24)
  greatLamp(p, w, list[list.length - 1]!.n, top)
  return pinned(list, h => { const t = spot(h), q = a(t); return [cos(q) * (R(t) - 0.12), y(t) + 0.26, sin(q) * (R(t) - 0.12)] })
}
/** a paper lantern the size of a berry on a bent wire */
function paperLamp(p: Pen, w: Panes, n: number, at: V3, s: number): void { p.group(() => { p.move(...at); for (const k of [0, 1]) p.group(() => { p.ry((k * PI) / 2 + 0.4); w.face(p, n, [[-s * 0.6, -s, 0], [s * 0.6, -s, 0], [s, 0, 0], [s * 0.6, s, 0], [-s * 0.6, s, 0], [-s, 0, 0]], 3) }); p.ink('dark', PAINT.post); p.lathe([[0.003, s], [0.003, s * 2.2]], 4); w.glow(p, n, [0, 0, 0.01], s * 4.2, 1) }) }
/** the lamp on the mountain: a cage of gold round pale glass, under a roof like a bell */
function greatLamp(p: Pen, w: Panes, n: number, y: number): void {
  p.ink('stone', PAINT.blocks); p.lathe([[0.26, y - 0.03], [0.25, y + 0.05], [0.2, y + 0.055]], 18); p.ink('gold', PAINT.metal); p.lathe([[0.2, y + 0.05], [0.215, y + 0.07], [0.19, y + 0.09]], 18); const k = 14, H = 0.36, R = (t: number): number => 0.155 + 0.045 * sin(PI * t)
  for (let i = 0; i < k; i++) for (let j = 0; j < 4; j++) { const a = (i / k) * TAU, b = ((i + 1) / k) * TAU, t0 = j / 4, t1 = (j + 1) / 4, q = (x: number, t: number): V3 => [sin(x) * R(t), y + 0.085 + H * t, cos(x) * R(t)]; w.face(p, n, [q(a, t0), q(b, t0), q(b, t1), q(a, t1)], 3) }
  for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU + 0.2; for (let j = 0; j < 4; j++) { const t0 = j / 4, t1 = (j + 1) / 4, q = (t: number, d: number): V3 => [sin(a) * (R(t) + 0.006) + cos(a) * d, y + 0.085 + H * t, cos(a) * (R(t) + 0.006) - sin(a) * d]; if (j === 0) p.ink('gold', PAINT.metal); p.quad(q(t0, -0.007), q(t0, 0.007), q(t1, 0.007), q(t1, -0.007)) } }
  const z = y + 0.085 + H; p.ink('coral', PAINT.metal); p.lathe([[0.25, z - 0.03], [0.262, z - 0.012], [0.19, z + 0.06], [0.1, z + 0.12], [0.045, z + 0.19], [0.03, z + 0.2]], 18); p.ink('gold', PAINT.metal); p.lathe([[0.03, z + 0.195], [0.042, z + 0.215], [0.02, z + 0.24], [0.004, z + 0.3]], 10); w.glow(p, n, [0, y + 0.26, 0.05], 0.85, 1.25)
}
const MODELS: Record<IslandId, Model> = { saltwick, deepwick, cogwick, foxwick, starwick, dawnwick }
