/**
 * The program on the sign: letters painted on the planks (render/paint/writing.ts), and a pale strip of wood let into a plank wherever a word is
 * missing or a value stands. A dial is a roller in a slot (dial.ts). The page says what stands where (stage/written.ts), and here it is painted anew when
 * something is different. Another program comes over the board like a light that runs along it: in front of its edge the old one still stands.
 */
import { BufferGeometry, Group, Mesh } from 'three'
import { writingPaint } from '../render/paint/writing'
import { type Dial, Roller } from './dial'
import { FACE } from './fronts/tower/kit'
import { loaf } from './fronts/tower/forms'
import { clear, prop } from './prop'
import { type Letter, spell } from './spell'
import type { World } from './world'

/** A piece of the program. row: its line from 1. at: how many letters it stands from the left edge of the program. ink: its colour, 0xrrggbb. on: it stands on a pale strip. dim: 1 = as always, less = paler, 2 = it glows */
export interface Run { row: number; at: number; text: string; ink: number; on: boolean; dim: number; /** smaller than the code: the number of a line */ size?: number }
/** A strip let into the plank of a line, from here to there, in letters. */
export interface Strip { row: number; from: number; to: number }
/** The line where one types, in front of this letter. now: here the next letter comes. In every other gap that is still empty one stands too, paler, and waits. */
export interface Typing { row: number; at: number; ink: number; now: boolean }
/** other: the game has put another program here, nobody has typed it. */
export interface Written { runs: Run[]; strips: Strip[]; dials: Dial[]; typing: Typing[]; other: boolean }
/** Where a letter is on the board, in its own metres: the left edge of column c, the middle of line n. letter: how wide one is, size: how big the font is */
export interface Lines { x(c: number): number; y(n: number): number; letter: number; size: number }
/** Something let into the board: where it begins, and how to take it out for good. */
interface Inlay { group: Group; x: number; y: number; end(): void }

/** how far a strip stands out of the wood, and how far its ends stay away from the letters beside it, in letters */
const OUT = 0.035, APART = 0.16
/** from the middle of a line down to where its letters stand, in sizes of the font */
const FOOT = 0.34
/** the light that brings another program: how many metres it runs in a second, how much later it is a metre further down, and how wide it is */
const RUNS = 13, LATER = 0.45, LIGHT = 1.4
/** the line where one types: so many seconds it's there, and so many it's gone */
const THERE = 0.62, GONE = 0.42

export class Writing {
  readonly group = new Group()
  private letters: Mesh
  /** the line where one types right now, the ones that wait in the other gaps, and for how long the first one has stood still */
  private here: Mesh; private waits: Mesh; private lined = ''; private since = 0
  private was: string | null = null; private had = ''; private slots = ''
  private list: Letter[] = []; private strips: Inlay[] = []; private rollers: (Inlay & { roller: Roller })[] = []
  /** what stood here before, and how far the light has come and has to go */
  private old: Letter[] = []; private gone: Inlay[] = []; private edge = 0; private end = 0

  constructor(private w: World, private lines: Lines) {
    const paint = (order: number): Mesh => { const m = new Mesh(new BufferGeometry(), writingPaint(w.ink)); m.frustumCulled = false; m.renderOrder = order; this.group.add(m); return m }
    this.letters = paint(5); this.here = paint(6); this.waits = paint(6)
  }

  paint(o: Written): void {
    const now = JSON.stringify(o.runs), list = now === this.was ? this.list : this.spelled(o.runs)
    if (o.other && this.was !== null && differs(this.list, list)) this.turnTo(list)
    this.inlay(o.strips); this.turn(o.dials); this.line(o.typing)
    if (now !== this.was) { this.was = now; this.list = list }
    this.draw()
  }
  private spelled(runs: readonly Run[]): Letter[] {
    const { x, y, letter, size } = this.lines
    return runs.flatMap(r => { const k = r.size ?? 1; return [...r.text].map((ch, i): Letter => ({ ch, x: x(r.at) + i * letter * k, wide: letter * k, y: y(r.row) - FOOT * size, z: r.on ? OUT + 0.004 : 0.004, size: size * k, ink: r.ink, dim: r.dim })) })
  }

  /** Painted with the same brush as the letters, and it stands still while somebody types. */
  private line(list: readonly Typing[]): void {
    const now = JSON.stringify(list); if (now === this.lined) return; this.lined = now; this.since = 0
    const { x, y, letter, size } = this.lines, strokes = (here: boolean): Letter[] => list.filter(t => t.now === here).map(t => ({ ch: '|', x: x(t.at - 0.5), wide: letter, y: y(t.row) - FOOT * size, z: OUT + 0.006, size, ink: t.ink, dim: here ? 1 : 0.5 }))
    for (const [m, all] of [[this.here, strokes(true)], [this.waits, strokes(false)]] as const) { m.geometry.dispose(); m.geometry = spell(this.w.ink, all); m.visible = all.length > 0 }
  }

  // ---- another program
  private turnTo(list: readonly Letter[]): void {
    for (const g of this.gone) g.end()
    this.old = this.list; this.gone = [...this.strips, ...this.rollers]; this.strips = []; this.rollers = []; this.had = this.slots = ''
    const all = [...this.old, ...list].map(l => l.x - LATER * l.y); this.edge = Math.min(...all); this.end = Math.max(...all) + LIGHT
  }
  /** How far the light is past this place, in metres. Less than 0: it hasn't come yet. */
  private past(x: number, y: number): number { return this.edge < this.end ? this.edge - x + LATER * y : LIGHT }
  private draw(): void {
    const runs = this.edge < this.end, past = (l: Letter): number => this.past(l.x, l.y)
    const all = runs ? [...this.old.filter(l => past(l) < 0), ...this.list.flatMap(l => { const d = past(l); return d < 0 ? [] : [{ ...l, dim: l.dim + Math.max(0, 1 - d / LIGHT) }] })] : this.list
    this.letters.geometry.dispose(); this.letters.geometry = spell(this.w.ink, all); this.letters.visible = all.some(l => l.ch.trim())
    for (const s of [...this.strips, ...this.rollers]) s.group.visible = this.past(s.x, s.y) >= 0
    this.gone = this.gone.filter(s => { if (runs && this.past(s.x, s.y) < 0) return true; s.end(); return false })
  }
  /** What moves by itself on the board. */
  step(dt: number): void {
    if (this.edge < this.end) { this.edge += dt * RUNS; if (this.edge >= this.end) this.old = []; this.draw() }
    for (const r of this.rollers) r.roller.step(dt)
    const comes = this.edge < this.end; this.since += dt; this.waits.visible = !comes; this.here.visible = !comes && this.since % (THERE + GONE) < THERE
  }

  // ---- what is let into the planks
  private turn(list: readonly Dial[]): void {
    const { x, y, letter, size } = this.lines, slots = JSON.stringify(list.map(d => [d.row, d.from, d.to]))
    if (slots !== this.slots) {
      this.slots = slots; for (const r of this.rollers) r.end()
      this.rollers = list.map(d => { const a = x(d.from + APART), b = x(d.to - APART), roller = new Roller(this.w, b - a, letter, size, FOOT * size), { group } = roller; group.position.set((a + b) / 2, y(d.row), 0); this.group.add(group); return { roller, group, x: a, y: y(d.row), end: () => roller.dispose() } })
    }
    list.forEach((d, i) => this.rollers[i]!.roller.show(d))
  }
  private inlay(list: readonly Strip[]): void {
    const strips = JSON.stringify(list); if (strips === this.had) return
    this.had = strips; for (const s of this.strips) s.end()
    const { x, y, size } = this.lines, h = size * 0.6
    this.strips = list.map((s, i) => {
      const group = new Group(), a = x(s.from + APART), b = x(s.to - APART), m = y(s.row); this.group.add(group)
      prop(this.w, group, 311 + i, { strip: ['#f2dfb4 slate', { wear: 0.04, lines: 0.1, ink: 1.5 }] }, put => put('strip', 'strip', loaf(FACE, [[a, m - h], [b, m - h], [b, m + h], [a, m + h]], -0.03, OUT, 0.02)))
      group.traverse(o => { o.frustumCulled = false }); return { group, x: a, y: m, end: () => { clear(group); group.removeFromParent() } }
    })
  }

  dispose(): void { clear(this.group); this.group.removeFromParent() }
}

/** Is it another program, and not the same one with a word that has changed? */
function differs(a: readonly Letter[], b: readonly Letter[]): boolean {
  const key = (l: Letter): string => `${l.ch} ${l.x.toFixed(2)} ${l.y.toFixed(2)}`, had = new Set(a.map(key)), has = new Set(b.map(key))
  return [...has].filter(k => !had.has(k)).length + [...had].filter(k => !has.has(k)).length > Math.max(4, 0.25 * (a.length + b.length))
}
