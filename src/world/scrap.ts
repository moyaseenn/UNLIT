/**
 * A scrap of thick paper held in front of the picture, with a tongue that ends at somebody's mouth. What people say is written on it (stage/say.ts).
 * It's the paper of the order, in the same paint, ink and lamplight, but it belongs to the picture and not to the street, so it goes along with the
 * camera. That's why it's measured in dots of the page (DOTS of them are one of its own metres, as on the sign) and held a few steps in front of the lens.
 *
 * It grows out of the mouth as a small roll and unrolls, and it goes back the same way. Paper at the distance s from the edge with the tongue lies flat
 * as far as it is unrolled (F). Beyond that it goes round a cylinder: along = F + r sin a, up = R - r cos a, with a = (s - F) / R.
 * How bubbles are drawn in comics and games, and why this one is paper: docs/research/real/bubbles.md.
 */
import { BufferAttribute, BufferGeometry, Group, Mesh, Vector3, type PerspectiveCamera, type Vector4 } from 'three'
import { PAPER } from '../render/ink'
import { PAINT } from '../render/paint/names'
import type { Rect } from '../stage/plan'
import { along, OUT, type Side, type Tongue } from '../stage/room'
import { Pen, rng, Sink } from './pen'
import { LIT } from './prop'
import type { World } from './world'

/** dots of the page in one metre of the paper: the same grain as on the sign */
const DOTS = 62
/** Metres in front of the lens. Nothing else in the picture is as near, and the pen knows that (render/paint/ink.ts). */
const HELD = 2.3
const THICK = 0.03, ROLL = 0.15
/** The pen draws a line where two numbers meet, and there are only 255 of them. Nothing else in town has this one, so the paper has its outline on whatever it lies. (3 is the sea, the houses begin at 6.) */
const OWN = 5
/** rows of the tongue from its tip to where it lies on the sheet, and corners across */
const TN = 17, TM = 4
/** where it grows out of the sheet it's so many times as wide as its neck */
const FLARE = 1.8
/** and so many steps along it, to find out what hides it */
const WAY = 48

/** How it lies in this picture. x, y: its upper left corner on the page. grow: 0 it's still in the mouth, 1 it's as big as it gets. open: how far it is unrolled, 0 to 1. behind: a box on the page with something in it that hangs in front of the tongue. foot: half as wide as the tongue is where it leaves the paper, in dots. */
export interface Lie { x: number; y: number; t: Tongue; grow: number; open: number; foot: number; behind?: Rect | null }
export interface Corner { x: number; y: number; s: number; off: number; nx: number; ny: number; nz: number; z: number; gx: number; gy: number }
/** A sheet of the town's paper. flat: every corner of it, lying flat, from its middle. idx: which three make a face. uv: its place in the paint. lift: it isn't quite flat, it was folded once, one corner has curled up, and it bends a little. */
export interface Cut { flat: Corner[]; idx: number[]; uv: number[]; lift: (x: number, y: number) => number; round: number }

/** Cut a sheet, W wide and H high in its own metres. Its rows run from this side to the other: the side it's held by. */
export function cutPaper(W: number, H: number, side: Side, seed: number): Cut {
  const r = rng(seed + 1), tall = side === 'up' || side === 'down', L = tall ? H : W, C = tall ? W : H, round = Math.min(0.17, H * 0.2)
  // cut by hand: every edge runs a little crooked, and no two corners are equally round
  const waves = Array.from({ length: 4 }, () => [r.range(0.7, 1.5), r.range(0, 6), r.range(2.2, 3.6), r.range(0, 6)] as const), wave = (n: number, x: number): number => { const [a, b, c, d] = waves[n]!; return 0.018 * Math.sin(x * a + b) + 0.012 * Math.sin(x * c + d) }
  const turn = Array.from({ length: 4 }, () => round * r.range(0.7, 1.35)), inset = (s: number, k: number): number => (s >= k ? 0 : k - Math.sqrt(Math.max(0, k * k - (k - s) ** 2)))
  const near = [0, 0.05, 0.14, 0.3, 0.55, 1, 1.35].map(q => q * round), last = near[near.length - 1]!, mid = Math.max(2, Math.ceil((L - 2 * last) / 0.062)), rows = [...near, ...Array.from({ length: mid - 1 }, (_, i) => last + ((L - 2 * last) * (i + 1)) / mid), ...near.map(q => L - q).reverse()]
  const cols = Math.max(5, Math.min(16, Math.round(C / 0.34)))
  const fold = (r.range(0.36, 0.64) - 0.5) * W, curl = 0.4 + r.range(0, 0.18), right = r.chance(0.5) ? 1 : -1, high = side === 'up' ? -1 : 1, bow = r.range(0, 6)
  const lift = (x: number, y: number): number => { const k = curl - ((W / 2 - x * right) + (H / 2 - y * high)) * 0.75; return -0.045 * Math.min(2.4, Math.abs(x - fold)) + 0.025 * Math.sin(y * 1.3 + bow) + (k > 0 ? 0.95 * k * k : 0) }
  const f: Corner[] = [], idx: number[] = [], uv: number[] = []
  const put = (x: number, y: number, s: number, off: number, nx: number, ny: number, nz: number): number => { const e = 0.02, z = lift(x, y); f.push({ x, y, s, off, nx, ny, nz, z, gx: (lift(x + e, y) - z) / e, gy: (lift(x, y + e) - z) / e }); uv.push(x + 7, y + 3); return f.length - 1 }
  /** row i and corner j across, on the flat sheet */
  const at = (i: number, j: number): [number, number, number] => {
    const s0 = rows[i]!, u = j / cols, e = L - s0, c0 = Math.max(inset(s0, turn[0]!), inset(e, turn[1]!)) + wave(0, s0), c1 = Math.max(inset(s0, turn[2]!), inset(e, turn[3]!)) + wave(1, s0), c = c0 + (C - c0 - c1) * u, s = s0 + wave(2, c) * Math.max(0, 1 - s0 / 0.4) + wave(3, c) * Math.max(0, 1 - e / 0.4)
    return side === 'down' ? [c - W / 2, s - H / 2, s] : side === 'up' ? [c - W / 2, H / 2 - s, s] : side === 'left' ? [s - W / 2, c - H / 2, s] : [W / 2 - s, c - H / 2, s]
  }
  /** a face, turned so that it's seen from where it looks to */
  const face = (a: number, b: number, c: number): void => {
    const A = f[a]!, B = f[b]!, D = f[c]!, u = [B.x - A.x, B.y - A.y, B.off - A.off] as const, v = [D.x - A.x, D.y - A.y, D.off - A.off] as const, to = (u[1] * v[2] - u[2] * v[1]) * A.nx + (u[2] * v[0] - u[0] * v[2]) * A.ny + (u[0] * v[1] - u[1] * v[0]) * A.nz
    if (to < 0) idx.push(a, c, b); else idx.push(a, b, c)
  }
  for (const k of [1, -1]) {
    const from = f.length
    for (let i = 0; i < rows.length; i++) for (let j = 0; j <= cols; j++) put(...at(i, j), (k * THICK) / 2, 0, 0, k)
    for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j < cols; j++) { const a = from + i * (cols + 1) + j, b = a + 1, c = a + cols + 2, d = a + cols + 1; face(a, b, c); face(a, c, d) }
  }
  const rim = (a: [number, number, number], b: [number, number, number]): void => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[1] - a[1]) / l, y = (a[0] - b[0]) / l, o = x * (a[0] + b[0]) + y * (a[1] + b[1]) > 0 ? 1 : -1, z = THICK / 2
    const k = [put(...a, z, x * o, y * o, 0), put(...b, z, x * o, y * o, 0), put(...b, -z, x * o, y * o, 0), put(...a, -z, x * o, y * o, 0)] as const; face(k[0], k[1], k[2]); face(k[0], k[2], k[3])
  }
  for (let i = 0; i + 1 < rows.length; i++) { rim(at(i, 0), at(i + 1, 0)); rim(at(i, cols), at(i + 1, cols)) }
  for (let j = 0; j < cols; j++) { rim(at(0, j), at(0, j + 1)); rim(at(rows.length - 1, j), at(rows.length - 1, j + 1)) }
  return { flat: f, idx, uv, lift, round: Math.max(turn[0]!, turn[2]!) + 0.03 }
}

/** The numbers every corner of a painted thing gets from the pen (pen.ts, vert): colour, strip, how worn it is, how fat its outline is (line: 0 none to 7 the fattest). */
export function dressed(uv: readonly number[], idx: readonly number[], seed: number, own = OWN, line = 4): BufferGeometry {
  const n = uv.length / 2, p = new Pen(new Sink()).ink('#fff4dc', PAINT.cloth), g = new BufferGeometry()
  const A = new Uint8Array(n * 4), B = new Uint8Array(n * 4), S = new Float32Array(n * 3), E = new Uint16Array(n * 4).fill(65535), N = new Int8Array(n * 4)
  for (let i = 0; i < n; i++) { A.set([p.mat, LIT, own, p.pat], i * 4); B.set([0, 0, 14, line], i * 4); S.set([PAPER + 0.5, 2.5, 0], i * 3); E[i * 4] = 0; N[i * 4 + 3] = (seed % 200) - 100 }
  g.setAttribute('position', new BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new BufferAttribute(N, 4, true)); g.setAttribute('aA', new BufferAttribute(A, 4)); g.setAttribute('aB', new BufferAttribute(B, 4))
  g.setAttribute('aUV', new BufferAttribute(new Float32Array(uv), 2)); g.setAttribute('aS', new BufferAttribute(S, 3)); g.setAttribute('aE', new BufferAttribute(E, 4)); g.setIndex(new BufferAttribute(new Uint16Array(idx), 1))
  return g
}

export class Scrap {
  private group = new Group()
  private mesh: Mesh<BufferGeometry>
  /** of the sheet: where every corner lies when it's flat (from the middle of the sheet), how far it is from the edge with the tongue, which way it looks, and how the paper lies there */
  private flat: Corner[] = []
  private side: Side = 'down'; private w = 1; private h = 1
  /** so near to the ends of the side with the tongue its edge is round already */
  private round = 0
  private last = ''
  private lampAt = new Vector3(); private out = new Vector3()
  /** where it is on the page, for the pen */
  box: Rect | null = null

  constructor(private world: World) {
    this.mesh = new Mesh(new BufferGeometry(), world.paint!.solid); this.mesh.frustumCulled = false; this.mesh.visible = false
    this.group.add(this.mesh); world.scene.add(this.group); world.ink.before.add(this.held)
  }
  /** once in every picture, after it was laid */
  private held = (_: number, cam: PerspectiveCamera): void => {
    const { ink } = this.world, b = this.box, pen = ink.brush.uHeld!.value as Vector4, l = b && this.hold(cam, ink.height); if (!b || !l) { pen.set(-9, 0, 0, 0); return }
    pen.set((b.x0 + b.x1) / 2 / ink.width, 1 - (b.y0 + b.y1) / 2 / ink.height, ((b.x1 - b.x0) / 2 + 18) / ink.width, ((b.y1 - b.y0) / 2 + 18) / ink.height); ink.lampMore(l.p, l.r)
  }

  /** how far the paper isn't flat */
  private lift: (x: number, y: number) => number = () => 0

  /** Cut a new sheet, w wide and h high in dots of the page. Its tongue leaves it on this side. */
  cut(w: number, h: number, side: Side, seed: number): void {
    this.w = w / DOTS; this.h = h / DOTS; this.side = side; this.last = ''
    const c = cutPaper(this.w, this.h, side, seed), f = (this.flat = c.flat), { idx, uv } = c; this.lift = c.lift; this.round = c.round
    // the tongue is laid anew for every picture (lay), here it only gets its corners
    const first = f.length
    for (let i = 0; i < 4 * TN * (TM + 1); i++) uv.push(0, 0)
    for (const part of [0, 1, 2, 3]) for (let i = 0; i + 1 < TN; i++) for (let j = 0; j < TM; j++) { const a = first + (part * TN + i) * (TM + 1) + j, b = a + 1, c = a + TM + 2, d = a + TM + 1; if (part % 2) idx.push(a, b, c, a, c, d); else idx.push(a, c, b, a, d, c) }
    this.mesh.geometry.dispose(); this.mesh.geometry = dressed(uv, idx, seed)
  }

  /** Lay it like this, for one picture. */
  lay(o: Lie): void {
    const { t, grow } = o, key = [o.x, o.y, t.tip.x, t.tip.y, t.root.x, t.root.y, grow * 200, o.open * 400, ...(o.behind ? [o.behind.x0, o.behind.y0, o.behind.x1, o.behind.y1] : [])].map(v => v.toFixed(1)).join(); this.mesh.visible = grow > 0.02
    this.box = this.mesh.visible ? { x0: Math.min(o.x, t.tip.x), y0: Math.min(o.y, t.tip.y), x1: Math.max(o.x + this.w * DOTS, t.tip.x), y1: Math.max(o.y + this.h * DOTS, t.tip.y) } : null
    if (key === this.last || !this.mesh.visible) return
    this.last = key
    const at = this.mesh.geometry.attributes, P = at.position!.array as Float32Array, N = at.normal!.array as Int8Array, U = at.aUV!.array as Float32Array, wide = innerWidth / 2, high = innerHeight / 2
    // in its own metres: the tip, the middle of the sheet, which way it runs from the edge with the tongue (y up), and how far it is unrolled
    const tx = (t.tip.x - wide) / DOTS, ty = (high - t.tip.y) / DOTS, cx = (o.x - wide) / DOTS + this.w / 2, cy = (high - o.y) / DOTS - this.h / 2, ax = -OUT[this.side].x, ay = OUT[this.side].y, L = ax ? this.w : this.h, F = o.open >= 1 ? 1e6 : L * o.open
    const set = (i: number, x: number, y: number, z: number, nx: number, ny: number, nz: number): void => {
      P[i * 3] = tx + (x - tx) * grow; P[i * 3 + 1] = ty + (y - ty) * grow; P[i * 3 + 2] = z * grow
      const l = 127 / (Math.hypot(nx, ny, nz) || 1); N[i * 4] = nx * l; N[i * 4 + 1] = ny * l; N[i * 4 + 2] = nz * l
    }
    for (let i = 0; i < this.flat.length; i++) {
      const v = this.flat[i]!, k = Math.min(1, Math.max(0, (F - v.s) / 0.35)), a = Math.max(0, v.s - F) / ROLL, r = Math.max(0.05, ROLL - 0.004 * a), co = Math.cos(a), si = Math.sin(a), move = a > 0 ? F + r * si - v.s : 0, up = a > 0 ? ROLL - r * co : 0
      // which way the paper looks here: its slope, turned round the roll
      const nx = v.nx - v.gx * v.nz * k, ny = v.ny - v.gy * v.nz * k, na = nx * ax + ny * ay, more = -v.nz * si + na * (co - 1)
      set(i, cx + v.x + ax * (move - si * v.off), cy + v.y + ay * (move - si * v.off), v.z * k + up + co * v.off, nx + ax * more, ny + ay * more, v.nz * co + na * si)
    }
    // The tongue: a horn that bends from the edge to the mouth, a little hollow like a leaf. Its last two rows lie on the sheet.
    const from = this.flat.length, rx = (t.root.x - wide) / DOTS, ry = (high - t.root.y) / DOTS, zr = this.lift(rx - cx, ry - cy) * Math.min(1, F / 0.35)
    // It grows out of the straight part of its side. Nearer to a corner the sheet is round already, and a square piece of its root would stick out there (Mo, December 22). So it's narrower where it has less room.
    const side = ax ? this.h : this.w, spot = ax ? ry - cy + side / 2 : rx - cx + side / 2, half = Math.min(o.foot / DOTS, Math.max(0.03, (Math.min(spot, side - spot) - this.round) / FLARE))
    /** how far it is from the sheet to here, along its middle: the paint goes on from there */
    const way: number[] = Array.from({ length: WAY + 1 }, () => 0); for (let i = WAY - 1, was = along(t, 1); i >= 0; i--) { const p = along(t, i / WAY); way[i] = way[i + 1]! + Math.hypot(p.x - was.x, p.y - was.y) / DOTS; was = p }
    /** a corner of it: c1 along it (0 the mouth, 1 the edge of the sheet), so much further onto the sheet, c across (-1 to 1) */
    const horn = (c1: number, more: number, c: number): { X: number; Y: number; sx: number; sy: number; fat: number } => {
      const on = along(t, c1), e = 0.02, n0 = along(t, Math.max(0, c1 - e)), n1 = along(t, Math.min(1, c1 + e)), dx = n1.x - n0.x, dy = n0.y - n1.y, l = Math.hypot(dx, dy) || 1, sx = -dy / l, sy = dx / l
      const fat = 0.012 + (half - 0.012) * c1 ** 1.15 + half * (FLARE - 1) * Math.max(0, (c1 - 0.66) / 0.34) ** 2.2; return { X: (on.x - wide) / DOTS + ax * more + sx * fat * c, Y: (high - on.y) / DOTS + ay * more + sy * fat * c, sx, sy, fat }
    }
    // What hangs in front of it (the boards of the nights) hides a piece of it: it goes in behind them on one side and comes out on the other. For every lane, where that is
    const box = o.behind, hid = (c1: number, c: number): boolean => { const { X, Y } = horn(c1, 0, c), x = wide + (tx + (X - tx) * grow) * DOTS, y = high - (ty + (Y - ty) * grow) * DOTS; return !!box && x > box.x0 && x < box.x1 && y > box.y0 && y < box.y1 }
    const lanes = Array.from({ length: TM + 1 }, (_, j) => (j / TM) * 2 - 1), cuts = lanes.map((c): [number, number] | null => {
      if (!box) return null; let a = -1, b = -1
      for (let i = 0; i <= WAY; i++) if (hid(i / WAY, c)) { if (a < 0) a = i / WAY; b = i / WAY }
      if (a < 0) return null
      const edge = (free: number, under: number): number => { for (let n = 0; n < 9; n++) { const m = (free + under) / 2; if (hid(m, c)) under = m; else free = m } return free }
      return [a ? edge(a - 1 / WAY, a) : 0, b < 1 ? edge(b + 1 / WAY, b) : 1]
    }), cut = cuts.filter(q => q !== null), mid = cut.length ? cut.reduce((n, q) => n + q[0] + q[1], 0) / cut.length / 2 : 0
    for (const part of [0, 1]) for (let i = 0; i < TN; i++) for (let j = 0; j <= TM; j++) {
      // the first part is the end at the mouth, as long as something hides the middle. The second one is all the rest
      const [a, b] = cuts[j] ?? [mid, mid], q = i / (TN - 3), more = part && q > 1 ? 0.05 * (i - TN + 3) : 0, c1 = part ? b + (1 - b) * Math.min(1, q) : a * (i / (TN - 1)), c = lanes[j]!
      const { X, Y, sx, sy, fat } = horn(c1, more, c), free = 1 - c1, z = zr * c1 + 0.05 * c * c * free + 0.006, tilt = c * 0.55 * Math.min(1, free * 3), n = c1 * WAY, n0 = Math.min(WAY - 1, Math.floor(n)), run = -(way[n0]! + (way[n0 + 1]! - way[n0]!) * (n - n0))
      for (const back of [0, 1]) {
        const k = from + ((part * 2 + back) * TN + i) * (TM + 1) + j, d = back ? -1 : 1; set(k, X, Y, z + (d * THICK) / 2, -sx * tilt * d, -sy * tilt * d, d)
        // the paint goes on from the sheet without a seam, and belongs to the paper: when the tongue gets longer it doesn't slide
        U[k * 2] = rx - cx + 7 + ax * (more + run) - ay * fat * c; U[k * 2 + 1] = ry - cy + 3 + ay * (more + run) + ax * fat * c
      }
    }
    for (const name of ['position', 'normal', 'aUV']) at[name]!.needsUpdate = true
    this.lampAt.set(tx + (cx - this.w * 0.22 - tx) * grow, ty + (cy + this.h / 2 + 0.9 - ty) * grow, 3.2)
  }

  /** Hold it in front of the lens, wherever that is right now. high: of the page, in dots. Gives back the lamp it's read by, which hangs over its left half, close to it. */
  private hold(cam: PerspectiveCamera, high: number): { p: Vector3; r: number } {
    cam.updateMatrixWorld(); const m = (2 * Math.tan((cam.fov * Math.PI) / 360) * HELD) / high, e = cam.matrixWorld.elements
    this.group.scale.setScalar(m * DOTS); this.group.quaternion.setFromRotationMatrix(cam.matrixWorld); this.group.position.set(e[12]! - e[8]! * HELD, e[13]! - e[9]! * HELD, e[14]! - e[10]! * HELD); this.group.updateMatrixWorld(true)
    return { p: this.group.localToWorld(this.out.copy(this.lampAt)), r: (12 + this.w * 1.6) * this.group.scale.x }
  }
  hide(): void { this.mesh.visible = false; this.box = null; this.last = '' }
  dispose(): void { this.mesh.geometry.dispose(); this.group.removeFromParent(); this.world.ink.before.delete(this.held) }
}
