/**
 * What a floor is played with: the stage, the building, the engine, and the few
 * moves that every part of a floor needs (say something, wait, bring the flame,
 * hang a night's lanterns). The small games in openers/ and the writing in
 * floor.ts all work through this.
 */
import type { Night } from '../content/build'
import type { Explanation } from '../engine/explain'
import type { Engine, RunReport, Val } from '../engine/types'
import { shapeOf, type Shape } from '../world/shape'
import type { Board } from './board'
import { askedOf, givenNames, namesOf } from './given'
import { Performer, type Notes } from './perform'
import { Left } from './pick'
import { short } from './shown'
import type { Spec } from './spec'
import type { Stage } from './stage'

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
  /** three real planks to jump on, when there is a world to stand them in */
  leap?(planks: Shape[], signal: AbortSignal): Promise<number>
  /** code kept from last time */
  draft(id: string): string | null
  keep(id: string, code: string): void
  /** what stands on a building site does what the program said: the parrot speaks, the organ plays */
  perform?(lines: string[], night: Night): Promise<void>
  /** a run finished. Tries are counted from 1 */
  ran?(spec: Spec, ok: boolean, tries: number, said: Explanation | null, report: RunReport): void
}

export class Scene {
  readonly perf: Performer
  private leaving = new AbortController()
  private nudge: (() => void) | null = null
  /** the night whose lanterns hang on the rope */
  night = 0
  /** a small game lets the player write on the wall, so keys belong to the code */
  typing = false

  constructor(
    readonly stage: Stage,
    readonly host: Host,
    readonly spec: Spec,
  ) {
    this.perf = new Performer(stage.editor, stage.wire, stage.flame, host.board, host.notes, stage.el)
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

  // ---- talking ----

  /** Where Glim's words come from. */
  mouth(side: 'up' | 'down' = 'up'): { x: number; y: number } {
    const f = this.stage.flame
    return { x: f.x, y: side === 'up' ? f.y - f.size * 1.05 : f.y + f.size * 0.18 }
  }

  /** Under the last line of code: the one place that never covers any of it. */
  below(): { x: number; y: number } {
    const e = this.stage.editor
    const { text, u } = this.stage.plan
    const doc = e.code.split('\n').length
    const last = e.box(doc)
    // A long program goes on below the edge. Then the words hang over its last lines.
    if (!last || last.y1 > text.y1 - u * 9) return { x: text.x0 + u * 6, y: text.y1 - u * 9 }
    return { x: last?.x0 ?? text.x0 + u * 6, y: (last?.y1 ?? text.y0 + u * 8) + u * 1.6 + this.stage.machineRoom }
  }

  /** Glim talks: above the first line, or under all of the code. */
  glim(text: string, where: 'up' | 'down' = 'up'): void {
    this.saying = { text, where }
    const { stage } = this
    const { u, w, h, nights } = stage.plan
    const at = this.mouth(where)
    const low = this.below()
    const within = { x0: nights.x1 + u, y0: where === 'up' ? u : low.y, x1: w - u, y1: h - u }
    stage.glim.show(text, where === 'up' ? at : { x: at.x, y: Math.max(at.y, low.y - u * 2.4) }, { voice: 'glim', side: where, size: stage.talkSize(), width: u * 46, within })
  }

  /** The code grew or moved: the same words, in the right place again. */
  glimAgain(): void {
    if (this.stage.glim.up && this.saying) this.glim(this.saying.text, this.saying.where)
  }
  private saying: { text: string; where: 'up' | 'down' } | null = null

  owner(text: string): void {
    const { stage } = this
    const { u, h, nights } = stage.plan
    stage.owner.show(text, this.host.owner(), { voice: 'owner', side: 'up', size: stage.talkSize(), width: u * 46, within: { x0: u, y0: stage.under + u, x1: nights.x0 - u * 0.5, y1: h - u } })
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
    this.glimAgain()
    stage.moth(stage.sitting)
  }

  // ---- nights ----

  get printed(): boolean {
    return this.spec.task.mode === 'stdout' || this.spec.task.mode === 'java-file'
  }

  /** What the building should show on a night. */
  goal(i: number): Shape | null {
    const c = this.spec.task.checks[i]
    return !c || c.want === undefined ? null : shapeOf(c.want, this.printed)
  }

  /** Hang a night's lanterns and its dark answer. */
  lanterns(i: number): void {
    const { stage, spec, host } = this
    this.night = i
    const check = spec.task.checks[i]
    stage.wire.clear()
    const hang = (n: string, v: Val): unknown => stage.wire.hang(n, v, { quick: true, given: spec.given[n] ?? true })
    for (const [n, v] of givenNames(check)) hang(n, v)
    // A function gets its values with the question. They hang beside it under the names it will use.
    const asked = askedOf(check?.call)
    const names = asked ? namesOf(spec.answers[0] ?? spec.starter, asked.fn) : []
    if (asked?.args && names.length >= asked.args.length) asked.args.forEach((v, k) => hang(names[k]!, v))
    stage.wire.plate(check?.call ? short(check.call, 30) : null)
    host.board.want(spec.any ? shapeOf('     ', true) : this.goal(i))
    stage.nights.now(i)
  }
}
