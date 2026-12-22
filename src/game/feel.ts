// When our girl and the people around her feel something: a moth comes at her face, everybody gets a fright, a light goes on, somebody talks to her.
// Only when is decided here. How a body does it is in world/life/person/react.ts, and it's the same for everybody.
import type { Folk } from '../world/people'
import type { Reacts } from '../world/life/person/react'
import type { V3 } from '../world/life/flesh'
import type { Game } from './game'

/** somebody whose whole body can react. Everybody in town gets that with their new body */
type Alive = Folk & { reacts?: Reacts }
const mouth = (f: Folk): V3 => [f.at.x, f.at.y + f.tall * 0.86, f.at.z]

export class Feel {
  private lit = new Map<number, number>(); private island = ''; private calm = 4; private fright = false
  constructor(private g: Game) { g.each(dt => this.step(dt)) }

  private step(dt: number): void {
    const w = this.g.world, kid = w.kid, at = kid.group.position, toUs = w.body.face > 0 ? 1 : -1; this.calm -= dt
    const near = (w.folk as Alive[]).filter(f => f.mesh.visible && Math.hypot(f.at.x - at.x, f.at.z - at.z) < 9)
    // a moth comes straight at her face and would be there in a third of a second. Not while she writes, and not all the time: whoever carries a lantern gets used to moths
    const face = { x: at.x, y: at.y + 1.07, z: at.z }, m = w.moths.nearest(face)
    if (m && this.calm < 0 && w.shot.k !== 'stage' && m.far < 0.65) { const q = m.moth, comes = -((q.x - face.x) * q.vx + (q.y - face.y) * q.vy + (q.z - face.z) * q.vz) / m.far; if (comes > 0.7 && m.far / comes < 0.36) { kid.reacts.startle([q.x, q.y, q.z], toUs); this.calm = 15 + 12 * Math.random() } }
    // the great moths take the light, and everybody ducks
    const scared = near.some(f => f.pose === 'startle'); if (scared && !this.fright) { kid.reacts.startle([at.x, at.y + 3, at.z], toUs); near.forEach((f, i) => f.reacts?.startle([f.at.x, f.at.y + 3, f.at.z], 0, 0.05 + 0.07 * i)) } this.fright = scared
    // a light goes on: her first, and then everybody who stands around, one after the other
    if (this.island !== w.island.id) { this.island = w.island.id; this.lit.clear() }
    const here = w.island.strip.lotAt(w.body.x).i
    for (let i = Math.max(0, here - 2); i <= Math.min(w.island.lots.length - 1, here + 2); i++) {
      const now = w.level(i), was = this.lit.get(i); this.lit.set(i, now); if (was === undefined || now <= was) continue
      const light = w.out(w.lot(i), 0, 0.8 + 1.5 * now, 0), much = now >= 5 ? 1.3 : 1; kid.reacts.cheer(light, much); near.forEach((f, n) => f.reacts?.cheer(light, much, 0.12 + 0.13 * n))
    }
    // she looks at whoever talks to her
    const says = this.g.guide.talk.on ?? near.find(f => f.pose === 'talk') ?? null; kid.reacts.listen(says ? mouth(says) : null)
  }
}
