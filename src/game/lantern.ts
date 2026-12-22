// Where the two girls hold their lanterns, so that nobody's face is ever behind one: not hers, not the other player's, not the owner's and nobody's in the street.
// Every laptop looks at its own picture and decides for both of them. How a body moves the stick there is in world/life/player/player.ts.
import { PerspectiveCamera, Vector3 } from 'three'
import type { Player } from '../world/life/player/player'
import { shotOf } from '../world/shot'
import type { World } from '../world/world'

/** a face, out there: its middle and how big it is */
export interface Face { at: Vector3; r: number }
/** How somebody holds their lantern: in front of them, over the shoulder, or up over all the heads. glad: they throw it up because they're happy */
export type Way = 'front' | 'back' | 'up'
/** Where the middle of the lantern hangs then, from their boots: ahead of them, up, out to us. Measured on both of them. front has a second place, with the lantern lifted all the way */
export const HANGS = { front: [0.98, 0.89, 0.13], lifted: [0.57, 1.35, 0.19], back: [-0.91, 0.94, 0.06], up: [0.28, 1.83, -0.15], glad: [0.6, 1.6, -0.03] } as const
/** half as wide and half as high as a lantern is, with a hand's width of air around it */
const WIDE = 0.2, HIGH = 0.34

/** The picture as it looks once the camera has arrived. Where a lantern hangs is decided before the first word, and the camera may still be on its way then. */
export class Picture {
  private cam = new PerspectiveCamera(); private p = new Vector3(); private q = new Vector3()
  aim(w: Pick<World, 'shot' | 'camera' | 'frame' | 'out' | 'lot' | 'island'>): void {
    const { shot, camera } = w, c = this.cam
    if (shot.k === 'stage') { const l = w.lot(shot.lot), v = (shot.lens ? shot.lens(w.frame) : shotOf(shot.view ?? 'close', shot.climb, w.island.lots[shot.lot]!.flip, w.frame)).view; c.position.set(...w.out(l, ...v.eye)); c.lookAt(...w.out(l, ...v.look)) }
    else { c.position.copy(camera.position); c.quaternion.copy(camera.quaternion) }
    c.updateMatrixWorld()
  }
  /** How much of somebody's face a lantern hides that hangs there: 0 nothing, 1 all of it */
  hides(x: number, y: number, z: number, faces: Face[]): number {
    const { p, q } = this, see = this.cam.matrixWorldInverse; p.set(x, y, z).applyMatrix4(see); let most = 0
    for (const f of faces) {
      q.copy(f.at).applyMatrix4(see); if (p.z < q.z + 0.05 || q.z > -0.5) continue // the lantern hangs behind them
      const off = Math.hypot((p.x / p.z - q.x / q.z) / (WIDE / -p.z + f.r / -q.z), (p.y / p.z - q.y / q.z) / (HIGH / -p.z + f.r / -q.z)); most = Math.max(most, Math.min(1, (1 - off) / 0.5))
    }
    return most
  }
}

/**
 * A lantern never hangs in front of a face: not hers, not the other player's, not the owner's and nobody's in the street. Each laptop looks at its own picture and decides for both girls.
 * Whoever stops in front of somebody takes the stick over the shoulder, so that nothing hangs between the two. When there's a face behind them as well, it goes up over all the heads. It stays like that until there is room again, or they turn round.
 */
export class Stick {
  private fast = 0; private way = 0; private rest = 0; private now: Way = 'front'
  /** hides: how much of a face the lantern would hide there. looks: somebody stands in front of them. alone: nobody is near. best: where it covers no letter of a whole answer (world/shot.ts). wish: how far it is meant to be lifted */
  move(k: Pick<Player, 'faces' | 'aside' | 'upright' | 'most' | 'cheers'>, v: number, dt: number, o: { hides(at: keyof typeof HANGS): number; looks: boolean; alone: boolean; best: Way; wish: number }): void {
    const stops = v < 0.6 || (this.fast - v) / dt > 6, turned = this.way !== k.faces; this.fast = v; this.way = k.faces; this.rest -= dt // stops: they stand, or they are braking hard
    if (turned) this.rest = 0; else if (this.rest > 0) return // one move of the stick after the other
    let now = this.now
    if (stops) {
      const low = o.hides('front'), high = o.wish > 0.1 ? o.hides('lifted') : low; let least = Infinity
      for (const way of ['front', 'back', 'up'] as const) {
        const much = way === 'front' ? low : o.hides(way), cost = 10 * much + (way === o.best ? 0 : way === 'up' ? 1.5 : 1) + (way === 'front' && o.looks ? 2 : 0) - (way === this.now && !turned ? 0.6 : 0)
        if (cost < least) { least = cost; now = way }
      }
      k.most = now === 'back' ? 0.5 : high > 0 ? 0 : 1; k.cheers = o.hides('glad') === 0
    } else if (turned || o.alone) { now = 'front'; k.most = 1; k.cheers = true }
    if (now !== this.now) this.rest = 0.6
    this.now = now; k.aside = now === 'back'; k.upright = now === 'up'
  }
}

/** one of the two girls' face */
export const faceOf = (k: Player): Face => { const p = k.group.position; return { at: new Vector3(p.x, p.y + 1.08, p.z), r: 0.16 } }
/** What one of the two has to know before they decide. k: who holds it. f: which way the street runs where they stand. faces: everybody else's */
export function know(picture: Picture, k: Pick<Player, 'group' | 'faces'>, f: { tx: number; tz: number }, faces: Face[], best: Way, wish: number): Parameters<Stick['move']>[3] {
  const p = k.group.position, way = k.faces, ahead = (q: Face): number => ((q.at.x - p.x) * f.tx + (q.at.z - p.z) * f.tz) * way, near = faces.filter(q => Math.abs(q.at.y - p.y - 1.2) < 1.5)
  return {
    best, wish, looks: near.some(q => ahead(q) > 0 && ahead(q) < 2.3), alone: !near.some(q => ahead(q) > -1.3 && ahead(q) < 2.7),
    hides: at => { const [a, up, out] = HANGS[at]; return picture.hides(p.x + f.tx * a * way + f.tz * out, p.y + up, p.z + f.tz * a * way - f.tx * out, near) },
  }
}
