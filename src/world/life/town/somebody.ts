// Somebody from the town, all of them: a living body (person/person.ts) in clothes (clothes.ts), with a head and hands. Two painted sheets each, public/assets/paint/town/<name>.webp and <name>-wear.webp.
// The face blinks, looks, speaks and feels (life/face.ts), the hands close round whatever they hold (life/hand.ts).
import { Vector3, type Mesh, type PerspectiveCamera, type Texture } from 'three'
import type { OwnerLook } from '../../../content/town'
import type { Ink } from '../../../render/ink'
import { Body } from '../../../render/paint/body'
import { faceAgain, faceAt, lips, show, type Feels, type Mouth } from '../face'
import { between, bone, chain, cross, dot, Flesh, grow, inside, mix, put, shift, sub, turn, unit, type Bone, type V3 } from '../flesh'
import { gripAt, HAND, hand, handPaper, pose, seize, type Hand, type Hold } from '../hand'
import { BLACK } from '../ink'
import { Sheet } from '../paper'
import { fit } from '../person/frame'
import { BONE, Person, type Doing, type Reach } from '../person/person'
import { clothes } from './clothes'
import { FINE, HANDS_AT, head, SHEET } from './head'
import { featuresOf, OWN, type Features } from './looks'
import { PAINTED } from './painted'
import { tool, type Tool } from './tools'
import { OWN_WEAR, wearOf, type Wear } from './wear'

/** What a hand has hold of, in the world: a point in the middle of the thing, which way the thumb's side goes along it, half as thick as it is there */
export interface Grip { at: V3; along: V3; r: number; hold: Hold; /** a cane, a lantern: which way is up for the thing itself, and how long it is */ up?: V3; long?: number; /** it isn't theirs, they hold on to it (a rope): what they have in their hands themselves stays out of it, and the hand stays exactly there */ firm?: boolean }

/** A hand that holds nothing: how it's closed, and where in the world its palm looks (left out: wherever the arm leaves it) */
export type Free = Hold & { palm?: V3 }

/** the bones: the head, what swings on it, what each hand holds, the hands */
const HANDS = 4, N = HANDS + HAND * 2

/** How much of the light their shade keeps. On the girl with the red hood it's a fifth to a half (the cape .2 to .5, the jacket .37, the face .27), so nobody in town has less than a third */
export const IN_SHADE = 1 / 3

/** The number of whoever lives in a house. It belongs to the house, because their face was painted with it: when a new house comes into the row, everybody behind it still looks like themselves */
export const numberOf = (house: string, place: number): number => PAINTED.find(p => p[0] === house)?.[4] ?? 11 + place * 3
/** Whose painted sheet somebody wears: their own, or, if nobody painted them yet, that of the one who looks most like them. So nobody ever stands there without a face */
export function paintedAs(look: OwnerLook, seed: number): { name: string; look: OwnerLook; seed: number; skin: string } {
  let best: (typeof PAINTED)[number] = PAINTED[0]!, most = -1
  for (const p of PAINTED) { const k = (p[2] === look.head ? 8 : 0) + (p[1] === look.build ? 5 : 0) + (p[3] === (look.extra ?? '') ? 3 : 0) + (p[4] === seed ? 1 : 0) + ((p[4] * 7 + seed * 13) % 17) / 40; if (k > most) { most = k; best = p } }
  return { name: best[0], look: { build: best[1], head: best[2], ...(best[3] && { extra: best[3] }) }, seed: best[4], skin: best[5] }
}

/** What somebody does right now: how the body stands (person.ts), and what each hand holds. at and yaw as there */
export interface Act extends Omit<Doing, 'hands'> {
  /** a hand that reaches somewhere without holding anything, right first. null: it hangs */
  reach: readonly [Reach | null, Reach | null]
  /** what each hand has hold of, or how it is closed */
  grips: readonly [Grip | Free, Grip | Free]
  /** how far the bun and the braids swing, in degrees */
  sway: number
}

export class Somebody {
  /** their clothes. Head and hands hang on it */
  readonly mesh: Mesh
  readonly features: Features
  readonly wear: Wear
  readonly person: Person
  /** the middle of their closed right fist, in the world */
  fist: V3 = [0, 0, 0]
  private body: Body; private coat: Body; private swing: V3
  private hands: [Hand, Hand]; private holds: [Hold, Hold] = [{ closed: 0.3 }, { closed: 0.3 }]; private shut: [Bone[], Bone[]]; private twist: [number, number] = [0, 0]
  private sheets: Sheet[]; private asked = 0; private since = -1
  /** which hand has something in it (right, left), and where that is right now, seen from the hips */
  private has: readonly [boolean, boolean]; private kept = [0, 1].map(() => ({ belt: false, from: null as Bone | null, last: null as Bone | null, t: 1 }))
  /** their paint is there, so they can be seen */
  there = false
  /** from the middle of the head into the world */
  private skull: Bone = shift([0, 0, 0])
  private bones: number[][] = Array.from({ length: N }, () => new Array<number>(12).fill(0))
  /** as: whose sheets they wear. number: the first of their numbers for the pen. tools: what they have in their hands (the right one first). sheets: painted just now, for the bench */
  constructor(ink: Ink, as: ReturnType<typeof paintedAs>, private seed: number, number: number, tools: readonly [Tool | null, Tool | null], sheets?: { head: Texture; wear: Texture }) {
    this.has = [!!tools[0], !!tools[1]]
    this.features = { ...featuresOf(as.look, as.seed), ...OWN[as.name] }; this.wear = { ...wearOf(as.look, as.seed, this.features, { top: '', low: '', trim: '', shoe: '' }), ...OWN_WEAR[as.name] }; this.person = new Person(this.wear.build, seed)
    const fr = this.person.frame, size = fr.size.hand, bright = { skin: 0.72, skinMid: 0.8, skinDark: 0.95, skinDeep: 1.1 }[as.skin] ?? 0.8
    this.hands = [{ side: 1, wrist: [0, 0, 0], size }, { side: -1, wrist: [0, 0, 0], size }]; this.shut = [pose(this.hands[0], this.holds[0]), pose(this.hands[1], this.holds[1])]
    this.sheets = sheets ? [] : [Sheet.of(`town/${as.name}`, [176, 118, 84]), Sheet.of(`town/${as.name}-wear`, [120, 96, 78])]
    const f = new Flesh(); this.swing = head(f, this.features, 0).swing; for (const s of [0, 1] as const) { hand(f, this.hands[s], HANDS + s * HAND, s ? 4.5 : 3.5, handPaper(HANDS_AT, SHEET), 6); if (tools[s]) tool(f, tools[s], 2 + s) }
    this.body = new Body(ink, f.geometry(), { bones: N, number, sheet: sheets?.head ?? this.sheets[0]!.texture, black: BLACK, dial: 0.2, bright, floor: IN_SHADE, faces: [0], again: faceAgain({ at: [0, 0], sheet: SHEET, fine: FINE }) })
    const c = new Flesh(); this.person.wide = clothes(c, this.wear, fr); this.coat = new Body(ink, c.geometry(), { bones: BONE.all, number, soft: true, sheet: sheets?.wear ?? this.sheets[1]!.texture, black: BLACK, dial: 0.3, bright, floor: IN_SHADE, folds: 0.2 }); this.mesh = this.coat.mesh; this.mesh.add(this.body.mesh)
  }
  /** how high the middle of the head sits over the neck */
  get up(): number { return 0.15 * this.features.high * this.features.size }
  /** where their lips are, in the world: a bubble points there */
  get mouth(): V3 { return put(this.skull, [0.155, -0.097, 0]) }
  /** how far their clothes stand out in front of them, so nothing they carry goes through a belly */
  get front(): number { const to = fit(this.person.frame); return Math.max(to([0.112, 0.6, 0])[0], to([0.112, 0.72, 0])[0]) * 1.08 + (this.wear.apron ? 0.012 : 0) }
  move(dt: number, o: Act): void {
    const who = this.person, fr = who.frame, side = [1, -1] as const, held = [0, 1].map(s => { const g = o.grips[s as 0 | 1]; if (!('hold' in g)) return null; return seize(this.hands[s as 0 | 1], g.r, g.at, g.along, put(who.bones[BONE.elbow[s as 0 | 1]]!, [0, fr.elbow, fr.shoulder[1] * side[s as 0 | 1]])) })
    who.move(dt, { ...o, hands: [0, 1].map(s => (held[s] ? { at: held[s]!.wrist, on: 'street', firm: (o.grips[s as 0 | 1] as Grip).firm } : o.reach[s as 0 | 1])) as [Reach | null, Reach | null] })
    const h = (this.skull = chain(who.bones[BONE.head]!, shift([0, fr.neck + this.up, 0]), grow(this.features.size))); this.put(0, h); this.put(1, chain(h, shift(this.swing), turn('z', o.sway), shift([-this.swing[0], -this.swing[1], -this.swing[2]])))
    for (const s of [0, 1] as const) {
      const g = o.grips[s], want: Hold = 'hold' in g ? g.hold : g, now = this.holds[s], k = Math.min(1, dt * 12), next: Hold = { closed: mix(now.closed, want.closed, k), r: mix(now.r ?? 0.018, want.r ?? 0.018, k), flat: mix(now.flat ?? 0, want.flat ?? 0, k), point: mix(now.point ?? 0, want.point ?? 0, k) }
      if (Math.abs(next.closed - now.closed) + Math.abs(next.flat! - (now.flat ?? 0)) + Math.abs(next.point! - (now.point ?? 0)) + Math.abs(next.r! - (now.r ?? 0.018)) * 20 > 0.004) { this.holds[s] = next; this.shut[s] = pose(this.hands[s], next) }
      const arm = chain(who.bones[BONE.hand[s]]!, shift([0, fr.wrist, fr.shoulder[1] * side[s]])), root = held[s]?.hand ?? this.loose(s, arm, (g as Free).palm, k)
      const their = 'hold' in g && !g.firm; let at: Bone | null = null
      if (their) { const x = unit(g.along), elbow = put(who.bones[BONE.elbow[s]]!, [0, fr.elbow, fr.shoulder[1] * side[s]]), up = g.up ?? unit(sub(elbow, g.at)), y = unit(sub(up, [x[0] * dot(up, x), x[1] * dot(up, x), x[2] * dot(up, x)])); at = chain(bone(x, y, cross(x, y), g.at), grow(1, g.long ?? 1, 1)) }
      if (this.has[s]) this.keep(dt, s, at)
      if (s === 0) this.fist = put(root, gripAt(this.hands[0], this.holds[0].r ?? 0.018))
      this.shut[s].forEach((b, i) => { const o = this.bones[HANDS + s * HAND + i]!; for (let r = 0; r < 12; r += 4) { const x = root[r]!, y = root[r + 1]!, z = root[r + 2]!; o[r] = x * b[0] + y * b[4] + z * b[8]; o[r + 1] = x * b[1] + y * b[5] + z * b[9]; o[r + 2] = x * b[2] + y * b[6] + z * b[10]; o[r + 3] = x * b[3] + y * b[7] + z * b[11] + root[r + 3]! } })
    }
    this.body.pose(this.bones); this.coat.pose(who.bones)
  }
  /** What they carry: in their hand, or at their belt while that hand is busy with something else. It takes a moment to get from one to the other. */
  private keep(dt: number, s: 0 | 1, held: Bone | null): void {
    const hip = this.person.bones[BONE.hips]!, fr = this.person.frame, wide = fit(fr)([0, 0.6, 0.12])[2], k = this.kept[s]!, there = held ?? chain(hip, shift([-0.03, fr.waist - 0.11, (s ? -1 : 1) * (wide + 0.03)]), grow(1, 0.55, 1))
    if (k.belt !== !held) { k.belt = !held; k.from = k.last; k.t = 0 }
    // seen from the hips, so it goes along with them on the way
    k.t += dt; const u = k.from ? Math.min(1, k.t / 0.2) : 1, now = inside(hip, there); k.last = u < 1 ? between(k.from!, now, u * u * (3 - 2 * u)) : now
    this.put(2 + s, chain(hip, k.last))
  }
  /** a free hand turns round the wrist until its palm looks where it should, as far as a lower arm can turn */
  private loose(s: 0 | 1, root: Bone, palm: V3 | undefined, k: number): Bone {
    const side = this.hands[s].side; let to = 0
    if (palm) { const x = root[0]! * palm[0] + root[4]! * palm[1] + root[8]! * palm[2], z = root[2]! * palm[0] + root[6]! * palm[1] + root[10]! * palm[2]; to = Math.hypot(x, z) < 0.15 ? this.twist[s] : Math.atan2(-side * x, -side * z) * 57.3 }
    let by = to - this.twist[s]; by -= Math.round(by / 360) * 360; this.twist[s] += by * k; return chain(root, turn('y', this.twist[s]))
  }
  private put(i: number, b: Bone): void { const o = this.bones[i]!; for (let k = 0; k < 12; k++) o[k] = b[k]! }
  face(t: number, o: Feels): void { show(this.body, faceAt(t, { ...o, seed: this.seed })) }
  /** How many dots of the screen a metre has where they stand: their paint comes as fine as that needs, before one sees them. 0: they're far away, it goes again */
  near(dots: number): void { if (dots === 0 ? this.asked === 0 : Math.abs(dots - this.asked) < 0.08 * this.asked) return; this.asked = dots; for (const s of this.sheets) s.ask(this, dots) }
  /** feet: where they stand. The coat is lit at its middle, the head where it is. But all of them is in the light, or nothing is */
  light(feet: Vector3, o: { time: number; zone: number; camera: PerspectiveCamera; s: number; z: number }): void {
    // nobody shows up half painted: they're there once both sheets are (or after four seconds, if one never comes)
    const all = this.sheets.every(s => s.fine > 0); if (all || this.since < 0) this.since = o.time; this.there = all || o.time - this.since > 4; this.coat.material.visible = this.body.material.visible = this.there; if (!this.there) return
    const fr = this.person.frame, whole = WHOLE.set(feet.x, feet.y + fr.waist, feet.z); this.coat.light({ at: whole, ...o, ground: feet.y }); this.body.light({ at: AT.set(feet.x, feet.y + fr.neck + this.up, feet.z), whole, ...o, ground: feet.y })
  }
  /** the middle of their face in the world, and how far it is from there to its edge */
  get middle(): V3 { return put(this.skull, [0.01, -0.01, 0]) }
  get round(): number { return 0.165 * this.features.size }
  dispose(): void { this.near(0); for (const b of [this.body, this.coat]) { b.mesh.geometry.dispose(); b.mesh.removeFromParent(); b.dispose() } }
}
const AT = new Vector3(), WHOLE = new Vector3()

/** What somebody says when nobody wrote it down: a few syllables, a breath, a few more. loud: 0..1 how far the mouth opens, if a voice plays */
export function chatter(t: number, seed: number, loud?: number): Mouth | null {
  if (loud !== undefined && loud < 0.12) return null
  const WORDS = ['well, have you seen the lamp over there?', 'no, really? and then it was dark.', 'oh, my old boat, that was a good one!', 'we wait for the ferry, that is all.', 'mind the step, it is wet.'], s = t + seed * 3.7, n = Math.floor(s / 4.2); return lips(WORDS[(n + seed) % WORDS.length]!, s - n * 4.2) ?? (loud === undefined ? null : 'm')
}
