// When our girl and the people around her feel something: a moth comes at her face, everybody gets a fright, a light goes on, somebody talks to her.
// And when she takes the stick over her shoulder: a lantern never hangs in front of somebody's face.
// And what no moth may fly in front of: faces, words and our flame.
// Only when is decided here. How a body does it is in world/life/person/react.ts, and it's the same for everybody.
import type { Folk } from '../world/people'
import type { Reacts } from '../world/life/person/react'
import type { Player } from '../world/life/player/player'
import type { V3 } from '../world/life/flesh'
import type { Clear } from '../world/life/moth/fly'
import { held } from '../world/shot'
import type { Game } from './game'

/** somebody whose whole body can react. Everybody in town gets that with their new body */
type Alive = Folk & { reacts?: Reacts }
const at = (p: { x: number; y: number; z: number }): { x: number; y: number; z: number } => ({ x: p.x, y: p.y, z: p.z })
const mouth = (f: Folk): V3 => [f.at.x, f.at.y + f.tall * 0.86, f.at.z]

/** somewhere in the street: metres along it, and up. face: how high the middle of a face is */
interface Place { x: number; y: number; face?: number }
/** What is the lantern in the way of, when it hangs so far ahead of me? A face counts most, and then the room between two who look at each other */
function covers(ahead: number, me: Place, way: number, all: Place[]): number {
  let much = 0, looks = false
  for (const p of all) { const d = (p.x - me.x) * way; if (Math.abs(p.y - me.y) > 1.5) continue; if (Math.abs(d - ahead) < 0.45) much += Math.abs((p.face ?? 9) - 0.88) < 0.4 ? 4 : 1; if (ahead > 0 && d > 0 && d < 2.3) looks = true }
  return much + (looks ? 2 : 0)
}
/** Whoever stops in front of somebody takes the stick over the shoulder, so that nothing hangs between the two. When it would be in the way back there as well, it goes straight up. It stays like that until there is room again, or they turn round. */
class Stick {
  private fast = 0; private way = 0; private rest = 0
  /** answer: she looks at a whole answer, and this is where the lantern doesn't cover it (world/shot.ts) */
  move(k: Player, me: Place, v: number, dt: number, all: Place[], answer: ReturnType<typeof held> = 'front'): void {
    const stops = v < 0.6 || (this.fast - v) / dt > 6, turned = this.way !== k.faces, was = [k.aside, k.upright]; this.fast = v; this.way = k.faces; this.rest -= dt // stops: they stand, or they are braking hard
    if (turned) this.rest = 0; else if (this.rest > 0) return // one move of the stick after the other
    if (stops) { const looks = answer !== 'front' || covers(0.85, me, this.way, all) > 0; k.aside = looks && answer !== 'up' && covers(-0.8, me, this.way, all) <= 1; k.upright = looks && !k.aside }
    else if (turned || !all.some(p => Math.abs(p.y - me.y) < 1.5 && (p.x - me.x) * this.way > -1.3 && (p.x - me.x) * this.way < 2.7)) k.aside = k.upright = false
    if (was[0] !== k.aside || was[1] !== k.upright) this.rest = 0.6
  }
}

export class Feel {
  private lit = new Map<number, number>(); private island = ''; private calm = 4; private fright = false; private mine = new Stick(); private theirs = new Stick()
  constructor(private g: Game) { g.each(dt => this.step(dt)) }
  /** the other player, while they are on this island */
  private get other(): { kid: Player; at: Place; vx: number } | null { const f = (this.g.together as unknown as { friend: { kid: Player; at: Place | null; vx: number } | null }).friend; return f?.at ? { kid: f.kid, at: f.at, vx: f.vx } : null }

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
    const faces = near.filter(f => f.pose !== 'walk').map(f => ({ x: f.along, y: f.at.y, face: f.tall * 0.88 })), me = { x: w.body.x, y: w.body.y, face: 1.07 }
    const { shot } = w, answer = shot.k === 'stage' && shot.view === 'house' ? held(shot.climb, w.island.lots[shot.lot]!.flip) : 'front'
    this.mine.move(kid, me, Math.abs(w.body.vx), dt, other ? [...faces, { ...other.at, face: 1.07 }] : faces, answer)
    if (other) this.theirs.move(other.kid, other.at, Math.abs(other.vx), dt, [...faces, me])
    // she looks at whoever talks to her
    const says = this.g.guide.talk.on ?? near.find(f => f.pose === 'talk') ?? null; kid.reacts.listen(w.shows ?? (says ? mouth(says) : null))
  }
}
