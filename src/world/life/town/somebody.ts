// Somebody's head and hands: they hang on the body that people.ts moves, with their own painted sheet (public/assets/paint/town/<name>.webp).
// The face blinks, looks, speaks and feels (life/face.ts), the hands close round whatever they hold (life/hand.ts).
import { Matrix4, type Mesh, type PerspectiveCamera, type Vector3 } from 'three'
import type { OwnerLook } from '../../../content/town'
import type { Ink } from '../../../render/ink'
import { Body } from '../../../render/paint/body'
import { faceAgain, faceAt, lips, show, type Feels, type Mouth } from '../face'
import { bone, chain, cross, dot, Flesh, grow, mix, shift, sub, turn, unit, type Bone, type V3 } from '../flesh'
import { HAND, hand, handPaper, pose, seize, type Hand, type Hold } from '../hand'
import { BLACK } from '../ink'
import { sheetOf } from '../paper'
import { FINE, HANDS_AT, head, SHEET } from './head'
import { featuresOf, OWN, type Features } from './looks'
import { tool, type Tool } from './tools'

/** What a hand has hold of, in the world: a point in the middle of the thing, which way the thumb's side goes along it, half as thick as it is there */
export interface Grip { at: V3; along: V3; r: number; hold: Hold; /** a cane, a lantern: which way is up for the thing itself, and how long it is */ up?: V3; long?: number }

/** the bones: the head, what swings on it, what each hand holds, the hands */
const HANDS = 4, N = HANDS + HAND * 2, IN = 0.83 // where the hand begins on the lower arm: a bit inside the sleeve
/** people.ts looks along z with their own right at -x, the sculpted parts look along x with their right at z */
const TURN: Bone = bone([0, 0, 1], [0, 1, 0], [-1, 0, 0], [0, 0, 0])
const rows = (m: Matrix4): Bone => { const e = m.elements; return [e[0]!, e[4]!, e[8]!, e[12]!, e[1]!, e[5]!, e[9]!, e[13]!, e[2]!, e[6]!, e[10]!, e[14]!] }

export class Somebody {
  readonly mesh: Mesh
  readonly features: Features
  private body: Body; private swing: V3
  private hands: [Hand, Hand]; private holds: [Hold, Hold] = [{ closed: 0.3 }, { closed: 0.3 }]; private shut: [Bone[], Bone[]]
  private bones: number[][] = Array.from({ length: N }, () => new Array<number>(12).fill(0))
  /** name: of their sheet. number: the first of the numbers of their body, for the pen. thick: how thick their arms are. tools: what they have in their hands (the right one first) */
  constructor(ink: Ink, name: string, look: OwnerLook, private seed: number, number: number, thick: number, tools: readonly [Tool | null, Tool | null]) {
    this.features = { ...featuresOf(look, seed), ...OWN[name] }; const size = Math.min(1.5, 0.72 + thick * 9)
    this.hands = [{ side: 1, wrist: [0, 0, 0], size }, { side: -1, wrist: [0, 0, 0], size }]; this.shut = [pose(this.hands[0], this.holds[0]), pose(this.hands[1], this.holds[1])]
    const f = new Flesh(); this.swing = head(f, this.features, 0).swing; for (const s of [0, 1] as const) { hand(f, this.hands[s], HANDS + s * HAND, s ? 4.5 : 3.5, handPaper(HANDS_AT, SHEET), 6); if (tools[s]) tool(f, tools[s], 2 + s) }
    this.body = new Body(ink, f.geometry(), { bones: N, number, sheet: sheetOf(`town/${name}`, [176, 118, 84]), black: BLACK, dial: 0.2, faces: [0], again: faceAgain({ at: [0, 0], sheet: SHEET, fine: FINE }) }); this.mesh = this.body.mesh
  }
  /** how high the middle of the head sits over the neck */
  get up(): number { return 0.15 * this.features.high * this.features.size }
  /** head: from the neck up. fore: both lower arms, from the elbow down, `arm` metres long. sway: how far the bun and the braids swing, in degrees. grips: what the hands hold, or how they just hang */
  move(dt: number, at: { head: Matrix4; fore: readonly [Matrix4, Matrix4]; arm: number; sway: number; grips: readonly [Grip | Hold, Grip | Hold] }): void {
    const h = chain(rows(at.head), TURN, shift([0, this.up, 0]), grow(this.features.size)); this.put(0, h); this.put(1, chain(h, shift(this.swing), turn('z', at.sway), shift([-this.swing[0], -this.swing[1], -this.swing[2]])))
    for (const s of [0, 1] as const) {
      const g = at.grips[s], want: Hold = 'hold' in g ? g.hold : g, now = this.holds[s], k = Math.min(1, dt * 12), next: Hold = { closed: mix(now.closed, want.closed, k), r: mix(now.r ?? 0.018, want.r ?? 0.018, k), flat: mix(now.flat ?? 0, want.flat ?? 0, k), point: mix(now.point ?? 0, want.point ?? 0, k) }
      if (Math.abs(next.closed - now.closed) + Math.abs(next.flat! - (now.flat ?? 0)) + Math.abs(next.point! - (now.point ?? 0)) + Math.abs(next.r! - (now.r ?? 0.018)) * 20 > 0.004) { this.holds[s] = next; this.shut[s] = pose(this.hands[s], next) }
      const f = rows(at.fore[s]), elbow: V3 = [f[3], f[7], f[11]], root = 'hold' in g ? seize(this.hands[s], g.r, g.at, g.along, elbow).hand : chain(f, shift([0, -at.arm * IN, 0]), TURN)
      if ('hold' in g) { const x = unit(g.along), up = g.up ?? unit(sub(elbow, g.at)), y = unit(sub(up, [x[0] * dot(up, x), x[1] * dot(up, x), x[2] * dot(up, x)])); this.put(2 + s, chain(bone(x, y, cross(x, y), g.at), grow(1, g.long ?? 1, 1))) }
      this.shut[s].forEach((b, i) => { const o = this.bones[HANDS + s * HAND + i]!; for (let r = 0; r < 12; r += 4) { const x = root[r]!, y = root[r + 1]!, z = root[r + 2]!; o[r] = x * b[0] + y * b[4] + z * b[8]; o[r + 1] = x * b[1] + y * b[5] + z * b[9]; o[r + 2] = x * b[2] + y * b[6] + z * b[10]; o[r + 3] = x * b[3] + y * b[7] + z * b[11] + root[r + 3]! } })
    }
    this.body.pose(this.bones)
  }
  private put(i: number, b: Bone): void { const o = this.bones[i]!; for (let k = 0; k < 12; k++) o[k] = b[k]! }
  face(t: number, o: Feels): void { show(this.body, faceAt(t, { ...o, seed: this.seed })) }
  light(at: Vector3, o: { time: number; zone: number; camera: PerspectiveCamera; s: number; z: number; ground: number }): void { this.body.light({ at, ...o }) }
  dispose(): void { this.body.mesh.geometry.dispose(); this.body.mesh.removeFromParent(); this.body.dispose() }
}

/** What somebody says when nobody wrote it down: a few syllables, a breath, a few more. loud: 0..1 how far the mouth opens, if a voice plays */
export function chatter(t: number, seed: number, loud?: number): Mouth | null {
  if (loud !== undefined && loud < 0.12) return null
  const WORDS = ['well, have you seen the lamp over there?', 'no, really? and then it was dark.', 'oh, my old boat, that was a good one!', 'we wait for the ferry, that is all.', 'mind the step, it is wet.'], s = t + seed * 3.7, n = Math.floor(s / 4.2); return lips(WORDS[(n + seed) % WORDS.length]!, s - n * 4.2) ?? (loud === undefined ? null : 'm')
}
