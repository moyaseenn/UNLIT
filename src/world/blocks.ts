/**
 * The parts of a building that the climb depends on, so nobody has to measure
 * them twice: the ledges, the deck on the roof, the mast with the beacon, the
 * name over the door. Everything here is already where lot.ts wants it.
 */
import type { Kit } from './kit'
import { BEACON, DEEP, DOOR, H, HIGH, LOW, PERCH, ROOF, type Span } from './lot'
import { PAT } from './palette'
import { arc, bez, join, rect, type V2, type V3 } from './pen'
import { TAU } from './strip'

export interface LedgeLook {
  /** slab and its front edge */
  mat?: string
  edge?: string
  /** what holds it up: consoles, struts, chains from above, or nothing because it is a roof */
  under?: 'console' | 'strut' | 'chain' | 'arch' | 'none'
  /** thickness */
  t?: number
  /** how far it reaches back, when the wall behind it stands further in */
  back?: number
  round?: boolean
  /** a low lip along the front, never higher than 0.2 */
  lip?: 'none' | 'step' | 'beads'
  /** a name hangs under it: whatever holds it up stands at the two ends, so every letter can be read */
  clear?: boolean
}

/** One ledge to stand on. In the dark it is a dashed line and lets you through. */
export function ledge(k: Kit, s: Span, o: LedgeLook = {}): void {
  const p = k.p, { x0, x1, y } = s, t = o.t ?? 0.2, z1 = DEEP, z0 = o.back ?? -0.1, m = o.mat ?? 'bone', e = o.edge ?? 'coral'
  p.group(() => {
    p.ink(m)
    if (o.round) { // a plan with soft front corners
      p.group(() => { p.move(0, y, 0); p.rx(-Math.PI / 2); const r = 0.5; p.slab(join([[x0, -z0], [x0, -z1 + r]], arc(x0 + r, -z1 + r, r, Math.PI, Math.PI * 1.5, 6), arc(x1 - r, -z1 + r, r, Math.PI * 1.5, TAU, 6), [[x1, -z1 + r], [x1, -z0]]), -t, 0, { side: [e] }) })
    } else {
      p.box(x0, y - t * 0.55, z0, x1, y, z1, { skip: 'b' })
      p.ink(e); p.box(x0 + 0.05, y - t, z0, x1 - 0.05, y - t * 0.55, z1 - 0.07, { skip: 'bt' })
    }
    if (o.lip === 'step') { p.ink(e); p.box(x0, y, z1 - 0.1, x1, y + 0.09, z1, { skip: 'u' }) }
    else if (o.lip === 'beads') { p.ink(e); const n = Math.round((x1 - x0) / 0.5); for (let i = 0; i <= n; i++) p.ball(x0 + 0.1 + ((x1 - x0 - 0.2) * i) / n, y + 0.06, z1 - 0.12, 0.08, { seg: 8, rings: 5 }) }
    const under = o.under ?? 'console', n = o.clear ? 2 : Math.max(2, Math.round((x1 - x0) / 1.3)), end = o.clear ? 0.07 : 0.28, low = o.clear ? 0.17 : 0.5
    if (under === 'console') for (let i = 0; i < n; i++) {
      const x = x0 + end + ((x1 - x0 - end * 2) * i) / (n - 1)
      p.ink(m); p.group(() => { p.move(x, y - t, 0); p.ry(-Math.PI / 2); p.slab(join([[0, 0], [0, -0.62]], bez([0, -0.62], [0.12, -0.3], [0.5, -0.26], [z1 * 0.72, -0.06], 7), [[z1 * 0.72, 0]]), -0.07, 0.07, { back: true, smooth: 0.7 }) })
    }
    else if (under === 'strut') for (const x of [x0 + (o.clear ? 0.05 : 0.2), x1 - (o.clear ? 0.05 : 0.2)]) { p.ink('iron'); p.tube([[x, y - t - 0.95, 0.02], [x, y - t, z1 * 0.5]], 0.045, 5) }
    else if (under === 'chain') for (const x of [x0 + 0.15, x1 - 0.15]) { p.ink('iron'); p.tube([[x, y, z1 - 0.16], [x, y + 1.9, 0.02]], 0.02, 4) }
    else if (under === 'arch') { p.ink(m); p.group(() => { p.move(0, y - t, 0); p.slab(join([[x0 + 0.1, 0], [x0 + 0.1, -low]], bez([x0 + 0.1, -low], [x0 + 0.4, -0.08], [x1 - 0.4, -0.08], [x1 - 0.1, -low], 10), [[x1 - 0.1, 0]]), 0.9, 1.05, { back: true, smooth: 0.7 }) }) }
    if (p.repaint) dashed(k, x0 + (o.round ? 0.42 : 0.05), x1 - (o.round ? 0.42 : 0.05), y, z1); else dashed(k, x0, x1, y, z1)
  })
}
/** The dotted line that stands in for a ledge while it is dark. */
export function dashed(k: Kit, x0: number, x1: number, y: number, z = DEEP): void {
  k.dashes([[x0, y + 0.03, 0.12], [x0, y + 0.03, z + 0.02], [x1, y + 0.03, z + 0.02], [x1, y + 0.03, 0.12]], 0.34, 0.2, 0.075)
}
/** The two terraces, each with its own look. */
export const terraces = (k: Kit, low: LedgeLook = {}, high: LedgeLook = low): void => { ledge(k, LOW, low); ledge(k, HIGH, high) }

/** The flat roof everybody ends up on. Give it a depth that fits the building under it. */
export function deck(k: Kit, o: LedgeLook & { x0?: number; x1?: number; posts?: string | null } = {}): void {
  const s: Span = { x0: Math.min(ROOF.x0, o.x0 ?? ROOF.x0), x1: Math.max(ROOF.x1, o.x1 ?? ROOF.x1), y: ROOF.y }
  ledge(k, s, { under: 'none', t: 0.3, back: -2.4, ...o })
  if (o.posts !== null) { const p = k.p; p.ink(o.posts ?? 'iron'); for (const x of [s.x0 + 0.06, s.x1 - 0.06]) p.box(x - 0.05, s.y, -2.3, x + 0.05, s.y + 0.9, -2.2); p.box(s.x0, s.y + 0.84, -2.28, s.x1, s.y + 0.9, -2.22, { skip: 'lr' }) }
}

/** From the roof to the beacon: something to hold the perch, the perch, and the great lamp. */
export function mast(k: Kit, o: { pole?: 'lattice' | 'timber' | 'column' | 'twin' | 'none'; mat?: string; mat2?: string; perch?: string; z?: number; hood?: 'cone' | 'dome' | 'crown' | 'none'; hoodMat?: string } = {}): void {
  const p = k.p, y0 = ROOF.y, y1 = PERCH.y, z = o.z ?? -0.75, m = o.mat ?? 'mint', m2 = o.mat2 ?? 'coral', pole = o.pole ?? 'column'
  if (pole === 'lattice') {
    const lv = [y0, y0 + 0.95, y0 + 1.85, y0 + 2.7, y1 - 0.15], W = (y: number) => 0.62 - 0.32 * ((y - y0) / (y1 - y0))
    for (const sx of [-1, 1]) for (const sz of [1, -1]) { p.ink(sz > 0 ? m : 'teal'); p.tube([[sx * W(y0), y0, z + sz * W(y0)], [sx * W(y1), y1 - 0.1, z + sz * W(y1)]], 0.055, 5) }
    lv.forEach((y, i) => { const w = W(y); p.ink(m2); p.box(-w - 0.05, y - 0.04, z + w - 0.04, w + 0.05, y + 0.04, z + w + 0.04, { skip: '' }); const y2 = lv[i + 1]; if (y2 === undefined) return; const w2 = W(y2); p.ink(m); for (const s of [-1, 1]) p.tube([[s * w, y, z + w], [-s * w2, y2, z + w2]], 0.028, 4) })
  } else if (pole === 'timber') { p.ink('wood'); p.group(() => { p.move(0, y0, z); p.lathe([[0.16, 0], [0.1, y1 - y0]], 8) }); for (const s of [-1, 1]) p.tube([[s * 0.9, y0, z], [0, y1 - 0.9, z]], 0.05, 5) }
  else if (pole === 'column') { p.group(() => { p.move(0, y0, z); p.ink(m2); p.lathe([[0.42, 0], [0.42, 0.18], [0.3, 0.26]], 16); p.ink(m); p.lathe([[0.27, 0.2], [0.2, y1 - y0 - 0.5]], 14); p.ink(m2); p.lathe([[0.2, y1 - y0 - 0.5], [0.46, y1 - y0 - 0.12]], 16) }) }
  else if (pole === 'twin') for (const s of [-1, 1]) { p.ink(m); p.box(s * 0.62 - 0.08, y0, z - 0.08, s * 0.62 + 0.08, y1 - 0.1, z + 0.08) }
  perch(k, o.perch ?? m2)
  lampHouse(k, { z, hood: o.hood ?? 'cone', mat: o.hoodMat ?? m2 })
}
/** A basket to stand in, just big enough for one. */
export function perch(k: Kit, mat = 'coral'): void {
  const p = k.p, { x0, x1, y } = PERCH
  p.ink('bone'); p.box(x0, y - 0.13, -1.3, x1, y, 1.45, { skip: '' }); p.ink(mat); p.box(x0 + 0.06, y - 0.27, -1.2, x1 - 0.06, y - 0.13, 1.36, { skip: 't' })
  p.ink('iron'); for (const x of [x0 + 0.04, x1 - 0.04]) for (const z of [-0.2, -1.2]) p.box(x - 0.025, y, z - 0.025, x + 0.025, y + 0.85, z + 0.025)
  for (const x of [x0 + 0.04, x1 - 0.04]) p.box(x - 0.03, y + 0.82, -1.22, x + 0.03, y + 0.88, -0.16, { skip: '' })
  dashed(k, x0, x1, y, 1.45)
}
/** The beacon itself. It looks the same on every roof in the world, because it means the same. */
export function lampHouse(k: Kit, o: { z: number; hood: 'cone' | 'dome' | 'crown' | 'none'; mat: string }): void {
  const p = k.p, z = o.z, y = PERCH.y
  p.group(() => {
    p.move(BEACON.x, y, z)
    p.ink('iron'); p.lathe([[0.36, 0.55], [0.36, 0.66], [0.3, 0.7]], 14); p.box(-0.05, 0, -0.05, 0.05, 0.6, 0.05)
    p.both = true; p.ink('glass', PAT.flat); p.lathe([[0.3, 0.7], [0.42, 1.35], [0.34, 1.95]], 14, { soft: 0.6 }); p.both = false
    p.ink('iron'); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.5; p.tube([[Math.sin(a) * 0.31, 0.7, Math.cos(a) * 0.31], [Math.sin(a) * 0.43, 1.35, Math.cos(a) * 0.43], [Math.sin(a) * 0.35, 1.95, Math.cos(a) * 0.35]], 0.02, 4) }
    p.ink(o.mat)
    if (o.hood === 'cone') p.lathe([[0.58, 1.9], [0.6, 1.98], [0.2, 2.5], [0.05, 2.75], [0, 2.8]], 16, { soft: 0.4 })
    else if (o.hood === 'dome') { p.lathe([[0.5, 1.9], [0.54, 2.0], [0.48, 2.06]], 16); k.dome(0, 2.04, 0, 0.46, 0.6, { mat: o.mat, ribs: 8, seg: 16 }) }
    else if (o.hood === 'crown') { p.lathe([[0.5, 1.9], [0.5, 2.04]], 16); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; p.group(() => { p.ry(a); p.move(0, 2.04, 0.46); p.poly([[-0.14, 0], [0.14, 0], [0, 0.34]], 0) }) } }
    if (o.hood !== 'none') k.finial(0, o.hood === 'cone' ? 2.72 : 2.5, 0, 0.6)
    k.lamp(0, 1.35, 0.1, 9.5, 3.4)
  })
}

/** The name, over the door and under the first ledge. */
export function nameplate(k: Kit, name: string, o: { back?: string; frame?: string; mat?: string; z?: number; y?: number; plain?: boolean; w?: number } = {}): void {
  const w = o.w ?? 3.1, z = o.z ?? 0.12, y = o.y ?? 2.5, x = DOOR
  if (o.plain) return k.words(x, y + 0.14, z, name, 0.42, { mat: o.mat ?? 'plum', dark: 'cloth', fit: w })
  k.board(x, y, z, name, 0.4, { w, frame: o.frame ?? 'coral', back: o.back ?? 'board', mat: o.mat ?? 'pane', fit: w - 0.24 })
}

/** The body of one storey, from x0 to x1, with the front wall flat at z = 0 unless told otherwise. */
export function body(k: Kit, floor: 0 | 1 | 2, x0: number, x1: number, o: { mat: string; pat?: number; mat2?: string; z?: number; deep?: number; band?: string | null; base?: string | null; round?: boolean; h?: number }): void {
  const p = k.p, y0 = floor * H, y1 = y0 + (o.h ?? H), z = o.z ?? 0, d = o.deep ?? 3.4
  p.ink(o.mat, o.pat ?? PAT.brick, o.mat2 ?? 'coral')
  if (o.round) { // the ends are half round, like a boat or a loaf
    const r = Math.min(d / 2, 1.5)
    p.box(x0 + r, y0, z - d, x1 - r, y1, z, { skip: 'blr' })
    if (!o.pat) p.like('plaster') // the same rough wall as in the middle. Turned things get lacquer otherwise, and a lamp drew a white bar on it
    for (const [cx, s] of [[x0 + r, -1], [x1 - r, 1]] as const) p.group(() => { p.move(cx, 0, z - r); p.lathe([[r, y0], [r, y1]], 10, { a0: s < 0 ? -Math.PI / 2 : 0, a1: s < 0 ? 0 : Math.PI / 2 }) })
  } else p.box(x0, y0 - (floor ? 0 : 0.6), z - d, x1, y1, z)
  if (o.band !== null) { p.ink(o.band ?? 'bone'); p.box(x0 - 0.07, y1 - 0.2, z - d, x1 + 0.07, y1 - 0.02, z + 0.09, { skip: 'bu' }) }
  if (o.base !== null && floor === 0) { p.ink(o.base ?? 'stone', PAT.ashlar, 'rose'); p.box(x0 - 0.06, -0.6, z - d, x1 + 0.06, 0.55, z + 0.08) }
}
export { arc, bez, join, rect, type V2, type V3 }
