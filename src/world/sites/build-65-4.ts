// The Jukebox With an Undo: a music box as high as a house at the end of Ribbon Row. Every song is a steel disc, and a long song has a big one. They wait in the chest, come up
// through the slot when the program puts them on the board, stand in the rack in just that order, and roll over when the order changes. At the end two arms lift the first one
// up to the comb, and it plays. docs/research/real/jukebox.md has the photos, the numbers and how the real ones do it.
import { Group, type Mesh } from 'three'
import { noise } from '../../audio/noise'
import type { Json } from '../../engine/types'
import type { Kit } from '../kit'
import { Make } from '../make'
import { painted } from '../nights'
import type { Folk } from '../people'
import type { V3 } from '../pen'
import { bolt, lathe, rod } from '../fronts/tower/build'
import { loaf, wood, type WoodOpt } from '../fronts/tower/forms'
import { FACE } from '../fronts/tower/kit'
import { Lens, type Frame } from '../shot'
import { yawAt, type Lot } from '../strip'
import type { World } from '../world'
import { piece, type Act, type Kept, type SiteDef, type Thing } from './site'

/** the floor of the rack, and how far left and right a disc may stand in it */
const RACK = 1.52, SIDE = 1.72
/** where a disc plays, the window with what Vito types, where the machine's own words come out, its key, and the lantern on the roof */
const STAGE: V3 = [0, 4.0, -0.12], SHOWS: V3 = [-0.42, 2.92, 0.17], GRILLE: V3 = [1.28, 2.93, 0.18], KEY: V3 = [2.12, 3.5, -0.3], MAST: V3 = [0, 7.0, -0.25]
/** Vito, his keys, and how far a disc of so many seconds reaches: the longer it plays the more steel it needs, so its area goes with the time */
const VITO: V3 = [2.16, 0.15, 0.62], KEYS: V3 = [1.62, 1.08, 0.36], reach = (seconds: number): number => Math.max(0.2, Math.min(0.54, 0.0325 * Math.sqrt(Math.max(1, seconds))))
/** how fast the two arms lift a disc, and how fast they get out of its way when it falls back: it needs 0.65 s for the two metres, and they have to be down before it */
const UP = 4.2, DOWN = 11
const DEG = Math.PI / 180, INK = 0x2a1440

type Shape = ReturnType<typeof rod>
type List = { name: string; S: Shape }[]
const RULES: Record<string, string | [string, object]> = {
  case: ['#7a3a2a planks', { ink: 1.6, wear: 0.45, lines: 0.5 }], side: ['#5c2a24 planks', { ink: 1.5, wear: 0.4, lines: 0.5 }], panel: ['#96502f plank', { ink: 1.4, wear: 0.4, lines: 0.5 }], post: ['#8a4630 plank', { ink: 1.5, wear: 0.4, lines: 0.45 }],
  crest: ['#6a2f35 plank', { ink: 1.6, wear: 0.3, lines: 0.35 }], velvet: ['#3d2247 cloth', { ink: 0, wear: 0.15, lines: 0.12 }], stone: ['#87785c stone', { ink: 1.6, wear: 0.5, lines: 0.55 }], gold: ['brass skin', { wear: 0.25, lines: 0.3, ink: 1.2 }],
  brass: ['brass metal', { wear: 0.25, lines: 0.4 }], iron: ['iron metal', { wear: 0.4, lines: 0.4 }], bed: ['#a87a35 skin', { wear: 0.35, lines: 0.35, ink: 1.4 }], steel: ['#a9b1c0 skin', { wear: 0.3, lines: 0.4, ink: 1.5 }], hole: ['#2a2140 plain', { ink: 0 }],
  tooth: ['#c6ccd6 skin', { wear: 0.15, lines: 0.1, ink: 1 }], dark: ['#1d1430 plain', { ink: 0 }], plate: ['#f6e6c0 skin', { wear: 0.3, lines: 0.1, ink: 1.3 }], glass: ['glass skin', { lines: 0 }], cap: ['#f0dfb8 skin', { wear: 0.2, lines: 0.06, ink: 1.1 }],
  la: ['#d2503f skin', { ink: 1.2, lines: 0.1 }], lb: ['mustard skin', { ink: 1.2, lines: 0.1 }], lc: ['#2f8f7c skin', { ink: 1.2, lines: 0.1 }], ld: ['#c46a8e skin', { ink: 1.2, lines: 0.1 }], le: ['#5b86c4 skin', { ink: 1.2, lines: 0.1 }], lf: ['#d98a3c skin', { ink: 1.2, lines: 0.1 }],
}
const bar = (a: V3, b: V3, w: number, d: number, face: V3 = [0, 0, 1], o: WoodOpt = {}): Shape => wood([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], b], w, d, face, { seed: a.join() + b.join(), n: 2, edge: 0.02, crooked: 0.008, chip: 0.015, ...o })
const cut = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, round = 0.012): Shape => loaf(FACE, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, round)
const disc = (x: number, y: number, r: number, z0: number, z1: number, round = 0.012, n = 24): Shape => loaf(FACE, Array.from({ length: n }, (_, q): [number, number] => { const a = (q / n) * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r] }), z0, z1, Math.min(round, r * 0.4))
const ring = (x: number, y: number, z: number, r: number, thick: number, n = 24): Shape => rod(Array.from({ length: n + 1 }, (_, q): V3 => { const a = (q / n) * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r, z] }), thick, 7, { end: [false, false] })

function draw(k: Kit): void {
  if (!k.p.paint) return
  const m = new Make(k.p, 74), list: List = [], add = (name: string, S: Shape): void => { list.push({ name, S }) }
  m.stone(-2.62, -0.4, -1.8, 2.62, 0.15, 0.86); m.stone(-2.34, 0.1, -1.8, 2.34, 0.3, 0.42)
  // the chest where the discs wait: three doors with a raised field each, a moulding over them, and feet
  add('case-front', cut(-2.04, 0.38, 2.04, 1.44, -0.86, 0.12, 0.03)); for (const s of [-1, 1]) add('side-foot', cut(Math.min(s * 2.12, s * 1.72), 0.26, Math.max(s * 2.12, s * 1.72), 0.46, -0.5, 0.2, 0.03))
  for (const x of [-1.3, 0, 1.3]) { add('panel', cut(x - 0.56, 0.52, x + 0.56, 1.28, 0.11, 0.155, 0.02)); add('case-field', cut(x - 0.4, 0.66, x + 0.4, 1.14, 0.15, 0.185, 0.03)); add('gold-ring', ring(x, 0.9, 0.2, 0.075, 0.014, 14)); add('gold-plate', bolt([x, 0.97, 0.185], [0, 0, 1], 0.035, 0.014, 12)) }
  add('panel-edge', bar([-2.12, 1.46, -0.02], [2.12, 1.46, -0.02], 0.1, 0.42)); for (let i = 0; i < 17; i++) add('gold-bead', bolt([-1.92 + i * 0.24, 1.46, 0.19], [0, 0, 1], 0.026, 0.014, 8))
  // the rack: velvet behind it, a rail in front and one behind, and between them the slot they come up through
  add('velvet', cut(-1.94, 1.4, 1.94, 4.98, -0.92, -0.88, 0.004)); for (const s of [-1, 1]) add('side-wall', cut(Math.min(s * 2.04, s * 1.9), 1.44, Math.max(s * 2.04, s * 1.9), 5.0, -0.9, 0.0, 0.02))
  add('post-rail', bar([-1.9, 1.53, 0.02], [1.9, 1.53, 0.02], 0.07, 0.09)); add('post-rail', bar([-1.9, 1.5, -0.72], [1.9, 1.5, -0.72], 0.06, 0.12)); for (let i = 0; i < 24; i++) add('gold-pin', bolt([-1.8 + i * 0.1565, 1.585, 0.02], [0, 1, 0], 0.013, 0.05, 6))
  // four turned columns that carry it: fat, thin, fat
  for (const s of [-1, 1]) {
    add('post', lathe([[0.19, 1.5], [0.2, 1.58], [0.12, 1.66], [0.16, 1.8], [0.17, 1.98], [0.1, 2.24], [0.09, 2.36], [0.15, 2.5], [0.16, 2.6], [0.1, 2.7], [0.19, 2.76]], 14, 0, s * 1.95, 0.1)); add('gold-roll', lathe([[0.125, 1.64], [0.14, 1.67], [0.125, 1.7]], 14, 0, s * 1.95, 0.1))
    add('post', lathe([[0.19, 3.1], [0.2, 3.16], [0.12, 3.24], [0.15, 3.42], [0.17, 3.7], [0.11, 4.1], [0.09, 4.3], [0.15, 4.5], [0.17, 4.62], [0.11, 4.76], [0.2, 4.92]], 14, 0, s * 1.95, 0.1)); add('gold-roll', lathe([[0.125, 3.22], [0.14, 3.25], [0.125, 3.28]], 14, 0, s * 1.95, 0.1)); add('gold-roll', lathe([[0.112, 4.74], [0.13, 4.77], [0.112, 4.8]], 14, 0, s * 1.95, 0.1))
  }
  // the beam across its middle: the window that shows what somebody types, and the grille it talks through
  add('case-beam', cut(-2.16, 2.74, 2.16, 3.12, 0.02, 0.15, 0.03)); { const [x, y, z] = SHOWS; add('gold-frame', cut(x - 0.98, y - 0.15, x + 0.98, y + 0.15, 0.14, z + 0.012, 0.014)); add('dark', cut(x - 0.94, y - 0.112, x + 0.94, y + 0.112, z, z + 0.016, 0.004)); add('plate', cut(x - 0.92, y - 0.098, x + 0.92, y + 0.098, z + 0.004, z + 0.02, 0.004)) }
  { const [x, y, z] = GRILLE; add('gold-ring', ring(x, y, z - 0.01, 0.135, 0.022, 20)); add('dark', disc(x, y, 0.13, z - 0.03, z - 0.012, 0.002)); for (const q of [-0.075, -0.025, 0.025, 0.075]) { const w = Math.sqrt(0.0165 - q * q); add('gold-slat', cut(x - w, y + q - 0.011, x + w, y + q + 0.011, z - 0.014, z + 0.004, 0.004)) } }
  // the music: a round bed of brass, the comb with the low teeth long and the high ones short, and the pin a disc sits on
  { const [x, y] = STAGE; add('bed', disc(x, y, 0.84, -0.66, -0.6, 0.02, 36)); add('gold-ring', ring(x, y, -0.6, 0.85, 0.026, 36)); add('iron-block', cut(x - 0.8, y - 0.42, x - 0.66, y + 0.42, -0.6, -0.5, 0.012))
    for (let i = 0; i < 15; i++) { const v = y - 0.38 + i * 0.0543; add('tooth', cut(x - 0.68, v - 0.019, x - 0.2 - i * 0.021, v + 0.019, -0.52, -0.5, 0.004)) } add('gold-pin', bolt([x, y, -0.6], [0, 0, 1], 0.045, 0.36, 12))
    for (const [u, v] of [[-1, 1], [1, 1], [-1, -1], [1, -1]] as const) { const X = 1.9 * u, Y = v > 0 ? 4.98 : 3.12, A = 0.78, B = v > 0 ? 0.7 : 0.4; add('gold-corner', loaf(FACE, ([[X, Y], [X - A * u, Y], [X - A * 0.56 * u, Y - B * 0.2 * v], [X - A * 0.24 * u, Y - B * 0.52 * v], [X, Y - B * v]] as [number, number][]).sort((p, q) => Math.atan2(p[1] - (Y - B * 0.3 * v), p[0] - (X - A * 0.3 * u)) - Math.atan2(q[1] - (Y - B * 0.3 * v), q[0] - (X - A * 0.3 * u))), -0.02, 0.015, 0.008)) } }
  // the roof: a moulding, the carved crest with its name, a knob left and right, and the lantern that waits for the flame
  add('side-roof', cut(-2.1, 4.96, 2.1, 5.06, -0.92, 0.12, 0.02)); add('case-roof', bar([-2.34, 5.13, -0.32], [2.34, 5.13, -0.32], 0.16, 1.24)); add('gold-line', bar([-2.3, 5.035, 0.26], [2.3, 5.035, 0.26], 0.03, 0.03))
  add('crest', loaf(FACE, [[-1.62, 5.2], [1.62, 5.2], [1.56, 5.72], [1.3, 5.82], [0.78, 5.8], [0.42, 6.02], [0, 6.12], [-0.42, 6.02], [-0.78, 5.8], [-1.3, 5.82], [-1.56, 5.72]], -0.14, 0.04, 0.03)); for (const s of [-1, 1]) { add('gold-curl', ring(s * 1.3, 5.7, 0.05, 0.055, 0.014, 12)); add('post-knob', lathe([[0.1, 5.2], [0.12, 5.26], [0.06, 5.34], [0.12, 5.46], [0.13, 5.54], [0.07, 5.64], [0.03, 5.72], [0, 5.74]], 12, 0, s * 2.05, 0.05)) }
  { const [x, y, z] = MAST; add('post-foot', lathe([[0.36, 5.86], [0.36, 6.08], [0.29, 6.14], [0.18, 6.22], [0.17, 6.31], [0.25, 6.38], [0.25, 6.43]], 14, 0, x, z, { capTop: true })); add('gold-ring', lathe([[0.185, 6.235], [0.205, 6.265], [0.18, 6.295]], 14, 0, x, z)); add('iron-stem', lathe([[0.09, 6.4], [0.07, y - 0.42]], 8, 0, x, z)); add('brass-crown', lathe([[0.27, y - 0.44], [0.3, y - 0.36], [0.2, y - 0.28], [0.2, y - 0.22]], 12, 0, x, z, { capTop: true, capBottom: true })); add('glass', lathe([[0.17, y - 0.22], [0.22, y - 0.06], [0.22, y + 0.12], [0.17, y + 0.24]], 12, 0, x, z)); add('brass-hood', lathe([[0.28, y + 0.22], [0.24, y + 0.3], [0.09, y + 0.42], [0.05, y + 0.5], [0, y + 0.51]], 12, 0, x, z, { capBottom: true })) }
  // two shades that look down on the name, and a globe in front of each column
  for (const s of [-1, 1]) {
    const u = s * 1.0; add('brass-arm', rod([[u, 5.86, 0.02], [u, 6.06, 0.2], [u, 6.1, 0.42], [u, 6.0, 0.56]], 0.018, 7)); add('brass-shade', lathe([[0.03, 6.03], [0.055, 6.01], [0.145, 5.91], [0.15, 5.885]], 12, 0, u, 0.57, { capTop: true })); add('glass', lathe([[0.05, 5.86], [0.07, 5.9], [0.035, 5.96]], 8, 0, u, 0.57, { capBottom: true }))
    const x = s * 1.95; add('brass-arm', rod([[x, 3.36, 0.24], [x, 3.3, 0.36], [x, 3.34, 0.47], [x, 3.44, 0.5]], 0.02, 7)); add('brass-cup', lathe([[0.03, 3.43], [0.07, 3.46], [0.105, 3.52], [0.11, 3.55]], 12, 0, x, 0.5, { capBottom: true })); add('glass', lathe([[0.085, 3.53], [0.13, 3.61], [0.14, 3.69], [0.11, 3.78], [0.05, 3.83]], 12, 0, x, 0.5)); add('brass-cap', lathe([[0.07, 3.81], [0.045, 3.86], [0.015, 3.9], [0, 3.93]], 10, 0, x, 0.5))
  }
  // Vito's keys: a slanted board on a bracket, three rows of round caps
  { const [x, y, z] = KEYS; add('iron-bracket', rod([[x, 0.72, 0.16], [x, 0.8, 0.3], [x, y - 0.06, z + 0.02]], 0.028, 7)); add('post-board', bar([x - 0.34, y, z], [x + 0.34, y, z], 0.3, 0.05, [0, 0.82, 0.57]))
    for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) add('cap', bolt([x - 0.26 + i * 0.072 + r * 0.012, y + 0.07 - r * 0.052, z - 0.052 + r * 0.075], [0, 0.82, 0.57], 0.025, 0.026, 8)) }
  m.pieces(list, RULES)
  m.under(0, 0, 0, 5.4, 2.4); m.under(0, 0.3, 0.1, 4.4, 0.9); m.foot('moss', [-2.62, 0, 0.87], [-1.5, 0, 0.87]); m.foot('dirt', [1.4, 0, 0.87], [2.62, 0, 0.87])
  k.lamp(...MAST, 5.2, 1.2); m.glow(...MAST, 0.6); for (const s of [-1, 1]) { k.lamp(s * 1.95, 3.68, 0.66, 3.7, 0.8); m.glow(s * 1.95, 3.68, 0.5, 0.32); m.glow(s * 1.0, 5.88, 0.57, 0.2) } k.lamp(0, 2.5, 2.7, 4.8, 0); k.lamp(0, 5.5, 2.1, 4.2, 0)
  k.n.veils.push(...m.veils)
  k.words(0, 5.36, 0.05, 'DA CAPO', 0.32, { mat: 'bone', dark: 'cloth' })
}

/** goes after a place and stops there */
class Glide {
  v = 0
  constructor(public y: number, public want = y, public w = 9, private damp = 1) {}
  update(dt: number): void { for (let t = Math.min(dt, 0.1); t > 0; t -= 1 / 120) { const h = Math.min(t, 1 / 120); this.v += (this.w * this.w * (this.want - this.y) - 2 * this.damp * this.w * this.v) * h; this.y += this.v * h } }
  now(y: number): void { this.y = this.want = y; this.v = 0 }
}

/** One song: a disc that stands on its edge, and on its pin a badge with its first letter. The badge is heavier below, so the letter stays upright while the disc rolls. */
interface Song {
  name: string; seconds: number; r: number; mesh: Group; steel: Mesh; badge: Group
  /** along the rack, how far back it stands, and how far it has come up out of the chest, 0 to 1 */ x: Glide; deep: Glide; up: Glide
  slot: number; used: boolean; hum: number; hop: number; spin: number
}

const ROW = /^\D*?(\d+)\b[^\d:]*?(\d+):(\d\d)(?!\d)(.*)$/
const plain = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

class Jukebox implements Thing {
  readonly mesh = new Group()
  readonly you = -0.75
  readonly owner: V3 = [-2.16, 0, 1.06]
  readonly top: V3 = MAST
  readonly voice = 'moth' as const
  readonly plays = [{ name: 'songs', label: 'Put other songs in', x: 2.6 }]
  private place = new Group(); private unit!: Mesh; private badges: Mesh[] = []; private songs: Song[] = []; private arms: Group[] = []; private lever!: Group; private key!: Group; private vito!: Folk
  private typed: Mesh | null = null; private shown = ''
  /** what was typed last, and the word before it: after `find` only some of the rows come, and nobody has to leave */
  private said: string[] = []; private rows = 0; private known: Record<string, number> = {}
  private lift = new Glide(0, 0, UP); private press = new Glide(62, 62, 9, 0.8); private wind = new Glide(0, 0, 4); private tap = 0
  /** the disc up at the comb: rolls to the middle, goes up, plays its notes, falls back */
  private act: { song: Song; phase: 'roll' | 'rise' | 'play' | 'fall'; t: number; n: number; y: number; v: number } | null = null
  constructor(private w: World, private l: Lot, private i: number) { this.place.position.set(...w.out(l, 0, 0, 0)); this.place.rotation.y = yawAt(l.s); this.mesh.add(this.place) }

  *rise(): Generator<void, this> {
    const { w, i } = this, make = (seed: number, list: List, zone = i): Mesh => piece(w, zone, seed, m => m.pieces(list, RULES))
    // one disc for all of them, a metre from the middle to its edge: three rings of slots, and square holes for the cogwheel all round
    const steel: List = [{ name: 'steel', S: disc(0, 0, 1, -0.03, 0.03, 0.02, 44) }], slot = (r: number, a: number, long: number, wide: number): void => { const c = Math.cos(a), s = Math.sin(a), at = (u: number, v: number): [number, number] => [c * (r + v) - s * u, s * (r + v) + c * u]; steel.push({ name: 'hole', S: loaf(FACE, [at(-long, -wide), at(long, -wide), at(long, wide), at(-long, wide)], 0.024, 0.036, 0.002) }) }
    for (const [r, n, skip] of [[0.52, 11, 4], [0.66, 15, 5], [0.79, 19, 7]] as const) for (let q = 0; q < n; q++) if ((q * 7) % n >= n / skip) slot(r, (q / n) * Math.PI * 2 + r * 5, 0.062, 0.018)
    for (let q = 0; q < 30; q++) slot(0.915, (q / 30) * Math.PI * 2, 0.022, 0.022)
    this.unit = make(3, steel); yield
    for (const [q, name] of ['la', 'lb', 'lc', 'ld', 'le', 'lf'].entries()) { this.badges.push(make(11 + q, [{ name, S: disc(0, 0, 0.142, 0, 0.03, 0.01, 20) }, { name: 'gold-ring', S: ring(0, 0, 0.026, 0.142, 0.012, 20) }])); if (q % 2) yield }
    // two arms with a felt fork, a lever that presses the disc down, and the key that winds the spring
    const arm = make(20, [{ name: 'iron-arm', S: cut(-0.03, -2.3, 0.03, 0, -0.02, 0.02) }, { name: 'velvet', S: cut(-0.07, -0.02, 0.07, 0.035, -0.05, 0.05) }]); for (const s of [-1, 1]) { const g = new Group(), mesh = s < 0 ? arm : arm.clone(); g.position.x = s * 0.17; g.add(mesh); this.place.add(g); this.arms.push(g) } yield
    this.lever = new Group(); this.lever.position.set(STAGE[0] + 0.98, STAGE[1], 0.0); this.lever.add(make(21, [{ name: 'brass-lever', S: rod([[0, 0, 0], [-0.4, 0.015, 0.02], [-0.79, 0, 0.0]], 0.03, 7) }, { name: 'brass-knob', S: bolt([0, 0, -0.06], [0, 0, 1], 0.075, 0.12, 12) }, ...[-0.42, -0.58, -0.74].map(x => ({ name: 'tooth-roll', S: bolt([x, 0, -0.05], [0, 0, 1], 0.045, 0.05, 10) }))])); this.place.add(this.lever)
    this.key = new Group(); this.key.position.set(...KEY); this.key.add(make(22, [{ name: 'brass-stem', S: rod([[-0.1, 0, 0], [0.16, 0, 0]], 0.03, 8) }, ...[-1, 1].map(s => ({ name: 'brass-wing', S: rod(Array.from({ length: 15 }, (_, q): V3 => { const a = (q / 14) * Math.PI * 2; return [0.19, s * (0.13 - Math.cos(a) * 0.12), Math.sin(a) * 0.09] }), 0.024, 7) }))])); this.place.add(this.key); yield
    this.vito = w.person({ build: 'tall', head: 'short' }, 41); this.vito.zone = i; w.stand(this.vito, this.l, ...VITO); yield
    return this
  }
  lens(f: Frame): Lens {
    const turn = -4 * DEG, m = Math.min(f.h * 0.114, (f.x1 - f.x0) / 5.7), far = new Lens([0, 0, 0], turn, f.w, f.h), d = far.f / m, side = ((f.x0 + f.x1) / 2 - f.w / 2) / m - 0.1, up = (f.floor + f.h * 0.015 - f.h / 2) / m
    return new Lens([-far.out[0] * d - far.right[0] * side, up, 0.4 - far.out[1] * d - far.right[1] * side], turn, f.w, f.h)
  }
  private out(p: V3): V3 { return this.w.out(this.l, ...p) }

  /** The list of tonight: only how long each song is, for a program that says that wrong. Nothing stands in the rack before the program puts it there. */
  night(values: Record<string, Json>, now = false): void {
    const list = Array.isArray(values.songs) ? values.songs : []; this.known = {}
    for (const s of list) { const p = (s as { '()'?: Json[] } | null)?.['()']; if (Array.isArray(p)) this.known[plain(String(p[0]))] = Number(p[1]) || 60 }
    if (now) { for (const s of this.songs) s.mesh.removeFromParent(); this.songs = []; this.act = null; this.lift.now(0); this.press.now(62) }
  }
  /** a new evening: whatever plays falls back, and all of them go down into the chest */
  async begin(o: Act): Promise<void> {
    this.said = []; this.rows = 0; this.write(''); if (this.act && this.act.phase !== 'fall') this.drop()
    if (!this.songs.length) return
    for (let q = 0; q < 30 && this.act; q++) await o.rest(0.05)
    for (const s of this.songs) s.up.want = 0
    noise('floor', { at: this.out([0, 1.4, 0]), force: 0.5 }); await o.rest(0.4)
  }
  async asked(reply: string, o: Act): Promise<void> {
    this.settle(); this.said = [...this.said, plain(reply)].slice(-2)
    const text = reply.trim().slice(0, 12) || ' '
    for (let q = 1; q <= text.length; q++) { this.write(text.slice(0, q)); this.tap = 1; noise('key', { at: this.out(KEYS), force: 0.6 }); await o.rest(0.055) }
    if (this.said.at(-1) === 'undo') { this.wind.want -= 1; noise('tooth', { at: this.out(KEY), force: 0.8 }) }
    await o.rest(0.24)
  }
  async line(text: string, _n: number, o: Act): Promise<void> {
    const m = ROW.exec(text); o.say(text)
    if (m) {
      const place = Number(m[1]), seconds = Number(m[2]) * 60 + Number(m[3]), rest = m[4]!, name = rest.replace(/\*/g, '').trim() || '?'
      // after `find` they only lift their heads where they stand
      if (this.said[0] === 'find') { const s = this.songs.find(q => q.slot === place - 1 && q.up.want); if (s) s.hop = 1; noise('peg', { at: this.out([0, 2, 0]), force: 0.6 }); await o.rest(0.26); return }
      if (place <= this.rows) this.settle()
      if (!this.rows) for (const s of this.songs) s.used = false
      const id = plain(name), s = this.songs.find(q => !q.used && plain(q.name) === id && q.seconds === seconds) ?? this.songs.find(q => !q.used && plain(q.name) === id) ?? this.fresh(name, seconds, place - 1)
      s.used = true; s.slot = place - 1; this.rows = place; this.array()
      if (!s.up.want) { s.x.now(s.x.want); s.deep.now(s.slot * 0.034); s.up.want = 1 }
      if (rest.includes('*')) s.hum = 1.1
      noise('link', { at: this.out([s.x.want, RACK, 0]), force: 0.55 }); await o.rest(0.2); return
    }
    this.settle()
    if (/not here/i.test(text)) { this.lift.w = UP * 2; this.lift.want = 0.4; noise('slap', { at: this.out([0, 2, 0]), force: 0.6 }); await o.rest(0.34); this.lift.want = 0; await o.rest(0.34); return } // both arms come up, and there is nothing between them
    if (/\d+:\d\d/.test(text)) { this.wind.want += 1; noise('tooth', { at: this.out(KEY), force: 0.7 }); await o.rest(0.36); return } // so long the spring has to last
    this.press.want = 44; noise('peg', { at: this.out([0.9, 4, 0]), force: 0.6 }); await o.rest(0.12); this.press.want = 62; await o.rest(0.3) // it shakes its lever at him
  }
  async end(o: Act): Promise<void> {
    this.settle(); const s = this.songs.filter(q => q.up.want).sort((a, b) => a.slot - b.slot)[0]
    if (s && !this.act) this.act = { song: s, phase: 'roll', t: 0, n: 0, y: 0, v: 0 } // (it plays on while the other nights are tried)
    await o.rest(0.3)
  }
  readonly stays = true

  private fresh(name: string, seconds: number, slot: number): Song {
    const code = [...plain(name)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), r = reach(seconds || this.known[plain(name)] || 60), mesh = new Group(), steel = this.unit.clone(), badge = new Group()
    steel.scale.set(r, r, 0.5); badge.add(this.badges[code % this.badges.length]!.clone()); const letter = painted(this.w, [{ text: (name[0] ?? '?').toUpperCase(), x: 0, y: -0.07, size: 0.2, ink: INK }], 'sign'); letter.position.z = 0.034; badge.add(letter)
    mesh.add(steel, badge); mesh.visible = false; this.place.add(mesh)
    const s: Song = { name, seconds, r, mesh, steel, badge, x: new Glide(0, 0, 5.2), deep: new Glide(0, 0, 9), up: new Glide(0, 0, 7.5), slot, used: true, hum: 0, hop: 0, spin: (code % 60) * 6 * DEG }
    this.songs.push(s); return s
  }
  /** Everybody to their place: as far apart as there is room for. */
  private array(): void {
    const n = Math.max(this.rows, ...this.songs.filter(s => s.up.want || s.used).map(s => s.slot + 1)), step = Math.min(0.9, (SIDE * 2) / Math.max(1, n))
    for (const s of this.songs) s.x.want = (s.slot - (n - 1) / 2) * step
  }
  /** The list has been said to its end. Who wasn't in it goes down into the chest. */
  private settle(): void {
    if (!this.rows) return
    this.rows = 0; let gone = false
    for (const s of this.songs) if (!s.used && s.up.want) { s.up.want = 0; gone = true }
    if (gone) noise('floor', { at: this.out([0, 1.4, 0]), force: 0.6 })
    for (const s of this.songs) if (!s.used) s.slot = -1
    const n = this.songs.filter(s => s.used).length, step = Math.min(0.9, (SIDE * 2) / Math.max(1, n)); for (const s of this.songs) if (s.used) s.x.want = (s.slot - (n - 1) / 2) * step
  }
  private drop(): void { const a = this.act; if (!a) return; if (a.phase === 'roll') { this.act = null; return } a.phase = 'fall'; a.v = 0; this.press.want = 62; this.lift.want = 0; this.lift.w = DOWN }
  /** what somebody types, in the window */
  private write(text: string): void {
    if (text === this.shown) return
    this.shown = text; if (this.typed) { this.typed.removeFromParent(); this.typed.geometry.dispose(); this.typed = null }
    if (text.trim()) { this.typed = painted(this.w, [{ text, x: 0, y: -0.052, size: Math.min(0.17, 1.72 / (text.length * 0.6)), ink: INK }], 'code'); this.typed.position.set(SHOWS[0], SHOWS[1], SHOWS[2] + 0.026); this.place.add(this.typed) }
  }
  mouth(): V3 { return this.out(GRILLE) }
  keep(): Kept[] { return [[this.out(SHOWS), 1.0, 0.18, 0.18], [this.out([VITO[0], VITO[1] + 1.62, VITO[2]]), 0.24, 0.3, 0.3], [this.out([0, 2.05, 0]), 1.85, 0.6, 0.55, 420], ...(this.act ? [[this.out(STAGE), 0.6, 0.6, 0.6, 300] as Kept] : [])] }
  update(dt: number, o: { clock: number }): void {
    const a = this.act, h = Math.min(dt, 0.05); this.lift.update(dt); this.press.update(dt); this.wind.update(dt); this.tap = Math.max(0, this.tap - dt * 7)
    for (const s of this.songs) {
      s.deep.want = Math.max(0, s.slot) * 0.034; s.x.update(dt); s.deep.update(dt); s.up.update(dt); s.hum = Math.max(0, s.hum - dt); s.hop = Math.max(0, s.hop - dt * 1.9)
      const up = Math.max(0, Math.min(1.02, s.up.y)); if (a?.song === s) continue
      s.mesh.visible = up > 0.01; s.mesh.position.set(s.x.y + Math.sin(o.clock * 95) * 0.012 * Math.min(1, s.hum * 2), RACK + s.r - (1 - up) * (s.r * 2 + 0.1) + Math.sin(s.hop * Math.PI) * 0.11, -0.16 - s.deep.y); s.badge.position.z = 0.03 + s.deep.y + (s.x.v > 0 ? 0.09 : 0.045) * Math.min(1, Math.abs(s.x.v) / 0.6) /* every badge sits on a pin of its own length, so all of them stand in one row and none is hidden by the disc before it. Two that roll past each other keep theirs apart */; s.steel.rotation.z = s.spin - s.x.y / s.r
    }
    // a song that has sunk into the chest is not there any more
    for (const s of this.songs.filter(q => !q.up.want && q.up.y < 0.004 && q !== a?.song)) s.mesh.removeFromParent()
    this.songs = this.songs.filter(q => q.up.want || q.up.y >= 0.004 || q === a?.song)
    if (a) this.plays1(a, h)
    // the forks wait under the rail, and where there is a disc they are always right below it
    const high = STAGE[1] - RACK - (a ? a.song.r : 0.3), fork = RACK - 0.03 - 0.1 * (1 - Math.min(1, this.lift.y * 8)) + this.lift.y * high; for (const g of this.arms) { g.position.y = fork; g.position.z = -0.1; g.visible = this.lift.y > 0.012 }
    this.lever.rotation.z = -this.press.y * DEG; this.key.rotation.x = this.wind.y * Math.PI * 2
    const f = this.vito, w = this.w; w.stand(f, this.l, ...VITO); f.yaw = yawAt(this.l.s) - 1.35; f.handle.set(...this.out([KEYS[0] + 0.14, KEYS[1] + 0.06 - this.tap * 0.045, KEYS[2] + 0.08])); f.pose = this.act?.phase === 'play' ? 'dance' : this.tap > 0 || this.said.length ? 'crank' : 'idle'; f.look = null
  }
  /** The first disc of the rack comes up to the comb, plays its name, and falls back: up it is lifted, down it only falls. */
  private plays1(a: NonNullable<Jukebox['act']>, h: number): void {
    const s = a.song, rest = RACK + s.r, high = STAGE[1] - rest; a.t += h
    if (a.phase === 'roll') { const go = Math.min(1, a.t / 0.8), e = go * go * (3 - 2 * go), x = s.x.y * (1 - e); s.badge.position.z = 0.03; s.mesh.position.set(x, rest, STAGE[2] + 0.06 - (0.1 + s.deep.y) * (1 - e) ** 4); s.steel.rotation.z = s.spin - x / s.r; s.mesh.visible = true; if (go === 1) { a.phase = 'rise'; a.t = 0; this.lift.want = 1; this.lift.w = UP; noise('lift', { at: this.out([0, 2.4, 0]), force: 0.6 }) } return }
    if (a.phase === 'rise') { a.y = Math.max(0, this.lift.y) * high; if (this.lift.y > 0.985) { a.phase = 'play'; a.t = 0; this.press.want = 0; noise('dock', { at: this.out(STAGE), force: 0.6 }) } }
    else if (a.phase === 'play') {
      const tune = [...plain(s.name)].slice(0, 12); s.steel.rotation.z -= h * 0.9; const n = Math.floor((a.t - 0.35) / 0.29)
      while (a.n <= n && a.n < tune.length) { const c = tune[a.n++]!; if (c.trim()) noise('note', { n: ((c.charCodeAt(0) * 5) % 8) + 1, at: this.out(STAGE), force: 0.8 }) }
      if (n > tune.length + 2) this.drop()
    } else {
      a.v -= 9.81 * h; a.y += a.v * h
      if (a.y <= 0) { a.y = 0; if (a.v < -1.2) { noise('dock', { at: this.out([0, RACK, 0]), force: 1 }); a.v *= -0.2 } else { this.act = null; s.x.y = 0; s.x.v = 0; s.deep.y = -0.1; s.spin = s.steel.rotation.z % (Math.PI * 2) } }
    }
    s.mesh.position.set(0, rest + a.y, STAGE[2] + 0.06)
  }
  keeper(o: Folk, a: { near: boolean; writing: boolean; level: number }): void {
    const w = this.w, l = this.l; w.stand(o, l, ...this.owner)
    const to = yawAt(l.s) + (a.writing ? (o.pose === 'talk' ? 0.6 : 1.0) : a.near ? 0.45 : 0.9); o.yaw += Math.atan2(Math.sin(to - o.yaw), Math.cos(to - o.yaw)) * 0.14
    if (o.pose !== 'talk') o.pose = this.act?.phase === 'play' ? 'dance' : a.near ? (a.writing ? 'idle' : a.level >= 5 ? 'wave' : 'beckon') : 'idle'
    o.look = a.near && !a.writing ? w.kid.light : null
  }
  dispose(): void { this.write(''); for (const s of this.songs) s.mesh.removeFromParent(); if (this.w.folk.includes(this.vito)) this.w.goodbye(this.vito); this.mesh.removeFromParent() }
}
export default {
  who: { build: 'round', head: 'curls', extra: 'shawl' },
  draw,
  make: (w, l, i) => new Jukebox(w, l, i).rise(),
} satisfies SiteDef
