// Plain bodies for the ink test: a ball, a bent arm, a hanging coat, a mannequin without a face. Nobody from the game.
// Every point of the skin carries the numbers the ink needs, see `Skin`.
import { BufferGeometry, Float32BufferAttribute, Matrix4, Quaternion, Vector3 } from 'three'

export type V = [number, number, number]
const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
const dot = (a: V, b: V): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (a: V): V => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
const mix = (a: number, b: number, t: number): number => a + (b - a) * t
const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x))
const smooth = (a: number, b: number, x: number): number => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }

/** which drawing a part uses on the sheet of drawn shadows (ink-drawn.ts) */
export type Kind = 'ball' | 'limb' | 'trunk' | 'skirt' | 'coat' | 'hat' | /** too small or too flat for a drawing of its own */ 'small'
export interface Bone { up: number; at: V }
type Hold = [bone: number, weight: number][]

/** One round thing: thick at both ends as told, flattened to `wide` and `deep`. */
export interface Round { a: V; b: V; ra: number; rb: number; wide?: number; deep?: number; bone: number; part: number; color: number; from?: number; to?: number }

/** A part of a body: the frame its drawn shadows are laid out in. */
export interface Part { kind: Kind; bone: number; front: V; axis: V; /** stays free of black (0..1) */ clear?: number; /** how much of its modelled folds the light may see (0..1) */ fold?: number }

export class Skin {
  readonly pos: number[] = []; readonly nor: number[] = []
  /** the normal of the simple shape underneath (egg, tube), without folds */
  readonly plain: number[] = []
  /** the middle of all lamp directions that reach this point, and how far off it the lamp may stand (as a cosine) */
  readonly open: number[] = []
  /** part, metres along it, 0..1 along it, angle round it (as side and front) */
  readonly part: number[] = []; readonly round: number[] = []
  /** radius of the simple shape, line width, black for good, colour */
  readonly mass: number[] = []
  readonly bone: number[] = []; readonly weight: number[] = []; readonly tri: number[] = []
  readonly bones: Bone[]; readonly parts: Part[]; blockers: Round[] = []
  constructor(bones: Bone[], parts: Part[]) { this.bones = bones; this.parts = parts }

  point(p: V, n: V, plain: V, part: number, metres: number, along: number, side: number, front: number, radius: number, color: number, hold: Hold, width = 1): number {
    const i = this.pos.length / 3, h = [...hold].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = h.reduce((s, x) => s + x[1], 0) || 1
    this.pos.push(...p); this.nor.push(...n); this.plain.push(...plain); this.open.push(...plain, 0); this.part.push(part, metres, along, 0); this.round.push(side, front); this.mass.push(radius, width, 0, color)
    for (let k = 0; k < 4; k++) { this.bone.push(h[k]?.[0] ?? 0); this.weight.push((h[k]?.[1] ?? 0) / sum) }
    return i
  }

  /** A sewn tube through rings, with folds. Both ends roll inwards, so a hem has an edge the outline can catch. */
  tube(o: { rings: { at: V; x: number; z: number }[]; around: number; part: number; color: number; hold: (v: number, side: number) => Hold; fold?: (angle: number, v: number) => number; roll?: number; soft?: number; close?: [boolean, boolean] }): void {
    const { rings, around } = o, first = this.pos.length / 3, P = this.parts[o.part]!, grid: V[][] = [], plain: V[][] = [], info: [number, number, number, number][][] = []
    let run = 0; const long = rings.reduce((s, r, i) => i ? s + Math.hypot(...add(r.at, rings[i - 1]!.at, -1)) : 0, 0)
    rings.forEach((r, i) => {
      const before = rings[Math.max(0, i - 1)]!, after = rings[Math.min(rings.length - 1, i + 1)]!; if (i) run += Math.hypot(...add(r.at, before.at, -1))
      const far = Math.min(3, i, rings.length - 1 - i) || 1, up = rings[Math.max(0, i - far)]!, down = rings[Math.min(rings.length - 1, i + far)]!, slope = Math.atan2((down.x + down.z - up.x - up.z) / 2, Math.hypot(...add(down.at, up.at, -1)) || 1e-6), axis = unit(add(after.at, before.at, -1)), front = unit(add(P.front, axis, -dot(P.front, axis))), side = cross(front, axis), v = run / long, row: V[] = [], pl: V[] = [], inf: [number, number, number, number][] = []
      for (let k = 0; k < around; k++) {
        const a = k / around * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), f = o.fold?.(a, v) ?? 0
        row.push(add(add(r.at, side, s * (r.x + f)), front, c * (r.z + f)))
        pl.push(unit(add(add([0, 0, 0], unit(add([side[0] * s / r.x, side[1] * s / r.x, side[2] * s / r.x], front, c / r.z)), Math.cos(slope)), axis, -Math.sin(slope)))); inf.push([run, v, s, c])
      }
      grid.push(row); plain.push(pl); info.push(inf)
    })
    const roll = o.roll ?? 0.012, ends: [number, number][] = [[0, 1], [rings.length - 1, -1]], rows = rings.length
    const normal = (i: number, k: number): V => { const g = grid, a = g[Math.min(rows - 1, i + 1)]![k]!, b = g[Math.max(0, i - 1)]![k]!, c = g[i]![(k + 1) % around]!, d = g[i]![(k + around - 1) % around]!; return unit(cross(add(a, b, -1), add(c, d, -1))) }
    const sign = dot(normal(rows >> 1, 0), plain[rows >> 1]![0]!) < 0 ? -1 : 1
    const put = (p: V, n: V, i: number, k: number, black = 0): number => { const [m, v, s, c] = info[i]![k]!, r = rings[i]!, q = this.point(p, n, plain[i]![k]!, o.part, m, v, s, c, (r.x + r.z) / 2, o.color, o.hold(v, s * r.x)); this.mass[q * 4 + 2] = black; return q }
    for (let i = 0; i < rows; i++) for (let k = 0; k < around; k++) { const n = normal(i, k), edge = (i === 0 && !o.close?.[0]) || (i === rows - 1 && !o.close?.[1]); put(grid[i]![k]!, [n[0] * sign, n[1] * sign, n[2] * sign], i, k, edge ? 0.8 : 0) }
    const quad = (a: number, b: number, c: number, d: number, flip: boolean): void => { if (flip) this.tri.push(a, c, b, a, d, c); else this.tri.push(a, b, c, a, c, d) }
    for (let i = 0; i + 1 < rows; i++) for (let k = 0; k < around; k++) { const n = (k + 1) % around; quad(first + i * around + k, first + i * around + n, first + (i + 1) * around + n, first + (i + 1) * around + k, sign > 0) }
    for (const [e, dir] of ends) {
      if (o.close?.[e ? 1 : 0]) { const r = rings[e]!, n = unit(add(r.at, rings[e + dir]!.at, -1)), mid = this.point(add(r.at, n, Math.min(r.x, r.z) * 0.35), n, n, o.part, info[e]![0]![0], e ? 1 : 0, 0, 0, (r.x + r.z) / 2, o.color, o.hold(e ? 1 : 0, 0)); for (let k = 0; k < around; k++) { const a = first + e * around + k, b = first + e * around + (k + 1) % around; if ((sign > 0) === (e === 0)) this.tri.push(mid, b, a); else this.tri.push(mid, a, b) } continue }
      const out = unit(add(rings[e]!.at, rings[e + dir]!.at, -1)); let edge = first + e * around
      for (const [deep, low] of [[roll, 0.6], [roll * 1.6, -3.5]] as const) {
        const start = this.pos.length / 3
        for (let k = 0; k < around; k++) { const n = plain[e]![k]!; put(add(add(grid[e]![k]!, n, -deep), out, low * roll), unit(add(out, n, low > 0 ? 0 : -1.6)), e, k, 1) }
        for (let k = 0; k < around; k++) { const n = (k + 1) % around; quad(edge + k, edge + n, start + n, start + k, (e !== 0) === (sign > 0)) }
        edge = start
      }
    }
  }

  /** Round shapes melted into one skin without a seam. */
  melt(rounds: Round[], cell: number, k = 0.02): void {
    const near = rounds.map(r => ruler(r, this.parts[r.part]!.front)), field = (p: V): number => { let s = 0; for (const f of near) { const d = f(p).d; if (d < k * 9) s += Math.exp(-d / k) } return s > 0 ? -k * Math.log(s) : k * 9 }
    const lo: V = [1e9, 1e9, 1e9], hi: V = [-1e9, -1e9, -1e9]; for (const r of rounds) for (let i = 0; i < 3; i++) { const R = Math.max(r.ra, r.rb) * Math.max(1, r.wide ?? 1, r.deep ?? 1) + cell * 2 + k; lo[i] = Math.min(lo[i]!, r.a[i]! - R, r.b[i]! - R); hi[i] = Math.max(hi[i]!, r.a[i]! + R, r.b[i]! + R) }
    const { pos, tri } = net(field, lo, hi, cell), grad = (p: V): V => { const e = 0.003; return [(field([p[0] + e, p[1], p[2]]) - field([p[0] - e, p[1], p[2]])) / (2 * e), (field([p[0], p[1] + e, p[2]]) - field([p[0], p[1] - e, p[2]])) / (2 * e), (field([p[0], p[1], p[2] + e]) - field([p[0], p[1], p[2] - e])) / (2 * e)] }
    for (let i = 0; i < pos.length; i++) for (let t = 0; t < 3; t++) { const g = grad(pos[i]!), l = dot(g, g) || 1; pos[i] = add(pos[i]!, g, -field(pos[i]!) / l) }
    const seen = new Map<string, number>()
    const point = (i: number, r: number): number => {
      const key = i + '/' + r, had = seen.get(key); if (had !== undefined) return had
      const p = pos[i]!, all = near.map(f => f(p)), own = rounds[r]!, o = all[r]!, n = unit(grad(p)); let plain: V = [0, 0, 0]; const hold = new Map<number, number>()
      all.forEach((x, j) => { const w = Math.exp(-Math.max(0, x.d) / 0.035); plain = add(plain, x.n, w); const b = rounds[j]!.bone, q = Math.exp(-Math.max(0, x.d) / 0.022); hold.set(b, Math.max(hold.get(b) ?? 0, q)) })
      const q = this.point(p, n, unit(plain), own.part, o.metres, mix(own.from ?? 0, own.to ?? 1, o.t), o.side, o.front, mix(own.ra, own.rb, o.t), own.color, [...hold].filter(x => x[1] > 0.02)); seen.set(key, q); return q
    }
    for (let i = 0; i < tri.length; i += 3) { const c: V = [0, 1, 2].map(a => (pos[tri[i]!]![a]! + pos[tri[i + 1]!]![a]! + pos[tri[i + 2]!]![a]!) / 3) as V; let best = 0, d = 1e9; near.forEach((f, j) => { const x = f(c).d; if (x < d) { d = x; best = j } }); this.tri.push(point(tri[i]!, best), point(tri[i + 1]!, best), point(tri[i + 2]!, best)) }
  }

  /** Walks a lamp round the body and writes down for every point where it reaches it. Points it never reaches are black for good. */
  bake(centre: V, far: number, heights: number[]): void {
    const near = this.blockers.map(r => ruler(r, this.parts[r.part]?.front ?? [0, 0, 1])), n = this.pos.length / 3, turns = 16, lamps: V[] = []
    for (const h of heights) for (let i = 0; i < turns; i++) { const a = i / turns * Math.PI * 2; lamps.push([centre[0] + Math.sin(a) * far, h, centre[2] + Math.cos(a) * far]) }
    const key = (i: number): string => [0, 1, 2].map(a => Math.round(this.pos[i * 3 + a]! * 500)).join(), same = new Map<string, number>(), first = new Int32Array(n)
    const sum = new Float32Array(n * 4)
    for (let i = 0; i < n; i++) {
      const k = key(i) + (this.mass[i * 4 + 2]! > 0), had = same.get(k); first[i] = had ?? i; if (had !== undefined) continue; same.set(k, i)
      const p: V = [this.pos[i * 3]!, this.pos[i * 3 + 1]!, this.pos[i * 3 + 2]!], m: V = [this.plain[i * 3]!, this.plain[i * 3 + 1]!, this.plain[i * 3 + 2]!], from = add(p, m, 0.03)
      for (const l of lamps) { const way = add(l, p, -1), dist = Math.hypot(...way), dir = unit(way); if (dot(dir, m) < 0) continue; let t = 0.02, free = true; for (let s = 0; s < 14 && t < dist; s++) { let d = 1e9; const q = add(from, dir, t); for (const f of near) d = Math.min(d, f(q).d); if (d < 0.004) { free = false; break } t += Math.max(d, 0.012) } if (free) { sum[i * 4]! += dir[0]; sum[i * 4 + 1]! += dir[1]; sum[i * 4 + 2]! += dir[2]; sum[i * 4 + 3]! += 1 } }
    }
    // calm it down over the neighbours, so an edge never follows single triangles
    const next: number[][] = Array.from({ length: n }, () => []); for (let i = 0; i < this.tri.length; i += 3) for (let e = 0; e < 3; e++) { const a = first[this.tri[i + e]!]!, b = first[this.tri[i + (e + 1) % 3]!]!; next[a]!.push(b); next[b]!.push(a) }
    let now = sum; for (let t = 0; t < 8; t++) { const s = new Float32Array(now); for (let i = 0; i < n; i++) if (first[i] === i && next[i]!.length) for (let a = 0; a < 4; a++) { let q = 0; for (const j of next[i]!) q += now[j * 4 + a]!; s[i * 4 + a] = now[i * 4 + a]! * 0.4 + q / next[i]!.length * 0.6 } now = s }
    const half = lamps.length / 2
    for (let i = 0; i < n; i++) {
      const f = first[i]! * 4, share = clamp(now[f + 3]! / half), m: V = [this.plain[i * 3]!, this.plain[i * 3 + 1]!, this.plain[i * 3 + 2]!], mid = unit(add([now[f]!, now[f + 1]! * 0.4, now[f + 2]!], m, half * 0.25))
      this.open.splice(i * 4, 4, ...mid, Math.cos(Math.PI / 2 * mix(0.35, 1, clamp(share * 1.12))))
      this.mass[i * 4 + 2] = Math.max(this.mass[i * 4 + 2]!, 1 - smooth(0.02, 0.3, share))
    }
  }

  /** The line gets thick on big round masses and thin on small ones and in hollows. */
  widths(big: number): void {
    const n = this.pos.length / 3, hollow = new Float32Array(n), count = new Float32Array(n)
    for (let i = 0; i < this.tri.length; i += 3) for (let e = 0; e < 3; e++) { const a = this.tri[i + e]!, b = this.tri[i + (e + 1) % 3]!, d: V = [0, 1, 2].map(k => this.pos[b * 3 + k]! - this.pos[a * 3 + k]!) as V, l = Math.hypot(...d) || 1, na: V = [this.nor[a * 3]!, this.nor[a * 3 + 1]!, this.nor[a * 3 + 2]!]; hollow[a]! += dot(d, na) / l; count[a]!++ }
    for (let i = 0; i < n; i++) { const h = hollow[i]! / (count[i]! || 1); this.mass[i * 4 + 1] = mix(0.5, 1.25, clamp(this.mass[i * 4]! / big)) * (1 - smooth(0.05, 0.28, h)); if (this.parts[this.part[i * 4]!]!.fold) this.mass[i * 4 + 2] = Math.max(this.mass[i * 4 + 2]!, smooth(0.02, 0.15, h) * 0.95) }
  }

  geometry(): BufferGeometry {
    const g = new BufferGeometry(), put = (name: string, a: number[], n: number): void => { g.setAttribute(name, new Float32BufferAttribute(a, n)) }
    put('position', this.pos, 3); put('normal', this.nor, 3); put('plain', this.plain, 3); put('open', this.open, 4); put('part', this.part, 4); put('round', this.round, 2); put('mass', this.mass, 4); put('bone', this.bone, 4); put('weight', this.weight, 4); g.setIndex(this.tri); return g
  }
}

/** Measures how far a point is from a round thing, and where on it. */
const ruler = (r: Round, face: V): (p: V) => { d: number; t: number; metres: number; side: number; front: number; n: V } => {
  const ab = add(r.b, r.a, -1), l2 = dot(ab, ab) || 1e-9, long = Math.sqrt(l2), axis = l2 > 1e-8 ? unit(ab) : [0, -1, 0] as V, front = unit(add(face, axis, -dot(face, axis))), side = cross(front, axis), w = r.wide ?? 1, z = r.deep ?? 1, small = Math.min(w, z, 1)
  return p => {
    const o = add(p, r.a, -1), t = l2 > 1e-8 ? clamp(dot(o, ab) / l2) : 0.5, q = add(o, ab, l2 > 1e-8 ? -t : 0), R = mix(r.ra, r.rb, t * t * (3 - 2 * t)), x = dot(q, side) / w, y = dot(q, axis), f = dot(q, front) / z, len = Math.hypot(x, y, f) || 1e-6, c = Math.hypot(x, f) || 1
    return { d: (len - R) * small, t, metres: t * long + y, side: x / c, front: f / c, n: unit(add(add([side[0] * x / w, side[1] * x / w, side[2] * x / w], axis, y), front, f / z)) }
  }
}

/** Turns a field into a net of triangles: one point per cell the skin runs through. */
const net = (f: (p: V) => number, lo: V, hi: V, cell: number): { pos: V[]; tri: number[] } => {
  const N = [0, 1, 2].map(i => Math.ceil((hi[i]! - lo[i]!) / cell) + 1) as V, [nx, ny, nz] = N, at = (i: number, j: number, k: number): number => i + nx * (j + ny * k), val = new Float32Array(nx * ny * nz), id = new Int32Array(nx * ny * nz).fill(-1), pos: V[] = [], tri: number[] = []
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) val[at(i, j, k)] = f([lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell])
  for (let k = 0; k + 1 < nz; k++) for (let j = 0; j + 1 < ny; j++) for (let i = 0; i + 1 < nx; i++) {
    let n = 0; const s: V = [0, 0, 0], corner = (c: number): number => val[at(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]!
    for (let c = 0; c < 8; c++) for (let a = 0; a < 3; a++) { const e = c | 1 << a; if (e === c) continue; const u = corner(c), v = corner(e); if (u < 0 === v < 0) continue; const t = u / (u - v); n++; for (let b = 0; b < 3; b++) s[b]! += (c >> b & 1) + (a === b ? t : 0) }
    if (n) { id[at(i, j, k)] = pos.length; pos.push([lo[0] + (i + s[0] / n) * cell, lo[1] + (j + s[1] / n) * cell, lo[2] + (k + s[2] / n) * cell]) }
  }
  for (let k = 1; k + 1 < nz; k++) for (let j = 1; j + 1 < ny; j++) for (let i = 1; i + 1 < nx; i++) for (let a = 0; a < 3; a++) {
    const u = val[at(i, j, k)]!, v = val[at(i + (a === 0 ? 1 : 0), j + (a === 1 ? 1 : 0), k + (a === 2 ? 1 : 0))]!; if (u < 0 === v < 0) continue
    const b = (a + 1) % 3, c = (a + 2) % 3, q = (x: number, y: number): number => { const p: V = [i, j, k]; p[b]! -= x; p[c]! -= y; return id[at(...p)]! }, A = q(0, 0), B = q(1, 0), C = q(1, 1), D = q(0, 1)
    if (u < 0) tri.push(A, B, C, A, C, D); else tri.push(A, C, B, A, D, C)
  }
  return { pos, tri }
}

// ---------------------------------------------------------------- the four bodies

export interface Body { skin: Skin; height: number; middle: number; wide: number; pose: (t: number, out: Matrix4[]) => void }
const turn = (x: number, y = 0, z = 0): Quaternion => { const q = new Quaternion(), r = new Quaternion(); q.setFromAxisAngle(new Vector3(0, 1, 0), y); r.setFromAxisAngle(new Vector3(1, 0, 0), x); q.multiply(r); r.setFromAxisAngle(new Vector3(0, 0, 1), z); return q.multiply(r) }
/** Bends the bones and writes for each how it moves the skin. */
const bend = (bones: Bone[], turns: Record<number, Quaternion>, root: V, out: Matrix4[]): void => {
  const world: Matrix4[] = [], one = new Vector3(1, 1, 1)
  bones.forEach((b, i) => { const up = bones[b.up], at = up ? add(b.at, up.at, -1) : add(b.at, root), m = new Matrix4().compose(new Vector3(...at), turns[i] ?? new Quaternion(), one); world[i] = up ? world[b.up]!.clone().multiply(m) : m; out[i] = world[i]!.clone().multiply(new Matrix4().makeTranslation(-b.at[0], -b.at[1], -b.at[2])) })
}
const lines = (n: number, f: (v: number) => { at: V; x: number; z: number }): { at: V; x: number; z: number }[] => Array.from({ length: n }, (_, i) => f(i / (n - 1)))

export const ball = (): Body => {
  const R = 0.4, s = new Skin([{ up: -1, at: [0, R, 0] }], [{ kind: 'ball', bone: 0, front: [0, 0, 1], axis: [0, -1, 0] }])
  s.tube({ rings: lines(25, v => { const a = mix(0.03, Math.PI - 0.03, v); return { at: [0, R + Math.cos(a) * R, 0], x: Math.sin(a) * R, z: Math.sin(a) * R } }), around: 48, part: 0, color: 0, hold: () => [[0, 1]], close: [true, true] })
  for (let i = 0; i < s.pos.length / 3; i++) { const n = unit([s.pos[i * 3]!, s.pos[i * 3 + 1]! - R, s.pos[i * 3 + 2]!]); s.nor.splice(i * 3, 3, ...n); s.plain.splice(i * 3, 3, ...n); s.mass[i * 4] = R }
  s.blockers = [{ a: [0, R, 0], b: [0, R - 1e-3, 0], ra: R - 0.02, rb: R - 0.02, bone: 0, part: 0, color: 0 }, { a: [-3, -3, 0], b: [3, -3, 0], ra: 2.99, rb: 2.99, bone: 0, part: 0, color: 0 }]
  s.bake([0, R, 0], 1.3, [0.75, 1.15]); s.widths(0.2)
  return { skin: s, height: 0.8, middle: 0.4, wide: 0.8, pose: (_t, out) => bend(s.bones, {}, [0, 0, 0], out) }
}

export const arm = (): Body => {
  const S: V = [-0.3, 1.02, 0], E: V = [-0.12, 0.52, 0], W: V = [0.3, 0.42, 0.06], s = new Skin([{ up: -1, at: S }, { up: 0, at: E }], [{ kind: 'limb', bone: 0, front: [0, 0, 1], axis: unit(add(E, S, -1)), fold: 0.6 }, { kind: 'limb', bone: 1, front: [0, 0, 1], axis: unit(add(W, E, -1)), fold: 0.6 }, { kind: 'small', bone: 1, front: [0, 0, 1], axis: unit(add(W, E, -1)), clear: 0.3 }])
  const line = (v: number): V => { const t = v * 1.0, a: V = [0, 1, 2].map(i => mix(S[i]!, E[i]!, t * 2)) as V, b: V = [0, 1, 2].map(i => mix(E[i]!, W[i]!, t * 2 - 1)) as V, k = smooth(0.4, 0.6, v); return [0, 1, 2].map(i => mix(a[i]!, b[i]!, k)) as V }
  const fat = (v: number): number => 0.105 - 0.028 * v + 0.016 * Math.exp(-(((v - 0.28) / 0.14) ** 2)) + 0.012 * Math.exp(-(((v - 0.66) / 0.1) ** 2)) - 0.012 * Math.exp(-(((v - 0.52) / 0.05) ** 2)) + 0.03 * smooth(0.93, 1, v)
  // cloth crowds together inside the bend: folds that start in the inner corner, spread like a fan and run out
  const crease = (a: number, v: number): number => { const s = Math.sin(a + 0.55), inside = smooth(-0.25, 1, s) ** 1.6, open = 1 - s; return -0.022 * inside * ([[0.45, -0.05], [0.505, 0.004], [0.56, 0.055]] as const).reduce((sum, [at, lean]) => sum + Math.exp(-(((v - at - lean * open) / 0.02) ** 2)), 0) }
  const half = lines(61, v => ({ at: line(v), x: fat(v), z: fat(v) }))
  s.tube({ rings: half, around: 40, part: 0, color: 1, hold: v => { const k = smooth(0.38, 0.62, v); return [[0, 1 - k], [1, k]] }, fold: crease, close: [true, false], roll: 0.016 })
  for (let i = 0; i < s.pos.length / 3; i++) if (s.part[i * 4 + 2]! > 0.5) s.part[i * 4] = 1
  const out = unit(add(W, E, -1)), at = (k: number, y = 0, z = 0): V => add(add(W, out, k), [0, y, z]), R = (a: V, b: V, ra: number, rb: number): Round => ({ a, b, ra, rb, bone: 1, part: 2, color: 2 })
  s.melt([R(at(-0.03), at(0.05), 0.042, 0.05), R(at(0.09, 0.02), at(0.1, -0.045), 0.05, 0.046), R(at(0.15, 0.028, 0.02), at(0.12, 0.035, 0.07), 0.026, 0.023), R(at(0.155, -0.012, 0.02), at(0.12, -0.012, 0.075), 0.026, 0.023), R(at(0.15, -0.052, 0.02), at(0.115, -0.052, 0.068), 0.024, 0.021), R(at(0.05, 0.05, 0.035), at(0.115, 0.05, 0.085), 0.026, 0.022)], 0.012, 0.007)
  s.blockers = [R(S, E, 0.1, 0.08), R(E, W, 0.085, 0.075), R(W, at(0.12), 0.05, 0.07)]
  s.bake([0, 0.7, 0], 1.4, [0.9, 1.5]); s.widths(0.13)
  return { skin: s, height: 0.95, middle: 0.68, wide: 0.95, pose: (t, o) => bend(s.bones, { 0: turn(0, 0, 0.1 * Math.sin(t * 0.9)), 1: turn(0, -0.25 + 0.25 * Math.sin(t * 0.9), 0.35 + 0.65 * Math.sin(t * 0.9)) }, [0, 0, 0], o) }
}

const FOLDS = 9
export const coat = (): Body => {
  const top = 1.52, s = new Skin([{ up: -1, at: [0, 1.6, 0] }, { up: 0, at: [-0.21, 1.42, 0] }, { up: 0, at: [0.21, 1.42, 0] }], [{ kind: 'coat', bone: 0, front: [0, 0, 1], axis: [0, -1, 0], fold: 0.6 }, { kind: 'limb', bone: 1, front: [0, 0, 1], axis: [0, -1, 0], fold: 0.4 }, { kind: 'limb', bone: 2, front: [0, 0, 1], axis: [0, -1, 0], fold: 0.4 }, { kind: 'hat', bone: 0, front: [0, 0, 1], axis: [0, -1, 0] }])
  const wob = [0.3, -0.5, 0.2, 0.6, -0.2, 0.45, -0.4, 0.1, -0.15], fold = (a: number, v: number): number => { const deep = 0.042 * smooth(0.3, 1, v) + 0.006 * smooth(0.12, 0.3, v), k = a / (Math.PI * 2) * FOLDS, i = Math.floor(k), w = wob[i % FOLDS]!; return deep * (Math.cos((k + 0.18 * w * v) * Math.PI * 2) * (0.75 + 0.5 * w) - 0.2) }
  s.tube({ rings: lines(38, v => { const y = top - v * 1.12; return { at: [0, y, 0], x: mix(0.055, 0.235, smooth(0, 0.11, v)) - 0.05 * smooth(0.12, 0.42, v) + 0.11 * smooth(0.4, 1, v), z: mix(0.05, 0.1, smooth(0, 0.14, v)) - 0.005 * smooth(0.12, 0.4, v) + 0.085 * smooth(0.4, 1, v) } }), around: 72, part: 0, color: 3, hold: () => [[0, 1]], fold, roll: 0.014 })
  for (const [i, d] of [[1, -1], [2, 1]] as const) s.tube({ rings: lines(30, v => { const k = smooth(0, 0.16, v); return { at: [d * (0.105 + 0.1 * k + 0.115 * v + 0.012 * Math.sin(v * 5)), 1.478 - 0.022 * k - v * 0.68, 0.035 * v], x: 0.03 + 0.05 * smooth(0, 0.2, v) - 0.018 * v + 0.012 * smooth(0.94, 1, v), z: 0.034 + 0.042 * smooth(0, 0.2, v) - 0.016 * v + 0.012 * smooth(0.94, 1, v) } }), around: 24, part: i, color: 3, hold: v => [[0, 1 - smooth(0.05, 0.3, v)], [i, smooth(0.05, 0.3, v)]], fold: (a, v) => 0.009 * Math.sin(v * 30 + Math.sin(a + i) * 1.5) * smooth(0.3, 0.55, v) * (1 - smooth(0.8, 0.95, v)), close: [true, false], roll: 0.014 })
  s.tube({ rings: lines(7, v => ({ at: [0, 1.565 - v * 0.085, 0.004], x: mix(0.068, 0.108, v), z: mix(0.06, 0.092, v) })), around: 32, part: 3, color: 4, hold: () => [[0, 1]], fold: (a, v) => -0.03 * smooth(0.93, 1, Math.cos(a)) * v, roll: 0.012 })
  s.tube({ rings: lines(9, v => ({ at: [0.022 * Math.sin(v * 3.1), 1.72 - v * 0.2, 0], x: 0.007, z: 0.007 })), around: 8, part: 3, color: 4, hold: () => [[0, 1]], close: [true, true] })
  const B = (a: V, b: V, ra: number, rb: number, wide: number, deep: number, part = 0): Round => ({ a, b, ra, rb, wide, deep, bone: 0, part, color: 3 })
  s.blockers = [B([0, 1.36, 0], [0, 0.45, 0], 0.17, 0.26, 1, 0.55), B([-0.2, 1.42, 0], [-0.31, 0.8, 0.03], 0.062, 0.052, 1, 1, 1), B([0.2, 1.42, 0], [0.31, 0.8, 0.03], 0.062, 0.052, 1, 1, 2), B([0, 1.53, 0], [0, 1.5, 0], 0.07, 0.095, 1, 0.8, 3)]
  s.bake([0, 1.05, 0], 1.6, [1.1, 1.75]); s.widths(0.2)
  return { skin: s, height: 1.2, middle: 0.98, wide: 0.75, pose: (t, o) => bend(s.bones, { 0: turn(0.03 * Math.sin(t * 1.3), 0.16 * Math.sin(t * 0.7), 0.03 * Math.sin(t * 1.1)), 1: turn(0.1 * Math.sin(t * 1.3 - 0.6), 0, 0.05 * Math.sin(t * 1.1 - 0.5)), 2: turn(0.1 * Math.sin(t * 1.3 - 0.9), 0, 0.05 * Math.sin(t * 1.1 - 0.7)) }, [0, 0, 0], o) }
}

/** The painter's wooden figure, with a plain hat and a plain tunic. No face. */
export const mannequin = (cell = 0.019, coarse = 1): Body => {
  const hip: V = [0, 0.93, 0], bones: Bone[] = [{ up: -1, at: hip }, { up: 0, at: [0, 1.12, 0] }, { up: 1, at: [0, 1.47, 0.005] }], part: Part[] = [{ kind: 'trunk', bone: 1, front: [0, 0, 1], axis: [0, -1, 0] }, { kind: 'ball', bone: 2, front: [0, 0, 1], axis: [0, -1, 0], clear: 0.35 }, { kind: 'skirt', bone: 0, front: [0, 0, 1], axis: [0, -1, 0], fold: 0.6 }, { kind: 'hat', bone: 2, front: [0, 0, 1], axis: [0, -1, 0] }]
  const rounds: Round[] = [], R = (a: V, b: V, ra: number, rb: number, bone: number, p: number, from = 0, to = 1, wide = 1, deep = 1, color = 2): void => { rounds.push({ a, b, ra, rb, bone, part: p, color, from, to, wide, deep }) }
  R([0, 1.34, 0], [0, 1.06, 0.005], 0.13, 0.112, 1, 0, 0, 0.75, 1.08, 0.78); R([0, 0.97, 0], [0, 0.9, 0], 0.118, 0.115, 0, 0, 0.75, 1, 1.12, 0.86); R([0, 1.5, 0.004], [0, 1.4, 0], 0.044, 0.052, 2, 0, 0, 0.05); R([0, 1.655, 0.012], [0, 1.6, 0.02], 0.1, 0.082, 2, 1, 0, 1, 0.95, 1.05)
  for (const d of [-1, 1]) {
    const u = bones.length, sh: V = [d * 0.165, 1.375, 0], el: V = [d * 0.265, 1.12, -0.005], wr: V = [d * 0.33, 0.885, 0.045], th: V = [d * 0.078, 0.89, 0], kn: V = [d * 0.092, 0.495, 0.012], an: V = [d * 0.1, 0.095, -0.012], P = part.length
    bones.push({ up: 1, at: sh }, { up: u, at: el }, { up: 0, at: th }, { up: u + 2, at: kn }, { up: u + 3, at: an })
    part.push({ kind: 'limb', bone: u, front: [0, 0, 1], axis: unit(add(el, sh, -1)) }, { kind: 'limb', bone: u + 1, front: [0, 0, 1], axis: unit(add(wr, el, -1)) }, { kind: 'small', bone: u + 1, front: [0, 0, 1], axis: unit(add(wr, el, -1)), clear: 1 }, { kind: 'limb', bone: u + 2, front: [0, 0, 1], axis: [0, -1, 0] }, { kind: 'limb', bone: u + 3, front: [0, 0, 1], axis: [0, -1, 0] }, { kind: 'small', bone: u + 4, front: [0, 1, 0], axis: [0, 0, 1] })
    R(sh, el, 0.055, 0.044, u, P); R(el, wr, 0.044, 0.033, u + 1, P + 1); const out = unit(add(wr, el, -1)); R(add(wr, out, 0.03), add(wr, out, 0.095), 0.037, 0.034, u + 1, P + 2, 0, 1, 0.75, 1.15); R(add(add(wr, out, 0.03), [0, 0, 0.03]), add(add(wr, out, 0.075), [-d * 0.005, 0, 0.055]), 0.018, 0.015, u + 1, P + 2)
    R(th, kn, 0.088, 0.058, u + 2, P + 3); R(kn, an, 0.06, 0.036, u + 3, P + 4); R(add(an, [0, -0.045, -0.025]), add(an, [d * 0.012, -0.055, 0.135]), 0.047, 0.04, u + 4, P + 5, 0, 1, 1.05, 0.95)
  }
  const s = new Skin(bones, part); s.melt(rounds, cell, 0.013)
  const L = 5, Rr = 10, wob = [0.2, -0.45, 0.5, -0.1, 0.35, -0.3, 0.1]
  s.tube({ rings: lines(Math.round(34 * coarse), v => { const y = 1.468 - v * 0.81; return { at: [0, y, 0], x: 0.066 + 0.076 * smooth(0, 0.07, v) + 0.038 * smooth(0.05, 0.2, v) - 0.03 * smooth(0.24, 0.48, v) + 0.1 * smooth(0.5, 1, v), z: 0.062 + 0.05 * smooth(0, 0.1, v) + 0.018 * smooth(0.06, 0.26, v) - 0.012 * smooth(0.26, 0.48, v) + 0.086 * smooth(0.5, 1, v) } }), around: Math.round(60 * coarse), part: 2, color: 1, roll: 0.012,
    fold: (a, v) => { const k = a / (Math.PI * 2) * 7, w = wob[Math.floor(k) % 7]!; return 0.028 * smooth(0.5, 1, v) * (Math.cos((k + 0.2 * w * v) * Math.PI * 2) * (0.8 + w * 0.5) - 0.15) },
    hold: (v, side) => { const low = smooth(0.54, 1, v) * 0.62, l = smooth(0.08, -0.08, side), chest = 1 - smooth(0.34, 0.54, v); return [[1, chest], [0, (1 - chest) * (1 - low)], [L, (1 - chest) * low * l], [Rr, (1 - chest) * low * (1 - l)]] } })
  for (const [u, d, p] of [[3, -1, 4], [8, 1, 10]] as const) s.tube({ rings: lines(Math.max(5, Math.round(12 * coarse)), v => ({ at: [d * (0.118 + 0.094 * v + 0.004), 1.4 - 0.155 * v * v - 0.055 * v, 0], x: 0.04 + 0.036 * smooth(0, 0.35, v) + 0.012 * v, z: 0.042 + 0.03 * smooth(0, 0.35, v) + 0.012 * v })), around: Math.max(10, Math.round(28 * coarse)), part: p, color: 1, roll: 0.01, close: [true, false], hold: v => { const k = smooth(0.05, 0.6, v); return [[1, 1 - k], [u, k]] } })
  // hat: crown, brim and the underside in one line
  const lathe = (line: [number, number][], p: number): void => s.tube({ rings: line.map(([r, y]) => ({ at: [0, y, -0.004] as V, x: r, z: r * 1.04 })), around: Math.max(14, Math.round(44 * coarse)), part: p, color: 5, hold: () => [[2, 1]], close: [true, true] })
  lathe([[0.01, 1.8], [0.05, 1.798], [0.08, 1.786], [0.093, 1.76], [0.098, 1.72], [0.102, 1.69], [0.103, 1.68]], 3)
  part.push({ kind: 'small', bone: 2, front: [0, 0, 1], axis: [0, -1, 0], clear: 0.1 }); lathe([[0.09, 1.696], [0.106, 1.692], [0.125, 1.687], [0.16, 1.68], [0.19, 1.67], [0.21, 1.657], [0.215, 1.65], [0.21, 1.646], [0.19, 1.657], [0.16, 1.666], [0.12, 1.672], [0.09, 1.674]], part.length - 1)
  s.tube({ rings: [[0.101, 1.727], [0.1045, 1.722], [0.1075, 1.7], [0.107, 1.69]].map(([r, y]) => ({ at: [0, y!, -0.004] as V, x: r!, z: r! * 1.04 })), around: Math.max(14, Math.round(44 * coarse)), part: 3, color: 4, hold: () => [[2, 1]], roll: 0.004 })
  const T = (a: V, b: V, ra: number, rb: number, wide: number, deep: number, p: number): Round => ({ a, b, ra, rb, wide, deep, bone: 0, part: p, color: 0 })
  s.blockers = [...rounds, T([0, 1.3, 0], [0, 0.74, 0], 0.13, 0.215, 1.05, 0.8, 2), T([0, 1.678, -0.004], [0, 1.679, -0.004], 0.2, 0.2, 1, 1, 3)]
  s.blockers[s.blockers.length - 1] = { ...T([0, 1.69, 0], [0, 1.7, 0], 0.012, 0.012, 16, 16, 3) }
  s.bake([0, 1.05, 0], 1.7, [1.35, 2.05]); s.widths(0.13)
  return { skin: s, height: 1.8, middle: 0.92, wide: 0.9, pose: (t, o) => {
    const w = t * 4.6, a = Math.sin(w), step = (p: number): [Quaternion, Quaternion, Quaternion] => { const q = w + p, sw = Math.sin(q), up = Math.max(0, Math.cos(q)); return [turn(-0.5 * sw - 0.08), turn(0.12 + 0.95 * up * up), turn(0.18 * sw)] }, l = step(0), r = step(Math.PI)
    bend(s.bones, { 0: turn(0.02, 0.12 * a), 1: turn(0.05, -0.26 * a, 0.03 * Math.cos(w)), 2: turn(-0.05, 0.14 * a), 3: turn(0.62 * a - 0.05, 0, 0.06), 4: turn(-0.6 - 0.35 * Math.max(0, -a)), 5: l[0], 6: l[1], 7: l[2], 8: turn(-0.62 * a - 0.05, 0, -0.06), 9: turn(-0.6 - 0.35 * Math.max(0, a)), 10: r[0], 11: r[1], 12: r[2] }, [0, 0.022 * Math.abs(Math.cos(w)) - 0.016, 0], o)
  } }
}
