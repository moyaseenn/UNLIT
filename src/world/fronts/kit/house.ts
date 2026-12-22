// @ts-nocheck -- shapes are long lists of corners read by number, like in ../tower. Under the game's strict rules every single one would need a "!".
/**
 * The kit every house is built from: fat bent beams, boards, plaster, stone feet, windows, doors, ledges,
 * shingle roofs. It is made of the Radio Tower's own pieces and painted with the Radio Tower's own paint, so a
 * house next to it looks as if the same hands had built it. What the real ones look like, and why our numbers
 * are what they are: docs/research/real/houses.md.
 *
 * Everything is in the metres of the house (lot.ts): x along the street, y up, z towards the reader, the door
 * on the right. A house is a list of pieces (put), things that come after them because they lie on them or grow
 * on them (then), and lamps. draw() sends all of it to the painter. The four big ledges stay where lot.ts says,
 * level and exact, everything else may lean: a house leans as ONE piece, its ledges were nailed on later.
 */
import { arch as ring } from '../tower/build'
import { cloth, coil, cord, loaf, plank, stuffed, wood } from '../tower/forms'
import { DEG, FACE, FLOOR, RIGHT, Shape, TAU, add, beam, bendy, bolt, chain, clamp, cross, curve, cut, dice, lathe, len, mad, mix, moved, mul, norm, oval, plane, rod, shift, slab, smooth, sub, turnX, turnY, turnZ, wave } from '../tower/kit'
import { PAINT } from '../../../render/paint/names'
import type { Kit } from '../../kit'
import { DOOR, HIGH, LOW, PERCH, ROOF, H as FLOOR_H } from '../../lot'
import { Make } from '../../make'
import type { Piece, Rule } from '../../pieces'
import type { V2, V3 } from '../../pen'
import { holds, passes } from '../../holds'
import { NAME_BOARD, longOf } from './letters'

export { ring, cloth, coil, cord, loaf, plank, stuffed, wood, DEG, FACE, FLOOR, RIGHT, Shape, TAU, add, beam, bendy, bolt, chain, clamp, curve, cut, dice, lathe, len, mad, mix, moved, mul, norm, oval, plane, rod, shift, slab, smooth, sub, turnX, turnY, turnZ, wave }
export const Z: V3 = [0, 0, 1], UP: V3 = [0, 1, 0]
/** upright plane facing left, for the other side of a house: s runs towards the reader */
export const LEFT = plane([-1, 0, 0], 0)

/** All houses share these paints. There are only 256 in the whole game, so nobody makes up new ones per house. */
export const WOODS = { honey: '#b36d3d', amber: '#cb7a40', brown: '#8f5230', dark: '#643d28', gray: '#8d7a64', red: '#97482b' }
export const WALLS = { coral: '#c24f36', mustard: '#b87a22', rose: '#bd6072', plum: '#75436a', sage: '#7a955c', navy: '#3f5f92', cream: '#a8875a', sky: '#52809f', brick: '#a3432e', bone: '#9c8f7c', pine: '#3f7058', ochre: '#a9682a', mint: '#6f9a80' }
export const ROOFS = { clay: ['#b04c2d', '#9d4128', '#c05a36'], slate: ['#51677c', '#455a6e', '#5d758a'], moss: ['#66793f', '#586a37', '#758a4b'], plum: ['#704766', '#613c59', '#805474'], copper: ['#4b8f80', '#407d70', '#5aa090'], straw: ['#bd8638', '#a87430', '#cd9746'], oak: ['#8a5533', '#77482c', '#9b6340'], navy: ['#34507f', '#2b4470', '#3f5e92'], rose: ['#a84f63', '#974456', '#b85d72'] }

/** All houses together may use about fifty paints: the whole game has room for 256, and one more house must never cost one more. Every colour in a description is moved to the nearest of these. */
const SHARED = ['#b36d3d', '#cb7a40', '#8f5230', '#643d28', '#8d7a64', '#8f8465', '#4f2412', '#8a4824', '#33264a', '#d8a85a', '#8f3a22', '#b04c2d', '#5b8aa8', '#376350', '#b85d72', '#7d4a70', '#3f5f92', '#5f7f45', '#5aa090', '#6e6a78', '#a07a30', '#b87a22', '#44717c', '#983548', '#54633a', '#7d3e52', '#869f67', '#a8875a', '#7a3a30', '#6f7467', '#455a6e', '#b09d86', '#96601a', '#2b4470', '#722519', '#613653', '#407d70', '#5d758a', '#b84b5f', '#6f9a80', '#96622f', '#cb8a40', '#974456', '#7a4a2c', '#a3432e', '#40547c', '#6d7d4b', '#b0692a', '#758a4b', '#8f3428', '#a87430', '#9b6340']
const rgb = (h: string): V3 => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], moves = new Map<string, string>()
/** the nearest of the shared paints, as the eye sees it: green counts most, blue least */
export const shared = (h: string): string => { let q = moves.get(h); if (!q) { const a = rgb(h), far = (k: string) => { const b = rgb(k); return 2.2 * (a[0] - b[0]) ** 2 + 4 * (a[1] - b[1]) ** 2 + 2.6 * (a[2] - b[2]) ** 2 }; q = SHARED.reduce((x, k) => (far(k) < far(x) ? k : x)); moves.set(h, q) } return q }
const share = (r: Rule): Rule => (typeof r === 'string' ? r.replace(/^#[0-9a-f]{6}/, shared) : Array.isArray(r) ? [r[0].replace(/^#[0-9a-f]{6}/, shared), r[1]] : r)

/** the height of a capital on every shop's sign, and the room round the name */
const LETTER = 0.29, GAP = 0.215
const WOOD = { wear: 0.25, lines: 0.42 }
const timberOf = (mat: string, ink: number): Rule => [`${mat} planks`, { ...WOOD, ink }]

export interface Pal { wood: string; wood2?: string; trim: string; glass?: string; roof: readonly string[] }
export interface Lamp { at: V3; r: number; halo?: number; only?: V2 }

export class House {
  readonly list: Piece[] = []
  readonly rules: Record<string, Rule> = {}
  readonly late: ((m: Make, k: Kit) => void)[] = []
  readonly lamps: Lamp[] = []
  readonly r
  private n = 0
  private readonly how: { tilt: number; belly: number; sag: number }
  /** whatever looks like a ledge and isn't one of the four in lot.ts: from x to x at height y */
  readonly holds: [number, number, number][] = []
  /** Is this house drawn the other way round? People always stand to the left of a door as one sees it, so its knob has to be on the right of it, or it sits right on somebody's nose. */
  mirrored = false
  /** where a window is: from x, to x, from y, to y. A nail that would sit in the middle of a pane stays away (build.ts, plates) */
  readonly holes: [number, number, number, number][] = []
  /** what can only be drawn when all windows are there */
  readonly after: (() => void)[] = []
  /** what stands out so far that nobody gets past behind it: from x, to x, from y, to y */
  bars: [number, number, number, number][] = []
  /** lean in degrees, belly: how many metres the walls stand further out halfway up (minus: narrower), sag: how far the floors hang through in the middle */
  constructor(readonly id: string, readonly pal: Pal, o: { lean?: number; belly?: number; sag?: number } = {}) { this.r = dice(id); this.how = { tilt: Math.tan((o.lean ?? 0) * DEG), belly: o.belly ?? 0, sag: o.sag ?? 0 } }
  /** An old house bends as one piece: it leans up to the eaves, its roof leans back so that the great lamp stays in the middle, its walls have a belly and its floors hang through. What must stay level (ledges, signs, the street) is put with { still: true }. */
  readonly lean = (p: V3): V3 => { const { tilt, belly, sag } = this.how, y = Math.max(0, p[1]); return [p[0] + tilt * Math.max(0, Math.min(y, 9.8) - 0.4) * (1 - smooth(9.8, 14.2, y)) + belly * Math.sin(Math.PI * clamp((y - 0.3) / 10.4)) * clamp(p[0] / 5, -1.1, 1.1), p[1] - sag * Math.cos(Math.PI * clamp(p[0] / 11, -0.5, 0.5)) * smooth(0.8, 7, y) * (1 - smooth(10.6, 13.6, y)), p[2]] }
  /** One piece: what it is painted with, and its shape. */
  put(rule: Rule, S: Shape, o: { still?: boolean; name?: string; crease?: number; twoSided?: boolean } = {}): this {
    const name = `${o.name ?? 'q'}~${this.n++}~`
    this.list.push({ name, S: o.still ? S : moved(S, this.lean), crease: o.crease ?? 50, twoSided: o.twoSided })
    this.rules[name] = share(rule)
    return this
  }
  /** Something that comes after all pieces: marks, plants, shingles, light on the ground. */
  then(f: (m: Make, k: Kit) => void): this { this.late.push(f); return this }
  lamp(x: number, y: number, z: number, r: number, halo = 0, only?: V2): this { const at = this.lean([x, y, z]); this.lamps.push({ at, r, halo, only }); return this }

  // ------------------------------------------------------------------ wood
  /** A fat beam or post, front at z. bow: how far its middle is bent, sideways and up. */
  timber(a: V2, b: V2, o: { z?: number; w?: number; d?: number; bow?: V2; n?: number; mat?: string; ink?: number; still?: boolean; nicks?: unknown; twist?: number; wide?: (t: number) => number; belly?: number; m?: number } = {}): this {
    const w = o.w ?? 0.42, d = o.d ?? 0.36, z = (o.z ?? 0.12) - d / 2, n = o.n ?? 3, bow = o.bow ?? [this.r.s(0.035), this.r.s(0.025)]
    const path = Array.from({ length: n + 1 }, (_, i): V3 => { const t = i / n, s = Math.sin(t * Math.PI); return [mix(a[0], b[0], t) + bow[0] * s, mix(a[1], b[1], t) + bow[1] * s, z] })
    return this.put(timberOf(o.mat ?? this.pal.wood, o.ink ?? 2), wood(path, w, d, Z, { seed: `${this.id}${this.n}`, m: o.m ?? 2, edge: Math.min(0.08, w * 0.2), crooked: w * 0.06, chip: Math.min(0.07, w * 0.16), belly: o.belly ?? 0.02, twist: o.twist, wide: o.wide, nicks: o.nicks }), { still: o.still, crease: 38, name: 'timber' })
  }
  /** Something thin and straight: a bar, a batten, a pole. */
  stick(a: V3, b: V3, w: number, d: number, o: { face?: V3; mat?: string; rule?: Rule; ink?: number; still?: boolean; crooked?: number } = {}): this {
    return this.put(o.rule ?? timberOf(o.mat ?? this.pal.wood, o.ink ?? 1), beam(a, b, w, d, o.face ?? Z, { bevel: Math.min(0.025, w * 0.25, d * 0.25), crooked: o.crooked ?? 0.05, seed: `${this.id}${this.n}` }), { still: o.still, crease: 38 })
  }
  /** The ends of the floor beams, a row of fat teeth under a floor that sticks out. */
  teeth(x0: number, x1: number, y: number, z: number, o: { every?: number; s?: number; out?: number; still?: boolean; mat?: string } = {}): this {
    const n = Math.max(2, Math.round((x1 - x0) / (o.every ?? 0.95))), s = o.s ?? 0.24
    for (let i = 0; i < n; i++) { const x = mix(x0, x1, n === 1 ? 0.5 : i / (n - 1)) + this.r.s(0.05), k = s * this.r.f(0.9, 1.12); this.put([`${o.mat ?? this.pal.wood} planks`, { ...WOOD, ink: 1.4 }], beam([x, y - k / 2, z - 0.4], [x + this.r.s(0.015), y - k / 2 - this.r.f(0, 0.02), z + (o.out ?? 0.12) * this.r.f(0.8, 1.2)], k, k * this.r.f(0.95, 1.15), UP, { bevel: 0.03 }), { still: o.still, crease: 38 }) }
    return this
  }
  /** Upright boards between two lines, each cut a little differently below. holes: where a window or a door is. */
  boards(x0: number, x1: number, lo: number | ((x: number) => number), hi: number | ((x: number) => number), z: number, mats: readonly string[], o: { w?: number; rag?: number; holes?: [number, number, number, number][]; paint?: string; wear?: number; still?: boolean } = {}): this {
    const n = Math.max(1, Math.round((x1 - x0) / (o.w ?? 0.74))), L = typeof lo === 'number' ? () => lo : lo, U = typeof hi === 'number' ? () => hi : hi, r = this.r
    const xs = Array.from({ length: n + 1 }, (_, i) => x0 + ((x1 - x0) * (i + (i && i < n ? r.s(0.16) : 0))) / n), rag = o.rag ?? 0.07
    for (let i = 0; i < n; i++) {
      const a = xs[i]! + 0.012, b = xs[i + 1]! - 0.012, mat = mats[i % mats.length]!, m = (a + b) / 2, out = r.f(0, 0.03)
      let parts: [V2, V2][] = [[[L(a), L(b)], [U(a), U(b)]]] // from .. to, at both sides
      for (const [hx0, hx1, hy0, hy1] of o.holes ?? []) if (Math.min(b, hx1) - Math.max(a, hx0) > (b - a) * 0.3) parts = parts.flatMap(([p, q]): [V2, V2][] => [[p, [Math.min(q[0], hy0), Math.min(q[1], hy0)]], [[Math.max(p[0], hy1), Math.max(p[1], hy1)], q]]).filter(([p, q]) => q[0] - p[0] > 0.1 && q[1] - p[1] > 0.1)
      parts.forEach(([p, q], j) => {
        const low = !j ? r.f(0, rag) : 0, low2 = !j ? r.f(0, rag) : 0, top = U(m), pts: V2[] = [[a, p[0] - low], [b, p[1] - low2], [b, q[1]]]
        if (j === parts.length - 1 && top > (q[0] + q[1]) / 2 + 0.05) pts.push([m, top])
        pts.push([a, q[0]])
        this.put([`${mat} ${o.paint ?? 'board'}`, { wear: (o.wear ?? 0.6) * r.f(0.7, 1.5), lines: 0.4, ink: 1.2 }], cut(pts, z - 0.1, z + out, 0.025, 90), { crease: 38, still: o.still, name: 'board' })
      })
    }
    return this
  }
  /** One calm field of plaster. */
  plaster(pts: V2[], z: number, mat: string, o: { t?: number; ink?: number; still?: boolean } = {}): this { return this.put([`${mat} plaster`, { ink: o.ink ?? 1.4, lines: 0.55, wear: 0.5 }], cut(pts, z - (o.t ?? 0.12), z, 0.02), { still: o.still, name: 'plaster' }) }
  /** Plaster with a square hole in it: four fields. Their joints lie under the frame of what stands in the hole. */
  plasterRound(x0: number, x1: number, y0: number, y1: number, z: number, mat: string, h: [number, number, number, number]): this {
    const [a, b, c, d] = h
    for (const q of [[x0, a, y0, y1], [b, x1, y0, y1], [a, b, y0, c], [a, b, d, y1]]) if (q[1] - q[0] > 0.04 && q[3] - q[2] > 0.04) this.plaster([[q[0], q[2]], [q[1], q[2]], [q[1], q[3]], [q[0], q[3]]], z, mat, { ink: 0.8 })
    return this
  }
  /** What a house shows from the side, one plain face. */
  side(x: number, y0: number, y1: number, z1: number, rule: Rule, o: { deep?: number; slant?: number } = {}): this {
    const right = x > 0, deep = o.deep ?? 3.4, s = (z: number) => (right ? -z : z), top = y1 + (o.slant ?? 0)
    return this.put(rule, slab(right ? RIGHT : LEFT, [[s(z1), y0], [s(z1 - deep), y0], [s(z1 - deep), top], [s(z1), y1]], Math.abs(x) - 0.12, Math.abs(x), 0.02, { back: false }), { name: 'side' })
  }
  /** A foot of big rough stones along the street. */
  foot(x0: number, x1: number, h: number, z = 0.14, mat = '#8f8465'): this {
    const r = this.r, rows = h > 0.62 ? 2 : 1
    for (let j = 0; j < rows; j++) { let x = x0 - r.f(0, 0.1); const y0 = -0.12 + ((h + 0.12) * j) / rows, y1 = -0.12 + ((h + 0.12) * (j + 1)) / rows
      while (x < x1 - 0.1) { const w = Math.min(x1 - x + r.f(0, 0.08), r.f(0.6, 1.15)), k = () => r.f(0.03, 0.09), top = y1 - (j === rows - 1 ? r.f(0, 0.07) : 0.012), e = 0.014; if (x1 - x - w < 0.35) { this.stone(x, x1 + r.f(0, 0.08), y0, top, z, k, e, mat); break } this.stone(x, x + w, y0, top, z, k, e, mat); x += w } }
    return this
  }
  private stone(a: number, b: number, y0: number, y1: number, z: number, k: () => number, e: number, mat: string): void { this.put([`${mat} stone`, { ink: 1.4, wear: 0.5, lines: 0.5 }], cut([[a + e + k(), y0], [b - e - k(), y0], [b - e, y0 + k()], [b - e, y1 - k()], [b - e - k(), y1], [a + e + k(), y1], [a + e, y1 - k()], [a + e, y0 + k()]], z - 0.5, z + this.r.f(-0.02, 0.05), 0.05), { still: true, name: 'stone' }) }

  /** The dark that a floor or a ledge above throws on the wall at z, from x0 to x1, hanging down from y. */
  shade(x0: number, x1: number, y: number, z: number, h = 0.6, k = 1): this { const a = this.lean([x0, y, z]), b = this.lean([x1, y, z]); return this.then(m => m.below([a[0], a[1], z + 0.025], [b[0], b[1], z + 0.025], h, k)) }

  // ------------------------------------------------------------------ windows and doors
  /** The glowing wall behind a pane, and dark things in front of it that you know by their outline (in the metres of the window, from its lower middle). */
  pane(pts: V2[], z: number, inside: [string, V2[]][] = [], still = false): this {
    this.put([`${this.pal.glass ?? 'glass'} skin`, { lines: 0, ink: 0.6 }], cut(pts, z - 0.05, z, 0), { still, name: 'pane' })
    inside.forEach(([mat, q], i) => this.put([`${mat} plain`, { ink: 0 }], cut(q, z + 0.002, z + 0.008 + i * 0.002, 0), { still, name: 'thing' }))
    return this
  }
  /** x is its middle, y its sill. kind: square, arch, round. z is the wall. */
  window(x: number, y: number, w: number, h: number, o: { z?: number; kind?: 'square' | 'arch' | 'round'; bars?: 'cross' | 'grid' | 'none' | 'tall'; wood?: string; sill?: boolean; shut?: string; inside?: (string | [string, V2[]])[]; box?: boolean; lamp?: number | false; fat?: number; still?: boolean } = {}): this {
    const z = o.z ?? 0, kind = o.kind ?? 'square', mat = o.wood ?? this.pal.wood2 ?? this.pal.wood, r = this.r, f = o.fat ?? 0.2, still = o.still; this.holes.push([x - w / 2, x + w / 2, y, y + h])
    const things = (o.inside ?? []).flatMap((q): [string, V2[]][] => (typeof q === 'string' ? (kind === 'round' ? thing(q, x, y + w * 0.16, w * 0.72, w * 0.72, this.mirrored) : thing(q, x, y, w, h * (kind === 'arch' ? 0.88 : 1), this.mirrored)) : [[q[0], q[1].map(([a, b]): V2 => [a + x, b + y])]]))
    if (kind === 'round') {
      const R = w / 2, cy = y + R, n = R > 0.8 ? 5 : 4, a0 = r.f(0, 70)
      this.pane(oval(x, cy, R, R, R > 0.8 ? 22 : 16), z + 0.05, things, still)
      for (let i = 0; i < n; i++) this.put([`${mat} planks`, { ...WOOD, ink: 1.7 }], ring(FACE, x, cy, R - 0.03, R + f * 1.25 + r.s(0.02), z - 0.05, z + 0.16 + r.s(0.012), a0 + (i * 360) / n + 0.6, a0 + ((i + 1) * 360) / n - 0.6, R > 0.8 ? 5 : 4, { bevel: 0.045, end: 0.01 }), { crease: 40, still, name: 'ring' })
      if (o.bars !== 'none') { const b = Math.max(0.07, f * 0.42); this.stick([x - R, cy + r.s(0.03), z + 0.1], [x + R, cy + r.s(0.03), z + 0.1], b, 0.08, { mat, still }); this.stick([x + r.s(0.03), cy - R, z + 0.11], [x + r.s(0.03), cy + R, z + 0.11], b, 0.08, { mat, still }) }
    } else {
      const a = x - w / 2, b = x + w / 2, top = y + h, rise = kind === 'arch' ? Math.min(w / 2, h * 0.5) : 0, s = r.s(0.025), sp = top - rise
      const pts: V2[] = rise ? [[a, y], [b, y], [b, sp], ...Array.from({ length: 7 }, (_, i): V2 => { const t = (i + 1) / 8 * Math.PI; return [x + Math.cos(t) * w / 2, sp + Math.sin(t) * rise] }), [a, sp]] : [[a, y], [b, y], [b + s, top], [a + s, top]]
      this.pane(pts, z + 0.03, things, still)
      const g = f, bar = Math.max(0.065, f * 0.4)
      for (const k of [-1, 1]) this.stick([x + k * (w / 2 + g * 0.42), y - 0.04, z + 0.1], [x + k * (w / 2 + g * 0.42) + (rise ? 0 : s), sp + (rise ? 0.04 : 0.02), z - 0.02], g * r.f(0.9, 1.1), 0.24, { mat, ink: 1.6, still })
      if (rise) for (let i = 0; i < 3; i++) this.put([`${mat} planks`, { ...WOOD, ink: 1.6 }], ring(FACE, x, sp, w / 2 - 0.02, w / 2 + g * 0.95, z - 0.04, z + 0.13 + r.s(0.012), -90 + i * 60 + 0.7, -30 + i * 60 - 0.7, 3, { bevel: 0.04, end: 0.01 }), { crease: 40, still, name: 'ring' })
      else this.stick([a - g * 0.95 + s, top + g * 0.42 + r.s(0.02), z - 0.04], [b + g * 0.95 + s, top + g * 0.42 + r.s(0.02), z - 0.04], g * 1.1, 0.27, { mat, ink: 1.6, still })
      if (o.bars !== 'none') {
        // letters in a window get a pane each: nothing stands in front of one
        if (o.inside?.includes('letters')) for (const k of [-1, 1]) this.stick([x + k * w * 0.158, y, z + 0.06], [x + k * w * 0.158, (rise ? sp + rise * 0.93 : top) - 0.02, z + 0.06], bar * 0.8, 0.06, { mat, still })
        else this.stick([x + r.s(0.02), y, z + 0.06], [x + s, top - 0.02, z + 0.06], bar, 0.06, { mat, still })
        const rows = o.bars === 'grid' ? 2 : o.bars === 'tall' ? 0 : 1; for (let i = 1; i <= rows; i++) { const q = y + (rise ? (sp - y) * (i / rows) : (h * i) / (rows + 1)); this.stick([a, q + r.s(0.015), z + 0.065], [b, q + r.s(0.015), z + 0.065], bar, 0.06, { mat, still }) }
      }
      if (o.sill !== false) this.put([`${mat} planks`, { ...WOOD, ink: 1.6 }], plank([a - g * 1.15, y - 0.09, z - 0.04], [b + g * 1.15, y - 0.09 + r.s(0.02), z - 0.04], 0.19, 0.27, Z, { n: 1, m: 1, seed: `${this.id}s${this.n}`, edge: 0.035, chip: 0.04 }), { crease: 38, still, name: 'sill' })
      if (o.shut) for (const k of [-1, 1]) { const sw = w * 0.5, sh = h + 0.02, hinge = x + k * (w / 2 + g * 0.9), S = cut([[0.015, 0], [sw, 0.0], [sw, sh], [0.015, sh]], 0, 0.07, 0.02, 90), turn = r.f(10, 26), F = chain(k > 0 ? (p: V3): V3 => p : (p: V3): V3 => [-p[0], p[1], p[2]], turnY(-k * turn), shift([hinge, y, z + 0.06]))
        this.put([`${o.shut} boards`, { wear: 0.7, lines: 0.6, ink: 1.4 }], fix(moved(S, F), k < 0), { crease: 38, still, name: 'shutter' })
        for (const q of [0.2, 0.8]) this.put([`${o.shut} board`, { wear: 0.6, lines: 0.4, ink: 1 }], fix(moved(cut([[0.05, sh * q - 0.055], [sw - 0.04, sh * q - 0.055], [sw - 0.04, sh * q + 0.055], [0.05, sh * q + 0.055]], 0.07, 0.12, 0.015), F), k < 0), { crease: 38, still, name: 'shutter' }) }
      if (o.box) this.flowerBox(x, y - 0.18, Math.min(w + 0.1, 1.04), z + 0.02, still)
    }
    if (o.lamp !== false) this.lamp(x, y + h * 0.5, z + 0.95, o.lamp ?? Math.max(1.9, w * 1.3 + h * 0.6))
    return this
  }
  flowerBox(x: number, y: number, w: number, z: number, still = false): this {
    this.put([`${this.pal.wood} planks`, { ...WOOD, ink: 1.4 }], plank([x - w / 2, y - 0.13, z + 0.1], [x + w / 2, y - 0.13, z + 0.1], 0.26, 0.26, Z, { n: 1, m: 1, seed: `${this.id}b${this.n}`, edge: 0.03 }), { crease: 38, still, name: 'box' })
    const at = this.lean([x, y, z + 0.12])
    return this.then(m => { for (let i = 0; i < Math.max(2, Math.round(w / 0.42)); i++) m.tuft([at[0] - w / 2 + 0.2 + i * 0.42, at[1] - 0.03, at[2]], { high: 0.32, wide: 0.26, blades: 6, seed: i * 7 + Math.round(x * 13) }) })
  }
  /** The door at x, with a fat frame, a step or two, and a small window that glows. */
  door(o: { x?: number; w?: number; h?: number; kind?: 'arch' | 'square' | 'round' | 'half'; mat?: string; wood?: string; z?: number; steps?: number } = {}): this {
    const x = o.x ?? DOOR, w = o.w ?? 1.24, kind = o.kind ?? 'arch', h = o.h ?? 2.12, z = o.z ?? 0, mat = o.mat ?? this.pal.trim, wd = o.wood ?? this.pal.wood2 ?? this.pal.wood, r = this.r, g = 0.27, base = 0.16
    const a = x - w / 2, b = x + w / 2, rise = kind === 'arch' ? w / 2 : 0, sp = base + h - rise
    // the little window in a door has bars and a frame, or it looks like a plate where something is missing. n: how many bars stand in it
    const peep = (px: number, py: number, rx: number, ry: number, n: number) => { const bar = (x0: number, y0: number, x1: number, y1: number) => this.put([`${wd} board`, { wear: 0.7, lines: 0.3, ink: 0.9 }], cut([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z + 0.12, z + 0.16, 0.008), { name: 'bars' }), e = 0.022, f = 0.04
      for (let i = 1; i <= n; i++) { const q = px - rx + (2 * rx * i) / (n + 1); bar(q - e, py - ry, q + e, py + ry) }
      if (kind === 'square' || kind === 'half') { bar(px - rx - f, py + ry - 0.01, px + rx + f, py + ry + f); bar(px - rx - f, py - ry - f, px + rx + f, py - ry + 0.01); bar(px - rx - f, py - ry, px - rx + 0.01, py + ry); bar(px + rx - 0.01, py - ry, px + rx + f, py + ry) }
      else { bar(px - rx, py - e, px + rx, py + e); this.put([`${wd} board`, { wear: 0.7, lines: 0.3, ink: 0.9 }], ring(FACE, px, py, rx - 0.01, rx + f, z + 0.12, z + 0.165, 0, 360, 14), { crease: 40, name: 'bars' }) } }
    if (kind === 'round') { const R = h / 2 + 0.04, cy = base + R - 0.02
      this.put(['soot plain', { ink: 0 }], cut(oval(x, cy, R, R, 24), z - 0.02, z + 0.02, 0), { name: 'thing' })
      for (let i = 0; i < 4; i++) { const xa = x - R * 0.93 + (i * R * 1.86) / 4 + 0.01, xb = x - R * 0.93 + ((i + 1) * R * 1.86) / 4 - 0.01, q = (t: number) => Math.sqrt(Math.max(0, 1 - ((t - x) / (R * 0.99)) ** 2)) * R * 0.99, ys = [xa, mix(xa, xb, 0.5), xb]; this.put([`${mat} board`, { wear: 0.8, lines: 0.4, ink: 1.1 }], cut([...ys.map((t): V2 => [t, cy - q(t)]), ...ys.reverse().map((t): V2 => [t, cy + q(t)])], z, z + 0.08 + r.f(0, 0.02), 0.02, 90), { crease: 38, name: 'leaf' }) }
      const a0 = r.f(10, 60); for (let i = 0; i < 5; i++) this.put([`${wd} planks`, { ...WOOD, ink: 1.9 }], ring(FACE, x, cy, R - 0.06, R + g, z - 0.05, z + 0.3 + r.s(0.02), a0 + i * 72 + 0.6, a0 + (i + 1) * 72 - 0.6, 5, { bevel: 0.055, end: 0.01 }), { crease: 40, name: 'ring' })
      this.put([`${this.pal.glass ?? 'glass'} skin`, { lines: 0, ink: 1.2 }], cut(oval(x, cy + R * 0.38, R * 0.3, R * 0.3, 14), z + 0.08, z + 0.13, 0.01), { name: 'pane' }); peep(x, cy + R * 0.38, R * 0.3, R * 0.3, 1)
      this.put(['brass metal', { wear: 0.3, ink: 1.3 }], bolt([x + (this.mirrored ? -1 : 1) * R * 0.42, cy - 0.1, z + 0.12], Z, 0.09, 0.09, 10), { name: 'knob' })
    } else {
      this.put(['soot plain', { ink: 0 }], cut([[a, base], [b, base], [b, base + h], [a, base + h]], z - 0.04, z + 0.01, 0), { name: 'thing' })
      const n = 4, U = (t: number) => (rise ? sp + Math.sqrt(Math.max(0, 1 - ((t - x) / (w / 2)) ** 2)) * rise : base + h)
      for (let i = 0; i < n; i++) { const xa = a + (w * i) / n + 0.008, xb = a + (w * (i + 1)) / n - 0.008, m = (xa + xb) / 2; this.put([`${mat} board`, { wear: 0.9, lines: 0.4, ink: 1.1 }], cut([[xa, base + 0.03], [xb, base + 0.03], [xb, U(xb)], [m, U(m)], [xa, U(xa)]], z, z + 0.08 + r.f(0, 0.02), 0.018, 90), { crease: 38, name: 'leaf' }) }
      const side = (l: V2[]): V2[] => (this.mirrored ? l.map(([p, v]): V2 => [2 * x - p, v]).reverse() : l)
      for (const q of [0.24, 0.72]) this.put(['iron metal', { wear: 0.4, lines: 0.4, ink: 1.1 }], loaf(FACE, side([[a + 0.02, base + h * q - 0.05], [a + w * 0.62, base + h * q - 0.028], [a + w * 0.7, base + h * q], [a + w * 0.62, base + h * q + 0.028], [a + 0.02, base + h * q + 0.05]]), z + 0.08, z + 0.125, 0.015, { steps: 1 }), { name: 'hinge' })
      this.put([`${this.pal.glass ?? 'glass'} skin`, { lines: 0, ink: 1.2 }], cut(rise ? oval(x, sp + rise * 0.25, w * 0.2, w * 0.2, 12) : [[x - w * 0.27, base + h * 0.8], [x + w * 0.27, base + h * 0.8], [x + w * 0.27, base + h * 0.93], [x - w * 0.27, base + h * 0.93]], z + 0.08, z + 0.13, 0.01), { name: 'pane' }); if (rise) peep(x, sp + rise * 0.25, w * 0.2, w * 0.2, 1); else peep(x, base + h * 0.865, w * 0.27, h * 0.065, 2)
      this.put(['brass metal', { wear: 0.3, ink: 1.3 }], bolt([this.mirrored ? a + 0.17 : b - 0.17, base + h * 0.46, z + 0.1], Z, 0.075, 0.08, 8), { name: 'knob' })
      if (kind === 'half') this.timber([a - 0.02, base + h * 0.5], [b + 0.02, base + h * 0.5], { z: z + 0.2, w: 0.15, d: 0.18, mat: wd, ink: 1.2, n: 1 })
      for (const k of [-1, 1]) this.timber([x + k * (w / 2 + g * 0.45), 0.02], [x + k * (w / 2 + g * 0.45), sp + (rise ? 0.05 : 0.04)], { z: z + 0.26, w: g, d: 0.34, mat: wd, ink: 1.8, n: 2 })
      if (rise) for (let i = 0; i < 3; i++) this.put([`${wd} planks`, { ...WOOD, ink: 1.8 }], ring(FACE, x, sp, w / 2 - 0.02, w / 2 + g, z - 0.05, z + 0.28 + r.s(0.02), -90 + i * 60 + 0.6, -30 + i * 60 - 0.6, 4, { bevel: 0.05, end: 0.01 }), { crease: 40, name: 'ring' })
      else this.timber([a - g * 1.15, base + h + g * 0.42], [b + g * 1.15, base + h + g * 0.42 + r.s(0.03)], { z: z + 0.32, w: g * 1.05, d: 0.4, mat: wd, ink: 1.8, n: 2 })
    }
    const steps = o.steps ?? 2; for (let i = 0; i < steps; i++) { const w2 = w * 0.5 + 0.22 + (steps - 1 - i) * 0.2; this.put(['#8f8465 stone', { ink: 1.7, wear: 0.5, lines: 0.5 }], loaf(FLOOR, [[x - w2, -(z + 0.62 + (steps - 1 - i) * 0.3)], [x + w2 + r.s(0.06), -(z + 0.6 + (steps - 1 - i) * 0.3)], [x + w2 - 0.03, -z], [x - w2 + 0.04, -z]], -0.05 + i * 0.13, 0.1 + i * 0.12, 0.05, { steps: 1 }), { still: true, name: 'stone' }) }
    this.lamp(x, 1.7, z + 1.7, 3.6)
    return this.then(m => { m.beam([x - 0.25, 0.014, z + 1.75], [1.0, 0, 0], [-0.3, 0, 1.1], 0.45, 0.7) })
  }
  /** The name on a fat board under the first ledge, hung from it by two straps. */
  sign(name: string, o: { x?: number; y?: number; w?: number; z?: number; mat?: string; paint?: string; text?: string; size?: number; hang?: boolean } = {}): this {
    // every shop's name has letters of the same height and the same room round them, so the board is as long as its name. It never comes near the answers on its left, and never sticks out over the house on its right
    const size = o.size ?? LETTER, long = longOf(name, size), w = o.w ?? long + 2 * GAP, h = size + 2 * GAP * 0.8, x = o.x ?? Math.min(DOOR, 5.66 - w / 2), y = o.y ?? 2.93, z = o.z ?? 1.34, r = this.r
    this.put([`${o.mat ?? NAME_BOARD} ${o.paint ?? 'board'}`, { wear: 0.55, lines: 0.5, ink: 1.9 }], plank([x - w / 2, y, z - 0.07], [x + w / 2, y, z - 0.07], h, 0.14, Z, { n: 4, m: 3, seed: `${this.id}sign`, edge: 0.04, chip: 0.05, crooked: 0.012, wide: t => 1 + 0.03 * Math.sin(t * 9 + 1) }), { still: true, crease: 38, name: 'sign' })
    if (o.hang !== false) for (const k of [-1, 1]) { const q = Math.max(1.95, Math.min(4.95, x + k * w * 0.4)); this.put(['iron metal', { wear: 0.5, lines: 0.4, ink: 1 }], cut([[q - 0.05, y + h * 0.2], [q + 0.05, y + h * 0.2], [q + 0.045, 3.42], [q - 0.045, 3.42]], z - 0.17, z - 0.14, 0.008), { still: true, name: 'strap' }); this.put(['iron metal', { wear: 0.4, ink: 1 }], bolt([q, y + h * 0.5 - 0.055, z], Z, 0.034, 0.03, 7), { still: true, name: 'strap' }) }
    void r; this.bars.push([x - w / 2, x + w / 2, y - h / 2, y + h / 2]); return this.then((_, k) => k.words(x, y - size * 0.5, z + 0.012, name, size, { mat: o.text ?? 'bone' }))
  }

  // ------------------------------------------------------------------ ledges
  /** Boards you stand on: level, exact at y, from the wall to z 1.5. */
  deck(x0: number, x1: number, y: number, o: { z0?: number; z1?: number; mat?: string; t?: number; split?: number; ink?: number } = {}): this {
    const z0 = o.z0 ?? 0.08, z1 = o.z1 ?? 1.5, zm = mix(z0, z1, o.split ?? 0.5), t = o.t ?? 0.28, r = this.r, mat = o.mat ?? this.pal.wood
    const row = (a: number, b: number, za: number, zb: number, d: number) => this.put([`${mat} planks`, { ...WOOD, ink: o.ink ?? 2, holds: 'lit' }], wood(Array.from({ length: 5 }, (_, i): V3 => [mix(a, b, i / 4), y - d / 2, (za + zb) / 2 + (i % 4 ? r.s(0.012) : 0)]), zb - za - 0.012, d, UP, { seed: `${this.id}d${this.n}`, m: 2, edge: 0.06, keep: true, crooked: 0.014, chip: 0.06, deep: q => 0.94 + 0.08 * Math.sin(q * 9 + za * 5) }), { still: true, crease: 38, name: 'deck' })
    row(x0 - r.f(0, 0.05), x1 + r.f(0, 0.05), z0, zm, t); row(x0 - r.f(0.02, 0.1), x1 + r.f(0.02, 0.1), zm, z1, t * 1.06)
    return this
  }
  /** A bent strut under a ledge at x: from the wall up and out to its front. */
  strut(x: number, y: number, o: { z0?: number; out?: number; down?: number; w?: number; mat?: string } = {}): this {
    const z0 = o.z0 ?? 0.1, out = o.out ?? 1.05, dn = o.down ?? 1.05, w = o.w ?? 0.24
    return this.put([`${o.mat ?? this.pal.wood} planks`, { ...WOOD, ink: 1.8 }], wood([[x, y - dn, z0], [x, y - dn * 0.66, z0 + out * 0.36], [x, y - dn * 0.34, z0 + out * 0.74], [x, y - 0.2, z0 + out]], w, w * 1.05, [0, -0.55, 0.84], { seed: `${this.id}t${this.n}`, m: 2, edge: 0.05, chip: 0.03, crooked: 0.012 }), { still: true, crease: 38, name: 'strut' })
  }
  /** A post from the street up to a ledge. */
  prop(x: number, y0: number, y1: number, z: number, o: { r?: number; mat?: string; bow?: number } = {}): this {
    const R = o.r ?? 0.13; return this.put([`${o.mat ?? this.pal.wood} post`, { wear: 0.4, lines: 0.6, ink: 1.8 }], rod(Array.from({ length: 4 }, (_, i): V3 => [x + (o.bow ?? this.r.s(0.05)) * Math.sin((i / 3) * Math.PI), mix(y0, y1, i / 3), z]), t => R * (1.12 - 0.2 * t), 8), { still: true, crease: 60, name: 'prop' })
  }

  // ------------------------------------------------------------------ roofs
  /** Fat shingles on any surface. P(u, v): u along the eaves from left to right as you look at it, v from the eaves (0) to the ridge (1). Each one is a piece of its own, thick below, thin above, a little askew. */
  shingles(P: (u: number, v: number) => V3, cols: number, rows: number, o: { mats?: readonly string[]; t?: number; round?: number; lap?: number; skip?: (u: number, v: number) => boolean; paint?: string; ink?: number } = {}): this {
    const mats = o.mats ?? this.pal.roof, t = o.t ?? 0.1, lean = this.lean, Q = (u: number, v: number) => lean(P(u, v)), seed = this.id + this.n++
    return this.then(m => {
      const p = m.p, r = dice(seed), e = 0.004
      const N = (u: number, v: number): V3 => { const a = Q(Math.min(1, u + e), v), b = Q(Math.max(0, u - e), v), c = Q(u, Math.min(1, v + e)), d = Q(u, Math.max(0, v - e)); return norm(cross(sub(a, b), sub(c, d))) }
      const high = len(sub(Q(0.5, 1), Q(0.5, 0)))
      for (let j = 0; j < rows; j++) {
        const off = j % 2 ? 0.5 : 0, n = cols + (j % 2 ? 1 : 0), edges = Array.from({ length: n + 1 }, (_, i) => clamp((i - off + (i && i < n ? r.s(0.13) : 0)) / cols))
        for (let i = 0; i < n; i++) {
          const u0 = edges[i]!, u1 = edges[i + 1]!; if (u1 - u0 < 0.18 / cols) continue
          const v0 = Math.max(0, (j + r.s(0.07)) / rows), v1 = Math.min(1, (j + 1 + (o.lap ?? 0.22)) / rows); if (o.skip?.((u0 + u1) / 2, (j + 0.4) / rows)) continue
          m.look({ mat: shared(mats[r.int(0, mats.length - 1)]!), wear: r.f(0.3, 1), lines: r.f(0.3, 0.8), ink: o.ink ?? 1.25 }, 'brick', o.paint ?? 'board'); p.seed = r.int(-120, 120)
          const lift = t * r.f(0.8, 1.25), tip = r.s(0.02), g = 0.5 / 90, L = high * (v1 - v0); p.long = L; p.top = 99
          const F = [0, 1, 2].map(a => [0, 1, 2].map(b => { const q = a / 2, w = b / 2, sag = o.round ?? 0.16, u = mix(u0 + g / cols, u1 - g / cols, q), v = mix(v0 - (1 - (2 * q - 1) ** 2) * sag * (w ? 0 : 1) / rows + (sag * 0.55) / rows * (w ? 0 : 1), v1, w), nn = N(u, clamp(v)), c = Q(u, Math.max(-0.05, v)), h = lift * (1 - w * 0.86) + (1 - (2 * q - 1) ** 2) * 0.03 + tip * (2 * q - 1); return { c: mad(c, nn, h), b: mad(c, nn, h - lift * 0.95), n: nn, u: w * L, v: q * 0.6 } }))
          const V = (o: { c: V3; b: V3; n: V3; u: number; v: number }, n: V3, bot: number, back = false) => { p.bot = bot; return p.vert(...(back ? o.b : o.c), ...n, o.u, o.v) }
          const T = F.map(c => c.map(q => V(q, q.n, q.u)))
          for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) p.face(T[a]![b]!, T[a + 1]![b]!, T[a + 1]![b + 1]!, T[a]![b + 1]!)
          const dn = norm(sub(F[1]![0]!.c, F[1]![1]!.c)), A = F.map(c => V(c[0]!, dn, 0)), B = F.map(c => V(c[0]!, dn, 0, true)); for (let a = 0; a < 2; a++) p.face(B[a]!, B[a + 1]!, A[a + 1]!, A[a]!)
          for (const k of [0, 2]) { const s = norm(sub(F[k]![0]!.c, F[2 - k]![0]!.c)), a = F[k]!.map(q => V(q, s, 0.02)), b = F[k]!.map(q => V(q, s, 0.02, true)); for (let q = 0; q < 2; q++) if (k) p.face(a[q]!, b[q]!, b[q + 1]!, a[q + 1]!); else p.face(b[q]!, a[q]!, a[q + 1]!, b[q + 1]!) }
        }
      }
      p.long = 0; p.seed = 0; p.top = p.bot = 99
    })
  }
  /** The dark underside of a roof, so nobody looks through it: the same surface, a little lower. */
  under(P: (u: number, v: number) => V3, mat = 'dark', nu = 6, nv = 3, off = 0.03): this { const N = (u: number, v: number): V3 => { const e = 0.01, a = P(Math.min(1, u + e), v), b = P(Math.max(0, u - e), v), c = P(u, Math.min(1, v + e)), d = P(u, Math.max(0, v - e)); return norm(cross(sub(a, b), sub(c, d))) }, big = len(sub(P(1, 0), P(0, 0))), high = len(sub(P(0.5, 1), P(0.5, 0))); return this.put([`${mat} planks`, { ink: 1.6 }], cloth((u, v) => mad(P(u, v), N(u, v), -off), nu, nv, 0.05, [big, high]), { name: 'under' }) }
  /** A round roof of layers, like a hat somebody sat on: rings [radius, height] from the brim to the tip, bent over to one side. */
  hat(x: number, z: number, rings: V2[], o: { n?: number; bend?: V2; mats?: readonly string[]; teeth?: number; /** how far each layer sticks out over the one below */ flare?: number; /** how deep it is, seen against its width */ deep?: number; still?: boolean } = {}): this {
    const n = o.n ?? 14, mats = o.mats ?? this.pal.roof, bend = o.bend ?? [0, 0], y0 = rings[0]![1], y1 = rings[rings.length - 1]![1], F = (p: V3): V3 => { const t = clamp((p[1] - y0) / (y1 - y0)), q = t * t; return [p[0] + x + bend[0] * q, p[1] + bend[1] * q * t, p[2] * (o.deep ?? 1) + z] }, r = this.r
    for (let j = 0; j + 1 < rings.length; j++) { const [ra, ya] = rings[j]!, [rb, yb] = rings[j + 1]!, d = Array.from({ length: n }, () => r.s(o.teeth ?? 0.05)), flare = j ? (o.flare ?? 0.08) : 0.08
      this.put([`${mats[j % mats.length]} board`, { wear: 0.8, lines: 0.6, ink: 1.7 }], moved(lathe([[ra * 0.9, ya - 0.03], [ra + flare, ya - 0.07], [ra + flare * 0.9, ya + 0.03], [mix(ra, rb, 0.5) + 0.015, mix(ya, yb, 0.5)], [rb, yb + 0.02]], n, r.f(0, 20), 0, 0, { wob: (i, k) => (k < 3 ? [d[i]! * 0.5, d[i]! + (i % 2 ? -0.05 : 0.03)] : [0, 0]), capTop: j === rings.length - 2 }), F), { crease: 32, name: 'hat', still: o.still }) }
    return this
  }
  /** A crooked chimney of big stones with a pot or two on it. y0 is where it comes out of the roof. */
  chimney(x: number, y0: number, y1: number, z: number, o: { w?: number; lean?: number; mat?: string; pots?: number; smoke?: number; bend?: number } = {}): this {
    const w = o.w ?? 0.8, r = this.r, n = Math.max(2, Math.round((y1 - y0) / 0.52)), F = (p: V3): V3 => { const t = (p[1] - y0) / (y1 - y0); return [p[0] + x + (o.lean ?? r.s(0.1)) * t + (o.bend ?? 0) * Math.sin(t * Math.PI), p[1], p[2] + z] }, le = o.lean ?? r.s(0.1), G = (p: V3): V3 => { const t = (p[1] - y0) / (y1 - y0); return [p[0] + x + le * t + (o.bend ?? 0) * Math.sin(t * Math.PI), p[1], p[2] + z] }
    void F
    for (let j = 0; j < n; j++) { const a = mix(y0, y1, j / n), b = mix(y0, y1, (j + 1) / n) - 0.015, k = r.f(0.94, 1.06) * (1 - 0.08 * (j / n)), h = (w * k) / 2, c = 0.07; this.put([`${o.mat ?? 'brick'} stone`, { ink: 1.7, wear: 0.6, lines: 0.6 }], moved(slab(FLOOR, [[-h, -h + c], [-h + c, -h], [h - c, -h], [h, -h + c], [h, h - c], [h - c, h], [-h + c, h], [-h, h - c]], a, b, 0.045), G), { crease: 40, name: 'chimney' }) }
    this.put(['#8f8465 stone', { ink: 1.8, wear: 0.6, lines: 0.5 }], moved(slab(FLOOR, [[-w * 0.64, -w * 0.62], [w * 0.62, -w * 0.64], [w * 0.64, w * 0.6], [-w * 0.6, w * 0.64]], y1 - 0.02, y1 + 0.2, 0.05), G), { crease: 40, name: 'chimney' })
    const pots = o.pots ?? 2; for (let i = 0; i < pots; i++) { const px = pots === 1 ? 0 : mix(-0.24, 0.24, i / (pots - 1)) * (w / 0.8), h = r.f(0.4, 0.62), R = r.f(0.13, 0.17); this.put(['#b04c2d skin', { ink: 1.5, wear: 0.6 }], moved(lathe([[R * 1.1, 0], [R, h * 0.2], [R * 0.86, h * 0.8], [R * 1.12, h * 0.9], [R * 1.08, h], [R * 0.6, h]], 10, 0, px, r.s(0.05)), (p): V3 => G([p[0], p[1] + y1 + 0.18, p[2]])), { crease: 60, name: 'pot' }) }
    if (o.smoke) { const at = this.lean(G([0, y1 + 0.8, 0])); this.then((_, k) => k.n.smoke.push({ p: k.p.world(...at), zone: k.p.zone, size: o.smoke! })) }
    return this
  }
  /** Iron pipe along a path: gutters, stoves, drains. */
  pipe(path: V3[], R = 0.085, o: { mat?: string; collars?: number[]; still?: boolean } = {}): this {
    this.put([`${o.mat ?? 'iron'} metal`, { wear: 0.6, lines: 0.4, ink: 1.4 }], cord(path, R, { sides: 8, seed: `${this.id}p${this.n}` }), { crease: 60, still: o.still, name: 'pipe' })
    for (const i of o.collars ?? []) { const a = path[i]!, b = path[Math.min(path.length - 1, i + 1)]!, T = norm(sub(b, a)), c = mad(a, T, 0.02); this.put([`${o.mat ?? 'iron'} metal`, { wear: 0.6, ink: 1.2 }], cord([mad(c, T, -0.07), mad(c, T, 0.07)], R * 1.35, { sides: 8 }), { crease: 60, still: o.still, name: 'pipe' }) }
    return this
  }

  // ------------------------------------------------------------------ the beacon
  /** The perch at the very top and the great lamp on it. The same on every roof, because it means the same. mat: what the hood is painted with. */
  beacon(o: { z?: number; hood?: string; rail?: boolean } = {}): this {
    const z = o.z ?? -0.72, y = PERCH.y, hood = o.hood ?? this.pal.trim, r = this.r
    this.deck(PERCH.x0, PERCH.x1, y, { z0: -0.35, z1: 1.45, t: 0.24 })
    for (const x of [-0.6, 0.6]) this.stick([x, y - 0.35, -1.25], [x, y - 0.36, 1.3], 0.2, 0.2, { face: UP, still: true, ink: 1.6 })
    this.put([`${this.pal.wood} planks`, { ...WOOD, ink: 1.6 }], wood([[-0.95, y - 0.12, -0.82], [0, y - 0.12, -0.82], [0.95, y - 0.12, -0.82]], 0.92, 0.24, UP, { m: 1, edge: 0.05, keep: true, seed: this.id + 'pb' }), { still: true, crease: 38 })
    const at = shift([0, y, z]), P = (rings: V2[], n: number, rule: Rule, more = {}) => this.put(rule, moved(lathe(rings, n, 0, 0, 0, more), at), { still: true, crease: 50, name: 'beacon' })
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5; this.put(['iron metal', { wear: 0.4, ink: 1.3 }], moved(rod([[Math.sin(a) * 0.46, 0, Math.cos(a) * 0.3], [Math.sin(a) * 0.3, 0.6, Math.cos(a) * 0.24]], 0.045, 6), at), { still: true }) }
    P([[0.2, 0.52], [0.44, 0.56], [0.47, 0.66], [0.36, 0.74]], 14, ['iron metal', { wear: 0.4, ink: 1.7 }], { capBottom: true })
    P([[0.31, 0.72], [0.45, 1.1], [0.47, 1.5], [0.37, 1.95]], 14, ['glass skin', { lines: 0, ink: 1.2 }])
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3, R = (q: number) => q + 0.035; this.put(['iron metal', { wear: 0.4, ink: 0.9 }], moved(rod([[0.31, 0.72], [0.45, 1.1], [0.47, 1.5], [0.37, 1.95]].map(([q, h]): V3 => [Math.sin(a) * R(q!), h!, Math.cos(a) * R(q!)]), 0.028, 5), at), { still: true, crease: 60 }) }
    this.put([`${hood} metal`, { wear: 0.5, lines: 0.4, ink: 1.9 }], moved(lathe([[0.42, 1.88], [0.66, 1.9], [0.62, 2.02], [0.36, 2.3], [0.17, 2.62], [0.09, 2.9], [0.03, 3.06]], 14, 0, 0, 0, { capBottom: true }), chain((p): V3 => { const t = clamp((p[1] - 1.9) / 1.2); return [p[0] + 0.16 * t * t, p[1], p[2]] }, at)), { still: true, crease: 40, name: 'beacon' })
    this.put(['brass metal', { wear: 0.3, ink: 1.4 }], moved(lathe([[0.02, 3.0], [0.09, 3.05], [0.1, 3.14], [0.02, 3.22]], 9, 0, 0.17, 0), at), { still: true, crease: 70 })
    void r
    return this.then((_, k) => k.lamp(0, y + 1.35, z + 0.1, 9.5, 3.4))
  }

  // ------------------------------------------------------------------ and all of it on the street
  *draw(k: Kit): Generator<void> {
    const m = new Make(k.p, 3)
    for (let i = 0; i < this.list.length; i += 5) { { const some = this.list.slice(i, i + 5), rules: Record<string, Rule> = {}; for (const q of some) rules[q.name] = this.rules[q.name]!; m.pieces(some, rules) }; yield }
    m.under(0, 0, 0.2, 11.4, 4.4)
    for (const f of this.late) { f(m, k); yield }
    for (const l of this.lamps) k.lamp(...l.at, l.r, l.halo ?? 0, 0, l.only)
    k.n.veils.push(...m.veils)
    for (const q of this.holds) holds(k, ...q)
    for (const q of this.bars) passes(k, ...q)
  }
}
/** a mirrored shape is turned inside out, so its corners go round the other way */
export const fix = (S: Shape, flip: boolean): Shape => { if (!flip) return S; const o = new Shape(); for (let i = 0; i < S.p.length; i += 3) { o.p.push(S.p[i]!, S.p[i + 2]!, S.p[i + 1]!); o.uv.push(S.uv[i]!, S.uv[i + 2]!, S.uv[i + 1]!); o.g.push(S.g[i]!, S.g[i + 2]!, S.g[i + 1]!) } return o }

/** What stands behind a lit window, flat and dark, known by its outline alone. Every list is one closed outline drawn for a window one metre wide and high: x from its middle, y from its sill; soft ones are rounded off. A second one lies on top of the first in a lighter brown (an apron, a page). */
const D = '#4f2412', L = '#8a4824', S1 = (q: V2[]): [string, V2[]] => [D, bendy(q, 3, true)], S2 = (q: V2[]): [string, V2[]] => [L, bendy(q, 3, true)], H1 = (q: V2[]): [string, V2[]] => [D, q], H2 = (q: V2[]): [string, V2[]] => [L, q]
const box = (a: number, b: number, w: number, h: number): V2[] => [[a, b], [a + w, b], [a + w, b + h], [a, b + h]]
const arcs = (x: number, y: number, rx: number, ry: number, from: number, to: number): V2[] => Array.from({ length: 13 }, (_, i): V2 => { const a = ((from + ((to - from) * i) / 12) * Math.PI) / 180; return [x + rx * Math.cos(a), y + ry * Math.sin(a)] })
export const OUTLINES: Record<string, [string, V2[]][]> = {
  cat: [S1([[-0.2, 0], [0.14, 0], [0.2, 0.1], [0.15, 0.3], [0.1, 0.38], [0.15, 0.46], [0.15, 0.55], [0.13, 0.66], [0.07, 0.6], [0, 0.6], [-0.06, 0.67], [-0.09, 0.55], [-0.08, 0.46], [-0.05, 0.38], [-0.16, 0.24], [-0.21, 0.1]]), S1([[0.13, 0], [0.3, 0.01], [0.38, 0.08], [0.36, 0.17], [0.31, 0.15], [0.31, 0.09], [0.14, 0.06]])],
  /** a man with a flat cap and an apron, bent over his work */
  smith: [S1([[-0.36, 0], [-0.33, 0.26], [-0.2, 0.42], [-0.06, 0.47], [-0.05, 0.52], [-0.12, 0.56], [-0.14, 0.62], [-0.18, 0.64], [-0.14, 0.67], [-0.13, 0.72], [-0.24, 0.745], [-0.22, 0.785], [-0.08, 0.83], [0.05, 0.83], [0.12, 0.77], [0.12, 0.66], [0.09, 0.55], [0.1, 0.47], [0.24, 0.41], [0.33, 0.25], [0.36, 0]]), S2([[-0.17, 0], [-0.16, 0.3], [-0.1, 0.36], [0.12, 0.36], [0.17, 0.3], [0.19, 0]])],
  /** a woman with her hair up, holding something to the light */
  woman: [S1([[-0.3, 0], [-0.26, 0.24], [-0.2, 0.4], [-0.05, 0.46], [-0.04, 0.51], [-0.12, 0.55], [-0.13, 0.62], [-0.16, 0.645], [-0.12, 0.68], [-0.1, 0.76], [0, 0.82], [0.06, 0.82], [0.08, 0.9], [0.17, 0.9], [0.2, 0.82], [0.14, 0.76], [0.14, 0.62], [0.09, 0.52], [0.1, 0.46], [0.22, 0.4], [0.28, 0.24], [0.32, 0]]), S1([[-0.24, 0.3], [-0.4, 0.42], [-0.44, 0.58], [-0.37, 0.6], [-0.33, 0.48], [-0.18, 0.4]])],
  /** somebody asleep in an armchair */
  sleeper: [S1([[-0.42, 0], [-0.42, 0.34], [-0.34, 0.4], [-0.27, 0.34], [-0.2, 0.36], [-0.12, 0.5], [-0.16, 0.6], [-0.1, 0.72], [0.04, 0.74], [0.12, 0.66], [0.2, 0.74], [0.34, 0.72], [0.38, 0.56], [0.36, 0.34], [0.42, 0.3], [0.42, 0]])],
  plant: [H1([[-0.13, 0], [0.13, 0], [0.18, 0.22], [-0.18, 0.22]]), S1([[-0.03, 0.2], [-0.2, 0.36], [-0.34, 0.38], [-0.2, 0.46], [-0.06, 0.38], [-0.14, 0.6], [-0.06, 0.78], [0.03, 0.6], [0.02, 0.4], [0.16, 0.56], [0.33, 0.56], [0.24, 0.42], [0.05, 0.3], [0.03, 0.2]])],
  books: [H1(box(-0.42, 0, 0.1, 0.42)), H2(box(-0.31, 0, 0.07, 0.36)), H1(box(-0.23, 0, 0.12, 0.47)), H1([[-0.08, 0], [0.02, 0], [0.12, 0.4], [0.02, 0.42]]), H2(box(0.16, 0, 0.3, 0.08)), H1(box(0.18, 0.08, 0.26, 0.09)), H2(box(0.2, 0.17, 0.24, 0.07))],
  shelf: [H1(box(-0.5, 0.42, 1, 0.045)), H1(box(-0.44, 0.465, 0.09, 0.3)), H2(box(-0.34, 0.465, 0.06, 0.26)), H1(box(-0.27, 0.465, 0.1, 0.33)), H2(box(0.02, 0.465, 0.07, 0.28)), H1(box(0.1, 0.465, 0.11, 0.24)), H1(box(0.24, 0.465, 0.07, 0.31)), H1(box(-0.5, 0, 1, 0.05)), H2(box(-0.36, 0.05, 0.2, 0.2)), H1(box(0.05, 0.05, 0.1, 0.27)), H1(box(0.17, 0.05, 0.08, 0.22)), H2(box(0.3, 0.05, 0.12, 0.17))],
  bottles: [S1([[-0.4, 0], [-0.24, 0], [-0.23, 0.3], [-0.29, 0.38], [-0.29, 0.52], [-0.35, 0.52], [-0.35, 0.38], [-0.41, 0.3]]), S1([[-0.12, 0], [0.12, 0], [0.16, 0.12], [0.09, 0.27], [0.04, 0.32], [0.04, 0.46], [-0.04, 0.46], [-0.04, 0.32], [-0.09, 0.27], [-0.16, 0.12]]), S1([[0.24, 0], [0.4, 0], [0.4, 0.34], [0.36, 0.4], [0.28, 0.4], [0.24, 0.34]])],
  jars: [S1([[-0.44, 0], [-0.2, 0], [-0.18, 0.2], [-0.24, 0.28], [-0.4, 0.28], [-0.46, 0.2]]), H1(box(-0.41, 0.28, 0.18, 0.06)), S1([[-0.1, 0], [0.14, 0], [0.16, 0.3], [0.1, 0.38], [-0.06, 0.38], [-0.12, 0.3]]), H1(box(-0.07, 0.38, 0.18, 0.07)), S1([[0.24, 0], [0.44, 0], [0.46, 0.16], [0.4, 0.22], [0.28, 0.22], [0.22, 0.16]]), H1(box(0.27, 0.22, 0.14, 0.05))],
  /** a lamp under its enamel shade */
  lamp: [H1(box(-0.012, 0.8, 0.024, 0.25)), S1([[-0.05, 0.82], [0.05, 0.82], [0.08, 0.76], [0.22, 0.68], [0.27, 0.6], [-0.27, 0.6], [-0.22, 0.68], [-0.08, 0.76]])],
  globe: [S1(oval(0, 0.42, 0.23, 0.23, 12)), H1([[-0.17, 0], [0.17, 0], [0.13, 0.05], [0.03, 0.09], [0.03, 0.2], [-0.03, 0.2], [-0.03, 0.09], [-0.13, 0.05]]), S1([[-0.02, 0.68], [0.24, 0.56], [0.31, 0.36], [0.2, 0.16], [0.16, 0.2], [0.25, 0.37], [0.19, 0.53], [-0.02, 0.63]])],
  curtain: [['#8f3a22', bendy([[-0.5, 1], [-0.5, 0], [-0.4, 0], [-0.39, 0.34], [-0.33, 0.5], [-0.15, 0.78], [-0.06, 1]], 3, true)], ['#8f3a22', bendy([[0.5, 1], [0.5, 0], [0.4, 0], [0.39, 0.34], [0.33, 0.5], [0.15, 0.78], [0.06, 1]], 3, true)]],
  clock: [S1(oval(0, 0.62, 0.2, 0.2, 12)), H1([[-0.13, 0], [0.13, 0], [0.11, 0.46], [-0.11, 0.46]]), ['#d8a85a', oval(0, 0.62, 0.14, 0.14, 10)], H1([[-0.012, 0.62], [0.012, 0.62], [0.01, 0.73], [-0.01, 0.73]]), H1([[0, 0.61], [0.08, 0.6], [0.08, 0.62], [0, 0.635]])],
/** three wooden letters on the sill, A B C, whole ones: half a word makes one ask what it means */
  letters: [H1([[-0.455, 0], [-0.385, 0], [-0.363, 0.1], [-0.287, 0.1], [-0.265, 0], [-0.195, 0], [-0.287, 0.44], [-0.363, 0.44]]), ['#d8a85a', [[-0.35, 0.17], [-0.3, 0.17], [-0.325, 0.29]]], H2([[-0.12, 0], [0.04, 0], [0.1, 0.03], [0.12, 0.11], [0.105, 0.19], [0.07, 0.225], [0.1, 0.26], [0.11, 0.33], [0.09, 0.41], [0.03, 0.44], [-0.12, 0.44]]), ['#d8a85a', box(-0.05, 0.065, 0.09, 0.11)], ['#d8a85a', box(-0.05, 0.275, 0.08, 0.1)], H1([...arcs(0.33, 0.22, 0.13, 0.22, 52, 308), ...arcs(0.33, 0.22, 0.06, 0.145, 308, 52)])],
  hat: [S1([[-0.34, 0.34], [-0.2, 0.32], [-0.16, 0.52], [0, 0.57], [0.16, 0.52], [0.2, 0.32], [0.34, 0.34], [0.3, 0.27], [0, 0.23], [-0.3, 0.27]]), H1([[-0.02, 0], [0.02, 0], [0.02, 0.24], [-0.02, 0.24]]), H1([[-0.14, 0], [0.14, 0], [0.12, 0.04], [-0.12, 0.04]])],
  cups: [S1([[-0.42, 0.02], [-0.18, 0.02], [-0.14, 0.22], [-0.46, 0.22]]), S1([[-0.02, 0.02], [0.22, 0.02], [0.26, 0.22], [-0.06, 0.22]]), H1(box(-0.5, 0.42, 1, 0.04)), S1([[-0.3, 0.46], [-0.1, 0.46], [-0.06, 0.63], [-0.34, 0.63]]), S1([[0.12, 0.46], [0.36, 0.46], [0.42, 0.58], [0.34, 0.7], [0.14, 0.7], [0.08, 0.58]])],
  gears: [S1(oval(-0.16, 0.36, 0.22, 0.22, 9)), S1(oval(0.2, 0.6, 0.15, 0.15, 7)), H1(box(-0.03, 0, 0.05, 0.3)), ['#d8a85a', oval(-0.16, 0.36, 0.08, 0.08, 8)], ['#d8a85a', oval(0.2, 0.6, 0.05, 0.05, 8)]],
  fish: [S1([[-0.4, 0.5], [-0.2, 0.62], [0.08, 0.6], [0.24, 0.5], [0.4, 0.62], [0.38, 0.38], [0.24, 0.46], [0.08, 0.38], [-0.2, 0.36]]), H1(box(-0.01, 0.6, 0.02, 0.45))],
  shirt: [S1([[-0.16, 0.2], [0.16, 0.2], [0.17, 0.56], [0.34, 0.46], [0.42, 0.58], [0.2, 0.8], [0.06, 0.84], [0, 0.79], [-0.06, 0.84], [-0.2, 0.8], [-0.42, 0.58], [-0.34, 0.46], [-0.17, 0.56]]), H1(box(-0.5, 0.86, 1, 0.025))],
  ship: [S1([[-0.36, 0.2], [-0.2, 0.06], [0.2, 0.06], [0.38, 0.24], [0.1, 0.19]]), H1(box(-0.015, 0.18, 0.03, 0.62)), S1([[0.03, 0.26], [0.3, 0.3], [0.05, 0.74]]), S1([[-0.04, 0.28], [-0.26, 0.31], [-0.04, 0.62]])],
}
const PEOPLE = ['smith', 'woman', 'sleeper']
/** The outline called `name` for a window: in metres, x is the window's middle, y its sill. In a house that stands the other way round letters are turned, so A B C reads A B C there as well. */
export function thing(name: string, x: number, y: number, w: number, h: number, mirrored = false): [string, V2[]][] {
  const o = OUTLINES[name] ?? OUTLINES.plant!, wide = name === 'curtain' || name === 'shelf', k = wide ? w : Math.min(w * 1.06, h * (PEOPLE.includes(name) ? 1.12 : 0.98)), up = name === 'curtain' || name === 'lamp' ? h - k * (name === 'lamp' ? 1.02 : h / w) : 0
  const turned = mirrored && name === 'letters', side = turned ? -1 : 1
  return o.map(([m, q]): [string, V2[]] => { const l = q.map(([a, b]): V2 => [clamp(x + a * k * side, x - w / 2 + 0.01, x + w / 2 - 0.01), clamp(y + up + b * (name === 'curtain' ? h : k), y, y + h - 0.02)]); return [m, turned ? l.reverse() : l] })
}
void coil; void bendy; void stuffed; void curve; void smooth; void ROOF; void HIGH; void LOW; void FLOOR_H; void turnX; void turnZ; void wave; void holds; void PAINT
