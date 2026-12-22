// The animals that live on the Radio Tower: the gull on the headphones, who can't stand being shouted at.
import { Group, Vector3, type PerspectiveCamera } from 'three'
import type { Ink } from '../../render/ink'
import { Body } from '../../render/paint/body'
import { chain, mix, shift, turn, type Bone, type V3 } from './flesh'
import { act } from './gull/acts'
import { AGAIN, gullPaper, wingPaper } from './gull/paper'
import { bonesOf, type Perch } from './gull/pose'
import { BONES, gullShape } from './gull/shape'
import { BLACK } from './ink'
import { sheetOf } from './paper'

/** The headband of the tower where the gull stands, in the house's own metres: [x, how high its upper side is, z], and how round it is */
const BAND: V3[] = [[-4.4, 13.398, 0.251], [-4.25, 13.496, 0.267], [-4.1, 13.593, 0.284], [-3.95, 13.664, 0.301], [-3.8, 13.725, 0.311], [-3.65, 13.786, 0.321], [-3.5, 13.846, 0.332], [-3.35, 13.891, 0.341], [-3.2, 13.929, 0.348], [-3.05, 13.967, 0.354], [-2.9, 14.005, 0.361], [-2.75, 14.039, 0.367], [-2.6, 14.065, 0.372], [-2.45, 14.09, 0.376], [-2.3, 14.116, 0.38]]
const GULL_X = -3.14, GULL_TURN = -2.4, BAND_ROUND = 0.234
const bandAt = (x: number, k: 1 | 2): number => { const i = Math.max(0, Math.min(BAND.length - 2, Math.floor((x - BAND[0]![0]) / 0.15))), a = BAND[i]!, b = BAND[i + 1]!; return mix(a[k], b[k], (x - a[0]) / (b[0] - a[0])) }

export interface TowerNow { dt: number; /** how high the light has climbed up the house */ top: number; /** how many of its floors are lit */ level: number; camera: PerspectiveCamera; /** where the player is */ who: Vector3 }

export class TowerAnimals {
  readonly mesh = new Group()
  private gull: Body; private place: Bone; private bar: Perch; private middle: Vector3
  private clock = 40; private awake = -1; private level = -1; private words: [number, number][] = []
  /** house: from the house's own metres into the world */
  constructor(ink: Ink, house: Bone, private zone: number) {
    this.gull = new Body(ink, gullShape(gullPaper, wingPaper).geometry(), { bones: BONES, number: 248, sheet: sheetOf('gull'), again: AGAIN, black: BLACK }); this.mesh.add(this.gull.mesh)
    const y0 = bandAt(GULL_X, 1); this.place = chain(house, shift([GULL_X, y0, bandAt(GULL_X, 2)]), turn('y', GULL_TURN)); this.bar = { top: along => bandAt(GULL_X + along, 1) - y0, round: BAND_ROUND }; this.middle = new Vector3(this.place[3], this.place[7] + 0.7, this.place[11])
  }
  /** something loud happened: a floor lit up, or somebody landed beside him */
  shout(): void { if (this.clock - (this.words[this.words.length - 1]?.[0] ?? -9) > 0.8) { this.words.push([this.clock, 1]); if (this.words.length > 8) this.words.shift() } }
  update(o: TowerNow): void {
    this.clock += Math.min(o.dt, 0.1); const lit = o.top > this.bar.top(0) + bandAt(GULL_X, 1); this.awake = !lit ? -1 : this.level < 0 ? 99 : Math.max(0, this.awake) + o.dt
    if (this.level >= 0 && o.level > this.level) this.shout(); this.level = o.level; if (o.who.distanceTo(this.middle) < 2.6) this.shout()
    const a = act(this.clock, this.awake, this.words, this.bar); this.gull.pick(0, a.eye); this.gull.pick(1, a.open ? 0 : -1)
    this.gull.pose(bonesOf(a.pose, this.bar).map(b => chain(this.place, b))); this.gull.light({ at: this.middle, time: this.clock, zone: this.zone, camera: o.camera })
  }
  dispose(): void { this.gull.dispose(); this.mesh.removeFromParent() }
}
