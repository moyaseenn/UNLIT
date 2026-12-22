// Where our flame is: in the glass of the lantern, in the air, or out on the code. There is one of it and never two, so when it's out, the lantern is dark but for an ember on the wick,
// and the light in the street comes from where the flame is. The page (stage/flame.ts) only says where it should be; how it gets there is a throw like any other: a crouch, a push,
// a curve under gravity, and it lands with its weight.
import { Group, Vector3, type PerspectiveCamera } from 'three'
import { noise } from '../../audio/noise'
import type { Ink } from '../../render/ink'
import { Fire, type Mood } from './flame'
import { errand } from './flame-errand'

/** The lantern as it hangs right now: where the wick is, and which way is up along its rod. */
export interface Lamp { wick: Vector3; up: Vector3 }

/** how high it stands in the glass, and how far under the lantern's ring its wick is (the glass goes from .2 to .535 under it, player/shape.ts) */
const IN = 0.3, WICK = -0.527, GLASS = 0.175
/** the inside of the lantern (player/shape.ts): from the wick to its roof, the glass at its ends and in the middle, the roof's edge */
const INSIDE = [0.31, 0.126, 0.158, 0.196] as const
/** A lantern hangs as a bone (flesh.ts): its ring is at 0, y goes up from the glass to the ring. */
export function wickOf(b: readonly number[], out: Lamp): Lamp { out.up.set(b[1]!, b[5]!, b[9]!); out.wick.set(b[3]!, b[7]!, b[11]!).addScaledVector(out.up, WICK); return out }

const G = 9.81, CROUCH = 0.46, A = new Vector3(), B = new Vector3(), C = new Vector3(), D = new Vector3()
const smooth = (t: number): number => t * t * (3 - 2 * t)

/**
 * What a flame does while it rides in its glass. It looks ahead when somebody carries it, at a moth that comes close, and at whoever stands there and talks. When the lantern
 * is thrown about it holds on to the glass with both hands, and after a hard jolt its eyes are wide for a moment. And when nothing happens for a while, it waves at you.
 */
class Rider {
  look: [number, number] = [0, 0]; mood: Mood = 'calm'
  /** how hard the lantern is thrown about right now, metres a second beside its own slow way */
  rough = 0
  private at: [number, number] = [0, 0]; private next = 1; private was = new Vector3(); private slow = new Vector3(); private fresh = true; private holds = false; private fright = 0; private idle = 0; private hello = 0
  /** see: what there is to look at, from its own eyes, and how far away that is in metres */
  update(dt: number, wick: Vector3, goes: number, see: [number, number] | null, near: number, fire: Fire): void {
    if (this.fresh || this.was.distanceTo(wick) > 1.5) { this.was.copy(wick); this.slow.set(0, 0, 0); this.fresh = false }
    C.copy(wick).sub(this.was).divideScalar(Math.max(dt, 1e-3)); this.was.copy(wick); this.slow.lerp(C, Math.min(1, dt * 3)); const now = C.distanceTo(this.slow)
    this.rough += (now - this.rough) * Math.min(1, dt * 4); this.holds = this.rough > (this.holds ? 0.7 : 1.4) // (running is 2 to 4, landing after a jump 12)
    if (now > 11 && this.fright <= -0.8) { this.fright = 0.7; fire.kick(-0.5) }
    if (near < 0.32 && this.fright <= -1.5) { this.fright = 0.45; fire.kick(-0.35) } // a moth bumps against the glass
    this.fright -= dt; this.idle = this.holds || goes || see ? 0 : this.idle + dt; this.hello -= dt; if (this.idle > 9) { this.idle = -14 - 10 * Math.random(); this.hello = 1.5 }
    this.next -= dt; if (this.next < 0) { this.next = 1.1 + Math.random() * 2.6; this.at = Math.random() < 0.45 ? [0, 0] : [Math.random() * 1.6 - 0.8, Math.random() * 0.9 - 0.35] }
    const heeds = !!see && this.next > 0.6 // it doesn't stare: now and then it looks somewhere else
    this.look = this.hello > 0 ? [0, 0.1] : heeds ? see! : [this.at[0] * 0.7 + goes * 0.6, this.at[1]]
    this.mood = this.fright > 0 ? 'wide' : this.holds ? 'holds' : this.hello > 0 ? 'hello' : 'calm'
  }
}

/** The flame in somebody else's lantern, the second player's: it lives in there and never comes out. The glass on her sheet is painted empty, so without one of these it is. */
export class Housed {
  readonly group: Group
  /** where her light comes from */
  readonly light = new Vector3()
  private fire: Fire; private rider = new Rider(); private lamp: Lamp = { wick: new Vector3(), up: new Vector3() }
  constructor(ink: Ink, seed = 0.62) { this.fire = new Fire(ink, seed); this.group = this.fire.group }
  /** lamp: her lantern as it hangs (Player.lamp). goes: which way she walks, -1 to 1. mood: what it feels, 'proud' when she has lit something. Without one it does what a flame in a lantern does */
  update(dt: number, camera: PerspectiveCamera, lamp: readonly number[], goes = 0, mood?: Mood): void {
    wickOf(lamp, this.lamp); this.rider.update(dt, this.lamp.wick, goes, null, 9, this.fire); this.fire.update(dt, { camera, at: this.lamp.wick, high: IN, mood: mood ?? this.rider.mood, look: this.rider.look, up: this.lamp.up, behind: GLASS, glass: INSIDE }); this.light.copy(this.fire.light)
  }
  dispose(): void { this.fire.dispose() }
}

export class Glim {
  readonly group = new Group()
  /** where its light is, in the world: everything that is lit by our lantern is lit from here */
  readonly light = new Vector3()
  /** 1 while the lantern should be held up: it is about to jump out, or on its way home */
  raise = 0
  /** how bright the glass of the lantern is: 1 with the flame in it, 0 without. A little over 1 in the moment it comes home */
  glass = 1
  /** which of the lantern's four painted glasses that is: 0 lit, 3 dark */
  get pane(): number { return this.glass > 0.8 ? 0 : this.glass > 0.45 ? 1 : this.glass > 0.12 ? 2 : 3 }
  /** how far its light reaches, 1 = as far as in the lantern. Out in the air nothing is in its way any more, no cap and no bars, and it lights whoever stands round it */
  bright = 1
  /** 0 in its glass, 1 out on the board: how much of its light is a naked flame's, orange and close (render/paint/light.ts, uBare) */
  bare = 0
  /** the glow in the air round it: how wide (metres) and how strong. On the board it is close to us and hardly any, or it would lie over the wood like fog */
  readonly halo: [number, number] = [2.3, 1.4]
  /** and where that glow is once it burns on the board */
  readonly glow = new Vector3()
  /** where the small moths want to be: at the lantern, and over the top of the board while it is out there, never in front of the letters */
  readonly moths = new Vector3()
  private fire: Fire; private ember: Fire
  /** a spark without a face that runs along under the words of a line, and how much of the light goes with it */
  private spark: Fire; private runs = false; private along = 0; private readonly tip = new Vector3()
  private is: 'in' | 'crouch' | 'out' | 'there' | 'home' = 'in'
  private t = 0; private long = 1; private lift = 0.5; private from = new Vector3(); private at = new Vector3(); private deep = 0; private high = IN; private wasHigh = IN
  private rider = new Rider(); private clock = 0; private flare = 0; private gone = 0

  constructor(ink: Ink) { this.fire = new Fire(ink, 0.37); this.ember = new Fire(ink, 0.71, false); this.spark = new Fire(ink, 0.19, false); this.group.add(this.fire.group, this.ember.group, this.spark.group); this.ember.group.visible = this.spark.group.visible = false }

  /** a throw from where it is to `to`: as high as the way is long, and as long as gravity takes for that */
  private throws(to: Vector3): void { this.t = 0; this.from.copy(this.at); this.wasHigh = this.high; this.lift = 0.22 + 0.06 * this.from.distanceTo(to); this.long = Math.sqrt((8 * this.lift) / G) }

  update(dt: number, o: { camera: PerspectiveCamera; lamp: Lamp; /** the picture in CSS pixels */ wide: number; high: number; /** any point on the board the code stands on, while there is one */ board?: Vector3 | null; wind?: Vector3; /** which way the player goes: -1, 0, 1 */ goes?: number; /** what there is to look at from the lantern: a moth at the glass, or whoever stands there and talks */ see?: Vector3 | null }): void {
    const e = errand, cam = o.camera, tan = Math.tan((cam.fov * Math.PI) / 360), m = cam.matrixWorld.elements, deepOf = (p: Vector3): number => (m[12]! - p.x) * m[8]! + (m[13]! - p.y) * m[9]! + (m[14]! - p.z) * m[10]!
    this.clock += dt; this.t += dt * Math.max(1, e.speed); this.flare = Math.max(0, this.flare - dt * 2.6)
    // how far away from us it flies: a hand in front of the board with the code, or beside the lantern when there is none
    const far = o.board ? deepOf(o.board) - 0.3 : deepOf(o.lamp.wick), place = (out: Vector3, at: { x: number; y: number } = e): Vector3 => out.set(((at.x / o.wide) * 2 - 1) * tan * cam.aspect * this.deep, (1 - (at.y / o.high) * 2) * tan * this.deep, -this.deep).applyMatrix4(cam.matrixWorld)
    this.deep = this.is === 'there' ? this.deep + (far - this.deep) * Math.min(1, dt * 12) : far
    const goal = (e.high / o.high) * 2 * tan * this.deep, wick = o.lamp.wick
    let put = false, look = e.look, mood = e.mood

    if (this.is === 'in' && e.out) { this.is = 'crouch'; this.t = 0 }
    if (this.is === 'crouch' && this.t > CROUCH) { this.is = 'out'; this.throws(place(A)); this.fire.kick(1.1); noise('flit', { at: this.at }) }
    if ((this.is === 'there' || this.is === 'out') && !e.out) { this.is = 'home'; this.throws(wick); this.fire.kick(0.8) }
    if (this.is === 'crouch' && !e.out) this.is = 'in'
    if (this.is === 'home' && e.out) { this.is = 'out'; this.throws(place(A)) }

    if (this.is === 'out' || this.is === 'home') {
      const u = Math.min(1, this.t / this.long), to = this.is === 'out' ? place(B) : B.copy(wick)
      this.at.lerpVectors(this.from, to, u); this.at.y += 4 * this.lift * u * (1 - u);
      // it never flies through the board: on its way out it is in front of it early, on its way home it stays there until it's past the edge
      if (o.board) { const own = this.is === 'out' ? 1 - (1 - u) ** 2.4 : u ** 2.4, a = deepOf(this.from), b = deepOf(to), now = deepOf(this.at), k = (a + (b - a) * own) / now; this.at.sub(cam.position).multiplyScalar(k).add(cam.position) } this.high = this.wasHigh + ((this.is === 'out' ? goal : IN) - this.wasHigh) * smooth(u)
      if (u >= 1) { this.fire.kick(this.is === 'out' ? -0.9 : -0.6); noise(this.is === 'home' ? 'home' : 'alight', { at: this.at }); if (this.is === 'home') { this.flare = 1; this.is = 'in' } else this.is = 'there' }
    } else if (this.is === 'there') { if (e.put) put = true; place(this.at); this.high += (goal - this.high) * Math.min(1, dt * 9) }
    if (this.is === 'in' || this.is === 'crouch') {
      this.at.copy(wick); this.high += (IN - this.high) * Math.min(1, dt * 12)
      this.rider.update(dt, wick, o.goes ?? 0, o.see ? this.towards(o.see, cam) : null, o.see ? o.see.distanceTo(this.fire.light) : 9, this.fire)
      look = this.is === 'crouch' ? this.towards(place(A), cam) : this.rider.look
      if (this.is === 'in') mood = this.flare > 0 ? 'proud' : this.rider.mood
    }
    e.put = false; e.there = this.is === 'there'; e.home = this.is === 'in'; if (e.kick) { this.fire.kick(e.kick); e.kick = 0 }
    if (this.is === 'crouch') { mood = 'calm'; if (this.t > CROUCH - 0.2 && this.t - dt <= CROUCH - 0.2) this.fire.kick(-1) } else if (this.is === 'out' || this.is === 'home') look = this.towards(this.is === 'out' ? place(A) : wick, cam)

    const inside = this.is === 'in' || this.is === 'crouch', wants = this.is === 'crouch' || this.is === 'out' || this.is === 'home' ? 1 : 0
    const away = this.is === 'there' ? 1 : this.is === 'out' ? Math.min(1, this.t / this.long) : this.is === 'home' ? 1 - Math.min(1, this.t / this.long) : 0, near = away * (o.board ? 1 : 0.35); this.gone += (away - this.gone) * Math.min(1, dt * 14); this.bare = this.gone * (o.board ? 1 : 0.4); this.halo[0] = 2.3 - 1.15 * near; this.halo[1] = 1.4 - 0.65 * near
    this.raise += (wants - this.raise) * Math.min(1, dt * (wants ? 30 : 5))
    this.fire.update(dt * Math.min(3, Math.max(1, e.speed * 0.4)), { camera: cam, at: this.at, high: this.high, mood, look, wind: o.wind, up: inside ? o.lamp.up : undefined, glass: inside ? INSIDE : undefined, behind: GLASS * smooth(Math.min(1, Math.max(0, 1.6 - this.at.distanceTo(wick) / 0.24))), talk: e.talk, put, room: this.is === 'there' ? (e.room / o.high) * 2 * tan * this.deep : undefined })
    // its spark runs as along a fuse, and the light on the wood goes with it: the line it is reading is the bright one
    const runs = this.is === 'there' && !!e.spark; if (runs) this.spark.update(dt, { camera: cam, at: place(this.tip, e.spark!), high: goal * 0.36, mood: 'wide', put: !this.runs, trail: true, wind: D.set(m[0]!, m[1]!, m[2]!).multiplyScalar(-5.5) }); this.spark.group.visible = this.runs = runs; this.along += ((runs ? 1 : 0) - this.along) * Math.min(1, dt * 9)
    this.ember.group.visible = !inside; if (!inside) this.ember.update(dt, { camera: cam, at: wick, high: 0.05 + 0.006 * Math.sin(this.clock * 5), mood: 'calm', up: o.lamp.up, behind: GLASS, glass: INSIDE })
    this.glass += ((inside ? 1 + 0.3 * this.flare : 0) - this.glass) * Math.min(1, dt * 16); this.bright = this.fire.bright * (1 + 0.1 * this.flare) * (1 + 0.8 * this.gone)
    // on the board the light stands a bit further out than the flame, so it falls on the wood and doesn't only graze it
    this.light.copy(this.fire.light); if (this.along > 0.01) this.light.lerp(this.spark.light, 0.7 * this.along); this.glow.copy(this.light); if (!inside && o.board) this.light.addScaledVector(C.set(m[8]!, m[9]!, m[10]!), 0.14)
    this.moths.copy(this.light); if (o.board && away) { this.moths.lerp(C.copy(o.board).addScaledVector(D.set(m[8]!, m[9]!, m[10]!), -0.7), away); this.moths.y += 0.95 * away }
  }
  private towards(p: Vector3, cam: PerspectiveCamera): [number, number] { const m = cam.matrixWorld.elements, d = C.copy(p).sub(this.at); const l = d.length() || 1; return [(d.x * m[0]! + d.y * m[1]! + d.z * m[2]!) / l, (d.x * m[4]! + d.y * m[5]! + d.z * m[6]!) / l] }
  /** Where its mouth is on the page. */
  mouth(out: Vector3): Vector3 { return this.fire.mouth(out) }
}
