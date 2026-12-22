// Clothes for everybody in town, sewn on our girl's measures and fitted to whoever wears them (fit in person/frame.ts). They hang on the bones of a living body (person/person.ts).
// A skirt hangs on its own panels, so knees push it out. Its folds lie where the painter has painted them: both ask foldAt. All of it in metres: x ahead, y up, z to their own right.
import { add, clamp, mix, soft, through, type Flesh, type Mark, type V2, type V3 } from '../flesh'
import { INK, LINE } from '../ink'
import { CHILD, fit, type Frame } from '../person/frame'
import { BONE, SKIRT } from '../person/person'
import { skirted, type Wear } from './wear'

// ---- where everything lies on the painted sheet: left, top, wide, high in dots. Round things are unrolled, 0 in front is in the middle
export type Cloth = 'torso' | 'skirt' | 'sleeve' | 'leg' | 'boot' | 'apron' | 'wrap' | 'end' | 'bag' | 'dark' | 'knob' | 'iron' | 'edge'
export const CLOTHES: V2 = [768, 448]
export const ROOM: Record<Cloth, readonly [number, number, number, number]> = { torso: [2, 2, 412, 146], sleeve: [418, 2, 128, 146], leg: [550, 2, 108, 146], boot: [662, 2, 104, 80], skirt: [2, 152, 508, 200], apron: [514, 152, 172, 200], bag: [690, 86, 76, 76], dark: [690, 166, 36, 30], knob: [730, 166, 36, 30], iron: [690, 200, 36, 30], edge: [730, 200, 36, 152], wrap: [2, 356, 380, 88], end: [386, 356, 200, 88] }
export const on = (part: Cloth, u: number, v: number): V2 => { const [x, y, w, h] = ROOM[part]; return [(x + clamp(u) * w) / CLOTHES[0], (y + clamp(v) * h) / CLOTHES[1]] }

const tau = Math.PI * 2, u = (a: number): number => a / tau + 0.5
/** which part of them it is, for the pen. Head and hands have their own (1 to 7, head.ts and somebody.ts), so neighbours differ */
const THING = { trunk: 0, arms: [5, 6], legs: [4, 3], wrap: 7, apron: 2, hung: 1 } as const
/** The heights of a skirt, 0 at the waist .. 1 at the hem */
export const DOWN = [0, 0.09, 0.2, 0.34, 0.5, 0.66, 0.83, 1]
/** Folds of a skirt: 1 on the ridge of one .. -1 in the valley between two, for every angle round the body */
export const foldAt = (w: Pick<Wear, 'folds' | 'way'>, a: number): number => 2 * Math.abs(Math.cos((w.folds * a) / 2 + w.way + 0.55 * Math.sin(a * 2 + w.way * 3))) - 1

/** Sews it all into `f`. Gives back how far out a hand has to hang so it stays outside the cloth */
export function clothes(f: Flesh, w: Wear, fr: Frame): number {
  const to = fit(fr), thick = fr.size.thick, long = skirted(w), foot = fr.size.foot, fat = Math.max(0, fr.weight - 0.3), woman = w.cut === 'bodice' ? 1 : 0
  const mark = (thing: number, line: number, round: number, ink: number): Omit<Mark, 'bone'> => ({ thing, line: line as Mark['line'], round, ink })
  /** what a place on the trunk hangs on: it bends softly at the waist and at the neck */
  const trunk = (y: number): Pick<Mark, 'bone' | 'also' | 'share'> => (y < 0.55 ? { bone: BONE.hips } : y < 0.69 ? { bone: BONE.hips, also: BONE.chest, share: soft(0.55, 0.69, y) } : y < 0.83 ? { bone: BONE.chest } : { bone: BONE.chest, also: BONE.neck, share: soft(0.83, 0.9, y) })

  // ---- from the neck to the belt: [how high, how deep, how wide], and how it falls over the belt
  const LONGER = w.cut === 'jacket' ? 0.455 : 0.475, out = w.cut === 'jacket' ? 1.13 : w.cut === 'coat' ? 1.1 : w.cut === 'sweater' ? 1.07 : 1
  const upper: number[][] = [[0.905, 0.05, 0.054], [0.872, 0.062, 0.074], [0.842, 0.078, 0.104], [0.805, 0.093 + 0.004 * woman, 0.13], [0.755, 0.103 + 0.008 * woman, 0.139], [0.705, 0.105, 0.137], [0.655, 0.104, 0.134], ...(w.cut === 'jacket' || w.cut === 'sweater' ? [[0.6, 0.106, 0.137], [0.545, 0.11, 0.142], [LONGER + 0.022, 0.112 * (w.cut === 'jacket' ? 1.04 : 1.02), 0.146 * (w.cut === 'jacket' ? 1.04 : 1.02)], [LONGER, w.cut === 'jacket' ? 0.118 : 0.107, w.cut === 'jacket' ? 0.152 : 0.139]] : [[0.625, 0.107, 0.137], [0.604, 0.1, 0.13]])].map(([y, x, z]) => [y!, x! * mix(1, out, soft(0.85, 0.72, y!)), z! * mix(1, out, soft(0.85, 0.72, y!))])
  /** the surface of what they wear above the belt. off: that far away from the cloth */
  const chest = (y: number, a: number, off = 0): V3 => { let i = 0; while (i < upper.length - 2 && upper[i + 1]![0]! > y) i++; const p = upper[i]!, q = upper[i + 1]!, t = clamp((p[0]! - y) / (p[0]! - q[0]!)), [, x, z] = through(upper, i + t) as [number, number, number], at = to([Math.cos(a) * x, y, Math.sin(a) * z]); return [at[0] + Math.cos(a) * off, at[1], at[2] + Math.sin(a) * off] }
  const TRUNK = mark(THING.trunk, LINE.full, 0.12 * Math.max(1, thick), INK.wing), high = upper[0]![0]!, low = upper[upper.length - 1]![0]!, rows = upper.length * 2 - 1, cols = 22
  f.sheet(Array.from({ length: rows }, (_, j) => { const i = j / 2, a0 = Math.floor(i), y = j % 2 ? (upper[a0]![0]! + upper[a0 + 1]![0]!) / 2 : upper[a0]![0]!; return Array.from({ length: cols + 1 }, (_, k) => { const a = (k / cols) * tau - Math.PI; return { at: chest(y, a, y < 0.8 ? 0.0035 * Math.sin(a * 5 + w.way + y * 19) : 0), paper: on('torso', u(a), (0.93 - y) / 0.5), mark: { ...TRUNK, ...trunk(y) } } }) }), { back: true })
  if (!long && low < 0.55) f.sheet([[low, 0], [low + 0.004, -0.014], [low + 0.05, -0.02]].map(([y, d]) => Array.from({ length: cols + 1 }, (_, k) => { const a = (k / cols) * tau - Math.PI; return { at: chest(Math.max(y!, low), a, d!), paper: on('dark', 0.5, 0.5), mark: { ...TRUNK, line: LINE.none as Mark['line'], ink: INK.never, ...trunk(y!) } } }))) // it is dark inside a jacket
  void high

  // ---- a skirt or the long part of a coat. top and hem in our girl's measures
  const TOP = 0.612, HEM = mix(0.545, 0.02, w.hem), panel = (a: number, row: number): Pick<Mark, 'bone' | 'also' | 'share'> => { const t = ((a / tau + 1) % 1) * SKIRT.round, k = Math.floor(t) % SKIRT.round; return { bone: BONE.skirt + row * SKIRT.round + k, also: BONE.skirt + row * SKIRT.round + ((k + 1) % SKIRT.round), share: t - Math.floor(t) } }
  const flare = long ? mix(1, w.flare, 1 - 0.45 * Math.min(1, fat / 0.6)) : 1.12
  /** the surface of the skirt: v 0 at the waist .. 1 at the hem */
  const skirt = (v: number, a: number, off = 0, hem = HEM): V3 => {
    const y = mix(TOP, hem, v), c = Math.cos(a), s = Math.sin(a), flat = (h: number, k: number): V3 => to([c * 0.107 * k, h, s * 0.138 * k]), here = flat(y, mix(0.92, 1.06, soft(0, 0.16, v))), hip = Math.max(...[0.6, 0.57, 0.54, 0.5].filter(h => h >= y - 1e-6).map(h => { const p = flat(h, 1.04); return Math.hypot(p[0], p[2]) }), 0)
    const r0 = Math.hypot(here[0], here[2]), wide = mix(1, flare, Math.max(0, (v - 0.12) / 0.88) ** 1.05), r = Math.max(r0 * (v > 0.16 ? wide : 1), hip * mix(1, wide, 0.8)) * (1 + w.deep * Math.min(1, v * 1.25) ** 1.2 * foldAt(w, a)) + off, d = Math.atan2(here[2], here[0])
    return [Math.cos(d) * r, here[1] + (v > 0.9 ? -0.007 * foldAt(w, a) : 0), Math.sin(d) * r]
  }
  const hang = (y: number, a: number): Pick<Mark, 'bone' | 'also' | 'share'> => (y > 0.54 ? { bone: BONE.hips } : panel(a, y > CHILD.knee ? 0 : 1)), yAt = (v: number, hem = HEM): number => mix(TOP, hem, v)
  if (long) {
    const n = 40, SK = mark(THING.trunk, LINE.full, 0.13 * Math.max(1, thick), INK.wing), ring = (v: number, off: number): { a: number; at: V3 }[] => Array.from({ length: n + 1 }, (_, k) => { const a = (k / n) * tau - Math.PI; return { a, at: skirt(v, a, off) } })
    f.sheet(DOWN.map(v => ring(v, 0).map(({ a, at }) => ({ at, paper: on('skirt', u(a), v), mark: { ...SK, ...hang(yAt(v), a) } }))), { back: true })
    f.sheet([[1, 0], [1, -0.012], [0.86, -0.03]].map(([v, d], j) => ring(v!, d!).map(({ a, at }) => ({ at: add(at, [0, j === 1 ? 0.004 : 0, 0]) as V3, paper: on('dark', 0.5, 0.5), mark: { ...SK, line: LINE.none as Mark['line'], ink: INK.never, ...hang(yAt(v!), a) } })))) // the dark inside
  } else {
    // the seat of the trousers
    f.sheet([[0.625, 0.092, 0.124], [0.6, 0.097, 0.129], [0.55, 0.101, 0.131], [0.515, 0.1, 0.13], [0.49, 0.094, 0.124], [0.474, 0.078, 0.1], [0.468, 0.03, 0.05]].map(([y, x, z]) => Array.from({ length: 19 }, (_, k) => { const a = (k / 18) * tau - Math.PI; return { at: to([Math.cos(a) * x!, y!, Math.sin(a) * z!]), paper: on('leg', u(a), (0.63 - y!) / 0.5), mark: { ...mark(THING.trunk + 0.5, LINE.full, 0.034, INK.small), bone: BONE.hips } } })), { back: true })
  }
  // a belt or a band where top and bottom meet
  if (w.cut !== 'sweater' && w.cut !== 'jacket') f.sheet([[0.622, 0.004], [0.619, 0.011], [0.592, 0.011], [0.589, 0.002]].map(([y, d], j) => Array.from({ length: 21 }, (_, k) => { const a = (k / 20) * tau - Math.PI, p = chest(0.606, a, d!); return { at: [p[0], to([0, y!, 0])[1], p[2]] as V3, paper: on('edge', 0.1 + 0.3 * (j / 3), u(a)), mark: { ...mark(THING.hung, LINE.thin, 0.05, INK.small), ...trunk(0.6) } } })), { back: true })

  // ---- legs and boots
  for (const s of [0, 1] as const) {
    const z = s ? -1 : 1, T = BONE.thigh[s], S = BONE.shin[s], F = BONE.foot[s], limb = thick * (1 + fat * 0.3), LEG = mark(THING.legs[s], LINE.full, 0.06 * limb, INK.wing), mid = (y: number): V3 => [0, to([0, y, 0])[1], fr.hip[1] * z], n = 12
    const tube = (list: [number, number, number][], by: number, paper: (a: number, y: number, r: number) => V2, m: Omit<Mark, 'bone'>, bend: (y: number) => Pick<Mark, 'bone' | 'also' | 'share'>): void => { f.sheet(list.map(([y, x, q]) => { const c = mid(y); return Array.from({ length: n + 1 }, (_, k) => { const a = (k / n) * tau - Math.PI; return { at: [c[0] + Math.cos(a) * x * by, c[1], c[2] + Math.sin(a) * q * by] as V3, paper: paper(a, y, Math.cos(a) * x), mark: { ...m, ...bend(y) } } }) }), { back: list[0]![0] > list[list.length - 1]![0] }) }
    const knee = (y: number): Pick<Mark, 'bone' | 'also' | 'share'> => (y > 0.36 ? { bone: T } : y < 0.26 ? { bone: S } : { bone: S, also: T, share: soft(0.26, 0.36, y) }), loose = w.shoe === 'boot' ? 1 : 1.08
    const LEGS: [number, number, number][] = long && !w.trousers ? [[0.3, 0.042, 0.04], [0.22, 0.044, 0.042], [0.13, 0.036, 0.036]] : [[0.545, 0.066, 0.058], [0.49, 0.07, 0.064], [0.42, 0.068, 0.064], [0.36, 0.063, 0.061], [0.31, 0.062, 0.059], [0.262, 0.059, 0.057], [0.215, 0.0615 * loose, 0.0595 * loose], [0.185, 0.058 * loose, 0.056 * loose], [0.165, 0.061 * loose, 0.059 * loose], [w.shoe === 'boot' ? 0.14 : 0.105, 0.052 * loose, 0.05 * loose]]
    tube(LEGS, limb, (a, y) => on('leg', u(a), (0.63 - y) / 0.5), LEG, knee)
    // the shoe, seen from the side on the sheet: from the heel to the toes, flat below
    const big = Math.max(foot, 0.9 * Math.sqrt(limb)), SHOE = mark(THING.legs[s], LINE.full, 0.06, INK.small), side = (x: number, y: number): V2 => on('boot', (x + 0.11) / 0.31, 1 - y / 0.22), c = mid(CHILD.ankle)
    if (w.shoe === 'boot') tube([[0.168, 0.05, 0.05], [0.176, 0.066, 0.064], [0.166, 0.071, 0.069], [0.13, 0.062, 0.06], [0.085, 0.06, 0.058]], Math.max(big, limb * 0.93), (_, y, r) => side(r, y + 0.03), SHOE, y => (y > 0.1 ? { bone: S } : { bone: S, also: F, share: 0.6 }))
    else if (w.shoe === 'shoe') tube([[0.118, 0.045, 0.045], [0.122, 0.055, 0.053], [0.1, 0.056, 0.054], [0.08, 0.056, 0.054]], big, (_, y, r) => side(r, y), SHOE, () => ({ bone: F }))
    const toe = w.shoe === 'clog' ? 1.35 : 1, SOLE: [number, number, number, number][] = [[-0.0885, 0.003, 0.037, 0.033], [-0.086, 0.03, 0.05, 0.02], [-0.078, 0.05, 0.086, 0.004], [-0.03, 0.057, w.shoe === 'clog' ? 0.1 : 0.122, 0], [0.03, 0.058, w.shoe === 'clog' ? 0.112 : 0.12, 0], [0.085, 0.064, 0.1 * mix(1, toe, 0.4), 0], [0.13, 0.064, 0.086 * mix(1, toe, 0.6), 0.004], [0.165, 0.052, 0.07 * toe, 0.012 * toe], [0.181, 0.026, 0.053 * toe, 0.024 * toe], [0.187, 0.002, 0.04 * toe, 0.037 * toe]]
    f.sheet(SOLE.map(([x, q, h, l]) => Array.from({ length: 11 }, (_, k) => { const a = (k / 10) * tau, co = Math.cos(a), sn = Math.sin(a), y = (h + l) / 2 + ((h - l) / 2) * (co < 0 ? -(Math.abs(co) ** 0.5) : co); return { at: [c[0] + x * big, y * big, c[2] + (sn * q * (co < 0 ? 1.04 : 1) + z * 0.006) * big] as V3, paper: side(x, y), mark: { ...SHOE, bone: F } } })), { back: true })
  }

  // ---- sleeves, with creases at the elbow. Rolled ones leave the lower arm bare, wide ones are dark inside
  for (const s of [0, 1] as const) {
    const z = s ? -1 : 1, U = BONE.upper[s], A = BONE.fore[s], SL = mark(THING.arms[s], LINE.full, 0.05 * thick, INK.small), n = 12, bend = (y: number): Pick<Mark, 'bone' | 'also' | 'share'> => (y > 0.69 ? { bone: U } : y < 0.61 ? { bone: A } : { bone: A, also: U, share: soft(0.61, 0.69, y) })
    const L: Record<Wear['sleeve'], [number, number][]> = {
      plain: [[0.836, 0.028], [0.812, 0.05], [0.78, 0.056], [0.735, 0.054], [0.69, 0.05], [0.665, 0.052], [0.648, 0.048], [0.628, 0.051], [0.59, 0.046], [0.545, 0.046], [0.53, 0.052], [0.512, 0.053]],
      puff: [[0.842, 0.03], [0.828, 0.062], [0.8, 0.079], [0.765, 0.083], [0.73, 0.074], [0.705, 0.056], [0.69, 0.05], [0.655, 0.048], [0.62, 0.046], [0.57, 0.043], [0.545, 0.05], [0.512, 0.052]],
      rolled: [[0.838, 0.028], [0.814, 0.054], [0.78, 0.06], [0.74, 0.058], [0.7, 0.054], [0.672, 0.056], [0.652, 0.053], [0.634, 0.061], [0.606, 0.063], [0.601, 0.05], [0.615, 0.038]],
      wide: [[0.838, 0.028], [0.812, 0.053], [0.78, 0.06], [0.735, 0.058], [0.69, 0.056], [0.665, 0.06], [0.645, 0.057], [0.61, 0.061], [0.575, 0.061], [0.553, 0.062], [0.55, 0.068], [0.514, 0.069]],
    }, list = L[w.sleeve], wave = (y: number, a: number): number => 1 + (y < 0.7 && y > 0.6 && !(w.sleeve === 'rolled' && y < 0.61) ? 0.05 * Math.sin(y * 190 + a) : 0)
    /** a height on our girl's arm, on theirs: shoulder, elbow and wrist lie exactly on the joints, so the hand sits in the sleeve whatever the belly does */
    const along = (y: number): number => { const [a, b, c] = [CHILD.shoulder[0], CHILD.elbow, CHILD.wrist], [p, q, r] = [fr.shoulder[0], fr.elbow, fr.wrist]; return y > b ? q + ((y - b) / (a - b)) * (p - q) : r + ((y - c) / (b - c)) * (q - r) }
    const row = (y: number, r: number, v = (0.845 - y) / 0.345, part: Cloth = 'sleeve', m = SL): { at: V3; paper: V2; mark: Mark }[] => { const c: V3 = [0, along(y), fr.shoulder[1] * z]; return Array.from({ length: n + 1 }, (_, k) => { const a = (k / n) * tau - Math.PI, q = r * mix(1 + (thick - 1) * 0.3, thick, soft(0.53, 0.68, y)) * wave(y, a); return { at: [c[0] + Math.cos(a) * q, c[1], c[2] + Math.sin(a) * q * 0.96], paper: on(part, u(a), v), mark: { ...m, ...bend(y) } } }) }
    f.sheet(list.map(([y, r]) => row(y, r)), { back: true })
    // the bare lower arm is skin like the hand it grows into
    if (w.sleeve === 'rolled') f.sheet(([[0.632, 0.041], [0.6, 0.0425], [0.56, 0.039], [0.525, 0.036], [0.498, 0.0345]] as const).map(([y, r]) => row(y, r, undefined, 'sleeve', mark(s ? 4 : 3, LINE.full, 0.04, INK.face))), { back: true })
    else { const [y, r] = list[list.length - 1]!, inside = { ...SL, line: LINE.none as Mark['line'], ink: INK.never }; f.sheet([row(y, r, 0.985, 'sleeve', inside), row(y + 0.012, r * 0.76, 0.93, 'sleeve', inside)]); f.sheet([row(y + 0.012, r * 0.76, 0, 'dark', inside), row(y + 0.026, r * 0.66, 0.6, 'dark', inside), row(y + 0.036, 0.018, 0.95, 'dark', inside)]) }
  }

  // ---- round the neck
  const neck = (y: number): Pick<Mark, 'bone' | 'also' | 'share'> => ({ bone: BONE.chest, also: BONE.neck, share: soft(0.8, 0.9, y) }), WRAP = mark(THING.wrap, LINE.full, 0.05, INK.small), head = fr.size.head
  if (w.neck === 'scarf' || w.neck === 'big' || w.neck === 'roll') {
    const k = w.neck === 'big' ? 1.3 : w.neck === 'roll' ? 0.72 : 0.98, r0 = w.neck === 'roll' ? 0.07 : 0.092, up = w.neck === 'roll' ? 0.012 : 0.006 + 0.012 * (k - 1), base = to([0, CHILD.neck, 0]), grow = mix(1, fr.shoulder[1] / CHILD.shoulder[1], 0.35) * mix(1, head, 0.3)
    f.sheet(Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * tau - Math.PI, c = Math.cos(a), sn = Math.sin(a), y0 = base[1] + up - (c > 0 ? 0.05 * k + 0.0009 * fr.stoop : 0.024 * k) * c + 0.007 * Math.sin(a * 3 + w.way); return Array.from({ length: 10 }, (_, j) => { const b = (j / 9) * tau, r = (r0 + Math.cos(b) * 0.045 * k * (1 + 0.1 * Math.sin(a * 2 + 1)) + 0.0035 * Math.sin(b * 3 + a * 9)) * grow; return { at: [c * r * 0.98 + 0.01, y0 + Math.sin(b) * 0.047 * k * grow, sn * r * 1.06] as V3, paper: on('wrap', u(a), j / 9), mark: { ...WRAP, round: 0.05 * k, bone: BONE.neck, also: BONE.chest, share: 0.45 } } }) }), { back: true })
    if (w.neck !== 'roll') { const a0 = 0.42 * (Math.sin(w.way) > 0 ? 1 : -1), l = w.neck === 'big' ? 0.27 : 0.2; f.sheet(Array.from({ length: 8 }, (_, j) => { const t = j / 7, y = 0.862 - t * l, wide = mix(0.028, 0.038, t) * mix(1, k, 0.4); return Array.from({ length: 8 }, (_, i) => { const b = (i / 7) * tau, q = chest(y, a0), p = chest(y, a0 + (Math.sin(b) * wide) / Math.hypot(q[0], q[2]), 0.014 + Math.cos(b) * 0.013); return { at: p, paper: on('end', t, (Math.sin(b) + 1) / 2), mark: { ...WRAP, round: 0.035, ...trunk(y) } } }) }), { back: true }) }
  }
  if (w.neck === 'collar') f.sheet([[0.9, 0.0], [0.912, 0.012], [0.9, 0.022], [0.868, 0.03], [0.846, 0.028]].map(([y, d], j) => Array.from({ length: 23 }, (_, i) => { const a = (i / 22) * (tau - 0.36) + 0.18 - Math.PI + Math.PI, tip = Math.exp(-(((Math.min(a, tau - a) - 0.42) / 0.3) ** 2)) * (j > 2 ? 0.026 * (j - 2) : 0), h = y! - tip, p = chest(Math.min(h, 0.9), a, d! + (j > 2 ? 0.004 : 0.008)); return { at: [p[0], to([0, h, 0])[1], p[2]] as V3, paper: on('wrap', i / 22, j / 4), mark: { ...WRAP, round: 0.06, ...neck(y!) } } })), { back: true })
  if (w.neck === 'kerchief' || w.neck === 'shawl') { // a cloth over the shoulders, knotted in front, its point hangs down
    const big = w.neck === 'shawl' ? 1 : 0.42, RING = [[0.905, 0.012], [0.893, 0.024], [0.862, 0.026], [0.825, 0.028], [0.78, 0.03], [0.735, 0.034]]
    f.sheet(RING.map(([y, d], j) => Array.from({ length: 27 }, (_, i) => { const a = (i / 26) * tau - Math.PI, t = j / 5, y1 = mix(0.9, y! , big) - (0.05 * Math.cos(a) ** 8 * (Math.cos(a) > 0 ? 1 : 0.8) + 0.008 * Math.sin(a * 7 + w.way)) * t * (big + 0.35), arm = big * 0.062 * thick * Math.abs(Math.sin(a)) ** 2.2 * soft(0.1, 0.75, t); return { at: chest(y1, a, d! * (0.6 + 0.4 * big) + arm + 0.004 * Math.sin(a * 7 + w.way + 1.5) * t), paper: on('wrap', u(a), 0.04 + t * 0.94), mark: { ...WRAP, round: 0.09, ...trunk(y1) } } })), { back: true })
    for (const s of [-1, 1]) f.sheet(Array.from({ length: 5 }, (_, j) => { const t = j / 4, y = mix(0.855, 0.79, t) - (w.neck === 'shawl' ? 0.02 : 0), r = [0.012, 0.021, 0.025, 0.023, 0.008][j]!; return Array.from({ length: 7 }, (_, i) => { const b = (i / 6) * tau, p = chest(y, s * (0.05 + 0.24 * t), 0.04 + Math.cos(b) * 0.009); return { at: add(p, [0, 0, Math.sin(b) * r]) as V3, paper: on('end', 0.1 + t * 0.85, (Math.sin(b) + 1) / 2), mark: { ...WRAP, round: 0.02, ...trunk(y) } } }) }), { back: true })
  }
  if (w.phones) { // headphones, hung round the neck over the scarf
    const P = mark(THING.hung, LINE.full, 0.03, INK.small), at = (a: number, r: number, dy: number): V3 => { const c = to([0, CHILD.neck, 0]); return [Math.cos(a) * r - 0.004, c[1] + dy - 0.02 * Math.cos(a), Math.sin(a) * r * 1.04] }
    f.sheet(Array.from({ length: 13 }, (_, i) => { const a = Math.PI + (i / 12 - 0.5) * 3.5, m = at(a, 0.158, 0.012); return Array.from({ length: 7 }, (_, j) => { const b = (j / 6) * tau; return { at: [m[0] + Math.cos(a) * Math.cos(b) * 0.009, m[1] + Math.sin(b) * 0.013, m[2] + Math.sin(a) * Math.cos(b) * 0.009] as V3, paper: on('iron', 0.5, j / 6), mark: { ...P, bone: BONE.chest, also: BONE.neck, share: 0.4 } } }) }), { back: true })
    for (const s of [-1, 1]) { const y = 0.79, a = s * 0.62, m = chest(y, a, 0.035), n: V3 = [Math.cos(a), 0.1, Math.sin(a)], q: V3 = [-Math.sin(a), 0, Math.cos(a)]; f.sheet([[-0.02, 0.03], [-0.012, 0.043], [0.006, 0.044], [0.016, 0.036], [0.022, 0.022], [0.023, 0.001]].map(([d, r], j) => Array.from({ length: 13 }, (_, i) => { const b = (i / 12) * tau; return { at: add(add(add(m, n, d!), q, Math.cos(b) * r!), [0, 1, 0], Math.sin(b) * r! * 1.1) as V3, paper: on(j < 2 ? 'dark' : j < 4 ? 'iron' : 'knob', i / 12, j / 5), mark: { ...P, bone: BONE.chest } } }))) }
  }

  // ---- over it: an apron, a bag, tools
  if (w.apron) {
    const bib = w.apron === 'bib', APRON = mark(THING.apron, LINE.thin, 0.13 * Math.max(1, thick), INK.wing), hem = mix(TOP, HEM, long ? 0.86 : 1), below = long ? HEM : mix(0.545, 0.02, 0.62), n = 16
    const list: [number, number, boolean][] = [...(bib ? [[0.79, 0.5, true], [0.76, 0.52, true], [0.71, 0.55, true], [0.66, 0.6, true]] as [number, number, boolean][] : []), [0.622, 0.7, true], [0.6, 0.78, false], ...[0.1, 0.22, 0.38, 0.55, 0.72, 0.86].map((v): [number, number, boolean] => [mix(TOP, below, v), mix(0.84, 0.92, v), false])]
    f.sheet(list.map(([y, half, top], j) => Array.from({ length: n + 1 }, (_, k) => { const a = (k / n - 0.5) * 2 * half, v = (TOP - y) / (TOP - below), round = j === list.length - 1 ? 0.03 * (Math.abs(a) / half) ** 4 : 0; const at = top ? chest(y, a, 0.012) : skirt(clamp(v) - round, a, 0.013, below); return { at, paper: on('apron', k / n, clamp((0.8 - y) / (0.8 - mix(TOP, below, 0.86)))), mark: { ...APRON, ...(top ? trunk(y) : hang(y, a)) } } })), { back: true }); void hem
  }
  /** a rounded box that hangs on something */
  const box = (at: V3, half: V3, bone: number, part: Cloth, turnBy = 0): void => { const c = Math.cos(turnBy), s = Math.sin(turnBy), B = mark(THING.hung, LINE.full, 0.05, INK.small); f.sheet([[-1, 0.001], [-0.98, 0.82], [-0.8, 1], [0.75, 1], [0.97, 0.86], [1, 0.001]].map(([h, r], j) => Array.from({ length: 13 }, (_, i) => { const b = (i / 12) * tau, x = Math.sign(Math.cos(b)) * Math.abs(Math.cos(b)) ** 0.5 * half[0] * r!, z = Math.sign(Math.sin(b)) * Math.abs(Math.sin(b)) ** 0.5 * half[2] * r!; return { at: [at[0] + x * c - z * s, at[1] + h! * half[1], at[2] + x * s + z * c] as V3, paper: on(part, i < 7 ? i / 6 : (12 - i) / 6, 1 - j / 5), mark: { ...B, bone } } }))) }
  if (w.bag) {
    const STRAP = mark(THING.hung, LINE.thin, 0.02, INK.small), n = 13
    f.sheet(Array.from({ length: n }, (_, i) => { const t = i / (n - 1), a = mix(1.35, -1.25, t), y = mix(0.835, 0.56, t); return [-1, 0, 1].map(k => { const h = y + k * 0.013; return { at: h > 0.6 || !long ? chest(Math.max(h, low), a + k * 0.09, 0.012 + (k ? 0 : 0.004)) : skirt((TOP - h) / (TOP - HEM), a + k * 0.09, 0.012), paper: on('edge', 0.7 + k * 0.12, t), mark: { ...STRAP, ...trunk(h) } } }) }), { back: true })
    const p = long ? skirt(0.24, -1.25, 0.03) : to([0.1 * Math.cos(1.25) * 1.2, 0.48, -0.138 * 1.25]); box([p[0], p[1] + 0.01, p[2] - 0.022], [0.075 * mix(1, foot, 0.6), 0.075, 0.036], BONE.hips, 'bag', 0.28)
  }
  if (w.tools) for (const [a, h, dy] of [[-0.95, 0.052, -0.045], [0.75, 0.04, -0.035], [1.35, 0.055, -0.05]] as const) { const p = chest(0.606, a, 0.028); box([p[0], p[1] + dy, p[2]], [0.024, h, 0.034], BONE.hips, 'bag', a) }

  // ---- buttons are little domes, they catch the light
  if (w.buttons) { const KN = mark(THING.hung, LINE.thin, 0.012, INK.small), size = 0.0115 * mix(1, foot, 0.5), ys = w.cut === 'coat' ? [0.8, 0.715, 0.63] : w.cut === 'jacket' ? [0.79, 0.7, 0.61, 0.52] : [0.8, 0.735, 0.67]
    for (const y of ys) for (const a of w.buttons === 2 ? [-0.36, 0.36] : [w.cut === 'coat' ? -0.12 : 0]) { if ((w.apron === 'bib' && y < 0.79) || (w.neck === 'shawl' && y > 0.72) || ((w.neck === 'big' || w.neck === 'scarf') && y > 0.77)) continue; const m = chest(y, a, 0.002), c = Math.cos(a), sn = Math.sin(a); f.sheet([[0, 1], [0.6, 0.86], [0.95, 0.4], [1, 0.01]].map(([d, r], j) => Array.from({ length: 9 }, (_, i) => { const b = (i / 8) * tau, q = Math.cos(b) * r! * size; return { at: [m[0] + c * d! * size * 0.8 - sn * q, m[1] + Math.sin(b) * r! * size, m[2] + sn * d! * size * 0.8 + c * q] as V3, paper: on('knob', i / 8, j / 3), mark: { ...KN, ...trunk(y) } } }))) } }
  if (!long) return Math.max(...[low, 0.53, 0.57, 0.61].map(y => Math.abs(chest(Math.max(y, low), Math.PI / 2)[2]))) + 0.034 * fr.size.hand
  const v = clamp((fr.waist - fr.wrist + 0.05 * fr.size.hand) / (fr.waist - to([0, HEM, 0])[1])); return Math.max(...[-0.35, 0, 0.35].map(d => Math.abs(skirt(v, Math.PI / 2 + d)[2]))) + 0.03 * fr.size.hand
}
