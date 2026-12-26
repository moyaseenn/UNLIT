/**
 * What a floor is played with: the stage, the building, the engine, and the few
 * moves that every part of a floor needs (say something, wait, bring the flame,
 * hang a night's lanterns). The small games in openers/ and the writing in
 * floor.ts all work through this.
 */
import type { Broken, BuildPlan, Night, Run, Test, Turn } from '../content/build'
import { before } from '../content/python'
import type { Explanation } from '../engine/explain'
import type { Check, DemoReport, Engine, Json, Lang, RunReport, TraceEvent, Val } from '../engine/types'
import { places, ROW, shapeOf, type Shape } from '../world/shape'
import { Album } from './album'
import { plain } from './alike'
import type { Board } from './board'
import type { Rect } from './plan'
import type { Keep, Spot } from './room'
import { speaking, type Mouth } from './say'
import { askedOf, givenNames, tonight } from './given'
import { Performer, type Notes } from './perform'
import { Left } from './pick'
import { board, short } from './shown'
import type { Spec } from './spec'
import type { Stage } from './stage'
import { loose } from './tongue'

export type StageSound = 'run' | 'pass' | 'fail' | 'lit' | 'dial' | 'open' | 'moth' | 'right' | 'wrong' | 'paper' | 'ticket'

/** What the world lends to a floor. */
export interface Host {
  board: Board
  engine: Engine
  notes: Notes
  sound(name: StageSound, n?: number): void
  /** where the owner's mouth is on the screen right now, and Glim's while it's out on the sign */
  owner(): Mouth
  /** can the owner be seen yet? Nobody talks before that */
  there?(): boolean
  glim?(): Mouth
  /** what the house says in big letters, as a box on the page */
  answer?(): Rect | null
  /** where everybody is on the screen right now: faces, the lantern, and the rest of them */
  people?(): { owner: { face: Rect }; you: Rect; lamp: Rect; bodies: Rect[]; things?: Rect[] }
  /** the names painted on this house, as boxes on the page */
  names?(): Rect[]
  /** every lamp in the picture, and the faces of whoever else is there */
  lamps?(): Rect[]
  others?(): Rect[]
  lamp(): { x: number; y: number }
  /** the sign with the code comes down on its chains, or is hauled up. Resolves when it hangs still */
  sign?(down: boolean): Promise<void>
  /** the answer is right: the sign goes up, the picture opens, and the letters fly over to the house and get big */
  home?(): Promise<void>
  /** three real planks to jump on, when there is a world to stand them in */
  leap?(planks: Shape[], signal: AbortSignal): Promise<number>
  /** code kept from last time */
  draft(id: string): string | null
  keep(id: string, code: string): void
  /** the lights of this house that are on already, the newest one first, with what this player wrote for them */
  done?: readonly { n: number; code: string }[]
  /** true the first time in this player's life, for what only has to be said once */
  once?(what: string): boolean
  /** a building site: the program is about to run, so what stands there comes to rest first. What it prints goes there line by line (`board.heard`) */
  begin?(fast: boolean, lines: string[], pace?: number): Promise<void>
  /** and it has printed all of it */
  over?(): Promise<void>
  /** an evening that is only shown: the thing does all these lines, one after the other */
  perform?(turns: Turn[], fast: boolean, pace?: number): Promise<void>
  /** every night has been tried: the street is back at tonight, and what the program makes tonight stands there, before anybody says a word about it */
  back?(turns: Turn[]): Promise<void>
  /** what it is working with tonight has changed: biscuits, hours, a tune */
  night?(values: Record<string, Json>): void
  /** what the program said stands there at once, or goes away */
  said?(lines: string[]): void
  /** one more piece of the whole program is done, and kept */
  grown?(): void
  /** ride: hooks hang at these heights, null when nobody has hung them up yet. `goal` is where the loads are */
  hooks?(now: Record<string, number | null>, goal: Record<string, number>): void
  /** The picture under the sign: that's what its names are worth now. Comes back when everything in it hangs still. */
  see?(now: { crates: number | null; pile?: number | null; hook?: number | null; together?: boolean }, /** so many times faster than usual */ pace: number): Promise<void>
  /** market and chase: number `i` in the queue gets this, and it's right or it isn't */
  serve?(i: number, lines: string[], ok: boolean): Promise<void>
  /** The program is right on every night, this very moment. Whatever the player does now, the light is theirs. */
  lit?(): void
  /** what the key does once it's right: climb the answer, or light the lamp on the roof */
  then?: string
  /** a run finished. Tries are counted from 1 */
  ran?(spec: Spec, ok: boolean, tries: number, said: Explanation | null, report: RunReport): void
}

/** The program stopped with an error on some night, and that night is what there is to look at. */
export class Stopped extends Error {
  constructor(
    readonly night: Night,
    readonly ran: DemoReport,
  ) {
    super('stopped')
  }
}

/** how much faster the picture under the sign gets for somebody who doesn't want to wait */
const HURRY = 3.2

/** Every value each name of the main program had, the one that hung there first included. */
function held(setup: string, trace: readonly TraceEvent[], lang: Lang): Record<string, Json[]> {
  const all: Record<string, Json[]> = {}
  const add = (n: string, v: Val): void => {
    const [seen, now] = [(all[n] ??= []), plain(v.r)]
    if (!seen.length || JSON.stringify(seen.at(-1)) !== JSON.stringify(now)) seen.push(now)
  }
  for (const [n, v] of givenNames({ setup }, lang)) add(n, v)
  for (const e of trace) if (e.k === 'set' && e.d === 0) add(e.n, e.v)
  return all
}

/** seconds until a lantern with another value has turned round (world/values.ts) */
export const TURNS = 0.5
/** milliseconds Glim looks at you, once it has landed, before it begins to talk */
const LOOKS_UP = 150
/** What was said, line by line, without the empty ones at the end. */
export const linesOf = (out: string): string[] => {
  const all = out.replace(/\s+$/, '').split('\n')
  return all.length === 1 && !all[0] ? [] : all
}
/** The same with everything somebody typed in between, each where it was typed. */
export function turnsOf(ran: DemoReport): Turn[] {
  const most = linesOf(ran.out).length, all: Turn[] = []; let row = '', n = 0
  const say = (text: string): void => { if (n++ < most) all.push(text) }
  for (const e of ran.trace) if (e.k === 'out' || e.k === 'ask') { const rows = (row + e.s).split('\n'); row = rows.pop()!; rows.forEach(say); if (e.k === 'ask') all.push({ typed: e.reply }) }
  if (row) say(row)
  return all
}
/** Somebody comes and talks to a program. What they say depends on what they've heard so far, so it runs again with one more answer each time, until it asks no more or they've had enough. */
export async function meet(talks: BuildPlan['talks'], night: Night, run: (night: Night) => Promise<DemoReport>, piece: number): Promise<Night> {
  if (!talks || night.typed) return night
  for (const typed: string[] = []; ;) {
    const ran = await run({ ...night, typed }), next = ran.error?.kind === 'EOFError' ? talks.next(linesOf(ran.out), typed, piece) : null
    if (next === null) return { ...night, typed }
    typed.push(next)
  }
}


export class Scene {
  readonly perf: Performer
  /** Git only: the folder, drawn as an album on the rope */
  readonly album: Album | null
  private leaving = new AbortController()
  private nudge: (() => void) | null = null
  /** the night whose lanterns hang on the rope */
  night = 0
  /** what hangs there before the program starts */
  private hung: ReadonlyMap<string, Val> = new Map()
  /** a small game lets the player write on the wall, so keys belong to the code */
  typing = false

  constructor(
    readonly stage: Stage,
    readonly host: Host,
    readonly spec: Spec,
  ) {
    this.perf = new Performer(stage.editor, stage.wire, stage.flame, host.board, host.notes, stage.fold)
    this.perf.hush = () => this.hush()
    this.perf.beam = () => stage.beam
    stage.clear = () => { const who = host.people?.(); return { faces: who ? [who.owner.face, who.you, who.lamp] : [], things: who?.things ?? [], words: [...(host.names?.() ?? []), ...(this.hangs ? [] : [host.answer?.()].filter(r => !!r))] } }
    if (spec.ride) this.perf.onNames = names => { this.hooks(names); return this.see(names) }
    this.album = spec.lang === 'git' ? new Album(stage) : null
    if (this.album) this.perf.album = this.album
  }

  get signal(): AbortSignal {
    return this.leaving.signal
  }

  /** Walk away. Whoever is waiting for something stops waiting. */
  leave(): void {
    this.leaving.abort()
  }

  /** Throws when the player has walked away in the meantime. */
  here(): void {
    if (this.signal.aborted) throw new Left()
  }

  /** Glim has said it: his paper rolls up, and only then he goes on, or he'd drag it over the words behind him. */
  async hush(): Promise<void> {
    if (!this.stage.glim.up) return
    this.stage.glim.hide()
    await this.rest(240, false)
  }

  /** Wait a while, or go on at once when somebody presses a key. */
  rest(ms: number, skippable = true): Promise<void> {
    return new Promise((done, left) => {
      const end = (f: () => void) => () => {
        clearTimeout(t)
        this.signal.removeEventListener('abort', away)
        if (this.nudge === go) this.nudge = null
        f()
      }
      const go = end(done)
      const away = end(() => left(new Left()))
      const t = setTimeout(go, ms)
      this.signal.addEventListener('abort', away)
      if (skippable) this.nudge = go
      if (this.signal.aborted) away()
    })
  }

  /** Wait for something that ends by itself, or for the player to leave. */
  async until<T>(p: Promise<T>): Promise<T> {
    let away = (): void => undefined
    const gone = new Promise<never>((_, no) => {
      away = () => no(new Left())
      this.signal.addEventListener('abort', away)
    })
    gone.catch(() => undefined)
    try {
      this.here()
      return await Promise.race([p, gone])
    } finally {
      this.signal.removeEventListener('abort', away)
    }
  }

  /** Is somebody waiting who can be hurried? Then hurry them. */
  hurry(): boolean {
    this.nudge?.()
    return !!this.nudge
  }
  get resting(): boolean {
    return !!this.nudge
  }

  private onward: (() => void) | null = null
  private since = 0
  /**
   * What is on the screen now stays until the player says to go on, however long that takes. Nobody
   * loses a sentence they are still reading, and an Enter that comes late can't land on the next screen.
   * letters: it's the last thing before writing, so whoever starts to write has gone on, and no letter gets lost.
   */
  async stay(label = 'Go on', letters = false): Promise<void> {
    this.since = performance.now()
    this.letters = letters
    await this.until(
      new Promise<void>(done => {
        this.onward = () => {
          this.onward = null
          this.stage.prompt([])
          done()
        }
        this.stage.prompt([{ key: 'Enter', label, run: () => this.onward?.() }])
      }),
    )
    if (!letters) await this.quiet()
  }
  /** What was said rolls up where it is. Only then the next thing moves, so nothing slides over words, and one thing happens after the other. */
  async quiet(): Promise<void> {
    const { glim, owner } = this.stage
    glim.hide(); owner.hide()
    for (let i = 0; i < 30 && speaking(); i++) await this.rest(16, false)
  }
  letters = false
  /** Is Enter asked for, and nothing else? */
  get staying(): boolean {
    return !!this.onward
  }
  /** An Enter in the first moment was meant for the screen before. */
  goOn(): void {
    if (performance.now() - this.since > 350) this.onward?.()
  }

  /** Your program on one night, exactly as it does it. `always` hangs there unless the night says otherwise. */
  run(night: Night, always: Night['values'] = {}, code = this.stage.editor.code): Promise<DemoReport> {
    return this.until(this.demo(code, { setup: before(night, always) }))
  }

  /** Any finished program, in the language of this house. */
  demo(code: string, check?: Check): Promise<DemoReport> {
    const it = loose(this.spec.lang, code)
    // Git's lines run in a folder, and this floor says in which one.
    return this.host.engine.demo(it.mode, it.code, check ?? (this.spec.folder ? { call: this.spec.folder } : undefined))
  }

  /** Does it hold? If not, the night that shows it: a wrong answer, or an error. `at` is the piece of a whole program being written. */
  async holds(test: Test, always: Night['values'] = {}, at = 0): Promise<Broken | Stopped | null> {
    const { code } = this.stage.editor
    try {
      return await test(this.nights(code, always), code, at)
    } catch (e) {
      if (e instanceof Stopped) return e
      throw e
    }
  }

  /** Any program on whatever nights somebody asks for. One that stops with an error ends the asking. */
  nights(code: string, always: Night['values'] = {}): Run {
    return async night => {
      const r = await this.run(night, always, code)
      if (r.error) throw new Stopped(night, r)
      return { out: r.out, lines: linesOf(r.out), names: held(before(night, always), r.trace, this.spec.lang) }
    }
  }

  // ---- talking ----
  // One voice at a time: whoever starts to talk, everybody else stops.

  /** Where Glim's words come from. */
  private mouth = (): Mouth => this.host.glim?.() ?? this.stage.flame.mouth()

  /** Under the sign and the small letters: the one place that never covers any of it. lines: so many of them are about to come down there, and hang there as good as already. */
  below(lines = 0): Spot {
    const e = this.stage.editor
    const { text, u, under, sign, tell } = this.stage.plan, { low: now } = this.host.board, low = now === null && lines ? sign.y1 + tell * (0.34 + lines * ROW) : now
    // right under the lower beam, or under the small boards that hang there already, so the question and the answer are one look
    if (!this.stage.whole) return { x: text.x0, y: low === undefined ? under.y0 : Math.min(under.y0, (low ?? sign.y1) + u * 1.7) }
    const doc = e.code.split('\n').length
    const last = e.box(doc)
    // A program that goes on below the edge leaves the very bottom of the screen, beside the keys.
    if (!last || last.y1 > text.y1 - u) return { x: text.x0 + u * 6, y: text.y1 - u }
    return { x: last?.x0 ?? text.x0 + u * 6, y: (last?.y1 ?? text.y0 + u * 8) + u * 1.6 }
  }

  /** What words never lie on (the sign, its letters, the order, faces, lamps, the keys), and what they'd better not. */
  private free(): { keep: Keep[]; spare: { box: Rect; price: number }[] } {
    const { stage, host } = this, p = stage.plan, who = host.people?.(), keep: Keep[] = [...stage.taken(), ...(host.lamps?.() ?? []), ...(host.others?.() ?? [])]
    if (stage.whole || this.hangs) {
      // every line of the program by itself: Glim stands on the sign, so the sign alone would let its tail run over the letters of the line above
      const e = stage.editor, rows = e.code.split('\n').map((t, i) => (t.trim() ? e.box(i + 1) : null))
      for (const b of rows) if (b && b.y0 < p.text.y1) keep.push(b)
    }
    if (stage.numbers) keep.push(stage.numbers)
    if (!stage.whole && this.hangs) keep.push(p.sign, ...(p.view ? [p.view] : []), { ...p.says, area: true }, ...this.small(), ...(stage.rope ? [stage.rope] : []))
    const nights = stage.nights.el, answer = this.hangs ? null : host.answer?.() // (while the sign hangs here, the house says nothing yet)
    if (answer) keep.push(answer)
    if (nights.offsetWidth && !stage.whole) { const b = nights.getBoundingClientRect(); keep.push({ x0: b.left, y0: b.top, x1: b.right, y1: b.bottom }) }
    if (who) keep.push(who.owner.face, who.you, who.lamp)
    keep.push(...(host.names?.() ?? []))
    // her lantern swings over her head when she turns, and as long as no sign hangs there she turns to whoever talks
    const swings: { box: Rect; price: number }[] = []
    if (who && !this.hangs) { const { you, lamp } = who, x = (you.x0 + you.x1) / 2, y = (you.y0 + you.y1) / 2, r = Math.hypot((lamp.x0 + lamp.x1) / 2 - x, (lamp.y0 + lamp.y1) / 2 - y) + (lamp.x1 - lamp.x0) / 2; swings.push({ box: { x0: x - r, y0: y - r, x1: x + r, y1: y }, price: 500 }) }
    return { keep, spare: [...swings, ...(who?.bodies ?? []).map(box => ({ box, price: this.fenced ? 900 : 420 }))] } // (from the corner under the nights its words come out right beside our legs)
  }
  /** The small boards under the sign, a box on the page for each line of them. Glim often talks about what they say, so not even its tail goes over a letter. */
  private small(): Rect[] {
    const { board } = this.host, h = this.stage.plan.tell; if (board.low == null || !h) return []
    // what it should say, and what it says right now
    return [this.goal(this.night), board.shown].flatMap(s => s?.rows.map((row, r) => ({ row, r })) ?? []).flatMap(({ row, r }) => {
      const from = row.findIndex(c => c.text.trim()), to = row.findLastIndex(c => c.text.trim()); if (from < 0) return []
      const a = board.spot(r, from), b = board.spot(r, to), half = (i: number): number => row[i]!.text.length * h * 0.42 + h * 0.1
      return [{ x0: a.x - half(from), y0: a.y - h * 0.75, x1: b.x + half(to), y1: a.y + h * 0.75 }]
    })
  }
  /** the whole picture, but for a bit of its edge */
  private get all(): Rect { const { w, h, u } = this.stage.plan; return { x0: u * 1.4, y0: u * 1.4, x1: w - u * 1.4, y1: h - u * 1.4 } }

  /** The boards of the nights hang between the code and the free room beside it. The tail of Glim's words would go in behind one of them, and then that board seems to talk. */
  get fenced(): boolean { return !this.stage.whole && this.stage.roomy }

  /** Where Glim stands while it talks about a program. A whole one fills the sign, so it goes down to the lower beam. And where boards hang beside the code it goes to the corner under them. */
  async stoop(): Promise<void> {
    const { whole, flame } = this.stage; if (!whole && !this.fenced) return
    flame.speed = 1; await this.until(whole ? this.perf.stoop() : this.perf.corner())
  }

  /** It has said what it had to say in that corner, and goes back beside the line where one writes. */
  async beside(line = 1): Promise<void> { if (this.fenced) await this.until(this.perf.walk(line, 320)) }

  /** The program has ended, and Glim is going to talk about it. First it goes back beside the code: there its words hang next to the sign, and their tail runs over no letter. */
  async back(): Promise<void> { if (this.stage.whole || this.fenced) await this.stoop(); else { this.stage.flame.speed = 1; await this.until(this.perf.back()) } }

  /**
   * Glim talks. It jumps out of the lantern, lands and looks at you first. `clear`: what else has to stay free, for instance the answers to its question.
   * `walks`: it's carried up and down the program while these words hang there, so they hang where their tail gets to every line.
   * The very first time it says its name, wherever that is: the second one of two players may start on another floor. `begins`: these words are there now.
   */
  glim(text: string, clear: readonly Rect[] = [], walks = false, begins: () => void = () => undefined): void {
    if (this.host.once?.('glim') && !text.includes('I am Glim')) text = `I am Glim. ${text}`
    const { stage } = this, { flame } = stage, asked = performance.now(), same = stage.glim.up && stage.glim.text === text; let since = stage.glim.up ? -LOOKS_UP : 0 // (while it's talking it stands there already)
    this.saying = { text, clear }
    let there = walks || !flame.shown || !this.fenced || this.perf.cornered
    if (!there) this.perf.corner().then(() => { there = true }, () => {})
    stage.owner.hide()
    stage.glim.show(text, this.mouth, {
      voice: 'glim', behind: () => stage.nights.box, clear: () => { const { keep, spare } = this.free(); return { keep: [...keep, ...clear], spare } }, within: this.all, begins: () => { flame.talk(text); begins() }, ...(walks && { also: () => this.ends() }),
      ready: () => { const t = performance.now(); if (flame.shown && there) since ||= t; else since = 0; return (!!since && t - since >= LOOKS_UP) || t - asked > 5000 }, // (whatever happens to the flame, nobody waits for a sentence forever)
    })
    if (same) begins()
  }

  /** Glim's mouth where it would be on the first line and on the last one. */
  private ends(): Mouth[] {
    const { flame, editor } = this.stage, m = this.mouth(), last = editor.code.trimEnd().split('\n').length
    return [1, last].flatMap(n => { const f = this.perf.feet(n); if (!f) return []; const dx = f.x - flame.x, dy = f.y - flame.y; return [{ ...m, x: m.x + dx, y: m.y + dy, ...(m.head && { head: { ...m.head, x: m.head.x + dx, y: m.head.y + dy } }) }] })
  }

  /** Glim asks which line, and is carried there. The answers, so high and so wide, lie under the sign, and nothing covers them. Gives back where they begin. */
  asks(text: string, high: number, wide: number): Spot {
    const low = this.below(), air = this.stage.plan.u * 1.5
    this.glim(text, [{ x0: low.x - air, y0: low.y - air, x1: low.x + wide + air, y1: low.y + high + air }], true)
    return low
  }

  /** The code grew or moved: the same words, in the right place again. */
  glimAgain(): void {
    if (this.stage.glim.up && this.saying) this.glim(this.saying.text, this.saying.clear)
  }
  private saying: { text: string; clear: readonly Rect[] } | null = null

  /** The owner talks. From a floor below the picture their words come up over its edge. */
  owner(text: string): void {
    this.heard = () => this.owner(text)
    const { stage } = this, { u, w, h } = stage.plan
    stage.glim.hide()
    stage.owner.show(text, () => { const m = this.host.owner(); return m.y < h - u && m.x > u && m.x < w - u ? m : { x: Math.max(u * 6, Math.min(w - u * 6, m.x)), y: Math.min(m.y, h + u) } }, { voice: 'owner', within: this.all, clear: () => this.free(), ready: () => this.host.there?.() ?? true })
  }

  /** what the owner or a guest said last, said again */
  private heard: (() => void) | null = null

  /** Somebody in the queue says something. The tongue points at the board with their name. */
  guest(i: number, text: string): void {
    this.heard = () => this.guest(i, text)
    const { stage } = this, at = stage.nights.spot(i)
    stage.glim.hide()
    if (at) stage.owner.show(text, at, { voice: 'owner', within: this.all, clear: () => this.free() })
  }

  /** the sign with the code hangs there, or is on its way */
  hangs = false
  /** The sign comes down with its first program on it. After that it hangs there. */
  async lower(): Promise<void> {
    if (this.hangs) return
    this.hangs = true
    await this.until(this.host.sign?.(true) ?? Promise.resolve())
  }
  /** It's hauled up again, so whoever speaks next has the picture for themselves. Before that Glim is back in the lantern. */
  async raise(): Promise<void> {
    if (!this.hangs) return
    await this.until(this.perf.home())
    this.hangs = false
    await this.until(this.host.sign?.(false) ?? Promise.resolve())
  }
  /** It's hauled up, and the picture opens. */
  async home(): Promise<void> {
    this.hangs = false
    await this.until(this.host.home!())
  }

  /** The flame jumps out of the lantern and on to the code. */
  async arrive(line = 1): Promise<void> {
    const { flame } = this.stage
    flame.small = false
    flame.mood = 'calm'
    flame.speed = 1 // a key that sent the owner's words away isn't meant for this
    const h = this.stage.home(line)
    await flame.out(h.x, h.y)
    const now = this.stage.home(line); if (Math.hypot(now.x - h.x, now.y - h.y) > 3) await flame.go(now.x, now.y, 240) // (whatever moved meanwhile: it stands beside the words, and never up in the air)
    this.here()
  }

  /** The window changed size, or the building moved on the screen. */
  settle(free: boolean): void {
    const { stage } = this
    stage.regrow()
    if (free) {
      stage.flame.small = false
      const at = stage.home()
      stage.flame.at(at.x, at.y)
    }
    if (stage.owner.up) this.heard?.() // a window of another size has letters of another size, and other places
    this.album?.place()
    this.glimAgain()
    stage.moth(stage.sitting)
  }

  // ---- nights ----

  get printed(): boolean {
    return this.spec.task.mode === 'stdout' || this.spec.lang !== 'python'
  }

  /** What the building should show on a night. */
  goal(i: number): Shape | null {
    if (this.spec.any) return places(this.stage.editor.filled[0] ?? '') // any word will do: an empty lantern for every letter that is written
    const c = this.spec.task.checks[i]
    return !c || c.want === undefined ? null : shapeOf(c.want, this.printed)
  }

  /** Hang a night's lanterns, and its dark answer as soon as they have turned: the sign never knows a word before they do. sign: false leaves that to whoever called. @returns the names that have another value now */
  lanterns(i: number, sign = true): string[] {
    const before = this.told
    this.night = i
    this.hang(this.spec.task.checks[i])
    const fresh = [...this.told].filter(([n, v]) => before.get(n) !== v).map(([n]) => n)
    if (sign) this.host.board.want(this.goal(i), fresh.length ? TURNS : 0)
    this.stage.nights.now(i)
    if (this.spec.like) this.stage.like(this.like(i))
    return fresh
  }
  /** what the lanterns said last, before a program changed anything: every name with its value, and under '' what was asked */
  private told = new Map<string, string>()
  /** How the sign could look on that night, where many answers are right. */
  private like(i: number): string { return tonight(this.spec.like ?? '', givenNames(this.spec.task.checks[i], this.spec.lang)) }
  /** The paper with the job comes down, and beside the words how it could look. */
  order(): void { this.stage.order(this.spec.job, this.spec.like && this.like(0)) }

  /** The hooks hang as high as their names say. */
  private hooks(names: ReadonlyMap<string, Val>): void {
    const { ride } = this.spec
    if (!ride) return
    const at = (n: string): number | null => {
      const v = names.get(n) ?? this.hung.get(n)
      return v && (v.t === 'int' || v.t === 'float') ? Number(v.r) : null
    }
    this.host.hooks?.(Object.fromEntries(ride.hooks.map(n => [n, at(n)])), ride.ends[this.night] ?? {})
  }

  /** The picture under the sign shows what the names are worth right now: what hangs there tonight, and what the program has made of it so far. */
  see(names: ReadonlyMap<string, Val> = this.hung, pace = this.stage.flame.speed > 4 ? HURRY : 1): Promise<void> | undefined {
    if (!this.spec.ride?.cut) return undefined
    const at = (n: string): number | null => { const v = names.get(n) ?? this.hung.get(n); return v && (v.t === 'int' || v.t === 'float') ? Number(v.r) : null }
    // nights that go by quickly: only the crates change now, and what the program makes of them comes right after (seen)
    return this.host.see?.(this.passing ? { crates: at('crates') } : { crates: at('crates'), pile: at('pile'), hook: at('hook') }, this.passing ? Math.max(pace, 2.2) : pace)
  }
  /** and what it shows when the program is right */
  seen(night: number, fast: boolean): Promise<void> | undefined { const o = this.spec.ride?.cut?.[night]; return o && this.host.see?.({ ...o, together: true }, fast ? HURRY : 2) }
  /** the nights go by, one after the other, because the program is right on all of them */
  passing = false

  /** The lanterns of any night there could be. */
  hang(check: Check | undefined): void { this.stage.wire.all(() => this.rehang(check)) }
  private rehang(check: Check | undefined): void {
    const { stage, spec } = this
    stage.wire.clear(true)
    const hang = (n: string, v: Val): unknown => stage.wire.hang(n, v, { quick: true, given: spec.given[n] ?? true })
    // A whole program in Java hears its values from the keyboard. They stand on the plate.
    if (spec.task.mode === 'java-file') {
      this.hung = new Map()
      stage.picture.before(this.hung, null)
      const said = check?.setup?.trim()
      this.told = new Map([['', said ?? '']])
      return stage.wire.plate(said ? `typed in: ${short(said.replace(/\s*\n\s*/g, ' ↵ '), 34)}` : null)
    }
    this.hung = givenNames(check, spec.lang)
    // A function gets its values with the question. They hang beside it under the names it will use: the town
    // of `fastest(town, 0)` is what the function calls `roads`, so it hangs there once, under that name.
    const asked = askedOf(check?.call, spec.lang, spec.answers[0] ?? spec.starter, check?.setup)
    const args = asked?.args && asked.names.length >= asked.args.length ? asked.args.map((v, k): [string, Val] => [asked.names[k]!, v]) : []
    stage.picture.before(this.hung, asked ? { fn: asked.fn, args } : null)
    for (const [n, v] of this.hung) if (!args.length || !asked!.used.includes(n)) hang(n, v)
    this.hooks(this.hung); void this.see()
    for (const [n, v] of args) hang(n, v)
    this.told = new Map([...this.hung, ...args].map(([n, v]): [string, string] => [n, v.r])).set('', check?.call ?? '')
    const said = (): string => (args.length && !asked!.fn.startsWith('__') ? board(asked!.fn, args) : short(asked?.text ?? check!.call!, 30))
    stage.wire.plate(check?.call ? ((asked && stage.picture.call(asked.fn, args)) ?? said()) : null)
  }
}
