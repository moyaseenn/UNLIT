// The skin of our two players. Same size, same bones, two shapes (docs/research/characters.md, part 7): the Match with a cape down to the elbows, long legs and a hood like a flame,
// the Drop with a cloak down to the boots, a hood that hangs back like a tail and black curls that push out of it. Drawn standing straight, arms down: x to where they look, y up from the ground, z to their right, metres.
import { add, clamp, cross, Flesh, mix, mix3, sub, unit, type Mark, type V2, type V3 } from '../flesh'
import { hand, HAND, type Hand, type HandPaper } from '../hand'
import { INK, LINE } from '../ink'

export type Who = 'match' | 'drop'
export type Part = 'face' | 'hood' | 'cape' | 'lining' | 'torso' | 'leg' | 'boot' | 'sleeve' | 'hand' | 'scarf' | 'end' | 'hair' | 'pole' | 'iron' | 'glass'
/** Where a place lies on the painted sheet. face: seen from in front. boot: seen from the side. All others unrolled: round (0 = in front, or the outer side of an arm), along */
export type PlayerPaper = (part: Part, x: number, y: number) => V2

/** joints of the resting body: [height, how far to the side] */
export const HIP: V2 = [0.545, 0.068], KNEE = 0.31, ANKLE = 0.075, SHOULDER: V2 = [0.8, 0.118], ELBOW = 0.65, WRIST = 0.505, NECK = 0.885, WAIST = 0.6, BALL = 0.1
export const HEAD: V3 = [0.015, 1.072, 0]
/** the net of the cape: how many columns round, how far the two front edges stand apart (degrees from the nose), and row by row how wide it is and how high */
export const CAPE: Record<Who, { open: number; rows: V2[] }> = {
  match: { open: 58, rows: [[0.105, 0.888], [0.165, 0.862], [0.205, 0.795], [0.225, 0.715], [0.245, 0.63], [0.262, 0.545], [0.275, 0.465]] },
  drop: { open: 66, rows: [[0.105, 0.888], [0.17, 0.858], [0.215, 0.765], [0.25, 0.645], [0.285, 0.51], [0.315, 0.37], [0.34, 0.23], [0.35, 0.125]] },
}
export const COLUMNS = 17
/** the point of the hood: the middle of its last rings, and how wide they are. The ring before them still belongs to the head */
export const TIP: Record<Who, [V2, number][]> = {
  match: [[[-0.168, 1.262], 0.112], [[-0.19, 1.342], 0.074], [[-0.205, 1.42], 0.046], [[-0.213, 1.5], 0.01]],
  drop: [[[-0.24, 1.212], 0.122], [[-0.33, 1.236], 0.084], [[-0.415, 1.2], 0.052], [[-0.47, 1.12], 0.012]],
}
const HOOD: [V2, number, number][] = [[[0.092, 1.07], 0.192, 0.17], [[0.088, 1.072], 0.218, 0.196], [[0.035, 1.08], 0.234, 0.21], [[-0.035, 1.09], 0.232, 0.208], [[-0.1, 1.118], 0.21, 0.19], [[-0.145, 1.178], 0.166, 0.155]]
/** the ends of the scarf: where they hang from, and how long one link is. The Match has one long end, the Drop two short ones */
export const ENDS: Record<Who, { from: V3; link: number }[]> = { match: [{ from: [-0.1, 0.885, 0.05], link: 0.082 }], drop: [{ from: [-0.095, 0.885, 0.07], link: 0.046 }, { from: [-0.095, 0.885, -0.05], link: 0.04 }] }
export const LINKS = 8
/** its end was never sewn: how far the wool hangs down from the last link, from one edge to the other, metres */
const RAGS = [0.012, 0.05, 0.018, 0.066, 0.03]
/** The Drop's curls: every lock from where it comes out of the hood, over its belly, to its end, how thick it is and how often it winds. Six round the forehead, and beside each cheek a few of different lengths, down to the scarf */
const LOCKS: [V3, V3, V3, number, number][] = [
  [[0.09, 1.2, -0.14], [0.142, 1.206, -0.128], [0.142, 1.176, -0.142], 0.027, 1.4], [[0.09, 1.236, -0.085], [0.16, 1.24, -0.08], [0.158, 1.2, -0.1], 0.029, 1.5], [[0.09, 1.25, -0.03], [0.172, 1.25, -0.03], [0.17, 1.206, -0.04], 0.03, 1.5], [[0.09, 1.25, 0.03], [0.17, 1.256, 0.022], [0.176, 1.196, 0.012], 0.028, 1.7], [[0.09, 1.236, 0.075], [0.162, 1.24, 0.07], [0.158, 1.206, 0.08], 0.03, 1.5], [[0.09, 1.21, 0.12], [0.148, 1.214, 0.112], [0.146, 1.178, 0.132], 0.028, 1.5],
  [[0.08, 1.17, 0.155], [0.15, 1.08, 0.202], [0.135, 0.925, 0.192], 0.031, 3.4], [[0.09, 1.12, 0.155], [0.168, 1.03, 0.178], [0.158, 0.9, 0.158], 0.028, 3], [[0.07, 1.1, 0.165], [0.115, 1.01, 0.222], [0.095, 0.945, 0.216], 0.03, 2.4],
  [[0.08, 1.17, -0.155], [0.15, 1.08, -0.2], [0.14, 0.945, -0.186], 0.031, 3.2], [[0.09, 1.12, -0.155], [0.168, 1.02, -0.18], [0.152, 0.885, -0.166], 0.028, 3.2], [[0.07, 1.1, -0.165], [0.115, 1.01, -0.22], [0.1, 0.915, -0.212], 0.03, 2.7],
]
/** both hands, a little bigger than a real child's, so they read from far away */
export const HANDS: [Hand, Hand] = [{ side: 1, wrist: [0, WRIST, SHOULDER[1]], size: 1.16 }, { side: -1, wrist: [0, WRIST, -SHOULDER[1]], size: 1.16 }]
/** the pole, from the front fist: how far back and how far ahead. It ends right behind the second fist, so it never gets near cape or boots */
export const POLE: V2 = [-0.25, 0.96]
/** half as thick as the pole, and how far behind the first fist the second one sits */
export const THICK = 0.0215, BEHIND = 0.17
/** the lantern is heavy: the pole hangs through a little, more and more towards its end, and from BEND on it can bend */
export const bow = (y: number): number => 0.05 * Math.max(0, y / POLE[1]) ** 2, BEND = 0.42

const pair = (n: number): [number, number] => [n, n + 1]
export const B = { hips: 0, waist: 1, chest: 2, neck: 3, head: 4, tip: 5, thigh: pair(9), knee: pair(11), shin: pair(13), foot: pair(15), upper: pair(17), elbow: pair(19), fore: pair(21), hand: [23, 23 + HAND] as [number, number], pole: 23 + HAND * 2, rod: 24 + HAND * 2, lamp: 25 + HAND * 2, face: 26 + HAND * 2, /** the skirt of the coat: right in front, right behind, left in front, left behind */ skirt: 27 + HAND * 2, end: 31 + HAND * 2, cape: 31 + HAND * 2 + LINKS * 2 } as const
export const bonesFor = (who: Who): number => B.cape + CAPE[who].rows.length * COLUMNS
/** what belongs together, for the pen. Two different things meet in a line */
const T = { face: 1, hood: 2, body: 3, cape: 4, scarf: 5, legs: [6, 7], arms: [8, 9], pole: 10, lamp: 11, hair: 12 }

/** one round piece: rows of [middle, half its depth (x), half its width (z)], level rings */
type Ring = { at: V3; x: number; z: number; /** on which bone, or for each angle another one */ bone: number | ((a: number) => number) }
export function playerShape(who: Who, paper: PlayerPaper, handPaper: HandPaper): { flesh: Flesh; cape: V3[][]; hands: V3[][] } {
  const f = new Flesh(), tau = Math.PI * 2
  const rings = (part: Part, list: Ring[], n: number, mark: Omit<Mark, 'bone'>, out = 0): void => { f.sheet(list.map(r => Array.from({ length: n + 1 }, (_, k) => { const a = (k / n) * tau - Math.PI, s = Math.sin(a + out), c = Math.cos(a + out); return { at: [r.at[0] + c * r.x, r.at[1], r.at[2] + s * r.z] as V3, paper: paper(part, part === 'boot' ? r.at[0] + c * r.x : a, r.at[1]), mark: { ...mark, bone: typeof r.bone === 'number' ? r.bone : r.bone(a) } } })), { back: list[0]!.at[1] > list[list.length - 1]!.at[1] }) }

  // ---- the face, only its front: the hood hides the rest. Seen from in front it lies flat on the sheet
  const skin = (a: number, b: number): V3 => { const y = Math.sin(a) * Math.cos(b), z = Math.sin(a) * Math.sin(b), chin = y < 0 ? 1 - 0.16 * y * y : 1; return add(HEAD, [Math.cos(a) * 0.158 * chin + (y < -0.4 ? 0.006 : 0), y * 0.176, z * (0.166 + (y < 0 ? 0.012 * Math.sin(-y * Math.PI) : 0))]) }
  const calm = (p: V3, k: number): V3 => unit(mix3(unit(sub(p, HEAD)), [1, 0, 0], k)) // a face is lit as if it were nearly flat, so no shadow ever cuts it in two
  f.sheet([0, 0.18, 0.38, 0.6, 0.84, 1.1, 1.38, 1.7].map(a => Array.from({ length: 21 }, (_, k) => { const p = skin(a, (k / 20) * tau); return { at: p, looks: calm(p, 0.6), paper: paper('face', p[2], p[1]), mark: { bone: B.face, thing: T.face, line: LINE.soft, round: 0.16, ink: INK.face } } })))
  // the nose is a shape, it's in the outline: a small wedge that turns up, or a round ball
  const nose: [number, number, number][] = who === 'match' ? [[0.145, 1.052, 0.03], [0.178, 1.056, 0.026], [0.202, 1.066, 0.018], [0.211, 1.07, 0.004]] : [[0.14, 1.03, 0.022], [0.163, 1.032, 0.034], [0.187, 1.034, 0.034], [0.206, 1.035, 0.022], [0.211, 1.035, 0.004]]
  f.sheet(nose.map(([x, y, r]) => Array.from({ length: 9 }, (_, k) => { const a = (k / 8) * tau; return { at: [x + 0.015, y + Math.cos(a) * r * 0.9, Math.sin(a) * r] as V3, paper: paper('face', Math.sin(a) * r, y + Math.cos(a) * r * 0.9), looks: unit([0.75, Math.cos(a), Math.sin(a)]) as V3, mark: { bone: B.face, thing: T.face, line: LINE.thin, round: 0.03, ink: INK.face } } })), { back: true })

  // ---- the hood: rings from the opening back over the head and into its point
  const all: [V2, number, number, number][] = [...HOOD.map(([c, v, h]) => [c, v, h, B.head] as [V2, number, number, number]), ...TIP[who].map(([c, r], i) => [c, r, r * 0.96, B.tip + i] as [V2, number, number, number])]
  const ring = (i: number, big = 1, back = 0): V3[] => { const [c, v, h] = all[i]!, a = all[Math.max(0, i - 1)]![0], b = all[Math.min(all.length - 1, i + 1)]![0], d = i < 2 ? [-1, i ? 0 : -0.14] : [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0]!, d[1]!), up: V2 = [d[1]! / l, -d[0]! / l]; return Array.from({ length: 19 }, (_, k) => { const p = (k / 18) * tau - Math.PI, u = Math.cos(p) * v * big; return [c[0] + up[0] * u - back, c[1] + up[1] * u, Math.sin(p) * h * big] as V3 }) }
  let way = 0; const far = all.map((r, i) => (way += i ? Math.hypot(r[0][0] - all[i - 1]![0][0], r[0][1] - all[i - 1]![0][1]) + 0.35 * Math.abs(r[1] - all[i - 1]![1]) : 0))
  f.sheet(all.map((r, i) => ring(i).map((at, k) => ({ at, paper: paper('hood', (k / 18) * tau - Math.PI, far[i]!), mark: { bone: r[3], thing: T.hood, line: LINE.fat, round: r[1], ink: INK.head } }))))
  f.sheet([ring(0), ring(0, 0.9, 0.02), ring(0, 0.8, 0.1)].map((r, i) => r.map((at, k) => ({ at, paper: paper('hood', (k / 18) * tau - Math.PI, -0.03 - i * 0.03), mark: { bone: B.head, thing: T.hood, line: LINE.none, round: 0.1, ink: INK.never } }))), { back: true })

  // ---- her curls. A lock winds round its own middle like a corkscrew, but the way it hangs is never straight, or it would look like a spring
  if (who === 'drop') LOCKS.forEach(([from, belly, to, thick, winds], i) => {
    const n = 6 + Math.round(winds * 3), side = from[2] < 0 ? -1 : 1, mid = (t: number): V3 => mix3(mix3(from, belly, t), mix3(belly, to, t), t)
    f.sheet(Array.from({ length: n + 1 }, (_, j) => {
      const t = j / n, down = unit(sub(mid(Math.min(1, t + 0.05)), mid(Math.max(0, t - 0.05)))), out = unit(cross(down, [0, 0.2, 1])), over = cross(out, down), q = side * (t * winds * tau + i), fat = thick * (0.62 + 0.38 * Math.sin(Math.min(1, t * 1.7 + 0.15) * Math.PI * 0.5)) * (t > 0.8 ? Math.sqrt(Math.max(0, 1 - ((t - 0.8) / 0.2) ** 2)) : 1), at = add(add(mid(t), out, Math.cos(q) * thick * 0.42), over, Math.sin(q) * thick * 0.42)
      return Array.from({ length: 8 }, (_, k) => { const a = (k / 7) * tau - Math.PI; return { at: add(add(at, out, Math.cos(a) * fat), over, Math.sin(a) * fat), paper: paper('hair', a * side, clamp(t * winds * 0.215)), mark: { bone: B.head, thing: T.hair + (i % 3) * 0.25, line: LINE.full, round: 0.04, ink: INK.small } } })
    }))
  })

  // ---- the body: a short jacket with a belt
  const belly = who === 'drop' ? 1.14 : 1
  const skirt = (a: number): number => (Math.abs(Math.sin(a)) < 0.25 ? B.hips : B.skirt + (Math.sin(a) > 0 ? 0 : 2) + (Math.cos(a) > 0 ? 0 : 1)) // a thigh that comes up pushes the coat ahead of it, instead of going through
  rings('torso', ([[0.475, 0.05, 0.08, B.hips], [0.432, 0.112, 0.146, skirt], [0.444, 0.121, 0.154, skirt], [0.5, 0.106, 0.136, B.hips], [0.53, 0.099, 0.13, B.hips], [WAIST, 0.098, 0.128, B.waist], [0.67, 0.102, 0.134, B.chest], [0.75, 0.1, 0.136, B.chest], [0.82, 0.088, 0.118, B.chest], [0.87, 0.066, 0.072, B.neck], [0.93, 0.06, 0.062, B.neck]] as [number, number, number, Ring['bone']][]).map(([y, x, z, bone]) => ({ at: [0, y, 0], x: x * belly, z: z * belly, bone })), 14, { thing: T.body, line: LINE.full, round: 0.12, ink: INK.wing })
  // ---- the scarf round the neck: a thick roll, lower in front
  f.sheet(Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * tau - Math.PI, c = Math.cos(a), s = Math.sin(a), low = NECK + 0.004 - 0.022 * c + 0.006 * Math.sin(a * 3); return Array.from({ length: 9 }, (_, k) => { const b = (k / 8) * tau, r = 0.098 + Math.cos(b) * 0.047 * (1 + 0.1 * Math.sin(a * 2 + 1)); return { at: [c * r * 0.98 + 0.012, low + Math.sin(b) * 0.05, s * r * 1.06] as V3, paper: paper('scarf', a, b), mark: { bone: B.neck, thing: T.scarf, line: LINE.full, round: 0.05, ink: INK.small } } }) }), { back: true })
  ENDS[who].forEach((e, n) => f.sheet(Array.from({ length: LINKS + 1 }, (_, j) => { const last = j === LINKS, w = mix(0.034, 0.056, Math.min(1, j / (LINKS - 1))) * (who === 'drop' ? 0.95 : 1); return Array.from({ length: 13 }, (_, k) => { const a = (k / 12) * tau, x = Math.sin(a), rag = last ? RAGS[Math.round((x + 1) * 2)]! : 0; return { at: add(e.from, [Math.cos(a) * (last ? 0.006 : 0.015), -Math.min(j, LINKS - 1) * e.link - rag, x * w * (last ? 1.06 : 1)]) as V3, paper: paper('end', last ? 1 : (j / (LINKS - 1)) * 0.9, (x + 1) / 2), mark: { bone: B.end + n * LINKS + Math.min(j, LINKS - 1), thing: T.scarf, line: LINE.full, round: 0.04, ink: INK.never } } }) }), { back: true }))

  for (const s of [0, 1] as const) {
    const side = s ? -1 : 1, z = HIP[1] * side
    // ---- a leg: trousers, tucked into a boot that's a bit too big
    rings('leg', ([[0.57, 0.034, 0.03, B.thigh[s]], [0.5, 0.05, 0.046, B.thigh[s]], [0.42, 0.068, 0.064, B.thigh[s]], [0.355, 0.06, 0.058, B.thigh[s]], [KNEE, 0.06, 0.057, B.knee[s]], [0.265, 0.056, 0.054, B.shin[s]], [0.2, 0.058, 0.056, B.shin[s]], [0.165, 0.05, 0.05, B.shin[s]]] as [number, number, number, number][]).map(([y, x, w, bone]) => ({ at: [0, y, z], x, z: w, bone })), 10, { thing: T.legs[s]! + 0.5, line: LINE.full, round: 0.06, ink: INK.wing })
    rings('boot', ([[0.205, 0.05, 0.05, B.shin[s]], [0.215, 0.068, 0.066, B.shin[s]], [0.17, 0.07, 0.067, B.shin[s]], [0.13, 0.062, 0.06, B.shin[s]], [0.085, 0.06, 0.058, B.foot[s]]] as [number, number, number, number][]).map(([y, x, w, bone]) => ({ at: [-0.004, y, z], x, z: w, bone })), 10, { thing: T.legs[s]! + 0.5, line: LINE.full, round: 0.06, ink: INK.small })
    f.sheet(([[-0.088, 0.03, 0.05, 0.02], [-0.08, 0.052, 0.09, 0.004], [-0.03, 0.06, 0.128, 0], [0.03, 0.061, 0.13, 0], [0.085, 0.067, 0.108, 0], [0.13, 0.068, 0.094, 0.003], [0.165, 0.056, 0.078, 0.01], [0.18, 0.025, 0.055, 0.022]] as [number, number, number, number][]).map(([x, w, h, low]) => Array.from({ length: 11 }, (_, k) => { const a = (k / 10) * tau, c = Math.cos(a), sn = Math.sin(a), y = (h + low) / 2 + ((h - low) / 2) * (c < 0 ? -(Math.abs(c) ** 0.5) : c); return { at: [x, y, z + sn * w * (c < 0 ? 1.04 : 1) + side * 0.006] as V3, paper: paper('boot', x, y), mark: { bone: B.foot[s], thing: T.legs[s]! + 0.5, line: LINE.full, round: 0.06, ink: INK.small } } })), { back: true })
    // ---- an arm: a sleeve with a wide cuff
    const zs = SHOULDER[1] * side
    rings('sleeve', ([[0.835, 0.03, 0.03, B.upper[s]], [0.805, 0.055, 0.052, B.upper[s]], [0.745, 0.054, 0.052, B.upper[s]], [0.69, 0.05, 0.048, B.upper[s]], [ELBOW, 0.05, 0.048, B.elbow[s]], [0.61, 0.05, 0.049, B.fore[s]], [0.555, 0.06, 0.058, B.fore[s]], [0.515, 0.064, 0.062, B.fore[s]], [0.518, 0.04, 0.04, B.fore[s]]] as [number, number, number, number][]).map(([y, x, w, bone]) => ({ at: [0, y, zs], x, z: w, bone })), 10, { thing: T.arms[s]!, line: LINE.full, round: 0.05, ink: INK.small })
  }
  const hands = HANDS.map((h, i) => hand(f, h, B.hand[i]!, T.arms[i]! + 0.5, handPaper))
  // ---- the pole stands upright here, the fist is at 0
  rings('pole', ([[POLE[0], 0.012], [POLE[0] + 0.012, 0.0265], [POLE[0] + 0.045, 0.027], [POLE[0] + 0.05, THICK], [0, THICK], [0.2, THICK], [BEND, THICK], [0.56, 0.021], [0.7, 0.0205], [0.84, 0.02], [0.842, 0.027], [0.93, 0.027], [POLE[1], 0.008]] as V2[]).map(([y, r]) => ({ at: [bow(y), y, 0], x: r, z: r, bone: y < BEND ? B.pole : B.rod })), 7, { thing: T.pole, line: LINE.full, round: 0.02, ink: INK.small })

  // ---- the lantern, hung up at 0 and looking at us (z): a ring, a roof like a small house's, a belly of glass in which Glim lives, a foot. Hammered iron, nothing quite straight
  const iron = { thing: T.lamp, line: LINE.full, round: 0.1, ink: INK.small }, lamp = (list: V3[], n: number, part: 'iron' | 'glass', mark: Omit<Mark, 'bone'>): void => { f.sheet(list.map(([y, r, lean]) => Array.from({ length: n + 1 }, (_, k) => { const a = (k / n) * tau - Math.PI, c = Math.cos(a), sn = Math.sin(a); return { at: [sn * r + lean * 0.4, y + lean * sn, c * r] as V3, paper: paper(part, a, y), mark: { ...mark, bone: B.lamp } } })), { back: true }) }
  f.sheet(Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * tau; return Array.from({ length: 6 }, (_, k) => { const b = (k / 5) * tau, r = 0.034 + Math.cos(b) * 0.0095; return { at: [Math.cos(a) * r, -0.032 + Math.sin(a) * r, Math.sin(b) * 0.0095] as V3, paper: paper('iron', 0.2, -0.13), mark: { ...iron, line: LINE.thin, bone: B.lamp } } }) }), { back: true })
  lamp([[-0.062, 0.012, 0], [-0.068, 0.034, 0], [-0.088, 0.038, 0], [-0.1, 0.062, 0.004], [-0.132, 0.1, 0.006], [-0.162, 0.162, 0.008], [-0.176, 0.194, 0.009], [-0.197, 0.196, 0.009], [-0.206, 0.17, 0.006], [-0.206, 0.12, 0]], 9, 'iron', iron)
  lamp([[-0.2, 0.126, 0], [-0.27, 0.148, 0], [-0.36, 0.16, 0], [-0.45, 0.153, 0], [-0.535, 0.126, 0]], 12, 'glass', { ...iron, ink: INK.shines })
  lamp([[-0.528, 0.12, 0], [-0.532, 0.15, -0.004], [-0.55, 0.163, -0.004], [-0.578, 0.158, -0.004], [-0.592, 0.12, 0], [-0.612, 0.084, 0], [-0.634, 0.09, 0], [-0.642, 0.03, 0]], 9, 'iron', iron)

  // ---- the cape: every point is a bone of its own, so the cloth can go where wind and weight take it. The same net twice, red outside, the player's colour inside
  const { open, rows } = CAPE[who], from = (open * Math.PI) / 180, last = rows.length - 1
  const cape = rows.map(([r, y], j) => Array.from({ length: COLUMNS }, (_, k): V3 => { const spread = 1 - 0.3 * (j / last), a = from * spread + (k / (COLUMNS - 1)) * (tau - 2 * from * spread), deep = j / last, fold = 1 + deep * 0.075 * Math.cos(k * 2.35 + 0.8) + deep * 0.03 * Math.sin(k * 1.1), wide = r * fold; return [Math.cos(a) * wide * (j < 2 ? 0.86 : 0.92) - 0.012, y + 0.018 * deep * Math.sin(k * 1.7) + (j === 1 ? 0.012 * Math.cos(a * 2) : 0), Math.sin(a) * wide] }))
  const lengths = rows.map((_, j) => (j ? Math.hypot(rows[j]![0] - rows[j - 1]![0], rows[j]![1] - rows[j - 1]![1]) : 0)), down = lengths.map((_, j) => lengths.slice(0, j + 1).reduce((a, b) => a + b, 0))
  const net = (part: 'cape' | 'lining', inwards: number) => cape.map((row, j) => row.map((p, k) => { const l = cape[j]![Math.max(0, k - 1)]!, r = cape[j]![Math.min(COLUMNS - 1, k + 1)]!, u = cape[Math.max(0, j - 1)]![k]!, d = cape[Math.min(last, j + 1)]![k]!, n = unit(cross([r[0] - l[0], r[1] - l[1], r[2] - l[2]], [d[0] - u[0], d[1] - u[1], d[2] - u[2]])), out = n[0] * p[0] + n[2] * p[2] < 0 ? -1 : 1; return { at: add(p, n, -inwards * out), paper: paper(part, ((k / (COLUMNS - 1)) * 2 - 1), down[j]!), mark: { bone: B.cape + j * COLUMNS + k, thing: T.cape + (inwards ? 0.25 : 0), line: LINE.full, round: 0.14, ink: INK.wing } } }))
  f.sheet(net('cape', 0), { back: true }); f.sheet(net('lining', 0.012))
  return { flesh: f, cape, hands }
}
