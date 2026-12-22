/**
 * What a face can say. A person has features (how far apart the eyes are, how the brows
 * grow), and a mood moves them. Moods blend, lids blink, eyes dart, and the mouth follows the voice.
 * The numbers end up in the free corners of the bones, where `render/face.ts` draws from them.
 */
import type { Bones } from '../bones'

export interface Features {
  /** how far from the middle, how high, half width, half height; all in half heads */
  eye: [number, number, number, number]
  /** pupil and iris against the height of the eye */
  pupil: number; iris: number; tint: number
  /** how far from the middle, how high, half length, thickness, arch */
  brow: [number, number, number, number, number]; hair: number
  mouth: [number, number, number]
  blush: number; age: number; freckles: number; lashes: number
  /** how low the lids hang when nothing happens, and how high the cheeks push the lower ones */
  rest: number; cheek?: number
  /** the shape of the eye: a lid like a straight line, the outer corner turned up (or down), pointed like an almond, and 0 white for an eye like a bead */
  cut?: { flat?: number; tilt?: number; point?: number; white?: number }
  /** lines under the eyes, brows drawn hair by hair, lips (how full, how red), the gap between the front teeth */
  bags?: number; bushy?: number; lips?: [number, number]; gap?: number
  /** the shade of what they wear on their head: how low it comes, how much it bends down at the sides, how far a hood closes round the face, how deep */
  shade?: [number, number, number, number]
  /** how much of every feeling shows: in the brows, in the mouth */
  play?: [number, number]
}
export interface Mood {
  /** upper lid left and right, lower lid left and right: 1 open, 0 shut */
  up: [number, number]; low: [number, number]
  /** brows: turned (positive: the outer end up, a frown) and lifted */
  turn: [number, number]; lift: [number, number]
  /** mouth: width, open, corners up, roundness, one corner higher, teeth, tongue */
  w: number; open: number; smile: number; round: number; skew: number; teeth: number; tongue: number
  /** eyes shut by a laugh, not by sleep; warmth in the cheeks; size of the pupils */
  laugh: number; warm: number; wide: number
  /** the eyes themselves grow with fright or joy and shrink with a frown */
  big: number
}
const calm: Mood = { big: 1, up: [1, 1], low: [1, 1], turn: [0, 0], lift: [0, 0], w: 1, open: 0, smile: 0.25, round: 0.2, skew: 0, teeth: 0, tongue: 0, laugh: 0, warm: 0.8, wide: 1 }
const mood = (m: Partial<Mood>): Mood => ({ ...calm, ...m })
export const MOODS = {
  calm,
  kind: mood({ up: [0.95, 0.95], low: [0.82, 0.82], lift: [0.045, 0.045], turn: [-0.07, -0.07], w: 1.14, smile: 0.85, warm: 1 }),
  smile: mood({ up: [0.92, 0.92], low: [0.60, 0.60], lift: [0.09, 0.09], w: 1.32, smile: 1.25, warm: 1.2, laugh: 0.4 }),
  beam: mood({ up: [0, 0], low: [0.3, 0.3], lift: [0.15, 0.15], turn: [-0.06, -0.06], w: 1.44, open: 0.34, smile: 1.15, round: 0.75, teeth: 1, tongue: 0.6, laugh: 1, warm: 1.5 }),
  grin: mood({ up: [1, 1], low: [0.62, 0.62], lift: [0.14, 0.09], w: 1.46, open: 0.25, smile: 1.15, round: 0.7, teeth: 1, tongue: 0.4, laugh: 0.5, warm: 1.35, big: 1.04 }),
  proud: mood({ up: [0, 0], low: [1, 1], lift: [0.17, 0.17], turn: [-0.12, -0.12], w: 1.05, smile: 0.95, laugh: 0, warm: 1.2 }),
  oh: mood({ up: [1.12, 1.12], lift: [0.18, 0.18], turn: [-0.10, -0.10], w: 0.46, open: 0.20, smile: 0, round: 1, wide: 0.90, big: 1.08 }),
  gasp: mood({ up: [1.3, 1.3], low: [1.08, 1.08], lift: [0.27, 0.27], turn: [-0.26, -0.26], w: 0.78, open: 0.52, smile: -0.1, round: 1, teeth: 0.4, tongue: 0.3, wide: 0.62, big: 1.20 }),
  ah: mood({ lift: [0.05, 0.05], w: 0.98, open: 0.28, smile: 0.25, round: 0.75, teeth: 0.8, tongue: 0.5 }),
  eh: mood({ lift: [0.03, 0.03], w: 1.2, open: 0.15, smile: 0.45, round: 0.6, teeth: 0.9, tongue: 0.3 }),
  mm: mood({ w: 0.8, smile: 0.05, round: 0.1 }),
  unsure: mood({ up: [0.84, 1.08], turn: [-0.40, 0.06], lift: [-0.01, 0.20], w: 0.8, smile: -0.35, skew: 1.4 }),
  sad: mood({ up: [0.70, 0.70], low: [0.92, 0.92], turn: [-0.58, -0.58], lift: [0.06, 0.06], w: 0.88, smile: -1.2, warm: 0.6 }),
  stern: mood({ up: [0.62, 0.62], low: [0.82, 0.82], turn: [0.42, 0.42], lift: [-0.10, -0.10], w: 0.92, smile: -0.65, warm: 0.5, big: 0.97 }),
  doubt: mood({ up: [0.52, 1.02], low: [0.74, 0.92], turn: [0.36, -0.18], lift: [-0.11, 0.23], w: 0.88, smile: -0.25, skew: 1.3, warm: 0.6 }),
  smirk: mood({ up: [0.82, 0.68], low: [0.80, 0.62], turn: [0.14, 0.0], lift: [-0.04, 0.17], w: 1.08, smile: 0.7, skew: 1.8, laugh: 0.3 }),
  cold: mood({ up: [0.55, 0.55], low: [0.62, 0.62], turn: [-0.42, -0.42], lift: [0.09, 0.09], w: 1.0, open: 0.13, smile: -0.5, round: 0.35, teeth: 1, warm: 1.8, big: 0.95 }),
  asleep: mood({ up: [0, 0], low: [1, 1], lift: [0.03, 0.03], turn: [-0.08, -0.08], w: 0.5, open: 0.08, smile: 0.1, round: 1, warm: 1 }),
  think: mood({ up: [0.82, 1.04], turn: [0.24, -0.14], lift: [-0.07, 0.20], w: 0.58, smile: -0.05, skew: -1.2, round: 0.2 }),
  busy: mood({ up: [0.78, 0.78], low: [0.76, 0.76], turn: [0.32, 0.32], lift: [-0.08, -0.08], w: 0.66, smile: 0.12, skew: 1.0, big: 0.98 }),
  tongue: mood({ up: [0.84, 0.84], low: [0.8, 0.8], turn: [0.12, 0.12], lift: [-0.03, 0.03], w: 0.95, open: 0.10, smile: 0.7, round: 0.8, tongue: 1.6, skew: 0.6 }),
} satisfies Record<string, Mood>
export type MoodName = keyof typeof MOODS
/** What somebody looks at: the player, one of their own hands (0 left, 1 right), the sky, or something down the street. */
export type Sight = 'you' | 'up' | 'off' | 0 | 1
/** One moment of the little scene everybody plays for themselves while nothing else happens: a face, what it looks at, how many seconds. */
export type Beat = readonly [MoodName, Sight, number]

const flat = (m: Mood): number[] => [...m.up, ...m.low, ...m.turn, ...m.lift, m.w, m.open, m.smile, m.round, m.skew, m.teeth, m.tongue, m.laugh, m.warm, m.wide, m.big]
const FLAT = Object.fromEntries(Object.entries(MOODS).map(([k, m]) => [k, flat(m)])) as Record<MoodName, number[]>
const N = 19

export class Face {
  private now: number[]; private to: number[]
  gaze: [number, number] = [0, 0]; private at: [number, number] = [0, 0]
  /** 1 while the lids are down */
  private shut = 0; private next = 1.5; private blinkT = 9
  constructor(readonly f: Features, start: MoodName, private rand: () => number) { this.now = [...FLAT[start]]; this.to = [...this.now]; this.next = 0.4 + rand() * 3 }
  say(m: MoodName): void { this.to = FLAT[m] }
  /** While somebody talks the mouth goes its own way and the rest of the face keeps its mood. */
  mouth(m: MoodName | null, loud: number): void { this.word = m ? FLAT[m] : null; this.loud = loud }
  private word: number[] | null = null; private loud = 0
  /** how far the jaw hangs, 0 to 1 */
  get jaw(): number { return Math.min(1, this.now[9]! / 0.36) }
  blink(): void { this.blinkT = 0 }
  update(dt: number, asleep: boolean): void {
    const n = this.now, k = 1 - Math.exp(-dt * 14), fast = 1 - Math.exp(-dt * 24)
    for (let i = 0; i < N; i++) { let to = this.to[i]!; if (this.word && i >= 8 && i <= 14) to = i === 10 ? to * 0.6 + this.word[i]! * 0.4 : i === 9 ? this.word[i]! * this.loud : this.word[i]!; n[i]! += (to - n[i]!) * (i >= 8 && i <= 14 ? fast : k) }
    // eyes jump, they never glide
    const g = 1 - Math.exp(-dt * 34); this.at[0] += (this.gaze[0] - this.at[0]) * g; this.at[1] += (this.gaze[1] - this.at[1]) * g
    this.next -= dt; this.blinkT += dt; if (this.next < 0) { this.blinkT = 0; this.next = this.rand() < 0.18 ? 0.24 : 1.6 + this.rand() * 4.2 }
    const b = this.blinkT; this.shut = asleep ? 0 : b < 0.07 ? b / 0.07 : b < 0.11 ? 1 : b < 0.26 ? 1 - (b - 0.11) / 0.15 : 0
  }
  write(bones: Bones, row: number): void {
    const f = this.f, m = this.now, lid = 1 - this.shut, r = Math.min(1, f.rest)
    const [pb, pm] = f.play ?? [1, 1], ch = f.cheek ?? 1, cut = f.cut ?? {}, sh = f.shade ?? [0, 0, 0, 0], big = m[18]!
    bones.note(row, 1, f.eye[0], f.eye[1], f.eye[2] * big, f.eye[3] * big)
    const low = 1 + 0.42 * Math.min(0, this.at[1]) // lids go down with the eyes
    bones.note(row, 2, m[0]! * r * lid * low, m[1]! * r * lid * low, m[2]! * (1 - this.shut * 0.12) * ch, m[3]! * (1 - this.shut * 0.12) * ch)
    bones.note(row, 3, this.at[0], this.at[1], f.pupil * m[17]!, f.iris)
    bones.note(row, 4, f.brow[0], f.brow[1], f.brow[2], f.brow[3])
    bones.note(row, 5, m[4]! * pb, m[5]! * pb, m[6]! * pb - this.shut * 0.012, m[7]! * pb - this.shut * 0.012)
    bones.note(row, 6, f.mouth[0], f.mouth[1], f.mouth[2] * (1 + (m[8]! - 1) * pm), m[9]! * pm)
    bones.note(row, 7, m[10]! * pm, m[11]!, m[12]!, m[13]!)
    bones.note(row, 8, f.blush * m[16]!, f.age, f.freckles, f.lashes)
    bones.note(row, 9, m[15]!, m[14]!, f.bushy ?? 0, f.bags ?? 0)
    bones.note(row, 10, f.hair, f.tint, f.brow[4], f.gap ?? 0)
    bones.note(row, 11, cut.flat ?? 0, cut.tilt ?? 0, cut.point ?? 0, cut.white ?? 1)
    bones.note(row, 12, f.lips?.[0] ?? 0, f.lips?.[1] ?? 0, 0, 0)
    bones.note(row, 13, sh[0], sh[1], sh[2], sh[3])
  }
}
