// When our girl and the people around her feel something: a moth comes at her face, everybody gets a fright, a light goes on, somebody talks to her.
// And where the two of them hold their lanterns meanwhile, so that no face is behind one (lantern.ts).
// And what no moth may fly in front of: faces, words and our flame.
// Only when is decided here. How a body does it is in world/life/person/react.ts, and it's the same for everybody.
import type { Folk } from '../world/people'
import type { Reacts } from '../world/life/person/react'
import type { Player } from '../world/life/player/player'
import type { V3 } from '../world/life/flesh'
import type { Clear } from '../world/life/moth/fly'
import { held } from '../world/shot'
import { faceOf, know, Picture, Stick } from './lantern'
import type { Game } from './game'

/** somebody whose whole body can react. Everybody in town gets that with their new body */
type Alive = Folk & { reacts?: Reacts }
const at = (p: { x: number; y: number; z: number }): { x: number; y: number; z: number } => ({ x: p.x, y: p.y, z: p.z })
const mouth = (f: Folk): V3 => [f.at.x, f.at.y + f.tall * 0.86, f.at.z]

export class Feel {
  private lit = new Map<number, number>(); private island = ''; private calm = 4; private fright = false; private mine = new Stick(); private theirs = new Stick()
  constructor(private g: Game) { g.each(dt => this.step(dt)) }
  /** the other player, while they are on this island */
  private get other(): { kid: Player; at: { x: number; y: number }; vx: number } | null { const f = (this.g.together as unknown as { friend: { kid: Player; at: { x: number; y: number } | null; vx: number } | null }).friend; return f?.at ? { kid: f.kid, at: f.at, vx: f.vx } : null }

  /** the words on the houses round here. They never move, so every house is asked only once */
  private signs = new Map<number, Clear[]>()
  private words(): Clear[] {
    const w = this.g.world, here = w.island.strip.lotAt(w.body.x).i, out: Clear[] = []; if (this.island !== w.island.id) this.signs.clear()
    for (let i = here - 1; i <= here + 1; i++) {
      const p = w.places[i]; if (!p) { this.signs.delete(i); continue }
      let list = this.signs.get(i)
      if (!list) this.signs.set(i, list = p.notes.words.filter(n => !n.up).map(n => { const wide = (w.ink.glyphs.width(n.text, n.face) * n.size) / (n.face === 'sign' ? 0.62 : 0.7); return { x: n.at[0], y: n.at[1] + n.size * 0.5, z: n.at[2], r: n.size * 0.6, half: Math.min(wide, n.fit ?? 99) / 2 } }))
      out.push(...list)
    }
    return out
  }
  /** No moth flies between us and a face, a word or a flame in its glass, neither the small ones nor the great ones */
  private keepClear(near: Folk[], other: Player | undefined): void {
    const w = this.g.world, kids = [w.kid, ...(other ? [other] : [])], head = (p: { x: number; y: number; z: number }, tall: number): Clear => ({ x: p.x, y: p.y + tall * 0.87, z: p.z, r: 0.15 + tall * 0.04 })
    w.moths.clear = w.raid.clear = [...kids.map(k => head(k.group.position, 1.25)), ...near.map(f => head(f.at, f.tall)), ...kids.map(k => ({ x: k.light.x, y: k.light.y, z: k.light.z, r: 0.15, glass: true })), { ...at(w.glim.light), r: 0.2, glass: true }, ...this.words()]
  }

  private picture = new Picture()
  private step(dt: number): void {
    const w = this.g.world, kid = w.kid, at = kid.group.position, toUs = w.body.face > 0 ? 1 : -1; this.calm -= dt
    const around = (far: number): Alive[] => (w.folk as Alive[]).filter(f => f.mesh.visible && Math.hypot(f.at.x - at.x, f.at.z - at.z) < far), near = around(9), other = this.other, everybody = [other?.kid.reacts, ...near.map(f => f.reacts)]; this.keepClear(around(20), other?.kid)
    // a moth comes straight at her face and would be there in a third of a second. Not while she writes, and not all the time: whoever carries a lantern gets used to moths
    const face = { x: at.x, y: at.y + 1.07, z: at.z }, m = w.moths.nearest(face)
    if (m && this.calm < 0 && w.shot.k !== 'stage' && m.far < 0.65) { const q = m.moth, comes = -((q.x - face.x) * q.vx + (q.y - face.y) * q.vy + (q.z - face.z) * q.vz) / m.far; if (comes > 0.7 && m.far / comes < 0.36) { kid.reacts.startle([q.x, q.y, q.z], toUs); this.calm = 15 + 12 * Math.random() } }
    // the great moths take the light, and everybody ducks
    const scared = near.some(f => f.pose === 'startle'); if (scared && !this.fright) [kid.reacts, ...everybody].forEach((r, i) => r?.startle([at.x, at.y + 3, at.z], i ? 0 : toUs, 0.06 * i)); this.fright = scared
    // a light goes on: her first, then the other player and everybody who stands around, one after the other
    if (this.island !== w.island.id) { this.island = w.island.id; this.lit.clear() }
    const here = w.island.strip.lotAt(w.body.x).i
    for (let i = Math.max(0, here - 2); i <= Math.min(w.island.lots.length - 1, here + 2); i++) {
      const now = w.level(i), was = this.lit.get(i); this.lit.set(i, now); if (was === undefined || now <= was) continue
      const light = w.out(w.lot(i), 0, 0.8 + 1.5 * now, 0), much = now >= 5 ? 1.3 : 1; kid.reacts.cheer(light, much); everybody.forEach((r, n) => r?.cheer(light, much, 0.12 + 0.13 * n))
    }
    // nobody's face behind a lantern, not hers, not the other player's and nobody's in the street. Whoever just walks by doesn't count, or the stick would never rest
    const { shot } = w, faces = near.filter(f => f.pose !== 'walk').map(f => ({ at: f.middle(), r: f.round })), hers = faceOf(kid), theirs = other && faceOf(other.kid); this.picture.aim(w)
    const best = shot.k === 'stage' && shot.view === 'house' ? held(shot.climb, w.island.lots[shot.lot]!.flip) : 'front'
    this.mine.move(kid, Math.abs(w.body.vx), dt, know(this.picture, kid, w.island.strip.frame(w.body.x), theirs ? [...faces, theirs] : faces, best, Math.max(w.raise, w.glim.raise)))
    if (other) this.theirs.move(other.kid, Math.abs(other.vx), dt, know(this.picture, other.kid, w.island.strip.frame(other.at.x), [...faces, hers], 'front', 1))
    // she looks at whoever talks to her
    const says = this.g.guide.talk.on ?? near.find(f => f.pose === 'talk') ?? null; kid.reacts.listen(w.shows ?? (says ? mouth(says) : null))
  }
}
