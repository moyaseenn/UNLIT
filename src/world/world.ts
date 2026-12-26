/**
 * The scene: one island, who is on it, the light, and the camera. It knows
 * where things stand and how they look, and nothing about lessons or saves.
 */
import { DoubleSide, FrontSide, Frustum, Group, Matrix4, Mesh, PerspectiveCamera, PlaneGeometry, Raycaster, Scene, Vector2, Vector3, Vector4, type RawShaderMaterial } from 'three'
import { Body, depthOf, KERB, TOES, topAt, type Ground, type Keys, type Ledge, type Line, type Motion, type Rope } from '../move/body'
import { Ink, LEVELS } from '../render/ink'
import { loadPaint, OwnSheets } from '../render/paint/load'
import { veilMaterial, veilMesh } from '../render/paint/veil'
import { BELT, loadNight } from '../render/paint/night'
import { sea } from '../physics/sea'
import { Boats } from './boats'
import { ROADS, seaGeometry } from '../render/paint/sea'
import { LAMPS, ZONES } from '../render/shaders'
import { Answer } from './answers'
import { Sign, type Easel, type Face } from './sign'
import { haloMesh, Mover } from './extras'
import { Title } from './title'
import type { OwnerLook } from '../content/town'
import { places as cast } from '../content/town/all'
import { Bones } from './bones'
import { Crumbs } from './crumbs'
import { Fleet } from './fleet'
import { footOf, Nod } from './nod'
import { shade } from './figures'
import { LampMoths } from './life/moth/lamps'
import { Perch } from './life/moth/perch'
import { Player } from './life/player/player'
import type { Who } from './life/player/shape'
import { BREEZE, gust } from '../physics/wind'
import { Comets } from './life/flame-comets'
import { Glim, wickOf, type Lamp } from './life/flame-glim'
import { Ring } from './life/flame-ring'
import { frontOf } from './fronts'
import { TowerAnimals } from './life/tower'
import { Gulls } from './birds'
import type { Extra, Island } from './island'
import { brought, Raiser } from './raise'
import { geometry, solids, type Ready } from './ready'
import type { Wall } from './life/moth/seats'
import { under } from './roost'
import type { Halo, Lamp as Burning, Notes } from './kit'
import { nameMesh, paintedNames } from './letters'
import { BEACON, boardOf, CLIMBS, DOOR, H, HIGH, LOW, PERCH, ROOF, spanOf, type Climb } from './lot'
import { Pen, Sink, SIZES, type V3 } from './pen'
import { drawn } from './prop'
import { Folk, type Colours, type Holds } from './people'
import { numberOf } from './life/town/somebody'
import { Follow, Glide, view, type Spot, type View } from './follow'
import { easel as easelOf, shotOf, spots, type Frame, type Lens, type ShotKind } from './shot'
import { sites } from './sites'
import type { Thing } from './sites/site'
import { Sky } from './sky'
import { smokeMesh } from './smoke'
import { FACADE, useStrip, yawAt, type Lot } from './strip'
import { Raid, Theft, type Swarm } from './swarm'

/** the zone of things that are always in their own light */
const ALWAYS = ZONES - 1
/** seconds the first burst of light takes to cross a building */
const WAVE = 2
const REACH = 0.66

export interface Pose { eye: Vector3; look: Vector3; fov: number }
const pose = (): Pose => ({ eye: new Vector3(), look: new Vector3(), fov: 35 })
const ease = (t: number): number => t * t * (3 - 2 * t)
/** what the camera did in one picture: its view, where the street's camera was, and how long the picture took */
interface Seen { now: View; spot: Spot; dt: number }
const BOARD = new Vector3(), POST = new Vector3()
/** How far a lamp reaches while it comes on. A real one glows first and then gets bright, all within a quarter of a second, and how bright it is goes with the square of how far it reaches */
const comesOn = (t: number): number => Math.sqrt(ease(Math.min(1, t)))
/** How bright a lamp's road on the water is: the biggest ones (25 metres of light) throw all of it, every one half as big a little less, a window lamp thinner strokes. A lamp that is just going out gets small first, and its road with it */
const shine = (r: number): number => (r <= 0 ? 0 : Math.min(1, r / 2.5) * Math.min(1, Math.max(0.7, 1 + 0.085 * Math.log2(r / 24))))
/** Which road is this lamp's? A house that was built again has new lamps in the old places, those go on with the old roads. -1: it has none */
const roadOf = (of: (Burning | null)[], kept: Uint8Array, l: Burning): number => {
  for (let i = 0; i < of.length; i++) if (of[i] === l) return i
  for (let i = 0; i < of.length; i++) { const o = of[i]; if (o && !kept[i] && o.p[0] === l.p[0] && o.p[1] === l.p[1] && o.p[2] === l.p[2]) return i }
  return -1
}
/** Does a road already lie so close to this lamp that both would be one (whatever hangs over it)? */
const roadBy = (to: Vector4[], on: Float32Array, p: V3): boolean => { for (let i = 0; i < on.length; i++) if (on[i]! > 0 && Math.abs(to[i]!.x - p[0]) < 1.2 && Math.abs(to[i]!.z - p[2]) < 1.2) return true; return false }

/** On the stage there are two pictures: close to the two people while a program is written, and the whole answer once it's right (shot.ts). Something bigger than a floor (a building site) brings a camera of its own. */
export type Shot = { k: 'walk' } | { k: 'stage'; lot: number; climb: Climb; view?: ShotKind; lens?: (f: Frame) => Lens } | { k: 'pose'; pose: Pose }

interface Glow {
  /** 0 dark, 1 to 3 floors, 4 everything but the beacon, 5 all of it */
  level: number
  /** how high the light stands now, above the street */
  top: number
  /** when it was first lit; long ago for what was lit already */
  at: number
  /** 1 white hot at the edge, 0 calm */
  heat: number
  /** when somebody started to eat the light, and how long that takes */
  out?: number
  slow?: number
}
const TOPS = [0, H + 0.15, 2 * H + 0.15, 3 * H + 0.15, 4 * H + 0.2, 1e4] as const
/** higher than this over the ground of a house no board of an answer hangs, in metres */
const ROOFS = 12

class Place {
  group = new Group()
  body: Mesh | null = null
  /** everything of the building that is drawn as one piece: the old part, the painted part, the marks on it */
  parts: Mesh[] = []
  notes: Notes
  movers: Mover[] = []
  owner: Folk | null = null
  extras: [Folk, Extra][] = []
  gulls: Gulls | null = null
  /** the gull and the cat of the Radio Tower */
  animals: TowerAnimals | null = null
  /** the big thing on a building site (world/sites) */
  thing: Thing | null = null
  lift: Lift | null = null
  /** the letters of every sign on this place, which can be stolen */
  letters: Theft | null = null
  private dyn: RawShaderMaterial | null = null
  constructor(private w: World, readonly i: number, private b: Ready) { this.notes = b.notes }
  /** Everything goes up, one thing after the other, so that no picture has to wait for all of it. After the last one the world shows the place. */
  *up(): Generator<void, void> {
    const { w, i, b } = this, island = w.island, l = island.strip.lots[i]!, q = island.lots[i]!, ink = w.ink
    if (b.town) { this.body = new Mesh(geometry(b.town), w.solid); this.body.userData.s = l.s; this.group.add(this.body); this.parts.push(this.body) }
    if (w.paint) for (const [n, mat, order] of [[b.paint, w.paint.solid, 0], [b.marks, w.paint.marks, 3]] as const) {
      if (!n) continue; const m = new Mesh(geometry(n), mat); m.renderOrder = order; if (!order) m.userData.s = l.s; this.group.add(m); this.parts.push(m)
    }
    if (w.paint && b.notes.veils.length) { const v = veilMesh(b.notes.veils, w.paint.veil); v.renderOrder = 4; this.group.add(v) }
    yield
    const names = w.paint ? paintedNames(b.notes.words, ink.glyphs, w.paint.words) : nameMesh(b.notes.words, ink.glyphs, w.sheet); if (names) { this.group.add(names); this.letters = new Theft(names, i + 3) }
    yield
    if (b.notes.halos.length) { const h = haloMesh(b.notes.halos, ink.halo); h.renderOrder = 5; this.group.add(h) }
    if (b.notes.smoke.length) this.group.add(smokeMesh(b.notes.smoke, ink))
    if (q.kind === 'house') {
      const p = new Pen(new Sink()).at(l.s, FACADE, l.y); if (q.flip < 0) p.scale(-1, 1, 1)
      for (const m of frontOf(q.id).moves ?? []) {
        const v = new Mover(this.mat(), i, { pos: p.world(...m.at), yaw: yawAt(l.s) }, m.draw, m.move)
        v.group.scale.x = q.flip; this.movers.push(v); this.group.add(v.group)
      }
      yield
      if (q.id === '65-strings' && w.paint) { this.animals = new TowerAnimals(ink, [l.tx, 0, -l.tz, l.x + l.tz * FACADE, 0, 1, 0, l.y, l.tz, 0, l.tx, l.z - l.tx * FACADE], i); this.group.add(this.animals.mesh); yield }
      this.owner = w.person(cast.get(q.id)?.owner.look ?? { build: 'small', head: 'cap' }, numberOf(q.id, i)); this.owner.zone = i
    }
    const site = q.kind === 'site' && w.paint ? sites[q.id] : undefined
    if (site) { const m = site.make(w, l, i); this.thing = Symbol.iterator in m ? yield* m : m; this.group.add(this.thing.mesh); yield; this.owner = w.person(site.who, 11 + i * 3); this.owner.zone = i }
    const set = q.kind === 'set' ? island.sets?.[q.id] : undefined
    if (set) {
      const pos = (x: number, y: number, z: number): V3 => w.out(l, x, y, z)
      for (const m of set.moves ?? []) { const v = new Mover(this.mat(), i, { pos: pos(...m.at), yaw: yawAt(l.s) }, m.draw, m.move, (into, draw) => drawn(w, into, i, this.mat(), draw)); this.movers.push(v); this.group.add(v.group) }
      if (set.lift) this.lift = new Lift(w, l, set.lift, this)
      for (const one of set.people ?? []) { yield; const e = { ...one, at: [one.at[0], one.at[1], Math.min(one.at[2], BEHIND)] as V3 }, f = w.person(e.look, e.seed, e.colours, e.holds); f.zone = i; f.yaw = yawAt(l.s + e.at[0]) + (e.face ?? 0); this.extras.push([f, e]) }
      if (set.gulls?.length) { yield; const drawn = solids(b); this.gulls = w.gulls(l, set.gulls.map(([x, y, z]): V3 => { const h = under(drawn, pos(x, y, z)); return [x, h === null ? y : h - l.y, z] })); this.group.add(this.gulls.mesh) }
      for (const [f, e] of this.extras) w.stand(f, l, ...e.at) // (last, so nobody stands there before there is a street)
    }
  }
  dispose(): void { this.gulls?.dispose(); this.animals?.dispose(); this.thing?.dispose() }
  mat(): RawShaderMaterial {
    if (!this.dyn) { this.dyn = this.w.ink.worldMaterial(true); this.dyn.uniforms.uDynZone!.value = this.i }
    return this.dyn
  }
}

/** When nothing holds the platform any more, it comes down slower than a stone, because its rope still has to turn two wheels, and then its jaws bite: 1 g at the most, as in a real lift (docs/research/real/first-minutes.md). First it only slips a little and catches once more, so one sees what's coming. Metres per second, every second, and metres and seconds of the slip */
const DROP = 7, BITE = 9.8, SLIP = { deep: 0.14, holds: 0.5 }
/** A platform that takes you up while you stand on it, waits, and comes down for the next one. It's light that holds it: when that goes out up there, it falls, and whoever stands on it falls with it. */
export class Lift {
  readonly ledge: Ledge
  readonly group = new Group()
  y: number
  v = 0
  /** it has let go: how long it has been hanging in its last catch, and where that was */
  private slips: { from: number; still: number } | null = null
  /** 0 to 1: how much whoever stands on it bends their knees. A little while it falls, deep when it brakes */
  brace = 0
  /** somebody else decides: 'up', 'down', or nobody */
  order: 'up' | 'down' | 'stay' | null = null
  /** The other one of us rides it alone, over there: so high above the ground are their boots, and so high is the platform here (game/together.ts) */
  theirs: number | null = null
  private wait = 0
  private i: number
  constructor(private w: World, l: Lot, readonly way: { x0: number; x1: number; lo: number; hi: number; z: number; draw(p: Pen): void }, home: Place) {
    this.i = home.i
    this.y = way.lo; this.ledge = { id: `lift${home.i}`, x0: l.s + way.x0 + 0.1, x1: l.s + way.x1 - 0.1, y: l.y + way.lo, lit: false }
    drawn(w, this.group, home.i, home.mat(), p => way.draw(p))
    this.group.position.set(...w.out(l, (way.x0 + way.x1) / 2, way.lo, way.z)); this.group.rotation.y = yawAt(l.s); home.group.add(this.group)
    w.carry(home.i, this.ledge)
  }
  /** 0 at the bottom, 1 at the top */
  get high(): number { return (this.y - this.way.lo) / (this.way.hi - this.way.lo) }
  private shone = false
  /** it's on its way down with nobody holding it */
  get falls(): boolean { return !!this.slips }
  private fall(dt: number, s: { from: number; still: number }): void {
    const { lo } = this.way, left = this.y - lo, v = -this.v
    if (this.y > s.from - SLIP.deep) { this.v -= DROP * dt; this.y = Math.max(s.from - SLIP.deep, this.y + this.v * dt); if (this.y > s.from - SLIP.deep) return; this.v = 0 }
    if ((s.still += dt) < SLIP.holds) { this.brace = 0.4; return }
    const bites = left < (v * v) / (2 * BITE); this.brace = bites ? 0.9 : 0.45
    this.v = -(bites ? Math.sqrt(2 * BITE * left) : v + DROP * dt); this.y = Math.max(lo, this.y + this.v * dt)
    if (this.y < lo + 0.004) { this.y = lo; this.v = this.brace = 0; this.slips = null }
  }
  update(dt: number, on: Ledge | null, base: number): void {
    const { lo, hi } = this.way, here = on === this.ledge, light = this.w.level(this.i) > 0
    if (this.shone && !light && this.y > lo + 0.5) { this.slips = { from: this.y, still: 0 }; this.v = 0 }
    this.shone = light
    // down on the ground it carries everybody, like the street, and while it falls it takes along whoever stands on it
    this.ledge.lit = light || !!this.slips || this.y < lo + 0.01
    if (this.slips || this.theirs !== null) {
      if (this.slips) this.fall(dt, this.slips); else { const to = Math.max(lo, Math.min(hi, this.theirs!)); this.y += (to - this.y) * (1 - Math.exp(-14 * dt)); this.v = 0 }
      this.wait = 0; this.ledge.y = base + this.y; this.group.position.y = base + this.y; return
    }
    this.wait = here ? this.wait + dt : Math.max(0, this.wait - dt * 0.4)
    const go = !light ? 0 : this.order === 'stay' ? 0 : this.order === 'up' || (this.order !== 'down' && here && this.wait > 0.3) ? 1 : this.y > lo && (this.order === 'down' || this.wait <= 0) ? -1 : 0
    const left = go > 0 ? hi - this.y : this.y - lo, top = go > 0 ? 3.7 : 2.8, want = go * Math.min(top, Math.sqrt(Math.max(0, 2 * 3.2 * left)))
    this.v += Math.max(-5 * dt, Math.min(5 * dt, want - this.v)); this.y = Math.max(lo, Math.min(hi, this.y + this.v * dt))
    this.ledge.y = base + this.y; this.group.position.y = base + this.y
  }
}

export class World {
  readonly ink: Ink
  readonly scene = new Scene()
  readonly camera = new PerspectiveCamera(35, 1, 1, 1200)
  readonly solid: RawShaderMaterial
  readonly sheet: RawShaderMaterial
  readonly body = new Body()
  /** us. Which of the two we are can change (wear) */
  kid: Player
  island!: Island
  places: (Place | null)[] = []
  clock = 0
  /** what happened to the player's feet this frame */
  motions: Motion[] = []
  /** the pole goes up: something is about to be lit */
  raise = 0
  /** the story shows her something: her head turns there (game/feel.ts) */
  shows: V3 | null = null
  /** the room the page leaves for the picture while code is written (stage/plan.ts) */
  frame: Frame = { w: 1, h: 1, x0: 0, x1: 0.5, floor: 0.8, text: { x0: 0.5, y0: 0.3, x1: 1, y1: 0.6 } }

  private bones = new Bones()
  private folkMat: RawShaderMaterial
  /** everybody who is somewhere on this island right now */
  readonly folk: Folk[] = []
  private town = new Group()
  private sky: Sky
  private sea: Mesh
  private boats: Boats | null = null
  private spot: Mesh
  private kidMat: RawShaderMaterial
  private lampHalo: ReturnType<typeof haloMesh>
  /** what the great lamp of a house does when the flame lands in it, and the boats far out that see it */
  private nod: Nod
  fleet: Fleet | null = null
  /** the flame in our lantern, or out on the code */
  readonly glim: Glim
  /** the middle of the border of the light we carry, it doesn't swing with the lantern */
  private ring = new Ring()
  private lamp: Lamp = { wick: new Vector3(), up: new Vector3(0, 1, 0) }
  /** the small moths round our lantern and the street lamps (life/moth). moths.nearest(place) says which one is closest */
  readonly moths: LampMoths
  /** the one that sits down beside a wrong line on the sign */
  readonly perch: Perch
  private glows: Glow[] = []
  private answers = new Map<number, (Answer | null)[]>()
  private ledgeSets: Ledge[][] = []
  private terraces: Ledge[][] = []
  private near = new Map<number, Ledge[]>()
  private wave: { from: Vector3; at: number; lots: number[]; /** how far up it was lit before */ top: number } | null = null
  /** the building that is being worked on, or the last one that was. hushed: how far the others have turned their lamps down by now, 0 to 1. They never go out: whoever lit them would think something broke */
  private hush = -1; private hushed = 0; private busy = false
  /** places where everybody is frightened, and until when */
  private alarms = new Map<number, number>()
  readonly crumbs: Crumbs
  /** two arms of moths: the first takes what lies ahead (+s), the second what lies behind */
  /** the moths of the opening, and its two arms */
  readonly raid: Raid; readonly swarms: Swarm[]
  /** small fires without a face: what jumps from our lantern to a lamp and lights it. comets.throw(from, to) */
  readonly comets: Comets
  private cast: { at: number } | null = null
  moon = { az: -14, el: 8.5, size: 1 }
  /** the painted town: null as long as the old look is on */
  paint: { solid: RawShaderMaterial; marks: RawShaderMaterial; words: RawShaderMaterial; veil: RawShaderMaterial; own: OwnSheets } | null = null

  /** Turns the painted look on. Before `open`, because it decides how the houses are built. half: a quarter of the memory, for weak computers. */
  async usePaint(strips: Blob | string, half = false, night?: Blob | string): Promise<void> {
    const ink = this.ink, own = new OwnSheets(ink.gl, 6, half ? 2 : 1); ink.setPaint(await loadPaint(ink.gl, strips, half ? 2 : 1)); ink.setOwn(own)
    this.paint = { solid: ink.paintMaterial(), marks: ink.paintMaterial({ mark: true }), words: ink.paintMaterial({ mark: true, words: true }), veil: veilMaterial(ink.shared), own }; ink.painted = true; ink.shared.uDusk!.value = 1; ink.shared.uTown!.value = 0.07 // an evening: the lamps do the work
    if (night) try { ink.ink.tNight!.value = await loadNight(night); (ink.ink.uBelt!.value as Vector4).w = 1; this.sky.group.visible = false; this.sea.material = ink.paintSea; this.sea.geometry = seaGeometry() } catch (e) { console.warn('no painted night, the old sky stays:', e) }
    const glow = this.lampHalo.geometry.getAttribute('aH'); for (let q = 0; q < 4; q++) glow.setXY(q, 2.3, 1.4) // and ours is the brightest: its glow hangs in the air for two metres round it
  }

  constructor(canvas: HTMLCanvasElement) {
    const ink = (this.ink = new Ink(canvas)), less = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)'); if (less) { this.follow.calm = less.matches; less.addEventListener('change', () => { this.follow.calm = less.matches }) }
    this.solid = ink.worldMaterial(); this.solid.side = FrontSide
    this.sheet = ink.worldMaterial(); this.sheet.side = DoubleSide
    this.scene.add(this.town)
    this.sky = new Sky(this.sheet); this.scene.add(this.sky.group)
    this.sea = new Mesh(new PlaneGeometry(2400, 2400, 1, 1).rotateX(-Math.PI / 2), ink.sea); this.sea.frustumCulled = false; this.sea.renderOrder = 70; this.scene.add(this.sea)
    this.kidMat = ink.worldMaterial(true)
    this.folkMat = ink.worldMaterial(true, this.bones.tex)
    this.kid = new Player(ink, 'match'); this.scene.add(this.kid.group)
    this.glim = new Glim(ink); this.scene.add(this.glim.group)
    this.spot = shade(this.kidMat, 0.34); this.scene.add(this.spot)
    const h: Halo = { p: [0, 0, 0], zone: 99, size: 1.12, power: 1.15, tint: 0 }
    this.lampHalo = haloMesh([h], ink.halo); this.lampHalo.renderOrder = 5; this.scene.add(this.lampHalo)
    this.moths = new LampMoths(ink); this.scene.add(this.moths.mesh); this.perch = new Perch(ink); this.scene.add(this.perch.mesh)
    this.crumbs = new Crumbs(); this.scene.add(this.crumbs.mesh); this.nod = new Nod(ink)
    this.raid = new Raid(ink); this.swarms = this.raid.arms; this.scene.add(this.raid.mesh)
    this.comets = new Comets(ink); this.scene.add(this.comets.group)
    ink.zones[ALWAYS]!.set(0, 0, 0, 1e6)
  }

  // ---------------------------------------------------------------- the island
  open(island: Island): void {
    this.island = island; useStrip(island.strip)
    for (const o of [...this.town.children]) o.removeFromParent()
    for (const f of this.folk) f.dispose(); this.folk.length = 0
    for (const p of [...this.places, this.rising?.p]) p?.dispose(); this.rising = null; this.raiser = null // (what was begun belongs to the island we leave)
    this.places = island.lots.map(() => null); this.answers.clear(); this.near.clear(); this.wave = null
    this.glows = island.lots.map(() => ({ level: 0, top: 0, at: 0, heat: 0 }))
    const lots = island.strip.lots
    lots.forEach((l, i) => {
      this.ink.zones[i]!.set(...this.doorOf(l, island.lots[i]!.flip), -1); this.ink.spans[i]!.set(l.s0, l.s1, 1e4, 0)
    })
    for (let i = lots.length; i < ALWAYS; i++) { this.ink.zones[i]!.set(0, -999, 0, -1); this.ink.spans[i]!.set(-1e5, -1e5, 1e4, 0) }
    this.lines.length = this.ropes.length = this.walls.length = 0
    this.ledgeSets = lots.map((l, i) => {
      const out: Ledge[] = [{ id: `s${i}`, x0: l.s0, x1: l.s1, y: l.y, stone: true, lit: true }], n = lots[i + 1]
      if (n) {
        const [a, b] = island.strip.flight(l, n)
        out[0]!.x1 = a; out.push({ id: `f${i}`, x0: a, x1: b, y: l.y, y1: n.y, stone: true, lit: true }, { id: `e${i}`, x0: b, x1: n.s0 + 0.1, y: n.y, stone: true, lit: true })
      }
      const set = island.lots[i]!.kind === 'set' ? island.sets?.[island.lots[i]!.id] : undefined
      set?.ledges?.forEach((q, n) => out.push({ id: `k${i}.${n}`, x0: l.s + q.x0, x1: l.s + q.x1, y: l.y + q.y, y1: q.y1 === undefined ? undefined : l.y + q.y1, lit: false, bounce: q.bounce }))
      if (set?.wall !== undefined) this.walls.push({ s: l.s + set.wall, lot: i, ...(set.shut && { shut: set.shut }) })
      set?.lines?.forEach((q, n) => this.lines.push({ id: `l${i}.${n}`, x0: l.s + q.from[0], y0: l.y + q.from[1], x1: l.s + q.to[0], y1: l.y + q.to[1], lit: false }))
      return out
    })
    this.terraces = lots.map((l, i) => {
      const q = island.lots[i]!
      return q.kind !== 'house' ? [] : [LOW, HIGH, ROOF, PERCH].map((t, n) => { const s = spanOf(t, q.flip), round = t === ROOF ? 0.2 : 0 /* the ledge up there is worn round at its ends */; return { id: `t${i}.${n}`, x0: l.s + s.x0 + round, x1: l.s + s.x1 - round, y: l.y + s.y, lit: false } })
    })
    this.ink.shared.uSide!.value = island.strip.side; this.ink.shared.uRound!.value = (island.strip.plan.from + island.strip.plan.to) / 2
    const q = island.strip.frame(34); sea.open(q.tz * 0.9 + q.tx * 0.44, q.tz * 0.44 - q.tx * 0.9, island.shore, [island.strip.angleAt(0), island.strip.side, island.strip.angleAt(0) * island.strip.side - island.strip.angleAt(island.strip.max) * island.strip.side]) // near a shore every wave turns towards it: they run into the quay wall, a little along it
    this.boats?.gone(); this.boats = new Boats(this); this.fleet?.dispose(); this.fleet = new Fleet(this); this.scene.add(this.fleet.mesh)
    const inks = this.ink.ink.uSkyInk!.value as { set(h: string): { convertLinearToSRGB(): void } }[]
    island.sky.forEach((h, i) => inks[i]!.set(h).convertLinearToSRGB())
    this.title?.dispose(); if (island.id === 'saltwick' && this.paint) this.title = new Title(this, brought('title'))
    this.ink.freshShadows()
  }
  /** Where the moon hangs for somebody looking from a pose, so far away from them. */
  moonFrom(p: Pose, far: number): Vector3 {
    const m = this.moon, turn = Math.atan2(p.eye.x - p.look.x, p.eye.z - p.look.z) - (m.az * Math.PI) / 180, el = (m.el * Math.PI) / 180
    return new Vector3(p.eye.x - Math.sin(turn) * Math.cos(el) * far, p.eye.y + Math.sin(el) * far, p.eye.z - Math.cos(turn) * Math.cos(el) * far)
  }
  /** Somebody new in town. They stand where `at` says until told otherwise. */
  person(look: OwnerLook, seed: number, colours?: Partial<Colours>, holds?: Holds): Folk { const f = new Folk(this.ink, this.bones, this.folkMat, look, seed, colours, holds); this.folk.push(f); this.scene.add(f.mesh); return f }
  /** puts somebody down, in the metres of a place */
  stand(f: Folk, l: Lot, x: number, y: number, z: number): void { f.at.set(...this.out(l, x, y, z)); f.along = l.s + x; f.out = z }
  goodbye(f: Folk): void { const i = this.folk.indexOf(f); if (i >= 0) this.folk.splice(i, 1); f.dispose() }
/** Gulls that live on this lot, at places given in its own metres. They fly along the street, so they get to know how it bends. */
  gulls(l: Lot, homes: V3[]): Gulls { const strip = this.island.strip; return new Gulls(this.ink, homes.map(([x, y, z]) => ({ along: l.s + x, high: l.y + y, front: z })), (s, y, z) => { const f = strip.frame(s), r = FACADE - z; return new Vector3(f.x + f.tz * r, y, f.z - f.tx * r) }, l.i) }
  /** Something else to stand on, lit along with its place. */
  carry(i: number, l: Ledge): void { l.lit = !!l.stone || (this.glows[i]!.level > 0 && l.y < this.lot(i).y + TOPS[this.glows[i]!.level]!); this.ledgeSets[i]!.push(l); this.near.clear() }
  private doorOf(l: Lot, flip: number): V3 { return this.out(l, DOOR * flip, 1.4, 0.6) }
  /** A point given in a building's own metres. */
  out(l: Lot, x: number, y: number, z: number): V3 { const r = FACADE - z; return [l.x + l.tx * x + l.tz * r, l.y + y, l.z + l.tz * x - l.tx * r] }
  lot(i: number): Lot { return this.island.strip.lots[i]! }

  private raiser: Raiser | null = null
  private get half(): Raiser { return (this.raiser ??= new Raiser(this.island, !!this.paint)) }
  /** the place that is being put up right now, a piece in every picture */
  private rising: { p: Place; on: Generator<void, void> } | null = null
  /** Build one place now if it isn't there yet. True when something was built. */
  raiseLot(i: number): boolean {
    if (i < 0 || i >= this.places.length || this.places[i]) return false
    useStrip(this.island.strip)
    let r = this.rising; if (r?.p.i === i) this.rising = null; else { const p = new Place(this, i, this.half.all(i)); r = { p, on: p.up() } }
    while (!r.on.next().done); this.arrive(r.p); return true
  }
  private arrive(p: Place): void {
    const i = p.i, s = this.lot(i).s; this.places[i] = p; this.town.add(p.group); if (Math.abs(s - this.body.x) < 60) this.ink.freshShadows() // (the shadows round her don't reach further)
    for (const q of p.notes.platforms) this.carry(i, { id: `x${i}.${this.ledgeSets[i]!.length}`, x0: q.s0, x1: q.s1, y: q.y, lit: false, r: q.r, beside: q.beside, bounce: q.kind === 'awning' ? 4 : undefined })
    this.near.clear(); for (const j of [i - 1, i, i + 1]) if (this.places[j]) this.ledgeSets[j] = this.ledgeSets[j]!.filter(l => l.stone || l.bounce || l.id.startsWith('lift') || this.trim(l)); this.near.clear()
  }
  /**
   * The next place that is missing goes up, long before anybody can see it: the street bends away, so from the pavement one sees the neighbour and no
   * further. The big work happens beside the game (raise.ts), here only what's left goes up: one piece in a picture, two if they are small. What lies ahead
   * of her comes before what lies behind. True when one was finished.
   */
  buildSome(s: number, dir = 1): boolean {
    const r = this.rising; if (r) { useStrip(this.island.strip); for (const end = performance.now() + 2; ;) { if (r.on.next().done) { this.rising = null; this.arrive(r.p); return true } if (performance.now() > end) return false } }
    const at = this.island.strip.lotAt(s).i, late = (i: number): number => { const d = (i - at) * dir; return d >= 0 ? d : d === -1 ? 1.5 : 1.5 - d }, missing: number[] = []; this.places.forEach((p, i) => { if (!p) missing.push(i) }); if (!missing.length) return false
    missing.sort((a, b) => late(a) - late(b)); const far = Math.abs(missing[0]! - at), got = this.half.next(missing, far <= 1 ? 16 : far === 2 ? 9 : far === 3 ? 6 : 4)
    if (got) { const p = new Place(this, got[0], got[1]); this.rising = { p, on: p.up() } }
    return false
  }

  // ---------------------------------------------------------------- light
  level(i: number): number { return this.glows[i]?.level ?? 0 }
  /** Light a place up to a level. Fresh light spreads and glows, light that was always there is just there. */
  light(i: number, level: number, fresh = true): void {
    const g = this.glows[i]!, was = g.level
    g.level = level
    if (!fresh) { g.at = -99; g.top = TOPS[level]!; g.heat = 0 }
    else if (!was) { g.at = this.clock; g.top = 0; g.heat = 1 } else if (level > was) g.heat = 1
    const t = this.terraces[i]!; t.forEach((l, n) => { l.lit = level > n })
    for (const l of this.ledgeSets[i]!) if (!l.stone) l.lit = l.y < this.lot(i).y + TOPS[level]!
    for (const l of this.lines) if (l.id.startsWith(`l${i}.`)) l.lit = level > 0
    this.near.clear()
  }
  /** Everything of one place goes dark. */
  douse(i: number): void { const g = this.glows[i]!; g.level = 0; g.top = 0; g.at = 0; for (const l of [...this.terraces[i]!, ...this.ledgeSets[i]!]) if (!l.stone) l.lit = false; for (const l of this.lines) if (l.id.startsWith(`l${i}.`)) l.lit = false; this.near.clear() }
  /** Something eats the light of a place: it shrinks to nothing round the door. */
  snuff(i: number, seconds = 0.6): void { const g = this.glows[i]!; if (!g.level || g.out !== undefined) return; g.out = this.clock; g.slow = seconds }
  /** Everybody here jumps, and the letters of the signs go up into the air. They come home as soon as the moths are gone (update), because without its name nobody finds a house. */
  alarm(i: number, seconds = 1.5): void { this.alarms.set(i, this.clock + seconds); this.places[i]?.letters?.take() }
  /** The great wave from a beacon: it lights this place to the top and wakes up everything it passes. */
  beacon(i: number, also: number[] = []): void {
    const l = this.lot(i), from = new Vector3(...this.out(l, BEACON.x, BEACON.y, -0.4))
    this.wave = { from, at: this.clock, lots: [i, ...also], top: this.glows[i]!.top }
    // the flame hits it: it nods away from there, and the dust of all the dark years comes down
    const f = footOf(this.island.lots[i]!.id), at = this.out(l, 0, f.y, f.z), way = this.body.x > l.s ? -1 : 1
    this.nod.hit(at, way, l.tx, l.tz, f.sprung); if (this.paint) this.crumbs.dust(P0.set(at[0], at[1] + (f.sprung ? 0.95 : 0.7), at[2]), P1.set(l.tx, 0, l.tz), 0.45, f.sprung ? 34 : 20)
    this.light(i, 5, false); this.busy = false
    for (const j of also) this.light(j, 5, false)
  }
  /** While one building is being worked on the others lower their voices. */
  quiet(i: number): void { this.busy = i >= 0; if (i >= 0) this.hush = i }

  answer(i: number, n: Climb): Answer {
    let all = this.answers.get(i)
    if (!all) this.answers.set(i, (all = Array.from({ length: CLIMBS }, () => null)))
    if (!all[n]) { all[n] = new Answer(this, i, n, this.sheet, this.ink.glyphs); this.scene.add(all[n]!.group) }
    return all[n]!
  }
  /** The sign with the code on it, while somebody works on a program (null otherwise), where it hangs, and the answer that hangs small under it. */
  sign: Sign | null = null
  /** The name of the game on its towers behind the first houses of the quay (title.ts). It hangs so high that its roads of light on the water lie under every picture. */
  title: Title | null = null
  /** Papers on a rope in front of us, while there are any (hung.ts): our flame stands in front of them then. */
  hung: { readonly board: Vector3; readonly open: boolean; drop(): Promise<void>; raise(after?: number): void } | null = null
  easel: Easel | null = null
  private says: Answer | null = null
  hang(face: Face | null, answer: Answer | null = null): Sign | null {
    const was = this.sign; this.sign = face && this.paint ? new Sign(this, face, was && this.easel && this.easel.up < 1 ? was : null) : null; was?.dispose()
    if (!this.sign) answer = null
    if (this.says !== answer) this.says?.hang(null)
    this.says = answer; return this.sign
  }
  /** How far out the front of a building comes at this spot, in metres from its wall, or null when there is nothing to hold on to (or something sticks out too far). */
  wall(i: number, x: number, y: number): number | null {
    const l = this.lot(i), p = this.places[i], at = this.out(l, x, y, 3), to = this.out(l, x, y, 2)
    if (!p) return null
    RAY.set(P0.set(...at), P1.set(to[0] - at[0], to[1] - at[1], to[2] - at[2]).normalize()); RAY.far = 4.2
    let near = 99; for (const m of p.parts) if (!m.renderOrder) near = Math.min(near, RAY.intersectObject(m, false)[0]?.distance ?? 99)
    return near > 4 || near < 2.25 ? null : 3 - near
  }
  /** Answers changed shape: the feet have to be told. */
  settle(): void { this.near.clear() }

  /** The lantern goes up, a small fire leaves it and jumps to where the light belongs, and then it happens. */
  kindle(to: V3, then: () => void): void { if (this.cast) return; this.cast = { at: this.clock }; void this.comets.throw(() => this.kid.light, new Vector3(...to), { high: 0.24, lift: 0.26, wait: 0.26 }).then(then) }

  // ---------------------------------------------------------------- the ground under the feet
  readonly ropes: Rope[] = []
  readonly lines: Line[] = []
  /** what stands in the way while it is lit, and is only an outline when it isn't */
  private walls: { s: number; lot: number; shut?(): boolean }[] = []
  readonly ground: Ground = {
    min: 0.4, max: 1e6,
    ledges: x => {
      const i = this.island.strip.lotAt(x).i
      let list = this.near.get(i)
      if (!list) { list = [i - 1, i, i + 1].flatMap(j => (j < 0 || j >= this.places.length ? [] : [...this.ledgeSets[j]!, ...this.terraces[j]!, ...(this.answers.get(j) ?? []).flatMap(a => a?.ledges ?? [])])); this.near.set(i, list) }
      return list
    },
    ropes: (x, reach) => this.ropes.filter(r => Math.abs(r.x - x) < reach + 1),
    lines: (x, reach) => this.lines.filter(l => Math.abs(l.x0 - x) < reach + 2),
  }

  // ---------------------------------------------------------------- camera
  shot: Shot = { k: 'walk' }
  readonly now = pose()
  /** the camera in the street, and what's still left of the view before (follow.ts) */
  readonly follow = new Follow(s => this.island.strip.smoothY(s)); private glide = new Glide()
  private goal = view(); private stood = view(); private stoodFor: Shot | null = null; private cut = true
  private trail: Seen[] = Array.from({ length: 3 }, () => ({ now: view(), spot: { s: 0, lift: 0, back: 0, near: 0 }, dt: 0 })); private rest: [View, View, View] = [view(), view(), view()]
  private since = 99; private length = 1
  /** draws every so many frames; a test that only presses keys asks for fewer, a player always gets all of them */
  every = 1; private drawn = 0
  /** Somebody else who belongs in the picture while we walk: metres along the street and metres above the sea. The camera leans over, and steps back if it has to, until both are in it. */
  get also(): { s: number; y: number } | null { return this.follow.also }
  set also(who: { s: number; y: number } | null) { this.follow.also = who }
  /** Somebody is wanted on another floor of their house. true: they are on their way (game/doorstep.ts) */
  climbs: ((i: number, climb: Climb) => boolean) | null = null
  /** which light they need next, where two of us play and one is ahead: they wait for the one who sits here. Without it, for the first one that is dark */
  waits: ((i: number) => Climb) | null = null
  /** 0 to 1: the camera in the street comes closer, because two of them have something to do with each other */
  get closer(): number { return this.follow.closer }
  set closer(k: number) { this.follow.closer = k }
  /** owners who are doing something else right now. Whoever leads them moves them as well (game/guide.ts) */
  readonly led = new Set<Folk>()
  /** a hoist one of them stands on, so that it carries them */
  rider: Ledge | null = null
  /** where the second player's feet are: a hoist goes up for them as well */
  guest: { x: number; y: number; vx: number; feet: V3; lamp: V3; runs: boolean } | null = null
  /** a small paper that hangs in the picture for a few seconds while somebody writes (together.ts), on the page: nobody's words go there */
  slip: { x0: number; y0: number; x1: number; y1: number } | null = null
  /** the hoists of one house */
  rides(i: number): { ledge: Ledge; y0: number; y1: number }[] { return (this.answers.get(i) ?? []).flatMap(a => (a as unknown as { rides: { ledge: Ledge; y0: number; y1: number }[] } | null)?.rides ?? []) }
  go(shot: Shot, seconds = 0.95): void { this.shot = shot; this.since = 0; this.length = Math.max(0.001, seconds); if (this.follow.calm && seconds > 0.3) { fade(this.ink.gl.domElement); seconds = 0 } this.onward(seconds) }
  /** Stand somewhere at once. */
  put(s: number, y = this.island.strip.ground(s)): void { this.body.put(s, y); this.follow.put(this.body); for (const q of this.trail) this.follow.at(1, q.spot); this.since = 99; this.cut = true }

  /** The camera's goal is somewhere else from now on. It goes on as fast as it was, and what's missing runs out in so many seconds. */
  private onward(seconds: number): void {
    this.cut = seconds < 0.02; this.stoodFor = null
    this.trail.forEach((q, k) => { const g = this.seen(this.shot, q.spot, this.rest[k]!); for (let i = 0; i < 7; i++) g[i] = q.now[i]! - g[i]! })
    this.glide.start(this.rest, [this.trail[0]!.dt, this.trail[1]!.dt], seconds)
  }
  private step = (dt: number): void => this.follow.tick(dt, this.body, this.ground)
  private aim(dt: number): void {
    const f = this.follow; f.dist = this.rig.dist; f.aim = this.rig.aim; f.aspect = this.camera.aspect
    if (this.shot.k !== 'walk' && this.stoodFor === this.shot) { // a program's picture can get another size while we look at it. Then the camera goes there, it isn't just there
      const g = this.seen(this.shot, this.trail[0]!.spot, this.goal); let off = 0; for (let i = 0; i < 7; i++) off = Math.max(off, Math.abs(g[i]! - this.stood[i]!)); if (off > 0.01) this.onward(Math.max(0.6, this.length - this.since))
    }
    const q = dt > 0 ? this.trail.pop()! : this.trail[0]!; if (dt > 0) { this.trail.unshift(q); q.dt = dt }
    const g = this.seen(this.shot, f.at(this.body.between, q.spot), this.goal), v = q.now
    this.stood.set(g); this.stoodFor = this.shot; v.set(g); if (!this.cut) this.glide.add(dt, v)
    if (this.cut) { this.cut = false; for (const o of this.trail) if (o !== q) { o.now.set(v); Object.assign(o.spot, q.spot); o.dt = dt } }
    this.since += dt
    const n = this.now, c = this.camera; n.eye.set(v[0]!, v[1]!, v[2]!); n.look.set(v[3]!, v[4]!, v[5]!); n.fov = v[6]!
    c.fov = n.fov; c.position.copy(n.eye); c.up.set(0, 1, 0); c.lookAt(n.look); c.updateProjectionMatrix(); c.updateMatrixWorld()
  }
  /** One view as numbers. In the street it depends on where the street's camera is. */
  private seen(shot: Shot, q: Spot, out: View): View {
    if (shot.k === 'walk') {
      const st = this.island.strip, a = st.angleAt(q.s), R = st.radiusAt(q.s), y = st.smoothY(q.s) + q.lift, r = this.rig, near = 1 - 0.34 * q.near, far = R + st.side * (r.dist * near + q.back) * Math.max(1, 1.45 / Math.max(0.6, this.camera.aspect))
      out[0] = far * Math.cos(a); out[1] = y + r.up * near; out[2] = far * Math.sin(a); out[3] = R * Math.cos(a); out[4] = y + r.aim * near; out[5] = R * Math.sin(a); out[6] = 35
    } else if (shot.k === 'stage') { const l = this.lot(shot.lot), v = this.lensOf(shot).view; out.set(this.out(l, ...v.eye), 0); out.set(this.out(l, ...v.look), 3); out[6] = v.fov }
    else { const { eye: e, look: k, fov } = shot.pose; out[0] = e.x; out[1] = e.y; out[2] = e.z; out[3] = k.x; out[4] = k.y; out[5] = k.z; out[6] = fov }
    return out
  }
  rig = { dist: 21, up: 5.4, aim: 4.5 }
  /** One of the two pictures of a program, as the numbers of the page want it. */
  private lensOf(s: Shot & { k: 'stage' }): Lens { return s.lens ? s.lens(this.frame) : shotOf(s.view ?? 'close', s.climb, this.island.lots[s.lot]!.flip, this.frame) }
  /** 0: the sign hangs there. 1: it's just above the close picture. From there it goes on up until no picture shows it any more */
  private hoist = { now: GONE, to: 1 }
  /** The sign or the camera is on its way. */
  get moving(): boolean { return this.since < this.length || (this.hoist.to ? !!this.easel && this.hoist.now < GONE : this.hoist.now > 0) }
  /** Bring the sign down in front of the camera, or haul it up again. */
  haul(up: boolean): void { this.hoist.to = up ? 1 : 0 }
  private rigging(dt: number): void {
    const h = this.hoist, s = this.shot
    h.now = h.to ? Math.min(GONE, h.now + dt / 0.55) : Math.min(1, h.now) // (it comes down once its wood is there: that's drawn beside the game, so nothing stops for it)
    if (!h.to && this.sign?.built !== false) h.now = Math.max(0, h.now - dt / 0.7)
    if (s.k === 'stage') { const l = this.lot(s.lot), e = easelOf(this.lensOf({ ...s, view: undefined }), this.frame); this.easel = { at: this.out(l, ...e.at), yaw: yawAt(l.s) + e.turn, m: e.m, up: 1 } }
    if (this.easel) this.easel.up = h.to ? h.now * h.now : 1 - ease(1 - h.now)
    if (s.k !== 'stage' && h.now >= GONE) this.easel = null
    if (!this.sign) return
    this.sign.group.visible = !!this.easel && h.now < GONE
    if (this.easel) { this.sign.place(this.easel, dt); this.says?.hang(this.sign.peg) }
  }
  project(p: V3): { x: number; y: number } {
    const v = P0.set(...p).project(this.camera)
    return { x: (v.x * 0.5 + 0.5) * this.ink.width, y: (0.5 - v.y * 0.5) * this.ink.height }
  }

  /** The Match with the short cape or the Drop with the long cloak: two who play together are never the same one. */
  wear(who: Who): void {
    const was = this.kid; if (was.who === who) return
    this.kid = new Player(this.ink, who); this.kid.group.position.copy(was.group.position); this.scene.add(this.kid.group); was.dispose()
  }

  /** The board under somebody whose own game only tells us where their feet are. Their hoist is a little ahead of ours. null: they stand on the street */
  board(p: { x: number; y: number }): Ledge | null {
    let best: Ledge | null = null, far = p.y - this.island.strip.ground(p.x) < 0.3 ? 0 : 0.9
    for (const l of this.ground.ledges(p.x, 1)) { const off = Math.abs(topAt(l, p.x) - p.y); if ((l.lit || l.stone) && p.x > l.x0 && p.x < l.x1 && off < far) { best = l; far = off } }
    return best
  }

  // ---------------------------------------------------------------- one frame
  private lane = 0.9
  /** How deep in the street she is right now: 0.9 out on the pavement and in front of wood, 1.6 close to the wall. The other laptop draws her there (game/friend.ts) */
  get deep(): number { return this.lane }
  /** Is there a ledge, a board of an answer, a turret or the name of a shop between her knees and the tip of her hood? Then she goes by in front of it: nobody walks through wood, and no beam ever hides her face. only: just ledges count, no walls and no boards */
  private between(x: number, y: number, only = false): boolean {
    const i = this.island.strip.lotAt(x).i; if (!only) for (let j = i - 1; j <= i + 1; j++) for (const b of this.places[j]?.notes.bars ?? []) if (x > b.x0 - 0.42 && x < b.x1 + 0.42 && b.y1 > y + 0.12 && b.y0 < y + 1.42) return true
    for (const l of this.ground.ledges(x, 1)) { if (l.stone || (l.r ?? 0) > FACADE || x < l.x0 - 0.42 || x > l.x1 + 0.42) continue; const top = topAt(l, x); if (top > y + (l.lit ? KERB + 0.01 : 0.12) && top - (l.thick ?? 0.36) < y + 1.42) return true } // (what's no higher than a kerb she just steps on to, and what lies behind the front of a house, like the beam of the scales, is behind her head)
    return false
  }
  /** A door that stands open across the pavement (world/sites): one walks round it, so nobody goes through it. How far from the line of the road that leaves. */
  private round(x: number): number { const q = this.island.strip.lotAt(x), z = this.places[q.i]?.thing?.aside?.(x - q.s) ?? 0; return z ? FACADE - z : Infinity }
  /** Where a higher ledge stands over one she'd go by in front of it, and there the lower one isn't: it holds as far as there's room for her on it. False: nowhere. Over the top floor no board hangs any more, so up there a wall behind her takes nothing away, and she stays right on it (she fell six metres through the ledge round the turret of the Ferry Office) */
  private trim(l: Ledge): boolean {
    if (l.y - this.lot(this.island.strip.lotAt(l.x0).i).y > ROOFS) l.clear = true
    let a = 0, b = -1, from = -1; const n = Math.max(1, Math.round((l.x1 - l.x0) / 0.05)), at = (i: number): number => l.x0 + ((l.x1 - l.x0) * i) / n
    for (let i = 0; i <= n + 1; i++) { const free = i <= n && ![-TOES, 0, TOES].some(d => this.between(at(i) + d, topAt(l, at(i)), l.clear)); if (free && from < 0) from = i; if (!free && from >= 0) { if (i - 1 - from > b - a) { a = from; b = i - 1 } from = -1 } }
    if (b < a) return false
    const [x0, x1, y, y1] = [at(a), at(b), topAt(l, at(a)), topAt(l, at(b))]; l.x0 = x0; l.x1 = x1; if (l.y1 !== undefined) { l.y = y; l.y1 = y1 } return true
  }
  /** What she comes down on, if that's less than so many seconds away: how high it is, and whether it's the street */
  private lands(soon: number): { y: number; on: Ledge } | null { const q = this.body.soon(soon, this.ground); return q.on ? { y: q.y, on: q.on } : null }
  /** gulls went up this frame */
  scared = false
  update(dt: number, keys: Keys): Motion[] {
    this.clock += dt
    const strip = useStrip(this.island.strip), body = this.body, ink = this.ink
    this.ground.max = strip.max - 0.4
    for (const q of this.walls) if ((q.shut ? q.shut() : this.level(q.lot) > 0) && body.x < q.s + 0.1) this.ground.max = Math.min(this.ground.max, q.s)
    this.scared = false
    let ride: Lift | null = null
    for (const p of this.places) if (p?.lift) { p.lift.update(dt, body.on, this.lot(p.i).y); if (body.on === p.lift.ledge) ride = p.lift }
    this.motions = body.move(dt, keys, this.ground, this.step)
    const feet = [body.on, this.rider, this.guest && this.board(this.guest)]
    for (const all of this.answers.values()) for (const a of all) a?.update(dt, feet)
    const b = body.drawn(), i = strip.lotAt(b.x).i
    // on the pavement you walk out in the street, on anything else close to the wall
    // a moment before she's there she knows what she comes down on. In depth she goes back to the ledges of the houses only for one of those, and forward again for the street. Straight up and down she stays in front of whatever stands there
    const hangs = !!(body.rope || body.line), next = body.on || hangs ? null : this.lands(0.4)
    const lane = Math.min(this.between(b.x, b.y, (body.on ?? next?.on)?.clear) ? 0.9 : body.on ? depthOf(body.on) : hangs ? (b.y - strip.ground(b.x) > 1.4 ? 1.6 : this.lane) : next ? depthOf(next.on) : this.lane, this.round(b.x))
    this.lane += (lane - this.lane) * (1 - Math.exp(-9 * dt))
    const f = strip.frame(b.x), yaw = yawAt(b.x), k = this.kid
    k.group.position.set(f.x + f.tz * this.lane, b.y, f.z - f.tx * this.lane)
    this.kidMat.uniforms.uDynZone!.value = i
    k.update(dt, this.clock, { v: body.vx, vy: body.vy, air: !body.on, rope: !!body.rope, line: !!body.line, dir: body.face, raise: Math.max(this.raise, this.cast ? 1 : 0, this.glim.raise), brace: ride?.brace, yaw, wind: BREEZE * gust(b.x, this.clock), room: body.face > 0 ? this.ground.max - b.x : b.x - this.ground.min + 0.4, ground: body.on?.stone ? d => strip.tread(b.x + d) : undefined, floor: body.on ? body.y : next ? this.lands(0.2)?.y : undefined }); body.stride = (k.phase * 2) % 1
    if (this.cast && this.clock - this.cast.at > 1.1) this.cast = null
    // the spot of shade falls on whatever is under the feet
    let under = body.on ? Math.max(strip.ground(b.x), topAt(body.on, b.x)) : strip.ground(b.x)
    for (const l of this.ground.ledges(b.x, 1)) if ((l.lit || l.stone) && b.x > l.x0 && b.x < l.x1) { const y = topAt(l, b.x); if (y <= b.y + 0.05 && y > under) under = y }
    const deep = under > strip.ground(b.x) + 0.3 ? Math.max(this.lane, 1.42) : this.lane; this.spot.position.set(f.x + f.tz * deep, under, f.z - f.tx * deep); this.spot.rotation.y = yaw; this.spot.scale.setScalar(Math.max(0.35, 1 - (b.y - under) * 0.16))

    this.aim(dt); this.rigging(dt)
    // the flame sits in the lantern or is out on the code: from here on `light` is where it is
    this.glim.update(dt, { camera: this.camera, lamp: wickOf(k.lamp, this.lamp), board: this.easel ? BOARD.set(...this.easel.at) : this.hung?.open ? this.hung.board : null, post: this.easel && this.sign ? POST.set(...this.sign.post) : null, wide: ink.width, high: ink.height, goes: Math.sign(body.vx) * Math.min(1, Math.abs(body.vx) / 3), see: this.heed() }); { const { x, y, z } = this.glim.light; if (Number.isFinite(x + y + z)) k.light.copy(this.glim.light) } /* (whoever looks at a light that is nowhere would never turn round again: people.ts) */ k.pane = this.glim.pane
    this.comets.update(dt, this.camera)
    this.boats?.update(dt); this.nod.update(dt); this.fleet?.update(dt)
    this.lights(dt)
    this.show(dt)
    this.crowd(dt)
    if (this.paint) this.passing(under)

    const cam = this.camera, look = this.now.look
    RIGHT.set(f.tx, 0, f.tz); OUT.set(-f.tz, 0, f.tx)
    HEAD.set(k.group.position.x, b.y + 1.12, k.group.position.z)
    this.perch.update(dt, this.sign && this.easel && this.easel.up < 0.9 ? this.sign.board : null)
    this.moths.update(dt, { lantern: k.group.visible ? this.gather(dt) : null, face: HEAD, wall: P0.set(f.x + f.tz * FACADE, 0, f.z - f.tx * FACADE), out: OUT, ground: under, eye: cam.position, dots: this.ink.height / 2 / Math.tan((cam.fov * Math.PI) / 360), calm: this.shot.k === 'stage' ? 1 : 0, nook: this.nook(), lamps: this.places.flatMap(p => p ? p.notes.halos.flatMap((h, n) => h.power > 0.85 && h.size > 0.6 && h.size < 1.6 && this.past(h.zone, h.p) > 0.5 ? [{ id: `${p.i}.${n}`, p: { x: h.p[0], y: h.p[1], z: h.p[2] } }] : []) : []) })
    this.dust(under)
    this.crumbs.update(dt, RIGHT, UP)
    LEFT.set(1, 0, 0).applyQuaternion(cam.quaternion); TOP.set(0, 1, 0).applyQuaternion(cam.quaternion); BACK.set(0, 0, 1).applyQuaternion(cam.quaternion)
    this.raid.update(dt, { eye: cam.position, right: LEFT, up: TOP, back: BACK, dots: this.ink.height / 2 / Math.tan((cam.fov * Math.PI) / 360), her: HEAD, out: OUT, wall: { x: f.x + f.tz * FACADE, y: 0, z: f.z - f.tx * FACADE }, moon: this.moonFrom(this.now, 240), close: this.shot.k !== 'pose', lamps: () => this.places.flatMap(p => p ? p.notes.halos.filter(h => h.power > 0.6).map(h => ({ p: h.p, lit: () => this.past(h.zone, h.p) })) : []) })
    for (const p of this.places) {
      if (!p?.letters) continue
      const q = this.swarms[p.i >= i ? 0 : 1]!; if (p.letters.away && !this.raid.flying && this.clock > (this.alarms.get(p.i) ?? 0) + 1) p.letters.giveBack()
      p.letters.update(dt, q.age >= 0 ? q.at(Math.min(1, q.age / q.seconds + 0.2), P0) : P0.set(cam.position.x, cam.position.y + 40, cam.position.z), RIGHT, UP)
    }

    // the moon is held in the frame and drifts a little as the street turns under it
    const turn = Math.atan2(cam.position.x - look.x, cam.position.z - look.z), m = this.moon
    ;(ink.ink.uMoonAt!.value as Vector4).set(m.az, m.el, 5.3 * m.size, 0); const belt = ink.ink.uBelt!.value as Vector4; belt.x = (0.225 + this.clock / BELT) % 1; belt.y = this.clock
    this.sky.moonAz = m.az; this.sky.moonEl = m.el; this.sky.follow(cam.position, turn, this.now.eye.y * 0.02, m.size)
    ink.moon.set(m.az / 30, Math.max(0.15, (m.el - 4) / 17))
    ink.ink.uSky!.value.set((Math.atan2(-Math.cos(turn), -Math.sin(turn)) * 180) / Math.PI, 0)
    const md = turn - (m.az * Math.PI) / 180
    ink.sea.uniforms.uMoonDir!.value.set(-Math.sin(md), -Math.cos(md)); ink.sea.uniforms.uFwd!.value.set(-Math.sin(turn), -Math.cos(turn))
    if (this.paint) { ink.carry(k.light, 4.1 * this.glim.bright, this.ring.step(dt, k.light, k.group.position, Math.max(this.glim.bare, this.glim.soft))); ink.shared.uBare!.value = this.glim.bare; ink.shared.uSoft!.value = this.glim.soft; (ink.shared.uBurns!.value as Vector2).x = this.glim.burns; (ink.shared.uFlame!.value as Vector3).copy(this.glim.pool); (ink.shared.uBoard!.value as Vector4).copy(this.glim.back); (ink.shared.uBlind!.value as Vector4).copy(this.glim.blind); (ink.shared.uPost!.value as Vector3).copy(this.glim.post); ink.brush.uFocus!.value = cam.position.distanceTo(look) } else (ink.shared.uLantern!.value as Vector4).set(k.light.x, k.light.y, k.light.z, 4.1)
    k.lit({ zone: i, camera: cam, s: b.x, z: this.lane, ground: under })
    const c = this.lampHalo.geometry.getAttribute('aC'), wide = this.lampHalo.geometry.getAttribute('aH'); P1.copy(this.glim.glow).sub(cam.position); P1.setLength(Math.max(0.75, P0.copy(k.group.position).sub(cam.position).length() - P1.length() + 0.6)).add(this.glim.glow); /* always behind her and her lantern, or it would lie over them like fog */ for (let q = 0; q < 4; q++) { c.setXYZW(q, P1.x, P1.y, P1.z, 99); wide.setXY(q, ...this.glim.halo) } c.needsUpdate = wide.needsUpdate = true // the glow hangs behind the lantern and behind us, so it never lies over a face. When our flame is out on the board it lies on the wood right behind it
    ink.face(RIGHT.x, RIGHT.z); if (this.drawn++ % this.every === 0) ink.render(this.scene, cam, this.town, this.trail[0]!.spot.s, this.clock)
    return this.motions
  }

  /** Boots meet something: drops from wet stones, sparks from a ledge of light. A walk throws up nothing. */
  private dust(under: number): void {
    const { vx, face } = this.body, fast = Math.abs(vx) / 6.5
    for (const m of this.motions) {
      FEET.set(this.kid.group.position.x, under + 0.02, this.kid.group.position.z)
      if (m.k === 'land') { const hard = Math.min(1, m.speed / 14); if (m.ledge.stone) this.crumbs.drops(FEET, RIGHT, 4 + Math.round(hard * 12), 0, 0.04 + 0.14 * hard); else this.crumbs.sparks(FEET, RIGHT, 3 + Math.round(hard * 5), 0.5 + hard) }
      else if (m.k === 'bounce') this.crumbs.sparks(FEET, RIGHT, 9, 1.2)
      else if (m.k === 'jump') this.crumbs.drops(FEET, RIGHT, 5, 0, 0.1)
      else if (m.k === 'step' && fast > 0.6 && m.ledge.stone) this.crumbs.drops(FEET.addScaledVector(RIGHT, -face * 0.25), RIGHT, 2 + Math.round(Math.random()), -face * 0.8, 0.22) // the sole lifts a little water and lets it go behind the heel
    }
  }

  private lights(dt: number): void {
    // the others turn their lamps down a little while somebody writes, slowly, and up again the same way
    this.hushed = Math.max(0, Math.min(1, this.hushed + (this.busy ? dt : -dt) / 1.6)); const low = 1 - 0.22 * this.hushed * this.hushed * (3 - 2 * this.hushed)
    const ink = this.ink, now = this.clock, focus = P1.copy(this.shot.k === 'stage' ? this.now.look : this.kid.group.position)
    const wave = this.wave, w = ink.shared.uWave!.value as Vector4, age = wave ? now - wave.at : 0, reach = wave ? 1.5 + 5 * age + 9 * age * age : 0
    if (wave) { w.set(wave.from.x, wave.from.y, wave.from.z, reach); if (reach > 130) { this.wave = null; w.w = -1 } } else w.w = -1
    this.glows.forEach((g, i) => {
      const z = ink.zones[i]!, s = ink.spans[i]!, l = this.lot(i), t = now - g.at
      const waiting = !!this.wave && (this.wave.lots.includes(i) || g.level === 5)
      const want = TOPS[g.level]!
      g.top = want > 100 ? want : g.top + Math.max(0, Math.min(want - g.top, 0.05 + (want - g.top) * 0.06)); g.heat = Math.max(0, g.heat - 0.007)
      z.w = !g.level ? -1 : t < WAVE ? 1.2 * Math.min(1, t * 8) + 16.5 * (1 - Math.pow(1 - t / WAVE, 1.55)) : 17.7 + (t - WAVE) * 24
      const first = waiting && this.wave!.lots[0] === i && g.level === 5 // what was lit already stays lit while the wave goes by
      if (first && !this.wave!.top) z.w = -1
      if (g.out !== undefined) { const u = (now - g.out) / (g.slow ?? 0.6); z.w = Math.min(z.w, 19 * (1 - u) * (1 - u) - 1); if (u >= 1) { g.out = undefined; this.douse(i) } }
      s.z = l.y + (first ? this.wave!.top : g.top); s.w = waiting ? 2 : g.heat
    })
    const all: { x: number; y: number; z: number; r: number; d: number; only?: [number, number] }[] = []
    const add = (p: V3, r: number, past: number, only?: [number, number]): void => { if (past > 0 && Number.isFinite(p[0] + p[1] + p[2] + r)) all.push({ only, x: p[0], y: p[1], z: p[2], r: r * comesOn(past / 2.4), d: Math.hypot(p[0] - focus.x, (p[1] - focus.y) * 1.2, p[2] - focus.z) }) }
    const at = this.island.strip.lotAt(this.body.x).i, wide = this.paint ? 1 : REACH
    for (let i = Math.max(0, at - 3); i <= Math.min(this.places.length - 1, at + 3); i++) {
      const p = this.places[i], far = wide * (i === this.hush ? 1 : low); if (p) for (const l of p.notes.lamps) add(l.p, l.r * far, this.past(l.zone, l.p), l.only)
      for (const a of this.answers.get(i) ?? []) if (a) for (const l of a.lamps) add(l.p, l.r * far, (a.since - l.after) * 6)
    }
    for (const l of this.sign?.lamps ?? []) add(l.p, l.r, 99)
    for (const l of this.title?.shining(dt, this.camera, LEVELS[ink.level]!.lamps) ?? []) { add(l.p, l.r, 99); all[all.length - 1]!.d = -99 }
    if (this.paint) for (const l of all) l.d -= l.r // a big lamp counts from further away
    all.sort((a, b) => a.d - b.d)
    const n = Math.min(all.length, LEVELS[ink.level]!.lamps, LAMPS), cut = all[n]?.d ?? 1e9 // the last ones that still fit fade out before they drop out, so none ever pops
    for (let k = 0; k < n; k++) { const l = all[k]!; ink.lamps[k]!.set(l.x, l.y, l.z, this.paint ? l.r * Ink.breath(l.x * 3.1 + l.y * 1.7, now) * Math.min(1, 0.05 + (cut - l.d) * 0.4) : l.r); ink.only[k]!.set(l.only?.[0] ?? -1e5, l.only?.[1] ?? 1e5) }
    ink.shared.uLampN!.value = n; if (this.paint) this.mirror(dt)
  }
  /** The roads of light on the water: whose each one is, how much of it is there, 0 to 1, whether its lamp is still in the picture, and where the camera was one picture ago */
  private roads = { of: new Array<Burning | null>(ROADS).fill(null), on: new Float32Array(ROADS), kept: new Uint8Array(ROADS), from: new Vector3() }
  /**
   * The lamps the sea in front of the quay throws back to us. Each is one road of light on the water, like in every harbour at night. A lamp and its road stand in the same upright strip of the picture,
   * so a road stays as long as its lamp burns and that strip is in it, whatever the camera does, and it goes along with a lamp that moves (the ferry rocks, the balloon flies). Whoever comes new gets a place that is free, the strongest first, and lamps that hang over each other share one.
   */
  private mirror(dt: number): void {
    const eye = this.camera.position, look = this.now.look, to = this.ink.sea.uniforms.uGlint!.value as Vector4[], { of, on, kept, from } = this.roads
    const long = Math.hypot(look.x - eye.x, look.z - eye.z) || 1, fx = (look.x - eye.x) / long, fz = (look.z - eye.z) / long, half = Math.tan((this.camera.fov * Math.PI) / 360) * this.camera.aspect
    const cut = from.distanceToSquared(eye) > 150; from.copy(eye); kept.fill(0) // another picture altogether: there everything is in place at once
    const far = this.fleet?.talks ? this.fleet : null, last = ROADS - 1, reach = this.ink.sea.uniforms.uGlintC!.value as Vector4[]; if (far) { of[last] = null; on[last] = 0 } // the lamp that answers from far out keeps one road for itself as long as it talks
    /** how far beside the middle of the picture a lamp stands. 1 is the edge */
    const aside = (p: V3): number => { const x = p[0] - eye.x, z = p[2] - eye.z, d = x * fx + z * fz; return d < 1 ? 9 : Math.abs(x * fz - z * fx) / (d * half) }
    for (const q of this.places) if (q) for (const l of q.notes.lamps) {
      const i = roadOf(of, kept, l), past = i < 0 ? 0 : this.past(l.zone, l.p), k = shine(l.r); if (past <= 0 || k <= 0 || aside(l.p) > 1.25) continue
      of[i] = l; kept[i] = 1; on[i] = Math.min(1, on[i]! + dt / 1.2); to[i]!.set(l.p[0], l.p[1], l.p[2], on[i]! * comesOn(past / 2.4) * k)
    }
    for (let i = 0; i < ROADS; i++) if (!kept[i]) { of[i] = null; on[i] = to[i]!.w = 0 }
    for (let i = 0, most = this.ink.level < 2 ? ROADS / 2 : ROADS; i < most; i++) { // (a weak computer has fewer)
      if (on[i]! > 0 || (far && i === last)) continue
      let best: Burning | null = null, w = 0
      for (const q of this.places) if (q) for (const l of q.notes.lamps) {
        const k = (l.r * l.r) / Math.max(1, (l.p[0] - eye.x) ** 2 + (l.p[1] - eye.y) ** 2 + (l.p[2] - eye.z) ** 2)
        if (k > w && aside(l.p) < 1.2 && this.past(l.zone, l.p) > 0 && !roadBy(to, on, l.p)) { best = l; w = k }
      }
      if (!best) break
      of[i] = best; on[i] = cut || aside(best.p) > 1.05 ? 1 : 0.01; to[i]!.set(...best.p, on[i]! * comesOn(this.past(best.zone, best.p) / 2.4) * shine(best.r)) // whoever comes in at the edge of the picture has their road already
    }
    reach[last]!.set(1, far ? 0.86 : 0.7, far ? 0.62 : 0.4, far ? 1300 : 30); if (far) to[last]!.set(far.lamp.x, far.lamp.y, far.lamp.z, far.open)
  }
  /** The same sum the shader does: metres since the light went by. */
  past(i: number, p: V3): number {
    const z = this.ink.zones[i]!, s = this.ink.spans[i]!, w = this.ink.shared.uWave!.value as Vector4
    const a = Math.min(z.w - Math.hypot(p[0] - z.x, p[1] - z.y, p[2] - z.z), (s.z - p[1]) * 1.6)
    return s.w > 1.5 ? Math.max(a, w.w - Math.hypot(p[0] - w.x, p[1] - w.y, p[2] - w.z)) : a
  }

  /** What an owner does with themselves: shiver in the dark, call you over, watch you work, and get back to it once the light is on. */
  /**
   * Where whoever waits at this spot stands right now. Nobody stands in front of a face: if one of us stops that close they make a step of room, back or past her, as long as
   * there's floor and the other one of us isn't there. Whoever only runs by leaves them where they are. The one from the other laptop counts like ours, or whoever makes room for
   * her over there would stand in front of her here.
   */
  room(s: number, y: number): number {
    const b = this.body, g = this.guest, at = (q: { x: number; y: number; vx: number }, x: number): boolean => Math.abs(q.x - x) < ROOM - 1e-6 && Math.abs(q.y - y) <= 1 && Math.abs(q.vx) <= 3
    const taken = (x: number): boolean => at(b, x) || (!!g && at(g, x)); if (!taken(s)) return s
    const on = this.ground.ledges(s, 2).find(q => (q.lit || q.stone) && Math.abs(topAt(q, s) - y) < 0.4 && q.x0 < s && q.x1 > s), free = (x: number): boolean => (!on || (x > on.x0 + 0.3 && x < on.x1 - 0.3)) && !taken(x)
    return (g ? [b, g] : [b]).flatMap(q => [q.x + ROOM, q.x - ROOM]).filter(free).sort((p, q) => Math.abs(p - s) - Math.abs(q - s) || q - p)[0] ?? s
  }
  private keeper(p: Place, level: number, dt: number): void {
    if ((this.alarms.get(p.i) ?? 0) > this.clock) { p.owner!.pose = 'startle'; return }
    if (p.thing) return p.thing.keeper(p.owner!, { near: Math.abs(this.lot(p.i).s - this.body.x) < 9, writing: this.shot.k === 'stage' && this.shot.lot === p.i, level })
    const o = p.owner!, l = this.lot(p.i), flip = this.island.lots[p.i]!.flip, near = Math.abs(l.s - this.body.x) < 9, s = this.shot, here = s.k === 'stage' && s.lot === p.i && !s.lens
    // they wait where the picture of the next program wants them (shot.ts), so nobody has to jump when it opens
    const climb = here ? s.climb : this.waits?.(p.i) ?? (Math.min(3, level === 5 ? 0 : level) as Climb), [home, y, z] = spots(climb, flip).owner, x = here ? home : this.room(l.s + home, l.y + y) - l.s, b = boardOf(climb, flip), shown = here && s.view === 'house'
    // turned a little towards you and the sign. Once it's right, everybody looks at the answer, and so do you
    const left = (b.x0 + b.x1) / 2 < x, dx = this.body.x - l.s - x, beside = Math.abs(dx) < 3 && Math.abs(this.body.y - l.y - y) < 1.5
    // whoever waits in the street looks where you are, also down from a floor, and stops waving once you're beside them
    const turn = shown ? (left ? -0.95 : 0.95) : here ? (o.pose === 'talk' ? 0.62 : 0.4) : near ? Math.max(-0.6, Math.min(0.6, dx * 0.22)) : 0.3 * flip, yaw = yawAt(l.s) + turn
    // a few steps to where they are wanted next they walk, and to another floor they climb: nobody is ever just there while we can see them
    const at = o.along - l.s, rest = x - at, floor = Math.abs(o.at.y - l.y - y) < 0.3
    if (!here && !floor && o.along > -900 && Math.abs(l.s - this.body.x) < 24 && this.climbs?.(p.i, climb)) return
    const walks = floor && Math.abs(rest) < 4 && Math.abs(rest) > 0.03, go = walks ? Math.sign(rest) * Math.min(Math.abs(rest) / Math.max(dt, 1e-3), 1.9) : 0
    o.pace = go; this.stand(o, l, walks ? at + go * dt : x, y, walks ? o.out + (z - o.out) * Math.min(1, dt * 5) : z)
    const side = Math.abs(go) > 0.5 ? yawAt(l.s) + Math.sign(go) * 1.1 : yaw; o.yaw += Math.atan2(Math.sin(side - o.yaw), Math.cos(side - o.yaw)) * Math.min(1, dt * 7)
    if (o.pose !== 'talk') o.pose = level === 5 ? (near ? 'wave' : 'work') : near ? (this.shot.k === 'stage' ? 'point' : beside ? 'idle' : 'beckon') : 'cold'
    o.look = shown ? SHOWN.set(...this.out(l, (b.x0 + b.x1) / 2, (b.from.y + b.to.y) / 2, 1)) : near ? this.kid.light : null
  }
  /** What our flame looks at while it rides in the lantern: a moth right at its glass, or whoever talks to her. */
  private heed(): Vector3 | null {
    const p = this.kid.light, m = this.moths.nearest(p), s = this.shot; if (m && m.far < 0.5) return SEEN.set(m.moth.x, m.moth.y, m.moth.z)
    const o = s.k === 'stage' && !s.lens ? this.places[s.lot]?.owner : null; return o ? SEEN.copy(o.at).setY(o.at.y + o.tall * 0.9) : null
  }
  /** The wall behind her while she writes: left of the board and over everybody's heads. There the small moths sit down (life/moth/seats.ts) */
  private nook(): { id: string; wall: () => Wall } | null {
    const s = this.shot, p = s.k === 'stage' && !s.lens ? this.places[s.lot] : null; if (s.k !== 'stage' || !p?.parts.length || p.thing) return null
    return { id: `${this.island.id}/${s.lot}/${s.climb}`, wall: () => {
      const l = this.lot(s.lot), { owner, you } = spots(s.climb, this.island.lots[s.lot]!.flip), [x, y, z] = this.out(l, 0, you[1], 0)
      return { solid: p.parts.map(m => ({ p: m.geometry.getAttribute('position').array, i: m.geometry.index!.array })), at: { x, y, z }, right: { x: l.tx, y: 0, z: l.tz }, out: { x: -l.tz, y: 0, z: l.tx }, x0: owner[0] - 0.45, x1: you[0] + 0.5, y0: 1.5, y1: 3.1, z0: -0.7, z1: 0.75, best: 2.15, free: (at, up) => up > 2.15 || (up > 1.65 && at > owner[0] + 1.1) } // (what the owner says hangs beside or right over their head)
    } }
  }
  /** Where the small moths gather: at the flame. In the first picture they stay in the street, or they'd fly right in front of the name of the game. While somebody reads they stay behind her, close to the wall, or they'd fly right through the code. */
  private gather(dt: number): Vector3 {
    const s = this.shot, m = this.swarm
    if (s.k === 'stage' && !s.lens) { const [x, y] = spots(s.climb, this.island.lots[s.lot]!.flip).you; P1.set(...this.out(this.lot(s.lot), x - 0.95, y + 2.35, 0.3)) } else if (this.hung) P1.copy(this.kid.group.position).setY(this.kid.group.position.y + 1); else P1.copy(this.glim.moths)
    return m.distanceToSquared(P1) > 400 ? m.copy(P1) : m.lerp(P1, s.k === 'stage' ? Math.min(1, dt * 2.5) : 1)
  }
  private readonly swarm = new Vector3()
  /** People on the pier: they do what they do, look up when you come by, and huddle when it goes dark. */
  private passer(f: Folk, e: Extra, l: Lot, lit: boolean, dt: number): void {
    if (this.led.has(f)) return // somebody else tells them what to do right now
    const b = this.body, close = Math.abs(l.s + e.at[0] - b.x) < 3.4 && Math.abs(b.y - l.y - e.at[1]) < 5
    f.look = close && e.pose !== 'work' ? this.kid.light : null
    for (const [i, until] of this.alarms) if (this.lot(i) === l && until > this.clock) { f.pose = 'startle'; f.pace = 0; return }
    f.pose = lit ? e.pose : (e.dark ?? 'cold')
    if (e.stroll) this.roam(f, e, l, lit, dt)
  }
  /** Up and down in front of a place: they set off slowly, stop at the end, look round for a moment and come back. In the dark they stay where they are. */
  private roam(f: Folk, e: Extra, l: Lot, lit: boolean, dt: number): void {
    const end = (f.way * e.stroll!) / 2, left = (end - f.gone) * f.way, home = yawAt(l.s + e.at[0])
    if (f.wait > 0) f.wait -= dt; else if (lit && left < 0.03) { f.way = -f.way as 1 | -1; f.wait = 2 + (e.seed % 3) }
    const want = lit && f.wait <= 0 && left > 0.03 ? f.way * Math.min(f.stroll, Math.sqrt(1.6 * left) + 0.05) : 0
    f.pace += Math.max(-1.6 * dt, Math.min(1.6 * dt, want - f.pace)); f.gone += f.pace * dt
    this.stand(f, l, e.at[0] + f.gone, e.at[1], e.at[2])
    const yaw = home + (want ? f.way * 1.35 : (e.face ?? 0)); f.yaw += Math.atan2(Math.sin(yaw - f.yaw), Math.cos(yaw - f.yaw)) * Math.min(1, dt * 5)
  }
  private crowd(dt: number): void {
    const c = this.now.look
    for (const p of this.places) if (p?.gulls && p.group.visible) { if (p.gulls.update(dt, this.kid.light, this.camera, this.level(p.i) > 0)) this.scared = true }
    for (const p of this.places) if (p?.animals && p.group.visible) p.animals.update({ dt, top: this.glows[p.i]!.top, level: this.level(p.i), camera: this.camera, who: this.kid.light })
    for (const p of this.places) if (p?.thing && p.group.visible) p.thing.update(dt, { camera: this.camera, clock: this.clock, level: this.level(p.i), writing: this.shot.k === 'stage' && this.shot.lot === p.i })
    for (const f of this.folk) { const far = Math.hypot(f.at.x - c.x, f.at.z - c.z); f.mesh.visible = f.seen(far, this.camera); if (f.mesh.visible) { f.update(dt); f.light(this.clock, this.camera) } }
    this.bones.send()
  }
  /** Everybody who is near throws shadows: us, the people. Animals and whoever else comes by say so themselves (ink.passers.here.push, once a picture). */
  private passing(under: number): void {
    const here = this.ink.passers.here, g = this.kid.group.position, up = (p: Vector3, y: number): Vector3 => new Vector3(p.x, p.y + y, p.z), along = (p: Vector3): number => this.body.x + (p.x - g.x) * RIGHT.x + (p.z - g.z) * RIGHT.z
    this.spot.visible = false
    here.push({ body: this.kid.group, s: this.body.x, at: up(g, 1), r: 1.2, feet: new Vector3(g.x, under, g.z), wide: 0.8 * Math.max(0.3, 1 - (g.y - under) * 0.2), own: { at: up(g, 0.62), r: 0.74, strong: Math.max(0, 1 - 2.2 * this.kid.sweep) } })
    for (const f of this.folk) if (f.mesh.visible && f.at.distanceToSquared(g) < 260) here.push({ body: f.mesh, s: along(f.at), at: up(f.at, f.tall / 2), r: f.tall * 0.62, feet: f.at, wide: Math.max(0.75, f.shape.hip * 3.2) })
    for (const p of this.places) if (p?.gulls && p.group.visible) for (const b of p.gulls.near(g)) here.push({ ...b, s: along(b.at) })
  }
  private view = new Frustum(); private lens = new Matrix4()
  private show(dt: number): void {
    const cam = this.camera, tan = Math.tan((cam.fov * Math.PI) / 360), tall = this.ink.height * this.ink.gl.getPixelRatio()
    this.view.setFromProjectionMatrix(this.lens.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse))
    for (const p of this.places) {
      if (!p) continue
      const l = this.lot(p.i), far = Math.hypot(l.x - cam.position.x, l.y - cam.position.y, l.z - cam.position.z), seen = p.parts.some(m => this.view.intersectsBox(m.geometry.boundingBox!))
      p.group.visible = seen; if (!seen) continue
      // faces smaller than a pixel or so are left out
      const ppm = tall / (2 * tan * Math.max(1, far - 6))
      let k = SIZES.length; while (k > 0 && SIZES[k - 1]! * ppm * ppm < 2) k--
      for (const m of p.parts) m.geometry.setDrawRange(0, (m.geometry.userData.cuts as number[])[k]!)
      const lit = this.glows[p.i]!, t = lit.level ? this.clock - Math.max(lit.at, 0) : 0
      for (const m of p.movers) { const on = this.past(p.i, [m.group.position.x, m.group.position.y, m.group.position.z]) > 0; m.update(on ? Math.max(0.001, lit.at < 0 ? this.clock + 10 : t) : 0) }
      if (p.owner && !this.led.has(p.owner)) this.keeper(p, lit.level, dt)
      for (const [f, e] of p.extras) this.passer(f, e, l, lit.level > 0, dt)
    }
  }
}
/** Somebody asked their computer for less motion: one picture goes softly over into the next, and the camera is there at once. */
function fade(from: HTMLCanvasElement): void {
  const c = document.createElement('canvas'), at = from.getBoundingClientRect(); c.width = from.width; c.height = from.height; c.getContext('2d')!.drawImage(from, 0, 0)
  Object.assign(c.style, { position: 'fixed', left: `${at.left}px`, top: `${at.top}px`, width: `${at.width}px`, height: `${at.height}px`, pointerEvents: 'none' }); from.after(c)
  c.animate({ opacity: [1, 0] }, { duration: 420, easing: 'ease-in-out', fill: 'forwards' }).finished.finally(() => c.remove())
}
/** nobody who waits stands closer to her than this, metres */
const ROOM = 0.95
/** The player runs 1.6 metres out from the houses. Everybody else stays behind that, this far out at most: nobody ever stands between the player and us. */
const BEHIND = 1.25
const RAY = new Raycaster(), GONE = 2.4
const P0 = new Vector3(), P1 = new Vector3(), RIGHT = new Vector3(), OUT = new Vector3(), UP = new Vector3(0, 1, 0), HEAD = new Vector3()
const LEFT = new Vector3(), TOP = new Vector3(), BACK = new Vector3(), FEET = new Vector3(), SHOWN = new Vector3(), SEEN = new Vector3()
