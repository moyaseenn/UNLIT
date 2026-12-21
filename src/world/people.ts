/**
 * Everybody who lives in the Six Wicks. A person is built once from a few words
 * (how they are built, what is on their head, what they carry) and then moves by
 * itself: every pose only says where hands, feet, head and face would like to be,
 * and springs take them there, so people breathe, blink, look at you and never snap.
 */
import { Matrix4, Mesh, Vector3, type RawShaderMaterial } from 'three'
import type { OwnerLook } from '../content/town'
import { Bones, limb } from './bones'
import { PAT } from './palette'
import { arc, bez, Pen, rng, Sink, type V2, type V3 } from './pen'
import { TAU } from './strip'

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

export type Pose = 'idle' | 'talk' | 'point' | 'wave' | 'cheer' | 'work' | 'asleep' | 'sit' | 'walk' | 'cold' | 'think' | 'dance' | 'startle' | 'carry' | 'lean' | 'beckon'

// everything a pose may ask for. Hands are measured from their own shoulder in arm lengths (out, up, forward), feet from their hip in leg lengths
const K = { hx: 0, hy: 1, hz: 2, lean: 3, side: 4, twist: 5, nx: 6, ny: 7, nz: 8, L: 9, R: 12, FL: 15, FR: 18, brow: 21, frown: 22, ex: 23, ey: 24, elbow: 25, turn: 26, n: 27 } as const
const REST = new Float32Array(K.n)
REST.set([0.2, -0.93, 0.1], K.L); REST.set([0.2, -0.93, 0.1], K.R); REST.set([0.12, -1, 0], K.FL); REST.set([0.12, -1, 0], K.FR); REST[K.elbow] = 0.35

export interface Colours { skin: string; hair: string; top: string; low: string; trim: string; shoe: string }
/** something bigger than a book that somebody plays or carries in front of them */
export type Holds = 'fiddle' | 'squeezebox' | 'drum' | 'tray' | 'basket' | 'net'
const SKIN = ['skin', 'skinMid', 'skinDark', 'skinDeep'], HAIR = ['hair', 'hair', 'wood', 'redDark', 'cloth', 'mustard'], TOP = ['mint', 'coral', 'teal', 'mustard', 'rose', 'plum', 'stripeB', 'cream', 'violet', 'jade'], LOW = ['navy', 'pants', 'plum', 'wood', 'iron', 'teal']

export function coloursOf(look: OwnerLook, seed: number): Colours {
  const h = Math.imul(seed + 1, 2654435761) >>> 0, r = rng(h), top = TOP[(h >>> 7) % TOP.length]!, low = r.pick(LOW.filter(x => x !== top)), trim = r.pick(['mustard', 'coral', 'cloth', 'teal', 'bloom', 'mint'].filter(x => x !== top && x !== low))
  return { skin: SKIN[(h >>> 3) % 4]!, hair: look.build === 'old' ? 'cloth' : r.pick(HAIR.slice(0, look.build === 'child' ? 4 : 6)), top, low, trim, shoe: r.pick(['navy', 'wood', 'redDark']) }
}

type On = (bone: number, draw: (p: Pen) => void) => void
/** Draws the whole person in pieces, each in the space of the bone it hangs on. */
function body(sink: Sink, base: number, s: Shape, look: OwnerLook, c: Colours, seed: number, holds?: Holds): void {
  const p = new Pen(sink), r = rng(seed * 31 + 5), R = s.head
  const on: On = (bone, draw) => { const from = sink.count; p.free(0, 0, 0); draw(p); for (let i = from; i < sink.count; i++) sink.q[i * 3] = base + bone }
  const has = (e: OwnerLook['extra']): boolean => look.extra === e
  const wide = s.waist > 0.3, dress = look.build === 'round' ? r.chance(0.6) : look.build === 'broad' ? false : r.chance(0.62), coat = look.build === 'tall' || look.build === 'old' || (!dress && look.build === 'small'), long = dress || coat
  const hem = s.leg * (coat ? 0.62 : 0.74)
  const flat = (ink: string, draw: () => void): void => { p.ink(ink, ink === 'ink' ? PAT.ink : PAT.flat); draw() }

  on(B.root, () => flat('shade', () => { p.move(0.05, 0.03, 0.02); p.rx(-Math.PI / 2); const w = Math.max(0.3, s.hip * 1.7); p.poly(arc(0, 0, w, 0, TAU, 18, w * 0.42)) }))
  // ---- below the belt
  on(B.hips, () => { p.ink(long ? c.top : c.low); p.scale(1, 1, 0.84); p.lathe([[s.hip * 0.6, -0.1], [s.hip * 1.02, -0.04], [s.hip * 1.04, 0.05], [s.waist, 0.14]], 12) })
  for (const [leg, shin, foot] of [[B.legL, B.shinL, B.footL], [B.legR, B.shinR, B.footR]] as const) {
    const w = s.limb * 1.3, half = s.leg / 2
    if (!long) on(leg, () => { p.ink(c.low); p.lathe([[w * 1.1, 0.03], [w * 0.95, -half], [0, -half - 0.01]], 7) })
    on(shin, () => { p.ink(long ? 'cloth' : c.low); p.lathe([[w * (long ? 0.66 : 0.95), 0.02], [w * (long ? 0.66 : 0.9), -half * 0.8], [0, -half * 0.82]], 7) })
    on(foot, () => { p.ink(c.shoe); p.lathe([[w * 0.85, 0.09], [w * 1.0, 0.02], [0, 0]], 8); p.move(0, 0.028, 0.045); p.scale(0.82, 0.55, 1.5); p.ball(0, 0, 0, w * 1.35, { seg: 8, rings: 5 }) })
  }
  if (long) on(B.skirt, () => {
    p.scale(1, 1, 0.94); p.ink(c.top)
    const flare = dress ? 1.75 : 1.4, fold = (a: number, y: number): number => 1 + 0.07 * Math.max(0, -y / hem) * Math.cos(a * 6 + seed)
    p.lathe([[s.hip * flare, -hem], [s.hip * (1 + flare) / 2, -hem * 0.5], [Math.max(s.waist, s.hip) * 1.02, 0.02], [s.waist * 1.03, 0.12]], 16, { mod: fold, inside: true })
    p.ink(c.trim); p.lathe([[s.hip * flare * 1.015, -hem], [s.hip * flare * 0.985, -hem + 0.055]], 16, { mod: (a, y) => fold(a, y) })
    if (coat) { p.ink('ink', PAT.ink); p.stroke([[0, -hem], [0.012, 0.1]], 0.012, s.hip * flare * 0.9) }
  })
  // ---- from the belt to the neck
  on(B.chest, () => {
    const T = s.torso
    p.group(() => {
      p.scale(1, 1, wide ? 0.95 : 0.84)
      const prof: V2[] = [[s.waist * 1.02, 0], [s.waist, T * 0.18], [(s.waist + s.chest) / 2, T * 0.42], [s.chest, T * 0.66], [s.chest * 0.93, T * 0.8], [s.shoulder * 0.62, T * 0.93], [0.07, T], [0.05, T + 0.03]]
      if (!long && c.top !== 'stripeB' && r.chance(0.4)) { const n = 7; for (let i = 0; i < n; i++) { const a = (i / n) * T * 0.93, b = ((i + 1) / n) * T * 0.93, at = (y: number): number => { let j = 1; while (j < prof.length - 1 && prof[j]![1] < y) j++; const [r0, y0] = prof[j - 1]!, [r1, y1] = prof[j]!; return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0) }; p.ink(i % 2 ? 'cloth' : c.top); if (i) p.id -= 0; p.lathe([[at(a), a], [at((a + b) / 2), (a + b) / 2], [at(b), b]], 14) } p.ink(c.top); p.lathe(prof.slice(-3), 12) }
      else { p.ink(c.top); p.lathe(prof, 16) }
      if (!long) { p.ink(has('toolbelt') ? 'wood' : c.trim); p.lathe([[s.waist * 1.05, 0.0], [s.waist * 1.06, 0.06]], 14) }
    })
    const front = (y: number): number => (wide ? 0.95 : 0.84) * (y < T * 0.42 ? s.waist : s.chest)
    if (coat) { p.ink(c.trim); for (let i = 0; i < 3; i++) p.ball(0.03, T * (0.22 + i * 0.2), front(T * (0.22 + i * 0.2)) + 0.005, 0.019, { seg: 6, rings: 4 }) }
    if (look.build === 'broad' && !has('apron')) { p.ink(c.low); p.box(-s.chest * 0.5, 0.02, front(0.1) - 0.02, s.chest * 0.5, T * 0.58, front(0.1) + 0.045, { tx: 0.03 }); for (const q of [-1, 1]) p.tube([[q * s.chest * 0.42, T * 0.55, front(T) + 0.01], [q * s.shoulder * 0.55, T * 0.9, 0.1], [q * s.shoulder * 0.5, T * 0.93, -0.05]], 0.026, 5) }
    if (has('apron')) { p.ink('cloth'); p.scale(1, 1, wide ? 0.97 : 0.88); p.lathe([[s.waist * 1.04, 0.0], [s.waist * 1.03, T * 0.2], [s.chest * 1.02, T * 0.62]], 8, { a0: -0.85, a1: 0.85 }) }
    if (has('shawl') || (look.build === 'old' && r.chance(0.5))) { p.ink(c.trim); p.lathe([[s.shoulder * 1.32, T * 0.62], [s.shoulder * 1.22, T * 0.8], [0.09, T * 1.01]], 14, { mod: a => 1 + 0.06 * Math.cos(a * 5) }) }
    else if (r.chance(0.55) && look.build !== 'round') { p.ink(c.trim); p.lathe([[0.075, T - 0.045], [0.12, T - 0.02], [0.115, T + 0.045], [0.07, T + 0.055]], 12); if (r.chance(0.5)) { p.move(0.05, T - 0.02, 0.09); p.rz(0.18); p.box(-0.035, -0.26, 0, 0.035, 0, 0.03) } }
    if (has('bag')) { p.ink('wood'); p.tube([[-s.shoulder * 0.8, T * 0.92, 0.06], [0, T * 0.5, front(T * 0.5) + 0.02], [s.waist * 0.95, 0.04, 0.09]], 0.016, 5); p.box(s.waist * 0.75, -0.2, -0.05, s.waist * 0.75 + 0.2, 0.05, 0.13, { tx: 0.015, tz: 0.015 }) }
  })
  if (holds) on(B.chest, () => {
    const T = s.torso, z = Math.max(s.chest, s.waist) * 0.95
    if (holds === 'fiddle') { p.move(-s.shoulder * 0.75, T * 0.86, z * 0.75); p.ry(-0.5); p.rx(-0.25); p.rz(0.15); p.ink('wood'); p.group(() => { p.scale(1, 0.4, 1); p.ball(0, 0, 0.1, 0.1, { seg: 10, rings: 5 }); p.ball(0, 0, 0.24, 0.085, { seg: 10, rings: 5 }) }); p.ink('ink'); p.tube([[0, 0.03, 0.3], [0, 0.03, 0.52]], 0.014, 4); p.ink('bone'); p.tube([[-0.2, 0.08, 0.13], [0.26, 0.05, 0.2]], 0.009, 3) }
    else if (holds === 'squeezebox') { p.move(0, T * 0.4, z + 0.09); for (let i = 0; i < 5; i++) { p.ink(i % 2 ? 'bone' : 'coral'); p.box(-0.13 + i * 0.052, -0.13, -0.08, -0.08 + i * 0.052, 0.13, 0.08) } p.ink('wood'); for (const q of [-1, 1]) p.box(q * 0.17 - 0.04, -0.15, -0.09, q * 0.17 + 0.04, 0.15, 0.09) }
    else if (holds === 'drum') { p.move(0, T * 0.12, z + 0.2); p.ink('coral', PAT.zigzag, 'bone'); p.lathe([[0.2, -0.14], [0.2, 0.12]], 14); p.ink('mustard'); p.lathe([[0.21, 0.1], [0.21, 0.14]], 14); p.lathe([[0.21, -0.16], [0.21, -0.12]], 14); p.ink('bone'); p.lathe([[0.2, 0.14], [0, 0.145]], 14) }
    else if (holds === 'tray') { p.move(0, T * 0.32, z + 0.2); p.ink('wood'); p.box(-0.26, -0.02, -0.17, 0.26, 0.015, 0.17); for (let i = 0; i < 6; i++) { p.ink(['mustard', 'coral', 'bone'][i % 3]!); p.ball(-0.18 + (i % 3) * 0.18, 0.055, i < 3 ? -0.07 : 0.07, 0.062, { seg: 7, rings: 5 }) } }
    else if (holds === 'basket') { p.move(0, T * 0.2, z + 0.16); p.ink('wood', PAT.lattice, 'mustard'); p.lathe([[0.13, -0.12], [0.19, 0.08]], 12); for (let i = 0; i < 5; i++) { p.ink(i % 2 ? 'mint' : 'teal'); p.group(() => { p.move((i - 2) * 0.07, 0.12, (i % 2) * 0.06 - 0.03); p.rz(0.4 - i * 0.2); p.scale(0.5, 1.3, 0.35); p.ball(0, 0, 0, 0.085, { seg: 8, rings: 5 }) }) } }
    else { p.ink('iron'); for (let i = 0; i < 6; i++) p.tube([[-0.25 + i * 0.1, T * 0.3, z + 0.08], [-0.28 + i * 0.11, -0.1, z + 0.12], [-0.3 + i * 0.12, -s.leg * 0.8, z + 0.05]], 0.009, 3); for (let i = 0; i < 5; i++) p.tube([[-0.27, T * 0.25 - i * 0.13, z + 0.1], [0.3, T * 0.22 - i * 0.13, z + 0.1]], 0.009, 3) }
  })
  if (has('apron') && long) on(B.skirt, () => { p.ink('cloth'); p.scale(1, 1, 0.9); p.lathe([[s.hip * (dress ? 1.75 : 1.4) * 1.0, -hem * 0.82], [Math.max(s.waist, s.hip) * 1.06, 0.03]], 8, { a0: -0.8, a1: 0.8 }) })
  if (has('toolbelt')) on(B.hips, () => { p.ink('wood'); for (const [x, h] of [[-1, 0.13], [0.55, 0.1], [0.95, 0.15]] as V2[]) p.box(x * s.waist - 0.05, 0.05 - h, s.waist * 0.62, x * s.waist + 0.05, 0.1, s.waist * 0.62 + 0.07); p.ink('silver'); p.tube([[-s.waist, 0.05, s.waist * 0.7], [-s.waist - 0.01, 0.22, s.waist * 0.72]], 0.018, 5) })
  // ---- arms
  for (const [up, fore, k] of [[B.armL, B.foreL, -1], [B.armR, B.foreR, 1]] as const) {
    const a = s.arm / 2, w = s.limb
    on(up, () => { p.ink(c.top); p.ball(0, 0, 0, w * 1.3, { seg: 8, rings: 5 }); p.lathe([[w * 1.22, 0], [w * 1.05, -a], [0, -a - 0.02]], 8) })
    on(fore, () => {
      const cuff = coat || r.chance(0.5); p.ink(cuff ? c.top : c.skin); p.ball(0, 0, 0, w * 1.03, { seg: 7, rings: 4 }); p.lathe([[w * 1.03, 0], [w * (cuff ? 1.3 : 0.85), -a * 0.8], [w * 0.6, -a * 0.82]], 8)
      p.ink(c.skin); p.move(0, -a - w * 0.25, 0); p.group(() => { p.scale(0.86, 1.22, 0.8); p.ball(0, 0, 0, w * 1.12, { seg: 9, rings: 6 }) }); const id = p.id; p.ink(c.skin); p.id = id; p.move(k * -w * 0.62, w * 0.3, w * 0.5); p.rz(k * 0.5); p.scale(0.6, 1.3, 0.6); p.ball(0, 0, 0, w * 0.62, { seg: 6, rings: 4 })
    })
  }
  // ---- the head. The face looks along +z
  on(B.head, () => {
    p.ink(c.skin); p.ball(0, R * 0.95, 0, R, { seg: 16, rings: 11 }); p.lathe([[0.055, -0.03], [0.05, 0.04]], 8)
    p.ball(0, R * 0.86, R * 1.0, R * (look.build === 'old' || look.build === 'round' ? 0.24 : 0.16), { seg: 8, rings: 5 })
    for (const q of [-1, 1]) p.ball(q * R * 0.98, R * 0.9, -0.01, R * 0.2, { seg: 6, rings: 4 })
    flat('blush', () => { for (const q of [-1, 1]) p.group(() => { p.move(0, R * 0.95, 0); p.ry(q * 0.68); p.rx(0.2); p.poly(arc(0, 0, R * 0.14, 0, TAU, 9, R * 0.1), R * 1.012) }) })
    if (look.head === 'headscarf') { p.ink(c.trim); p.ball(0, R * 1.03, -R * 0.24, R * 1.13, { seg: 16, rings: 10 }); p.lathe([[R * 1.2, -R * 0.42], [R * 1.0, -R * 0.05], [R * 0.78, R * 0.34]], 14, { mod: a => 1 + 0.05 * Math.cos(a * 4) }) }
    const shell = (ink: string, lift = 0.06): void => { p.ink(ink); p.ball(0, R * (0.99 + lift), -R * 0.2, R * 1.05, { seg: 14, rings: 9 }) }
    if (look.head === 'curls') { p.ink(c.hair); shell(c.hair, 0.1); for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU, up = i % 2 ? 1.62 : 1.25; p.ball(Math.sin(a) * R * 0.86, R * up, Math.cos(a) * R * 0.62 - R * 0.28, R * 0.42, { seg: 7, rings: 5 }) } }
    if (look.head === 'short' || look.head === 'goggles') { shell(c.hair, 0.12); for (let i = 0; i < 4; i++) p.group(() => { p.move((i - 1.5) * R * 0.42, R * 1.78, R * 0.52); p.rx(0.7); p.scale(1, 1, 1.6); p.ball(0, 0, 0, R * 0.26, { seg: 6, rings: 4 }) }) }
    if (look.head === 'bun' || look.head === 'braid') { shell(c.hair, 0.08); p.group(() => { p.move(0, R * 1.62, R * 0.52); p.rx(0.55); p.scale(1.7, 0.6, 0.8); p.ball(0, 0, 0, R * 0.42, { seg: 9, rings: 5 }) }) }
    if (look.head === 'bald') { p.ink(c.hair); for (const q of [-1, 1]) p.group(() => { p.move(q * R * 0.86, R * 0.98, -R * 0.36); p.ry(q * 0.5); p.scale(0.5, 0.85, 1.5); p.ball(0, 0, 0, R * 0.42, { seg: 8, rings: 6 }) }) }
    if (look.head === 'cap') { shell(c.hair, 0.02); p.ink(c.low); p.lathe([[R * 1.05, R * 1.28], [R * 1.12, R * 1.5], [R * 1.3, R * 1.72], [R * 1.1, R * 1.92], [0, R * 1.98]], 14); p.ink('ink', PAT.ink); p.group(() => { p.move(0, R * 1.3, R * 0.82); p.rx(0.25); p.scale(1, 0.16, 0.75); p.ball(0, 0, 0, R * 0.82, { seg: 10, rings: 5 }) }); p.ink('mustard'); p.ball(0, R * 1.52, R * 1.14, R * 0.13, { seg: 6, rings: 4 }) }
    if (look.head === 'hat') { shell(c.hair, 0.02); p.ink(c.low); p.group(() => { p.move(0, R * 1.42, 0); p.rz(0.07); p.lathe([[R * 1.9, -0.012], [R * 1.94, 0.012], [R * 1.0, 0.04], [R * 0.92, R * 0.75], [R * 0.72, R * 0.95], [0, R * 0.9]], 16); p.ink(c.trim); p.lathe([[R * 1.02, 0.035], [R * 1.0, R * 0.26]], 14) }) }
    if (look.head === 'hood') { p.ink(c.top); p.lathe([[R * 1.05, -R * 0.1], [R * 1.28, R * 0.6], [R * 1.2, R * 1.5], [R * 0.6, R * 2.1], [0, R * 2.35]], 14, { a0: 0.62, a1: TAU - 0.62, inside: true }) }
    if (look.head === 'turban') { p.ink(c.trim); for (const [y, w, h] of [[1.36, 1.13, 0.34], [1.68, 1.05, 0.34], [1.96, 0.78, 0.3]] as V3[]) p.group(() => { p.move(0, R * y, -R * 0.06); p.rz(0.1); p.scale(1, h / w * 1.1, 1); p.ball(0, 0, 0, R * w, { seg: 13, rings: 6 }) }); p.ink('mustard'); p.ball(0, R * 1.62, R * 1.08, R * 0.13, { seg: 6, rings: 4 }) }
    if (look.head === 'helmet') { p.ink(c.trim); p.lathe([[R * 1.24, R * 1.2], [R * 1.26, R * 1.28], [R * 1.1, R * 1.34], [R * 1.0, R * 1.75], [R * 0.6, R * 2.02], [0, R * 2.08]], 14); p.ink('glow', PAT.flat); p.ball(0, R * 1.6, R * 1.08, R * 0.2, { seg: 8, rings: 5 }) }
    if (look.head === 'goggles') { p.ink('wood'); p.lathe([[R * 1.12, R * 1.4], [R * 1.12, R * 1.58]], 14); for (const q of [-1, 1]) p.group(() => { p.move(q * R * 0.36, R * 1.5, R * 1.06); p.ink('copper'); p.rx(Math.PI / 2 - 0.25); p.lathe([[R * 0.33, -0.02], [R * 0.33, 0.035]], 10); p.ink('ice'); p.lathe([[R * 0.26, 0.02], [0, 0.03]], 10) }) }
    if (has('beard')) { p.ink(c.hair === 'mustard' ? 'wood' : c.hair); p.group(() => { p.move(0, R * 0.32, R * 0.55); p.scale(1.15, 1.35, 0.75); p.ball(0, 0, 0, R * 0.62, { seg: 10, rings: 7 }) }); p.group(() => { p.move(0, R * 0.62, R * 0.98); p.scale(1.7, 0.6, 0.6); p.ball(0, 0, 0, R * 0.26, { seg: 8, rings: 5 }) }) }
    if (has('moustache')) { p.ink(c.hair); for (const q of [-1, 1]) p.group(() => { p.move(q * R * 0.26, R * 0.66, R * 0.99); p.rz(q * -0.35); p.scale(1.5, 0.55, 0.6); p.ball(0, 0, 0, R * 0.26, { seg: 8, rings: 5 }) }) }
    if (has('glasses')) { p.ink('iron'); for (const q of [-1, 1]) p.group(() => { p.move(0, R * 1.02, 0); p.ry(q * 0.4); p.move(0, 0, R * 1.1); p.ring(R * 0.27, R * 0.04, 14, 4) }); p.tube([[-R * 0.18, R * 1.05, R * 1.12], [R * 0.18, R * 1.05, R * 1.12]], R * 0.035, 4) }
  })
  // the living part of the face
  on(B.eyes, () => flat('ink', () => { for (const q of [-1, 1]) p.group(() => { p.ry(q * 0.38); p.poly(arc(0, 0, R * 0.108, 0, TAU, 10, R * 0.175), R * 1.018) }) }))
  for (const [bone, q] of [[B.browL, -1], [B.browR, 1]] as const) on(bone, () => { p.ink(c.hair === 'cloth' ? 'ink' : c.hair); p.ry(q * 0.4); p.stroke([[-R * 0.17, -R * 0.02], [0, R * 0.045], [R * 0.17, -R * 0.02]], R * 0.075, R * 1.03, { taper: 'both' }) })
  const mouth = (bone: number, draw: () => void): void => on(bone, () => flat('ink', draw))
  mouth(B.smile, () => p.stroke(arc(0, R * 0.22, R * 0.3, Math.PI * 1.22, Math.PI * 1.78, 9), R * 0.07, 0))
  mouth(B.flat, () => p.stroke([[-R * 0.18, 0], [0, R * 0.015], [R * 0.18, -R * 0.01]], R * 0.065, 0))
  mouth(B.oh, () => p.poly(arc(0, 0, R * 0.1, 0, TAU, 10, R * 0.13)))
  mouth(B.open, () => { p.poly([...arc(0, R * 0.1, R * 0.26, Math.PI, TAU, 10, R * 0.34)]); p.ink('bloom', PAT.flat); p.poly(arc(0, -R * 0.12, R * 0.13, 0, TAU, 8, R * 0.07), 0.004) })
  if (look.head === 'bun') on(B.bob, () => { p.ink(c.hair); p.ball(0, R * 0.32, 0, R * 0.55, { seg: 10, rings: 7 }); p.ink(c.trim); p.tube([[-R * 0.7, R * 0.42, 0.02], [R * 0.7, R * 0.2, 0.05]], R * 0.05, 4) })
  if (look.head === 'braid') on(B.bob, () => { p.ink(c.hair); for (let i = 0; i < 5; i++) p.ball((i % 2 ? 1 : -1) * R * 0.08, -i * R * 0.42, -0.02 - i * 0.008, R * (0.36 - i * 0.035), { seg: 7, rings: 5 }); p.ink(c.trim); p.ball(0, -5 * R * 0.41, -0.06, R * 0.2, { seg: 6, rings: 4 }) })
  // what they carry
  on(B.prop, () => {
    if (has('cane')) { p.ink('wood'); p.tube([[0.09, 0.03, 0], [0.05, 0.09, 0], [0, 0.05, 0], [0, -s.leg - s.torso * 0.3, 0]], 0.02, 6) }
    if (has('book')) { p.ink(c.trim === 'cloth' ? 'coral' : c.trim); p.box(-0.02, -0.13, -0.1, 0.045, 0.13, 0.1); p.ink('cloth'); p.box(-0.012, -0.12, -0.093, 0.036, 0.137, 0.106) }
    if (has('lamp')) { p.ink('iron'); p.tube([[0, 0, 0], [0, -0.08, 0]], 0.012, 4); p.lathe([[0.02, -0.06], [0.1, -0.12], [0.1, -0.14]], 8); p.lathe([[0.09, -0.34], [0.09, -0.37], [0, -0.38]], 8); p.ink('glass', PAT.flat); p.lathe([[0.08, -0.34], [0.09, -0.24], [0.08, -0.14]], 8) }
  })
  on(B.friend, () => {
    if (has('bird')) { p.ink('bloom'); p.group(() => { p.move(0, 0.07, 0); p.scale(0.85, 1, 1.25); p.ball(0, 0, 0, 0.07, { seg: 9, rings: 6 }) }); p.ball(0, 0.16, 0.05, 0.05, { seg: 8, rings: 6 }); p.ink('mustard'); p.lathe([[0, 0]], 3); p.group(() => { p.move(0, 0.16, 0.095); p.rx(Math.PI / 2); p.lathe([[0.018, 0], [0, 0.05]], 5) }); p.ink('teal'); p.box(-0.03, 0.02, -0.19, 0.03, 0.06, -0.06, { tx: 0.01 }); flat('ink', () => { for (const q of [-1, 1]) p.group(() => { p.move(0, 0.17, 0.05); p.ry(q * 1.1); p.poly(arc(0, 0, 0.009, 0, TAU, 7), 0.05) }) }) }
    if (has('cat')) { const fur = r.pick(['navy', 'cloth', 'mustard']); p.ink(fur); p.group(() => { p.move(0, 0.13, -0.02); p.scale(0.85, 1.25, 1); p.ball(0, 0, 0, 0.11, { seg: 10, rings: 7 }) }); p.ball(0, 0.3, 0.03, 0.082, { seg: 10, rings: 7 }); for (const q of [-1, 1]) p.group(() => { p.move(q * 0.045, 0.355, 0.02); p.rz(q * -0.25); p.lathe([[0.032, 0], [0, 0.065]], 4) }); p.tube(bez([0.06, 0.03, 0] as unknown as V2, [0.25, 0.02], [0.27, 0.2], [0.17, 0.26], 8).map(([x, y]) => [x, y, -0.06] as V3), 0.02, 5); flat(fur === 'navy' ? 'glow' : 'ink', () => { for (const q of [-1, 1]) p.group(() => { p.move(0, 0.31, 0.03); p.ry(q * 0.42); p.poly(arc(0, 0, 0.013, 0, TAU, 8, 0.017), 0.084) }) }) }
  })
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
  /** metres a second while walking */
  pace = 0
  /** somebody or something worth looking at, in the world */
  look: Vector3 | null = null
  /** 0 mouth shut, 1 wide open, while a voice plays */
  voice = 0
  /** makes them a bit bigger for one beat: a hop of joy, a fright */
  private hop = 0; private hopV = 0
  private v = REST.slice(); private s = new Float32Array(K.n); private to = REST.slice()
  private t: number; private phase = 0; private blink = 2; private base: number
  private bobbing = 0; private bobV = 0; private lastX = 0

  constructor(private bones: Bones, mat: RawShaderMaterial, readonly who: OwnerLook, private seed: number, colours: Partial<Colours> = {}, holds?: Holds) {
    this.shape = BUILD[who.build]; this.base = bones.take(BONES); this.t = seed * 3.7
    const sink = new Sink(); body(sink, this.base, this.shape, who, { ...coloursOf(who, seed), ...colours }, seed, holds)
    this.mesh = new Mesh(sink.build(), mat); this.mesh.frustumCulled = false
    this.v.set(REST)
  }
  get tall(): number { const s = this.shape; return s.leg + s.torso + s.head * 2 }
  dispose(): void { this.mesh.geometry.dispose(); this.mesh.removeFromParent(); this.bones.give(this.base) }
  jump(k = 1): void { this.hopV += 3.4 * k }

  private aim(dt: number): void {
    const o = this.to, t = this.t, b = Math.sin(t * 1.9), slow = Math.sin(t * 0.43 + this.seed), P = (k: number, x: number, y: number, z: number): void => { o[k] = x; o[k + 1] = y; o[k + 2] = z }
    o.set(REST); o[K.hx] = 0.03 * slow; o[K.side] = -0.03 * slow; o[K.lean] = this.shape.stoop + 0.012 * b; o[K.nx] = -this.shape.stoop * 0.8; o[K.nz] = 0.05 * Math.sin(t * 0.7 + this.seed)
    switch (this.pose) {
      case 'talk': { const g = Math.sin(t * 2.6), h = Math.sin(t * 1.7 + 1); P(K.R, 0.18 + 0.12 * g, -0.42 + 0.16 * h, 0.6); P(K.L, 0.2 - 0.08 * h, -0.62 + 0.1 * g, 0.42); o[K.nx]! += 0.06 * Math.sin(t * 3.1); o[K.brow] = 0.4 + 0.4 * h; o[K.lean]! += 0.03; break }
      case 'point': P(K.R, 0.86, 0.26 + 0.05 * Math.sin(t * 2.4), 0.36); P(K.L, 0.1, -0.5, 0.18); o[K.elbow] = 0.8; o[K.twist] = -0.2; o[K.brow] = 0.6; break
      case 'beckon': P(K.R, 0.42 + 0.16 * Math.sin(t * 5), 0.42, 0.45 + 0.1 * Math.cos(t * 5)); o[K.brow] = 0.8; o[K.lean]! += 0.08; break
      case 'wave': P(K.R, 0.42 + 0.26 * Math.sin(t * 8), 0.82, 0.2); o[K.brow] = 0.9; o[K.nz] = 0.12; break
      case 'cheer': { const j = Math.abs(Math.sin(t * 5.2)); P(K.L, 0.36, 0.8 + 0.12 * j, 0.1); P(K.R, 0.36, 0.8 + 0.12 * (1 - j), 0.1); o[K.hy] = 0.16 * j; P(K.FL, 0.16, -1 + 0.16 * j, 0); P(K.FR, 0.16, -1 + 0.16 * j, 0); o[K.brow] = 1; o[K.nx] = -0.16; break }
      case 'work': { const a = Math.sin(t * 3.2), c = Math.cos(t * 3.2); P(K.R, -0.12 + 0.1 * a, -0.45 + 0.12 * c, 0.62); P(K.L, -0.1, -0.5, 0.58); o[K.lean]! += 0.12; o[K.nx]! += 0.22; o[K.elbow] = 0.7; o[K.ey] = -0.5; break }
      case 'carry': P(K.R, -0.05, -0.42, 0.62); P(K.L, -0.05, -0.42, 0.62); o[K.elbow] = 0.6; o[K.lean] = this.shape.stoop - 0.06; break
      case 'think': P(K.R, -0.42, 0.02, 0.42); P(K.L, -0.42, -0.42, 0.32); o[K.nz] = 0.2; o[K.nx] = -0.1; o[K.ey] = 0.7; o[K.brow] = 0.5; o[K.frown] = 0.4; o[K.elbow] = 0.3; break
      case 'cold': { const sh = Math.sin(t * 31) * 0.012; P(K.R, -0.62, -0.3 + sh, 0.34); P(K.L, -0.62, -0.36 - sh, 0.34); o[K.lean] = this.shape.stoop + 0.16; o[K.nx] = 0.12; o[K.hx] = sh; o[K.frown] = 0.6; o[K.elbow] = 0.2; P(K.FL, 0.02, -1, 0); P(K.FR, 0.02, -1, 0); break }
      case 'lean': P(K.R, 0.5, -0.32, 0.12); P(K.L, 0.1, -0.5, 0.16); o[K.side] = 0.16; o[K.hx] = 0.16; P(K.FR, -0.2, -0.98, 0.16); o[K.nz] = -0.1; o[K.elbow] = 0.9; break
      case 'sit': o[K.hy] = -0.52; P(K.FL, 0.16, -0.48, 0.86); P(K.FR, 0.16, -0.48, 0.86); P(K.L, 0.0, -0.6, 0.55); P(K.R, 0.0, -0.6, 0.55); break
      case 'asleep': o[K.hy] = -0.52; P(K.FL, 0.2, -0.48, 0.86); P(K.FR, 0.12, -0.48, 0.9); P(K.L, -0.5, -0.62, 0.4); P(K.R, -0.5, -0.58, 0.42); o[K.lean] = 0.16 + 0.03 * Math.sin(t * 1.1); o[K.nx] = 0.52 + 0.05 * Math.sin(t * 1.1); o[K.nz] = 0.3; break
      case 'dance': { const g = Math.sin(t * 4.4), h = Math.sin(t * 8.8); P(K.L, 0.5, 0.35 + 0.35 * g, 0.25); P(K.R, 0.5, 0.35 - 0.35 * g, 0.25); o[K.hx] = 0.16 * g; o[K.hy] = -0.05 + 0.05 * Math.abs(h); o[K.side] = -0.16 * g; o[K.nz] = 0.18 * g; P(K.FL, 0.2 + 0.1 * g, -1 + 0.14 * Math.max(0, g), 0); P(K.FR, 0.2 - 0.1 * g, -1 + 0.14 * Math.max(0, -g), 0); o[K.turn] = 0.4 * Math.sin(t * 1.1); o[K.brow] = 0.7; break }
      case 'startle': P(K.L, 0.62, 0.32, 0.4); P(K.R, 0.62, 0.36, 0.4); o[K.lean] = -0.18; o[K.nx] = -0.12; o[K.brow] = 1.4; P(K.FL, 0.26, -1, 0.1); P(K.FR, 0.26, -1, -0.16); break
      case 'walk': break
      default: if (Math.sin(t * 0.31 + this.seed * 2) > 0.55) { P(K.L, -0.32, -0.62, -0.42); P(K.R, -0.32, -0.62, -0.42) } else if (Math.sin(t * 0.23 + this.seed) > 0.62) { P(K.R, 0.12, -0.5, 0.1); o[K.elbow] = 1; o[K.side] = 0.05 }
    }
    const v = Math.abs(this.pace)
    if (v > 0.05) {
      this.phase += dt * (2.6 + (v * 2.5) / (this.shape.leg + 0.25)); const f = this.phase, g = Math.min(1, v / 1.6), step = 0.32 + 0.24 * g
      for (const [k, h] of [[K.FL, 0], [K.FR, Math.PI]] as const) { const a = f + h; o[k] = 0.08; o[k + 1] = -1 + 0.22 * Math.max(0, Math.cos(a)) * g; o[k + 2] = Math.sin(a) * step }
      if (this.pose === 'walk' || this.pose === 'idle') { P(K.L, 0.16, -0.9, -Math.sin(f) * 0.42 * g); P(K.R, 0.16, -0.9, Math.sin(f) * 0.42 * g) }
      o[K.hy]! += 0.05 * Math.abs(Math.cos(f)) - 0.04; o[K.lean]! += 0.07 * g; o[K.twist] = 0.1 * Math.sin(f)
    }
    if (this.look && this.pose !== 'asleep') {
      const h = this.at.y + this.tall - this.shape.head, x = this.look.x - this.at.x, z = this.look.z - this.at.z, y = Math.atan2(this.look.y - h, Math.hypot(x, z))
      let a = Math.atan2(x, z) - this.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); const turn = Math.max(-1, Math.min(1, a))
      o[K.ny] = turn * 0.72; o[K.ex] = Math.max(-1, Math.min(1, (a - turn * 0.72) * 2)); o[K.nx]! -= Math.max(-0.4, Math.min(0.5, y)) * 0.7; o[K.twist]! += turn * 0.14
    } else if (this.pose !== 'work' && this.pose !== 'think') { o[K.ny] = 0.35 * Math.sin(t * 0.37 + this.seed); o[K.ex] = Math.sin(t * 0.61 + this.seed) > 0.4 ? 0.7 : 0 }
  }

  update(dt: number): void {
    this.t += dt; this.aim(dt)
    const s = this.shape, v = this.v, q = this.s, o = this.to, h = Math.min(dt, 1 / 30)
    for (let i = 0; i < K.n; i++) { const k = i >= K.brow ? 18 : i >= K.FL ? 26 : i >= K.L ? 13 : i >= K.nx ? 11 : 9; q[i]! += ((o[i]! - v[i]!) * k * k - 2 * 0.82 * k * q[i]!) * h; v[i]! += q[i]! * h }
    this.hopV += (-this.hop * 160 - this.hopV * 9) * h; this.hop += this.hopV * h; const up = Math.max(0, this.hop), sq = Math.min(0, this.hop)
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
    HINT_ELBOW.set(0.2 + v[K.elbow]!, -0.55, -0.7)
    for (const [k, up_, fore, x] of [[K.L, B.armL, B.foreL, -1], [K.R, B.armR, B.foreR, 1]] as const) {
      S.set(x * s.shoulder, s.torso * 0.86, 0); T.set(S.x + x * v[k]! * arm, S.y + v[k + 1]! * arm, v[k + 2]! * arm); Q.copy(HINT_ELBOW); Q.x *= x
      limb(M[up_]!, M[fore]!, S, T, arm / 2, arm / 2, Q, FRONT); M[up_]!.premultiply(M[B.chest]!); M[fore]!.premultiply(M[B.chest]!)
    }
    for (const [k, leg, shin, foot, x] of [[K.FL, B.legL, B.shinL, B.footL, -1], [K.FR, B.legR, B.shinR, B.footR, 1]] as const) {
      S.set(x * s.hip * 0.62 + v[K.hx]! * 0.5, L * (1 + v[K.hy]!) + up * 0.3 + sq * 0.2, v[K.hz]!); T.set(x * (s.hip * 0.62 + v[k]! * L * 0.35), L * (1 + v[k + 1]!) + 0.03 + up * 0.26, v[k + 2]! * L)
      limb(M[leg]!, M[shin]!, S, T, L / 2, L / 2, HINT_KNEE, FRONT, E); M[leg]!.premultiply(M[0]!); M[shin]!.premultiply(M[0]!)
      M[foot]!.copy(M[0]!).multiply(A.makeTranslation(E.x, Math.max(0, E.y - 0.03), E.z)).multiply(rot(C, Math.max(0, E.y - 0.05) * 1.4 - Math.max(0, v[k + 2]!) * 0.3 * Math.min(1, Math.abs(this.pace)), x * 0.22, 0))
    }
    // braids, tassels and friends lag behind
    const vx = (this.at.x + this.at.z - this.lastX) / Math.max(dt, 1e-3); this.lastX = this.at.x + this.at.z
    this.bobV += ((-Math.max(-0.5, Math.min(0.5, Math.abs(vx) * 0.12)) + 0.05 * Math.sin(this.t * 1.3) - this.bobbing) * 70 - this.bobV * 6) * h; this.bobbing += this.bobV * h
    if (this.who.head === 'bun') M[B.bob]!.copy(M[B.head]!).multiply(A.makeTranslation(0, R * 1.95, -R * 0.35)).multiply(rot(C, this.bobbing, 0, 0)); else M[B.bob]!.copy(M[B.head]!).multiply(A.makeTranslation(R * 0.55, R * 0.5, -R * 0.7)).multiply(rot(C, -this.bobbing, 0, 0.12))
    M[B.prop]!.copy(M[B.foreR]!).multiply(A.makeTranslation(0, -arm / 2, 0.02)); if (this.who.extra === 'cane' || this.who.extra === 'lamp') { S.setFromMatrixPosition(M[B.prop]!); M[B.prop]!.copy(M[0]!).setPosition(S) }
    if (this.who.extra === 'cat') M[B.friend]!.copy(M[0]!).multiply(A.makeTranslation(-s.hip - 0.3, 0, 0.12)).multiply(rot(C, 0, 0.3 * Math.sin(this.t * 0.5), 0)); else M[B.friend]!.copy(M[B.chest]!).multiply(A.makeTranslation(-s.shoulder * 0.9, s.torso * 0.93, 0.02)).multiply(rot(C, 0, 0.6 * Math.sign(Math.sin(this.t * 0.9 + this.seed)), 0)).multiply(A.makeTranslation(0, Math.max(0, Math.sin(this.t * 6)) * 0.02, 0))
    for (let i = 0; i < BONES; i++) this.bones.set(this.base + i, M[i]!, this.zone)
  }
}
