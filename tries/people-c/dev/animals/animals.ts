// Gull and cat of the Radio Tower. One function for whoever builds the tower:
//   const both = animals(ink); scene.add(both.group)
//   every picture, before it is drawn:  both.move(seconds, { awake, words, zone, camera })
import { Group, Vector3, type PerspectiveCamera } from 'three'
import type { Ink } from '../../real/engine/src/render/ink'
import { Body } from '../../real/engine/src/render/paint/body'
import { chain, mix, shift, turn, type V3 } from './body'
import { act } from './gull-acts'
import { gullPaper, gullSheet, wingPaper } from './gull-paint'
import { bonesOf, type Perch, type Pose } from './gull-pose'
import { BONES, gullShape } from './gull-shape'
import { BLACK } from './ink'

export interface Now { /** for how many seconds the light has been on here, less than 0: it's dark */ awake: number; /** when loud words came, and how loud (1 = a shout) */ words: [number, number][]; /** the tower's light zone */ zone: number; camera: PerspectiveCamera }

/** The headband of the tower where the gull stands: [x, how high its upper side is, z], measured with tools/people/bar.mjs */
const BAND: V3[] = [[-4.4, 13.398, 0.251], [-4.25, 13.496, 0.267], [-4.1, 13.593, 0.284], [-3.95, 13.664, 0.301], [-3.8, 13.725, 0.311], [-3.65, 13.786, 0.321], [-3.5, 13.846, 0.332], [-3.35, 13.891, 0.341], [-3.2, 13.929, 0.348], [-3.05, 13.967, 0.354], [-2.9, 14.005, 0.361], [-2.75, 14.039, 0.367], [-2.6, 14.065, 0.372], [-2.45, 14.09, 0.376], [-2.3, 14.116, 0.38]]
const GULL_X = -3.14, GULL_TURN = -2.4, BAND_ROUND = 0.234
const bandAt = (x: number, k: 1 | 2): number => { const i = Math.max(0, Math.min(BAND.length - 2, Math.floor((x - BAND[0]![0]) / 0.15))), a = BAND[i]!, b = BAND[i + 1]!; return mix(a[k], b[k], (x - a[0]) / (b[0] - a[0])) }

export function animals(ink: Ink) {
  const group = new Group(), shape = gullShape(gullPaper, wingPaper), sheet = gullSheet(), gull = new Body(ink, shape.geometry(), { bones: BONES, number: 248, sheet: sheet.texture, again: sheet.again, black: BLACK }); group.add(gull.mesh)
  const y0 = bandAt(GULL_X, 1), at: V3 = [GULL_X, y0, bandAt(GULL_X, 2)], place = chain(shift(at), turn('y', GULL_TURN)), bar: Perch = { top: along => bandAt(GULL_X + along, 1) - y0, round: BAND_ROUND }, middle = new Vector3(at[0], at[1] + 0.7, at[2]); let held: Pose | null = null
  return {
    group, gull: { body: gull, tris: shape.tris, points: shape.points },
    /** holds one pose, to look at it (null = he lives) */
    set pose(p: Pose | null) { held = p },
    move(t: number, now: Now) {
      const a = act(t, now.awake, now.words, bar), pose = held ?? a.pose; if (!held) { gull.pick(0, a.eye); gull.pick(1, a.open ? 0 : -1) }
      gull.pose(bonesOf(pose, bar).map(b => chain(place, b))); gull.light({ at: middle, time: t, zone: now.zone, camera: now.camera })
    },
  }
}
