/**
 * A program's answer, standing on the front of a building. This is the stage's
 * Board made of real things: every letter is a paper lantern you can stand on.
 *
 * wanted   a dashed outline with an empty letter in it. You fall through it.
 * said     the letter itself is made of light, its lantern is still empty
 * solid    the whole lantern is lit and holds you
 * wrong    a cold lantern hanging crooked over the outline it should have filled
 */
import { Group, Mesh, type RawShaderMaterial } from 'three'
import type { Glyphs } from '../render/glyphs'
import type { Board as StageBoard, Cell as At } from '../stage/board'
import type { Ledge } from '../move/body'
import { Kit, Notes } from './kit'
import { write } from './letters'
import { boardOf, SIGN_Z, type Climb } from './lot'
import { PAT } from './palette'
import { arc, Pen, Sink, type V2, type V3 } from './pen'
import { layout, type Block, type Shape } from './shape'
import { FACADE, type Lot } from './strip'

export interface Eyes {
  /** a point in the world, on the screen in CSS pixels */
  project(p: V3): { x: number; y: number }
}

const D0 = SIGN_Z - 0.16, D1 = SIGN_Z + 0.14
const round = (x0: number, y0: number, x1: number, y1: number, r: number): V2[] => [
  ...arc(x1 - r, y1 - r, r, 0, Math.PI / 2, 3), ...arc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, 3),
  ...arc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, 3), ...arc(x1 - r, y0 + r, r, Math.PI * 1.5, Math.PI * 2, 3)]

type How = 'want' | 'said' | 'solid' | 'wrong'

export class Answer implements StageBoard {
  readonly group = new Group()
  readonly ledges: Ledge[] = []
  goal: Shape | null = null
  private told: Shape | null = null
  lit = false
  private bright: At | null = null
  private still: Mesh | null = null
  private moving: Mesh | null = null
  private lift = new Group()
  private rides: { ledge: Ledge; y0: number; y1: number }[] = []
  /** where a moth should sit right now, in the world */
  mothAt: V3 | null = null
  /** where the light of a solid answer comes from */
  lamps: { p: V3; r: number }[] = []
  /** 0 when it has just turned solid, counts seconds */
  since = 99

  constructor(readonly lot: Lot, readonly climb: Climb, readonly flip: number, private mat: RawShaderMaterial, private moveMat: RawShaderMaterial, private g: Glyphs, private eyes: Eyes) {
    this.group.add(this.lift)
  }

  // ---- what the stage asks for
  want(s: Shape | null): void { this.goal = s; this.told = null; this.lit = false; this.draw() }
  got(s: Shape | null): void { this.told = s; this.draw() }
  solid(on: boolean): void { if (on && !this.told) this.told = this.goal; if (on && !this.lit) this.since = 0; this.lit = on; this.draw() }
  /** Lit for good, as it was the last time you were here. */
  /** what stands there now */
  get shown(): Shape | null { return this.told ?? this.goal }
  keep(s: Shape): void { this.goal = this.told = s; this.lit = true; this.since = 99; this.draw() }
  moth(at: At | null): void { this.mothAt = at ? this.point(at.row, at.col, 0.32) : null }
  touch(at: At | null): void { if (at?.row === this.bright?.row && at?.col === this.bright?.col) return; this.bright = at; this.draw() }
  spot(row: number, col: number): { x: number; y: number } { return this.eyes.project(this.point(row, col, 0.16)) }
  at(x: number, y: number): At | null {
    let best: At | null = null, far = 1e9
    for (const b of this.blocks()) {
      const a = this.eyes.project(this.world(b.x, b.y, D1)), c = this.eyes.project(this.world(b.x + b.w, b.y - b.h, D1))
      const pad = 6, in_ = x > Math.min(a.x, c.x) - pad && x < Math.max(a.x, c.x) + pad && y > Math.min(a.y, c.y) - pad && y < Math.max(a.y, c.y) + pad
      const d = Math.hypot(x - (a.x + c.x) / 2, y - (a.y + c.y) / 2)
      if (in_ && d < far) { far = d; best = { row: b.row, col: b.col } }
    }
    return best
  }

  // ---- where things are
  private stand(s: Shape): Block[] { return layout(s, boardOf(this.climb, this.flip)) }
  /** The program said more than the sign was measured for. Its own words get the whole sign then, and the outline waits, so nothing runs in behind the code. */
  private over(): boolean {
    const g = this.goal, t = this.told
    if (!g || !t || g.kind !== 'text' || t.kind !== 'text') return false
    const goal = this.stand(g), edge = boardOf(this.climb, this.flip).x1 + 0.15
    return t.rows.some((row, r) => { const here = goal.filter(b => b.row === r), last = here[here.length - 1]; return !!last && last.x + last.w * (row.length - here.length + 1) > edge })
  }
  /** Everything that hangs there now, in the places of the goal where there is one. */
  private blocks(): Block[] {
    const goal = this.goal && !this.over() ? this.stand(this.goal) : [], said = this.told ? this.placed(goal) : []
    const seen = new Set(said.map(b => `${b.row},${b.col}`))
    return [...said, ...goal.filter(b => !seen.has(`${b.row},${b.col}`))]
  }
  private placed(goal: Block[]): Block[] {
    const own = this.stand(this.told!)
    if (!goal.length || !this.goal || this.goal.kind !== this.told!.kind) return own
    return own.map(b => {
      const g = goal.find(x => x.row === b.row && x.col === b.col)
      if (g) return { ...g, cell: b.cell }
      if (this.goal!.kind !== 'text') return b
      const row = goal.filter(x => x.row === b.row), last = row[row.length - 1]
      return last ? { ...last, x: last.x + last.w * (b.col - row.length + 1), cell: b.cell, row: b.row, col: b.col } : b
    })
  }
  private world(x: number, y: number, z: number): V3 {
    const l = this.lot, r = FACADE - z
    return [l.x + l.tx * x + l.tz * r, l.y + y, l.z + l.tz * x - l.tx * r]
  }
  private point(row: number, col: number, z: number): V3 {
    const all = this.blocks(), b = all.find(b => b.row === row && b.col === col)
    if (b) return this.world(b.x + b.w / 2, b.y - b.h / 2, D1 + z)
    const last = all.filter(b => b.row === row).pop(), B = boardOf(this.climb, this.flip)
    return last ? this.world(Math.min(B.x1, last.x + last.w * (1.5 + col - last.col)), last.y - last.h / 2, D1 + z) : this.world((B.x0 + B.x1) / 2, (B.from.y + B.to.y) / 2, D1 + z)
  }

  // ---- drawing
  private draw(): void {
    for (const m of [this.still, this.moving]) { if (m) { m.geometry.dispose(); m.removeFromParent() } }
    this.still = this.moving = null
    this.ledges.length = 0; this.rides = []; this.lamps = []; this.lift.position.y = 0
    const over = this.over(), goal = this.goal && !over ? this.stand(this.goal) : [], said = this.told ? this.placed(goal) : []
    if (!goal.length && !said.length) return
    const a = new Sink(), b = new Sink(), N = new Notes()
    const pens = [a, b].map(s => { const p = new Pen(s).at(this.lot.s, FACADE, this.lot.y); p.zone = this.lot.i; p.flag = 4; return new Kit(p, N, 5) }) as [Kit, Kit]
    const many = Math.max(goal.length, said.length) > 60
    this.frame(pens[0], [...goal, ...said])
    const done = new Set<string>()
    for (const s of said) {
      const g = over ? this.goal!.rows[s.row]?.[s.col] : goal.find(x => x.row === s.row && x.col === s.col)?.cell, same = !this.goal || (!!g && g.text === s.cell.text && !g.off === !s.cell.off && g.tag === s.cell.tag)
      const k = pens[this.lit && s.ride && !s.cell.off ? 1 : 0]
      if (same || this.lit) { done.add(`${s.row},${s.col}`); this.tile(k, s, this.lit && !s.cell.off ? 'solid' : s.cell.off ? 'want' : 'said', many) }
      else this.tile(k, s, 'wrong', many)
    }
    for (const g of goal) if (!done.has(`${g.row},${g.col}`)) this.tile(pens[0], g, 'want', many)
    const mesh = (s: Sink, m: RawShaderMaterial) => { const q = new Mesh(s.build(), m); q.frustumCulled = false; return q }
    if (a.count) { this.still = mesh(a, this.mat); this.group.add(this.still) }
    if (b.count) { this.moving = mesh(b, this.moveMat); this.lift.add(this.moving) }
    if (!this.lit) return
    for (const s of said) {
      if (s.cell.off || s.cell.text === ' ') continue
      const l: Ledge = { id: `a${this.lot.i}.${this.climb}.${s.row}.${s.col}`, x0: this.lot.s + s.x, x1: this.lot.s + s.x + s.w, y: this.lot.y + s.y, lit: true }
      this.ledges.push(l)
      if (s.ride) this.rides.push({ ledge: l, y0: this.lot.y + s.y, y1: this.lot.y + s.ride.y })
    }
    const xs = said.map(s => s.x), xe = said.map(s => s.x + s.w), ys = said.map(s => s.y)
    const x0 = Math.min(...xs), x1 = Math.max(...xe), y = (Math.min(...ys) + Math.max(...ys)) / 2, n = Math.max(1, Math.round((x1 - x0) / 3.4))
    for (let i = 0; i < n; i++) this.lamps.push({ p: this.world(x0 + ((i + 0.5) * (x1 - x0)) / n, y - 0.3, 1.9), r: 4.6 })
  }

  /** The rails the lanterns hang from: they are there day and night. */
  private frame(k: Kit, all: Block[]): void {
    const p = k.p; p.flag = 0
    const rows = new Map<number, Block[]>()
    for (const b of all) if (!b.ride) rows.set(b.row, [...(rows.get(b.row) ?? []), b])
    for (const row of rows.values()) {
      if (row.some(b => b.cell.lift !== undefined)) { const y = boardOf(this.climb, this.flip).from.y; for (const b of row) { p.ink('iron'); p.box(b.x + b.w / 2 - 0.05, y, SIGN_Z - 0.1, b.x + b.w / 2 + 0.05, b.y - b.h, SIGN_Z); p.box(b.x + b.w / 2 - 0.2, y, SIGN_Z - 0.2, b.x + b.w / 2 + 0.2, y + 0.07, SIGN_Z + 0.1) } continue }
      const x0 = Math.min(...row.map(b => b.x)) - 0.12, x1 = Math.max(...row.map(b => b.x + b.w)) + 0.12, y = row[0]!.y - row[0]!.h * 0.32
      p.ink('iron'); p.box(x0, y - 0.03, D0 - 0.09, x1, y + 0.03, D0 - 0.03, { skip: '' })
      for (const x of [x0 + 0.1, x1 - 0.1]) p.box(x - 0.025, y - 0.025, 0, x + 0.025, y + 0.025, D0 - 0.06, { skip: 'fb' })
    }
    for (const b of all) if (b.ride && !b.cell.off) for (const x of [b.x + 0.12, b.x + b.w - 0.12]) { // a lift needs its two poles
      p.ink('iron'); p.box(x - 0.03, b.y - b.h - 0.2, D0 - 0.12, x + 0.03, b.ride.y + 0.3, D0 - 0.06, { skip: '' })
    }
    p.flag = 4
  }

  private tile(k: Kit, b: Block, how: How, many: boolean): void {
    const p = k.p, g = Math.min(0.035, b.w * 0.04), x0 = b.x + g, x1 = b.x + b.w - g, y1 = b.y, y0 = b.y - b.h, hot = this.bright?.row === b.row && this.bright.col === b.col
    if (b.cell.text === ' ' && how !== 'wrong') return
    const label = b.cell.text, cols = Math.max(1, [...label].length), size = Math.min((b.h * 0.94) / 0.95, ((b.w - 2 * g) * 0.94) / (cols * 0.62)), base = y0 + (b.h - size * 0.7) / 2 + (b.cell.tag ? b.h * 0.1 : 0)
    const r = Math.min(0.13, b.h * 0.2, b.w * 0.2)
    p.group(() => {
      if (how === 'wrong') { p.move((x0 + x1) / 2, y1, 0.12); p.rz(((b.col * 37 + b.row * 11) % 5 - 2) * 0.035 + 0.05); p.move(-(x0 + x1) / 2, -y1, 0) }
      const z = D1
      if (how === 'solid' || how === 'wrong') {
        const front = how === 'wrong' ? 'wrong' : b.cell.coat === 'blue' ? 'lampMint' : 'paper'
        p.ink(front, PAT.flat); const id = p.id
        if (many) p.box(x0, y0, D0, x1, y1, z)
        else p.slab(round(x0, y0, x1, y1, r), D0, z, { smooth: 0.5 })
        if (how === 'solid') { p.ink('paperTop', PAT.flat); p.quad([x0 + r * 0.7, y1 + 0.004, z], [x1 - r * 0.7, y1 + 0.004, z], [x1 - r * 0.7, y1 + 0.004, D0], [x0 + r * 0.7, y1 + 0.004, D0]) }
        p.ink(how === 'solid' ? 'paperInk' : 'wrongInk'); p.id = id
        write(p, this.g, label, (x0 + x1) / 2, base, z + 0.012, size)
        if (b.cell.tag) write(p, this.g, b.cell.tag, (x0 + x1) / 2, y0 + b.h * 0.05, z + 0.012, size * 0.42)
      } else {
        p.ink('ghostPane', PAT.flat); p.id = 246; p.poly(round(x0, y0, x1, y1, r), D0 + 0.05)
        const ring = round(x0, y0, x1, y1, r).map(([x, y]) => [x, y, z] as V3); ring.push(ring[0]!)
        const wide = Math.max(0.03, Math.min(0.055, b.h * 0.07))
        if (!many || b.w > 0.3) this.dashes(k, ring, Math.min(0.24, b.w * 0.24), Math.min(0.15, b.w * 0.15), hot ? wide * 1.7 : wide)
        p.ink(how === 'said' ? 'said' : 'ghost'); p.id = 247
        write(p, this.g, label, (x0 + x1) / 2, base, z - 0.02, size, { outline: how === 'want' })
        if (b.cell.tag) { p.ink('ghost'); p.id = 247; write(p, this.g, b.cell.tag, (x0 + x1) / 2, y0 + b.h * 0.05, z - 0.02, size * 0.42) }
      }
    })
  }
  private dashes(k: Kit, path: V3[], on: number, off: number, w: number): void {
    const p = k.p, was = k.dash
    k.dash = (q: V3[], width = w) => { // the kit's dash, but in ink that shows by night and by day
      const L: V3[] = [], R: V3[] = []
      q.forEach((c, i) => { const a = q[Math.max(0, i - 1)]!, b = q[Math.min(q.length - 1, i + 1)]!, dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, h = width / 2 / m; L.push([c[0] - dy * h, c[1] + dx * h, c[2]]); R.push([c[0] + dy * h, c[1] - dx * h, c[2]]) })
      p.ink('ghost', PAT.flat); p.id = 248
      for (let i = 1; i < q.length; i++) p.quad(R[i - 1]!, R[i]!, L[i]!, L[i - 1]!)
    }
    k.dashes(path, on, off, w); k.dash = was
  }

  /** Lifts go up when somebody stands on them and come back for the next one. */
  private ride = 0
  update(dt: number, on: Ledge | null): void {
    this.since += dt
    if (!this.rides.length) return
    const mine = this.rides.some(r => r.ledge === on)
    this.ride = Math.min(1.25, Math.max(-0.4, this.ride + dt * (mine ? 0.62 : -0.5)))
    const t = Math.min(1, Math.max(0, this.ride)), k = t * t * (3 - 2 * t), r0 = this.rides[0]!
    for (const r of this.rides) r.ledge.y = r.y0 + (r.y1 - r.y0) * k
    this.lift.position.y = (r0.y1 - r0.y0) * k
  }
  dispose(): void { for (const m of [this.still, this.moving]) m?.geometry.dispose(); this.group.removeFromParent() }
}
