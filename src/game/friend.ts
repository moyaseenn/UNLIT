/** The other player, seen from here: the other one of our two lamplighters, moved by what their laptop says ten times a second. */
import { Vector3, Vector4 } from 'three'
import { depthOf, topAt, type Ledge } from '../move/body'
import { Glide } from '../net/glide'
import { BREEZE, gust } from '../physics/wind'
import { haloMesh } from '../world/extras'
import { shade } from '../world/figures'
import type { Halo } from '../world/kit'
import { Housed } from '../world/life/flame-glim'
import { Ring } from '../world/life/flame-ring'
import { Player } from '../world/life/player/player'
import type { Who } from '../world/life/player/shape'
import { BESIDE } from '../world/footing'
import { useStrip, yawAt } from '../world/strip'
import type { World } from '../world/world'
import { Below, under as beneath } from './below'
import type { Coat } from './both'
import { Boots } from './hear'
import { spare, type Spare, type Taken } from './spare'

/** What one position says: metres along the street, metres up, which way they face, and what holds them: 0 the ground, 1 nothing, 2 a rope, 3 a line they ride. */
export type Spot = [x: number, y: number, face: number, by: number]

/** Two lamplighters, told apart from far away: a short cape and a pointed hood, or a long cloak and a hood that hangs back. */
export const whoIn = (coat: Coat): Who => (coat === 'blue' ? 'drop' : 'match')

/** Room somebody else needs right now: the stretch between an owner and whoever writes, and which way is out of it. */
export interface Room { from: number; to: number; out: 1 | -1 }

export class Friend {
  private kid: Player
  /** the flame that lives in their lantern */
  private fire: Housed
  private mat
  private under
  private halo
  private glide = new Glide()
  private boots: Boots
  private last: Spot | null = null
  /** the platform of the lift under them, over there: its height and 1 while they are on it, two zeros while they aren't. In between, the first by the second is still its height. On the same clock as they are, or they would sink into it on the way up */
  private lift = new Glide()
  /** what held them last over there */
  private feet = new Glide()
  /** how high it is right now. null: they aren't on it */
  floor: number | null = null
  /** their lantern, which lights them, and the street as well where the painter knows about a second one */
  private own = new Vector4(0, -999, 0, 0.01); private ring = new Ring()
  private vx = 0
  private vy = 0
  /** They may stand on letters that are dark here. Then this says how high they are on our side */
  private below = new Below()
  /** how high we drew them in the last picture, before the steps of the street */
  private high = 0
  /** how deep in the street they are: 0.9 out on the pavement and in front of wood, 1.6 close to the wall. Their own laptop says it */
  private lane = 0.9
  /** where along the street we draw them. That's where they are, or right beside it when that place is taken. null: they have only just come */
  private s: number | null = null
  /** how fast they go there, to the right, in metres a second. Their legs only move when they really do */
  private walks = 0
  /** 1 while they are right where we are. Then they stand half a step behind us, so that two on one spot are still two */
  private behind = 0
  /** which way they step when both are on the very same spot: 1 is to the right of us. The other laptop says -1 */
  side = 1
  /** are they on this island right now? */
  here = false
  /** nothing comes from their laptop any more: they stand where they stood and their flame burns low, until they're back or really gone */
  low = false
  private dim = 0
  /** how many seconds they have waited for their paint so far */
  private waits = 0
  /** where they are, as we draw them: along the street, and how high */
  at: { x: number; y: number } | null = null
  /** where their laptop says they are, and what holds them */
  get spot(): Spot | null { return this.last }
  /** how fast they walk */
  get pace(): number { return Math.abs(this.vx) }
  /** they stand outside our picture while we write, and look out of it */
  private away = false
  /** 0 to 1: the floor falls away under them or brakes, so they stand with bent knees */
  brace = 0

  constructor(private w: World) {
    this.boots = new Boots(w); this.kid = new Player(w.ink, 'drop'); this.fire = new Housed(w.ink); this.mat = w.ink.worldMaterial(true); this.under = shade(this.mat, 0.34)
    const h: Halo = { p: [0, 0, 0], zone: 99, size: 2, power: 1.25, tint: 0 }
    this.halo = haloMesh([h], w.ink.halo); this.halo.renderOrder = 5
    w.scene.add(this.kid.group, this.fire.group, this.under, this.halo); this.show(false)
  }
  /** is there anything to see yet? */
  get drawn(): boolean { return this.kid.group.visible }
  /** right above their hood, where the paper with their name flies. It used to hang on their stick, and that end is a step in front of them, over whoever stands there */
  get crown(): [number, number, number] { const p = this.kid.group.position; return [p.x, p.y + 1.72, p.z] }
  wear(coat: Coat): void {
    const who = whoIn(coat), was = this.kid; if (was.who === who) return
    this.kid = new Player(this.w.ink, who); this.kid.group.position.copy(was.group.position); this.kid.group.visible = was.group.visible; this.w.scene.add(this.kid.group); was.dispose()
  }
  /** at: when they were there, on our clock. deep: see lane. A file from before December 22, 2026 doesn't say it. lift: how high the platform is that they are on. foot: what held them last, null for a rope. A file from before December 24, 9 PM doesn't say that one */
  hear(at: number, spot: Spot, deep?: number, lift?: number, foot?: readonly [x: number, y: number] | null): void { if (foot !== undefined) this.feet.add(at, foot ? [...foot, 1] : [0, 0, 0]); this.glide.add(at, deep === undefined ? spot : [...spot, deep]); this.lift.add(at, lift === undefined ? [0, 0] : [lift, 1]) }
  /** They left, or went to another island. */
  show(on: boolean): void {
    if (this.here && !on) { this.glide = new Glide(); this.lift = new Glide(); this.feet = new Glide(); this.floor = null; this.last = null; this.s = null; this.at = this.w.guest = null }
    this.here = on; if (!on) this.see(false)
  }

  private see(on: boolean): void {
    this.kid.group.visible = this.fire.group.visible = this.halo.visible = on; this.under.visible = on && !this.w.paint
    if (!on) { this.own.set(0, -999, 0, 0.01); this.shine() }
  }
  private shine(): void { (this.w.ink.shared.uOther?.value as Vector4 | undefined)?.copy(this.own) }
  /** now: our clock. raise: they hold their lantern up, because they are writing. room: what they have to leave free. lift: our own platform, when they are on theirs: then they are as high over ours as they are over theirs */
  update(dt: number, now: number, raise: boolean, room: Room | null, lift: Ledge | null): void {
    if (!this.here) return
    // right after they've come their paint is still on its way. Nobody is seen all in one red, and nobody waits longer than three seconds for it either
    const at = this.kid.there || (this.waits += dt) > 3 ? this.glide.at(now) as [...spot: Spot, deep?: number] | null : null
    if (!!at !== this.drawn) this.see(!!at)
    if (!at) return
    const under = this.lift.at(now), floor = under && under[1]! > 0.5 ? under[0]! / under[1]! : null, before = this.floor, stepped = (floor === null) !== (before === null); this.floor = floor
    const [x, there, face, holds, deep] = at, was = this.last ?? at, far = Math.abs(x - was[0]) > 4, fresh = far || !this.last, u = Math.min(1, dt * 14), base = useStrip(this.w.island.strip).ground(x), rides = !!lift && floor !== null
    // what holds them over there may be dark here, and then they stand on what does carry on our side
    if (rides) this.below.reset()
    const [y, by] = rides ? [there, holds] : this.below.step(dt, x, there, holds, this.feet.told(now), (q, h) => beneath(this.w.ground.ledges(q, 1), q, h, useStrip(this.w.island.strip).ground(q)), fresh), dropped = this.below.drop > 0, held = by < 0.5, tall = fresh ? y : this.high; this.high = y
    if (dt > 0 && !far) { this.vx += ((x - was[0]) / dt - this.vx) * u; if (!stepped) this.vy += ((rides ? y - floor - was[1] + (before ?? 0) : y - tall) / dt - this.vy) * u } else { this.vx = 0; this.vy = 0 }
    if (Math.abs(this.vx) < 0.05) this.vx = 0
    this.last = [x, there, face, holds]
    const over = rides && !held ? Math.max(0, y - floor) : 0 // (in the air over it they are as high over it as over there)
    // As fast as they really are, and when they make room up to 2.6 m a second more than that. They get there and stand, or they stay where they are when there's no room at all
    const place = this.place(x, rides ? lift.y + over : y, face, by, room, rides ? lift : null), from = this.s === null || far ? place.x : this.s, gap = place.x - from
    const most = dt * (Math.min(2.6, 0.5 + Math.abs(gap) * 5) + (dt > 0 ? Math.abs(x - was[0]) / dt : 0)), s = from + Math.max(-most, Math.min(most, gap)); this.s = s
    this.walks += ((dt > 0 && !far ? (s - from) / dt : 0) - this.walks) * u; if (Math.abs(this.walks) < 0.05) this.walks = 0
    const strip = useStrip(this.w.island.strip), ground = strip.ground(s), f = strip.frame(s), yaw = yawAt(s), k = this.kid, g = k.group
    const up = rides ? lift.y + over : Math.abs(y - base) < 0.4 ? y + ground - base : y // beside us on the stairs is a step higher or lower
    this.at = { x: s, y: up }
    // As deep as on their own laptop, or whoever jumps past a shelf over there is cut in two by it here. A file that doesn't say it is guessed at by what holds them
    // (In a place of their own it's the depth of that one that counts, so nobody stands behind a board there or in front of nothing)
    const low = up - ground < 0.4, on = low || !held ? null : this.w.board({ x: s, y: up }), rest = low || this.w['between'](s, up, on?.clear) ? 0.9 : on ? depthOf(on) : 1.6 // what holds them says how deep it lies
    const own = dropped ? (held ? rest : this.lane) : Math.abs(s - x) > 0.1 && held ? rest : deep, step = own === undefined ? 0 : Math.max(0.5, Math.min(2.2, own)) - this.lane
    if (own !== undefined) this.lane += fresh ? step : step * Math.min(1, dt * (Math.abs(step) > 0.3 ? 9 : 25)); else if (held) this.lane += (rest - this.lane) * Math.min(1, dt * 9)
    // half a step back for somebody who goes by in front of wood would be a step into it
    // (whoever has gone past us for a place of their own walks and stands behind the owner)
    const me = this.w.body, touch = up - ground < 0.4 || this.lane > 1.3 ? Math.max(part((1.2 - Math.abs(s - me.x)) / 0.5) * part((1.6 - Math.abs(up - me.y)) / 0.4), part((Math.abs(s - x) - 0.1) / 0.3)) : 0
    this.behind += (touch - this.behind) * Math.min(1, dt * 9)
    const lane = this.lane + (on?.beside ?? BESIDE) * this.behind // on something thin the step back is as short as the thing
    g.position.set(f.x + f.tz * lane, up, f.z - f.tx * lane); this.w.guest = { x, y: up, vx: this.vx, feet: [g.position.x, up, g.position.z], lamp: [k.light.x, k.light.y, k.light.z], runs: Math.abs(this.vx) > 1.5 } // so nobody's words lie on their face (mouth.ts)
    // on the way down their legs reach for the next thing under them that carries, like ours
    const falls = by > 0.5 && by < 1.5 && this.vy < 0, next = falls ? Math.max(...this.w.ground.ledges(s, 1).filter(l => (l.lit || l.stone) && s > l.x0 && s < l.x1 && topAt(l, s) < up + 0.05).map(l => topAt(l, s))) : -Infinity
    const zone = strip.lotAt(s).i, cam = this.w.camera
    // While we write, their place may lie outside our picture. Half of their lantern would hang at its edge the whole time, so out there they turn it the other way
    const edge = room ? A.set(g.position.x, up + 1, g.position.z).project(cam).x : 0; if (this.walks || edge > -0.95) this.away = false; else if (edge < -1.02) this.away = true
    k.update(dt, this.w.clock, { v: this.walks, vy: rides && held ? 0 : this.vy, air: by > 0.5 && by < 1.5, rope: by > 1.5 && by < 2.5, line: by > 2.5, dir: Math.abs(this.walks) > 0.6 && Math.abs(this.walks - this.vx) > 0.5 ? (this.walks > 0 ? 1 : -1) : !this.away && face > 0 !== place.turn ? 1 : -1, raise: raise ? 1 : 0, brace: this.brace, yaw, wind: BREEZE * gust(s, this.w.clock), floor: next > -99 ? next : undefined, ground: held && !rides && Math.abs(up - ground) < 0.4 ? d => strip.tread(s + d) : undefined })
    this.boots.tick(k.stands, g.position, s, up, Math.abs(this.walks), held)
    this.dim += ((this.low ? 1 : 0) - this.dim) * Math.min(1, dt * 2.6); this.fire.low = this.dim
    this.fire.update(dt, cam, k.lamp, Math.max(-1, Math.min(1, this.walks / 3))); const p = k.light.copy(this.fire.light); k.lit({ zone, camera: cam, s, z: lane, ground })
    this.under.position.set(g.position.x, held ? up : ground, g.position.z); this.under.rotation.y = yaw
    // the glow hangs behind the lantern and behind them, so it never lies over a face
    const c = this.halo.geometry.getAttribute('aC'); A.copy(p).sub(cam.position); A.setLength(Math.max(0.75, B.copy(g.position).sub(cam.position).length() - A.length() + 0.6)).add(p)
    for (let q = 0; q < 4; q++) c.setXYZW(q, A.x, A.y, A.z, 99); c.needsUpdate = true
    const h = this.halo.geometry.getAttribute('aH'), glow = 1 - 0.6 * this.dim; if (h.getX(0) !== 2 * glow) { for (let q = 0; q < 4; q++) h.setXYZW(q, 2 * glow, 1.25 * glow, 0, 0); h.needsUpdate = true }
    this.own.set(p.x, p.y, p.z, 4.1 * (1 - 0.45 * this.dim)); this.shine(); (this.w.ink.shared.uRing?.value as Vector3[] | undefined)?.[1]?.copy(this.ring.step(dt, p, g.position))
    if (this.w.paint) this.w.ink.passers.here.push({ body: g, s, at: new Vector3(g.position.x, up + 1, g.position.z), r: 1.2, feet: new Vector3(g.position.x, held ? up : ground, g.position.z), wide: 0.8 * Math.max(0.3, 1 - (held ? 0 : up - ground) * 0.2) })
  }
  /**
   * Where we draw them. Everybody has a place of their own: we stand where we are, whoever lives here too, and they get the nearest free one on the same floor (spare.ts).
   * Nobody stands inside anybody, and nobody stands between two who talk. While we write they even go past us for it when our side is full, and stand behind the owner.
   */
  private place(x: number, y: number, face: number, by: number, room: Room | null, lift: Ledge | null): Spare {
    const here: Spare = { x, turn: false }, w = this.w, b = w.body, near = Math.abs(y - b.y) < 1 && Math.abs(x - b.x) < 7; if (by > 1.5 || !near) return here
    // two who run past each other don't make room for each other
    if (!room && (Math.abs(b.vx) > 2 || Math.abs(this.vx) > 2)) return here
    const now = this.s ?? x, floor = by < 0.5 || !b.on ? y : b.y, ledges = lift ? [lift] : this.w.ground.ledges(x, 6), who = w.places[w.island.strip.lotAt(x).i]?.owner
    const owner: Taken[] = who && who.mesh.visible && Math.abs(who.at.y - y) < 1 && Math.abs(who.along - x) < 6 ? [{ from: who.along - 0.78, to: who.along + 0.78, who: [who.along] }] : []
    // Our lantern hangs a meter in front of us, so on that side it takes 1.65 m. Where the floor is too short for that, a pair of shoulders has to do
    const lamp = w.kid.upright ? 0 : w.kid.aside ? -b.face : b.face, me = (front: number, back = 0.85): Taken => (room ? { from: room.from - 0.9, to: room.to + 0.9, who: [room.from, room.to] } : { from: b.x - (lamp < 0 ? front : back), to: b.x + (lamp > 0 ? front : back), who: [b.x] })
    // the very same spot: both laptops have to agree who goes which way
    const at = Math.abs(now - b.x) < 0.05 ? now + 0.05 * this.side : now, roomy = [...owner, me(1.65)], close = [...owner, me(0.85)]
    if (!roomy.some(t => x > t.from && x < t.to) && Math.abs(x + (face > 0 ? 1 : -1) - b.x) > 0.45) return here
    // the boards of an answer that hang in front of this floor: behind one nobody sees them, and in front of it they'd stand on its words
    const boards: Taken[] = ledges.filter(l => l !== lift && !l.stone && topAt(l, x) > floor + 0.2 && topAt(l, x) < floor + 2.1).map(l => ({ from: l.x0 - 0.35, to: l.x1 + 0.35, who: [] }))
    const go = (taken: Taken[], past: boolean, edge?: number): Spare | null => spare(x, floor, at, face > 0 ? 1 : -1, ledges, [...taken, ...boards], past, edge)
    // while we write there's one place that is in the picture for sure: right behind us, on the side where the sign hangs, so both laptops show the same
    const side = room ? (room.out > 0 ? room.to : room.from - 1.25) : 0, behind: Taken[] = [{ from: -1e6, to: side, who: [] }, { from: side + 1.25, to: 1e6, who: [] }]
    // The end of a shelf where the answer hangs on the owner's other side: there's no place left that is anybody's own. They stand between the two of us then,
    // three heads next to each other like on a family picture, and never inside us (house 1, after the second and the fourth light)
    const mid = who && owner.length ? (who.along + b.x) / 2 : x, half = Math.abs(b.x - mid), holds = ledges.some(l => (l.lit || l.stone) && mid > l.x0 - 0.1 && mid < l.x1 + 0.1 && Math.abs(topAt(l, mid) - floor) < 0.35)
    const between: Spare | null = half > 0.35 && half < 1 && holds ? { x: mid, turn: false } : null
    // on something as small as the board of a hoist they stand shoulder to shoulder
    return (room ? go([...roomy, ...behind], true) : null) ?? go(roomy, false) ?? (room || lift ? go(roomy, true) : null) ?? go(close, !!room) ?? go([...owner, me(0.6, 0.6)], true, 0.12) ?? between ?? here
  }
}
const A = new Vector3(), B = new Vector3()
const part = (v: number): number => Math.max(0, Math.min(1, v))
