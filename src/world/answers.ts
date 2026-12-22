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
import { Roll } from './roll'
import { boardOf, type Climb } from './lot'
import type { V3 } from './pen'
import { bridge, DEEP, hoist, ladder, OUT, poles, rack, rimOf, rung, strings, type Look, type Row, type Wall } from './rack'
import { broken, hung, layout, places, ROW, TALL, type Block, type Cell, type Shape } from './shape'
import { yawAt, type Lot } from './strip'
import type { World } from './world'

/** more letters than this, and every word gets one long lantern */
const MANY = 26
/** the wood before the first and behind the last letter of such a board, in letters */
const AIR = 0.25
const FRONT = OUT + DEEP / 2
/** seconds until the first lantern takes fire, from the first to the last, and until the sign is out of the way, when what they hang on has to come first */
const START = 0.35, SPREAD = 1.1, CLEARS = 0.75
/** so many letters in front of the small boards their light seems to come from */
const GLOW = 4.5

/** Where the small ones hang: the middle of the beam's lower edge in the world, how it is turned, and the room there in metres of the world. deep: and how far down it may reach when more is said than anybody thought of. letter: no letter gets wider than this, most: so many of them stand side by side on this floor. rise: how high the beam is, the flame runs along on it. */
export interface Peg { at: V3; yaw: number; wide: number; high: number; deep: number; letter: number; most: number; rise: number }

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
  /** the light of the small boards that have been said, one of the lamps: every one of them burns a little */
  private glow: { p: V3; r: number; after: number } | null = null
  /** 0 when it has just turned solid, counts seconds */
  since = 99

  private readonly lot: Lot
  private readonly flip: number
  constructor(private w: World, private i: number, readonly climb: Climb, private mat: RawShaderMaterial, private g: Glyphs) {
    this.lot = w.lot(i); this.flip = w.island.lots[i]!.flip; this.big = new Lanterns(w, g, mat, i)
    this.group.position.set(...w.out(this.lot, 0, 0, 0)); this.group.rotation.y = yawAt(this.lot.s); this.group.add(this.big.group)
  }

  /** everything the program is going to say: its longest line, how many lines, and all its letters. The small boards are made for that, so none of them changes its size or its kind while it runs */
  private coming = { cols: 0, lines: 0, letters: 0 }
  room(cols: number, lines: number, letters: number): void { this.coming = { cols, lines: Math.min(lines, 16), letters } }

  // ---- what the stage asks for
  want(s: Shape | null, after = 0): void {
    this.later = after > 0 ? { goal: s, in: after } : null; if (this.later) return
    if (this.small && s && JSON.stringify(s) === JSON.stringify(this.goal)) return // the same as before: what has been said about it stays, or every board would turn twice
    this.goal = s; this.lit = false; this.quiet = false; if (s) this.told = null // (null: there's nothing to compare it with any more, but what came out stays up until somebody takes it down)
    this.draw()
  }
  /** what it's going to say in so many seconds */
  private later: { goal?: Shape | null; told?: Shape | null; in: number } | null = null
  private now(): void { const l = this.later; if (!l) return; if (l.goal !== undefined) this.want(l.goal); this.later = null; if (l.told !== undefined) this.got(l.told) }
  /** This is what came out. goal: and this is what should come out, if nobody has said that before */
  got(s: Shape | null, goal?: Shape, after = 0): void {
    if (after > 0) { this.later = { goal, told: s, in: after }; return }
    if (goal) { this.goal = goal; this.later = null; this.lit = this.quiet = false } else if (s) this.now(); else if (this.later) delete this.later.told
    const empty = s?.kind === 'text' ? s.rows.findIndex((r, n) => !r.length && n >= (this.told?.rows.length ?? 0)) : -1
    this.told = s; this.draw(); if (empty >= 0) this.small?.roll?.nudge(empty) // an empty line was said: nothing hangs on it, but it moves
  }
  solid(on: boolean): void { this.now(); if (on && !this.told) this.told = this.goal; if (on && !this.lit) this.since = 0; this.lit = on; if (!on) this.quiet = false; this.draw() }
  /** what stands there now */
  get shown(): Shape | null { return this.told ?? this.goal }
  /** Lit for good, as it was the last time you were here. */
  keep(s: Shape): void { this.later = null; this.goal = this.told = s; this.lit = true; this.since = 99; this.quiet = true; this.draw() }
  moth(at: At | null): void { this.mothAt = at ? this.point(at.row, at.col, 0.32) : null }
  touch(at: At | null): void { if (at?.row === this.bright?.row && at?.col === this.bright?.col) return; this.bright = at; if (at) (this.small ?? this.big).touch(at.row, at.col) }
  spot(row: number, col: number): { x: number; y: number } { return this.w.project(this.point(row, col, 0.16)) }
  /** Where the house says it, as a box on the page: what somebody says about it lies beside it and never on it. */
  get front(): { x0: number; y0: number; x1: number; y1: number } | null {
    const all = this.blocks().filter(b => b.cell.text !== ' ').flatMap(b => [[b.x, b.y], [b.x + b.w, b.y - b.h]].map(([x, y]) => this.w.project(this.w.out(this.lot, x!, y!, FRONT)))), xs = all.map(p => p.x), ys = all.map(p => p.y)
    return all.length ? { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) } : null
  }
  /** how far down the small boards reach, and what holds them, in pixels of the page */
  get low(): number | null {
    const all = [...this.places.values()], f = this.first; if (!this.small || !this.peg || !(all.length || f)) return null
    return this.w.project(this.world(0, Math.min(...all.map(b => b.y - b.h), f ? f.y(this.rows - 1) - 0.2 : 0), FRONT)).y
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
    const was = this.peg; this.peg = p; this.steady = !!was && !!p && Math.hypot(...p.at.map((v, i) => v - was.at[i]!)) < 2e-4
    if (!p) { if (this.small) { this.small.dispose(); this.small = null; this.draw() } return }
    if (!this.small) { this.small = new Lanterns(this.w, this.g, this.mat, undefined, new Roll(this.w)); this.w.scene.add(this.small.group) }
    if (!was || Math.abs(was.wide - p.wide) + Math.abs(was.high - p.high) + Math.abs(was.deep - p.deep) + Math.abs(was.letter - p.letter) > 1e-3) this.draw()
    this.follow()
  }
  private follow(): void { const g = this.small?.group, p = this.peg; if (g && p) { g.position.set(...p.at); g.rotation.set(0, p.yaw, 0); g.scale.setScalar(this.scale); g.translateZ(-OUT * this.scale); g.updateMatrixWorld(true) } }
  /** the sign hangs still */
  private steady = false
  /** nothing turns any more, not under the sign and not on the house */
  still(): boolean { return !this.later && !this.small?.moves && (!this.lit || this.quiet || !this.big.moves) }
  private free = false
  /** Any word will do here, so its places are there before anybody has opened the program. */
  invite(): void { if (!this.free) { this.free = true; this.draw() } }
  private flown = false
  /** It was right: now the house says it, in this many seconds from the first letter to the last. When its boards don't hang there yet they are drawn open on their rods, and what hung there before is folded away first. */
  fly(seconds = SPREAD): void {
    this.flown = true; this.since = 0
    const all = this.blocks(), new_ = !this.big.hangs(this.boxes(all, 'blank')), ends = all.flatMap(b => [b.x, b.x + b.w]), x = this.any ? (Math.min(...ends) + Math.max(...ends)) / 2 : Math.min(...ends)
    const comes = new_ && all.length > 0 && !this.quiet, go = (): void => { this.draw(seconds); if (comes) this.big.unfold(x, CLEARS) }
    this.wait = comes ? CLEARS + START : START
    if (comes && this.big.loose) this.big.fold(x, go); else go()
  }
  private wait = START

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
    if (this.small && this.first && !last) return [this.first.x + col + 0.5, this.first.y(row)] // where a letter would hang, in an empty line too
    if (last) return [this.small ? last.x + last.w * (1.5 + col - last.col) : Math.min(B.x1, last.x + last.w * (1.5 + col - last.col)), last.y - last.h / 2]
    return this.small ? [0, -0.8] : [(B.x0 + B.x1) / 2, (B.from.y + B.to.y) / 2]
  }
  private point(row: number, col: number, z: number): V3 { return this.world(...this.middle(row, col), FRONT + z) }
  /** how many lines hang there */
  private rows = 0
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
    this.ledges.length = 0; this.rides = []; this.lamps = this.glow ? [this.glow] : []; this.big.lift.position.y = 0; this.ride = 0
    if (!this.lit) this.flown = false
    const all = this.blocks(), here = !this.small || this.flown // does the house say it already?
    if (!here) this.under(all)
    // until then nothing new comes up on the house, or it would pop in behind the sign while a program runs. Only the places for any word have been there all the time
    const on = here && !(this.any && !this.told) ? all : this.free ? this.place(places('HELLO')) : []
    this.hold(on)
    const boxes = this.boxes(on, here ? (this.lit ? 'lit' : 'said') : 'blank')
    if (this.quiet) this.big.rest(boxes); else this.big.show(boxes, this.lit && here ? this.wait : 0, this.lit ? spread : 0.3)
    if (!this.lit) return
    const said = all.filter(b => !b.cell.off && b.cell.text !== ' '), B = boardOf(this.climb, this.flip)
    if (this.any) stand({ id: `a${this.lot.i}.${this.climb}.top`, x0: this.lot.s + B.x0, x1: this.lot.s + B.x1, y: this.lot.y + this.top, lit: true })
    else for (const s of said) {
      const l = stand({ id: `a${this.lot.i}.${this.climb}.${s.row}.${s.col}`, x0: this.lot.s + s.x, x1: this.lot.s + s.x + s.w, y: this.lot.y + s.y, lit: true, thick: s.h })
      if (s.ride) this.rides.push({ ledge: l, y0: this.lot.y + s.y, y1: this.lot.y + s.ride.y })
    }
    if (!said.length || !here) return
    const x0 = Math.min(...said.map(s => s.x)), x1 = Math.max(...said.map(s => s.x + s.w)), ys = said.map(s => s.y), y = (Math.min(...ys) + Math.max(...ys)) / 2, n = Math.max(1, Math.round((x1 - x0) / 3.4))
    for (let i = 0; i < n; i++) this.lamps.push({ p: this.w.out(this.lot, x0 + ((i + 0.5) * (x1 - x0)) / n, y - 0.3, 1.9), r: 4.6, after: this.quiet ? 0 : this.wait + (i / n) * spread })
  }
  /** So many letters that every word is one board? */
  private many(all: Block[]): boolean { return all.filter(b => b.cell.text !== ' ').length > MANY }
  /** Which lanterns that makes, and what can be read on them. right: how a letter looks that is right. */
  private boxes(all: Block[], right: Look, goal: Look = 'blank'): Box[] {
    const text = (this.told ?? this.goal)?.kind === 'text', many = this.many(all) || (goal === 'want' && this.coming.letters > MANY), out: Box[] = []; let last: { col: number; box: Box } | null = null
    const fits = (c: Cell, g?: Cell): boolean => this.any || !this.goal || (!!g && g.text === c.text && !g.off === !c.off && g.tag === c.tag)
    // Beside something wrong the rest of the goal says nothing, or the two would be read as one word.
    const rest: Look = !this.lit && this.told?.rows.some((r, i) => r.some((c, k) => !fits(c, this.goal?.rows[i]?.[k]))) ? 'blank' : goal
    for (const b of all) {
      const said = this.told?.rows[b.row]?.[b.col] === b.cell
      // Under the sign a space is a board with nothing on it, or the rod in the gap would look like a dash.
      if (b.cell.text === ' ') { last = null; if (text && goal === 'want') out.push({ row: b.row, col: b.col, x: b.x + b.w / 2, y: b.y - b.h / 2, w: b.w * 0.94, h: b.h, look: said && !fits(b.cell, this.goal?.rows[b.row]?.[b.col]) ? 'wrong' : 'want', words: [], fixed: false }); continue }
      const look: Look = right === 'blank' ? 'blank' : b.cell.off ? goal : !(said || this.lit) ? rest : this.lit || fits(b.cell, this.goal?.rows[b.row]?.[b.col]) ? right : 'wrong'
      const gap = Math.min(0.03, b.w * 0.05), w = b.w - 2 * gap, air = many ? b.w * AIR : 0, rim = rimOf(w, b.h), cols = Math.max(1, [...b.cell.text].length), size = Math.min((b.h - 2 * rim) * (b.cell.tag ? 0.78 : 0.99), (w - (b.w === CLOSE ? 0 : 2 * rim) - 0.02) / (cols * 0.6))
      const words = look === 'blank' && !b.ride ? [] : [{ text: b.cell.text, x: 0, y: -size * 0.35 + (b.cell.tag ? b.h * 0.1 : 0), size }, ...(b.cell.tag ? [{ text: b.cell.tag, x: 0, y: -b.h / 2 + rim + b.h * 0.04, size: size * 0.42 }] : [])]
      const one = many || (text && digit(b) && /\d/.test(last?.box.words[last.box.words.length - 1]?.text ?? '')) // one long lantern for the whole word, and for a number, so 11 isn't read as 1 and 1
      if (one && last && last.box.row === b.row && Math.abs(last.box.y - b.y + b.h / 2) < 0.01 && (!text || last.col === b.col - 1) && last.box.look === look && last.box.coat === b.cell.coat) {
        const o = last.box, x0 = o.x - o.w / 2, x1 = b.x + b.w - gap + air, x = (x0 + x1) / 2; for (const q of o.words) q.x += o.x - x; for (const q of words) o.words.push({ ...q, x: b.x + b.w / 2 - x }); o.x = x; o.w = x1 - x0; last.col = b.col; continue
      }
      const box: Box = { row: b.row, col: b.col, x: b.x + b.w / 2, y: b.y - b.h / 2, w: w + 2 * air, h: b.h, look, words, fixed: !!b.ride, coat: b.cell.coat }; out.push(box); last = { col: b.col, box }
    }
    return out
  }
  /** The small ones: what it should say is dark, what it says burns. */
  private under(all: Block[]): void {
    const p = this.peg!, roll = this.small!.roll!, said = this.told?.kind === 'text' ? this.told : null, goal = this.goal?.kind === 'text' ? this.goal : null, small: Block[] = []
    if (said || (goal && !this.told)) {
      // Straight from what is said, line by line and letter by letter: a space is a board of its own, and an empty line is a rod with nothing on it.
      // (The house breaks long lines and leaves the space out there. Nobody may copy that.) All letters are the same size and start on the left, like on a page.
      const wrong = !!said && !!goal && !this.any && !this.lit && said.rows.some((r, n) => r.some((c, k) => goal.rows[n]?.[k]?.text !== c.text))
      const lines = Array.from({ length: Math.max(said?.rows.length ?? 0, goal?.rows.length ?? 0) }, (_, n): Cell[] => { const s = said?.rows[n] ?? [], g = wrong ? [] : goal?.rows[n] ?? []; return Array.from({ length: Math.max(s.length, g.length) }, (_, c) => s[c] ?? g[c]!) })
      // The ropes stay where they are, whatever is said on this floor. Only something longer than anybody thought of moves them. Too many lines take the room down to the keys, as big as the others: that's when somebody has to read them.
      const cols = Math.max(1, this.coming.cols, ...lines.map(l => l.length)), room = cols <= p.most ? p.most : [13, 19, 28, 40, 60].find(n => n >= cols) ?? cols
      const s = (this.scale = Math.min(p.letter, p.wide / (room + 0.7), p.deep / (HOOK + Math.max(lines.length, this.coming.lines) * ROW))), x0 = -p.wide / 2 / s + 0.35, rod = (n: number): number => (n < 0 ? 0 : -HOOK - n * ROW - TALL / 2)
      const x1 = x0 + room
      lines.forEach((cells, row) => {
        let x = x0; const digit = (c: number): boolean => /^\d$/.test(cells[c]?.text ?? '')
        cells.forEach((cell, col) => { const w = digit(col) && (digit(col - 1) || digit(col + 1)) ? CLOSE : 1; small.push({ row, col, cell, x, y: rod(row) + TALL / 2, w, h: TALL }); x += w })
      })
      this.first = { x: x0, y: rod }; this.rows = lines.length
      roll.hang(lines.map((_, n) => rod(n - 1)), 'text', JSON.stringify([x0, x1, s]), (put, n) => rung(put, x0 - 0.12, x1 + 0.12, rod(n - 1), rod(n), s), this.steady)
    } else {
      const list = all.filter(b => b.row >= 0), h = hung(list), s = (this.scale = Math.min(p.wide / (h.wide + 0.3), p.high / (h.high + HOOK), p.letter / h.letter)), tall = list.some(b => b.cell.lift !== undefined)
      for (const b of list) { const q = h.at.get(b)!; small.push({ ...b, x: q.x - h.wide / 2, y: -HOOK - q.y, ride: undefined }) }
      this.first = null
      const rows = tall ? small.map(b => ({ x0: b.x, x1: b.x + b.w, y: b.y, h: b.h })) : rowsOf(small)
      roll.hang(small.length ? [0] : [], tall ? 'strings' : 'rows', JSON.stringify([rows, s]), put => (tall ? strings(put, rows, s) : ladder(put, rows, s)), this.steady)
    }
    this.places = new Map(small.map(b => [`${b.row},${b.col}`, b]))
    this.small!.show(this.boxes(small, 'lit', 'want'), 0, 0.5); this.follow()
  }
  /** where the letters of a text hang there: the first one of each line, and how high the rod of line n is */
  private first: { x: number; y: (n: number) => number } | null = null
  /** What holds the big ones: it is there before anybody has said a word. */
  private hold(all: Block[]): void {
    const foot = this.climb === 0 || this.climb === 3 ? boardOf(this.climb, this.flip).from.y : null, wall: Wall = (x, y) => this.w.wall(this.i, x, y), rides = all.filter(b => b.ride), tall = all.filter(b => b.cell.lift !== undefined), air = this.many(all) ? AIR * all[0]!.w : 0
    const rows = rowsOf(all.filter(b => !b.ride && b.cell.lift === undefined)).map(r => ({ ...r, x0: r.x0 - air, x1: r.x1 + air }))
    const row = (b: Block): Row => ({ x0: b.x, x1: b.x + b.w, y: b.y, h: b.h })
    if (this.any) { const B = boardOf(this.climb, this.flip), rods = rows.map(r => r.y - r.h / 2); this.big.hold('any' + rods.map(y => y.toFixed(2)).join(), put => bridge(put, B.x0, B.x1, this.top, rods, foot ?? B.from.y)); return }
    this.big.hold(all.length ? JSON.stringify([rows, rides.map(b => [row(b), b.ride]), tall.map(row)]) : '', put => {
      if (rows.length) rack(put, rows, foot, wall)
      rides.forEach((b, i) => hoist(put, 'h' + i, row(b), b.ride!.y, foot, wall))
      if (tall.length) poles(put, tall.map(row), boardOf(this.climb, this.flip).from.y, foot, wall)
    })
  }

  /** The light takes fire with the first word and goes out by and by, and it moves on with every word. */
  private burn(dt: number): void {
    const said = !this.small || !this.told ? [] : this.told.rows.flatMap((row, r) => row.flatMap((c, k) => { const b = c.text.trim() ? this.places.get(`${r},${k}`) : undefined; return b ? [b] : [] })), k = 1 - Math.exp(-dt * 5), g = this.glow
    if (!said.length || !this.small) { if (g && (g.r *= 1 - k) < 0.02) { this.lamps = this.lamps.filter(l => l !== g); this.glow = null } return }
    const x = said.map(b => b.x + b.w / 2), y = said.map(b => b.y - b.h / 2), to = this.world((Math.min(...x) + Math.max(...x)) / 2, (Math.min(...y) + Math.max(...y)) / 2, FRONT + GLOW), r = this.scale * (2 * GLOW + 0.45 * (Math.max(...x) - Math.min(...x)))
    if (!g) this.lamps.push((this.glow = { p: to, r: 0.02, after: -99 })); else { g.p = g.p.map((v, i) => v + (to[i]! - v) * k) as V3; g.r += (r - g.r) * k }
  }
  /** Lifts go up when somebody stands on them and come back for the next one. feet: every board that somebody stands on right now */
  private ride = 0
  update(dt: number, feet: readonly (Ledge | null)[]): void {
    this.since += dt; this.small?.step(dt); this.burn(dt); if (this.later && (this.later.in -= dt) <= 0) this.now()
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
/** The small ones: how far the first row hangs below the beam, when a letter is 1 wide. */
const HOOK = 0.34
/** how wide a digit is there that has another one beside it */
const CLOSE = 0.78
const digit = (b?: Block): boolean => !!b && /^\d$/.test(b.cell.text)
/** the room for letters between the plank and the ground, where any word will do */
const UNDER = 1.36
/** The lines a rod has to go through. (A long row can have two or three.) */
function rowsOf(all: Block[]): Row[] {
  const rows = new Map<string, Row>()
  for (const b of all) { if (b.cell.text === ' ') continue; const key = `${b.row},${b.y.toFixed(3)}`, r = rows.get(key); if (r) { r.x0 = Math.min(r.x0, b.x); r.x1 = Math.max(r.x1, b.x + b.w); r.h = Math.max(r.h, b.h) } else rows.set(key, { x0: b.x, x1: b.x + b.w, y: b.y, h: b.h }) }
  return [...rows.values()]
}
