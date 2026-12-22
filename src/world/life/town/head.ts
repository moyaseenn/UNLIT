// The head of somebody in town as one sculpted shape: skull, nose, ears, hair, hat, beard and glasses (looks.ts says how each of them looks).
// It looks along x, y is up, z to its own right, in metres. 0 is the middle of the head, which is as big as our girl's.
import { add, clamp, mix, soft, through, unit, type Flesh, type Mark, type V2, type V3 } from '../flesh'
import { facePaper, faceRoom } from '../face'
import { INK, LINE } from '../ink'
import type { Features, Nose } from './looks'

export const HIGH = 0.176, HALF = 0.166, DEEP = 0.158, FINE = 0.75
/** the bones of this part of a body: the head, and what swings on it (a bun, braids, the ends of a scarf) */
export const HEAD = { head: 0, swing: 1 } as const
/** what belongs together, for the pen: numbers next to those of the clothes (PART in dressed.ts) */
export const THING = { face: 1, hair: 2, hat: 7, nose: 5.5, ear: 6.5 } as const

// ---- where everything lies on the painted sheet: the face and its pieces on top, below it hair, hat, hands, an ear and small things
const room = faceRoom(FINE), Y = room.size[1]
export const SHEET: V2 = [room.size[0], Y + 116]
export type Patch = 'hair' | 'hat' | 'trim' | 'beard' | 'ear' | 'skin' | 'gold' | 'iron' | 'wood' | 'glass'
/** left, top, wide, high in dots */
export const PATCH: Record<Patch, readonly [number, number, number, number]> = { hair: [2, Y + 2, 236, 112], hat: [242, Y + 2, 316, 112], beard: [838, Y + 2, 118, 112], ear: [562, Y + 60, 52, 54], skin: [618, Y + 60, 36, 54], trim: [658, Y + 60, 96, 54], gold: [758, Y + 60, 16, 54], iron: [778, Y + 60, 16, 54], wood: [798, Y + 60, 16, 54], glass: [818, Y + 60, 16, 54] }
export const HANDS_AT: V2 = [562, Y + 2]
export const patch = (name: Patch, u: number, v: number): V2 => { const [x, y, w, h] = PATCH[name]; return [(x + clamp(u) * w) / SHEET[0], (y + clamp(v) * h) / SHEET[1]] }

const tau = Math.PI * 2, rad = Math.PI / 180, bump = (x: number, at: number, wide: number): number => Math.exp(-(((x - at) / wide) ** 2))
/** a value for each angle round the head, from a list of [degrees from the front, value], the same on both sides */
const round = (l: [number, number][]) => (phi: number): number => { const d = Math.abs(phi) / rad; let i = 0; while (i < l.length - 2 && l[i + 1]![0] < d) i++; const [a, x] = l[i]!, [b, y] = l[i + 1]!; return mix(x, y, soft(a, b, d)) }

/** how far under the middle of the head the mouth is: it goes with the nose, and a moustache pushes it down */
export const mouthAt = (q: Features): number => -{ button: 0.05, snub: 0.047, potato: 0.058, long: 0.06, hook: 0.058, sharp: 0.05, drop: 0.063 }[q.nose] * q.noseSize - (q.moustache ? 0.046 : 0.034)
/** how much wider than an egg the face is at this height: cheeks, the jaw, temples that sink in with age */
const fat = (q: Features, t: number): number => 1 + (q.jaw - 0.5) * 0.44 * bump(t, -0.62, 0.34) + q.cheek * 0.12 * bump(t, -0.3, 0.3) - 0.05 * q.old * bump(t, 0.25, 0.25)
/** A point of the skull. phi: how far round it (0 = in front, more = to its right), t: -1 under the chin .. 1 the crown, out: how far away from the skin */
export type Skull = (phi: number, t: number, out?: number) => V3
export function skullOf(q: Features): Skull {
  const lips = mouthAt(q) / HIGH, chin = 0.013 + 0.01 * Math.max(0, q.chin + 0.6)
  /** from the side: lips that come forward a little, the dent below them, a chin, and eyes that lie deeper than the brows */
  const profile = (t: number): number => 0.006 * bump(t, lips, 0.09) - 0.005 * bump(t, lips - 0.12, 0.05) + chin * bump(t, Math.min(-0.76, lips - 0.21), 0.13) - 0.005 * bump(t, 0.07, 0.11) + 0.004 * bump(t, 0.33, 0.1)
  return (phi, t, out = 0) => {
    const s = (1 - Math.abs(t) ** 2.3) ** (1 / 2.3), c = Math.cos(phi), n = Math.sin(phi)
    const wide = HALF * q.wide * s * fat(q, t), front = DEEP * s * (1 + 0.05 * q.cheek * bump(t, -0.35, 0.3)) + (c > 0 ? profile(t) * c ** 5 : 0), back = 0.166 * s * (1 + 0.05 * bump(t, 0.3, 0.4)) - 0.04 * bump(t, -0.78, 0.35) * s
    const p: V3 = [(c > 0 ? front : back) * c, HIGH * q.high * t, wide * n]; return out ? add(p, unit([p[0], p[1] * 0.85, p[2]]), out) : p
  }
}

/** Builds it all into `f`, hung on the bones `first` (the head) and `first + 1` (what swings) */
export function head(f: Flesh, q: Features, first: number): { swing: V3 } {
  const skull = skullOf(q), flat = facePaper({ at: [0, 0], sheet: SHEET, fine: FINE }), face = (z: number, y: number): V2 => flat(clamp(z, -0.172, 0.172), clamp(y, -0.188, 0.182)), H = HIGH * q.high, W = HALF * q.wide
  const mark = (thing: number, line: number, ink: number, r = 0.1, bone = 0): Mark => ({ bone: first + bone, thing, line: line as Mark['line'], round: r, ink })
  /** a face is lit as if it were nearly flat, so no shadow ever cuts it in two */
  const calm = (p: V3, k: number): V3 => { const n = unit(p); return unit([mix(n[0], 1, k), mix(n[1], 0.06, k), mix(n[2], 0, k)]) }

  // ---- the skin. In front it takes the painted face as if it lay flat, round the back it's plain
  const SKIN = mark(THING.face, LINE.soft, INK.face, 0.16)
  f.sheet([-1, -0.97, -0.9, -0.83, -0.75, -0.67, -0.59, -0.5, -0.36, -0.12, 0.1, 0.33, 0.56, 0.75, 0.885, 0.97, 1].map(t => { return Array.from({ length: 25 }, (_, k) => { const phi = (k / 24) * tau - Math.PI, p = skull(phi, t), c = Math.cos(phi); return { at: p, looks: calm(p, 0.6 * soft(-0.1, 0.5, c)), paper: c > -0.02 ? face(p[2], p[1]) : face(Math.sign(phi) * 0.172, p[1]), mark: SKIN } }) }))
  // the neck, down into the collar
  f.sheet([[-0.07, 0.074], [-0.15, 0.062], [-0.2, 0.06], [-0.25, 0.068]].map(([y, r], j) => Array.from({ length: 11 }, (_, k) => { const a = (k / 10) * tau - Math.PI; return { at: [-0.022 + Math.cos(a) * r!, y!, Math.sin(a) * r!] as V3, paper: patch('skin', 0.5, 0.35 + j * 0.2), mark: SKIN } })), { back: true })
  nose(f, q, skull, face, mark(THING.nose, LINE.thin, INK.face, 0.03)); if (!['headscarf', 'wrap', 'hood'].includes(q.top)) for (const s of [-1, 1] as const) ear(f, q, skull, s, mark(THING.ear, LINE.soft, INK.face, 0.03))

  // ---- tools for hair and cloth
  const HAIR = mark(THING.hair, LINE.full, INK.head, 0.12), HAT = mark(THING.hat, LINE.full, INK.head, 0.13)
  type Skin = (phi: number, s: number) => V2
  const strands: Skin = (phi, s) => patch('hair', phi / tau + 0.5, s), cloth: Skin = (phi, s) => patch('hat', phi / tau + 0.5, s)
  /** A cap that grows from the crown down to a line. low: how far down it goes at every angle, out: how thick it is there, s from 0 at the crown to 1 at the line */
  const cap = (low: (phi: number) => number, out: (phi: number, s: number) => number, o: { rows?: number; cols?: number; mark?: Mark; paper?: Skin; edge?: number; /** its bumps show in the light, 0..1 */ bumpy?: number } = {}): void => {
    const rows = o.rows ?? 8, cols = o.cols ?? 28, m = o.mark ?? HAIR, paper = o.paper ?? strands
    f.sheet(Array.from({ length: rows + 2 }, (_, j) => Array.from({ length: cols + 1 }, (_, k) => { const phi = (k / cols) * tau - Math.PI, s = Math.min(1, j / (rows - 1)), t = Math.cos(s * Math.acos(clamp(low(phi), -0.98, 0.98))), thick = out(phi, s); const p = skull(phi, t), calm0 = unit([p[0], p[1] * 1.05 + 0.012, p[2]]), e = 0.05, d = o.bumpy ? o.bumpy / 0.17 : 0, da = d * (out(phi + e, s) - out(phi - e, s)) / (2 * e * Math.max(0.3, Math.sqrt(1 - t * t))), ds = d * (out(phi, Math.min(1, s + e)) - out(phi, Math.max(0, s - e))) / (2 * e * 2)
      return { at: skull(phi, t, j < rows ? thick : j === rows ? thick * 0.45 : -(o.edge ?? 0.006)), looks: d ? unit([calm0[0] + Math.sin(phi) * da + Math.cos(phi) * ds * calm0[1], calm0[1] - ds * -Math.hypot(calm0[0], calm0[2]), calm0[2] - Math.cos(phi) * da + Math.sin(phi) * ds * calm0[1]]) : calm0, paper: paper(phi, 0.02 + s * 0.96), mark: m } })), { back: true })
  }
  /** One lock of hair, a leaf of cloth, a stick: a round line with a width that ends in a point if you want. flat: how thick it is compared to its width */
  const lock = (way: V3[], wide: number[], o: { flat?: number; out?: V3; mark?: Mark; patch?: Patch; u?: number; v?: V2; n?: number; steps?: number } = {}): void => {
    const steps = o.steps ?? (way.length - 1) * 3, n = o.n ?? 6, flat = o.flat ?? 0.6, rows = Array.from({ length: steps + 1 }, (_, i) => { const t = i / steps, p = through(way, t * (way.length - 1)) as V3, w = through(wide.map(x => [x]), t * (wide.length - 1))[0]!; return { p, w, t } })
    f.sheet(rows.map(({ p, w, t }, i) => { const a = rows[Math.max(0, i - 1)]!.p, b = rows[Math.min(steps, i + 1)]!.p, along = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), n0 = o.out ?? unit([p[0], p[1] * 0.5, p[2]]), d = n0[0] * along[0] + n0[1] * along[1] + n0[2] * along[2], up = unit([n0[0] - along[0] * d, n0[1] - along[1] * d, n0[2] - along[2] * d]), side: V3 = [along[1] * up[2] - along[2] * up[1], along[2] * up[0] - along[0] * up[2], along[0] * up[1] - along[1] * up[0]]
      return Array.from({ length: n + 1 }, (_, k) => { const x = (k / n) * tau, r = Math.max(0.0008, w); return { at: add(add(p, side, Math.cos(x) * r), up, Math.sin(x) * r * flat), paper: patch(o.patch ?? 'hair', (o.u ?? 0.5) + Math.cos(x) * 0.06, mix(o.v?.[0] ?? 0.1, o.v?.[1] ?? 0.95, t)), mark: o.mark ?? HAIR } }) }))
  }
  const ball = (at: V3, r: V3, o: { mark?: Mark; paper?: (u: number, v: number) => V2; n?: number; lumps?: (a: number, b: number) => number } = {}): void => { const n = o.n ?? 12, m = Math.max(4, Math.round(n * 0.6)); f.sheet(Array.from({ length: m + 1 }, (_, j) => { const b = (j / m) * Math.PI; return Array.from({ length: n + 1 }, (_, k) => { const a = (k / n) * tau, g = 1 + (o.lumps?.(a, b) ?? 0), d: V3 = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]; return { at: add(at, [d[0] * r[0] * g, d[1] * r[1] * g, d[2] * r[2] * g]), looks: d, paper: (o.paper ?? ((u, v) => patch('hair', u, v)))(k / n, j / m), mark: o.mark ?? HAIR } }) }), { back: true }) }
  const w = (n: number): number => { const x = Math.sin(q.way * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x) }, SWING = (m: Mark): Mark => ({ ...m, bone: first + 1 })
  /** hair that is combed back, over the ears down to the neck */
  const BACK = round([[0, 0.7], [34, 0.62], [62, 0.38], [78, 0.2], [90, 0.3], [106, 0.26], [120, -0.16], [145, -0.5], [180, -0.58]])
  let swing: V3 = [-0.06, H * 0.9, 0]

  switch (q.top) {
    case 'bun': case 'buns': case 'bob': case 'braid': case 'braids': {
      const part = w(1) < 0.5 ? 0 : (w(2) - 0.5) * 0.9
      cap(BACK, (phi, s) => 0.007 + 0.02 * Math.sin(Math.PI * Math.min(1, s * 0.92 + 0.06)) ** 0.8 + 0.004 * Math.cos(phi * 11) * s * (1 - s * 0.5), { cols: 44, rows: 9, edge: 0.008 })
      if (q.top === 'bun') {
        const c: V3 = [-0.052, H + 0.058, 0], r = 0.092; swing = [-0.04, H, 0]; ball(c, [r, r * 0.86, r], { mark: SWING(HAIR), n: 16, paper: (u, v) => patch('hair', u, 0.05 + v * 0.9), lumps: (a, b) => 0.035 * Math.cos(a * 3 + b * 4) * Math.sin(b) })
        const S = SWING(mark(THING.ear, LINE.thin, INK.never, 0.02)); if (q.pin === 'spoon') { lock([[-0.03, H + 0.012, -0.16], [-0.052, H + 0.07, 0], [-0.07, H + 0.115, 0.118]], [0.0085, 0.0085, 0.009], { flat: 1, patch: 'wood', mark: S, steps: 4 }); lock([[-0.07, H + 0.112, 0.112], [-0.076, H + 0.13, 0.15], [-0.082, H + 0.148, 0.186]], [0.01, 0.029, 0.004], { flat: 0.4, patch: 'wood', mark: S, out: [0.8, 0.5, 0], steps: 6 }) }
        else { lock([[-0.02, H + 0.03, -0.135], [-0.052, H + 0.062, 0], [-0.075, H + 0.094, 0.135]], [0.0065, 0.0065, 0.0065], { flat: 1, patch: q.pin === 'needle' ? 'iron' : 'gold', mark: S, steps: 4 }); ball([-0.075, H + 0.094, 0.137], [0.014, 0.014, 0.014], { mark: S, n: 6, paper: () => patch('trim', 0.5, 0.5) }) }
        for (const [s, l] of [[1, 0.075], [-1, 0.05]] as const) lock([skull(s * 1.2, 0.42, 0.006), skull(s * 1.08, 0.2, 0.016), skull(s * 1.14, -0.02, 0.02), skull(s * 1.02, -0.12 - l, 0.012)], [0.004, 0.0075, 0.006, 0.0008], { u: 0.3, n: 5 }) // a loose strand on each side
      }
      if (q.top === 'buns') for (const s of [-1, 1]) ball([-0.03, H * 0.86, s * W * 0.82], [0.056, 0.054, 0.056], { n: 12, lumps: (a, b) => 0.04 * Math.cos(a * 3 + b * 4) * Math.sin(b) })
      if (q.top === 'braid' || q.top === 'braids') for (const s of q.top === 'braid' ? [w(3) < 0.5 ? 1 : -1] : [1, -1]) {
        const from = skull(s * 118 * rad, -0.28, 0.02), way: V3[] = [from, add(from, [0.01, -0.09, s * 0.035]), add(from, [0.05, -0.2, s * 0.045]), add(from, [0.06, -0.31, s * 0.03])], n = 22; swing = from
        f.sheet(Array.from({ length: n + 1 }, (_, i) => { const t = i / n, p = through(way, t * 3) as V3, u = t * 5.5 * Math.PI, r = i === n ? 0.001 : t > 0.86 ? 0.03 * (1.1 - t) * 5 : (0.021 + 0.011 * Math.abs(Math.sin(u))) * (1 - t * 0.25), off = t < 0.86 ? Math.sin(u) * 0.008 : 0; return Array.from({ length: 9 }, (_, k) => { const a = (k / 8) * tau; return { at: [p[0] + Math.cos(a) * r, p[1], p[2] + off + Math.sin(a) * r * 1.15] as V3, paper: patch('hair', 0.2 + (k / 8) * 0.25, t * 5.5 - Math.floor(t * 5.5)), mark: SWING({ ...HAIR, round: 0.03 }) } }) }), { back: true })
        const tie = through(way, 0.86 * 3) as V3; ball(tie, [0.024, 0.013, 0.026], { mark: SWING(mark(THING.hat, LINE.soft, INK.small, 0.02)), n: 8, paper: () => patch('trim', 0.5, 0.5) })
      }
      if (q.top !== 'bun') for (let i = 0; i < 4; i++) { const a = part + (i - 1.5) * 0.3; lock([skull(part * 0.7 + (i - 1.5) * 0.12, 0.86, 0.026), skull(a, 0.66, 0.03), skull(a + (i - 1.3) * 0.22, 0.45 + 0.05 * w(i + 4), 0.01)], [0.012, 0.027, 0.002], { flat: 0.4, u: 0.1 + i * 0.2 }) }
      break
    }
    case 'curls': {
      cap(round([[0, 0.6], [40, 0.46], [70, 0.12], [95, -0.2], [130, -0.5], [180, -0.6]]), () => 0.026, { rows: 7, cols: 24, edge: 0.01 })
      const N = 30, gold = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < N; i++) { const t = 1 - (i + 0.5) / N * 1.42, phi = i * gold + w(9) * 6, front = Math.abs(((phi % tau) + tau * 1.5) % tau - Math.PI), low = round([[0, 0.6], [45, 0.5], [75, 0.1], [100, -0.3], [180, -0.6]])(((phi % tau) + tau * 1.5) % tau - Math.PI); if (t < low) continue; void front
        const r = mix(0.046, 0.058, w(i + 30)); ball(skull(phi, t, 0.028), [r, r, r], { n: 8, paper: (u, v) => patch('hair', (i * 0.137) % 0.8 + u * 0.2, 0.08 + v * 0.62) }) }
      break
    }
    case 'bald': { cap(phi => round([[0, 0.2], [70, 0.2], [84, -0.05], [110, -0.3], [150, -0.55], [180, -0.6]])(phi), () => 0, { rows: 2, cols: 4, mark: { ...HAIR, line: 0 }, edge: 0.03 })
      const from = round([[0, 0.02], [76, 0.04], [92, 0.24], [120, 0.36], [180, 0.36]]), to = round([[0, -0.02], [76, -0.12], [90, -0.16], [116, -0.42], [180, -0.6]]); for (const s of [1, -1]) f.sheet(Array.from({ length: 7 }, (_, j) => Array.from({ length: 13 }, (_, k) => { const phi = s * mix(77, 184, k / 12) * rad, v = j / 6, thick = mix(0.007, 0.036, soft(0.12, 0.42, k / 12)) * Math.sin(Math.PI * clamp(v, 0.02, 0.98)) ** 0.6 + 0.005 * Math.cos(k * 2.6) * soft(0.1, 0.4, k / 12) - 0.002; return { at: skull(phi, mix(from(phi), to(phi), v), thick), paper: patch('hair', 0.1 + (k / 12) * 0.8, v), mark: HAIR } })), { back: s < 0 })
      for (let i = 0; i < 3; i++) lock([skull(0.1 + i * 0.12, 0.985, 0), [0.0 - i * 0.012, H + 0.03 + 0.012 * i, (i - 1) * 0.02], [-0.045 - i * 0.02, H + 0.034 + 0.02 * w(i), (i - 1) * 0.05]], [0.003, 0.0045, 0.0008], { flat: 1, n: 4 }); break }
    case 'quiff': case 'side': case 'spiky': case 'bowl': case 'goggles': {
      const fringe = q.top === 'bowl', low = fringe ? round([[0, 0.36], [60, 0.3], [85, 0.02], [120, -0.05], [180, -0.12]]) : round([[0, 0.62], [40, 0.55], [68, 0.3], [84, -0.06], [100, 0.12], [118, -0.18], [150, -0.44], [180, -0.5]])
      cap(phi => low(phi) + (fringe ? 0.03 * Math.abs(Math.sin(phi * 7)) : 0), (phi, s) => (fringe ? 0.03 : 0.018) + 0.012 * Math.sin(Math.PI * s) + 0.004 * Math.cos(phi * 11) * s, { cols: 32 })
      if (q.top === 'quiff') for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.24; lock([skull(a, 0.8, 0.01), add(skull(a * 0.9, 0.86, 0.055), [0.03, 0.022, 0]), add(skull(a * 0.8 + 0.16, 0.95, 0.062), [0.012, 0.034, 0.024])], [0.03, 0.036, 0.002], { flat: 0.62, u: 0.1 + i * 0.15, v: [0.02, 0.62], n: 7 }) }
      if (q.top === 'side') for (let i = 0; i < 5; i++) { const a = 0.62 - i * 0.3; lock([skull(0.7, 0.8, 0.02), skull(mix(0.7, a, 0.6), 0.78 - i * 0.03, 0.045), skull(a - 0.24, 0.52 - i * 0.05, 0.008)], [0.012, 0.03, 0.002], { flat: 0.5, u: 0.1 + i * 0.18 }) }
      if (q.top === 'spiky' || q.top === 'goggles') for (let i = 0; i < 13; i++) { // leaves of hair that start at the crown, lie on the head and lift at their tips
        const a = i < 5 ? (i - 2) * 0.42 + 0.1 : ((i - 5) / 7 - 0.5) * 4.1 + Math.PI, low = i < 5 ? 0.6 + 0.08 * w(i) : 0.34 - 0.5 * w(i + 7), up = 0.03 + 0.016 * w(i + 20), b = a + (w(i + 30) - 0.5) * 0.35
        lock([skull(a * 0.96, 0.97, 0.012), skull(a, mix(0.95, low, 0.42), 0.03), skull(b, mix(0.95, low, 0.8), 0.036), add(skull(b, low, up + 0.02), [0, 0.012, 0])], [0.02, 0.043, 0.032, 0.0015], { flat: 0.42, u: 0.08 + ((i * 0.31) % 0.84), v: [0.05, 0.9], n: 6, steps: 6 }) }
      if (q.top === 'goggles') { cap(round([[0, 0.56], [90, 0.4], [180, 0.2]]), () => 0.034, { rows: 2, cols: 4, mark: { ...HAT, line: 0 }, edge: 0.03 }); band(0.62, 0.42, 0.036, 'wood'); for (const s of [-1, 1]) { const at = add(skull(s * 0.36, 0.52, 0.045), [0.006, 0, 0]), d = unit([1, 0.45, s * 0.25]); ring(at, d, 0.04, 0.0105, 'gold'); disc(at, d, 0.037, 'glass') } }
      break
    }
    case 'headscarf': case 'wrap': case 'hood': {
      const deep = q.top === 'hood' ? 0.03 : 0.012, open = (b: number): number => { const u = Math.abs(b) / Math.PI; return mix(q.top === 'hood' ? 1.12 : 0.98, 1.2, soft(0, 0.6, u)) + (u > 0.8 ? 0.06 : 0) }
      /** rings round the face, from the opening back to the nape. b: 0 above, half a turn below */
      const shape = (a: number, b: number, out: number): V3 => { const up = Math.cos(b), n = Math.sin(b), r = Math.sin(a), y = r * up, z = r * n, x = Math.cos(a), p: V3 = [x * (x > 0 ? DEEP : 0.17), y * H * (y < 0 ? 1.02 : 1), z * W * Math.max(1, fat(q, y))]; return add(p, unit([p[0], p[1], p[2]]), out) }
      const N = 9; f.sheet(Array.from({ length: N + 3 }, (_, j) => Array.from({ length: 27 }, (_, k) => { const b = (k / 26) * tau - Math.PI, a0 = open(b), s = clamp((j - 2) / (N - 1)), a = mix(a0, Math.PI * 0.985, s), fold = 0.005 * Math.cos(b * 7 + 1.3) * Math.sin(Math.PI * s), out = j === 0 ? -0.004 : j === 1 ? deep + 0.012 : deep + 0.015 + 0.012 * Math.sin(Math.PI * s) + fold + (q.top === 'hood' ? 0.05 * bump(b, 0, 0.5) * bump(s, 0.62, 0.3) : 0), p = shape(j < 2 ? a0 - (j === 1 ? 0.035 : 0) : a, b, out); if (q.top === 'hood') p[0] -= 0.09 * bump(b, 0, 0.55) * soft(0.35, 1, s); return { at: p, paper: cloth(b, 0.98 - s * 0.95), mark: HAT } })))
      // the hair that shows at the front, parted in the middle: one soft wave to each side
      if (q.top !== 'hood') for (const s of [-1, 1]) lock([skull(0.02 * s, 0.9, 0.006), skull(0.36 * s, 0.7, 0.016), skull(0.8 * s, 0.42, 0.014), skull(1.12 * s, 0.16, 0.004)], [0.012, 0.036, 0.03, 0.004], { flat: 0.4, u: 0.5 + 0.2 * s, v: [0.1, 0.8] })
      if (q.top === 'headscarf') { const K: V3 = [0.085, -H - 0.012, 0], T = SWING(HAT); swing = K; ball(K, [0.024, 0.02, 0.026], { mark: HAT, n: 8, paper: (u, v) => patch('hat', u * 0.3, v * 0.3) }); for (const s of [-1, 1]) lock([K, add(K, [0.022, -0.04, s * 0.045]), add(K, [0.03, -0.1, s * 0.075])], [0.012, 0.03, 0.022], { flat: 0.28, patch: 'hat', out: [1, 0.1, 0], mark: T, u: 0.3, v: [0.3, 1] }) }
      else roll(-H - 0.012, 0.112, 0.036, 'hat') // it lies round the neck
      break
    }
    case 'knot': hairUnder(); cap(round([[0, 0.5], [60, 0.42], [90, 0.16], [120, 0], [180, -0.2]]), (phi, s) => 0.016 + 0.012 * Math.sin(Math.PI * s) + 0.004 * Math.cos(phi * 6 + s * 5), { mark: HAT, paper: cloth }); band(0.53, 0.35, 0.026, 'trim'); swing = [0.06, H + 0.01, 0.02]; ball([0.075, H * 0.98, 0.02], [0.026, 0.024, 0.03], { mark: SWING(HAT), n: 8, paper: (u, v) => patch('trim', u, v) }); for (const s of [-1, 1]) lock([[0.075, H, 0.02], [0.07, H + 0.045, 0.02 + s * 0.045], [0.05, H + 0.075, 0.02 + s * 0.09]], [0.01, 0.027, 0.004], { flat: 0.35, patch: 'trim', mark: SWING(HAT), out: [1, 0, 0] }); break
    case 'turban': cap(round([[0, 0.45], [60, 0.36], [90, 0.14], [130, -0.1], [180, -0.2]]), (phi, s) => 0.03 + 0.034 * Math.sin(Math.PI * Math.min(1, 0.25 + s * 0.8)) + 0.011 * Math.cos((s * 5 + Math.sin(phi * 0.5 + 0.4) * 1.6) * tau * 0.55), { rows: 18, cols: 34, mark: HAT, bumpy: 1, paper: (phi, s) => patch('hat', phi / tau + 0.5, 0.05 + s * 0.6) }); ball(skull(0, 0.6, 0.066), [0.014, 0.018, 0.016], { mark: mark(THING.ear, LINE.thin, INK.small, 0.02), n: 8, paper: () => patch('gold', 0.5, 0.4) }); break
    case 'peak': case 'flat': case 'beanie': case 'felt': case 'bowler': case 'boater': case 'rain': case 'helmet': hat(); break
  }
  /** a strip round the head, from height `a` down to `b` in front, lower behind */
  function band(a: number, b: number, out: number, p: Patch, down = 0.2): void { f.sheet([[a, 0], [a, out], [b, out], [b, 0]].map(([t, o], j) => Array.from({ length: 25 }, (_, k) => { const phi = (k / 24) * tau - Math.PI, back = (1 - Math.cos(phi)) * 0.5 * down; return { at: skull(phi, clamp(t! - back, -0.9, 0.97), o), paper: patch(p, k / 24, j / 3), mark: mark(THING.hat, LINE.soft, INK.small, 0.05) } })), { back: true }) }
  function ring(at: V3, d: V3, r: number, thick: number, p: Patch, n = 14, m: Mark = mark(THING.hat, LINE.thin, INK.never, 0.02)): void { const side = unit([-d[2], 0, d[0]]), up: V3 = [d[1] * side[2] - d[2] * side[1], d[2] * side[0] - d[0] * side[2], d[0] * side[1] - d[1] * side[0]]; f.sheet(Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * tau, o = add(add([0, 0, 0], side, Math.cos(a)), up, Math.sin(a)); return Array.from({ length: 6 }, (_, k) => { const b = (k / 5) * tau; return { at: add(add(at, o, r + Math.cos(b) * thick), d, Math.sin(b) * thick), paper: patch(p, 0.5, 0.2 + 0.6 * (k / 5)), mark: m } }) })) }
  function disc(at: V3, d: V3, r: number, p: Patch): void { const side = unit([-d[2], 0, d[0]]), up: V3 = [d[1] * side[2] - d[2] * side[1], d[2] * side[0] - d[0] * side[2], d[0] * side[1] - d[1] * side[0]]; f.sheet([1, 0.5, 0].map(k0 => Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * tau; return { at: add(add(add(at, side, Math.cos(a) * r * k0), up, Math.sin(a) * r * k0), d, 0.008 * (1 - k0 * k0)), looks: d, paper: patch(p, 0.5 + Math.cos(a) * k0 * 0.45, 0.5 - Math.sin(a) * k0 * 0.45), mark: mark(THING.hat, LINE.none, INK.never, 0.02) } }))) }
  /** The hair that shows under a hat or a cloth: none on the forehead, a point in front of each ear, and more behind it, down to the neck */
  function hairUnder(): void { cap(round([[0, 0.78], [32, 0.74], [50, 0.52], [63, 0.2], [76, -0.1], [84, 0.12], [98, 0.2], [116, -0.2], [145, -0.5], [180, -0.58]]), (phi, s) => 0.01 + 0.012 * Math.sin(Math.PI * s) + 0.004 * Math.cos(phi * 10) * s, { rows: 7, cols: 48 }) }
  /** A few strands that fall over the forehead from under whatever they wear, all the same way, the longest one last. from: how high up they begin */
  function strandsOver(from: number, n = 4): void { for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 0.27 - 0.06, l = 0.2 + 0.1 * (i / n) + 0.05 * w(i + 40); lock([skull(a, from, 0.008), skull(a + 0.06, from - l * 0.5, 0.026), skull(a + 0.17, from - l, 0.011)], [0.02, 0.027, 0.0015], { flat: 0.42, u: 0.1 + i * 0.2, v: [0.12, 0.8] }) } }
  /** a thick roll of cloth round the neck */
  function roll(y: number, r: number, thick: number, p: Patch): void { f.sheet(Array.from({ length: 19 }, (_, i) => { const a = (i / 18) * tau - Math.PI, c = Math.cos(a), low = y - 0.018 * c + 0.006 * Math.sin(a * 3); return Array.from({ length: 9 }, (_, k) => { const b = (k / 8) * tau, o = r + Math.cos(b) * thick * (1 + 0.12 * Math.sin(a * 4 + b)); return { at: [c * o * 0.98 + 0.004, low + Math.sin(b) * thick * 1.15, Math.sin(a) * o] as V3, paper: patch(p, i / 18, 0.15 + 0.8 * (k / 8)), mark: mark(THING.hat, LINE.full, INK.small, 0.05) } }) }), { back: true }) }
  function hat(): void {
    // Kids and whoever has long lashes have a few strands in their face
    if (q.top !== 'helmet') hairUnder()
    if (q.top !== 'helmet' && (q.lashes || q.old < 0.1)) strandsOver(0.66)
    const brimmed = q.top === 'felt' || q.top === 'boater' || q.top === 'rain' || q.top === 'bowler', tip = brimmed ? 0.13 : 0.05 // how far a hat sits back on the head: nobody's eyes are ever under a brim
    const lean = (p: V3): V3 => { const a = ((w(5) - 0.5) * (brimmed ? 0.12 : 0.2)), y = p[1] - H * 0.5; return [p[0] - y * tip, p[1] + p[2] * a + p[0] * (tip - 0.05), p[2] - y * a] }, turned = (rows: { r: V2; y: number; x?: number; wave?: number }[], paper: (u: number, j: number) => V2, m = HAT, n = 26): void => { f.sheet(rows.map((o, j) => Array.from({ length: n + 1 }, (_, k) => { const a = (k / n) * tau - Math.PI; return { at: lean([(o.x ?? 0) + Math.cos(a) * o.r[0], o.y + (o.wave ?? 0) * Math.cos(a * 2 + 0.6), Math.sin(a) * o.r[1]]), paper: paper(k / n, j), mark: m } }))) }
    const D = DEEP + 0.018, Z = W + 0.016, y0 = H * (q.top === 'rain' || q.top === 'bowler' ? 0.6 : brimmed ? 0.54 : q.top === 'peak' || q.top === 'flat' ? 0.58 : q.top === 'helmet' ? 0.52 : 0.45)
    switch (q.top) {
      case 'felt': case 'bowler': case 'boater': case 'rain': {
        const k = q.top === 'felt' ? 1.72 : q.top === 'bowler' ? 1.34 : 1.6, tall = q.top === 'felt' ? 0.13 : q.top === 'bowler' ? 0.135 : q.top === 'boater' ? 0.075 : 0.125, flatTop = q.top === 'boater', back = q.top === 'rain' ? 1.35 : 1, curl = q.top === 'bowler' ? 0.03 : q.top === 'rain' ? -0.05 : 0.004, y = y0 + 0.012
        // the brim, its under side and its edge, then the crown
        const brim = (u: number, j: number): V2 => patch('hat', u, j < 3 ? 0.4 + j * 0.06 : 0.5 - (j - 3) * 0.16)
        turned([{ r: [D * 0.94, Z * 0.94], y }, { r: [D * mix(1, k, 0.5) * back, Z * mix(1, k, 0.5)], y: y - 0.004 + curl * 0.3, wave: 0.004, x: back > 1 ? -0.02 : 0 }, { r: [D * k * back, Z * k], y: y + curl, wave: 0.012, x: back > 1 ? -0.035 : 0 }, { r: [D * k * back * 1.005, Z * k * 1.005], y: y + curl + 0.008, wave: 0.012, x: back > 1 ? -0.035 : 0 }, { r: [D * mix(1, k, 0.5) * back, Z * mix(1, k, 0.5)], y: y + 0.008 + curl * 0.3, wave: 0.004, x: back > 1 ? -0.02 : 0 }, { r: [D * 1.0, Z * 1.0], y: y + 0.014 }], brim, { ...HAT, round: 0.02, ink: INK.small })
        const crown: { r: V2; y: number; x?: number }[] = flatTop ? [{ r: [D, Z], y: y + 0.01 }, { r: [D, Z], y: y + tall * 0.5 }, { r: [D, Z], y: y + tall }, { r: [D * 0.9, Z * 0.9], y: y + tall + 0.006 }, { r: [0.002, 0.002], y: y + tall + 0.008 }] : q.top === 'felt' ? [{ r: [D, Z], y: y + 0.01 }, { r: [D * 0.98, Z * 0.97], y: y + tall * 0.45 }, { r: [D * 0.9, Z * 0.84], y: y + tall * 0.85 }, { r: [D * 0.78, Z * 0.68], y: y + tall }, { r: [D * 0.5, Z * 0.32], y: y + tall * 0.94 }, { r: [0.002, 0.002], y: y + tall * 0.8 }] : [{ r: [D, Z], y: y + 0.01 }, { r: [D * 0.99, Z * 0.99], y: y + tall * 0.4 }, { r: [D * 0.88, Z * 0.88], y: y + tall * 0.72 }, { r: [D * 0.62, Z * 0.62], y: y + tall * 0.94 }, { r: [D * 0.3, Z * 0.3], y: y + tall * 1.02 }, { r: [0.002, 0.002], y: y + tall * 1.04 }]
        turned(crown, (u, j) => patch('hat', u, 0.62 - (j / (crown.length - 1)) * 0.58))
        turned([{ r: [D * 1.0, Z * 1.0], y: y + 0.012 }, { r: [D * 1.03, Z * 1.03], y: y + 0.014 }, { r: [D * 1.025, Z * 1.02], y: y + 0.042 }, { r: [D * 0.97, Z * 0.97], y: y + 0.044 }], (u, j) => patch('trim', u, 0.2 + j * 0.2), mark(THING.ear, LINE.thin, INK.small, 0.05)); break
      }
      case 'peak': turned([{ r: [D * 0.98, Z * 0.98], y: y0 - 0.01 }, { r: [D * 1.02, Z * 1.02], y: y0 - 0.008 }, { r: [D * 1.03, Z * 1.03], y: y0 + 0.045 }, { r: [D * 1.22, Z * 1.24], y: y0 + 0.088, x: 0.004 }, { r: [D * 1.25, Z * 1.27], y: y0 + 0.104, x: 0.004 }, { r: [D * 1.12, Z * 1.14], y: y0 + 0.122 }, { r: [0.002, 0.002], y: y0 + 0.132 }], (u, j) => patch(j < 3 ? 'trim' : 'hat', u, j < 3 ? 0.2 + j * 0.3 : 0.95 - (j - 3) * 0.28)); visor(1.27, 0.006); ball(lean([D * 1.05, y0 + 0.05, 0]), [0.01, 0.017, 0.017], { mark: mark(THING.ear, LINE.thin, INK.small, 0.02), n: 8, paper: () => patch('gold', 0.5, 0.4) }); break
      case 'flat': turned([{ r: [D * 0.98, Z * 0.98], y: y0 - 0.006 }, { r: [D * 1.03, Z * 1.03], y: y0 }, { r: [D * 1.16, Z * 1.15], y: y0 + 0.04, x: 0.01 }, { r: [D * 1.13, Z * 1.12], y: y0 + 0.075, x: 0.012 }, { r: [D * 0.8, Z * 0.8], y: y0 + 0.104, x: 0.006 }, { r: [0.002, 0.002], y: y0 + 0.112 }], (u, j) => patch('hat', u, 0.95 - j * 0.18)); visor(1.24, 0.004); ball(lean([0.006, y0 + 0.114, 0]), [0.012, 0.007, 0.012], { mark: HAT, n: 6, paper: () => patch('trim', 0.5, 0.5) }); break
      case 'beanie': turned([{ r: [D * 0.99, Z * 0.99], y: y0 - 0.016 }, { r: [D * 1.08, Z * 1.08], y: y0 - 0.008 }, { r: [D * 1.1, Z * 1.1], y: y0 + 0.022 }, { r: [D * 1.06, Z * 1.06], y: y0 + 0.044 }, { r: [D * 0.98, Z * 0.98], y: y0 + 0.05 }, { r: [D * 0.92, Z * 0.92], y: y0 + 0.09 }, { r: [D * 0.66, Z * 0.66], y: y0 + 0.135 }, { r: [0.002, 0.002], y: y0 + 0.155 }], (u, j) => patch(j < 5 ? 'trim' : 'hat', u, j < 5 ? 0.1 + j * 0.2 : 0.8 - (j - 5) * 0.3)); swing = lean([0, y0 + 0.15, 0]); ball(lean([-0.006, y0 + 0.175, 0]), [0.036, 0.034, 0.036], { mark: SWING(HAT), n: 10, lumps: (a, b) => 0.06 * Math.cos(a * 5) * Math.cos(b * 5), paper: (u, v) => patch('trim', u, v) }); break
      default: turned([{ r: [D * 1.0, Z * 1.0], y: y0 - 0.014 }, { r: [D * 1.3, Z * 1.26], y: y0 - 0.014 }, { r: [D * 1.3, Z * 1.26], y: y0 - 0.002 }, { r: [D * 1.12, Z * 1.11], y: y0 + 0.012 }, { r: [D * 1.1, Z * 1.09], y: y0 + 0.055 }, { r: [D * 0.86, Z * 0.86], y: y0 + 0.108 }, { r: [D * 0.45, Z * 0.45], y: y0 + 0.13 }, { r: [0.002, 0.002], y: y0 + 0.136 }], (u, j) => patch('hat', u, 0.96 - j * 0.13)); { const at = lean([D * 1.13, y0 + 0.052, 0]); ring(at, [1, 0.1, 0], 0.03, 0.009, 'gold'); disc(at, [1, 0.1, 0], 0.03, 'glass') }
    }
    /** the peak of a cap */
    function visor(k: number, down: number): void { f.sheet([[1.0, 0.004], [k * 0.6 + 0.42, 0.002], [k, -down], [k, -down - 0.008], [k * 0.6 + 0.42, -0.008], [1, -0.006]].map(([r, y], j) => Array.from({ length: 13 }, (_, i) => { const a = ((i / 12) * 2 - 1) * 64 * rad, edge = 1 - ((i / 12) * 2 - 1) ** 4 * 0.9, rr = 1 + (r! - 1) * edge; return { at: lean([Math.cos(a) * D * rr, y0 + y! * edge - 0.012 * (rr - 1), Math.sin(a) * Z * rr]), paper: patch('iron', 0.5, 0.2 + j * 0.12), mark: mark(THING.ear, LINE.soft, INK.small, 0.05) } })), { back: true }) }
  }

  // ---- beard, moustache, glasses
  // A beard grows in locks: first the shape of the jaw, then a few soft ones that all fall towards the middle, thin at the end, none as long as the next. The long ones hang from the chin, so they swing
  if (q.beard) {
    const goat = q.beard === 'goat', long = q.beard === 'long' ? 0.215 : q.beard === 'full' ? 0.074 : 0.08, side = goat ? 42 : 96, n = 24, top = goat ? round([[0, -0.66], [30, -0.6], [42, -0.6]]) : round([[0, -0.64], [22, -0.58], [48, -0.3], [80, 0.02], [96, 0.12]])
    f.sheet(Array.from({ length: 10 }, (_, j) => Array.from({ length: n + 1 }, (_, k) => {
      const d = (k / n) * 2 - 1, phi = d * side * rad, s = j / 9, t0 = top(phi), rim = 1 - Math.abs(d) ** 6, tip = long * 0.42 * (1 - d * d), a = skull(phi, t0, 0.001), b = skull(phi, mix(t0, -0.8, 0.45), 0.026 * rim), c = skull(phi, -0.8, 0.028 * rim), low: V3 = [c[0] * 0.92 + 0.01, c[1] - tip - 0.01, c[2] * 0.72], in1: V3 = [c[0] * 0.5, c[1] - tip * 0.25, c[2] * 0.6]
      return { at: through([a, b, c, low, in1], s * 4) as V3, paper: patch('beard', k / n, Math.min(1, s * 1.25)), mark: { ...HAIR, thing: THING.hair } } })), { back: true })
    const locks = goat ? 5 : 9, chin = skull(0, -0.8, 0.02), soft1: Mark = { ...HAIR, line: LINE.soft, round: 0.03 }; if (q.beard === 'long') swing = [chin[0] * 0.8, chin[1] + 0.03, 0]
    for (const d of Array.from({ length: locks }, (_, i) => (i / (locks - 1)) * 2 - 1).sort((a, b) => Math.abs(b) - Math.abs(a))) {
      const i = Math.round((d + 1) * 4), far = Math.abs(d), phi = d * side * 0.84 * rad, jaw = skull(phi * 0.92, -0.8, 0.03), l = long * (1 - 0.62 * far * far) * (0.84 + 0.3 * w(60 + i)), bend = 0.02 * (w(70 + i) - 0.5)
      lock([skull(phi, mix(top(phi), -0.8, 0.3), 0.012), jaw, [jaw[0] * mix(0.98, 0.8, far) + (goat ? 0.034 : 0.01), jaw[1] - l * 0.5, jaw[2] * 0.7 + bend], [jaw[0] * mix(0.9, 0.74, far) + (goat ? 0.068 : 0.022), jaw[1] - l, jaw[2] * 0.36 - bend * 1.6]], goat ? [0.01, 0.022, 0.017, 0.001] : [0.014, 0.036, 0.028, 0.0012], { patch: 'beard', u: 0.12 + 0.76 * w(80 + i), v: [0.1, 0.98], flat: 0.55, n: 7, steps: 9, mark: q.beard === 'long' && far < 0.6 ? SWING(soft1) : soft1 })
    }
  }
  if (q.moustache) for (const s of [-1, 1]) {
    const y = -0.05 * q.high, F = skull(0, y / H)[0], m: Mark = { ...HAIR, line: LINE.soft, round: 0.03 }, one = (way: V3[], wide: number[], u: number): void => lock(way.map(([a, b, c]) => [F + a, y + b, s * c]), wide, { patch: 'beard', u, v: [0.05, 0.55], flat: 0.8, out: [1, 0.2, 0], n: 7, steps: 7, mark: m })
    if (q.moustache === 'curl') { one([[0.008, 0, 0.003], [0.026, -0.01, 0.034], [0.006, -0.008, 0.078], [-0.012, 0.022, 0.102], [-0.012, 0.044, 0.09]], [0.013, 0.02, 0.014, 0.008, 0.001], 0.3); one([[0.01, -0.006, 0.002], [0.026, -0.02, 0.022], [0.014, -0.028, 0.052], [0, -0.022, 0.074]], [0.011, 0.016, 0.01, 0.001], 0.7) }
    else if (q.moustache === 'walrus') { one([[0.008, 0.004, 0.003], [0.028, -0.006, 0.03], [0.012, -0.03, 0.068], [-0.01, -0.066, 0.09]], [0.014, 0.022, 0.018, 0.001], 0.25); one([[0.01, -0.002, 0.002], [0.03, -0.018, 0.02], [0.02, -0.042, 0.046], [0.006, -0.07, 0.062]], [0.013, 0.02, 0.016, 0.001], 0.55); one([[0.012, -0.004, 0.001], [0.028, -0.022, 0.008], [0.02, -0.046, 0.018]], [0.011, 0.015, 0.001], 0.8) }
    else { one([[0.008, 0.004, 0.003], [0.027, -0.002, 0.03], [0.01, -0.01, 0.064], [-0.006, 0.002, 0.086]], [0.013, 0.02, 0.013, 0.001], 0.25); one([[0.01, -0.002, 0.002], [0.029, -0.014, 0.022], [0.016, -0.028, 0.048], [0.004, -0.034, 0.064]], [0.012, 0.018, 0.012, 0.001], 0.55); one([[0.012, -0.004, 0.001], [0.027, -0.018, 0.008], [0.02, -0.036, 0.019]], [0.01, 0.014, 0.001], 0.8) }
  }
  if (q.glasses) { const r = q.glasses === 'thick' ? 0.05 : q.glasses === 'round' ? 0.043 : 0.034, y = (q.glasses === 'half' ? -0.014 : 0.012) * q.high, x = skull(q.apart / W, y / H)[0] + 0.013, p: Patch = q.way % 3 ? 'gold' : 'iron', m = mark(THING.hat, LINE.hair, INK.never, 0.01); for (const s of [-1, 1]) { const at: V3 = [x, y, s * q.apart * 1.06]; ring(at, unit([1, 0, s * 0.34]), r, q.glasses === 'thick' ? 0.0058 : 0.0042, p, 16, m); lock([[x - 0.004, y + 0.006, s * (q.apart * 1.06 + r)], [x * 0.55, y + 0.012, s * (W + 0.006)], [-0.02, y + 0.008, s * (W + 0.004)]], [0.004, 0.004, 0.004], { flat: 1, n: 4, patch: p, mark: m, steps: 4 }) } lock([[x + 0.002, y + 0.008, -(q.apart * 1.06 - r)], [x + 0.008, y + 0.016, 0], [x + 0.002, y + 0.008, q.apart * 1.06 - r]], [0.004, 0.0042, 0.004], { flat: 1, n: 4, patch: p, mark: m, steps: 4 }) }
  return { swing }
}

/** The noses: rows from between the eyes down to the lip. Each one: where it leaves the face, how far it comes out, how high its ridge is there, half as wide */
const NOSES: Record<Nose, [number, number, number, number][]> = {
  button: [[0.014, 0.0, 0.012, 0.011], [0.0, 0.008, 0.0, 0.017], [-0.012, 0.03, -0.007, 0.026], [-0.025, 0.043, -0.023, 0.03], [-0.038, 0.037, -0.038, 0.028], [-0.047, 0.018, -0.046, 0.02], [-0.051, 0.0, -0.049, 0.01]],
  snub: [[0.022, 0.0, 0.02, 0.01], [0.006, 0.01, 0.006, 0.014], [-0.006, 0.03, 0.0, 0.021], [-0.02, 0.05, -0.009, 0.026], [-0.034, 0.042, -0.026, 0.026], [-0.044, 0.018, -0.04, 0.019], [-0.048, 0.0, -0.045, 0.01]],
  potato: [[0.02, 0.0, 0.018, 0.013], [0.004, 0.016, 0.004, 0.022], [-0.012, 0.042, -0.008, 0.036], [-0.03, 0.056, -0.028, 0.043], [-0.046, 0.048, -0.046, 0.039], [-0.057, 0.022, -0.056, 0.026], [-0.061, 0.0, -0.058, 0.013]],
  long: [[0.03, 0.006, 0.03, 0.012], [0.008, 0.024, 0.01, 0.016], [-0.016, 0.042, -0.014, 0.02], [-0.038, 0.058, -0.04, 0.026], [-0.054, 0.04, -0.058, 0.025], [-0.06, 0.002, -0.058, 0.013]],
  hook: [[0.034, 0.008, 0.034, 0.012], [0.014, 0.036, 0.018, 0.016], [-0.01, 0.05, -0.008, 0.019], [-0.034, 0.057, -0.038, 0.023], [-0.052, 0.044, -0.064, 0.02], [-0.056, 0.002, -0.052, 0.012]],
  sharp: [[0.03, 0.004, 0.03, 0.01], [0.01, 0.024, 0.012, 0.013], [-0.012, 0.048, -0.008, 0.016], [-0.032, 0.07, -0.026, 0.017], [-0.044, 0.036, -0.042, 0.02], [-0.049, 0.002, -0.047, 0.011]],
  drop: [[0.022, 0.003, 0.022, 0.011], [0.002, 0.016, 0.004, 0.015], [-0.018, 0.038, -0.016, 0.026], [-0.04, 0.052, -0.044, 0.035], [-0.058, 0.04, -0.062, 0.032], [-0.064, 0.002, -0.06, 0.015]],
}
function nose(f: Flesh, q: Features, skull: Skull, paper: (z: number, y: number) => V2, m: Mark): void {
  const rows = NOSES[q.nose], k = q.noseSize, far = 0.92 * k ** 0.6, n = 11, H = HIGH * q.high, most = Math.max(...rows.map(r => r[1])), full = { button: 0.5, snub: 0.55, potato: 0.5, long: 0.72, hook: 0.75, sharp: 0.7, drop: 0.5 }[q.nose], N = 13
  const at = (i: number): number[] => { const [yb, out, y, wide] = through(rows, i) as [number, number, number, number]; return [yb, most * clamp(out / most) ** full, y, wide] } // no nose ends in a point: seen from the side it's as round as a thumb
  f.sheet(Array.from({ length: N }, (_, j) => { const [yb, out, y, wide] = at((j / (N - 1)) * (rows.length - 1)) as [number, number, number, number], base = skull(0, clamp((yb * k) / H, -0.9, 0.9))[0] - 0.012; return Array.from({ length: n + 1 }, (_, i) => { const a = ((i / n) * 2 - 1) * Math.PI * 0.5, c = Math.max(0, Math.cos(a)) ** 0.8, s = Math.sin(a); const p: V3 = [mix(base - 0.004 * Math.abs(s), base + 0.012 + out * far, c), mix(yb * k, y * k, c), s * Math.max(0.002, wide) * k]; return { at: p, looks: unit([0.8 * c + 0.25, (y - yb) * 14 * c + (j > N - 4 ? -0.5 : 0.1), s * 0.9]) as V3, paper: paper(p[2], p[1]), mark: m } }) }))
}
/** an ear like a small shell: its rim, and the hollow that's painted in it */
function ear(f: Flesh, q: Features, skull: Skull, s: 1 | -1, m: Mark): void {
  const k = 0.034 * q.ear, at = skull(s * 98 * rad, 0.0, 0.002), d = unit([-0.82, 0, s * 0.57]), o = unit([0.57, 0, s * 0.82])
  const p = (a: number, r: number, out: number): V3 => { const c = Math.cos(a), n = Math.sin(a), low = n < 0 ? 0.82 : 1; return add(add(add(at, d, (c * 0.72 + 0.55) * k * r + 0.55 * k * (1 - r)), [0, 1, 0], n * k * 1.12 * r * low), o, out) }
  f.sheet(([[0.45, -0.012, 0], [0.98, -0.006, 0.02], [1.02, 0.003, 0.05], [0.8, 0.004, 0.25], [0.4, -0.003, 0.6], [0.02, -0.003, 1]] as const).map(([r, out, v]) => Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * tau; return { at: p(a, r, out), looks: unit(add(o, [0.5, 0.2, 0])), paper: v < 0.03 ? patch('skin', 0.5, 0.3) : patch('ear', 0.5 + Math.cos(a) * 0.48 * (1 - v), 0.5 - Math.sin(a) * 0.48 * (1 - v)), mark: m } })))
}
