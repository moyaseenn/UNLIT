/**
 * A building site: one whole program, from an empty page to something the town
 * uses. The owner's wishes hang in the middle, one window each. You run it for
 * tonight, with the lanterns turned however you like, and then every wish is
 * tried on many nights at once. The first one that breaks shows its night.
 */
import { slicesOf, wishesAt, type Broken, type BuildPlan, type Night, type Ran } from '../content/build'
import { hangUp } from '../content/python'
import { explain } from '../engine/explain'
import type { DemoReport, RunReport } from '../engine/types'
import { shapeOf } from '../world/shape'
import { Desk, runKey } from './desk'
import { Left } from './pick'
import { readingTime } from './say'
import { Scene, type Host } from './scene'
import { toMoments } from './script'
import type { Spec } from './spec'
import type { Prompt, Stage } from './stage'

/** The program stopped with an error on some night, and that night is what there is to look at. */
class Stopped extends Error {
  constructor(
    readonly night: Night,
    readonly ran: DemoReport,
  ) {
    super('stopped')
  }
}

const linesOf = (out: string): string[] => {
  const all = out.replace(/\s+$/, '').split('\n')
  return all.length === 1 && !all[0] ? [] : all
}

const specFor = (b: BuildPlan): Spec => ({
  id: b.id,
  place: b.id,
  step: 'beacon',
  lang: 'python',
  task: { id: b.id, mode: 'stdout', checks: [{}] },
  who: b.owner.name,
  ask: '',
  job: '',
  done: '',
  given: Object.fromEntries(Object.entries(b.given).map(([n, g]) => [n, g.is])),
  opener: null,
  tell: [],
  scrap: null,
  deep: null,
  starter: '',
  holes: null,
  any: false,
  answers: b.change.answers,
})

export class Site extends Desk {
  protected s: Scene
  /** which piece is being written */
  private n = 0
  /** how far each lantern has been turned */
  private turned: Record<string, number> = {}
  private picked = 0
  private wish = 0
  private hints = 0
  private history: string[] = []
  /** the night the last run was about, when that wasn't tonight */
  private shown: Night | null = null

  constructor(
    stage: Stage,
    host: Host,
    private readonly b: BuildPlan,
  ) {
    super()
    this.s = new Scene(stage, host, specFor(b))
    this.n = Math.min(Number(host.draft(`${b.id}/at`) ?? 0) || 0, b.slices.length)
  }

  async play(): Promise<'done' | 'left'> {
    const { stage, host } = this.s
    const key = (e: KeyboardEvent): void => this.key(e)
    const refit = (): void => {
      stage.fit()
      this.s.settle(!this.busy)
    }
    stage.wide(true)
    addEventListener('keydown', key, true)
    addEventListener('resize', refit)
    stage.wire.el.addEventListener('pointerdown', this.press)
    try {
      stage.editor.setup({ lang: 'python', closing: false, fixed: false, enterRuns: false, onRun: () => this.go?.(), onLeave: () => this.handsOff(), onChange: code => this.changed(code) })
      stage.editor.write(host.draft(this.b.id) ?? '')
      stage.regrow()
      this.tonight()
      if (this.n === 0 && !stage.editor.code) {
        this.s.owner(this.b.arrive)
        await this.s.rest(readingTime(this.b.arrive) + 500)
      }
      await this.s.arrive()
      for (; this.n <= this.b.slices.length; this.n++) {
        host.keep(`${this.b.id}/at`, String(this.n))
        await this.slice()
      }
      host.keep(`${this.b.id}/at`, String(this.b.slices.length))
      return 'done'
    } catch (e) {
      if (e instanceof Left) return 'left'
      throw e
    } finally {
      removeEventListener('keydown', key, true)
      removeEventListener('resize', refit)
      stage.wire.el.removeEventListener('pointerdown', this.press)
      this.s.leave()
      this.s.perf.stop()
      stage.nights.onPick = undefined
      stage.onScrap = undefined
      stage.close()
      stage.wide(false)
    }
  }

  private get now(): { no: number; wish: BuildPlan['change']['wishes'][number]; fresh: boolean }[] {
    return wishesAt(this.b, this.n)
  }

  /** One piece: the owner asks, you write, and it's done when every wish so far holds. */
  private async slice(): Promise<void> {
    const { s, b } = this
    const { stage } = s
    const piece = slicesOf(b)[this.n]!
    this.hints = 0
    this.tries = 0
    const list = this.now
    stage.nights.set(list.length, list.length)
    list.forEach((w, i) => stage.nights.put(i, w.fresh ? 'open' : 'pass'))
    stage.nights.onPick = i => !this.busy && this.look(i)
    stage.onScrap = () => this.help()
    this.look(Math.max(0, list.findIndex(w => w.fresh)))
    s.owner(piece.ask)
    this.busy = false
    stage.editor.lock(false)
    stage.editor.focus(true)
    this.prompts()
    for (;;) {
      await s.until(new Promise<void>(done => (this.go = done)))
      this.go = null
      if (await this.judge()) break
      this.prompts()
      stage.editor.focus()
    }
    this.busy = true
    s.host.sound('lit')
    stage.flame.mood = 'proud'
    s.owner(piece.done)
    stage.prompt([{ key: 'Enter', label: 'Go on', run: () => s.hurry() }])
    await s.rest(readingTime(piece.done) + 1400)
    stage.flame.mood = 'calm'
  }

  // ---- tonight ----

  private get values(): Record<string, BuildPlan['given'][string]['turns'][number]> {
    return Object.fromEntries(Object.entries(this.b.given).map(([n, g]) => [n, g.turns[(this.turned[n] ?? 0) % g.turns.length]!]))
  }

  /** Hang a night's lanterns, whichever night it is. */
  private hang(night: Night): void {
    this.s.spec.task.checks[0] = { setup: hangUp({ ...this.values, ...night.values }) }
    this.s.lanterns(0)
    this.s.stage.nights.now(this.wish)
  }

  private tonight(): void {
    this.shown = null
    this.hang({})
    this.pick(0)
  }

  /** Choose the next lantern to turn. */
  private pick(d: number): void {
    const names = Object.keys(this.b.given)
    this.picked = (this.picked + d + names.length) % names.length
    this.s.stage.wire.mark(this.hands ? (names[this.picked] ?? null) : null, 'picked')
  }

  private turn(name: string | undefined, d: number): void {
    if (!name || this.busy) return
    const { turns } = this.b.given[name]!
    // The list starts with tonight, so turning walks it in the order of size.
    const sorted = [...turns].sort((a, b) => Number(a) - Number(b))
    const next = sorted[Math.max(0, Math.min(sorted.length - 1, sorted.indexOf(this.values[name]!) + d))]!
    if (next === this.values[name] && turns.length > 2) return
    this.turned[name] = turns.length === 2 ? 1 - (this.turned[name] ?? 0) : turns.indexOf(next)
    this.s.host.sound('dial', this.turned[name])
    this.shown = null
    this.s.host.board.got(null)
    this.hang({})
    this.pick(0)
  }

  /** The upper half of a lantern turns it up, the lower half down. */
  private press = (e: PointerEvent): void => {
    const { wire } = this.s.stage
    const name = wire.at(e.clientX, e.clientY)
    if (!name || !(name in this.b.given)) return
    e.preventDefault()
    this.picked = Object.keys(this.b.given).indexOf(name)
    this.turn(name, e.clientY < (wire.spot(name)?.y ?? 0) ? 1 : -1)
  }

  // ---- what the desk asks for ----

  protected look(i: number): void {
    const w = this.now[i]
    if (!w) return
    this.wish = i
    this.s.stage.nights.now(i)
    this.s.stage.order(w.wish.job)
    this.s.owner(w.wish.says)
  }
  protected count(): number {
    return this.now.length
  }
  protected rehang(): void {
    if (this.shown) this.hang(this.shown)
  }

  protected writing(): Prompt[] {
    return [
      { key: runKey(), label: 'Run tonight', run: () => this.go?.() },
      ...(this.said?.more ? [{ key: '', label: 'Why?', run: () => this.more() }] : []),
      { key: 'Esc', label: 'Let go', run: () => this.handsOff() },
    ]
  }
  protected reading(): Prompt[] {
    return [
      { key: 'Enter', label: 'Write', run: () => this.handsOn() },
      ...this.steps(),
      { key: '↑', label: 'Turn a lantern', run: () => this.turn(Object.keys(this.b.given)[this.picked], 1) },
      { key: 'H', label: 'Stuck?', run: () => this.help() },
      ...(this.said?.more ? [{ key: 'W', label: 'Why?', run: () => this.more() }] : []),
      { key: 'Esc', label: 'Come back later', run: () => this.leave() },
    ]
  }

  protected override handsOff(): void {
    super.handsOff()
    this.pick(0)
  }
  protected override handsOn(): void {
    super.handsOn()
    this.pick(0)
  }

  protected override own(e: KeyboardEvent): boolean {
    const name = Object.keys(this.b.given)[this.picked]
    if (e.key === 'ArrowUp') this.turn(name, 1)
    else if (e.key === 'ArrowDown') this.turn(name, -1)
    else if (e.key === 'Tab') this.pick(e.shiftKey ? -1 : 1)
    else return false
    return true
  }

  /** Walk one night by hand, then the steps by name, then the smallest piece, and only then somebody else's program. */
  protected help(): void {
    if (this.busy) return
    const { stage, host } = this.s
    const { help } = slicesOf(this.b)[this.n]!
    host.sound('paper')
    const ladder = [...help.map(note => ({ note })), { note: this.b.sister.says, code: this.b.sister.code }]
    stage.scrap(ladder[this.hints % ladder.length]!)
    this.hints++
  }

  private changed(code: string): void {
    const { host, stage } = this.s
    host.keep(this.b.id, code)
    this.clean()
    if (stage.glim.up) this.s.glimAgain()
    if (!this.moments.length && !this.said) return
    this.moments = []
    this.said = null
    host.board.got(null)
    this.now.forEach((w, i) => stage.nights.stateOf(i) === 'fail' && stage.nights.put(i, w.fresh ? 'open' : 'pass'))
    if (this.shown) this.tonight()
  }

  // ---- running ----

  /** One night, exactly as the program does it. */
  private async run(night: Night): Promise<DemoReport> {
    const code = this.s.stage.editor.code
    return this.s.until(this.s.host.engine.demo('stdout', code, { setup: hangUp({ ...this.values, ...night.values }) }))
  }

  private async judge(): Promise<boolean> {
    const { s } = this
    const { stage, host } = s
    if (!stage.editor.code.trim()) {
      s.glim('An empty page. I like those. Nothing on them can be wrong.', 'down')
      return false
    }
    this.busy = true
    this.hands = false
    this.tries++
    stage.editor.lock(true)
    stage.code.classList.add('fixed')
    stage.prompt([{ key: 'Space', label: 'Faster', run: () => this.hurry() }])
    stage.glim.hide()
    stage.owner.hide()
    stage.scrap(null)
    this.clean()
    host.board.got(null)
    this.pick(0)
    try {
      this.tonight()
      const first = await this.run({})
      if (!(await this.watch({}, first, this.tries === 1 ? 6500 : 3200))) return false
      const list = this.now
      for (const [i, w] of list.entries()) {
        const bad = await this.holds(w.wish)
        if (!bad) {
          stage.nights.put(i, 'pass')
          host.sound('pass', i)
          await s.rest(this.fast ? 40 : 170, false)
          continue
        }
        stage.nights.put(i, 'fail')
        host.sound('fail')
        this.look(i)
        if (bad instanceof Stopped) {
          await this.watch(bad.night, bad.ran, 3600)
          return false
        }
        if (bad.night.values) await this.watch(bad.night, await this.run(bad.night), 3600)
        host.sound('moth')
        stage.flame.mood = 'wide'
        s.glim(bad.says, 'down')
        return false
      }
      return true
    } finally {
      this.busy = false
      this.fast = false
      stage.editor.lock(false)
      stage.code.classList.remove('fixed')
      stage.flame.speed = 1
    }
  }

  private async holds(wish: BuildPlan['change']['wishes'][number]): Promise<Broken | Stopped | null> {
    try {
      return await wish.test(async (night): Promise<Ran> => {
        const r = await this.run(night)
        if (r.error) throw new Stopped(night, r)
        return { out: r.out, lines: linesOf(r.out) }
      }, this.s.stage.editor.code)
    } catch (e) {
      if (e instanceof Stopped) return e
      throw e
    }
  }

  /** Play one night on the code and in the town. False when it stops with an error, and then the moth is already sitting there. */
  private async watch(night: Night, ran: DemoReport, budget: number): Promise<boolean> {
    const { s } = this
    const { stage, host, perf } = s
    const code = stage.editor.code
    this.shown = night
    this.hang(night)
    this.moments = toMoments(ran.trace)
    this.at = this.moments.length - 1
    this.said = null
    perf.load(this.moments, new Set(stage.wire.names))
    await perf.play({ fast: this.fast, first: 420, budget })
    s.here()
    const out = linesOf(ran.out)
    host.board.got(out.length ? shapeOf(out.join('\n'), true) : null)
    if (!ran.error) {
      await host.perform?.(out, night)
      s.here()
      return true
    }
    const never = !ran.trace.some(e => e.k === 'line')
    const report: RunReport = { ok: false, checks: never ? [] : [{ index: 0, ok: false, gotText: ran.out, wantText: '', error: ran.error }], error: never ? ran.error : undefined, trace: ran.trace, traceIndex: 0, work: 0, ms: 0 }
    this.said = explain({ task: s.spec.task, code, report, lang: 'python', history: this.history })
    this.history.push(code)
    host.sound('fail')
    await this.sit(this.said, ran.error)
    return false
  }
}
