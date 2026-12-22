/** What a finished person is made of, whoever modelled them. */
import { Vector3 } from 'three'
import type { Fit, Pose } from './act'
import type { Features } from './face'
import type { ChainSpec } from './hang'
import type { Head, Limb, Maker, Torso } from './parts'
import type { Rig, Side, Want } from './rig'

export interface Model {
  m: Maker; features: Features; fit: Omit<Fit, 'A' | 'G'>
  torso: Torso; sleeves: [Limb, Limb]; head: Head
  tall: number
  chains: ChainSpec[]
  /** pushes a point out of the coat, seen from the chest at rest */
  clear: (p: Vector3, far: number) => void
  /** last word on a pose: what only this person does */
  live?: (w: Want, T: number, pose: Pose, voice: number) => void
  /** moves the things they carry, once arms and legs are where they belong */
  carry?: (r: Rig, dt: number, T: number, pose: Pose, w: Want) => void
}
export const TAU = Math.PI * 2
export const SIDES: Side[] = [0, 1]
export const V = (x: number, y: number, z: number): Vector3 => new Vector3(x, y, z)
