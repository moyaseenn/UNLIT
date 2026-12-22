// No lantern hangs in front of a face: every floor, both ways a house can stand, with one and with two players, on small and on wide screens.
import { Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { faceOf, HANGS, know, Picture, Stick, type Face } from '../src/game/lantern'
import { plan } from '../src/stage/plan'
import type { Player } from '../src/world/life/player/player'
import type { Climb } from '../src/world/lot'
import { held, spots, type ShotKind } from '../src/world/shot'
import type { World } from '../src/world/world'

const ALONG = { tx: 1, tz: 0 }, out = (_: unknown, x: number, y: number, z: number): [number, number, number] => [x, y, -z]
/** a street that runs straight on, and a program somewhere in it */
function stage(climb: Climb, flip: number, view: ShotKind, w: number, h: number): Picture {
  const p = plan(w, h), picture = new Picture()
  picture.aim({ shot: { k: 'stage', lot: 0, climb, view }, frame: { w, h, x0: p.front.x0, x1: p.front.x1, floor: p.floor, text: { x0: 0, y0: 0, x1: 1, y1: 1 } }, lot: () => ({}), island: { lots: [{ flip }] }, out } as unknown as World)
  return picture
}
const kid = (x: number, y: number, z: number, faces: number): Player => ({ group: { position: new Vector3(x, y, -z) }, faces, aside: false, upright: false, most: 1, cheers: true }) as unknown as Player
const place = (k: Player, wish: number): keyof typeof HANGS => (k.upright ? 'up' : k.aside ? 'back' : wish > 0.1 && k.most > 0 ? 'lifted' : 'front')

describe('a lantern never hangs in front of a face', () => {
  for (const [w, h] of [[1093, 520], [1366, 768], [1920, 1080]] as const) it(`${w} by ${h}`, () => {
    const bad: string[] = []
    for (const climb of [0, 1, 2, 3] as const) for (const flip of [1, -1]) for (const view of ['close', 'house'] as const) {
      const at = spots(climb, flip), picture = stage(climb, flip, view, w, h), [x, y, z] = at.you, side = x > at.owner[0] ? 1 : -1
      for (const tall of [1.05, 1.3, 1.5, 1.72]) for (const they of [null, x + 0.9 * side, at.owner[0] - 0.9 * side]) {
        if (they !== null && climb && Math.abs(they) > 5.4) continue // (up there the board ends)
        const owner: Face = { at: new Vector3(at.owner[0], y + tall * 0.87, -at.owner[2]), r: 0.17 }
        for (const mine of [1, -1]) for (const theirs of they === null ? [1] : [1, -1]) for (const wish of [0, 0.55, 1]) {
          const me = kid(x, y, z, mine), other = they === null ? null : kid(they, y, climb ? 1.9 : 1.2, theirs), best = view === 'house' ? held(climb, flip) : 'front'
          const see = know(picture, me, ALONG, other ? [owner, faceOf(other)] : [owner], best, wish); new Stick().move(me, 0, 1 / 60, see)
          const said = `light ${climb + 1} ${flip < 0 ? 'mirrored ' : ''}${view}, owner ${tall} m, friend ${they?.toFixed(1) ?? 'none'}`
          const much = see.hides(place(me, wish)); if (much > 0.2) bad.push(`${said}: mine, looking ${mine}, ${place(me, wish)}, hides ${much.toFixed(2)}`)
          if (other) { const q = know(picture, other, ALONG, [owner, faceOf(me)], 'front', wish); new Stick().move(other, 0, 1 / 60, q); const part = q.hides(place(other, wish)); if (part > 0.2) bad.push(`${said}: theirs, looking ${theirs}, ${place(other, wish)}, hides ${part.toFixed(2)}`) }
        }
      }
    }
    expect([...new Set(bad)]).toEqual([])
  })
  it('takes it back in front of her as soon as she walks on, and never moves it twice in half a second', () => {
    const s = new Stick(), k = kid(0, 0, 1, 1), none = { hides: () => 0, looks: false, alone: true, best: 'front', wish: 0 } as const, near = { ...none, looks: true, alone: false }
    s.move(k, 0, 0.1, near); expect(k.aside).toBe(true)
    s.move(k, 1.2, 0.1, none); expect(k.aside).toBe(true)
    for (let i = 0; i < 6; i++) s.move(k, 1.2, 0.1, none)
    expect(k.aside).toBe(false)
  })
})
