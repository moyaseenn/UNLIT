/**
 * Everything on an island that is not one of its buildings: paving, stairs, the
 * wall under the street, the railing at its edge, what closes the gap between
 * two houses, the little town behind them and what floats past close by.
 *
 * All of it is told apart by a Dress, one per district, so Lamp Street and the
 * Tile Steps never look like the same place with other shops in it.
 */
import { bandstand } from './fronts/kit/rests'
import { House } from './fronts/kit/house'
import { paperBoat } from './fronts/kit/things'
import type { Kit } from './kit'
import { PAT } from './palette'
import { PLAIN } from '../render/paint/names'
import { arc, join, opening, qbez, rect, type V2, type V3 } from './pen'
import { holds } from './holds'
import { house, type Scheme, type Style } from './houses'
import { FACADE, ground, HALF, smoothY, strip, TAU, type Lot } from './strip'

export type Edge = 'wall' | 'rail' | 'chain' | 'urns' | 'planter' | 'bollards' | 'open'
export type Gap = 'garden' | 'moon' | 'alley' | 'view' | 'tree' | 'arch' | 'nets'
export type Rest = 'well' | 'belvedere' | 'trees' | 'boats' | 'steps'
export type Near = 'masts' | 'roofs' | 'cypress' | 'lines' | 'none'

export interface Dress {
  edges: Edge[]
  gaps: Gap[]
  near: Near[]
  /** colours of the houses behind */
  back: Scheme
  /** how high the row behind stands above the street, lowest and highest roof */
  rise: [number, number]
  /** paving and walls */
  floor: string
  wall: string
  wall2: string
  trees: 'cypress' | 'round'
  /** metres of wall visible under the street before the water or the rock */
  foot: number
}

// ---------------------------------------------------------------- the street itself
export function pave(k: Kit, l: Lot, d: Dress): void {
  const p = k.p, w = l.s1 - l.s0
  p.along(l.s0, 0); p.shared = 1
  p.ink(d.floor, PAT.cobble); p.id = 2
  p.quad([0, 0, HALF - 0.08], [w, 0, HALF - 0.08], [w, 0, -2.0], [0, 0, -2.0], [[l.s0, -2.42], [l.s1, -2.42], [l.s1, 2], [l.s0, 2]])
  p.ink('stone'); p.id = 4; p.quad([0, 0, -2.0], [w, 0, -2.0], [w, 0, -5.6], [0, 0, -5.6])
  under(k, l.s0, l.s1, d)
  p.shared = 0
}

/** The wall that carries the street. */
function under(k: Kit, a: number, b: number, d: Dress): void {
  const p = k.p, w = b - a, y0 = ground(a), y1 = ground(b), deep = Math.min(d.foot, smoothY((a + b) / 2) + 1.4)
  const n = Math.abs(y1 - y0) > 0.01 ? 4 : 1
  p.along(a, 0, () => 0)
  p.ink(d.wall, PAT.ashlar, d.wall2); p.id = 9; p.flag = 2
  p.quad([0, y0 - deep, 3.35], [w, y1 - deep, 3.35], [w, y1 - 0.02, 2.78], [0, y0 - 0.02, 2.78], [[a, -deep], [b, -deep], [b, 0], [a, 0]])
  p.flag = 0; p.ink('bone'); p.id = 11
  for (let i = 0; i < n; i++) {
    const u0 = i / n, u1 = (i + 1) / n, xa = w * u0, xb = w * u1, ya = ground(a + xa), yb = ground(a + xb)
    p.quad([xa, ya - 0.32, 2.96], [xb, yb - 0.32, 2.96], [xb, yb, 2.96], [xa, ya, 2.96])
    p.quad([xa, ya, 2.96], [xb, yb, 2.96], [xb, yb, 2.4], [xa, ya, 2.4])
  }
}

export function flight(k: Kit, l: Lot, n: Lot, d: Dress): void {
  const p = k.p, h = n.y - l.y
  p.shared = 1
  if (Math.abs(h) < 0.05) { // level ground: just go on paving
    const N = 3, w = (n.s0 - l.s1) / N, u = p.repaint ? l.s1 : 0 // the paper of the paving runs on from house to house
    for (let i = 0; i < N; i++) {
      p.along(l.s1 + i * w, 0); p.ink(d.floor, PAT.cobble); p.id = 2
      p.quad([0, 0, HALF - 0.08], [w, 0, HALF - 0.08], [w, 0, -2.0], [0, 0, -2.0], [[u + i * w, -2.42], [u + i * w + w, -2.42], [u + i * w + w, 2], [u + i * w, 2]])
      p.ink('stone'); p.id = 4; p.quad([0, 0, -2.0], [w, 0, -2.0], [w, 0, -5.6], [0, 0, -5.6])
    }
  } else {
    const { a, b, many: N, run, up } = strip().steps(l, n)
    for (const [q0, q1, y] of [[l.s1, a, l.y], [b, n.s0, n.y]] as const) {
      p.along(q0, 0, () => y); p.ink(d.floor); p.id = 3; p.quad([0, 0, HALF], [q1 - q0, 0, HALF], [q1 - q0, 0, -5.6], [0, 0, -5.6])
    }
    for (let i = 0; i < N; i++) {
      const y = l.y + up * (up > 0 ? i + 1 : i)
      p.along(a + i * run, 0, () => y)
      p.ink(d.floor); p.quad([0, 0, 2.5], [run, 0, 2.5], [run, 0, -5.4], [0, 0, -5.4])
      p.ink('stone')
      if (up > 0) p.quad([0, -up, -5.4], [0, -up, 2.5], [0, 0, 2.5], [0, 0, -5.4]); else p.quad([run, up, 2.5], [run, up, -5.4], [run, 0, -5.4], [run, 0, 2.5])
      p.ink(p.repaint ? 'sand' : 'bone'); const e = up > 0 ? 0 : run; p.box(e - 0.05, -0.05, -2.5, e + 0.06, 0.012, 2.5, { skip: 'bu' })
    }
  }
  under(k, l.s1, n.s0, d)
  p.shared = 0
}

/** What keeps people from falling into the water. */
export function edge(k: Kit, a: number, b: number, kind: Edge, d: Dress): void {
  const p = k.p, w = b - a, n = Math.max(1, Math.ceil(w / 1.2))
  p.along(a, 0)
  if (kind === 'wall' || kind === 'urns') {
    p.ink(d.wall, PAT.ashlar, d.wall2); p.box(0.3, -0.05, 2.36, w - 0.3, 0.38, 2.7, { n })
    p.ink('bone'); p.box(0.24, 0.38, 2.33, w - 0.24, 0.5, 2.73, { n })
    for (const x of [0.22, w - 0.22]) {
      p.ink('bone'); p.box(x - 0.24, 0, 2.28, x + 0.24, 0.7, 2.78, { tx: 0.03, tz: 0.03 })
      if (kind === 'urns') { p.ink('coral'); p.group(() => { p.move(x, 0.7, 2.53); p.lathe([[0.1, 0], [0.2, 0.16], [0.16, 0.3], [0.22, 0.34]], 10) }); k.leaves(x, 1.12, 2.53, 0.16, 0.2, 'bloom', 3) }
    }
  } else if (kind === 'rail') {
    p.ink('iron')
    for (let x = 0.2; x < w; x += 0.62) p.box(x - 0.02, 0, 2.54, x + 0.02, 0.6, 2.58, { skip: 'u' })
    p.box(0.1, 0.58, 2.52, w - 0.1, 0.64, 2.6, { n, skip: 'lr' }); p.box(0.1, 0.3, 2.545, w - 0.1, 0.33, 2.575, { n, skip: 'lr' })
  } else if (kind === 'chain' || kind === 'bollards') {
    const step = kind === 'chain' ? 1.05 : 2.6
    for (let x = 0.5; x < w; x += step) { p.ink('iron'); p.group(() => { p.move(x, 0, 2.5); if (kind === 'chain') p.lathe([[0.13, 0], [0.13, 0.08], [0.08, 0.12], [0.07, 0.5], [0.11, 0.54], [0.0, 0.66]], 8); else p.lathe([[0.2, 0], [0.16, 0.06], [0.14, 0.34], [0.24, 0.42], [0.24, 0.5], [0, 0.56]], 10) }) }
    if (kind === 'chain') { p.ink('wood'); for (let x = 0.5; x + step < w; x += step) p.tube(Array.from({ length: 7 }, (_, i) => { const t = i / 6; return [x + step * t, 0.46 - 0.3 * 4 * t * (1 - t) * 0.6, 2.5] as V3 }), 0.022, 4) }
    else { p.ink('wood'); p.box(0.1, -0.12, 2.5, w - 0.1, 0.06, 2.84, { n }); for (let x = 1.8; x < w - 1; x += 5.2) { p.ink('cloth'); p.group(() => { p.move(x, 0.03, 2.1); p.ring(0.2, 0.05, 14, 5); p.move(0, 0.07, 0); p.ring(0.17, 0.05, 14, 5) }) } }
  } else if (kind === 'planter') {
    p.ink(d.wall, PAT.ashlar); p.box(0.4, 0, 2.2, w - 0.4, 0.4, 2.75, { n: 2 }); p.ink('bone'); p.box(0.34, 0.4, 2.14, w - 0.34, 0.48, 2.81, { n: 2 })
    for (let x = 1.2; x < w - 0.6; x += 2.0) k.leaves(x, 0.62, 2.46, 0.72, 0.24, k.r.chance(0.6) ? 'bloom' : null, 4, 0.36)
  }
}

// ---------------------------------------------------------------- between two buildings
/** The front of a low wall looks away from the lamp above it, so it's built of the palest stone there is: in the dark that looks as light as the wall behind it did */
const PALE: Record<string, string> = { stone: 'sand', rock: 'bone', plum: 'violet' }
/** open: is there a house to the left and to the right, or is the end of the wall there to see? */
export function gap(k: Kit, l: Lot, n: Lot, kind: Gap, d: Dress, open: [boolean, boolean] = [false, false]): void {
  const mid = (l.s1 + n.s0) / 2, p = k.p, r = k.r
  p.at(mid, 2.5, Math.min(l.y, n.y))
  const up = Math.abs(n.y - l.y), A = 1.75, lift = up * 0.5, low = Math.min(lift, 0.08) // a wall ends so low that she fits on it under the neighbours' first floor
  /** A low wall is something to walk on. So it's as deep as a bench there and comes forward to where she runs along: her boots are on it, and not in the air a metre before it. It ends short of the next house's lamp. */
  const bank = (top: number, from = -0.36): void => { p.ink(PALE[d.wall] ?? d.wall, PAT.ashlar, d.wall2); p.box(-1.28, -1, from - 0.1, 1.08, top - 0.15, 0.98); p.ink('bone'); p.box(-1.34, top - 0.15, from, 1.14, top, 1.06); holds(k, -1.34, 1.14, top) }
  if (kind === 'moon') {
    p.ink(d.wall, PAT.ashlar, d.wall2); p.slab([[-A - 0.6, -1], [A + 0.6, -1], [A + 0.6, lift + 2.5], [-A - 0.6, lift + 2.5]], -0.95, -0.4)
    p.group(() => {
      p.move(0, lift, -0.3)
      const ring = arc(0, 1.6, 1.42, -Math.PI * 0.36, Math.PI * 1.36, 26)
      p.ink('cream', PAT.brick, 'coral'); p.slab([...arc(0, 1.6, 1.78, -Math.PI * 0.3, Math.PI * 1.3, 26), ...ring.slice().reverse()], -0.62, 0.05, { smooth: 0.7 })
      p.ink('mustard'); p.slab([...arc(0, 1.6, 1.52, -Math.PI * 0.34, Math.PI * 1.34, 26), ...arc(0, 1.6, 1.4, -Math.PI * 0.36, Math.PI * 1.36, 26).reverse()], -0.66, 0.1, { smooth: 0.7 })
      if (p.paint) { p.ink('soot', PLAIN); p.poly(arc(0, 1.6, 1.38, 0, TAU, 24), -0.9); k.green([0, 0.35, -1.1], { high: 2.5, wide: t => 1.5 - 0.25 * t, leaf: 0.46, far: true, flower: 'bloom', fists: 4, fist: 0.36 }) } else { p.ink('leaf', PAT.flat); p.poly(arc(0, 1.6, 1.36, 0, TAU, 24), -0.7) }
      k.lantern(0, 3.02, -0.28, 0.8, 4.2)
    })
    k.vine(p.paint ? -1.05 : -1.7, lift + 2.55, p.paint ? 0.55 : 0.8, p.paint ? 2.0 : 1.3, 'bloom', 8) // on the gate itself: further out it hangs over the name of the house next door
    trees(k, d, [-1.2, 1.3], -2.2, 3.2, 5)
  } else if (kind === 'alley') {
    p.ink(d.wall, PAT.ashlar, d.wall2)
    for (let i = 0; i < 12; i++) p.box(-1.3, -1, -0.5 - i * 0.32 - 0.4, 1.3, lift + i * 0.23 + 0.02, -0.4 - i * 0.32, { skip: 'bu' })
    p.ink('cream', PAT.brick, 'coral'); p.box(-1.8, -1, -4.6, -1.25, 4.6, -0.3); p.box(1.25, -1, -4.6, 1.8, 5.0, -0.3)
    p.slab([...arc(0, lift + 3.1, 1.5, 0, Math.PI, 14), ...arc(0, lift + 3.1, 1.2, Math.PI, 0, 14)], -0.9, -0.24)
    k.lantern(0, lift + 4.2, -0.6, 0.85, 4.6)
    k.laundry([-1.7, 5.6, -1.2], [1.7, 5.9, -1.2], 0.35)
  } else if (kind === 'view') { // nothing at all: a balustrade, and the sea
    p.ink('bone'); p.box(-A, lift + 0.72, -0.62, A, lift + 0.86, -0.32); p.box(-A, lift - 0.3, -0.62, A, lift + 0.1, -0.32) // (a rail is nothing to stand on)
    for (let i = 0; i < 9; i++) p.group(() => { p.move(-A + 0.24 + i * 0.38, lift + 0.1, -0.47); p.lathe([[0.05, 0], [0.1, 0.18], [0.045, 0.42], [0.06, 0.62]], 8) })
    p.ink(d.wall, PAT.ashlar, d.wall2); p.box(-A - 0.5, -3, -1.6, A + 0.5, lift - 0.3, -0.36)
    if (r.chance(0.6)) k.cat(0.5, lift + 0.86, -0.45, 0.9)
  } else if (kind === 'tree') {
    p.ink(d.wall, PAT.ashlar, d.wall2); p.box(-A - 0.5, -1, -1.4, A + 0.5, lift + 1.15, -0.7); p.ink('bone'); p.box(-A - 0.5, lift + 1.15, -1.46, A + 0.5, lift + 1.28, -0.62); bank(lift + 1.28, -0.62)
    p.ink('wood'); p.tube([[0.1, 0, -2.2], [0, 1.8, -2.1], [0.3, 3.2, -2.0], [0.1, 4.4, -2.0]], t => 0.26 - 0.13 * t, 7); p.tube([[0.15, 2.7, -2.1], [-0.7, 3.8, -2.0]], t => 0.12 - 0.05 * t, 6)
    if (p.paint) for (const [x, y, z, s] of [[0, 5.3, -2.3, 1.2], [0.95, 4.35, -2.2, 1.1], [-0.95, 4.2, -2.1, 1.05], [-0.1, 4.15, -1.7, 0.95]] as const) k.green([x, y - s * 0.9, z], { high: s * 1.9, wide: t => s * 1.08 * Math.sqrt(Math.max(0.02, 1 - (2 * t - 0.95) ** 2)), leaf: 0.46, far: true })
    else for (const [x, y, z, s] of [[-0.9, 4.2, -2.0, 1.05], [0.9, 4.4, -2.2, 1.2], [0, 5.3, -2.0, 1.25], [-0.2, 4.1, -1.5, 0.9], [1.5, 3.7, -1.9, 0.75], [-1.6, 3.8, -2.2, 0.7]] as const) { p.ink('leaf', PAT.tuft); p.sway = 0.3; p.ball(x, y, z, s, { seg: 14, rings: 9, mod: (a, h) => 1 + 0.07 * Math.sin(a * 5 + h * 3) }); p.sway = 0 }
    k.paper(-0.8, 3.3, -0.9, 0.16, 'coral', 0); k.paper(0.9, 3.4, -1.0, 0.18, 'mustard', 3.4)
  } else if (kind === 'arch') { // the two houses hold each other up
    const y = 5.0
    p.ink('cream', PAT.brick, 'rose'); p.slab(join([[-2.4, y + 0.9], [-2.4, y - 0.6]], arc(0, y - 1.1, 1.9, Math.PI * 0.86, Math.PI * 0.14, 16, 0.92), [[2.4, y - 0.6], [2.4, y + 0.9]]), -1.9, -0.7, { back: true, smooth: 0.7 })
    p.ink('bone'); p.box(-2.4, y + 0.9, -2.0, 2.4, y + 1.05, -0.6)
    // the way over it, from roof to roof, runs along its front on two stone brackets
    p.box(-0.9, y + 0.9, -0.6, 0.9, y + 1.05, 0.5); for (const x of [-0.62, 0.62]) { p.box(x - 0.11, y + 0.62, -0.72, x + 0.11, y + 0.9, 0.12); p.box(x - 0.09, y + 0.36, -0.72, x + 0.09, y + 0.62, -0.3) }
    holds(k, -0.62, 0.62, y + 1.05) // (further out the letters of the houses beside it may stand before her)
    for (const [i, q] of [[0, -1], [1, 1]] as const) if (open[i]) { // no house to lean on at this end: it stands on a pillar of its own
      const box = (from: number, to: number, y0: number, z0: number, y1: number, z1: number): void => p.box(Math.min(q * from, q * to), y0, z0, Math.max(q * from, q * to), y1, z1)
      p.ink('cream', PAT.brick, 'rose'); box(1.74, 2.36, -1, -1.86, y - 0.66, -0.74)
      p.ink('bone'); box(1.6, 2.5, y - 0.68, -2.0, y - 0.34, -0.6); box(1.64, 2.46, lift + 1.7, -1.96, lift + 2.0, -0.64)
    }
    k.window(0, y - 0.01, 0.66, 0.66, { z: -0.69, kind: 'round', bars: 'cross', sill: null }) // with wall all round it
    wallAcross(k, low, d, A); bank(low + 1.7)
  } else if (kind === 'nets') {
    wallAcross(k, low - 0.2, d, A); bank(low + 1.5)
    p.ink('wood'); for (const x of [-1.5, 1.5]) p.tube([[x, 0, -0.9], [x * 0.94, 4.4, -0.9]], 0.07, 6); p.tube([[-1.7, 4.1, -0.9], [1.7, 4.2, -0.9]], 0.05, 6)
    p.ink('iron'); for (let i = 0; i <= 8; i++) { const x = -1.4 + i * 0.35; p.tube([[x, 4.12, -0.88], [x + 0.1, 2.8 + 0.5 * Math.sin(i * 1.7), -0.7], [x + 0.18, 2.0 + 0.6 * Math.abs(Math.sin(i * 0.9)), -0.5]], 0.012, 3) }
    for (let i = 0; i < 4; i++) p.tube(Array.from({ length: 9 }, (_, q) => [-1.4 + q * 0.35, 3.9 - i * 0.42 - 0.25 * Math.sin((q / 8) * Math.PI) - 0.1 * i, -0.86 + i * 0.09] as V3), 0.012, 3)
    // the floats sit on the net's upper rope, which goes right through them
    p.ink('coral'); for (let i = 0; i < 6; i++) p.tube([0.7, 1.25].map((d): V3 => { const q = i * 1.4 + d * 0.8 - 0.4; return [-1.4 + q * 0.35, 3.9 - 0.25 * Math.sin((q / 8) * Math.PI), -0.86] }), 0.075, 7)
  } else {
    wallAcross(k, low, d, A); bank(low + 1.7)
    k.vine(r.range(-0.6, 0.15), low + 1.75, p.paint ? 1.3 : 1.1, 1.4, r.chance(0.7) ? 'bloom' : 'leaf', 10, 1.15)
    trees(k, d, [-1.1, 0.2, 1.3], -1.7, 3.0, 5.6)
  }
}
function wallAcross(k: Kit, y: number, d: Dress, A: number): void {
  const p = k.p
  p.ink(d.wall, PAT.ashlar, d.wall2); p.box(-A - 0.5, -1, -1.1, A + 0.5, y + 1.55, -0.45); p.ink('bone'); p.box(-A - 0.55, y + 1.55, -1.18, A + 0.55, y + 1.7, -0.36)
}
function trees(k: Kit, d: Dress, xs: number[], z: number, lo: number, hi: number): void {
  for (const x of xs) {
    const h = k.r.range(lo, hi)
    if (d.trees === 'cypress') k.cypress(x, z + k.r.range(-0.5, 0.3), h, 0.5)
    else { k.p.ink('wood'); k.p.tube([[x, 0, z], [x + 0.1, h * 0.7, z]], 0.09, 6); if (k.p.paint) { k.p.tube([[x + 0.05, h * 0.42, z], [x - h * 0.11, h * 0.68, z + 0.06]], 0.06, 6); for (const [dx, dy, R] of [[0.02, 0.15, 0.19], [-0.52, 0, 0.165], [0.55, 0.03, 0.16]] as const) k.green([x + dx * h * 0.2 + 0.08, h * (0.58 + dy), z + (dy > 0.1 ? -0.2 : 0.1)], { high: h * R * 2, wide: t => h * R * 1.1 * Math.sqrt(Math.max(0.02, 1 - (2 * t - 0.95) ** 2)), leaf: 0.44, far: true }); continue } for (let i = 0; i < 3; i++) { k.p.ink('leaf', PAT.tuft); k.p.sway = 0.25; k.p.ball(x + (i - 1) * 0.55, h * 0.8 + (i % 2) * 0.4, z, h * 0.17, { seg: 12, rings: 8 }); k.p.sway = 0 } }
  }
}

// ---------------------------------------------------------------- places without a building, to breathe
export function* rest(k: Kit, l: Lot, what: Rest, d: Dress): Generator<void> {
  const p = k.p, w = (l.s1 - l.s0) / 2
  p.at(l.s, 2.5, l.y)
  // whatever stands here, the sea is behind it
  p.ink('bone'); p.box(-w, 0.72, -2.3, w, 0.86, -2.0); p.box(-w, -0.3, -2.3, w, 0.1, -2.0)
  for (let x = -w + 0.2; x < w; x += 0.42) p.group(() => { p.move(x, 0.1, -2.15); p.lathe([[0.05, 0], [0.1, 0.18], [0.045, 0.42], [0.06, 0.62]], 7) })
  p.ink(d.wall, PAT.ashlar, d.wall2); p.box(-w - 0.4, -6, -2.4, w + 0.4, -0.3, -2.04)
  if (!p.paint) { p.ink(d.floor, PAT.cobble); p.quad([-w, 0.004, 0.6], [w, 0.004, 0.6], [w, 0.004, -2.0], [-w, 0.004, -2.0]) } // painted, the street's own stones go on as far as the railing: a second layer of them had its edge like a ruler line right across the street
  if (what === 'well') {
    p.ink('stone', PAT.ashlar, 'rose'); p.lathe([[1.5, 0], [1.42, 0.14], [1.1, 0.16]], 24); p.lathe([[1.0, 0.1], [0.94, 0.78]], 20); p.ink('bone'); p.lathe([[1.06, 0.78], [1.06, 0.92], [0.78, 0.92], [0.78, 0.6]], 20, { inside: true })
    p.ink('ink', PAT.ink); p.group(() => { p.move(0, 0.62, 0); p.rx(-Math.PI / 2); p.poly(arc(0, 0, 0.8, 0, TAU, 20), 0) })
    p.ink('wood'); for (const s of [-1, 1]) p.box(s * 0.9 - 0.07, 0.8, -0.07, s * 0.9 + 0.07, 2.5, 0.07); p.ink('iron'); p.group(() => { p.move(0, 2.0, 0); p.rz(Math.PI / 2); p.lathe([[0.09, -0.95], [0.09, 0.95]], 8) })
    p.ink('teal', PAT.tile, 'mint'); p.group(() => { p.move(0, 2.45, 0); p.ry(Math.PI / 4); p.lathe([[1.5, 0], [0.7, 0.62], [0.12, 1.15], [0, 1.2]], 4, { soft: 2 }) }); k.finial(0, 3.6, 0, 0.5)
    k.lantern(0, 2.3, 0.3, 0.7, 4.6)
  } else if (what === 'belvedere' && p.paint) {
    yield* bandstand(k, `band${l.s | 0}`, l.s0 < 260 ? { roof: 'copper', posts: '#b09d86', board: '#c24f36' } : { roof: 'navy', posts: '#b09d86', board: '#b87a22' }); for (const x of [-2.75, 2.75]) k.pot(x, -0.35, 0.8, x < 0 ? 'bloom' : 'leaf')
  } else if (what === 'belvedere') {
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.26; p.ink('bone'); p.group(() => { p.move(Math.sin(a) * 1.9, 0, Math.cos(a) * 1.4 - 0.5); p.lathe([[0.2, 0], [0.2, 0.16], [0.12, 0.24], [0.1, 2.7], [0.18, 2.86], [0.18, 3.0]], 10) }) }
    p.group(() => { p.move(0, 3.0, -0.5); p.scale(1, 1, 0.76); p.ink('coral'); p.lathe([[2.2, 0], [2.24, 0.22], [2.0, 0.28]], 26); k.dome(0, 0.28, 0, 1.95, 1.9, { mat: 'mint', mat2: 'teal', ribs: 12, seg: 28 }); k.finial(0, 2.1, 0, 0.8) })
    k.paper(0, 2.9, -0.3, 0.26, 'mustard', 5)
    p.ink('wood'); p.box(-1.1, 0.42, -0.9, 1.1, 0.52, -0.45); for (const x of [-0.95, 0.95]) p.box(x - 0.05, 0, -0.85, x + 0.05, 0.42, -0.5)
  } else if (what === 'trees') {
    for (const [x, h] of [[-w + 1.2, 5.4], [-w + 2.4, 4.2], [w - 1.3, 5.8], [w - 2.5, 4.4]] as const) k.cypress(x, -1.2, h, 0.6)
    p.ink('stone', PAT.ashlar, 'rose'); p.box(-1.3, 0, -1.1, 1.3, 0.46, -0.6); p.ink('bone'); p.box(-1.38, 0.46, -1.16, 1.38, 0.56, -0.54)
    k.streetLamp(1.9, 0, -0.7, { h: 3, side: -1, r: 5 }); k.cat(-0.7, 0.56, -0.85, 0.9)
  } else if (what === 'boats' && p.paint) {
    // beside the Sweet Boat's round shop lies a boat folded out of one sheet of ruled paper, with its hold full of sweets
    const h = new House('paperboat', { wood: '#8f5230', trim: 'rose', roof: ['#8f3a22'] }); paperBoat(h); yield* h.draw(k)
    k.streetLamp(4.35, 0, -0.02, { h: 3, side: -1, r: 5 }); k.barrel(-4.05, 0.02); k.barrel(-3.55, 0.14, 0.8) // in front of the wall, and half a metre of air between its lantern and the tip of the boat
  } else if (what === 'boats') {
    for (const [x, c, y] of [[-2.4, 'teal', 0], [1.2, 'coral', 0], [-0.8, 'mint', 0.52]] as const) p.group(() => { // rowing boats, bottom up
      p.move(x, y, -0.7 + y * 0.4); p.ry(0.12); p.ink(c, PAT.plankH, 'bone')
      p.slab(join([[-1.6, 0]], qbez([-1.6, 0], [-1.3, 0.72], [0, 0.74], 8), qbez([0, 0.74], [1.4, 0.72], [1.8, 0], 8)), -0.55, 0.45, { smooth: 0.6 }); p.ink('bone'); p.box(-1.62, -0.02, 0.4, 1.8, 0.1, 0.5)
    })
    k.streetLamp(3.4, 0, -0.6, { h: 3, side: -1, r: 5 }); k.barrel(-4, -0.4); k.barrel(-3.5, 0.1, 0.8); k.crate(2.9, 0.1, 0.55, 0, 0.3)
  } else {
    p.ink('stone', PAT.ashlar, 'rose'); for (let i = 0; i < 5; i++) p.box(-2.4 + i * 0.22, i * 0.2, -1.9 - 0.02 * i, 2.4 - i * 0.22, i * 0.2 + 0.2, 0.1 - i * 0.32)
    p.ink('bone'); p.group(() => { p.move(0, 1.0, -1.4); p.lathe([[0.5, 0], [0.42, 0.2], [0.3, 0.3], [0.26, 1.2], [0.4, 1.36]], 14) }); p.ink('mustard'); p.group(() => { p.move(0, 2.4, -1.4); p.ring(0.52, 0.05, 22, 6); p.rx(1.1); p.ring(0.5, 0.045, 22, 6); p.rx(1); p.ring(0.48, 0.045, 22, 6) })
    k.streetLamp(-3.2, 0, -0.5, { h: 3, side: 1, r: 5 }); k.pot(2.9, -0.4, 0.8, 'bloom')
  }
}

// ---------------------------------------------------------------- the town behind
const BACK: Style[] = ['dome', 'tiled', 'gable', 'tower', 'vault', 'terrace', 'tiled', 'arch']
/** Small houses further up, seen between and over the big ones. Never brighter than what you came for. */
/** Where nothing stands behind the houses, in metres of the lot, so that one looks out over the sea: behind the bridge of The Drawbridge and the left half of the cage next door. */
export const SEA: Record<string, readonly [number, number]> = { '65-conditions': [5.3, 12.2], 'build-65-1': [-8.45, -1.55] }
export function behind(k: Kit, a: number, b: number, d: Dress, y0: number, sea?: readonly [number, number]): void {
  const p = k.p, r = k.r
  let last: Style | '' = ''
  for (const row of [0, 1]) for (let s = a + r.range(0, 2); s < b;) {
    const w = r.range(3.0, 4.6), style = r.pick(BACK.filter(q => q !== last)); last = style
    const top = y0 + r.range(d.rise[0], d.rise[1]) + row * 2.2, h = r.range(5.2, 7.4)
    if (sea && s + w > sea[0] && s < sea[1]) { s += w; continue }
    p.at(s + w / 2, 2.5 + 7.5 + row * 5, top - h); p.ry(r.range(-0.05, 0.05))
    house(k, w - 0.1, h, style, d.back, { plain: true, foot: p.paint ? Math.max(1.3, Math.min(24, top - h + 2)) : undefined }) // painted, it goes on down to the ground or into the water: no house ever ends in the air
    s += w + (r.chance(0.32) ? r.range(1.5, 4) : 0.05)
  }
}

/** Dark things that slide past close to the reader: they make the street deep. */
/** between: a house stands on both sides of the gap behind this lot, so something can be tied to them */
export function near(k: Kit, l: Lot, kind: Near, d: Dress, next?: Lot, between = false): void {
  const p = k.p, r = k.r
  if (kind === 'none') return
  if (kind === 'masts') {
    // Halfway between the eye and the house a mast covers whatever stands behind it. So boats tie up in front of the gaps, never in front of a house, and their masts end below her knees: the eye is 5.4 m up and 21 m away, so ten metres in front of the wall that's 2.3 m over the street
    if (!next) return
    const n = r.int(1, 2)
    for (let i = 0; i < n; i++) {
      const s = r.range(l.s1 + 0.3, next.s0 - 0.3), h = r.range(3.2, 4.1) + Math.min(0, next.y - l.y) // seen from where the camera stands, its top ends under her boots, also where the street goes down: whoever walks past keeps her face and her flame
      p.at(s, -7.4 - r.range(0, 1.6), l.y - 2.4); p.flag = 2
      p.ink('wood'); p.lathe([[0.1, 0], [0.05, h]], 6); p.group(() => { p.move(0, h * 0.72, 0); p.rz(r.range(-0.12, 0.12)); p.tube([[-1.2, 0, 0], [1.2, 0.06, 0]], 0.035, 5) })
      p.ink('iron'); p.tube([[0, h, 0], [r.pick([-1, 1]) * 2.6, 0.4, 0]], 0.012, 3); p.tube([[-1.2, h * 0.72, 0], [0, h, 0], [1.2, h * 0.72, 0]], 0.012, 3)
      p.ink(r.pick(['coral', 'mustard', 'teal'])); p.both = true; p.sway = 0.6; p.poly([[0.02, h + 0.05], [0.62, h - 0.12], [0.02, h - 0.3]], 0); p.sway = 0; p.both = false
      p.flag = 0
    }
  } else if (kind === 'roofs') {
    const s = r.range(l.s0 + 2, l.s1 - 2), top = r.range(-0.7, 0.1)
    p.at(s, -4.6, l.y + top); p.flag = 2
    const roof = r.pick(d.back.roof), wall = r.pick(d.back.walls)
    if (r.chance(0.5)) {
      p.ink(roof, PAT.tile, 'coral'); p.quad([-2.6, -1.6, 0.4], [2.6, -1.6, 0.4], [2.4, 0, -0.9], [-2.4, 0, -0.9]); p.ink(roof); p.box(-2.45, -0.04, -1.0, 2.45, 0.12, -0.8); p.ink(wall, PAT.brick, 'coral'); p.box(-2.4, -6, -1, 2.4, -1.7, 0.1)
      k.chimney(1.5, 0, -0.7, 0.7, 0.55); if (r.chance(0.4)) k.cat(-0.8, 0.12, -0.7, 1.1)
    } else { p.ink(wall); p.lathe([[1.25, -6], [1.2, -1.6], [1.34, -1.55], [1.34, -1.4]], 18); k.dome(0, -1.42, 0, 1.22, 1.45, { mat: roof, ribs: 8, seg: 18 }); k.finial(0, -0.02, 0, 0.8) }
    p.flag = 0
  } else if (kind === 'cypress') {
    const s = r.range(l.s0 + 1, l.s1 - 1)
    p.at(s, -4.4, l.y - 5); p.flag = 2; k.cypress(0, 0, 5.2 + r.range(0, 1.2), 0.62); if (r.chance(0.5)) k.cypress(1.1, -0.3, 4.6, 0.5); p.flag = 0
  } else if (between && next) {
    // paper lanterns on a string from this house to the next, high over the gap. (They used to hang on two poles in the harbor: whoever walked past saw a pole go through every name and every answer)
    const g = (next.s0 - l.s1) / 2, up = next.y - l.y; p.at((l.s1 + next.s0) / 2, FACADE - 0.05, l.y)
    k.garland([-g - 0.45, 6.75, 0], [g + 0.45, 6.6 + up, 0], 0.55, 4, ['mustard', 'coral', 'mint'], 0)
  }
}

/** Something big hangs in the gap before each of these houses (kit/things.ts), and nothing else gets in front of it. */
export const FILLED = new Set(['65-variables', '65-first', '65-booleans', '65-conditions', '65-loops', '65-functions', '65-types'])
/** Blind arches, doors and small windows in the wall under the street, seen when the camera flies out. */
export function footings(k: Kit, l: Lot, d: Dress): void {
  const p = k.p
  if (l.y < 3.4) return
  for (const x of [-3.2, 3.2]) {
    p.at(l.s + x, -2.94, l.y); p.flag = 2
    if (k.r.chance(0.55)) { p.group(() => { p.move(0, -2.9, 0.1); p.rx(-0.04); k.window(0, 0, 0.9, 1.4, { kind: 'round', frame: 'bone', bars: 'grid', pane: k.r.chance(0.3) ? 'paneDark' : 'pane' }) }) }
    else { p.ink(d.wall, PAT.ashlar, d.wall2); p.group(() => { const D = Math.min(d.foot, l.y + 1); p.move(0, -D, 0); p.slab([[-0.7, 0], [0.7, 0], [0.55, D - 0.6], [-0.55, D - 0.6]], -0.4, 0.42) }); p.ink('bone'); p.box(-0.72, -0.62, -0.3, 0.72, -0.36, 0.5) }
    p.flag = 0
  }
}

// the outline of a door, shared by the gates
export const gateHole = (w: number, h: number): V2[] => opening(w, h, 'point', 9)
export { rect }
