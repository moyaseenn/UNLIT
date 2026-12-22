// The parts every building is made of: openings, doors, awnings, roofs, lamps, laundry, signs.
// All of it is drawn in the building's own flat coordinates with the pen from pen.ts.
import { arc, bez, blobby, join, opening, qbez, rect, rng, type ArchKind, type Pen, type Rng, type V2, type V3 } from './pen'
import { PAT } from './palette'
import { TAU } from './strip'
import type { Veil } from '../render/paint/veil'
import { Make } from './make'
import { nameBoard } from './fronts/kit/board'
import { front, type Crown } from './plants'

export interface Lamp { p: V3; r: number; zone: number; s: number; /** lights only its own house: from here to there along the street */ only?: [number, number] }
export interface Halo { p: V3; zone: number; size: number; power: number; tint: number }
export interface Platform { s0: number; s1: number; y: number; r: number; kind: 'awning' | 'roof' | 'crate'; /** where the second player stands on it (footing.ts) */ beside?: number }
/** A name on a building. Its letters are cut by the world afterwards, because fonts only exist on the page. */
export interface Words { text: string; size: number; at: V3; tx: number; tz: number; tilt: number; zone: number; s: number; r: number; mat: string; dark: string; face: 'sign' | 'code'; up?: boolean; /** ink on paper: it is flat, it has no grain and throws no shade */ paper?: boolean; /** no wider than this many metres */ fit?: number; /** shines by itself, no lamp needed */ own?: boolean }

/** Things a building leaves behind for the rest of the game to use. */
export class Notes {
  lamps: Lamp[] = []; halos: Halo[] = []; platforms: Platform[] = []; words: Words[] = []
  smoke: { p: V3; zone: number; size: number }[] = []
  /** soft light and soft dark that lie over the painted things (render/paint/veil.ts) */
  veils: Veil[] = []
  /** things that stand out over a ledge or over the way (the board with a name, a turret): whoever comes by there steps out in front of them. Along the street, and in height */
  bars: { x0: number; x1: number; y0: number; y1: number }[] = []
  /** what nobody's words may cover, besides its lamps with a halo and its name: words it's built from, a lamp that is a piece of its own. The corners of a box, in the world */
  clear: V3[][] = []
}

/** Pushes a ball in and out a little, so its edge is a row of petals. */
const bumps = (k: number) => (a: number, y: number) => 1 + 0.075 * Math.sin(a * 5 + k * 1.7 + y * 9) + 0.06 * Math.cos(y * 23 + k + a * 2)

export class Kit {
  p: Pen; n: Notes; r: Rng
  constructor(p: Pen, n: Notes, seed: number) { this.p = p; this.n = n; this.r = rng(seed) }

  /** only: metres from its house's left to its right, for a big soft light far in front that must not reach the neighbours */
  lamp(x: number, y: number, z: number, r: number, halo = 1, tint = 0, only?: [number, number]) {
    const p = this.p.world(x, y, z)
    this.n.lamps.push({ p, r, zone: this.p.zone, s: this.p.s0 + x, ...(only ? { only: [this.p.s0 + only[0], this.p.s0 + only[1]] as [number, number] } : {}) })
    if (halo) this.n.halos.push({ p, zone: this.p.zone, size: 0.95 * halo, power: 1, tint })
  }
  haloAt(x: number, y: number, z: number, size: number, power = 1, tint = 0) {
    this.n.halos.push({ p: this.p.world(x, y, z), zone: this.p.zone, size, power, tint })
  }

  // ---- openings
  window(x: number, y: number, w: number, h: number, o: {
    kind?: ArchKind; frame?: string; pane?: string; sill?: string | null; shutters?: string | null; open?: number; bars?: 'cross' | 'grid' | 'none' | 'lattice' | 'sun'; deep?: number; box?: string; z?: number; thick?: number
  } = {}) {
    const p = this.p, kind = o.kind ?? 'round', t = o.thick ?? 0.1, z = o.z ?? 0
    const inner = opening(w, h, kind), outer = opening(w + 2 * t, h + t, kind)
    p.group(() => {
      p.move(x, y, z)
      p.ink(o.pane ?? 'pane', PAT.pane)
      p.poly(inner, 0.015, [], (a, b) => [a / w, b / h])
      if (o.frame !== '') { p.ink(o.frame ?? 'bone'); p.slab(outer, 0, 0.085, { holes: [inner.slice()] }) }
      // the recess: a wedge of pure black down one side and under the top
      p.ink('ink', PAT.ink)
      const k = Math.min(0.13, w * 0.16)
      p.poly([[-w / 2, 0], [-w / 2 + k * 0.7, 0], [-w / 2 + k, h * 0.55], [-w / 2 + k * 0.7, h * (kind === 'flat' ? 0.93 : 0.72)], [-w / 2, h * (kind === 'flat' ? 1 : 0.72)]], 0.03)
      const bars = o.bars ?? 'cross', bw = 0.035
      p.ink(o.frame === '' ? 'iron' : o.frame ?? 'bone')
      if (bars === 'cross' || bars === 'grid') {
        const top = kind === 'flat' ? h : h * 0.985
        p.box(-bw, 0, 0.02, bw, top, 0.05, { skip: 'btu' })
        const rows = bars === 'grid' ? Math.max(2, Math.round(h / 0.42)) : 2
        for (let k = 1; k < rows; k++) { const yy = (h * k) / rows * (bars === 'cross' ? 1.16 : 1); if (yy < h * 0.8) p.box(-w / 2, yy - bw, 0.02, w / 2, yy + bw, 0.05, { skip: 'blr' }) }
      } else if (bars === 'sun') {
        for (let k = 1; k < 5; k++) { const a = (k / 5) * Math.PI, R = h * 0.98; p.push(); p.rz(a - Math.PI / 2); p.box(-bw * 0.8, h * 0.18, 0.02, bw * 0.8, R * (0.9 + 0.1 * Math.abs(Math.sin(a))), 0.05, { skip: 'btu' }); p.pop() }
        p.poly(arc(0, 0, h * 0.24, 0, Math.PI, 8), 0.05)
      } else if (bars === 'lattice') { p.ink(o.pane === 'paneDark' ? 'wood' : 'wood', PAT.lattice); p.poly(opening(w * 0.98, h * 0.5, 'flat'), 0.04) }
      if (o.sill !== null) { p.ink(o.sill ?? 'bone'); p.box(-w / 2 - t * 1.5, -0.1, 0, w / 2 + t * 1.5, 0.0, 0.2); if (p.repaint) p.patch('sill', 0, -0.1, 0, (w + 0.2) / 1.25, p.id % 2 > 0) }
      if (o.shutters) {
        const a = o.open ?? 0.25, hh = kind === 'flat' ? h : h * 0.82
        for (const side of [-1, 1]) {
          p.ink(o.shutters, PAT.plankH)
          p.push(); p.move(side * (w / 2 + t * 0.6), 0, 0.09); p.ry(side * -a)
          p.box(side > 0 ? 0 : -w * 0.5, 0.02, 0, side > 0 ? w * 0.5 : 0, hh, 0.05, { skip: 'b' })
          p.pop()
        }
      }
      if (o.box) { // flowers under the window
        p.ink('wood', PAT.plankH); p.box(-w / 2 - 0.05, -0.34, 0.02, w / 2 + 0.05, -0.1, 0.3)
        this.leaves(0, -0.02, 0.18, w * 0.56, 0.18, o.box)
      }
    })
  }

  private maker: Make | null = null; private grown = 0
  /** Who draws the green things of the painted town: real leaves (plants.ts), no more balls. */
  private get grows(): Make { if (!this.maker) { this.maker = new Make(this.p, 5); this.maker.veils = this.n.veils } return this.maker }
  private sown(): number { return ++this.grown + Math.round(Math.abs(this.p.s0) * 3) }
  green(at: V3, o: Crown): void { this.grows.crown(at, { seed: this.sown(), ...o }) }
  /** A clump of leaves or flowers: a few overlapping balls, so the pen finds scalloped edges. */
  leaves(x: number, y: number, z: number, w: number, h: number, flower: string | null = null, n = 5, deep = 1) {
    const p = this.p, r = this.r
    if (p.paint) { this.green([x, y - h * 0.75, z], { high: h * 2, wide: t => w * 1.2 * Math.sqrt(Math.max(0.02, 1 - (2 * t - 0.86) ** 2 / 1.3)), leaf: Math.max(0.18, h), deep, flower: flower ?? undefined, fists: Math.max(2, Math.round(n * 0.7)), fist: Math.max(0.17, h * 0.7) }); return }
    for (let k = 0; k < n; k++) {
      const u = n === 1 ? 0 : k / (n - 1) - 0.5
      p.ink(flower && r.chance(0.6) ? flower : 'leaf', PAT.tuft)
      p.sway = 0.25
      p.ball(x + u * 2 * w * 0.8 + r.range(-0.03, 0.03), y + r.range(-0.1, 0.35) * h, z + r.range(-0.04, 0.06), h * r.range(0.62, 1.0), { seg: 13, rings: 7, mod: bumps(k) })
      p.sway = 0
    }
  }

  door(x: number, y: number, w: number, h: number, o: { kind?: ArchKind; leaf?: string; frame?: string; steps?: number; z?: number; glow?: boolean; fan?: boolean; thick?: number } = {}) {
    const p = this.p, kind = o.kind ?? 'round', z = o.z ?? 0, t = o.thick ?? 0.16
    p.group(() => {
      p.move(x, y, z)
      const inner = opening(w, h, kind)
      p.ink(o.frame ?? 'bone'); p.slab(opening(w + 2 * t, h + t, kind), 0, 0.14, { holes: [inner.slice()] })
      if (o.glow) { p.ink('pane', PAT.pane); p.poly(inner, 0.02, [], (a, b) => [a / w, b / h]) }
      else {
        p.ink(o.leaf ?? 'wood', PAT.plankV); p.poly(inner, 0.03)
        p.ink('ink', PAT.ink); p.poly(rect(-0.012, 0, 0.012, h * 0.96), 0.036)
        p.stroke([[-w / 2 + 0.05, 0], [-w / 2 + 0.05, h * 0.75]], 0.09, 0.037, { taper: 'end' })
        for (const s of [-1, 1]) { p.ink(o.frame ?? 'bone'); p.ball(s * 0.09, h * 0.42, 0.07, 0.035, { seg: 6, rings: 4 }) }
        if (o.fan) { p.ink('pane', PAT.pane); p.poly(arc(0, h * 0.7, w * 0.36, 0, Math.PI, 10), 0.045, [], (a, b) => [a / w, b / h]) }
      }
      for (let k = 0; k < (o.steps ?? 1); k++) { p.ink('stone'); p.box(-w / 2 - 0.25 - k * 0.12, -0.14 * (k + 1), 0, w / 2 + 0.25 + k * 0.12, -0.14 * k, 0.36 + k * 0.26) }
    })
  }

  /** A roof or a board in stripes. Painted: every stripe is cloth of its own, next to the other one without a line. */
  striped(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, a = 'coral', b = 'bone', wide = 0.48): void {
    const p = this.p; if (!p.repaint) { p.ink(a, PAT.stripe, b); p.box(x0, y0, z0, x1, y1, z1); return }
    const n = Math.max(3, Math.round((x1 - x0) / wide)) | 1, w = (x1 - x0) / n; p.ink(a).like('cloth'); const id = p.id // an odd number, so both ends have the same colour
    for (let i = 0; i < n; i++) { p.ink(i % 2 ? b : a).like('cloth'); p.id = id; p.box(x0 + i * w, y0, z0, x0 + (i + 1) * w, y1, z1, { skip: (i ? 'l' : '') + (i < n - 1 ? 'r' : '') }) }
  }
  /** Striped cloth over a shop front. It bounces. */
  awning(x: number, y: number, w: number, o: { out?: number; drop?: number; a?: string; b?: string; z?: number; scallop?: number; bounce?: boolean; stripe?: number; /** the iron rods from its front back to the wall; a stall has posts and rails instead */ stays?: boolean } = {}) {
    const p = this.p, out = o.out ?? 1.25, drop = o.drop ?? 0.7, z = o.z ?? 0, st = o.stripe ?? 0.42
    const n = Math.max(3, Math.round(w / st)), cw = w / n
    p.group(() => {
      p.move(x - w / 2, y, z)
      const rows = 5
      p.ink(o.a ?? 'mustard', PAT.stripe, o.b ?? 'bone')
      const prof = (t: number): [number, number] => [out * t, -drop * (t * 0.62 + 0.38 * t * t)]
      for (let k = 0; k < rows; k++) {
        const [z0, y0] = prof(k / rows), [z1, y1] = prof((k + 1) / rows)
        const c = p.repaint ? n : 6, id = p.id // painted: every stripe is a strip of cloth of its own
        for (let j = 0; j < c; j++) {
          if (p.repaint) { p.ink(j % 2 ? o.b ?? 'bone' : o.a ?? 'mustard').like('cloth'); p.id = id }
          const a = (w * j) / c, b = (w * (j + 1)) / c
          const s0 = 0.18 * (k / rows), s1 = 0.18 * ((k + 1) / rows)
          p.quad([a, y1, z1], [b, y1, z1], [b, y0, z0], [a, y0, z0], p.repaint ? undefined : [[a / cw, 1], [b / cw, 1], [b / cw, 0], [a / cw, 0]], [s1, s1, s0, s0])
        }
      }
      // scalloped hem
      const [ze, ye] = prof(1), sc = o.scallop ?? 0.24
      const id = p.id
      for (let k = 0; k < n; k++) {
        p.ink(k % 2 ? o.a ?? 'mustard' : o.b ?? 'bone').like('cloth'); p.id = id + (k % 2 ? 0 : 1)
        const hem = join([[k * cw, 0]], arc((k + 0.5) * cw, -sc * 0.45, cw / 2, Math.PI, TAU, 7, sc * 0.62), [[(k + 1) * cw, 0]])
        p.push(); p.move(0, ye, ze); p.poly(hem, 0.012, [], undefined, (_, b) => 0.2 - b * 0.8); p.pop()
      }
      // side cheeks and rods
      p.ink('iron')
      if (o.stays !== false) for (const xx of [0.02, w - 0.02]) p.tube([[xx, ye - 0.05, ze - 0.02], [xx, -drop * 1.25, 0.02]], 0.022, 5)
      p.tube([[0, ye + 0.0, ze], [w, ye + 0.0, ze]], 0.024, 5)
    })
    // in the dark it holds nobody, and it is drawn that way: dashes, one to each scallop
    p.group(() => {
      p.move(x - w / 2, y, z)
      const prof = (t: number): V3 => [0, -drop * (t * 0.62 + 0.38 * t * t), out * t], [, ye, ze] = prof(1), sc = o.scallop ?? 0.24
      for (let k = 0; k < n; k++) this.dash(arc((k + 0.5) * cw, 0, cw / 2, Math.PI * 1.14, Math.PI * 1.86, 6, sc * 1.02).map(([a, b]) => [a, b + ye - sc * 0.02, ze + 0.02] as V3))
      for (const xx of [0, w]) for (const [a, b] of [[0.03, 0.27], [0.4, 0.62], [0.74, 0.95]]) this.dash([a!, (a! + b!) / 2, b!].map((t) => { const q = prof(t); return [xx, q[1] + 0.02, q[2]] as V3 }))
      const m = Math.round(w / 0.5); for (let k = 0; k < m; k++) this.dash([[(k + 0.2) * w / m, 0.02, 0.05], [(k + 0.75) * w / m, 0.02, 0.05]])
    })
    // on a mirrored house left is right, so the ends get sorted
    const ends = [p.s0 + p.local(x - w / 2, 0, 0)[0], p.s0 + p.local(x + w / 2, 0, 0)[0]].sort((a, b) => a - b) as [number, number]
    if (o.bounce !== false) this.n.platforms.push({ s0: ends[0], s1: ends[1], y: p.world(x, y - drop * 0.72, 0)[1], r: 2.5 - (p.local(0, 0, z)[2] + out * 0.72), kind: 'awning' })
  }

  /** One dash of the dotted line around a thing that is not there yet. */
  dash(path: V3[], w = 0.062) {
    const p = this.p, L: V3[] = [], R: V3[] = []; if (p.repaint) return p.rim(path)
    path.forEach((c, i) => {
      const a = path[Math.max(0, i - 1)]!, b = path[Math.min(path.length - 1, i + 1)]!, d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
      // width lies across the stroke, in the plane that faces the reader
      const x = d[1]! * 0.95 - d[2]! * 0.3, y = -d[0]! * 0.95, z = d[0]! * 0.3, m = Math.hypot(x, y, z) || 1, h = w / 2 / m
      L.push([c[0] - x * h, c[1] - y * h, c[2] - z * h]); R.push([c[0] + x * h, c[1] + y * h, c[2] + z * h])
    })
    p.ink('dash', PAT.flat)
    for (let i = 1; i < path.length; i++) p.quad(R[i - 1]!, R[i]!, L[i]!, L[i - 1]!)
  }
  /** The same along a whole path. */
  dashes(path: V3[], on = 0.3, off = 0.2, w = 0.062) {
    if (this.p.repaint) return this.p.rim(path.map(([x, y, z]) => [x, y - 0.03, z] as V3))
    const at: number[] = [0]; for (let i = 1; i < path.length; i++) at.push(at[i - 1]! + Math.hypot(path[i]![0] - path[i - 1]![0], path[i]![1] - path[i - 1]![1], path[i]![2] - path[i - 1]![2]))
    const T = at[at.length - 1]!, f = (d: number): V3 => { let i = 1; while (i < path.length - 1 && at[i]! < d) i++; const t = (d - at[i - 1]!) / Math.max(1e-6, at[i]! - at[i - 1]!), a = path[i - 1]!, b = path[i]!; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] }
    const n = Math.max(1, Math.round(T / (on + off))), st = T / n
    for (let k = 0; k < n; k++) { const a = (k + 0.5) * st - (on * st) / (on + off) / 2, b = a + (on * st) / (on + off); this.dash([f(a), f((a + b) / 2), f(b)], w) }
  }

  /** A front-facing tiled roof with a swept, hand-cut line and a scalloped eave. */
  roof(x0: number, x1: number, y: number, z1: number, h: number, depth: number, o: { mat?: string; over?: number; ridge?: string; sag?: number; tail?: number } = {}) {
    const p = this.p, over = o.over ?? 0.22, a = x0 - over, b = x1 + over, mat = o.mat ?? 'brick'
    const curve = (t: number): [number, number] => { const e = 1 - t; return [z1 + (o.tail ?? 0.35) - (depth + (o.tail ?? 0.35)) * t, y - 0.12 + h * (1 - e * e * 0.35 - e * 0.65)] }
    const n = 6, cols = 5
    const dip = (u: number, t: number) => -(o.sag ?? 0.12) * Math.sin(Math.PI * u) * t
    p.ink(mat, PAT.tile, mat === 'brick' ? 'coral' : mat === 'teal' ? 'mint' : 'rose')
    let run = 0
    for (let k = 0; k < n; k++) {
      const [z0, y0] = curve(k / n), [zz, yy] = curve((k + 1) / n), len = Math.hypot(zz - z0, yy - y0)
      for (let j = 0; j < cols; j++) {
        const u0 = j / cols, u1 = (j + 1) / cols, xa = a + (b - a) * u0, xb = a + (b - a) * u1
        const t0 = k / n, t1 = (k + 1) / n
        p.quad([xa, y0 + dip(u0, t0), z0], [xb, y0 + dip(u1, t0), z0], [xb, yy + dip(u1, t1), zz], [xa, yy + dip(u0, t1), zz], [[xa, run], [xb, run], [xb, run + len], [xa, run + len]])
      }
      run += len
    }
    // eave: a row of round tile ends, and black under it
    const [ze, ye] = curve(0)
    const id = p.id
    const m = Math.round((b - a) / 0.27)
    for (let k = 0; k < m; k++) { p.ink(k % 5 === 2 ? 'coral' : mat); p.id = id; const c = a + ((k + 0.5) * (b - a)) / m; p.poly(join([[c + 0.135, 0.03]], arc(c, 0.0, 0.135, 0, -Math.PI, 5), [[c - 0.135, 0.03]]).map(([q, w]) => [q, w + ye] as V2), ze + 0.01) }
    p.ink('wood'); p.quad([a, ye - 0.02, ze - 0.02], [b, ye - 0.02, ze - 0.02], [b, y - 0.16, z1 - 0.1], [a, y - 0.16, z1 - 0.1])
    // ridge
    const [zr, yr] = curve(1)
    const us = Array.from({ length: cols + 1 }, (_, j) => j / cols) // it sags with the tiles
    p.ink(o.ridge ?? 'bone'); p.slab([...us.map((u) => [a + (b - a) * u, yr - 0.08 + dip(u, 1)] as V2), ...us.slice().reverse().map((u) => [a + (b - a) * u, yr + 0.1 + dip(u, 1)] as V2)], zr - 0.12, zr + 0.1)
    // gable ends
    p.ink(mat)
    for (const [xx, s] of [[a, -1], [b, 1]] as const) {
      const side: V3[] = []
      for (let k = 0; k <= n; k++) { const [zz, yy] = curve(k / n); side.push([xx, yy, zz]) }
      for (let k = 0; k < n; k++) p.quad([xx, side[k]![1] - 0.16, side[k]![2]], [xx + s * 0.02, side[k]![1] + 0.03, side[k]![2]], [xx + s * 0.02, side[k + 1]![1] + 0.03, side[k + 1]![2]], [xx, side[k + 1]![1] - 0.16, side[k + 1]![2]])
    }
  }

  chimney(x: number, y: number, z: number, h: number, w = 0.42, o: { mat?: string; smoke?: number; lean?: number; pot?: boolean } = {}) {
    const p = this.p
    p.group(() => {
      p.move(x, y, z); p.rz(o.lean ?? this.r.range(-0.04, 0.04))
      p.ink(o.mat ?? 'brick', PAT.brick, 'coral'); p.box(-w / 2, -0.4, -w / 2, w / 2, h, w / 2, { tx: 0.04, tz: 0.04 })
      p.ink('bone'); p.box(-w / 2 - 0.05, h, -w / 2 - 0.05, w / 2 + 0.05, h + 0.12, w / 2 + 0.05)
      if (o.pot !== false) { p.ink('coral'); for (const s of w > 0.5 ? [-0.14, 0.14] : [0]) p.group(() => { p.move(s, h + 0.12, 0); p.lathe([[0.11, 0], [0.09, 0.32], [0.12, 0.34], [0.12, 0.4], [0.05, 0.4]], 8) }) }
      if (o.smoke) this.n.smoke.push({ p: p.world(0, h + 0.55, 0), zone: p.zone, size: o.smoke })
    })
  }

  /** Iron street lamp with a swan neck. */
  streetLamp(x: number, y: number, z: number, o: { h?: number; side?: number; r?: number } = {}) {
    const p = this.p, h = o.h ?? 3.1, d = o.side ?? 1
    p.group(() => {
      p.move(x, y, z)
      p.ink('iron')
      p.lathe([[0.2, 0], [0.2, 0.1], [0.1, 0.2], [0.085, 0.75], [0.12, 0.8], [0.06, 0.9], [0.042, h - 0.3], [0.0, h - 0.1]], 8)
      const neck: V3[] = bez([0, h - 0.5], [0, h + 0.45], [d * 0.7, h + 0.5], [d * 0.66, h - 0.02], 12).map(([a, b]) => [a, b, 0])
      p.tube(neck, (t) => 0.045 - 0.016 * t, 6)
      p.tube(arc(d * 0.22, h - 0.36, 0.16, d > 0 ? Math.PI : 0, d > 0 ? -Math.PI * 0.6 : Math.PI * 1.6, 14).map(([a, b], k) => [a * (1), b + k * 0.003, 0] as V3), (t) => 0.024 - 0.012 * t, 5)
      this.lantern(d * 0.66, h - 0.06, 0, 1, o.r ?? 5.2)
    })
  }
  /** The glass lantern itself, its top at (x, y). Something has to be there to hold it, or say how high up it is hung and it gets a chain. */
  lantern(x: number, y: number, z: number, k = 1, reach = 5.2, o: { mat?: string; halo?: number; from?: number } = {}) {
    const p = this.p
    if (o.from) this.chain([x, o.from, z], [x, y + 0.1 * k, z])
    p.group(() => {
      p.move(x, y, z); p.scale(k); const was = p.both; p.both = true
      p.ink('iron'); p.lathe([[0.02, 0.06], [0.05, 0], [0.24, -0.12], [0.24, -0.16], [0.17, -0.16]], 6)
      p.group(() => { p.move(0, 0.09, 0); p.rx(Math.PI / 2); p.ring(0.045, 0.016, 8, 4) })
      p.ink(o.mat ?? 'glass', PAT.flat); p.lathe([[0.17, -0.16], [0.13, -0.5]], 10)
      p.ink('iron'); p.lathe([[0.17, -0.5], [0.17, -0.54], [0.04, -0.62], [0, -0.68]], 6)
      for (let i = 0; i < 4; i++) { const a = ((i + 0.5) / 4) * TAU; p.tube([[Math.sin(a) * 0.176, -0.16, Math.cos(a) * 0.176], [Math.sin(a) * 0.136, -0.5, Math.cos(a) * 0.136]], 0.012, 4) }
      p.both = was
      if (reach) this.lamp(0, -0.34, 0, reach, o.halo ?? 1)
    })
  }
  /** A round paper lantern. (x, y) is what it hangs from; with a cord there is a hook up there, over the line, and the lantern hangs that much lower. */
  paper(x: number, y: number, z: number, r: number, mat: string, reach = 0, cord = 0) {
    const p = this.p
    if (cord) {
      p.ink('iron'); p.group(() => { p.move(x, y, z); p.rx(Math.PI / 2); p.ring(0.042, 0.013, 9, 4) })
      p.tube([[x, y - 0.04, z], [x, y - cord / 2, z], [x, y - cord, z]], 0.012, 4, { sway: t => 0.3 * t }); y -= cord
    }
    p.ink(p.repaint ? ({ coral: 'lampCoral', rose: 'lampCoral', red: 'lampCoral', mint: 'lampMint', teal: 'lampMint', lime: 'lampMint' } as Record<string, string>)[mat] ?? 'lampGold' : mat, PAT.flat); p.sway = 0.3
    p.ball(x, y - r * 1.15, z, r, { seg: 10, rings: 7, sy: 1.08 })
    p.ink('iron'); p.group(() => { p.move(x, y, z); p.lathe([[0.0, 0.02], [r * 0.4, -0.02], [r * 0.4, -r * 0.18]], 8); p.move(0, -r * 2.3, 0); p.lathe([[r * 0.36, r * 0.14], [r * 0.3, 0], [0, 0]], 8) })
    p.sway = 0
    if (reach) this.lamp(x, y - r, z, reach, r * 3.2, mat === 'coral' ? 1 : mat === 'mint' ? 2 : 0)
    else this.haloAt(x, y - r, z, r * 2.6, 0.9, mat === 'coral' ? 1 : mat === 'mint' ? 2 : 0)
  }

  // ---- what holds things up. Every line ends in one of these, and every lamp and sign hangs from one.
  // They give back the place where the next thing belongs: k.garland(k.tie(pole), k.eye(wall), 0.4, 6)
  /** The end of a line on a pole of radius r (or a square stack w wide): three turns round it, a knot in front and a loose tail. */
  tie(at: V3, r = 0.1, o: { square?: boolean; mat?: string } = {}): V3 {
    const p = this.p, [x, y, z] = at, a = r + 0.014
    p.ink(o.mat ?? 'iron')
    p.group(() => {
      p.move(x, y, z)
      for (const h of [-0.05, 0, 0.05]) {
        if (o.square) p.tube([[-a, h, -a], [-a, h, a], [a, h + 0.012, a], [a, h, -a], [-a, h, -a]], 0.024, 4)
        else p.group(() => { p.move(0, h, 0); p.rz(h * 0.8); p.ring(a, 0.024, 12, 4) })
      }
      p.ball(0.015, -0.005, a + 0.02, 0.055, { seg: 7, rings: 5 })
      p.tube([[0.02, -0.03, a + 0.03], [0.07, -0.16, a + 0.035], [0.03, -0.27, a + 0.02], [0.06, -0.36, a + 0.015]], t => 0.021 - 0.006 * t, 4)
    })
    return at
  }
  /** An eye bolt in a wall, sticking out along `out`. A line or a chain sits in its ring. */
  eye(at: V3, out: V3 = [0, 0, 1]): V3 {
    const p = this.p, m = Math.hypot(...out) || 1, d = out.map(q => q / m) as V3, on = (t: number): V3 => [at[0] + d[0] * t, at[1] + d[1] * t, at[2] + d[2] * t], c = on(0.15)
    p.ink('iron'); p.tube([on(-0.02), on(0.03)], 0.06, 8); p.tube([on(0.02), on(0.1)], 0.02, 5)
    p.group(() => { p.move(...c); p.rx(Math.PI / 2); p.ring(0.055, 0.02, 10, 5) })
    return c
  }
  /** Links of iron between two points. */
  chain(a: V3, b: V3): V3 {
    const p = this.p, d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as V3, len = Math.hypot(...d), n = Math.max(1, Math.round(len / 0.085)), h = len / n / 2 + 0.014, w = 0.034
    p.ink('iron')
    for (let k = 0; k < n; k++) p.group(() => {
      const t = (k + 0.5) / n
      p.move(a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t); p.rz(Math.atan2(d[0], -d[1])); if (d[2]) p.rx(-Math.atan2(d[2], Math.hypot(d[0], d[1]))); if (k % 2) p.ry(1.1)
      p.tube(Array.from({ length: 9 }, (_, i) => { const q = (i / 8) * TAU; return [Math.cos(q) * w, Math.sin(q) * h, 0] as V3 }), 0.0125, 4)
    })
    return b
  }
  /** A straight iron arm from a pole (give its radius) or a wall out to b, with a curved brace under it and a curl at the end. */
  bracket(a: V3, b: V3, o: { pole?: number; drop?: number } = {}): V3 {
    const p = this.p, drop = o.drop ?? 0.46, on = (t: number, y: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + y, a[2] + (b[2] - a[2]) * t], len = Math.hypot(b[0] - a[0], b[2] - a[2])
    p.ink('iron')
    for (const y of [0, -drop]) {
      if (o.pole) p.group(() => { p.move(a[0], a[1] + y, a[2]); p.lathe([[o.pole! + 0.012, -0.05], [o.pole! + 0.03, -0.045], [o.pole! + 0.03, 0.045], [o.pole! + 0.012, 0.05]], 10) })
      else p.group(() => { p.move(...on(0, y)); p.ry(Math.atan2(b[0] - a[0], b[2] - a[2])); p.box(-0.06, -0.075, -0.01, 0.06, 0.075, 0.035, { skip: '' }) })
    }
    p.tube([a, b], 0.027, 5)
    p.tube(Array.from({ length: 11 }, (_, i) => { const t = i / 10; return on(0.78 * t, -drop * (1 - Math.sin(t * Math.PI / 2))) }), 0.021, 5)
    p.tube(Array.from({ length: 12 }, (_, i) => { const q = (i / 11) * TAU * 0.85, R = 0.075 * (1 - i / 22); return on(1 + (Math.sin(q) * R) / len, 0.075 - Math.cos(q) * R) }), t => 0.024 - 0.01 * t, 4)
    return [b[0], b[1] - 0.02, b[2]]
  }
  /** A lantern on a wall: an iron swan neck comes out beside it, goes up and over, and holds it by its ring. */
  wallLamp(x: number, y: number, z: number, k = 0.8, reach = 5, o: { out?: number; side?: 1 | -1; mat?: string; halo?: number } = {}): void {
    const p = this.p, out = o.out ?? 0.5, d = o.side ?? -1, top = y + 0.13 * k
    p.ink('iron'); p.box(x + d * 0.42 - 0.055, y - 0.42, z - 0.01, x + d * 0.42 + 0.055, y - 0.08, z + 0.035, { skip: '' })
    for (const h of [-0.37, -0.13]) p.ball(x + d * 0.42, y + h, z + 0.04, 0.026, { seg: 6, rings: 4 })
    const f = (t: number, a: number, b: number, c: number, e: number): number => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * e }
    p.tube(Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [f(t, x + d * 0.42, x + d * 0.46, x + d * 0.02, x), f(t, y - 0.25, y + 0.42, y + 0.5, top), f(t, z + 0.02, z + out * 0.7, z + out, z + out)] as V3 }), t => 0.034 - 0.01 * t, 6)
    p.tube(Array.from({ length: 10 }, (_, i) => { const q = (i / 9) * TAU * 0.8, R = 0.1 * (1 - i / 16); return [x + d * 0.42 - d * (0.1 - Math.cos(q) * R), y - 0.2 + Math.sin(q) * R, z + 0.06 + 0.012 * i] as V3 }), t => 0.02 - 0.008 * t, 4)
    this.lantern(x, y, z + out, k, reach, o)
  }

  /** A line between two points, with whatever hangs on it. Give it real ends: tie() round a pole, eye() in a wall. */
  rope(a: V3, b: V3, sag: number, r = 0.014, mat = 'iron'): (t: number) => V3 {
    const f = (t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]
    this.p.ink(mat)
    this.p.tube(Array.from({ length: 13 }, (_, k) => f(k / 12)), r, 4)
    return f
  }
  laundry(a: V3, b: V3, sag = 0.3, density = 0.8) {
    const f = this.rope(a, b, sag), p = this.p, r = this.r
    const len = Math.hypot(b[0] - a[0], b[2] - a[2])
    let t = 0.07
    const cols = ['bone', 'coral', 'mint', 'mustard', 'rose', 'teal']
    while (t < 0.88) {
      const [x, y, z] = f(t), [x2, y2] = f(Math.min(1, t + 0.6 / len))
      const kind = r.int(0, 4)
      p.push(); p.move(x, y, z); p.rz(Math.atan2(y2 - y, x2 - x) * 0.7)
      const w = kind === 0 ? 0.95 : kind === 1 ? 0.7 : kind === 2 ? 0.45 : kind === 3 ? 0.5 : 0.3
      const sway = (_: number, yy: number) => Math.min(1, -yy * 0.9)
      p.ink(r.pick(cols), kind === 0 && r.chance(0.5) ? PAT.band : 0, 'bone').like('cloth')
      if (kind === 0) p.poly(join([[0, 0], [0, -1.02]], qbez([0, -1.02], [w / 2, -0.94], [w, -1.04], 5), [[w, 0]]), 0, [], undefined, sway)
      else if (kind === 1) p.poly([[0.16, 0.0], [0.0, -0.12], [-0.05, -0.36], [0.12, -0.38], [0.15, -0.3], [0.13, -0.78], [0.6, -0.8], [0.57, -0.3], [0.62, -0.37], [0.78, -0.33], [0.72, -0.1], [0.55, 0.0], [0.44, -0.07], [0.28, -0.07]], 0, [], undefined, sway)
      else if (kind === 2) p.poly([[0, 0], [-0.02, -0.82], [0.15, -0.83], [0.21, -0.25], [0.27, -0.82], [0.45, -0.8], [0.42, 0]], 0, [], undefined, sway)
      else if (kind === 3) p.poly(join([[0.05, 0]], qbez([0.05, 0], [0.02, -0.5], [-0.08, -0.72], 5), qbez([-0.08, -0.72], [0.22, -0.8], [0.52, -0.7], 5), [[0.4, 0]]), 0, [], undefined, sway)
      else for (const q of [0, 0.17]) p.poly([[q, 0], [q, -0.3], [q - 0.09, -0.36], [q - 0.05, -0.43], [q + 0.1, -0.4], [q + 0.11, 0]], 0, [], undefined, sway)
      p.pop()
      t += (w + r.range(0.12, 0.7) / density) / len
    }
  }
  pennants(a: V3, b: V3, sag: number, n: number, mats: string[]) {
    const f = this.rope(a, b, sag), p = this.p
    for (let k = 0; k < n; k++) {
      const [x, y, z] = f((k + 0.5) / n), [x2, y2, z2] = f((k + 1.1) / n)
      p.ink(mats[k % mats.length]!)
      const mx = (x + x2) / 2, my = (y + y2) / 2 - 0.34, mz = (z + z2) / 2
      p.quad([x, y, z], [mx, my, mz], [x2, y2, z2], [x, y, z], undefined, [0, 0.8, 0, 0])
    }
  }
  /** A string of paper lanterns, some of them bright enough to light the wall behind. Ends as in rope(). */
  garland(a: V3, b: V3, sag: number, n: number, mats = ['mustard', 'coral', 'mint'], reach = 0) {
    const f = this.rope(a, b, sag)
    for (let k = 0; k < n; k++) { const [x, y, z] = f((k + 0.5) / n); this.paper(x, y, z, 0.15 + 0.05 * ((k * 7) % 3) / 2, mats[k % mats.length]!, k % 2 === 0 ? reach : 0) }
  }

  /** The name over a door, painted in the town's own lettering. Size is the height of a capital in metres. */
  words(x: number, y: number, z: number, text: string, size: number, o: { mat?: string; dark?: string; face?: 'sign' | 'code'; tilt?: number; up?: boolean; paper?: boolean; fit?: number } = {}) {
    const p = this.p, at = p.world(x, y, z), e = p.world(x + 1, y, z), m = Math.hypot(e[0] - at[0], e[2] - at[2]) || 1, k = p.mirrored ? -1 : 1
    this.n.words.push({ text, size, at, tx: (k * (e[0] - at[0])) / m, tz: (k * (e[2] - at[2])) / m, tilt: o.tilt ?? 0, zone: p.zone, s: p.s0 + p.local(x, y, z)[0], r: p.r0 - p.local(x, y, z)[2], mat: o.mat ?? 'cloth', dark: o.dark ?? 'cloth', face: o.face ?? 'sign', up: o.up, paper: o.paper, fit: o.fit })
  }
  /**
   * A painted board with a name on it, its lower edge at y and its front at z. What holds it:
   * legs    metres down to the roof it stands on: two posts up its back, feet, and a brace behind each
   * poles   the x of the two poles it is strapped to, and their radius
   * hang    metres up to what it hangs from: two chains
   * nothing it is bolted to the wall right behind it
   */
  board(x: number, y: number, z: number, text: string, size: number, o: { w: number; frame?: string; back?: string; mat?: string; crest?: 'round' | 'none'; legs?: number; poles?: [number, number, number]; hang?: number; fit?: number } = { w: 3 }) {
    if (this.p.paint) return nameBoard(this, x, y, z, text, size, o)
    const p = this.p, w = o.w, h = size * 1.55, pad = 0.1
    p.group(() => {
      p.move(x, y, z)
      const f = join(arc(w / 2 + pad - 0.16, h + pad - 0.16, 0.16, 0, Math.PI / 2, 4), o.crest === 'round' ? qbez([w * 0.3, h + pad], [0, h + pad + h * 0.55], [-w * 0.3, h + pad], 12) : [], arc(-w / 2 - pad + 0.16, h + pad - 0.16, 0.16, Math.PI / 2, Math.PI, 4), arc(-w / 2 - pad + 0.16, -pad + 0.16, 0.16, Math.PI, Math.PI * 1.5, 4), arc(w / 2 + pad - 0.16, -pad + 0.16, 0.16, -Math.PI / 2, 0, 4))
      p.ink(o.frame ?? 'coral'); p.slab(f, -0.12, 0, { back: true })
      p.ink(o.back ?? 'board', PAT.flat); p.poly(rect(-w / 2, 0, w / 2, h), 0.015)
      for (const s of [-1, 1]) {
        const e = s * (w / 2 + pad)
        if (o.legs) {
          const q = s * w * 0.34, foot = -pad - o.legs
          p.ink('wood'); p.box(q - 0.05, foot, -0.22, q + 0.05, h * 0.8, -0.115, { skip: '' }); p.box(q - 0.12, foot - 0.01, -0.3, q + 0.12, foot + 0.05, -0.04, { skip: '' })
          p.ink('iron'); p.tube([[q, h * 0.5, -0.2], [q, foot + 0.02, -0.66]], 0.028, 5); p.box(q - 0.08, foot - 0.01, -0.74, q + 0.08, foot + 0.04, -0.58, { skip: '' })
        } else if (o.poles) for (const v of [h * 0.16, h * 0.62]) { // two iron collars on each pole, bolted to the frame
          const c = o.poles[s < 0 ? 0 : 1] - x, r = o.poles[2]
          p.ink('iron'); p.group(() => { p.move(c, v, -0.04); p.lathe([[r + 0.004, -0.065], [r + 0.028, -0.06], [r + 0.028, 0.06], [r + 0.004, 0.065]], 11) })
          p.box(Math.min(c, e - s * 0.09), v - 0.05, -0.005, Math.max(c, e - s * 0.09), v + 0.05, 0.03, { skip: '' }); p.ball(e - s * 0.05, v, 0.032, 0.026, { seg: 6, rings: 4 })
        } else if (o.hang) { const q = s * w * 0.38; this.eye([q, h + pad - 0.02, -0.06], [0, 1, 0]); this.chain([q, h + pad + o.hang, -0.06], [q, h + pad + 0.15, -0.06]) }
        else { p.ink('iron'); for (const v of [-pad * 0.4, h + pad * 0.4]) p.ball(e - s * pad * 0.6, v, 0.004, 0.032, { seg: 7, rings: 4 }) }
      }
      this.words(0, h * 0.24, 0.03, text, size, { mat: o.mat ?? 'pane', dark: 'cloth', fit: o.fit ?? w - 0.2 })
    })
  }

  // ---- things left lying about
  barrel(x: number, z: number, k = 1, y = 0) { const p = this.p; p.group(() => { p.move(x, y, z); p.scale(k); p.ink('wood', PAT.ribs, 'wood'); p.lathe([[0.24, 0], [0.31, 0.38], [0.24, 0.78]], 10, { soft: 0.5 }); p.ink('iron'); p.lathe([[0.275, 0.14], [0.295, 0.2]], 10); p.lathe([[0.3, 0.55], [0.28, 0.62]], 10); p.ink('wood'); p.lathe([[0.24, 0.78], [0.2, 0.78], [0.2, 0.74], [0, 0.74]], 10, { inside: true }) }) }
  crate(x: number, z: number, w = 0.6, y = 0, rot = 0, mat = 'wood') { const p = this.p; p.group(() => { p.move(x, y, z); p.ry(rot); p.ink(mat, PAT.plankH, 'mustard'); p.box(-w / 2, 0, -w / 2, w / 2, w * 0.82, w / 2); p.ink('ink', PAT.ink); p.stroke([[-w / 2 + 0.05, 0.05], [w / 2 - 0.05, w * 0.76]], 0.03, w / 2 + 0.006) }) }
  pot(x: number, z: number, h: number, flower: string | null = null, y = 0) {
    const p = this.p
    if (p.paint) { this.grows.bush([x, y, z], { high: h * (flower ? 1.05 : 1.3), pot: h * 0.25, flower: flower ?? undefined, seed: this.sown() }); return }
    p.group(() => { p.move(x, y, z); p.ink('coral'); p.lathe([[0.13, 0], [0.2, h * 0.36], [0.23, h * 0.38], [0.23, h * 0.44], [0.15, h * 0.44]], 9) })
    this.leaves(x, y + h * 0.72, z, h * 0.26, h * 0.3, flower, 4)
  }
  /** A tall dark cypress, the one vertical in a town of arches. */
  cypress(x: number, z: number, h: number, w = 0.55, y = 0) {
    const p = this.p, r = this.r
    if (p.paint) { p.group(() => { p.move(x, y, z); p.ink('wood'); p.lathe([[0.1, -0.25], [0.075, h * 0.14]], 7) }); this.green([x, y + h * 0.06, z], { high: h * 0.96, wide: t => w * 0.82 * (1 - t) ** 0.66 * (0.5 + 0.62 * Math.min(1, t * 5)) + 0.02, leaf: 0.4 + h * 0.02, broad: 0.72, up: 1, light: 'ivyDark', dark: 'shoreDark', dim: 0.5, far: z < -1, sway: [0.04, 0.45] }); return }
    p.ink('wood'); p.group(() => { p.move(x, y, z); p.lathe([[0.09, -0.2], [0.07, h * 0.16]], 6) })
    const n = 9
    for (let k = 0; k < n; k++) {
      const t = k / (n - 1), R = w * (1 - t) ** 0.75 * (0.55 + 0.6 * Math.min(1, t * 5)) + 0.06
      p.ink('leaf', PAT.tuft); p.sway = 0.1 + 0.5 * t
      p.ball(x + r.range(-0.07, 0.07), y + h * (0.12 + 0.86 * t), z + r.range(-0.05, 0.05), R, { seg: 9, rings: 6, sy: 1.75 })
      p.sway = 0
    }
  }
  /** Bougainvillea spilling down a wall. most: nothing further out than this is the wall. */
  vine(x: number, y: number, w: number, h: number, flower = 'bloom', n = 12, most?: number) {
    const p = this.p, r = this.r
    if (p.paint) { // from the foot of the wall up to its edge, along it, and from there in long arms over the front
      const m = this.grows, s = r.chance(0.5) ? 1 : -1, look = front(m, [x - w, x + w, y - h * 1.7, y + 0.1], most), wall = look(x, y - 0.4)?.z ?? 0, fx = x - s * w * 0.34; let foot = y - h * 1.25
      for (let q = foot; q < y - 0.5; q += 0.07) { const at = look(fx, q); if (at && at.z > wall + 0.2) foot = q + 0.07 } // steps or a bench in front of the wall: it grows out of the joint above them
      const up = y - foot
      m.vine([[fx, foot], [fx + s * w * 0.1, foot + up * 0.36], [fx - s * w * 0.02, foot + up * 0.7], [fx + s * w * 0.16, y - 0.1], [x + s * w * 0.12, y - 0.02], [x + s * w * 0.56, y - 0.03]], { rad: 0.045, size: 0.8, leaves: 7, twin: 0.5, hang: [{ at: 0.99, long: h * 0.66, to: s }, { at: 0.88, long: h * 0.42, to: -s }, { at: 0.78, long: h * 0.58, to: s }, { at: 0.66, long: h * 0.36, to: -s }], flower: flower === 'leaf' ? undefined : flower, seed: this.sown(), most })
      m.crack([fx, foot - 0.02, wall + 0.06], { size: 0.5, coins: 4, seed: this.sown() }); return
    }
    for (let k = 0; k < n; k++) {
      const t = k / n, yy = y - h * t * t, xx = x + Math.sin(k * 1.9) * w * (0.5 - 0.3 * t) + r.range(-0.08, 0.08)
      p.ink(r.chance(0.68) ? flower : 'leaf', PAT.tuft); p.sway = 0.2
      p.ball(xx, yy, 0.12 + r.range(0, 0.12), (0.26 - 0.13 * t) * r.range(0.8, 1.25), { seg: 13, rings: 7, mod: bumps(k) })
      p.sway = 0
    }
  }
  /** A cat cut out of black paper, for the old look only: in the painted town cats are alive (life/cat), and no cat is better than a flat one. */
  cat(x: number, y: number, z: number, k = 1, mat = 'ink') {
    const p = this.p; if (p.paint) return
    p.group(() => {
      p.move(x, y, z); p.scale(k)
      p.ink(mat, mat === 'ink' ? 0 : 0)
      p.poly(join(bez([-0.17, 0], [-0.22, 0.2], [-0.12, 0.3], [-0.02, 0.34], 6), [[-0.05, 0.47], [0.0, 0.42], [0.09, 0.42], [0.14, 0.47], [0.13, 0.33]], bez([0.13, 0.33], [0.13, 0.22], [0.13, 0.1], [0.14, 0], 5)), 0)
      p.tube([[-0.14, 0.03, 0], [-0.27, 0.05, 0], [-0.33, 0.18, 0], [-0.28, 0.3, 0]], (t) => 0.035 - 0.015 * t, 5)
      p.ink('fire', PAT.flat); for (const s of [0.02, 0.09]) p.poly(arc(s, 0.375, 0.016, 0, TAU, 6), 0.01)
    })
  }

  /** Small drawn marks that say "a hand made this": cracks, wear and a few loose strokes. */
  wear(x0: number, y0: number, x1: number, y1: number, n: number, z = 0.012) {
    const p = this.p, r = this.r
    for (let k = 0; k < n; k++) {
      p.ink('ink', PAT.ink)
      const x = r.range(x0, x1), y = r.range(y0, y1)
      if (r.chance(0.5)) { // three loose strokes
        const c = r.int(2, 4)
        for (let j = 0; j < c; j++) p.stroke([[x + j * 0.09, y + j * 0.015], [x + j * 0.09 - 0.1, y - r.range(0.16, 0.34)]], 0.02, z)
      } else { // a crack
        const q: V2[] = [[x, y]]
        for (let j = 0; j < 4; j++) { const l = q[q.length - 1]!; q.push([l[0] + r.range(-0.12, 0.12), l[1] - r.range(0.08, 0.2)]) }
        p.stroke(q, 0.026, z)
      }
    }
  }
  /** Merlons along the top of a wall. */
  crown(x0: number, x1: number, y: number, z0: number, z1: number, mat: string, o: { w?: number; h?: number; gap?: number; step?: boolean } = {}) {
    const p = this.p, w = o.w ?? 0.36, h = o.h ?? 0.34, gap = o.gap ?? 0.26, n = Math.floor((x1 - x0 + gap) / (w + gap)), pad = (x1 - x0 - n * (w + gap) + gap) / 2
    p.ink(mat); const id = p.id
    for (let k = 0; k < n; k++) {
      const a = x0 + pad + k * (w + gap); p.id = id
      if (o.step) p.slab([[a, y], [a + w, y], [a + w, y + h * 0.5], [a + w * 0.72, y + h * 0.5], [a + w * 0.72, y + h], [a + w * 0.28, y + h], [a + w * 0.28, y + h * 0.5], [a, y + h * 0.5]], z0, z1)
      else p.box(a, y, z0, a + w, y + h, z1, { tx: 0.03 })
    }
  }
  /** A ribbed dome on a drum. */
  dome(x: number, y: number, z: number, r: number, h: number, o: { mat?: string; mat2?: string; ribs?: number; point?: number; seg?: number; bulge?: number } = {}) {
    const p = this.p, b = o.bulge ?? 0.06, k = o.point ?? 0.5
    const prof = bez([r, 0], [r * (1 + b * 2.2), h * 0.42], [r * k, h * 0.8], [0, h], 12)
    const ribs = o.ribs ?? 10
    p.group(() => {
      p.move(x, y, z)
      p.ink(o.mat ?? 'mint', o.mat2 ? PAT.ribs : 0, o.mat2 ?? o.mat ?? 'mint')
      const seg = o.seg ?? 24
      if (p.repaint) { p.like('metal'); p.lathe(prof as V2[], seg, { soft: 0.2 }); return }
      // drawn by hand so the ribs count exactly
      let prev: number[] = []
      for (let i = 0; i < prof.length; i++) {
        const [pr, py] = prof[i]!, a = prof[Math.max(0, i - 1)]!, c = prof[Math.min(prof.length - 1, i + 1)]!
        const dr = c[0] - a[0], dy = c[1] - a[1], m = Math.hypot(dr, dy) || 1
        const ring: number[] = []
        for (let j = 0; j <= seg; j++) { const an = (j / seg) * TAU; ring.push(p.vert(Math.sin(an) * pr, py, Math.cos(an) * pr, (Math.sin(an) * dy) / m, -dr / m, (Math.cos(an) * dy) / m, (j / seg) * ribs, py)) }
        if (i) for (let j = 0; j < seg; j++) p.face(prev[j]!, prev[j + 1]!, ring[j + 1]!, ring[j]!)
        prev = ring
      }
    })
  }
  finial(x: number, y: number, z: number, k = 1, mat = 'mustard') {
    const p = this.p
    p.group(() => { p.move(x, y, z); p.scale(k); p.ink(mat); p.lathe([[0.03, -0.1], [0.03, 0.18], [0.12, 0.26], [0.12, 0.34], [0.03, 0.44], [0.03, 0.6], [0.07, 0.66], [0.02, 0.76], [0, 1.0]], 8, { soft: 0.4 }) })
  }
  /** Light from a window or door, laid flat on the street. Only there once the lamp behind it is. */
  spill(x: number, w: number, far: number, o: { skew?: number; y?: number; z?: number } = {}) {
    const p = this.p, sk = o.skew ?? 0.3, y = o.y ?? 0.03, z = o.z ?? 0.1
    if (p.repaint) return // painted light comes from lamps, not from a yellow sheet of paper
    p.ink('pool', PAT.flat)
    p.quad([x - w * 0.72 + sk, y, far], [x + w * 0.72 + sk, y, far], [x + w / 2, y, z], [x - w / 2, y, z])
  }
  blob = (cx: number, cy: number, rx: number, ry: number, n = 14, rough = 0.12) => blobby(this.r, cx, cy, rx, ry, n, rough)
}
