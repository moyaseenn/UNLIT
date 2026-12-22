/**
 * A program's answer. This is the stage's Board made of real things (rack.ts, lanterns.ts).
 *
 * While somebody writes, it hangs small under the sign with the code: what the program should say is dark, what it says takes fire, and what's
 * wrong hangs crooked. When it's right the house says it: big lanterns on the front turn round, burn one after the other, and hold you.
 */
import { Group, Vector3, type RawShaderMaterial } from 'three'
import type { Glyphs } from '../render/glyphs'
import type { Board as StageBoard, Cell as At } from '../stage/board'
import type { Ledge } from '../move/body'
import { Lanterns, type Box } from './lanterns'
import { boardOf, type Climb } from './lot'
import type { V3 } from './pen'
import { bridge, DEEP, hoist, ladder, OUT, poles, rack, rimOf, strings, type Look, type Row, type Wall } from './rack'
import { broken, hung, layout, places, type Block, type Cell, type Shape } from './shape'
import { yawAt, type Lot } from './strip'
import type { World } from './world'

/** more letters than this, and every word gets one long lantern */
const MANY = 26
const FRONT = OUT + DEEP / 2
/** seconds until the first lantern takes fire, and from the first to the last */
const START = 0.25, SPREAD = 1.1

/** Where the small ones hang: the middle of the beam's lower edge in the world, how it is turned, and the room there in metres of the world. letter: no letter gets wider than this. rise: how high the beam is, the flame runs along on it. */
export interface Peg { at: V3; yaw: number; wide: number; high: number; letter: number; rise: number }

export class Answer implements StageBoard {
  readonly group = new Group()
  readonly ledges: Ledge[] = []
  goal: Shape | null = null
  private told: Shape | null = null
  lit = false
  private bright: At | null = null
  /** on the house, and under the sign */
  private big: Lanterns
  private small: Lanterns | null = null
  private peg: Peg | null = null
  /** where each block hangs under the sign, in the metres of the house, and what one of those is there */
  private places = new Map<string, Block>(); private scale = 1
  /** nothing moves any more, so all of it is one piece */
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
    this.lot = w.lot(i); this.flip = w.island.lots[i]!.flip; this.big = new Lanterns(w, g, mat, i)
    this.group.position.set(...w.out(this.lot, 0, 0, 0)); this.group.rotation.y = yawAt(this.lot.s); this.group.add(this.big.group)
  }

  // ---- what the stage asks for
  want(s: Shape | null): void {
    if (this.small && s && JSON.stringify(s) === JSON.stringify(this.goal)) return // the same as before: what has been said about it stays, or every board would turn twice
    this.goal = s; this.told = null; this.lit = false; this.quiet = false; this.draw()
  }
  got(s: Shape | null): void { this.told = s; this.draw() }
  solid(on: boolean): void { if (on && !this.told) this.told = this.goal; if (on && !this.lit) this.since = 0; this.lit = on; if (!on) this.quiet = false; this.draw() }
  /** what stands there now */
  get shown(): Shape | null { return this.told ?? this.goal }
  /** Lit for good, as it was the last time you were here. */
  keep(s: Shape): void { this.goal = this.told = s; this.lit = true; this.since = 99; this.quiet = true; this.draw() }
  moth(at: At | null): void { this.mothAt = at ? this.point(at.row, at.col, 0.32) : null }
  touch(at: At | null): void { if (at?.row === this.bright?.row && at?.col === this.bright?.col) return; this.bright = at; if (at) (this.small ?? this.big).touch(at.row, at.col) }
  spot(row: number, col: number): { x: number; y: number } { return this.w.project(this.point(row, col, 0.16)) }
  /** Where the house says it, as a box on the page: what somebody says about it lies beside it and never on it. */
  get front(): { x0: number; y0: number; x1: number; y1: number } | null {
    const all = this.blocks().filter(b => b.cell.text !== ' ').flatMap(b => [[b.x, b.y], [b.x + b.w, b.y - b.h]].map(([x, y]) => this.w.project(this.w.out(this.lot, x!, y!, FRONT)))), xs = all.map(p => p.x), ys = all.map(p => p.y)
    return all.length ? { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) } : null
  }
  get low(): number | null {
    if (!this.small || !this.peg || !this.places.size) return null
    return Math.max(...[...this.places.values()].map(b => this.w.project(this.world(b.x, b.y - b.h, FRONT)).y))
  }
  at(x: number, y: number): At | null {
    let best: At | null = null, far = 1e9
    for (const b of this.blocks()) {
      const q = this.placeOf(b), a = this.w.project(this.world(q.x, q.y, FRONT)), c = this.w.project(this.world(q.x + q.w, q.y - q.h, FRONT))
      const pad = 6, in_ = x > Math.min(a.x, c.x) - pad && x < Math.max(a.x, c.x) + pad && y > Math.min(a.y, c.y) - pad && y < Math.max(a.y, c.y) + pad
      const d = Math.hypot(x - (a.x + c.x) / 2, y - (a.y + c.y) / 2)
      if (in_ && d < far) { far = d; best = { row: b.row, col: b.col } }
    }
    return best
  }

  // ---- under the sign, or on the house
  /** Hang it small under the sign (every frame, the sign moves), or null: from now on it's only on the house. */
  hang(p: Peg | null): void {
    const was = this.peg; this.peg = p
    if (!p) { if (this.small) { this.small.dispose(); this.small = null; this.draw() } return }
    if (!this.small) { this.small = new Lanterns(this.w, this.g, this.mat); this.w.scene.add(this.small.group) }
    if (!was || Math.abs(was.wide - p.wide) + Math.abs(was.high - p.high) + Math.abs(was.letter - p.letter) > 1e-3) this.draw()
    this.follow()
  }
  private follow(): void { const g = this.small?.group, p = this.peg; if (g && p) { g.position.set(...p.at); g.rotation.set(0, p.yaw, 0); g.scale.setScalar(this.scale); g.translateZ(-OUT * this.scale); g.updateMatrixWorld(true) } }
  private free = false
  /** Any word will do here, so its places are there before anybody has opened the program. */
  invite(): void { if (!this.free) { this.free = true; this.draw() } }
  private flown = false
  /** It was right: now the house says it, in this many seconds from the first letter to the last. */
  fly(seconds = SPREAD): void { this.flown = true; this.since = 0; this.draw(seconds) }

  // ---- where things are
  private place(s: Shape): Block[] {
    const B = boardOf(this.climb, this.flip); if (!this.any) return layout(s, B)
    // under the plank that is always there, as big as it goes: a long sentence gets two or three lines
    const { lines, w, h } = broken(s.rows, B.x1 - B.x0 - 0.74, n => Math.min(1.22, (UNDER / n) * 0.92)), high = Math.min(UNDER, lines.length * h * 1.09)
    return lines.flatMap((line, k) => Array.from({ length: line.to - line.from }, (_, c): Block => ({
      row: line.row, col: line.from + c, cell: s.rows[line.row]![line.from + c]!, x: (B.x0 + B.x1 - (line.to - line.from) * w) / 2 + c * w, y: this.top - 0.24 - (UNDER - high) / 2 - k * h * 1.09, w, h,
    })))
  }
  /** Any word will do: there are only places for letters. */
  private get any(): boolean { const g = this.goal; return this.free || (g?.kind === 'text' && g.rows.some(r => r.some(c => c.text === ''))) }
  /** how high that plank lies */
  private get top(): number { const B = boardOf(this.climb, this.flip); return (B.from.y + B.to.y) / 2 }
  /** What was said has lanterns of its own, as many as it needs: any word would do, or it is longer than there is wall beside the goal. */
  private get own(): boolean {
    const g = this.goal, t = this.told; if (!g || !t) return false
    if (this.any) return t.rows.some((row, r) => row.length > (g.rows[r]?.length ?? 0))
    if (g.kind !== 'text' || t.kind !== 'text') return false
    const goal = this.place(g), edge = boardOf(this.climb, this.flip).x1 + 0.15
    return t.rows.some((row, r) => { const here = goal.filter(b => b.row === r), last = here[here.length - 1]; return !!last && last.x + last.w * (row.length - here.length + 1) > edge })
  }
  /** Everything that hangs there now, in the places of the goal where there is one. */
  private blocks(): Block[] {
    const goal = this.goal && !this.own ? this.place(this.goal) : [], said = this.told ? this.placed(goal) : []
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
  private placeOf(b: Block): Block { return (this.small && this.places.get(`${b.row},${b.col}`)) || b }
  private world(x: number, y: number, z: number): V3 { if (!this.small) return this.w.out(this.lot, x, y, z); P.set(x, y, z); this.small.group.localToWorld(P); return [P.x, P.y, P.z] }
  /** The middle of one of them, or where it would hang if there were one. */
  private middle(row: number, col: number): [number, number] {
    const all = this.blocks().map(b => this.placeOf(b)), b = all.find(b => b.row === row && b.col === col)
    if (b) return [b.x + b.w / 2, b.y - b.h / 2]
    const last = all.filter(b => b.row === row).pop(), B = boardOf(this.climb, this.flip)
    if (last) return [this.small ? last.x + last.w * (1.5 + col - last.col) : Math.min(B.x1, last.x + last.w * (1.5 + col - last.col)), last.y - last.h / 2]
    return this.small ? [0, -0.8] : [(B.x0 + B.x1) / 2, (B.from.y + B.to.y) / 2]
  }
  private point(row: number, col: number, z: number): V3 { return this.world(...this.middle(row, col), FRONT + z) }
  /** On the lower beam, right over one of the small boards. null while none hang there (in a guessing round they come with the first right answer): nobody runs to a place that doesn't exist. */
  over(row: number, col: number): { x: number; y: number } | null {
    if (!this.small || !this.peg || !this.places.size || !(this.scale > 0)) return null
    const p = this.w.project(this.world(this.middle(row, col)[0], this.peg.rise / this.scale, FRONT))
    return Number.isFinite(p.x + p.y) ? p : null
  }

  // ---- drawing
  private draw(spread = SPREAD): void {
    // Whoever stands on a board stands on this very one, also when it's drawn anew: so a board keeps its ledge and only gets new numbers.
    const had = new Map(this.ledges.map(l => [l.id, l])), stand = (l: Ledge): Ledge => { const o = Object.assign(had.get(l.id) ?? l, l); this.ledges.push(o); return o }
    this.ledges.length = 0; this.rides = []; this.lamps = []; this.big.lift.position.y = 0; this.ride = 0
    if (!this.lit) this.flown = false
    const all = this.blocks(), here = !this.small || this.flown // does the house say it already?
    if (!here) this.under(all)
    // until then the house only shows where something is going to hang, and has nothing to do while somebody types
    const on = here && !(this.any && !this.told) ? all : this.any ? this.place(places('HELLO')) : this.goal ? this.place(this.goal) : all
    this.hold(on)
    const boxes = this.boxes(on, here ? (this.lit ? 'lit' : 'said') : 'blank')
    if (this.quiet) this.big.rest(boxes); else this.big.show(boxes, this.lit && here ? START : 0, this.lit ? spread : 0.3)
    if (!this.lit) return
    const said = all.filter(b => !b.cell.off && b.cell.text !== ' '), B = boardOf(this.climb, this.flip)
    if (this.any) stand({ id: `a${this.lot.i}.${this.climb}.top`, x0: this.lot.s + B.x0, x1: this.lot.s + B.x1, y: this.lot.y + this.top, lit: true })
    else for (const s of said) {
      const l = stand({ id: `a${this.lot.i}.${this.climb}.${s.row}.${s.col}`, x0: this.lot.s + s.x, x1: this.lot.s + s.x + s.w, y: this.lot.y + s.y, lit: true, thick: s.h })
      if (s.ride) this.rides.push({ ledge: l, y0: this.lot.y + s.y, y1: this.lot.y + s.ride.y })
    }
    if (!said.length || !here) return
    const x0 = Math.min(...said.map(s => s.x)), x1 = Math.max(...said.map(s => s.x + s.w)), ys = said.map(s => s.y), y = (Math.min(...ys) + Math.max(...ys)) / 2, n = Math.max(1, Math.round((x1 - x0) / 3.4))
    for (let i = 0; i < n; i++) this.lamps.push({ p: this.w.out(this.lot, x0 + ((i + 0.5) * (x1 - x0)) / n, y - 0.3, 1.9), r: 4.6, after: this.quiet ? 0 : START + (i / n) * spread })
  }
  /** Which lanterns that makes, and what can be read on them. right: how a letter looks that is right. */
  private boxes(all: Block[], right: Look, goal: Look = 'blank'): Box[] {
    const text = (this.told ?? this.goal)?.kind === 'text', many = all.filter(b => b.cell.text !== ' ').length > MANY, out: Box[] = []; let last: { col: number; box: Box } | null = null
    const fits = (c: Cell, g?: Cell): boolean => this.any || !this.goal || (!!g && g.text === c.text && !g.off === !c.off && g.tag === c.tag)
    // Beside something wrong the rest of the goal says nothing, or the two would be read as one word.
    const rest: Look = !this.lit && this.told?.rows.some((r, i) => r.some((c, k) => !fits(c, this.goal?.rows[i]?.[k]))) ? 'blank' : goal
    for (const b of all) {
      const said = this.told?.rows[b.row]?.[b.col] === b.cell
      // Under the sign a space is a board with nothing on it, or the rod in the gap would look like a dash.
      if (b.cell.text === ' ') { last = null; if (text && goal === 'want') out.push({ row: b.row, col: b.col, x: b.x + b.w / 2, y: b.y - b.h / 2, w: b.w * 0.94, h: b.h, look: said && !fits(b.cell, this.goal?.rows[b.row]?.[b.col]) ? 'wrong' : 'want', words: [], fixed: false }); continue }
      const look: Look = right === 'blank' ? 'blank' : b.cell.off ? goal : !(said || this.lit) ? rest : this.lit || fits(b.cell, this.goal?.rows[b.row]?.[b.col]) ? right : 'wrong'
      const gap = Math.min(0.03, b.w * 0.05), w = b.w - 2 * gap, rim = rimOf(w, b.h), cols = Math.max(1, [...b.cell.text].length), size = Math.min((b.h - 2 * rim) * (b.cell.tag ? 0.78 : 0.99), (w - (b.w === CLOSE ? 0 : 2 * rim) - 0.02) / (cols * 0.6))
      const words = look === 'blank' && !b.ride ? [] : [{ text: b.cell.text, x: 0, y: -size * 0.35 + (b.cell.tag ? b.h * 0.1 : 0), size }, ...(b.cell.tag ? [{ text: b.cell.tag, x: 0, y: -b.h / 2 + rim + b.h * 0.04, size: size * 0.42 }] : [])]
      const one = many || (text && digit(b) && /\d/.test(last?.box.words[last.box.words.length - 1]?.text ?? '')) // one long lantern for the whole word, and for a number, so 11 isn't read as 1 and 1
      if (one && last && last.box.row === b.row && Math.abs(last.box.y - b.y + b.h / 2) < 0.01 && (!text || last.col === b.col - 1) && last.box.look === look && last.box.coat === b.cell.coat) {
        const o = last.box, x0 = o.x - o.w / 2, x1 = b.x + b.w - gap, x = (x0 + x1) / 2; for (const q of o.words) q.x += o.x - x; for (const q of words) o.words.push({ ...q, x: b.x + b.w / 2 - x }); o.x = x; o.w = x1 - x0; last.col = b.col; continue
      }
      const box: Box = { row: b.row, col: b.col, x: b.x + b.w / 2, y: b.y - b.h / 2, w, h: b.h, look, words, fixed: !!b.ride, coat: b.cell.coat }; out.push(box); last = { col: b.col, box }
    }
    return out
  }
  /** The small ones: what it should say is dark, what it says burns. */
  private under(all: Block[]): void {
    const p = this.peg!, list = all.filter(b => b.row >= 0), text = (this.told ?? this.goal)?.kind === 'text', small: Block[] = []; let rows: Row[]
    if (text) {
      // Letters are all the same size and start on the left, like on a page. There's room for a few more, so a new one only has to hang itself up beside the others.
      const lines = [...new Set(list.map(b => b.row))].sort((a, b) => a - b), cols = Math.max(0, ...list.map(b => b.col)) + 1, room = this.any ? [9, 13, 19, 28, 40, 60].find(n => n >= cols) ?? cols : cols
      const s = (this.scale = Math.min(p.letter, p.wide / (room + 0.7), p.high / (HOOK + lines.length * (TALL + 0.22)))), x0 = -p.wide / 2 / s + 0.35
      lines.forEach((line, n) => {
        const row = list.filter(b => b.row === line).sort((a, b) => a.col - b.col); let x = x0
        row.forEach((b, i) => { const w = digit(b) && (digit(row[i - 1]) || digit(row[i + 1])) ? CLOSE : 1; small.push({ ...b, x, y: -HOOK - n * (TALL + 0.22), w, h: TALL, ride: undefined }); x += w })
      })
      rows = rowsOf(small, true); if (this.any) rows[0]!.x1 = x0 + room
    } else {
      const h = hung(list); this.scale = Math.min(p.wide / (h.wide + 0.3), p.high / (h.high + HOOK), p.letter / h.letter)
      for (const b of list) { const q = h.at.get(b)!; small.push({ ...b, x: q.x - h.wide / 2, y: -HOOK - q.y, ride: undefined }) }
      rows = rowsOf(small)
    }
    this.places = new Map(small.map(b => [`${b.row},${b.col}`, b])); const s = this.scale, tall = small.some(b => b.cell.lift !== undefined)
    if (!small.length) { this.small!.hold('', () => {}); this.small!.show([]); return }
    this.small!.hold(JSON.stringify([rows, tall, tall && small.map(b => b.y)]), put => (tall ? strings(put, small.map(b => ({ x0: b.x, x1: b.x + b.w, y: b.y, h: b.h })), s) : ladder(put, rows, s)))
    this.small!.show(this.boxes(small, 'lit', 'want'), 0, 0.5); this.follow()
  }
  /** What holds the big ones: it is there before anybody has said a word. */
  private hold(all: Block[]): void {
    const foot = this.climb === 0 || this.climb === 3 ? boardOf(this.climb, this.flip).from.y : null, wall: Wall = (x, y) => this.w.wall(this.i, x, y), rides = all.filter(b => b.ride), tall = all.filter(b => b.cell.lift !== undefined), rows = rowsOf(all.filter(b => !b.ride && b.cell.lift === undefined))
    const row = (b: Block): Row => ({ x0: b.x, x1: b.x + b.w, y: b.y, h: b.h })
    if (this.any) { const B = boardOf(this.climb, this.flip), rods = rows.map(r => r.y - r.h / 2); this.big.hold('any' + rods.map(y => y.toFixed(2)).join(), put => bridge(put, B.x0, B.x1, this.top, rods, foot ?? B.from.y)); return }
    this.big.hold(all.length ? JSON.stringify([rows, rides.map(b => [row(b), b.ride]), tall.map(row)]) : '', put => {
      if (rows.length) rack(put, rows, foot, wall)
      rides.forEach((b, i) => hoist(put, 'h' + i, row(b), b.ride!.y, foot, wall))
      if (tall.length) poles(put, tall.map(row), boardOf(this.climb, this.flip).from.y, foot, wall)
    })
  }

  /** Lifts go up when somebody stands on them and come back for the next one. feet: every board that somebody stands on right now */
  private ride = 0
  update(dt: number, feet: readonly (Ledge | null)[]): void {
    this.since += dt; this.small?.step(dt)
    if (this.big.loose && this.big.step(dt) && this.lit && !this.quiet && this.since > 1 && (!this.small || this.flown)) { this.quiet = true; this.big.rest(this.boxes(this.blocks(), 'lit')) }
    if (!this.rides.length) return
    const mine = this.rides.some(r => feet.includes(r.ledge))
    this.ride = Math.min(1.25, Math.max(-0.4, this.ride + dt * (mine ? 0.62 : -0.5)))
    const t = Math.min(1, Math.max(0, this.ride)), k = t * t * (3 - 2 * t), r0 = this.rides[0]!
    for (const r of this.rides) r.ledge.y = r.y0 + (r.y1 - r.y0) * k
    this.big.lift.position.y = (r0.y1 - r0.y0) * k
  }
  dispose(): void { this.small?.dispose(); this.big.dispose(); this.group.removeFromParent() }
}
const P = new Vector3()
/** The small ones: how far the first row hangs below the beam, and how high a letter's lantern is when it is 1 wide. */
const HOOK = 0.34, TALL = 1.3
/** how wide a digit is there that has another one beside it */
const CLOSE = 0.78
const digit = (b?: Block): boolean => !!b && /^\d$/.test(b.cell.text)
/** the room for letters between the plank and the ground, where any word will do */
const UNDER = 1.36
/** The lines a rod has to go through. (A long row can have two or three.) spaces: they hang there too. */
function rowsOf(all: Block[], spaces = false): Row[] {
  const rows = new Map<string, Row>()
  for (const b of all) { if (b.cell.text === ' ' && !spaces) continue; const key = `${b.row},${b.y.toFixed(3)}`, r = rows.get(key); if (r) { r.x0 = Math.min(r.x0, b.x); r.x1 = Math.max(r.x1, b.x + b.w); r.h = Math.max(r.h, b.h) } else rows.set(key, { x0: b.x, x1: b.x + b.w, y: b.y, h: b.h }) }
  return [...rows.values()]
}
