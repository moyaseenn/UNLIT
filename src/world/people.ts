/**
 * Everybody who lives in the Six Wicks. A person is built once from a few words
 * (how they are built, what is on their head, what they carry) and then moves by
 * itself: every pose only says where hands, feet, head and face would like to be,
 * and springs take them there, so people breathe, blink, look at you and never snap.
 */
import { Matrix4, Mesh, Vector3, type PerspectiveCamera, type RawShaderMaterial } from 'three'
import type { OwnerLook } from '../content/town'
import type { Ink } from '../render/ink'
import { PAINT, PLAIN } from '../render/paint/names'
import { Bones, limb } from './bones'
import { DARK, Dressed, nextNumbers, PART, RoundPen, type Piece } from './dressed'
import { PAT } from './palette'
import { arc, bez, Pen, rng, Sink, type V2, type V3 } from './pen'
import type { Mood } from './life/face'
import { add, dot, long, put, sub, unit, type Bone } from './life/flesh'
import { fit } from './life/person/frame'
import { BONE, type Reach } from './life/person/person'
import { Pet } from './life/town/pet'
import { chatter, paintedAs, Somebody, type Free, type Grip } from './life/town/somebody'
import { Stance, type Stand } from './life/town/stance'
import type { Tool } from './life/town/tools'
import { FACADE, TAU, yawAt } from './strip'

interface Shape { leg: number; hip: number; torso: number; waist: number; chest: number; shoulder: number; head: number; arm: number; limb: number; stoop: number }
const BUILD: Record<OwnerLook['build'], Shape> = {
  small: { leg: 0.44, hip: 0.14, torso: 0.52, waist: 0.15, chest: 0.165, shoulder: 0.165, head: 0.172, arm: 0.46, limb: 0.045, stoop: 0 },
  tall: { leg: 0.66, hip: 0.14, torso: 0.72, waist: 0.15, chest: 0.18, shoulder: 0.195, head: 0.166, arm: 0.64, limb: 0.046, stoop: 0.04 },
  round: { leg: 0.34, hip: 0.27, torso: 0.66, waist: 0.38, chest: 0.3, shoulder: 0.27, head: 0.182, arm: 0.48, limb: 0.066, stoop: -0.04 },
  broad: { leg: 0.46, hip: 0.2, torso: 0.66, waist: 0.26, chest: 0.32, shoulder: 0.33, head: 0.176, arm: 0.58, limb: 0.072, stoop: 0.03 },
  child: { leg: 0.3, hip: 0.11, torso: 0.38, waist: 0.135, chest: 0.13, shoulder: 0.125, head: 0.176, arm: 0.34, limb: 0.04, stoop: 0 },
  old: { leg: 0.4, hip: 0.16, torso: 0.52, waist: 0.2, chest: 0.19, shoulder: 0.175, head: 0.17, arm: 0.47, limb: 0.046, stoop: 0.24 },
}
const B = { root: 0, hips: 1, chest: 2, head: 3, eyes: 4, browL: 5, browR: 6, smile: 7, open: 8, oh: 9, flat: 10, armL: 11, foreL: 12, armR: 13, foreR: 14, legL: 15, shinL: 16, footL: 17, legR: 18, shinR: 19, footR: 20, skirt: 21, bob: 22, prop: 23, friend: 24 } as const
export const BONES = 25
/** What hangs on each bone, unless a piece says otherwise: which part of them it is, how its dark side is painted, how fat its line is. */
type Kind = [part: number, dark: number, line: number]
const TRUNK: Kind = [PART.trunk, DARK.cloth, 5], FACE: Kind = [PART.head, DARK.never, 0], LEFT: Kind = [PART.legL, DARK.limb, 4], RIGHT: Kind = [PART.legR, DARK.limb, 4], THING: Kind = [PART.thing, DARK.small, 3]
const KIND: Record<number, Kind> = {
  [B.root]: TRUNK, [B.hips]: TRUNK, [B.chest]: TRUNK, [B.skirt]: TRUNK, [B.head]: [PART.head, DARK.never, 4], [B.bob]: [PART.hair, DARK.calm, 4],
  [B.eyes]: FACE, [B.browL]: FACE, [B.browR]: FACE, [B.smile]: FACE, [B.open]: FACE, [B.oh]: FACE, [B.flat]: FACE,
  [B.armL]: [PART.armL, DARK.limb, 4], [B.foreL]: [PART.armL, DARK.limb, 4], [B.armR]: [PART.armR, DARK.limb, 4], [B.foreR]: [PART.armR, DARK.limb, 4],
  [B.legL]: LEFT, [B.shinL]: LEFT, [B.footL]: LEFT, [B.legR]: RIGHT, [B.shinR]: RIGHT, [B.footR]: RIGHT, [B.prop]: THING, [B.friend]: THING,
}

export type Pose = 'idle' | 'talk' | 'point' | 'wave' | 'cheer' | 'work' | 'asleep' | 'sit' | 'walk' | 'cold' | 'think' | 'dance' | 'startle' | 'carry' | 'lean' | 'beckon' | /** a lamp in their right hand, slowly up and down: come here, here it's safe */ 'signal' | /** both hands on an edge (Folk.edge), pulling themselves up over it */ 'climb' | /** before and after a jump */ 'crouch' | /** in the air */ 'leap' | /** both hands on a handle that goes round (Folk.handle), and the back goes with them */ 'crank'

// everything a pose may ask for. Hands are measured from their own shoulder in arm lengths (out, up, forward), feet from their hip in leg lengths
const K = { hx: 0, hy: 1, hz: 2, lean: 3, side: 4, twist: 5, nx: 6, ny: 7, nz: 8, L: 9, R: 12, FL: 15, FR: 18, brow: 21, frown: 22, ex: 23, ey: 24, elbow: 25, turn: 26, n: 27 } as const
const REST = new Float32Array(K.n)
REST.set([0.2, -0.93, 0.1], K.L); REST.set([0.2, -0.93, 0.1], K.R); REST.set([0.12, -1, 0], K.FL); REST.set([0.12, -1, 0], K.FR); REST[K.elbow] = 0.35

/** What free hands do, first their right one (at -x), then their left one, which points, waves and talks. palm: where it looks, seen from the chest */
/** a hand on an edge, flat with the fingers over it */
const EDGE: Free = { closed: 0.42, palm: [0, -1, 0] }
/** round the wire of a lamp */
const HANGS: Free = { closed: 0.95, r: 0.006, palm: [0, -1, 0.2] }
const LOOSE: Free = { closed: 0.32 }, OPEN: Free = { closed: 0.05, flat: 0.75, palm: [0, 0.1, 1] }, FIST: Free = { closed: 0.95, r: 0.004, palm: [0, 0, -1] }, SOFT: Free = { closed: 0.4, palm: [0, -0.4, -1] }, HANDLE: Free = { closed: 1, r: 0.011, palm: [0.3, -1, 0] }
const HANDS: Record<Pose, [Free, Free]> = {
  idle: [LOOSE, LOOSE], walk: [LOOSE, LOOSE], work: [LOOSE, LOOSE], carry: [LOOSE, LOOSE], sit: [SOFT, SOFT], asleep: [SOFT, SOFT], cold: [FIST, FIST], lean: [LOOSE, { closed: 0.25, palm: [0, -1, 0] }],
  talk: [{ closed: 0.2, flat: 0.3, palm: [0.6, 0.6, 0.2] }, { closed: 0.12, flat: 0.45, palm: [-0.5, 0.7, 0.3] }], point: [LOOSE, { closed: 0.95, r: 0.006, point: 1, palm: [-0.4, -1, 0] }], wave: [LOOSE, OPEN], beckon: [LOOSE, { closed: 0.4, palm: [-0.4, 0.5, -0.7] }],
  cheer: [OPEN, OPEN], startle: [OPEN, OPEN], think: [{ closed: 0.4, palm: [0, 0, -1] }, { closed: 0.7, r: 0.01, point: 0.55, palm: [-0.4, 0, -1] }],
  signal: [HANDLE, LOOSE], crouch: [LOOSE, LOOSE], climb: [HANDLE, HANDLE], crank: [HANDLE, HANDLE], leap: [OPEN, OPEN], dance: [{ closed: 0.15, flat: 0.4, palm: [0, -0.4, 1] }, { closed: 0.15, flat: 0.4, palm: [0, -0.4, 1] }],
}
/** and what the face feels meanwhile */
const FEELS: Partial<Record<Pose, Mood>> = { cheer: 'glad', dance: 'glad', wave: 'glad', leap: 'glad', cold: 'worried', beckon: 'worried', startle: 'scared' }
/** what one can push straight on a head */
const HATS = ['peak', 'flat', 'beanie', 'felt', 'bowler', 'boater', 'rain', 'helmet']
/** Nobody stretches an arm out all the time: they call, wave or point for so many seconds, and then stand as they like to stand until the next time */
const SHOWS: Partial<Record<Pose, { for: number; every: number }>> = { beckon: { for: 2.6, every: 9 }, wave: { for: 2, every: 12 }, point: { for: 3, every: 13 } }
/** what the walk holds in its own hand: how high the hips are, and both feet */
const WALKS = [K.hy, K.FL, K.FL + 1, K.FL + 2, K.FR, K.FR + 1, K.FR + 2]

export interface Colours { skin: string; hair: string; top: string; low: string; trim: string; shoe: string }
/** something bigger than a book that somebody plays or carries in front of them */
export type Holds = 'fiddle' | 'squeezebox' | 'drum' | 'tray' | 'basket' | 'net'
const SKIN = ['skin', 'skinMid', 'skinDark', 'skinDeep'], HAIR = ['hair', 'hair', 'wood', 'redDark', 'cloth', 'mustard'], TOP = ['mint', 'coral', 'teal', 'mustard', 'rose', 'plum', 'stripeB', 'cream', 'violet', 'jade'], LOW = ['navy', 'pants', 'plum', 'wood', 'iron', 'teal']

export function coloursOf(look: OwnerLook, seed: number): Colours {
  const h = Math.imul(seed + 1, 2654435761) >>> 0, r = rng(h), top = TOP[(h >>> 7) % TOP.length]!, low = r.pick(LOW.filter(x => x !== top)), trim = r.pick(['mustard', 'coral', 'cloth', 'teal', 'bloom', 'mint'].filter(x => x !== top && x !== low))
  return { skin: SKIN[(h >>> 3) % 4]!, hair: look.build === 'old' ? 'cloth' : r.pick(HAIR.slice(0, look.build === 'child' ? 4 : 6)), top, low, trim, shoe: r.pick(['navy', 'wood', 'redDark']) }
}

/** What their colours become in the paint. Everybody is calmer than our two: nobody wears red, and nobody has it on their feet. */
export const DYES: Record<string, string> = {
  mint: '#5da48c', coral: '#bf6a3c', teal: '#2a7a80', mustard: '#c4872c', rose: '#cc8c74', plum: '#7a4a44', stripeB: '#3d7c90', cream: '#d9bc8a', violet: '#7f8148', jade: '#3c8768',
  navy: '#34465c', pants: '#4c7082', wood: '#75482e', iron: '#575048', redDark: '#8c4527', cloth: '#dfcaa0', bloom: '#cc7c60', ink: '#17100e', bone: '#efe0c0', silver: '#9a948a',
  hair: '#33241f', skin: '#e2a278', skinMid: '#c4855a', skinDark: '#965c3c', skinDeep: '#6c3f29', blush: '#cf7a55',
}

/** What somebody has in their hands: right, left */
function toolsOf(who: OwnerLook, holds?: Holds): [Tool | null, Tool | null] { const x = who.extra; return holds === 'drum' ? ['stick', 'stick'] : holds === 'fiddle' ? ['bow', null] : holds === 'net' ? [null, 'needle'] : [null, x === 'cane' || x === 'lamp' || x === 'book' ? x : null] }
/** where the fiddle lies: against their chest on the left, as people play it at a dance (that way no hand and no bow covers the face). Its body at 0 to .3, its neck from .3 to .52 along z */
const FIDDLE = (s: Shape): Bone => { const e = new Matrix4().makeTranslation(s.shoulder * 0.5, s.torso * 0.7, Math.max(s.chest, s.waist) * 0.95 * 0.85).multiply(new Matrix4().makeRotationY(0.62)).multiply(new Matrix4().makeRotationX(0.16)).multiply(new Matrix4().makeRotationZ(0.7)).elements; return [e[0]!, e[4]!, e[8]!, e[12]!, e[1]!, e[5]!, e[9]!, e[13]!, e[2]!, e[6]!, e[10]!, e[14]!] }

type On = (bone: number, draw: (p: Pen) => void) => void
/** Draws the whole person in pieces, each in the space of the bone it hangs on. With `pieces` it's for the painted world, and says there what belongs to what. Gives back whether they wear a long coat or a dress. bare: only what they carry and their bird or cat, the rest of them is a living body (life/town/somebody.ts). */
function body(sink: Sink, base: number, s: Shape, look: OwnerLook, c: Colours, seed: number, holds?: Holds, pieces?: Piece[], bare = false): boolean {
  const p = pieces ? new RoundPen(sink) : new Pen(sink), r = rng(seed * 31 + 5), R = s.head
  let at = 0
  /** what is drawn from here on: which part of them it is, how its dark side is painted, how fat its line is */
  const is = (part: number, dark: number, line = 4): void => void pieces?.push({ from: sink.count, bone: at, part, dark, line })
  let things = false
  const on: On = (bone, draw) => { if (bare && !things) return; at = bone; const from = sink.count; is(...KIND[bone]!); p.free(0, 0, 0); draw(p); for (let i = from; i < sink.count; i++) sink.q[i * 3] = base + bone }
  // what it is made of
  const of = (strip: number) => (colour: string): unknown => (pieces ? p.ink(DYES[colour] ?? colour, strip) : p.ink(colour))
  const cloth = of(PAINT.cloth), weave = of(PAINT.weave), leather = of(PAINT.leather), skin = of(PAINT.skin), smooth = of(PLAIN)
  const has = (e: OwnerLook['extra']): boolean => look.extra === e
  const wide = s.waist > 0.3, dress = look.build === 'round' ? r.chance(0.6) : look.build === 'broad' ? false : r.chance(0.62), coat = look.build === 'tall' || look.build === 'old' || (!dress && look.build === 'small'), long = dress || coat
  const hem = s.leg * (coat || look.build === 'round' ? 0.62 : 0.74), flare = coat ? 1.4 : look.build === 'round' ? 1.5 : 1.75 // how far a skirt comes down, and how much wider it gets on the way
  const flat = (ink: string, draw: () => void): void => { if (pieces) smooth(ink); else p.ink(ink, ink === 'ink' ? PAT.ink : PAT.flat); draw() }

  if (!pieces) on(B.root, () => flat('shade', () => { p.move(0.05, 0.03, 0.02); p.rx(-Math.PI / 2); const w = Math.max(0.3, s.hip * 1.7); p.poly(arc(0, 0, w, 0, TAU, 18, w * 0.42)) }))
  // ---- below the belt
  if (!long) on(B.hips, () => { cloth(c.low); p.scale(1, 1, 0.84); p.lathe([[s.hip * 0.6, -0.1], [s.hip * 1.02, -0.04], [s.hip * 1.04, 0.05], [s.waist, 0.14]], 12) })
  for (const [leg, shin, foot] of [[B.legL, B.shinL, B.footL], [B.legR, B.shinR, B.footR]] as const) {
    const w = s.limb * 1.3, half = s.leg / 2
    if (!long) on(leg, () => { cloth(c.low); p.lathe([[w * 1.1, 0.03], [w * 0.95, -half], [0, -half - 0.01]], 7) })
    on(shin, () => { cloth(long && !pieces ? 'cloth' : c.low); p.lathe([[w * (long ? 0.66 : 0.95), long ? -half * (coat ? 0.18 : 0.4) : 0.02], [w * (long ? 0.66 : 0.9), -half * 0.8], [0, -half * 0.82]], 7) }) // under a coat there is no knee that could come through it
    on(foot, () => { leather(c.shoe); p.lathe([[w * 0.85, 0.09], [w * 1.0, 0.02], [0, 0]], 8); p.move(0, 0.028, 0.045); p.scale(0.82, 0.55, 1.5); p.ball(0, 0, 0, w * 1.35, { seg: 8, rings: 5 }) })
  }
  if (long) on(B.skirt, () => {
    p.scale(1, 1, 0.94); cloth(c.top)
    const fold = (a: number, y: number): number => 1 + 0.07 * Math.max(0, -y / hem) * Math.cos(a * 6 + seed)
    p.lathe([[s.hip * flare, -hem], [s.hip * (1 + flare) / 2, -hem * 0.5], [Math.max(s.waist, s.hip) * 1.02, 0.03], [s.waist * 0.86, 0.05], [s.waist * 0.8, 0.12]], 16, { mod: fold, inside: true }) // its top is tucked in under the chest
    cloth(c.trim); p.lathe([[s.hip * flare * 1.015, -hem], [s.hip * flare * 0.985, -hem + 0.055]], 16, { mod: (a, y) => fold(a, y) })
    if (coat) flat('ink', () => p.stroke([[0, -hem], [0.012, 0.1]], 0.012, s.hip * flare * 0.9))
  })
  // ---- from the belt to the neck
  on(B.chest, () => {
    const T = s.torso
    p.group(() => {
      p.scale(1, 1, wide ? 0.95 : 0.84)
      const prof: V2[] = [[s.waist * 1.02, 0], [s.waist, T * 0.18], [(s.waist + s.chest) / 2, T * 0.42], [s.chest, T * 0.66], [s.chest * 0.93, T * 0.8], [s.shoulder * 0.62, T * 0.93], [0.07, T], [0.05, T + 0.03]]
      if (!long && c.top !== 'stripeB' && r.chance(0.4)) { const n = 7; for (let i = 0; i < n; i++) { const a = (i / n) * T * 0.93, b = ((i + 1) / n) * T * 0.93, along = (y: number): number => { let j = 1; while (j < prof.length - 1 && prof[j]![1] < y) j++; const [r0, y0] = prof[j - 1]!, [r1, y1] = prof[j]!; return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0) }; cloth(i % 2 ? 'cloth' : c.top); p.lathe([[along(a), a], [along((a + b) / 2), (a + b) / 2], [along(b), b]], 14) } cloth(c.top); p.lathe(prof.slice(-3), 12) }
      else { cloth(c.top); p.lathe(prof, 16) }
      if (!long) { leather(has('toolbelt') ? 'wood' : c.trim); p.lathe([[s.waist * 1.05, 0.0], [s.waist * 1.06, 0.06]], 14) }
    })
    const front = (y: number): number => (wide ? 0.95 : 0.84) * (y < T * 0.42 ? s.waist : s.chest)
    if (coat) { smooth(c.trim); for (let i = 0; i < 3; i++) p.ball(0.03, T * (0.22 + i * 0.2), front(T * (0.22 + i * 0.2)) + 0.005, 0.019, { seg: 6, rings: 4 }) }
    if (look.build === 'broad' && !has('apron')) { cloth(c.low); p.box(-s.chest * 0.5, 0.02, front(0.1) - 0.02, s.chest * 0.5, T * 0.58, front(0.1) + 0.045, { tx: 0.03 }); for (const q of [-1, 1]) p.tube([[q * s.chest * 0.42, T * 0.55, front(T) + 0.01], [q * s.shoulder * 0.55, T * 0.9, 0.1], [q * s.shoulder * 0.5, T * 0.93, -0.05]], 0.026, 5) }
    if (has('apron')) { weave('cloth'); p.scale(1, 1, wide ? 0.97 : 0.88); p.lathe([[s.waist * 1.04, 0.0], [s.waist * 1.03, T * 0.2], [s.chest * 1.02, T * 0.62]], 8, { a0: -0.85, a1: 0.85 }) }
    if (has('shawl') || (look.build === 'old' && r.chance(0.5))) { is(PART.thing, DARK.cloth, 3); weave(c.trim); const w = s.shoulder + s.limb * 1.5; p.group(() => { p.scale(1, 1, Math.max(0.8, (Math.max(s.chest, s.waist) + 0.05) / w)); p.lathe([[w * 1.03, T * 0.64], [w * 1.01, T * 0.74], [w * 0.95, T * 0.82], [w * 0.74, T * 0.93], [0.1, T * 1.02]], 16, { mod: a => 1 + 0.05 * Math.cos(a * 5), inside: true }) }) }
    else if (r.chance(0.55) && look.build !== 'round') { is(PART.thing, DARK.small, 3); weave(c.trim); p.lathe([[0.075, T - 0.045], [0.12, T - 0.02], [0.115, T + 0.045], [0.07, T + 0.055]], 12); if (r.chance(0.5)) p.group(() => { p.move(0.05, T - 0.02, 0.09); p.rz(0.18); p.box(-0.035, -0.26, 0, 0.035, 0, 0.03) }) }
    if (has('bag')) { is(PART.thing, DARK.small, 3); leather('wood'); p.tube([[-s.shoulder * 0.8, T * 0.92, 0.06], [0, T * 0.5, front(T * 0.5) + 0.02], [s.waist * 0.95, 0.04, 0.09]], 0.016, 5); p.box(s.waist * 0.75, -0.2, -0.05, s.waist * 0.75 + 0.2, 0.05, 0.13, { tx: 0.015, tz: 0.015 }) }
  })
  things = true
  if (holds) on(B.chest, () => {
    const T = s.torso, z = Math.max(s.chest, s.waist) * 0.95
    if (holds === 'fiddle') { if (bare) { p.move(s.shoulder * 0.5, T * 0.7, z * 0.85); p.ry(0.62); p.rx(0.16); p.rz(0.7) } else { p.move(-s.shoulder * 0.75, T * 0.86, z * 0.75); p.ry(-0.5); p.rx(-0.25); p.rz(0.15) } leather('wood'); p.group(() => { p.scale(1, 0.4, 1); p.ball(0, 0, 0.1, 0.1, { seg: 10, rings: 5 }); p.ball(0, 0, 0.24, 0.085, { seg: 10, rings: 5 }) }); smooth('ink'); p.tube([[0, 0.03, 0.3], [0, 0.03, 0.52]], 0.014, 4); if (!bare) { smooth('bone'); p.tube([[-0.2, 0.08, 0.13], [0.26, 0.05, 0.2]], 0.009, 3) } }
    else if (holds === 'squeezebox') { p.move(0, T * 0.4, z + 0.09); for (let i = 0; i < 5; i++) { cloth(i % 2 ? 'bone' : 'coral'); p.box(-0.13 + i * 0.052, -0.13, -0.08, -0.08 + i * 0.052, 0.13, 0.08) } leather('wood'); for (const q of [-1, 1]) p.box(q * 0.17 - 0.04, -0.15, -0.09, q * 0.17 + 0.04, 0.15, 0.09) }
    else if (holds === 'drum') { p.move(0, T * 0.12, z + 0.2); if (pieces) cloth('coral'); else p.ink('coral', PAT.zigzag, 'bone'); p.lathe([[0.2, -0.14], [0.2, 0.12]], 14); leather('mustard'); p.lathe([[0.21, 0.1], [0.21, 0.14]], 14); p.lathe([[0.21, -0.16], [0.21, -0.12]], 14); smooth('bone'); p.lathe([[0.2, 0.14], [0, 0.145]], 14) }
    else if (holds === 'tray') { p.move(0, T * 0.32, z + 0.2); leather('wood'); p.box(-0.26, -0.02, -0.17, 0.26, 0.015, 0.17); for (let i = 0; i < 6; i++) { smooth(['mustard', 'coral', 'bone'][i % 3]!); p.ball(-0.18 + (i % 3) * 0.18, 0.055, i < 3 ? -0.07 : 0.07, 0.062, { seg: 7, rings: 5 }) } }
    else if (holds === 'basket') { p.move(0, T * 0.2, z + 0.16); if (pieces) weave('mustard'); else p.ink('wood', PAT.lattice, 'mustard'); p.lathe([[0.13, -0.12], [0.19, 0.08]], 12); for (let i = 0; i < 5; i++) { smooth(i % 2 ? 'mint' : 'teal'); p.group(() => { p.move((i - 2) * 0.07, 0.12, (i % 2) * 0.06 - 0.03); p.rz(0.4 - i * 0.2); p.scale(0.5, 1.3, 0.35); p.ball(0, 0, 0, 0.085, { seg: 8, rings: 5 }) }) } }
    else { smooth('iron'); for (let i = 0; i < 6; i++) p.tube([[-0.25 + i * 0.1, T * 0.3, z + 0.08], [-0.28 + i * 0.11, -0.1, z + 0.12], [-0.3 + i * 0.12, -s.leg * 0.8, z + 0.05]], 0.009, 3); for (let i = 0; i < 5; i++) p.tube([[-0.27, T * 0.25 - i * 0.13, z + 0.1], [0.3, T * 0.22 - i * 0.13, z + 0.1]], 0.009, 3) }
  })
  things = false
  if (has('apron') && long) on(B.skirt, () => { weave('cloth'); p.scale(1, 1, 0.9); p.lathe([[s.hip * flare, -hem * 0.82], [Math.max(s.waist, s.hip) * 1.06, 0.03]], 8, { a0: -0.8, a1: 0.8 }) })
  if (has('toolbelt')) on(B.hips, () => { leather('wood'); for (const [x, h] of [[-1, 0.13], [0.55, 0.1], [0.95, 0.15]] as V2[]) p.box(x * s.waist - 0.05, 0.05 - h, s.waist * 0.62, x * s.waist + 0.05, 0.1, s.waist * 0.62 + 0.07); smooth('silver'); p.tube([[-s.waist, 0.05, s.waist * 0.7], [-s.waist - 0.01, 0.22, s.waist * 0.72]], 0.018, 5) })
  // ---- arms
  for (const [up, fore, k] of [[B.armL, B.foreL, -1], [B.armR, B.foreR, 1]] as const) {
    const a = s.arm / 2, w = s.limb
    on(up, () => { cloth(c.top); p.lathe([[0, w * 1.1], [w * 0.66, w * 0.92], [w * 1.1, w * 0.3], [w * 1.16, -w * 0.5], [w * 1.08, -a], [w * 0.7, -a - w * 0.75], [0, -a - w]], 8, { soft: -1 }) })
    on(fore, () => {
      const cuff = coat || r.chance(0.5); if (cuff) cloth(c.top); else skin(c.skin); p.lathe([[0, w], [w * 0.7, w * 0.75], [w * 1.04, 0], [w * (cuff ? 1.32 : 0.85), -a * 0.8]], 8, { soft: 0 })
      flat(cuff ? 'ink' : c.skin, () => p.lathe([[w * (cuff ? 1.3 : 0.85), -a * 0.8], [0, -a * (cuff ? 0.76 : 0.84)]], 8)) // it is black inside a sleeve
      if (bare) return
      is(at === B.foreL ? PART.armL : PART.armR, DARK.never, 3); skin(c.skin); p.move(0, -a - w * 0.25, 0); p.group(() => { p.scale(0.86, 1.22, 0.8); p.ball(0, 0, 0, w * 1.12, { seg: 9, rings: 6 }) }); p.move(k * -w * 0.62, w * 0.3, w * 0.5); p.rz(k * 0.5); p.scale(0.6, 1.3, 0.6); p.ball(0, 0, 0, w * 0.62, { seg: 6, rings: 4 })
    })
  }
  if (!bare) {
  // ---- the head. The face looks along +z
  on(B.head, () => {
    skin(c.skin); p.ball(0, R * 0.95, 0, R, { seg: 16, rings: 11 })
    flat('ink', () => p.lathe([[0.062, -0.04], [0.054, 0.04]], 8)) // the neck, in the shade of the chin
    skin(c.skin); p.ball(0, R * 0.86, R * 1.0, R * (look.build === 'old' || look.build === 'round' ? 0.24 : 0.16), { seg: 8, rings: 5 })
    if (look.head !== 'headscarf' && look.head !== 'hood') for (const q of [-1, 1]) p.ball(q * R * 0.98, R * 0.9, -0.01, R * 0.2, { seg: 6, rings: 4 })
    is(PART.head, DARK.never, 0); flat('blush', () => { for (const q of [-1, 1]) p.group(() => { p.move(0, R * 0.95, 0); p.ry(q * 0.68); p.rx(0.2); p.poly(arc(0, 0, R * 0.14, 0, TAU, 9, R * 0.1), R * 1.012) }) })
    is(PART.hair, DARK.calm); // hair and hats
    if (look.head === 'headscarf') { weave(c.trim); p.ball(0, R * 1.03, -R * 0.24, R * 1.13, { seg: 16, rings: 10 }); p.lathe([[R * 1.2, -R * 0.42], [R * 1.0, -R * 0.05], [R * 0.78, R * 0.34]], 14, { mod: a => 1 + 0.05 * Math.cos(a * 4) }) }
    const shell = (ink: string, lift = 0.06): void => { cloth(ink); p.ball(0, R * (0.99 + lift), -R * 0.2, R * 1.05, { seg: 14, rings: 9 }) }
    if (look.head === 'curls') { shell(c.hair, 0.1); for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU, up = i % 2 ? 1.62 : 1.25; p.ball(Math.sin(a) * R * 0.86, R * up, Math.cos(a) * R * 0.62 - R * 0.28, R * 0.42, { seg: 7, rings: 5 }) } }
    if (look.head === 'short' || look.head === 'goggles') { shell(c.hair, 0.12); for (let i = 0; i < 4; i++) p.group(() => { p.move((i - 1.5) * R * 0.42, R * 1.78, R * 0.52); p.rx(0.7); p.scale(1, 1, 1.6); p.ball(0, 0, 0, R * 0.26, { seg: 6, rings: 4 }) }) }
    if (look.head === 'bun' || look.head === 'braid') { shell(c.hair, 0.08); p.group(() => { p.move(0, R * 1.62, R * 0.52); p.rx(0.55); p.scale(1.7, 0.6, 0.8); p.ball(0, 0, 0, R * 0.42, { seg: 9, rings: 5 }) }) }
    if (look.head === 'bald') { cloth(c.hair); for (const q of [-1, 1]) p.group(() => { p.move(q * R * 0.86, R * 0.98, -R * 0.36); p.ry(q * 0.5); p.scale(0.5, 0.85, 1.5); p.ball(0, 0, 0, R * 0.42, { seg: 8, rings: 6 }) }) }
    if (look.head === 'cap') { shell(c.hair, 0.02); cloth(c.low); p.lathe([[R * 1.05, R * 1.28], [R * 1.12, R * 1.5], [R * 1.3, R * 1.72], [R * 1.1, R * 1.92], [0, R * 1.98]], 14); leather('ink'); p.group(() => { p.move(0, R * 1.3, R * 0.82); p.rx(0.25); p.scale(1, 0.16, 0.75); p.ball(0, 0, 0, R * 0.82, { seg: 10, rings: 5 }) }); smooth('mustard'); p.ball(0, R * 1.52, R * 1.14, R * 0.13, { seg: 6, rings: 4 }) }
    if (look.head === 'hat') { shell(c.hair, 0.02); cloth(c.low); p.group(() => { p.move(0, R * 1.42, 0); p.rz(0.07); p.lathe([[R * 1.9, -0.012], [R * 1.94, 0.012], [R * 1.0, 0.04], [R * 0.92, R * 0.75], [R * 0.72, R * 0.95], [0, R * 0.9]], 16); cloth(c.trim); p.lathe([[R * 1.02, 0.035], [R * 1.0, R * 0.26]], 14) }) }
    if (look.head === 'hood') { cloth(c.top); p.lathe([[R * 1.05, -R * 0.1], [R * 1.28, R * 0.6], [R * 1.2, R * 1.5], [R * 0.6, R * 2.1], [0, R * 2.35]], 14, { a0: 0.62, a1: TAU - 0.62, inside: true }) }
    if (look.head === 'turban') { cloth(c.trim); for (const [y, w, h] of [[1.36, 1.13, 0.34], [1.68, 1.05, 0.34], [1.96, 0.78, 0.3]] as V3[]) p.group(() => { p.move(0, R * y, -R * 0.06); p.rz(0.1); p.scale(1, h / w * 1.1, 1); p.ball(0, 0, 0, R * w, { seg: 13, rings: 6 }) }); smooth('mustard'); p.ball(0, R * 1.62, R * 1.08, R * 0.13, { seg: 6, rings: 4 }) }
    if (look.head === 'helmet') { leather(c.trim); p.lathe([[R * 1.24, R * 1.2], [R * 1.26, R * 1.28], [R * 1.1, R * 1.34], [R * 1.0, R * 1.75], [R * 0.6, R * 2.02], [0, R * 2.08]], 14); flat('glow', () => p.ball(0, R * 1.6, R * 1.08, R * 0.2, { seg: 8, rings: 5 })) }
    if (look.head === 'goggles') { leather('wood'); p.lathe([[R * 1.12, R * 1.4], [R * 1.12, R * 1.58]], 14); for (const q of [-1, 1]) p.group(() => { p.move(q * R * 0.36, R * 1.5, R * 1.06); leather('mustard'); p.rx(Math.PI / 2 - 0.25); p.lathe([[R * 0.33, -0.02], [R * 0.33, 0.035]], 10); smooth('ice'); p.lathe([[R * 0.26, 0.02], [0, 0.03]], 10) }) }
    if (has('beard')) { cloth(c.hair === 'mustard' ? 'wood' : c.hair); p.group(() => { p.move(0, R * 0.32, R * 0.55); p.scale(1.15, 1.35, 0.75); p.ball(0, 0, 0, R * 0.62, { seg: 10, rings: 7 }) }); p.group(() => { p.move(0, R * 0.62, R * 0.98); p.scale(1.7, 0.6, 0.6); p.ball(0, 0, 0, R * 0.26, { seg: 8, rings: 5 }) }) }
    if (has('moustache')) { cloth(c.hair); for (const q of [-1, 1]) p.group(() => { p.move(q * R * 0.26, R * 0.66, R * 0.99); p.rz(q * -0.35); p.scale(1.5, 0.55, 0.6); p.ball(0, 0, 0, R * 0.26, { seg: 8, rings: 5 }) }) }
    if (has('glasses')) { is(PART.head, DARK.never, 0); smooth('ink'); for (const q of [-1, 1]) p.group(() => { p.move(0, R * 1.02, 0); p.ry(q * 0.4); p.move(0, 0, R * 1.1); p.ring(R * 0.27, R * 0.04, 14, 4) }); p.tube([[-R * 0.18, R * 1.05, R * 1.12], [R * 0.18, R * 1.05, R * 1.12]], R * 0.035, 4) }
  })
  // the living part of the face
  on(B.eyes, () => {
    flat('ink', () => { for (const q of [-1, 1]) p.group(() => { p.ry(q * 0.38); p.poly(arc(0, 0, R * 0.122, 0, TAU, 14, R * 0.19), R * 1.018) }) })
    if (pieces) { smooth('bone'); for (const q of [-1, 1]) p.group(() => { p.ry(q * 0.38); p.poly(arc(-R * 0.035, R * 0.075, R * 0.042, 0, TAU, 8, R * 0.052), R * 1.026) }) } // a bit of light in them
  })
  for (const [bone, q] of [[B.browL, -1], [B.browR, 1]] as const) on(bone, () => { smooth(c.hair === 'cloth' ? 'ink' : c.hair); p.ry(q * 0.4); p.stroke([[-R * 0.17, -R * 0.02], [0, R * 0.045], [R * 0.17, -R * 0.02]], R * 0.075, R * 1.03, { taper: 'both' }) })
  const mouth = (bone: number, draw: () => void): void => on(bone, () => flat('ink', draw))
  mouth(B.smile, () => p.stroke(arc(0, R * 0.22, R * 0.3, Math.PI * 1.22, Math.PI * 1.78, 9), R * 0.07, 0))
  mouth(B.flat, () => p.stroke([[-R * 0.18, 0], [0, R * 0.015], [R * 0.18, -R * 0.01]], R * 0.065, 0))
  mouth(B.oh, () => p.poly(arc(0, 0, R * 0.1, 0, TAU, 10, R * 0.13)))
  mouth(B.open, () => { p.poly([...arc(0, R * 0.1, R * 0.26, Math.PI, TAU, 10, R * 0.34)]); if (pieces) smooth('bloom'); else p.ink('bloom', PAT.flat); p.poly(arc(0, -R * 0.12, R * 0.13, 0, TAU, 8, R * 0.07), 0.004) })
  if (look.head === 'bun') on(B.bob, () => { cloth(c.hair); p.ball(0, R * 0.32, 0, R * 0.55, { seg: 10, rings: 7 }); smooth(c.trim); p.tube([[-R * 0.7, R * 0.42, 0.02], [R * 0.7, R * 0.2, 0.05]], R * 0.05, 4) })
  if (look.head === 'braid') on(B.bob, () => { cloth(c.hair); for (let i = 0; i < 5; i++) p.ball((i % 2 ? 1 : -1) * R * 0.08, -i * R * 0.42, -0.02 - i * 0.008, R * (0.36 - i * 0.035), { seg: 7, rings: 5 }); cloth(c.trim); p.ball(0, -5 * R * 0.41, -0.06, R * 0.2, { seg: 6, rings: 4 }) })
  }
  // what they carry
  on(B.prop, () => {
    if (has('cane') && !bare) { leather('wood'); p.tube([[0.09, 0.03, 0], [0.05, 0.09, 0], [0, 0.05, 0], [0, -s.leg - s.torso * 0.3, 0]], 0.02, 6) }
    if (has('book') && !bare) { leather(c.trim === 'cloth' ? 'coral' : c.trim); p.box(-0.02, -0.13, -0.1, 0.045, 0.13, 0.1); smooth('cloth'); p.box(-0.012, -0.12, -0.093, 0.036, 0.137, 0.106) }
    if (has('lamp') && !bare) { smooth('iron'); p.tube([[0, 0, 0], [0, -0.08, 0]], 0.012, 4); p.lathe([[0.02, -0.06], [0.1, -0.12], [0.1, -0.14]], 8); p.lathe([[0.09, -0.34], [0.09, -0.37], [0, -0.38]], 8); flat('glass', () => p.lathe([[0.08, -0.34], [0.09, -0.24], [0.08, -0.14]], 8)) }
  })
  things = true
  if (has('bird') || (has('cat') && !bare)) on(B.friend, () => {
    if (has('bird')) { cloth('bloom'); p.group(() => { p.move(0, 0.07, 0); p.scale(0.85, 1, 1.25); p.ball(0, 0, 0, 0.07, { seg: 9, rings: 6 }) }); p.ball(0, 0.16, 0.05, 0.05, { seg: 8, rings: 6 }); smooth('mustard'); p.group(() => { p.move(0, 0.16, 0.095); p.rx(Math.PI / 2); p.lathe([[0.018, 0], [0, 0.05]], 5) }); cloth('teal'); p.box(-0.03, 0.02, -0.19, 0.03, 0.06, -0.06, { tx: 0.01 }); flat('ink', () => { for (const q of [-1, 1]) p.group(() => { p.move(0, 0.17, 0.05); p.ry(q * 1.1); p.poly(arc(0, 0, 0.009, 0, TAU, 7), 0.05) }) }) }
    if (has('cat')) { const fur = r.pick(['navy', 'cloth', 'mustard']); cloth(fur); p.group(() => { p.move(0, 0.13, -0.02); p.scale(0.85, 1.25, 1); p.ball(0, 0, 0, 0.11, { seg: 10, rings: 7 }) }); p.ball(0, 0.3, 0.03, 0.082, { seg: 10, rings: 7 }); for (const q of [-1, 1]) p.group(() => { p.move(q * 0.045, 0.355, 0.02); p.rz(q * -0.25); p.lathe([[0.032, 0], [0, 0.065]], 4) }); p.tube(bez([0.06, 0.03, 0] as unknown as V2, [0.25, 0.02], [0.27, 0.2], [0.17, 0.26], 8).map(([x, y]) => [x, y, -0.06] as V3), 0.02, 5); flat(fur === 'navy' ? 'glow' : 'ink', () => { for (const q of [-1, 1]) p.group(() => { p.move(0, 0.31, 0.03); p.ry(q * 0.42); p.poly(arc(0, 0, 0.013, 0, TAU, 8, 0.017), 0.084) }) }) }
  })
  return long
}

// ---------------------------------------------------------------- moving
const HINT_ELBOW = new Vector3(), HINT_KNEE = new Vector3(0, 0, 1), FRONT = new Vector3(0, 0, 1), S = new Vector3(), T = new Vector3(), E = new Vector3(), Q = new Vector3()
const M = Array.from({ length: BONES }, () => new Matrix4()), A = new Matrix4(), C = new Matrix4(), RT = new Matrix4()
const rot = (m: Matrix4, x: number, y: number, z: number): Matrix4 => m.makeRotationY(y).multiply(RT.makeRotationX(x)).multiply(RT.makeRotationZ(z))
const NONE = new Matrix4().makeScale(0, 0, 0)

export class Folk {
  readonly mesh: Mesh
  readonly shape: Shape
  pose: Pose = 'idle'
  /** where they stand, which way they face (0 = towards the reader), and the light they stand in */
  readonly at = new Vector3()
  yaw = 0
  zone = 0
  /** the same place in the metres of the street, along it and out from the houses, for the shadows that fall on them */
  along = -999; out = 0
  /** metres a second while walking, along the street */
  pace = 0
  /** how high the edge is that they hold on to while they climb, above the sea */
  edge = 0
  /** While they climb or get carried: what each hand holds in the world (an edge, a rope) and where each foot stands (right, left), and how far they bend over and look up, in degrees. The body goes past, hands and feet stay where they are. A hand that holds nothing does what it always does. */
  grab: { hands: readonly [V3 | Grip | null, V3 | Grip | null]; feet: readonly [V3, V3]; lean: number; nod?: number; tips?: number } | null = null
  /** A lamp of theirs hangs from the right fist. That arm keeps it out beside them then, or it would hang in their coat or skirt */
  lamp = false
  /** Their lamp goes down to the ground, or comes up again: the right fist stays on its handle, and they bend for it. at: the handle, in the world. k: 0 up, 1 down */
  puts: { at: V3; k: number } | null = null
  /** Where a lamp of theirs hangs while they need their hands: a place in the world. null: from their right fist */
  hook: V3 | null = null; private hung = new Vector3(); private hooks = 0
  /** the middle of the handle they turn, in the world */
  readonly handle = new Vector3()
  /** somebody who strolls: how far they are from their place, which way they go next, and how long they still stand and look */
  gone = 0; way: 1 | -1 = 1; wait = 0
  /** somebody or something worth looking at, in the world */
  look: Vector3 | null = null
  /** where the middle of their closed right fist is, in the world: something can hang there */
  readonly grip = new Vector3()
  /** 0 mouth shut, 1 wide open, while a voice plays */
  voice = 0
  /** makes them a bit bigger for one beat: a hop of joy, a fright */
  private hop = 0; private hopV = 0
  private v = REST.slice(); private s = new Float32Array(K.n); private to = REST.slice()
  /** in a long coat or a dress the steps are shorter */
  private coat: boolean
  /** how far the knees push the coat out */
  private push = 1
  /** how far the walk has taken over, 0 to 1 */
  private strides = 0
  private t: number; private phase = 0; private blink = 2; private base: number
  private bobbing = 0; private bobV = 0; private lastX = 0
  /** where the hands were in the last picture, seen from the chest */
  private hands = [new Vector3(0, -99, 0), new Vector3(0, -99, 0)]

  /** what they carry, in the painted world. Without the paint they are drawn like the old houses, and share one table of bones */
  private things?: Dressed
  /** all of them (life/town), in the painted world */
  private self?: Somebody
  /** the cat that lies beside them */
  private pet?: Pet
  /** their own ways to stand (whoever plays or carries something has none), how they stand right now, and which hand is free to show something meanwhile: 0 right, 1 left, null none */
  private stance?: Stance; private own: Stand | null = null; private shows: 0 | 1 | null = null
  private was: Pose = 'idle'; private began = 0
  /** a point of our girl's resting body, on theirs */
  private fits: (p: V3) => V3 = p => p
  /** where we look at them from */
  private us = new Vector3(0, 0, 99)
  /** the time that went by since they moved the last time. Half of them begin a picture later, so they take turns */
  private owed = 9
  constructor(private ink: Ink, private bones: Bones, mat: RawShaderMaterial, readonly who: OwnerLook, private seed: number, colours: Partial<Colours> = {}, private holds?: Holds) {
    this.t = seed * 3.7; this.v.set(REST)
    if (ink.painted) { // a living body in clothes (life/town). From the old pen comes only what they carry, and their bird or cat
      const as = paintedAs(who, seed), number = nextNumbers(), self = (this.self = new Somebody(ink, as, seed, number, toolsOf(who, holds))), f = self.person.frame, front = self.front / 0.95
      this.shape = { leg: f.hip[0], hip: f.hip[1] * 1.9, torso: f.neck - f.hip[0] - 0.05, waist: front, chest: front, shoulder: f.shoulder[1], head: 0.176 * self.features.high * self.features.size, arm: f.shoulder[0] - f.wrist, limb: 0.045, stoop: 0 }
      this.fits = fit(f); if (!holds) this.stance = new Stance({ seed, kid: who.build === 'child', old: f.old, weight: f.weight, apron: !!self.wear.apron, shawl: self.wear.neck === 'shawl', hat: HATS.includes(self.features.top), busy: !!toolsOf(who)[1] })
      this.base = 0; this.coat = true; this.mesh = self.mesh; const sink = new Sink(), pieces: Piece[] = []; body(sink, 0, this.shape, who, { ...coloursOf(who, seed), ...colours }, seed, holds, pieces, true)
      if (who.extra === 'cat') { this.pet = new Pet(ink, nextNumbers(), seed); this.mesh.add(this.pet.mesh) }
      if (sink.count) { this.things = new Dressed(ink, sink, pieces, BONES, number); this.mesh.add(this.things.mesh) }
    } else { this.shape = BUILD[who.build]; this.base = bones.take(BONES); const sink = new Sink(); this.coat = body(sink, this.base, this.shape, who, { ...coloursOf(who, seed), ...colours }, seed, holds); this.mesh = new Mesh(sink.build(), mat); this.mesh.frustumCulled = false }
  }
  /** flinch, jump for joy, listen: game/feel.ts says when */
  get reacts() { return this.self?.person.reacts }
  /** old or stout: they climb in their own time */
  get slow(): boolean { return this.who.build === 'old' || this.who.build === 'round' || (this.self?.person.frame.old ?? 0) > 0.5 }
  get tall(): number { const s = this.shape; return s.leg + s.torso + s.head * 2 }
  /** where their lips are, in the world: a bubble points there */
  mouth(to = new Vector3()): Vector3 { return this.self ? to.set(...this.self.mouth) : to.copy(this.at).setY(this.at.y + this.tall - this.shape.head * 1.4) }
  dispose(): void { if (this.self) { this.things?.dispose(); this.pet?.dispose(); this.self.dispose() } else { this.mesh.geometry.dispose(); this.mesh.removeFromParent(); this.bones.give(this.base) } }
  jump(k = 1): void { this.hopV += 3.4 * k }

  /** how fast they stroll, in metres a second: about two steps a second, and the longer the legs, the longer the steps */
  get stroll(): number { return (this.who.build === 'child' ? 2.5 : 2.1) * this.stride(1) }
  /** how long one step is, at so many times their strolling pace */
  private stride(fast: number): number { return this.shape.leg * (0.3 + 0.3 * fast) * (this.coat ? 0.8 : 1) }
  /** How they stand right now, if the pose doesn't need their whole body: standing about, talking, between two waves. And which hand shows something meanwhile */
  private stands(): void {
    const t = this.t, p = this.pose, s = SHOWS[p], shown = this.shows; if (p !== this.was) { this.was = p; this.began = t }
    this.own = this.shows = null; if (!this.stance || Math.abs(this.pace) > 0.05 || !(s || p === 'idle' || p === 'work' || p === 'talk' || (p === 'cold' && this.seed % 9 > 3))) return
    const us = Math.atan2(this.us.x - this.at.x, this.us.z - this.at.z) - this.yaw, stand = this.stance.now(t, Math.sin(us) > 0 ? 0 : 1, p === 'cold')
    this.own = p === 'talk' ? this.stance.talk(t, stand) : stand; if (s && (t - this.began + (this.seed % 5) * 0.25) % s.every < s.for) this.shows = shown ?? (toolsOf(this.who)[1] || this.beside < 0 ? 0 : 1) // the hand on that side, if there's nothing in it
  }
  /** on which side of them is what they look at, in radians: more than 0 on their left */
  private get beside(): number { if (!this.look) return 0; const a = Math.atan2(this.look.x - this.at.x, this.look.z - this.at.z) - this.yaw; return Math.atan2(Math.sin(a), Math.cos(a)) }
  private aim(dt: number): void {
    this.stands()
    const o = this.to, t = this.t, b = Math.sin(t * 1.9), slow = Math.sin(t * 0.43 + this.seed), P = (k: number, x: number, y: number, z: number): void => { o[k] = x; o[k + 1] = y; o[k + 2] = z }
    o.set(REST); o[K.hx] = 0.03 * slow; o[K.side] = -0.03 * slow; o[K.lean] = this.shape.stoop + 0.012 * b; o[K.nx] = -this.shape.stoop * 0.8; o[K.nz] = 0.05 * Math.sin(t * 0.7 + this.seed)
    switch (this.own && this.shows === null ? 'walk' : this.pose) {
      case 'talk': { const g = Math.sin(t * 2.6), h = Math.sin(t * 1.7 + 1); P(K.R, 0.18 + 0.12 * g, -0.42 + 0.16 * h, 0.6); P(K.L, 0.2 - 0.08 * h, -0.62 + 0.1 * g, 0.42); o[K.nx]! += 0.06 * Math.sin(t * 3.1); o[K.brow] = 0.4 + 0.4 * h; o[K.lean]! += 0.03; break }
      case 'point': P(K.R, 0.86, 0.26 + 0.05 * Math.sin(t * 2.4), 0.36); P(K.L, 0.1, -0.5, 0.18); o[K.elbow] = 0.8; o[K.twist] = -0.2; o[K.brow] = 0.6; break
      case 'beckon': if (this.self) P(K.R, 0.8 + 0.08 * Math.sin(t * 5), 0.24 + 0.06 * Math.cos(t * 5), 0.3); else P(K.R, 0.42 + 0.16 * Math.sin(t * 5), 0.42, 0.45 + 0.1 * Math.cos(t * 5)); // (beside the face, never in front of it)
         o[K.brow] = 0.8; o[K.lean]! += 0.08; break
      case 'wave': P(K.R, (this.self ? 0.6 : 0.42) + (this.self ? 0.18 : 0.26) * Math.sin(t * 8), this.self ? 0.72 : 0.82, 0.2); o[K.brow] = 0.9; o[K.nz] = 0.12; break
      case 'cheer': { const j = Math.abs(Math.sin(t * 5.2)); const out = this.self ? 0.52 : 0.36; P(K.L, out, 0.8 + 0.12 * j, 0.1); P(K.R, out, 0.8 + 0.12 * (1 - j), 0.1); o[K.hy] = 0.16 * j; P(K.FL, 0.16, -1 + 0.16 * j, 0); P(K.FR, 0.16, -1 + 0.16 * j, 0); o[K.brow] = 1; o[K.nx] = -0.16; break }
      case 'work': { const a = Math.sin(t * 3.2), c = Math.cos(t * 3.2); P(K.R, -0.12 + 0.1 * a, -0.45 + 0.12 * c, 0.62); P(K.L, -0.1, -0.5, 0.58); o[K.lean]! += 0.12; o[K.nx]! += 0.22; o[K.elbow] = 0.7; o[K.ey] = -0.5; break }
      case 'carry': P(K.R, -0.05, -0.42, 0.62); P(K.L, -0.05, -0.42, 0.62); o[K.elbow] = 0.6; o[K.lean] = this.shape.stoop - 0.06; break
      case 'think': P(K.R, -0.42, 0.02, 0.42); P(K.L, -0.42, -0.42, 0.32); o[K.nz] = 0.2; o[K.nx] = -0.1; o[K.ey] = 0.7; o[K.brow] = 0.5; o[K.frown] = 0.4; o[K.elbow] = 0.3; break
      case 'cold': { // they hug themselves, and every few seconds they rub their arms, stamp their feet or blow into their hands
        const u = (t + this.seed * 2.7) % 13, rub = u > 2.5 && u < 4.6 ? 0.1 * Math.sin(t * 13) : 0, stamp = u > 6 && u < 8 ? Math.sin(t * 9) : 0, blow = u > 9.8 && u < 12 ? 1 : 0, sway = Math.sin(t * 0.8 + this.seed)
        P(K.R, -0.62, -0.3 + rub, 0.34); P(K.L, -0.62, -0.36 - rub, 0.34); if (blow) { P(K.R, -0.3, 0.02, 0.6); P(K.L, -0.3, 0.02, 0.6) }
        o[K.lean] = this.shape.stoop + 0.13 + 0.03 * sway; o[K.hx] = 0.05 * sway; o[K.side] = -0.04 * sway; o[K.nx] = 0.12 + 0.12 * blow; o[K.frown] = -0.6; o[K.elbow] = 0.9
        P(K.FL, 0.04, -1 + 0.16 * Math.max(0, stamp), 0); P(K.FR, 0.04, -1 + 0.16 * Math.max(0, -stamp), 0); break
      }
      case 'lean': P(K.R, 0.5, -0.32, 0.12); P(K.L, 0.1, -0.5, 0.16); o[K.side] = 0.16; o[K.hx] = 0.16; P(K.FR, -0.2, -0.98, 0.16); o[K.nz] = -0.1; o[K.elbow] = 0.9; break
      case 'sit': o[K.hy] = -0.52; P(K.FL, 0.16, -0.48, 0.86); P(K.FR, 0.16, -0.48, 0.86); P(K.L, 0.0, -0.6, 0.55); P(K.R, 0.0, -0.6, 0.55); break
      case 'asleep': o[K.hy] = -0.52; P(K.FL, 0.2, -0.48, 0.86); P(K.FR, 0.12, -0.48, 0.9); P(K.L, -0.5, -0.62, 0.4); P(K.R, -0.5, -0.58, 0.42); o[K.lean] = 0.16 + 0.03 * Math.sin(t * 1.1); o[K.nx] = 0.52 + 0.05 * Math.sin(t * 1.1); o[K.nz] = 0.3; break
      case 'dance': { const g = Math.sin(t * 4.4), h = Math.sin(t * 8.8); const out = this.self ? 0.78 : 0.5, front = this.self ? 0.06 : 0.25; P(K.L, out, 0.35 + 0.35 * g, front); P(K.R, out, 0.35 - 0.35 * g, front); o[K.hx] = 0.16 * g; o[K.hy] = -0.05 + 0.05 * Math.abs(h); o[K.side] = -0.16 * g; o[K.nz] = 0.18 * g; P(K.FL, 0.2 + 0.1 * g, -1 + 0.14 * Math.max(0, g), 0); P(K.FR, 0.2 - 0.1 * g, -1 + 0.14 * Math.max(0, -g), 0); o[K.turn] = 0.4 * Math.sin(t * 1.1); o[K.brow] = 0.7; break }
      case 'startle': P(K.L, 0.62, 0.32, 0.4); P(K.R, 0.62, 0.36, 0.4); o[K.lean] = -0.18; o[K.nx] = -0.12; o[K.brow] = 1.4; P(K.FL, 0.26, -1, 0.1); P(K.FR, 0.26, -1, -0.16); break
      case 'signal': { const up = Math.sin(t * 2.5); P(K.L, 0.62, 0.02 + 0.62 * up, 0.42); P(K.R, 0.2, -0.86, 0.12 - 0.1 * up); o[K.lean]! += 0.07; o[K.side] = 0.07 * up; o[K.twist] = -0.12; o[K.brow] = 0.6; break }
      case 'crouch': o[K.hy] = -0.25; o[K.hz] = -0.08; o[K.lean] = 0.42; o[K.nx] = -0.34; P(K.L, 0.34, -0.72, -0.38); P(K.R, 0.34, -0.72, -0.38); P(K.FL, 0.14, -1, 0.06); P(K.FR, 0.14, -1, 0.06); break
      case 'climb': { // the hands stay on the edge while the body goes up past them, and the feet walk up the wall
        if (this.grab) { o[K.brow] = 0.5; break } // (somebody tells us where they are: life/person puts them there)
        const { leg, torso, arm } = this.shape, y = Math.max(-0.9, Math.min(0.96, (this.edge - this.at.y - leg - torso * 0.88) / arm)), out = Math.sqrt(1 - y * y), step = Math.sin((this.at.y - this.edge) * 9)
        P(K.L, 0.26, y, 0.2 + 0.4 * out); P(K.R, 0.26, y, 0.2 + 0.4 * out); P(K.FL, 0.12, -0.78 - 0.16 * step, 0.34 + 0.12 * step); P(K.FR, 0.12, -0.78 + 0.16 * step, 0.34 - 0.12 * step)
        o[K.hy] = -0.04; o[K.lean] = 0.1 + 0.34 * Math.max(0, -y); o[K.nx] = -0.4 * Math.max(0, y) - 0.1; o[K.elbow] = 0.7; o[K.brow] = 0.5; break
      }
      case 'leap': o[K.lean] = 0.08; o[K.nx] = -0.12; P(K.L, 0.62, 0.62, 0.3); P(K.R, 0.62, 0.5, 0.34); P(K.FL, 0.16, -0.78, 0.26); P(K.FR, 0.16, -0.7, -0.3); o[K.brow] = 1.1; break
      case 'crank': { // the hands go where the handle is, one behind the other, and whoever turns leans in when it is far away and down when it is low
        const { leg, torso, arm, shoulder } = this.shape, c = Math.cos(this.yaw), s = Math.sin(this.yaw), dx = this.handle.x - this.at.x, dz = this.handle.z - this.at.z, x = dx * c - dz * s, z = (dx * s + dz * c) / arm, y = (this.handle.y - this.at.y - leg - torso * 0.88) / arm, lean = 0.1 + 0.2 * Math.max(0, z - 0.6) - 0.12 * Math.min(0, y + 0.3)
        P(K.L, (-x + 0.05 - shoulder) / arm, y + lean * 0.3, z - lean * 0.6); P(K.R, (x + 0.05 - shoulder) / arm, y + lean * 0.3, z - lean * 0.6); // (L is the hand on the left of the picture when they look at us)
        P(K.FL, 0.14, -1, 0.24); P(K.FR, 0.14, -1, -0.2); o[K.lean] = this.shape.stoop + lean; o[K.nx] = -lean * 0.5; o[K.hy] = -0.03; o[K.elbow] = 0.6; break
      }
      case 'walk': break
      default: if (Math.sin(t * 0.31 + this.seed * 2) > 0.55) { P(K.L, -0.34, -0.6, 0.42); P(K.R, -0.34, -0.6, 0.42) /* hands folded in front of them, behind the back they'd look like stumps */ } else if (Math.sin(t * 0.23 + this.seed) > 0.62) { P(K.R, 0.12, -0.5, 0.1); o[K.elbow] = 1; o[K.side] = 0.05 }
    }
    if (this.other) {
      for (let i = 0; i < 3; i++) { const l = o[K.L + i]!; o[K.L + i] = o[K.R + i]!; o[K.R + i] = l } o[K.twist]! *= -1
      if (this.beside > 0.2) { if (this.pose === 'beckon') P(K.L, 0.26 + 0.08 * Math.sin(t * 5), 0.22 + 0.06 * Math.cos(t * 5), 0.66); if (this.pose === 'point') P(K.L, -0.14, 0.2 + 0.05 * Math.sin(t * 2.4), 0.84) } // across in front of them, not away from whom they mean
    }
    const v = Math.abs(this.pace)
    if (v > 0.05 && !this.self) { // (a living body walks by itself)
      // One foot is always down, for six tenths of its way, and goes back under them exactly as fast as they go forward: so it stands still on the ground
      const L = this.shape.leg, g = Math.min(1.5, v / this.stroll), long = this.stride(g), lift = (this.coat ? 0.045 : 0.06) / L, reach = (0.6 * long) / L; this.phase += (dt * v) / (2 * long)
      let low = 0 // the further apart the feet, the lower the hips
      for (const [k, half] of [[K.FL, 0], [K.FR, 0.5]] as const) {
        const u = (this.phase + half) % 1, up = u < 0.6 ? 0 : (u - 0.6) / 0.4, z = up ? -1 + up * (-1.333 + up * (10 - 6.667 * up)) : 1 - u / 0.3
        P(k, 0.08, -1 + lift * Math.sin(Math.PI * up) * Math.min(1, g), z * reach); if (!up) low = Math.max(low, 1 - Math.sqrt(1 - (z * reach) ** 2))
      }
      const swing = Math.cos(this.phase * TAU) * Math.min(1, g)
      if (this.pose === 'walk' || this.pose === 'idle') { P(K.L, 0.16, -0.92, -swing * 0.3); P(K.R, 0.16, -0.92, swing * 0.3) }
      o[K.hy]! += 0.024 / L - low; o[K.lean]! += 0.05 * g; o[K.twist] = -0.1 * swing
    }
    if (this.holds && (this.pose === 'walk' || this.pose === 'idle')) { P(K.R, -0.05, -0.42, 0.62); P(K.L, -0.05, -0.42, 0.62); o[K.elbow] = 0.6 } // what they carry stays in their hands
    if (this.look && this.pose !== 'asleep') {
      const h = this.at.y + this.tall - this.shape.head, x = this.look.x - this.at.x, z = this.look.z - this.at.z, y = Math.atan2(this.look.y - h, Math.hypot(x, z))
      let a = Math.atan2(x, z) - this.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); const turn = Math.max(-1, Math.min(1, a))
      o[K.ny] = turn * 0.72; o[K.ex] = Math.max(-1, Math.min(1, (a - turn * 0.72) * 2)); o[K.nx]! -= Math.max(-0.4, Math.min(0.5, y)) * 0.7; o[K.twist]! += turn * 0.14
    } else if (this.pose !== 'work' && this.pose !== 'think') { o[K.ny] = 0.35 * Math.sin(t * 0.37 + this.seed); o[K.ex] = Math.sin(t * 0.61 + this.seed) > 0.4 ? 0.7 : 0 }
    if (this.self) { // whatever they do, we see at least three quarters of their face
      if (this.pose === 'work' || this.pose === 'cold') o[K.nx] = Math.min(o[K.nx]!, 0.2 - o[K.lean]!)
      // and nobody looks so far down that we see only their hat
      if (this.pose !== 'asleep') o[K.nx] = Math.min(o[K.nx]!, this.lowest())
      let us = Math.atan2(this.us.x - this.at.x, this.us.z - this.at.z) - this.yaw; us = Math.atan2(Math.sin(us), Math.cos(us)) - o[K.ny]! - o[K.twist]! - o[K.turn]!; const over = Math.abs(us) - 0.75
      if (over > 0) o[K.ny] = Math.max(-1.05, Math.min(1.05, o[K.ny]! + Math.sign(us) * Math.min(over, 0.7)))
    }
  }

  /** how far down they may look, in radians: any further and we'd see only their hat */
  private lowest(): number { return 0.28 - this.to[K.lean]! * 0.25 - this.self!.person.frame.stoop * 0.004 - Math.atan2(this.us.y - this.at.y - this.tall + this.shape.head, Math.hypot(this.us.x - this.at.x, this.us.z - this.at.z)) }

  /** Where a hand really goes: no faster than a hand can, round the body on its own side instead of through it, and never so near its shoulder that the arm folds up into a stump. */
  private guide(to: Vector3, side: number, belly: number, dt: number): void {
    const from = this.hands[side < 0 ? 0 : 1]!, far = to.distanceTo(from), most = 5 * dt; if (far > most && from.y > -9) to.sub(from).multiplyScalar(most / far).add(from)
    const deep = Math.hypot(to.x + side * 0.02, to.z) / belly; if (deep < 1) { to.x = (to.x + side * 0.02) / deep; to.z /= deep }
    const near = to.distanceTo(S), least = 0.55 * this.shape.arm; if (near < least) to.sub(S).multiplyScalar(least / near).add(S)
    from.copy(to)
  }

  /** No hand ever comes between a face and us: it moves aside, out of the round shadow the head would get from where we look. p: a point of the resting body */
  private aside(p: V3, z: number): V3 {
    const self = this.self!, f = self.person.frame, c = self.person.bones[BONE.chest]!, head: V3 = [0, f.neck + self.up, 0], h = put(c, head), us = sub([this.us.x, this.us.y, this.us.z], h), e = unit([c[0] * us[0] + c[4] * us[1] + c[8] * us[2], c[1] * us[0] + c[5] * us[1] + c[9] * us[2], c[2] * us[0] + c[6] * us[1] + c[10] * us[2]]), q = sub(p, head), near = dot(q, e); if (near < -0.05) return p
    const off = add(q, e, -near), far = long(off), least = self.up * 1.25 + 0.1; return far < least ? add(p, far > 0.02 ? off : [0, 0, z], (least - far) / (far > 0.02 ? far : 1)) : p
  }

  update(dt: number): void {
    // on a slow laptop whoever is further off moves thirty times a second, however fast the pictures come
    this.owed += dt; if (this.self && this.ink.level < 5 && this.owed < 0.026 && this.at.distanceToSquared(this.us) > 64) return
    dt = Math.min(this.owed, 0.1); this.owed = this.owed > 8 && this.seed % 2 ? 0.013 : 0; this.t += dt; this.aim(dt)
    const s = this.shape, v = this.v, q = this.s, o = this.to, h = Math.min(dt, 1 / 30)
    for (let i = 0; i < K.n; i++) { const k = i >= K.brow ? 18 : i >= K.FL ? 26 : i >= K.L ? 13 : i >= K.nx ? 11 : 9; q[i]! += ((o[i]! - v[i]!) * k * k - 2 * 0.82 * k * q[i]!) * h; v[i]! += q[i]! * h; if (!Number.isFinite(v[i]! + q[i]!)) { v[i] = Number.isFinite(o[i]!) ? o[i]! : REST[i]!; q[i] = 0 } /* (a spring never finds its way back from a number that is none) */ }
    // walking feet go exactly where the walk puts them, a spring would let them slide
    this.strides += ((Math.abs(this.pace) > 0.05 ? 1 : 0) - this.strides) * Math.min(1, dt * 9)
    for (const i of WALKS) { v[i]! += (o[i]! - v[i]!) * this.strides; q[i]! *= 1 - this.strides }
    this.hopV += (-this.hop * 160 - this.hopV * 9) * h; this.hop += this.hopV * h; const up = Math.max(0, this.hop), sq = Math.min(0, this.hop)
    if (this.self) { this.live(dt, h, up); return }
    const L = s.leg, arm = s.arm
    M[0]!.makeRotationY(this.yaw + v[K.turn]!).setPosition(this.at)
    // hips, chest and head hang on one another
    M[B.hips]!.copy(M[0]!).multiply(A.makeTranslation(v[K.hx]! * 0.5, L * (1 + v[K.hy]!) + up * 0.3 + sq * 0.2, v[K.hz]!)).multiply(rot(C, 0, 0, v[K.side]! * -0.5))
    M[B.chest]!.copy(M[B.hips]!).multiply(A.makeTranslation(0, 0.05, 0)).multiply(rot(C, v[K.lean]!, v[K.twist]!, v[K.side]!)).multiply(A.makeScale(1 - sq * 0.4, 1 + sq * 0.5 + 0.008 * Math.sin(this.t * 1.9), 1 - sq * 0.4))
    M[B.head]!.copy(M[B.chest]!).multiply(A.makeTranslation(0, s.torso + 0.01, 0)).multiply(rot(C, v[K.nx]!, v[K.ny]!, v[K.nz]!))
    M[B.skirt]!.copy(M[B.hips]!).multiply(rot(C, this.pace * 0.05 + 0.03 * Math.sin(this.phase * 2) * Math.min(1, Math.abs(this.pace)), 0, v[K.side]! * 0.4)); if (v[K.hy]! < -0.3) M[B.skirt]!.multiply(A.makeRotationX(-1.0))
    // the face
    this.blink -= dt; if (this.blink < -0.12) this.blink = 1.6 + 3.4 * Math.abs(Math.sin(this.t * 7.3 + this.seed))
    const shut = this.pose === 'asleep' || this.blink < 0 ? 0.1 : 1, R = s.head, ex = v[K.ex]! * 0.16, ey = v[K.ey]! * 0.12, joy = this.pose === 'cheer' || this.pose === 'dance'
    M[B.eyes]!.copy(M[B.head]!).multiply(A.makeTranslation(0, R * 1.04, 0)).multiply(rot(C, -ey, ex, 0)).multiply(A.makeScale(1, joy ? 0.45 : shut, 1))
    for (const [b, k] of [[B.browL, -1], [B.browR, 1]] as const) M[b]!.copy(M[B.head]!).multiply(A.makeTranslation(0, R * (1.33 + 0.1 * v[K.brow]! - 0.07 * v[K.frown]!), 0)).multiply(rot(C, -ey * 0.6, ex * 0.7, k * (v[K.frown]! * 0.34 - v[K.brow]! * 0.08)))
    const w = this.voice, say = w > 0.55 ? B.open : w > 0.16 ? B.oh : joy ? B.open : this.pose === 'startle' ? B.oh : this.pose === 'cold' || this.pose === 'asleep' || this.pose === 'think' ? B.flat : B.smile
    for (const b of [B.smile, B.open, B.oh, B.flat]) if (b === say && this.who.extra !== 'beard') M[b]!.copy(M[B.head]!).multiply(A.makeTranslation(0, R * 0.58, 0)).multiply(rot(C, 0.24, ex * 0.4, 0)).multiply(A.makeTranslation(0, 0, R * 0.995)).multiply(A.makeScale(1, b === B.open && w > 0 ? 0.55 + 0.6 * w : 1, 1)); else if (b === B.open && this.who.extra === 'beard' && w > 0.2) M[b]!.copy(M[B.head]!).multiply(A.makeTranslation(0, R * 0.5, R * 1.13)).multiply(A.makeScale(0.8, w, 1)); else M[b]!.copy(NONE)
    // arms reach, legs stand
    const belly = Math.max(s.waist, s.chest) + 0.02, fat = belly > 0.3 ? 0.7 : 0; HINT_ELBOW.set(0.2 + v[K.elbow]! + fat, -0.55, -0.7 + Math.max(fat * 0.5, (v[K.elbow]! - 0.35) * 1.4)) // elbows out, not into the back
    for (const [k, up_, fore, x] of [[K.L, B.armL, B.foreL, -1], [K.R, B.armR, B.foreR, 1]] as const) {
      S.set(x * s.shoulder * 0.95, s.torso * 0.86, 0); T.set(x * v[k]!, v[k + 1]!, v[k + 2]!).multiplyScalar(arm).add(S); this.guide(T, x, belly, dt)
      Q.copy(HINT_ELBOW); Q.x *= x
      limb(M[up_]!, M[fore]!, S, T, arm / 2, arm / 2, Q, FRONT); M[up_]!.premultiply(M[B.chest]!); M[fore]!.premultiply(M[B.chest]!)
    }
    let knees = 0
    for (const [k, leg, shin, foot, x] of [[K.FL, B.legL, B.shinL, B.footL, -1], [K.FR, B.legR, B.shinR, B.footR, 1]] as const) {
      S.set(x * s.hip * 0.62 + v[K.hx]! * 0.5, L * (1 + v[K.hy]!) + up * 0.3 + sq * 0.2, v[K.hz]!); T.set(x * (s.hip * 0.62 + v[k]! * L * 0.35), L * (1 + v[k + 1]!) + 0.03 + up * 0.26, v[k + 2]! * L)
      limb(M[leg]!, M[shin]!, S, T, L / 2, L / 2, HINT_KNEE, FRONT, E); knees = Math.max(knees, Math.abs(M[shin]!.elements[14]! - v[K.hz]!)); M[leg]!.premultiply(M[0]!); M[shin]!.premultiply(M[0]!)
      M[foot]!.copy(M[0]!).multiply(A.makeTranslation(E.x, Math.max(0, E.y - 0.03), E.z)).multiply(rot(C, Math.max(0, E.y - 0.05) * 1.4 - Math.max(0, v[k + 2]!) * 0.3 * Math.min(1, Math.abs(this.pace)), x * 0.22, 0))
    }
    // a coat gives way to the knees, and swings back a little later
    this.push += (Math.max(1, Math.min(1.25, (knees + s.limb * 1.6) / (s.hip * 0.96))) - this.push) * Math.min(1, dt * 30); M[B.skirt]!.multiply(A.makeTranslation(0, 0, (this.push - 1) * s.hip * 1.4)).multiply(A.makeScale(1, 1, this.push)) // to the front, its back stays where it is
    // braids, tassels and friends lag behind
    const vx = (this.at.x + this.at.z - this.lastX) / Math.max(dt, 1e-3); this.lastX = this.at.x + this.at.z
    this.bobV += ((-Math.max(-0.5, Math.min(0.5, Math.abs(vx) * 0.12)) + 0.05 * Math.sin(this.t * 1.3) - this.bobbing) * 70 - this.bobV * 6) * h; this.bobbing += this.bobV * h
    if (this.who.head === 'bun') M[B.bob]!.copy(M[B.head]!).multiply(A.makeTranslation(0, R * 1.95, -R * 0.35)).multiply(rot(C, this.bobbing, 0, 0)); else M[B.bob]!.copy(M[B.head]!).multiply(A.makeTranslation(R * 0.55, R * 0.5, -R * 0.7)).multiply(rot(C, -this.bobbing, 0, 0.12))
    M[B.prop]!.copy(M[B.foreR]!).multiply(A.makeTranslation(0, -arm / 2, 0.02)); if (this.who.extra === 'cane' || this.who.extra === 'lamp') { S.setFromMatrixPosition(M[B.prop]!); M[B.prop]!.copy(M[0]!).setPosition(S) }
    if (this.who.extra === 'cat') M[B.friend]!.copy(M[0]!).multiply(A.makeTranslation(-s.hip - 0.3, 0, 0.12)).multiply(rot(C, 0, 0.3 * Math.sin(this.t * 0.5), 0)); else M[B.friend]!.copy(M[B.chest]!).multiply(A.makeTranslation(-s.shoulder * 0.9, s.torso * 0.93, 0.02)).multiply(rot(C, 0, 0.6 * Math.sign(Math.sin(this.t * 0.9 + this.seed)), 0)).multiply(A.makeTranslation(0, Math.max(0, Math.sin(this.t * 6)) * 0.02, 0))
    this.grip.set(0, -arm / 2 - 0.03, 0).applyMatrix4(M[B.foreL]!); for (let i = 0; i < BONES; i++) this.bones.set(this.base + i, M[i]!, this.zone)
  }

  /** The same poses for a living body (life/town): it gets told where its hands go and how it leans, everything else it does by itself: breathe, shift its weight, walk */
  private live(dt: number, h: number, up: number): void {
    const o = this.to, self = this.self!, f = self.person.frame, arm = this.shape.arm, L = this.shape.leg, D = 180 / Math.PI, w = this.voice, joy = this.pose === 'cheer' || this.pose === 'dance', same = (k: number): boolean => o[k] === REST[k] && o[k + 1] === REST[k + 1] && o[k + 2] === REST[k + 2]
    const wide = o[K.elbow]! - 0.35, reach = (k: number, z: 1 | -1): Reach | null => (same(k) ? null : { at: this.aside([o[k + 2]! * arm, f.shoulder[0] + o[k + 1]! * arm, z * (f.shoulder[1] + o[k]! * arm)], z), ...(wide > 0.01 && { elbow: [-0.7 + wide * 1.2, -0.6, z * (0.4 + wide)] as V3 }) }), foot = (k: number, z: number): V3 => [o[k + 2]! * L, f.ankle + L * (1 + o[k + 1]!), z * (f.hip[1] + (o[k]! - 0.12) * L * 0.5)]
    // hands that rest somewhere on their own body. Whoever jumps or ducks lets go of everything
    const own = this.own && self.person.feels.mood === null ? this.own : null, long = f.shoulder[0] - f.wrist, carries = this.lamp && this.shows !== 0 && (!!own || this.pose === 'idle' || this.pose === 'walk'), hand = (s: 0 | 1): Reach | null => { if (carries && !s) return { at: [0.34 * long, f.shoulder[0] - 0.58 * long, f.shoulder[1] + 0.68 * long], elbow: [-0.6, -0.7, 0.5] }; if (!own || s === this.shows) return reach(s ? K.R : K.L, s ? -1 : 1); const h = own.hands[s]; return h && { at: this.fits(h.at), elbow: h.elbow } }
    const free = (s: 0 | 1, g: Grip | Free): Grip | Free => { const h = own?.hands[s]; return carries && !s ? HANGS : 'hold' in g || !own || s === this.shows ? g : h ? { ...h.hold, palm: [-h.palm[2], h.palm[1], h.palm[0]] } : LOOSE }
    // from their chest (z ahead, their right at -x) into the world, for what they carry
    const c = self.person.bones[BONE.chest]!, y0 = f.hip[0] + 0.05; M[B.chest]!.set(-c[2]!, c[1]!, c[0]!, c[1]! * y0 + c[3]!, -c[6]!, c[5]!, c[4]!, c[5]! * y0 + c[7]!, -c[10]!, c[9]!, c[8]!, c[9]! * y0 + c[11]!, 0, 0, 0, 1)
    const see = (g: Grip | Free): Grip | Free => { if (!('hold' in g)) { if (!g.palm) return g; Q.set(...g.palm).transformDirection(M[B.chest]!); return { ...g, palm: [Q.x, Q.y, Q.z] } } S.set(...g.at).applyMatrix4(M[B.chest]!); const at: V3 = [S.x, S.y, S.z]; Q.set(...g.along).transformDirection(M[B.chest]!); if (!g.up) return { ...g, at, along: [Q.x, Q.y, Q.z] }; Q.y = 0; return { ...g, at, along: [Q.x, Q.y, Q.z], long: g.long ?? Math.max(0.2, S.y - this.at.y) } } // a cane stands on the ground, whatever the chest does
    const grips = this.grips(), vx = (this.at.x + this.at.z - this.lastX) / Math.max(dt, 1e-3); this.lastX = this.at.x + this.at.z; this.bobV += ((-Math.max(-0.5, Math.min(0.5, Math.abs(vx) * 0.12)) + 0.05 * Math.sin(this.t * 1.3) - this.bobbing) * 70 - this.bobV * 6) * h; this.bobbing += this.bobV * h
    const up2 = this.pose === 'climb' ? this.grab : null, onto = (h: V3 | Grip | null): Reach | null => (Array.isArray(h) ? { at: h, on: 'street', elbow: [-0.7, -0.3, h === up2!.hands[0] ? 0.7 : -0.7], firm: true } : null), closed = (s: 0 | 1): Grip | Free => { const h = up2!.hands[s]; return !h ? see(free(s, grips[s])) : Array.isArray(h) ? EDGE : h }, ground = (q: V3): V3 => { const x = q[0] - this.at.x, z = q[2] - this.at.z, a = Math.sin(this.yaw), b = Math.cos(this.yaw); return [x * a + z * b, q[1] - this.at.y + f.ankle, z * a - x * b] }
    const puts = up2 ? null : this.puts, down = puts?.k ?? 0, lamp: Reach | null = puts && { at: puts.at, on: 'street', elbow: [-0.6, -0.3, 0.7], firm: true }
    const twist = -o[K.twist]! * D + (own?.twist ?? 0), us = Math.atan2(this.us.x - this.at.x, this.us.z - this.at.z) - this.yaw - o[K.turn]!, side = -Math.atan2(Math.sin(us), Math.cos(us)) * D - 0.7 * twist
    self.move(dt, {
      ...(Math.abs(side) < 115 && this.pose !== 'asleep' && { seen: { from: side - 35, to: side + 35, down: -this.lowest() * D } }),
      at: [this.at.x, this.at.y + up * 0.26, this.at.z], yaw: Math.PI / 2 - this.yaw - o[K.turn]!, ...(up2 ? { reach: [onto(up2.hands[0]), onto(up2.hands[1])], grips: [closed(0), closed(1)], feet: [ground(up2.feet[0]), ground(up2.feet[1])], firm: true, low: 0 }
        : { reach: [lamp ?? hand(0), hand(1)], grips: [see(free(0, grips[0])), see(free(1, grips[1]))], feet: same(K.FL) && same(K.FR) ? null : [foot(K.FL, 1), foot(K.FR, -1)], low: -o[K.hy]! * L + 0.1 * down }),
      lean: up2 ? up2.lean : o[K.lean]! * D + (own?.lean ?? 0) + 26 * down, aside: up2 ? 0 : o[K.side]! * D + (own?.aside ?? 0), tips: up2?.tips ?? 0, twist, nod: up2 && up2.nod !== undefined ? up2.nod : -o[K.nx]! * D + (own?.nod ?? 0), turn: -o[K.ny]! * D, tilt: o[K.nz]! * D + (own?.tilt ?? 0), still: this.pose === 'asleep' ? 1 : 0, sway: -this.bobbing * D,
    })
    if (this.hook) this.hung.set(...this.hook).sub(this.at)
    this.hooks += ((this.hook ? 1 : 0) - this.hooks) * Math.min(1, dt * 14); this.grip.set(...self.fist).lerp(S.copy(this.hung).add(this.at), this.hooks < 0.01 ? 0 : this.hooks)
    if (this.along > -900) this.pet?.update(dt, this.at, yawAt(this.along), this.shape.hip, this.look)
    if (this.things) { const s = this.shape; M[0]!.makeRotationY(this.yaw).setPosition(this.at); M[B.friend]!.copy(M[B.chest]!).multiply(A.makeTranslation(-s.shoulder * 0.95, s.torso * 0.9, 0)).multiply(rot(C, 0, 0.6 * Math.sign(Math.sin(this.t * 0.9 + this.seed)), 0)).multiply(A.makeTranslation(0, Math.max(0, Math.sin(this.t * 6)) * 0.02, 0)); this.things.pose(M) }
    // mood says how they feel, the voice how far the mouth opens
    const talks = w > 0.05 ? chatter(this.t, this.seed, w) : this.pose === 'talk' || joy ? chatter(this.t, this.seed) : null
    const plain = this.pose === 'work' && !this.holds ? 'busy' : this.holds && this.pose !== 'startle' && this.pose !== 'cold' ? 'glad' : FEELS[this.pose] ?? 'calm', turn = Math.abs(side) > 95 ? 6 : (this.t * 0.9 + this.seed * 1.7) % 7 // nobody laughs all the time: one laugh with the eyes shut, then they look at us again. Seen from the side they only smile: an open mouth on the edge of a face is just a hole
    self.face(this.t, { flinch: self.person.feels.flinch, mood: self.person.feels.mood ?? (plain !== 'glad' ? plain : turn < 1.3 ? 'glad' : turn < 3.4 || this.pose === 'cheer' || this.pose === 'wave' ? 'merry' : 'pleased'), says: talks, aside: -this.v[K.ex]!, asleep: this.pose === 'asleep' })
  }
  /** the middle of their face in the world, and how far it is from there to its edge */
  middle(to = new Vector3()): Vector3 { return this.self ? to.set(...this.self.middle) : to.copy(this.at).setY(this.at.y + this.tall - this.shape.head) }
  get round(): number { return this.self?.round ?? this.shape.head }
  /** Their paint is there, so one sees them. Nobody talks before that. */
  get there(): boolean { return this.self?.there ?? true }
  /** something big hangs in front of them, and only their legs would stand out from under it (game/sign.ts) */
  behind = false
  /** far: how many metres they are away. Can we see them from there? Their paint is fetched a little before that, and let go of when they're far behind us */
  seen(far: number, camera: PerspectiveCamera): boolean {
    if (this.self) { if (far > 50) this.self.near(0); else if (far < 44) this.self.near((this.ink.height * this.ink.gl.getPixelRatio()) / 2 / Math.tan((camera.fov * Math.PI) / 360) / Math.max(1, camera.position.distanceTo(this.at) - 0.5)) }
    return far < 34 && !this.behind
  }
  /** Which lamps shine on them now. Once per picture, after update(). */
  light(time: number, camera: PerspectiveCamera): void {
    this.us.copy(camera.position); if (!this.self || this.owed > 0.0131) return
    const s = this.along, z = FACADE - this.out; this.self.light(this.at, { time, zone: this.zone, camera, s, z }); if (this.things) this.things.mesh.visible = this.self.there; this.things?.light(this.at, this.tall, { time, zone: this.zone, camera, s, back: z }); this.pet?.light(time, this.zone, camera, s)
  }
  /** they wave, point and call with their right hand: the left one has a cane or a lantern in it, or it's the wrong side */
  private get other(): boolean { return !!this.self && (this.own ? this.shows === 0 : !!toolsOf(this.who)[1] && ['point', 'beckon', 'wave', 'talk', 'think'].includes(this.pose)) }
  /** What both hands do right now, seen from the chest: how they close round a thing, or how they just hang. The first one is their right, at -x */
  private grips(): [Grip | Free, Grip | Free] {
    const s = this.shape, T = s.torso, z = Math.max(s.chest, s.waist) * 0.95, t = this.t, plays = this.pose === 'work', out = [...HANDS[this.pose]] as [Grip | Free, Grip | Free], both = (one: (x: -1 | 1) => Grip): [Grip, Grip] => [one(-1), one(1)]
    if (this.pose === 'beckon') out[1] = { ...HANDS.beckon[1], closed: 0.42 + 0.34 * Math.sin(t * 5 + 1) } // come here, come here
    if (this.other) { const turned = (g: Grip | Free): Grip | Free => ('hold' in g || !g.palm ? g : { ...g, palm: [-g.palm[0], g.palm[1], g.palm[2]] }), [a, b] = out; out[0] = turned(b); out[1] = turned(a) }
    switch (this.holds) {
      case 'drum': return both(x => { const up = plays ? Math.abs(Math.sin(t * 5.2 + (x > 0 ? 1.57 : 0))) ** 0.8 : 0.25, tip: V3 = [x * 0.06, T * 0.12 + 0.15 + 0.15 * up, z + 0.21], at: V3 = [x * 0.17, T * 0.12 + 0.235 + 0.06 * up, z + 0.06]; return { at, along: [tip[0] - at[0], tip[1] - at[1], tip[2] - at[2]], r: 0.009, hold: { closed: 1, r: 0.009 } } })
      case 'squeezebox': return both(x => ({ at: [x * (0.215 + (plays ? 0.012 * Math.sin(t * 2.6) : 0)), T * 0.4, z + 0.08], along: [0, 1, 0.12], r: 0, hold: { closed: plays ? 0.42 + 0.1 * Math.sin(t * 7 + x) : 0.4, r: 0.05 } }))
      case 'tray': return both(x => ({ at: [x * 0.17, T * 0.32 - 0.022, z + 0.13], along: [x, 0, -0.15], r: 0, hold: { closed: 0.2, r: 0.06 } }))
      case 'basket': return both(x => ({ at: [x * 0.182, T * 0.2 + 0.01, z + 0.15], along: [x * -0.12, 1, 0.1], r: 0, hold: { closed: 0.5, r: 0.075 } }))
      case 'net': return [{ at: [-0.24, T * 0.29, z + 0.085], along: [1, 0.1, 0], r: 0.01, hold: { closed: 1, r: 0.01 } }, { at: [0.1 + (plays ? 0.07 * Math.sin(t * 2.3) : 0), T * 0.2 + (plays ? 0.05 * Math.cos(t * 2.3) : 0), z + 0.15], along: [-0.8, 0.35, -0.3], r: 0.009, hold: { closed: 0.9, r: 0.009, point: 0.35 } }]
      case 'fiddle': { const on = (p: V3): V3 => put(FIDDLE(s), p), a = on([0, 0.03, 0.42]), b = on([0, 0.03, 0.52]), c = on([0, 0.075, 0.19]), d = on([-1, 0.13, 0.19]), bow: V3 = [d[0] - c[0], d[1] - c[1], d[2] - c[2]], far = 0.2 + (plays ? 0.11 * Math.sin(t * 3.4) + 0.03 * Math.sin(t * 6.8) : 0), l = Math.hypot(...bow)
        return [{ at: [c[0] + (bow[0] / l) * far, c[1] + (bow[1] / l) * far, c[2] + (bow[2] / l) * far], along: [-bow[0], -bow[1], -bow[2]], r: 0.008, hold: { closed: 0.85, r: 0.008, point: 0.3 } }, { at: a, along: [b[0] - a[0], b[1] - a[1], b[2] - a[2]], r: 0.017, hold: { closed: 0.95, r: 0.017 } }] }
    }
    const own = this.who.extra; if (own === 'cane') out[1] = { at: [s.shoulder + 0.06, s.leg * 0.1 + T * 0.18, 0.16], along: [0, 0, 1], up: [0, 1, 0], r: 0.018, hold: { closed: 1, r: 0.018 } }; else if (own === 'lamp') out[1] = { at: [s.shoulder + 0.12, T * 0.42, 0.2], along: [0, 0, 1], up: [0, 1, 0], long: 1, r: 0.009, hold: { closed: 1, r: 0.009 } }; else if (own === 'book') out[1] = { at: [s.shoulder + 0.03, T * 0.3, z + 0.02], along: [-0.5, 0.2, 1], r: 0.02, hold: { closed: 0.8, r: 0.02 } }
    return out
  }
}
