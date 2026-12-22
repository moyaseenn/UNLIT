/**
 * A program's answer on the front of a building. This is the stage's Board made of real things (rack.ts): lanterns you can stand on once they burn.
 *
 * wanted   they hang there with their bare backs to us
 * said     they have turned round their rod and show their letter, still dark
 * wrong    a letter that doesn't belong there: it hangs crooked
 * solid    a flame burns in every one of them, one after the other, and they hold you
 */
import { Group, Mesh, type RawShaderMaterial } from 'three'
import type { Glyphs } from '../render/glyphs'
import type { Board as StageBoard, Cell as At } from '../stage/board'
import type { Ledge } from '../move/body'
import { write } from './letters'
import { boardOf, type Climb } from './lot'
import { Pen, Sink, type V3 } from './pen'
import { clear, LIT, prop } from './prop'
import { DEEP, hoist, lantern, OUT, poles, rack, rimOf, RULES, type Look, type Row, type Wall } from './rack'
import { layout, type Block, type Shape } from './shape'
import { yawAt, type Lot } from './strip'
import type { World } from './world'

/** more letters than this, and every word gets one long lantern */
const MANY = 26
const FRONT = OUT + DEEP / 2

/** One lantern: a letter, or a whole word when there are many. x and y: its middle. words: what stands on it, seen from its middle. */
interface Box { row: number; col: number; x: number; y: number; w: number; h: number; look: Look; words: { text: string; x: number; y: number; size: number }[]; ride: boolean }

/** One lantern on its rod. Its heavy side wants to be down, so it falls round, swings and comes to rest like anything that hangs. */
class Turning {
  readonly group = new Group()
  private angle: number
  private speed = 0
  wait = 0
  private next: (() => void) | null = null
  constructor(public box: Box, private rod: boolean) { this.angle = rod && box.look === 'blank' ? Math.PI : 0; this.group.position.set(box.x, box.y, OUT); this.set() }
  private set(): void { this.group.rotation.set(this.angle, 0, this.box.look === 'wrong' ? 0.05 + (((this.box.col * 37 + this.box.row * 11) % 5) - 2) * 0.02 : 0) }
  /** Something happens to it in a moment: it gets a push then. */
  push(wait: number, then: () => void): void { this.next?.(); this.wait = wait; this.next = then }
  kick(speed: number): void { this.speed += speed }
  get still(): boolean { return !this.next && this.speed === 0 }
  step(dt: number): void {
    if (this.next && (this.wait -= dt) <= 0) { const f = this.next, was = this.box.look; this.next = null; f(); if (this.rod) { if (was === 'blank' && this.box.look !== 'blank') { this.angle = Math.PI - 0.1; this.speed = -2.4 } else if (was !== 'blank' && this.box.look === 'blank') { this.angle = Math.PI; this.speed = 0 } else this.speed += 2.6 } }
    if (this.speed === 0) { this.set(); return }
    // a pendulum: how fast it swings goes with the root of its height, the rod rubs
    const w = Math.sqrt(9.81 / (this.box.h * 0.42)), n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n
    for (let i = 0; i < n; i++) { this.speed -= (w * w * Math.sin(this.angle) + 0.66 * w * this.speed) * h; this.angle += this.speed * h }
    if (Math.abs(this.angle) < 0.012 && Math.abs(this.speed) < 0.12) { this.angle = 0; this.speed = 0 }
    this.set()
  }
}

export class Answer implements StageBoard {
  readonly group = new Group()
  readonly ledges: Ledge[] = []
  goal: Shape | null = null
  private told: Shape | null = null
  lit = false
  private bright: At | null = null
  /** what holds the lanterns, and what it was built for */
  private stand = new Group(); private standFor = ''
  /** the lanterns: each on its own while somebody works here, all as one piece once they hang still for good */
  private hung = new Map<string, Turning>(); private each = new Group(); private baked = new Group(); private lift = new Group()
  private quiet = false
  private rides: { ledge: Ledge; y0: number; y1: number }[] = []
  /** where a moth should sit right now, in the world */
  mothAt: V3 | null = null
  /** where the light of a solid answer comes from, and how many seconds after the first lantern */
  lamps: { p: V3; r: number; after: number }[] = []
  /** 0 when it has just turned solid, counts seconds */
  since = 99

  private readonly lot: Lot
  private readonly flip: number
  constructor(private w: World, private i: number, readonly climb: Climb, private mat: RawShaderMaterial, private g: Glyphs) {
    this.lot = w.lot(i); this.flip = w.island.lots[i]!.flip
    this.group.position.set(...w.out(this.lot, 0, 0, 0)); this.group.rotation.y = yawAt(this.lot.s)
    this.group.add(this.stand, this.each, this.baked, this.lift)
  }

  // ---- what the stage asks for
  want(s: Shape | null): void { this.goal = s; this.told = null; this.lit = false; this.quiet = false; this.draw() }
  got(s: Shape | null): void { this.told = s; this.draw() }
  solid(on: boolean): void { if (on && !this.told) this.told = this.goal; if (on && !this.lit) this.since = 0; this.lit = on; if (!on) this.quiet = false; this.draw() }
  /** what stands there now */
  get shown(): Shape | null { return this.told ?? this.goal }
  /** Lit for good, as it was the last time you were here. */
  keep(s: Shape): void { this.goal = this.told = s; this.lit = true; this.since = 99; this.quiet = true; this.draw() }
  moth(at: At | null): void { this.mothAt = at ? this.point(at.row, at.col, 0.32) : null }
  touch(at: At | null): void { if (at?.row === this.bright?.row && at?.col === this.bright?.col) return; this.bright = at; if (at) for (const t of this.hung.values()) if (t.box.row === at.row && t.box.col === at.col) t.kick(1.8) }
  spot(row: number, col: number): { x: number; y: number } { return this.w.project(this.point(row, col, 0.16)) }
  at(x: number, y: number): At | null {
    let best: At | null = null, far = 1e9
    for (const b of this.blocks()) {
      const a = this.w.project(this.world(b.x, b.y, FRONT)), c = this.w.project(this.world(b.x + b.w, b.y - b.h, FRONT))
      const pad = 6, in_ = x > Math.min(a.x, c.x) - pad && x < Math.max(a.x, c.x) + pad && y > Math.min(a.y, c.y) - pad && y < Math.max(a.y, c.y) + pad
      const d = Math.hypot(x - (a.x + c.x) / 2, y - (a.y + c.y) / 2)
      if (in_ && d < far) { far = d; best = { row: b.row, col: b.col } }
    }
    return best
  }

  // ---- where things are
  private place(s: Shape): Block[] { return layout(s, boardOf(this.climb, this.flip)) }
  /** Any word will do: there are only places for letters. */
  private get any(): boolean { return this.goal?.kind === 'text' && this.goal.rows.every(r => r.every(c => c.text === ' ')) }
  /** Everything that hangs there now, in the places of the goal where there is one. */
  private blocks(): Block[] {
    const goal = this.goal && !(this.any && this.told) ? this.place(this.goal) : [], said = this.told ? this.placed(goal) : []
    const seen = new Set(said.map(b => `${b.row},${b.col}`))
    return [...said, ...goal.filter(b => !seen.has(`${b.row},${b.col}`))]
  }
  private placed(goal: Block[]): Block[] {
    const own = this.place(this.told!)
    if (!goal.length || this.goal!.kind !== this.told!.kind) return own
    return own.map(b => {
      const g = goal.find(x => x.row === b.row && x.col === b.col)
      if (g) return { ...g, cell: b.cell }
      if (this.goal!.kind !== 'text') return b
      const row = goal.filter(x => x.row === b.row), last = row[row.length - 1]
      return last ? { ...last, x: last.x + last.w * (b.col - row.length + 1), cell: b.cell, row: b.row, col: b.col } : b
    })
  }
  private world(x: number, y: number, z: number): V3 { return this.w.out(this.lot, x, y, z) }
  private point(row: number, col: number, z: number): V3 {
    const all = this.blocks(), b = all.find(b => b.row === row && b.col === col)
    if (b) return this.world(b.x + b.w / 2, b.y - b.h / 2, FRONT + z)
    const last = all.filter(b => b.row === row).pop(), B = boardOf(this.climb, this.flip)
    return last ? this.world(last.x + last.w * (1.5 + col - last.col), last.y - last.h / 2, FRONT + z) : this.world((B.x0 + B.x1) / 2, (B.from.y + B.to.y) / 2, FRONT + z)
  }

  // ---- drawing
  private draw(): void {
    this.ledges.length = 0; this.rides = []; this.lamps = []; this.lift.position.y = 0; this.ride = 0
    const all = this.blocks(), goal = this.goal ? this.place(this.goal) : [], boxes = this.boxes(all, goal)
    this.hold(all)
    if (this.quiet) this.bake(boxes); else this.hang(boxes)
    if (!this.lit) return
    const said = all.filter(b => !b.cell.off && b.cell.text !== ' ')
    for (const s of said) {
      const l: Ledge = { id: `a${this.lot.i}.${this.climb}.${s.row}.${s.col}`, x0: this.lot.s + s.x, x1: this.lot.s + s.x + s.w, y: this.lot.y + s.y, lit: true }
      this.ledges.push(l); if (s.ride) this.rides.push({ ledge: l, y0: this.lot.y + s.y, y1: this.lot.y + s.ride.y })
    }
    if (!said.length) return
    const x0 = Math.min(...said.map(s => s.x)), x1 = Math.max(...said.map(s => s.x + s.w)), ys = said.map(s => s.y), y = (Math.min(...ys) + Math.max(...ys)) / 2, n = Math.max(1, Math.round((x1 - x0) / 3.4))
    for (let i = 0; i < n; i++) this.lamps.push({ p: this.world(x0 + ((i + 0.5) * (x1 - x0)) / n, y - 0.3, 1.9), r: 4.6, after: this.quiet ? 0 : START + (i / n) * SPREAD })
  }
  /** Which lanterns that makes, and what can be read on them. */
  private boxes(all: Block[], goal: Block[]): Box[] {
    const text = (this.told ?? this.goal)?.kind === 'text', many = all.filter(b => b.cell.text !== ' ').length > MANY, any = this.any && !this.told, out: Box[] = []; let last: { col: number; box: Box } | null = null
    for (const b of all) {
      if (b.cell.text === ' ' && !any) continue
      const g = goal.find(x => x.row === b.row && x.col === b.col), said = !!this.told && b.cell !== g?.cell, same = this.any || !this.goal || (!!g && g.cell.text === b.cell.text && !g.cell.off === !b.cell.off && g.cell.tag === b.cell.tag)
      const look: Look = b.cell.off || !(said || this.lit) ? 'blank' : this.lit ? 'lit' : same ? 'said' : 'wrong'
      const gap = Math.min(0.03, b.w * 0.05), w = b.w - 2 * gap, rim = rimOf(w, b.h), cols = Math.max(1, [...b.cell.text].length), size = Math.min((b.h - 2 * rim) * (b.cell.tag ? 0.78 : 0.99), (w - 2 * rim - 0.02) / (cols * 0.6))
      const words = look === 'blank' && !b.ride ? [] : [{ text: b.cell.text, x: 0, y: -size * 0.35 + (b.cell.tag ? b.h * 0.1 : 0), size }, ...(b.cell.tag ? [{ text: b.cell.tag, x: 0, y: -b.h / 2 + rim + b.h * 0.04, size: size * 0.42 }] : [])]
      if (many && last && last.box.row === b.row && (!text || last.col === b.col - 1) && last.box.look === look) { // one long lantern for the whole word
        const o = last.box, x0 = o.x - o.w / 2, x1 = b.x + b.w - gap, x = (x0 + x1) / 2; for (const q of o.words) q.x += o.x - x; for (const q of words) o.words.push({ ...q, x: b.x + b.w / 2 - x }); o.x = x; o.w = x1 - x0; last.col = b.col; continue
      }
      const box: Box = { row: b.row, col: b.col, x: b.x + b.w / 2, y: b.y - b.h / 2, w, h: b.h, look, words, ride: !!b.ride }; out.push(box); last = { col: b.col, box }
    }
    return out
  }
  /** What holds them: it is there before anybody has said a word. */
  private hold(all: Block[]): void {
    const rows = new Map<number, Row>(), foot = this.climb === 0 || this.climb === 3 ? boardOf(this.climb, this.flip).from.y : null, wall: Wall = (x, y) => this.w.wall(this.i, x, y), rides = all.filter(b => b.ride), tall = all.filter(b => b.cell.lift !== undefined)
    for (const b of all) { if (b.ride || b.cell.lift !== undefined) continue; const r = rows.get(b.row); if (r) { r.x0 = Math.min(r.x0, b.x); r.x1 = Math.max(r.x1, b.x + b.w) } else rows.set(b.row, { x0: b.x, x1: b.x + b.w, y: b.y, h: b.h }) }
    const key = JSON.stringify([[...rows.values()], rides.map(b => [b.x, b.y, b.w, b.h, b.ride]), tall.map(b => [b.x, b.y])]); if (key === this.standFor) return
    this.standFor = key; clear(this.stand)
    prop(this.w, this.stand, this.i * 7 + this.climb, RULES, put => {
      if (rows.size) rack(put, [...rows.values()], foot, wall)
      rides.forEach((b, i) => hoist(put, 'h' + i, { x0: b.x, x1: b.x + b.w, y: b.y, h: b.h }, b.ride!.y, foot, wall))
      if (tall.length) poles(put, tall.map(b => ({ x0: b.x, x1: b.x + b.w, y: b.y, h: b.h })), boardOf(this.climb, this.flip).from.y, foot, wall)
    })
  }
  private paint(into: Group, box: Box): void { clear(into); prop(this.w, into, box.row * 31 + box.col + 3, RULES, put => lantern(put, box.w, box.h, box.look)); this.write(into, [box], false) }
  private hang(boxes: Box[]): void {
    clear(this.baked); const seen = new Set<string>(), order = [...boxes].sort((a, b) => a.row - b.row || a.x - b.x); let k = 0
    const news = order.filter(b => { const t = this.hung.get(`${b.row},${b.col}`); return t && t.box.look !== b.look }).length, gap = Math.min(0.13, SPREAD / Math.max(1, news))
    for (const b of order) {
      const key = `${b.row},${b.col}`, was = this.hung.get(key); seen.add(key)
      if (was && was.box.x === b.x && was.box.y === b.y && was.box.w === b.w && was.box.h === b.h) {
        if (JSON.stringify(was.box) !== JSON.stringify(b)) was.push((this.lit ? START : 0) + k++ * gap, () => { was.box = b; this.paint(was.group, b) })
        continue
      }
      if (was) { clear(was.group); was.group.removeFromParent() }
      const from: Box = b.look === 'blank' || b.ride ? b : { ...b, look: 'blank', words: [] }, t = new Turning(from, !b.ride); this.hung.set(key, t); this.paint(t.group, from); (b.ride ? this.lift : this.each).add(t.group)
      if (from !== b) t.push((this.lit ? START : 0) + k++ * gap, () => { t.box = b; this.paint(t.group, b) })
    }
    for (const [key, t] of this.hung) if (!seen.has(key)) { clear(t.group); t.group.removeFromParent(); this.hung.delete(key) }
  }
  /** All of them as one piece. */
  private bake(boxes: Box[]): void {
    for (const t of this.hung.values()) { clear(t.group); t.group.removeFromParent() } this.hung.clear(); clear(this.baked); clear(this.lift)
    for (const [into, list] of [[this.baked, boxes.filter(b => !b.ride)], [this.lift, boxes.filter(b => b.ride)]] as const) {
      prop(this.w, into, 5, RULES, put => list.forEach((b, i) => lantern((n, of, S) => put(n, of, b.look === 'blank' && !b.ride ? turned(S, b) : S), b.w, b.h, b.look, 'b' + i, [b.x, b.y, OUT])))
      this.write(into, list, true)
    }
  }
  private write(into: Group, list: Box[], placed: boolean): void {
    const s = new Sink(), p = new Pen(s).free(0, 0, 0); p.zone = LIT; p.flag = 4
    for (const b of list) { p.ink(b.look === 'wrong' ? 'wrongInk' : 'paperInk'); p.id = 250; for (const q of b.words) write(p, this.g, q.text, (placed ? b.x : 0) + q.x, (placed ? b.y : 0) + q.y, (placed ? OUT : 0) + DEEP / 2 - 0.022, q.size) }
    if (!s.count) return
    const m = new Mesh(s.build(), this.mat); m.frustumCulled = false; into.add(m)
  }

  /** Lifts go up when somebody stands on them and come back for the next one. */
  private ride = 0
  update(dt: number, on: Ledge | null): void {
    this.since += dt
    if (this.hung.size) { let still = true; for (const t of this.hung.values()) { t.step(dt); still &&= t.still } if (still && this.lit && !this.quiet && this.since > 1) { this.quiet = true; this.bake(this.boxes(this.blocks(), this.goal ? this.place(this.goal) : [])) } }
    if (!this.rides.length) return
    const mine = this.rides.some(r => r.ledge === on)
    this.ride = Math.min(1.25, Math.max(-0.4, this.ride + dt * (mine ? 0.62 : -0.5)))
    const t = Math.min(1, Math.max(0, this.ride)), k = t * t * (3 - 2 * t), r0 = this.rides[0]!
    for (const r of this.rides) r.ledge.y = r.y0 + (r.y1 - r.y0) * k
    this.lift.position.y = (r0.y1 - r0.y0) * k
  }
  dispose(): void { clear(this.group); this.group.removeFromParent() }
}
/** seconds until the first lantern takes fire, and from the first to the last */
const START = 0.25, SPREAD = 1.1
/** the same shape with its back to us */
function turned<S extends { p: V3[] }>(S: S, b: Box): S { const o = Object.assign(Object.create(Object.getPrototypeOf(S) as object) as S, S); o.p = S.p.map(([x, y, z]): V3 => [x, 2 * b.y - y, 2 * OUT - z]); return o }
