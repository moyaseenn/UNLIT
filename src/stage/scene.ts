/**
 * What a floor is played with: the stage, the building, the engine, and the few
 * moves that every part of a floor needs (say something, wait, bring the flame,
 * hang a night's lanterns). The small games in openers/ and the writing in
 * floor.ts all work through this.
 */
import type { Broken, Night, Ran, Test } from '../content/build'
import { before } from '../content/python'
import type { Explanation } from '../engine/explain'
import type { Check, DemoReport, Engine, Json, Lang, RunReport, TraceEvent, Val } from '../engine/types'
import { shapeOf, type Shape } from '../world/shape'
import { Album } from './album'
import { plain } from './alike'
import type { Board } from './board'
import type { SayOptions } from './say'
import { askedOf, givenNames, namesOf } from './given'
import { Performer, type Notes } from './perform'
import { Left } from './pick'
import { short } from './shown'
import type { Spec } from './spec'
import type { Stage } from './stage'
import { loose } from './tongue'

export type StageSound = 'pass' | 'fail' | 'lit' | 'dial' | 'open' | 'moth' | 'right' | 'wrong' | 'paper' | 'ticket'

/** What the world lends to a floor. */
export interface Host {
  board: Board
  engine: Engine
  notes: Notes
  sound(name: StageSound, n?: number): void
  /** where the owner's mouth and the player's lamp are on the screen right now */
  owner(): { x: number; y: number }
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
  /** what stands on a building site does what the program said: the parrot speaks, the organ plays */
  perform?(lines: string[], night: Night): Promise<void>
  /** ride: hooks hang at these heights, null when nobody has hung them up yet. `goal` is where the loads are */
  hooks?(now: Record<string, number | null>, goal: Record<string, number>): void
  /** market and chase: number `i` in the queue gets this, and it's right or it isn't */
  serve?(i: number, lines: string[], ok: boolean): Promise<void>
  /** The program is right on every night, this very moment. Whatever the player does now, the light is theirs. */
  lit?(): void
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

/** What was said, line by line, without the empty ones at the end. */
export const linesOf = (out: string): string[] => {
  const all = out.replace(/\s+$/, '').split('\n')
  return all.length === 1 && !all[0] ? [] : all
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
    this.perf = new Performer(stage.editor, stage.wire, stage.flame, host.board, host.notes, stage.el)
    if (spec.ride) this.perf.onNames = names => this.hooks(names)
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
   */
  stay(label = 'Go on'): Promise<void> {
    this.since = performance.now()
    return this.until(
      new Promise<void>(done => {
        this.onward = () => {
          this.onward = null
          this.stage.prompt([])
          done()
        }
        this.stage.prompt([{ key: 'Enter', label, run: () => this.onward?.() }])
      }),
    )
  }
  /** Is Enter asked for, and nothing else? */
  get staying(): boolean {
    return !!this.onward
  }
  /** An Enter in the first moment was meant for the screen before. */
  goOn(): void {
    if (performance.now() - this.since > 350) this.onward?.()
  }

  /** Your program on one night, exactly as it does it. `always` hangs there unless the night says otherwise. */
  run(night: Night, always: Night['values'] = {}): Promise<DemoReport> {
    return this.until(this.demo(this.stage.editor.code, { setup: before(night, always) }))
  }

  /** Any finished program, in the language of this house. */
  demo(code: string, check?: Check): Promise<DemoReport> {
    const it = loose(this.spec.lang, code)
    // Git's lines run in a folder, and this floor says in which one.
    return this.host.engine.demo(it.mode, it.code, check ?? (this.spec.folder ? { call: this.spec.folder } : undefined))
  }

  /** Does it hold? If not, the night that shows it: a wrong answer, or an error. */
  async holds(test: Test, always: Night['values'] = {}): Promise<Broken | Stopped | null> {
    try {
      return await test(async (night): Promise<Ran> => {
        const r = await this.run(night, always)
        if (r.error) throw new Stopped(night, r)
        return { out: r.out, lines: linesOf(r.out), names: held(before(night, always), r.trace, this.spec.lang) }
      }, this.stage.editor.code)
    } catch (e) {
      if (e instanceof Stopped) return e
      throw e
    }
  }

  // ---- talking ----

  /** Where Glim's words come from. */
  mouth(side: 'up' | 'down' = 'up'): { x: number; y: number } {
    const f = this.stage.flame
    return { x: f.x, y: side === 'up' ? f.y - f.size * 1.05 : f.y + f.size * 0.18 }
  }

  /** Under the sign and the small letters: the one place that never covers any of it. */
  below(): { x: number; y: number } {
    const e = this.stage.editor
    const { text, u, under } = this.stage.plan
    if (!this.stage.whole) return { x: text.x0, y: under.y0 }
    const doc = e.code.split('\n').length
    const last = e.box(doc)
    // A program that goes on below the edge leaves the very bottom of the screen, beside the keys.
    if (!last || last.y1 > text.y1 - u) return { x: text.x0 + u * 6, y: text.y1 - u }
    return { x: last?.x0 ?? text.x0 + u * 6, y: (last?.y1 ?? text.y0 + u * 8) + u * 1.6 + this.stage.machineRoom }
  }

  /** Glim talks: above the first line, or under all of the code. */
  glim(text: string, where: 'up' | 'down' = 'up'): void {
    this.saying = { text, where }
    const { stage } = this
    const { u, w, h, under } = stage.plan
    const at = this.mouth(where)
    const low = this.below()
    const within = { x0: under.x0, y0: where === 'up' ? u : low.y, x1: w - u, y1: h - u }
    const o = { voice: 'glim' as const, side: where, size: stage.talkSize(), width: u * 46, within }
    stage.glim.show(text, where === 'up' ? at : { x: at.x, y: Math.max(at.y, low.y - u * 2.4) }, o)
    if (where === 'down') this.aside(text, o)
  }

  /** A long program leaves no room below it. Then the words go beside its last lines, or under the sign, and cover neither it nor the keys. */
  private aside(text: string, o: SayOptions): void {
    const { stage } = this
    const { u, w, h, nights, text: page } = stage.plan
    const e = stage.editor
    const lines = e.code.split('\n').length
    const { offsetTop: top, offsetLeft: left, offsetWidth: wide, offsetHeight: tall } = stage.glim.el
    const boxes = Array.from({ length: lines }, (_, i) => e.box(i + 1)).filter(b => b && b.y0 < page.y1)
    const keys = stage.plan.keys, onKeys = top + tall > keys.y0 && left + wide > keys.x1 - u * 46
    if (!onKeys && !boxes.some(b => b!.y1 > top + u * 0.5)) return
    const y0 = page.y1 - tall
    const edge = Math.max(page.x0, ...boxes.filter(b => b!.y1 > y0 - u).map(b => b!.x1)) + u * 4
    if (edge + wide < w - u) stage.glim.show(text, { x: edge - u * 3, y: y0 + tall / 2 }, { ...o, side: 'right', within: { x0: edge, y0, x1: w - u, y1: page.y1 } })
    else stage.glim.show(text, { x: nights.x0 + u, y: h - u - tall * 0.7 }, { ...o, side: 'left', within: { x0: u, y0: stage.under + u, x1: nights.x0 - u * 1.5, y1: h - u } })
  }

  /** The code grew or moved: the same words, in the right place again. */
  glimAgain(): void {
    if (this.stage.glim.up && this.saying) this.glim(this.saying.text, this.saying.where)
  }
  private saying: { text: string; where: 'up' | 'down' } | null = null

  owner(text: string): void {
    const { stage } = this
    const { u, over } = stage.plan
    stage.owner.show(text, this.host.owner(), { voice: 'owner', side: 'up', size: stage.talkSize(), width: u * 50, within: { ...over, y0: Math.max(over.y0, stage.under + u) } })
  }

  /** Somebody in the queue says something. The tail points at their window. */
  guest(i: number, text: string): void {
    const { stage } = this
    const { u, h, nights } = stage.plan
    const at = stage.nights.spot(i)
    if (at) stage.owner.show(text, { x: nights.x0 - u * 2, y: at.y }, { voice: 'owner', side: 'up', size: stage.talkSize(), width: u * 34, within: { x0: u, y0: stage.under + u, x1: nights.x0 - u * 0.5, y1: h - u } })
  }

  /** The flame leaves the lamp and comes to the code. */
  async arrive(line = 1): Promise<void> {
    const { flame } = this.stage
    const lamp = this.host.lamp()
    if (flame.shown < 0.05) flame.at(lamp.x, lamp.y)
    flame.show(true)
    flame.small = false
    const h = this.stage.home(line)
    await flame.go(h.x, h.y, 520)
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
    stage.owner.move(this.host.owner())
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
    const c = this.spec.task.checks[i]
    return !c || c.want === undefined ? null : shapeOf(c.want, this.printed)
  }

  /** Hang a night's lanterns and its dark answer. */
  lanterns(i: number): void {
    this.night = i
    this.hang(this.spec.task.checks[i])
    this.host.board.want(this.spec.any ? shapeOf('     ', true) : this.goal(i))
    this.stage.nights.now(i)
  }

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

  /** The lanterns of any night there could be. */
  hang(check: Check | undefined): void {
    const { stage, spec } = this
    stage.wire.clear()
    const hang = (n: string, v: Val): unknown => stage.wire.hang(n, v, { quick: true, given: spec.given[n] ?? true })
    // A whole program in Java hears its values from the keyboard. They stand on the plate.
    if (spec.task.mode === 'java-file') {
      this.hung = new Map()
      stage.picture.before(this.hung, null)
      const said = check?.setup?.trim()
      return stage.wire.plate(said ? `typed in: ${short(said.replace(/\s*\n\s*/g, ' ↵ '), 34)}` : null)
    }
    this.hung = givenNames(check, spec.lang)
    // `fastest(town, 0)`: the town is what the function calls `roads`, so it hangs there once, under that name.
    const asked = askedOf(check?.call, spec.lang, this.hung)
    for (const [n, v] of this.hung) if (!asked?.used.includes(n)) hang(n, v)
    this.hooks(this.hung)
    // A function gets its values with the question. They hang beside it under the names it will use.
    const names = asked ? namesOf(spec.answers[0] ?? spec.starter, asked.fn) : []
    const args = asked?.args && names.length >= asked.args.length ? asked.args.map((v, k): [string, Val] => [names[k]!, v]) : []
    stage.picture.before(this.hung, asked ? { fn: asked.fn, args } : null)
    for (const [n, v] of args) hang(n, v)
    stage.wire.plate(check?.call ? ((asked && stage.picture.call(asked.fn, args)) ?? short(asked?.text ?? check.call, 30)) : null)
  }
}
