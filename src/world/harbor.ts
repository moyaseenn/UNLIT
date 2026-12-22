/**
 * A cut through the harbor, hung under the sign of The Crane: a wall of the quay, water, the crates that stand on the sea floor, and the hook of the crane.
 * It shows what the names in the program are worth. The left post counts from the water, the right one from the sea floor. The crates are always tonight's
 * true number, so a wrong height is seen right there: with + 2 the brass frame and the hook stop in the middle of a crate.
 *
 * One thing happens after the other: first the crates come or go, then the brass frame (`pile`) climbs, then the hook goes to its number. Crates and hook have
 * weight and hang on ropes that come from behind the sign, the water is pushed away and swings back (physics/hoist.ts). The shapes: harborwood.ts.
 *
 * All layers lie at different depths, but a height has to be read across them. So each is made as much bigger as it's further away, seen from the camera,
 * and 7 on the tide board is exactly level with the hook at 7, from every side. A line of chalk goes from the hook to its number as soon as it hangs there.
 */
import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Group, Mesh, Vector3 } from 'three'
import { Hoist, Surface } from '../physics/hoist'
import { harborWater } from '../render/paint/harbor-water'
import { writingPaint } from '../render/paint/writing'
import { BLOCK, DEEP, FLOOR, MAST, PILE, TAG, TIDE, TOP, unitOf, type Cut } from './harborwood'
import { noise } from '../audio/noise'
import { clear } from './prop'
import { soon } from './raise'
import { geometry, ready, type Ready } from './ready'
import { DOTS, sizeOf, wooden, type Face } from './signwood'
import { spell, type Letter, type Stroke } from './spell'
import type { World } from './world'

/** What the names are worth right now. null: nobody has hung that one up yet, so its thing waits where it rests. undefined: it stays where it is. together: the brass frame and the hook move at the same time, for a night that only goes by */
export interface Worth { crates: number | null; pile?: number | null; hook?: number | null; together?: boolean }

/** where the hook waits until it has a number, and the highest it and the brass frame can go, in units */
const REST = 7.8, HIGH = 9.1
/** the wheel its rope runs over, right behind the sign. Only what hangs below it swings */
const WHEEL = TOP + 1.2
/** so many crates are there at most */
const MOST = 7
const LAYERS = ['wall', 'ground', 'crates', 'hook', 'water', 'front'] as const
type Layer = (typeof LAYERS)[number]
const COLUMNS = 76, INK = 0x2b2440, SEA = 0x2a63b8, PALE = 0xffefc6, CHALK = 0xffc72e
/** where the chalk line begins: right beside the hook */
const LINE = PILE.x - 0.7
const P = new Vector3()

export class Harbor {
  readonly group = new Group()
  private readonly U: number
  private layer = Object.fromEntries(LAYERS.map(n => [n, new Group()])) as Record<Layer, Group>
  private hook = new Group(); private ring = new Group(); private crates: Group[] = []; private sling = new Group()
  private water: Mesh; private surface = new Surface(TIDE.x1 - 0.1, MAST.x0 + 0.1, COLUMNS)
  /** the chalk from the hook to its number, how much of it is there (0 to 1), and at which number */
  private chalk = new Group(); private drew = 0; private level = 0
  /** the hook, the brass frame, and whatever is lifted out or let down right now */
  private block = new Hoist(REST, { fast: 12, pull: 30, wheel: WHEEL }); private frame = new Hoist(FLOOR, { fast: 9, pull: 30, wheel: 99 }); private lift = new Hoist(0, { fast: 17, pull: 46, wheel: TOP + 12 })
  /** so many crates stand there. from: this one and all above it hang on the thin rope. */
  private stands = 0; private from = -1; private want: Worth = { crates: 0, pile: null, hook: null }; private waits: (() => void)[] = []
  private hurry = 1; private gone = false; private pause = 0
  private wood: Partial<Record<Cut, Mesh[]>> = {}
  /** all its wood and stone is there */
  readonly drawn: Promise<unknown>

  /** was: the one that hung here until now. Everything stays where it was, only bigger or smaller. */
  constructor(private w: World, private face: Face, was: Harbor | null = null) {
    const view = face.view!, U = (this.U = unitOf(view, DOTS)), { layer } = this, { h2, rim } = sizeOf(face), x = view.x / DOTS, y = -h2 - rim - TOP * U
    this.group.position.set(x, y, 0) // its posts hang on the lower beam of the sign
    for (const n of LAYERS) this.group.add(layer[n])
    layer.hook.add(this.hook); layer.front.add(this.ring); layer.crates.add(this.sling)
    for (let i = 0; i < MOST; i++) { const g = new Group(); g.visible = false; g.scale.x = i % 2 ? -1 : 1; this.crates.push(g); layer.crates.add(g) } // (every second one is turned round, so one sees where one ends and the next one begins)
    this.water = new Mesh(sheet(U), harborWater(w.ink)); this.water.renderOrder = 4; this.water.frustumCulled = false; layer.water.add(this.water)
    const paint = writingPaint(w.ink), words = (into: Group, letters: Letter[], strokes: Stroke[] = []): Mesh => { const m = new Mesh(spell(w.ink, letters, strokes), paint); m.renderOrder = 5; m.frustumCulled = false; into.add(m); return m }
    words(layer.front, this.numbers()); words(this.chalk, [], [{ x0: 0, y0: 0, x1: (TIDE.x1 + 0.02 - LINE) * U, y1: 0, thick: 0.17 * U, ink: CHALK, dim: 1.3 }]); this.chalk.visible = false; layer.hook.add(this.chalk)
    words(this.ring, this.word('pile', (TAG.x0 + TAG.x1) / 2, (TAG.y0 + TAG.y1) / 2, DEEP.front + 0.024)); words(this.hook, this.word('hook', 0, (BLOCK.y0 + BLOCK.y1) / 2, 0.004))
    if (was) { this.block = was.block; this.frame = was.frame; this.lift = was.lift; this.surface = was.surface; this.stands = was.stands; this.from = was.from; this.want = was.want; this.waits = was.waits.splice(0); this.drew = was.drew; this.level = was.level }
    const all: [Cut, Group[]][] = [['wall', [layer.wall]], ['ground', [layer.ground]], ['posts', [layer.front]], ['hook', [this.hook]], ['collar', [this.ring]], ['crate', this.crates], ['sling', [this.sling]]]
    this.drawn = Promise.all(all.map(([part, into]) => this.nail(part, into, was)))
    this.lay()
  }

  /** The helper draws it beside the game. Where nobody helps it's done here. Until it's there, the one that hung here lends its own. */
  private nail(part: Cut, into: Group[], was: Harbor | null): void | Promise<void> {
    const drawn = soon({ thing: part, face: this.face }), up = (r: Ready): void => {
      for (const m of this.wood[part]?.splice(0) ?? []) { m.removeFromParent(); m.geometry.dispose() }
      const all: Mesh[] = (this.wood[part] = [])
      for (const [n, mat, order] of [[r.paint, this.w.paint!.solid, 0], [r.marks, this.w.paint!.marks, 3]] as const) {
        if (!n) continue; const g = geometry(n); for (const q of into) { const m = new Mesh(g, mat); m.renderOrder = order; m.frustumCulled = false; q.add(m); all.push(m) }
      }
    }
    if (!drawn) return up(ready(wooden(part, this.face)))
    const lent = was?.wood[part]?.splice(0) ?? []; for (const [i, m] of lent.entries()) { const k = this.U / was!.U; m.scale.multiplyScalar(k); m.position.multiplyScalar(k); into[i % into.length]!.add(m) }
    this.wood[part] = lent
    return drawn.then(r => { if (!this.gone) up(r ?? ready(wooden(part, this.face))) })
  }

  // ---- what is written on it
  private word(text: string, x: number, y: number, z: number, em = 1.06, ink = INK): Letter[] {
    const { U } = this, wide = 0.6 * em, x0 = x - (text.length * wide) / 2
    return [...text].map((ch, i): Letter => ({ ch, x: (x0 + i * wide) * U, wide: wide * U, y: (y - 0.33 * em) * U, z, size: em * U, ink, dim: 1 }))
  }
  /** The numbers on both posts, left and right in turns like on a real tide board, so each of them can be big. */
  private numbers(): Letter[] {
    const z = DEEP.front + 0.014, em = 1.16, post = (n: number, y: number, x0: number, x1: number, ink: number): Letter[] => { const text = String(n), half = text.length * 0.3 * em; return this.word(text, Math.abs(n) % 2 === 1 ? x0 + half : x1 - half, y, z, em, ink) }
    return [...Array.from({ length: 13 }, (_, i) => post(i - 3, i - 3, TIDE.x0 + 0.42, TIDE.x1 - 0.68, i === 3 ? SEA : INK)), ...Array.from({ length: 13 }, (_, i) => post(i, FLOOR + i, MAST.x0 + 0.6, MAST.x1 - 0.24, PALE))].flat()
  }

  // ---- what happens
  /** That's what the names are worth now. pace: how many times faster than usual, for somebody who doesn't want to wait. Comes back when everything hangs still. */
  show(now: Worth, pace = 1): Promise<void> {
    if (pace < 3 && this.count(now) !== this.stands && this.from < 0) this.pause = 0.35 // (the lantern turns first)
    this.want = now; this.hurry = pace; const old = this.waits.splice(0); for (const f of old) f()
    return new Promise(done => { this.waits.push(done) })
  }
  /** At once, without anything on the way: the picture opens like this. */
  put(now: Worth): void { this.want = now; this.stands = this.count(now); this.from = -1; this.lift.put(0); this.frame.put(this.ringAt(now)); this.block.put(this.hookAt(now)); this.lay() }
  private count(o: Worth): number { return Math.max(0, Math.min(MOST, Math.round(o.crates ?? 0))) }
  private ringAt(o: Worth): number { return FLOOR + Math.max(0, Math.min(HIGH - FLOOR, o.pile ?? 0)) }
  private hookAt(o: Worth): number { return o.hook == null ? REST : Math.max(FLOOR, Math.min(REST, o.hook)) }

  /** The next thing on the list, when the one before it hangs still. */
  private next(dt: number): void {
    const { want, lift, frame, block } = this, goal = this.count(want)
    if (this.pause > 0) { this.pause -= dt * this.hurry; return }
    if (want.hook === null) block.to = REST
    if (want.pile === null) frame.to = FLOOR
    if (this.from >= 0) { // something hangs on the thin rope
      if (!lift.there) return
      if (lift.to > 0) this.stands = this.from; else this.hear('set', PILE.x, bottomOf(this.stands - 1), { force: 0.8, n: 1 }) // up and away, or it stands
      this.from = -1; lift.put(0); this.pause = 0.1; return
    }
    if (goal !== this.stands && !(block.still && frame.still)) return
    if (goal < this.stands) { this.from = goal; lift.put(0); lift.to = away(goal); return }
    if (goal > this.stands) { this.from = this.stands; this.stands = goal; lift.put(away(this.from)); lift.to = 0; return }
    if (want.pile != null) { const y = this.ringAt(want), go = frame.to !== y; frame.to = y; if (!want.together && (go || !frame.still)) return }
    if (want.hook != null) { const y = this.hookAt(want); if (block.to !== y) { block.to = y; return } }
    if (block.still && frame.still) { for (const f of this.waits.splice(0)) f() }
  }

  step(dt: number, camera: Vector3): void {
    const { lift, frame, block, surface, hurry } = this; this.next(dt)
    const y = block.y, wet = y < -0.5, low = lift.y, bottom = bottomOf(Math.max(0, this.from))
    const ran = [block.v, frame.v, lift.v], was = Math.floor(frame.y + 1e-3)
    block.step(dt, wet, hurry); frame.step(dt, false, hurry); lift.step(dt, bottom + lift.y < -0.5, hurry)
    if ((!ran[0] && block.v) || (!ran[2] && lift.v)) this.hear('creak', PILE.x, TOP, { size: 0.55, force: 0.55 }) // the rope takes the weight
    if (ran[0] && !block.v) this.hear('link', PILE.x, block.y, { force: 0.35 })
    if (Math.floor(frame.y + 1e-3) !== was) this.hear('tooth', MAST.x0, frame.y, {}) // it clicks at every number
    // whatever goes through the surface pushes the water away, or pulls it along
    const through = (a: number, b: number): boolean => a > 0 !== b > 0
    for (const [up, half, k] of [[0.1, 0.45, 0.006], [BLOCK.y0, BLOCK.wide / 2, 0.006], [BLOCK.y1, BLOCK.wide / 2, 0.004]] as const) if (through(y + up, block.y + up)) { surface.hit(PILE.x - half, PILE.x + half, block.v * k); if (up !== BLOCK.y1) this.hear('slap', PILE.x, 0, { force: Math.min(1, Math.abs(block.v) / 16), gain: 0.7 }) }
    if (this.from >= 0) for (let i = this.from; i < this.stands; i++) for (const up of [0, PILE.high]) { const at = FLOOR + PILE.high * i + up; if (through(at + low, at + lift.y)) { surface.hit(PILE.x - PILE.wide / 2, PILE.x + PILE.wide / 2, lift.v * (up ? 0.0022 : 0.0034)); if (!up) this.hear('slap', PILE.x, 0, { force: Math.min(1, Math.abs(lift.v) / 12), gain: 0.8 }) } }
    surface.step(dt); this.lay(camera)
    const hangs = this.want.hook != null && block.there && block.y === this.want.hook; if (hangs && !this.drew) this.level = block.y
    this.drew = hangs && this.level === block.y ? Math.min(1, this.drew + dt / 0.24) : Math.max(0, this.drew - dt / 0.12)
  }

  private hear(name: Parameters<typeof noise>[0], x: number, y: number, o: { force?: number; size?: number; gain?: number; n?: number }): void { P.set(x * this.U, y * this.U, 0); this.group.localToWorld(P); noise(name, { at: [P.x, P.y, P.z], ...o }) }

  /** Everything where it is right now. */
  private lay(camera?: Vector3): void {
    const { U, block, frame, lift } = this
    if (camera) {
      P.copy(camera); this.group.worldToLocal(P)
      for (const n of LAYERS) { const z = DEEP[n], s = P.z > 1 ? (P.z - z) / P.z : 1; this.layer[n].scale.set(s, s, 1); this.layer[n].position.set(P.x * (1 - s), P.y * (1 - s), n === 'crates' || n === 'hook' ? z : 0) }
    }
    const y = block.y - block.give, long = WHEEL - y; this.hook.position.set((PILE.x + Math.sin(block.angle) * long) * U, y * U, 0); this.hook.rotation.z = block.angle
    this.ring.position.set(0, (frame.y - frame.give * 0.4) * U, 0)
    const k = 1 - (1 - this.drew) ** 2; this.chalk.visible = k > 0.02; this.chalk.position.set(LINE * U, this.level * U, -0.16); this.chalk.scale.x = Math.max(0.02, k)
    const hangs = this.from >= 0, off = lift.y
    this.crates.forEach((g, i) => { g.visible = i < this.stands; g.position.set((PILE.x + CROOKED[i]!) * U, (FLOOR + PILE.high * i + (hangs && i >= this.from ? off : 0)) * U, 0) })
    const top = bottomOf(this.stands) + off; this.sling.visible = hangs; this.sling.position.set(PILE.x * U, top * U, 0)
    this.reel('hook', y, BLOCK.y1 + 0.8); if (hangs) this.reel('sling', top, 1.6)
    const p = this.water.geometry.getAttribute('position') as BufferAttribute, q = this.water.geometry.getAttribute('aAt') as BufferAttribute
    for (let i = 0; i < COLUMNS; i++) { const h = this.surface.at(i); p.setY(i, h * U); q.setY(i + COLUMNS, h - FLOOR + 0.2) }
    p.needsUpdate = q.needsUpdate = true
  }

  /** The ropes run over a wheel behind the sign, so they end there, and nobody sees them come out above it. at: how high it hangs, from: where its ropes begin over that. */
  private reel(part: 'hook' | 'sling', at: number, from: number): void {
    const { U } = this, low = from * U, end = Math.max(low, (WHEEL + 0.6 - at) * U)
    for (const { geometry: g } of this.wood[part] ?? []) {
      if (g.userData.end === end) continue; g.userData.end = end
      const p = g.getAttribute('position') as BufferAttribute, was = (g.userData.was ??= Float32Array.from({ length: p.count }, (_, i) => p.getY(i))) as Float32Array
      for (let i = 0; i < p.count; i++) if (was[i]! > low) p.setY(i, Math.min(was[i]!, end)); p.needsUpdate = true
    }
  }

  dispose(): void { this.gone = true; for (const f of this.waits.splice(0)) f(); clear(this.group); this.group.removeFromParent() }
}

/** how high crate i stands, from 0 */
const bottomOf = (i: number): number => FLOOR + PILE.high * i
/** and how far up crate i and all above it have to go until they're behind the sign */
const away = (i: number): number => TOP + 0.45 - bottomOf(i)
/** nobody stacks crates to the centimetre */
const CROOKED = [0, 0.09, -0.07, 0.06, -0.05, 0.08, -0.03]

/** The skin of the water, from post to post: a row of columns at the surface, and one at the bottom. */
function sheet(U: number): BufferGeometry {
  const g = new BufferGeometry(), at = new Float32Array(COLUMNS * 2 * 3), down = new Float32Array(COLUMNS * 2 * 2), tri: number[] = [], x0 = TIDE.x1 - 0.1, x1 = MAST.x0 + 0.1
  for (let r = 0; r < 2; r++) for (let i = 0; i < COLUMNS; i++) { const k = r * COLUMNS + i, x = x0 + ((x1 - x0) * i) / (COLUMNS - 1); at.set([x * U, r ? (FLOOR - 0.2) * U : 0, DEEP.water], k * 3); down.set([x, r ? -FLOOR + 0.2 : 0], k * 2); if (!r && i) tri.push(i - 1, i - 1 + COLUMNS, i, i, i - 1 + COLUMNS, i + COLUMNS) }
  const p = new BufferAttribute(at, 3), q = new BufferAttribute(down, 2); p.setUsage(DynamicDrawUsage); q.setUsage(DynamicDrawUsage)
  g.setAttribute('position', p); g.setAttribute('aAt', q); g.setIndex(tri); return g
}
