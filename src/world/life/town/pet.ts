// The cat that belongs to somebody in town: the same soft body as the one of the Radio Tower, as small as a real cat. She lies on the ground beside them, asleep, her tail round her, and one eye opens when somebody comes close.
// She has her own place in the street, so she stays where she is when whoever she belongs to turns round or walks off.
import { Vector3, type PerspectiveCamera } from 'three'
import type { Ink } from '../../../render/ink'
import { Body } from '../../../render/paint/body'
import { sleeping } from '../cat/acts'
import { AGAIN, catPaper } from '../cat/paper'
import { B, BONES, catShape, TAIL } from '../cat/shape'
import { chain, grow, shift, turn, type Bone, type V3 } from '../flesh'
import { BLACK } from '../ink'
import { sheetOf } from '../paper'

/** a real cat that lies like this is about half a metre long */
const SIZE = 0.36
/** On her shelf the tail hangs down. On the ground it goes round her, close to the paws: how far each piece of it bends on from the one before, in degrees */
const ROUND = [76, 34, 26, 16, 8, 0, -4]
const about = (at: readonly number[], ...how: Bone[]): Bone => chain(shift(at as V3), ...how, shift([-at[0]!, -at[1]!, -at[2]!]))

export class Pet {
  private body: Body; private home: Bone | null = null; private middle = new Vector3(); private ground = new Vector3()
  private clock: number; private noises: number[] = []; private near = false
  constructor(private ink: Ink, number: number, seed: number) {
    this.clock = 40 + seed * 1.7; this.body = new Body(ink, catShape(catPaper).geometry(), { bones: BONES, number, sheet: sheetOf('cat', [196, 128, 66]), again: AGAIN, black: BLACK })
  }
  get mesh() { return this.body.mesh }
  /** at: whoever she belongs to, yaw: straight out of the wall behind them (0 along the world's z). She lies down once and stays there, on the side where the player never stands */
  private lie(at: Vector3, yaw: number, hip: number): void {
    const x = Math.cos(yaw), z = -Math.sin(yaw), far = hip + 0.5, ahead = 0.1, p: V3 = [at.x - x * far + Math.sin(yaw) * ahead, at.y + 0.006, at.z - z * far + Math.cos(yaw) * ahead]
    this.home = chain(shift(p), turn('y', (yaw * 180) / Math.PI), grow(SIZE, SIZE, SIZE)); this.ground.set(...p); this.middle.set(p[0], p[1] + 0.1, p[2])
  }
  /** who: who might wake her up */
  update(dt: number, at: Vector3, yaw: number, hip: number, who: Vector3 | null): void {
    this.clock += dt; if (!this.home) this.lie(at, yaw, hip)
    const near = !!who && who.distanceTo(this.middle) < 1.5; if (near && !this.near) { this.noises.push(this.clock); if (this.noises.length > 6) this.noises.shift() } this.near = near
    const { bones, face } = sleeping(this.clock, this.noises); let tail: Bone = shift([0, 0.03, 0])
    TAIL.forEach((_, i) => { if (i > 2) { tail = chain(tail, about(TAIL[i - 1]!, ...(i === 3 ? [turn('y', -ROUND[0]!), turn('z', 86)] : [turn('x', -ROUND[i - 3]! - 1.5 * Math.sin(this.clock * 1.3 - i * 0.5))]))); bones[B.tail + i] = tail } })
    this.body.pick(0, face); this.body.pose(bones.map(b => chain(this.home!, b)))
  }
  light(time: number, zone: number, camera: PerspectiveCamera, s: number): void { this.body.light({ at: this.middle, time, zone, camera }); this.ink.passers.here.push({ body: this.body.mesh, s, at: this.middle, r: 0.34, feet: this.ground, wide: 0.42 }) }
  dispose(): void { this.body.dispose() }
}
