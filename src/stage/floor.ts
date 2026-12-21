/**
 * One floor, from the first look to the light: a small game that meets the new
 * idea with the hands (openers/), then the order, then your own program against
 * every night.
 *
 * Nothing here knows Python from Java or a tower from a bakery. It gets a Spec
 * (spec.ts), a building to write on and an engine (Host, in scene.ts), and it
 * ends as 'lit' or 'left'.
 */
import type { Explanation } from '../engine/explain'
import { explain } from '../engine/explain'
import type { RunReport } from '../engine/types'
import { compare, shapeOf, type Shape } from '../world/shape'
import type { Mark } from './editor'
import { codeOf, play as playOpener } from './openers'
import { Left } from './pick'
import { readingTime } from './say'
import { Scene, type Host } from './scene'
import { toMoments, type Moment } from './script'
import { short } from './shown'
import type { Spec } from './spec'
import type { Stage } from './stage'

export type { Host, StageSound } from './scene'
export type Outcome = 'lit' | 'left'

const oneLine = (code: string): boolean => !code.includes('\n')

export class Floor {
  private s: Scene
  private tries = 0
  private hints = 0
  /** true while keys belong to the stage and not to the code */
  private hands = false
  /** true while something plays and the code cannot be touched */
  private busy = true
  private flip = 0
  private fast = false
  private go: (() => void) | null = null
  private last: { report: RunReport; moments: Moment[]; said: Explanation | null } | null = null
  /** the moment looked at when stepping through the last run by hand */
  private at = 0
  private history: string[] = []

  constructor(stage: Stage, host: Host, spec: Spec) {
    this.s = new Scene(stage, host, spec)
  }

  /** Walk away. Everything on the stage comes down. */
  leave(): void {
    this.s.leave()
  }

  async play(): Promise<Outcome> {
    const { s } = this
    const { stage, spec } = s
    const key = (e: KeyboardEvent): void => this.key(e)
    const refit = (): void => {
      stage.fit()
      s.settle(!this.busy)
    }
    addEventListener('keydown', key, true)
    addEventListener('resize', refit)
    try {
      stage.editor.setup({ lang: spec.lang, closing: false })
      const well = spec.opener ? await this.open() : true
      await this.write(well)
      return 'lit'
    } catch (e) {
      if (e instanceof Left) return 'left'
      throw e
    } finally {
      clearInterval(this.flip)
      removeEventListener('keydown', key, true)
      removeEventListener('resize', refit)
      s.leave()
      s.perf.stop()
      stage.nights.onPick = undefined
      stage.onScrap = undefined
      stage.close()
    }
  }

  // ---- before writing ----

  private async open(): Promise<boolean> {
    const { s } = this
    const { stage, spec, host } = s
    const o = spec.opener!
    const e = stage.editor
    stage.nights.set(0)
    stage.order(null)
    host.board.want(null)
    host.board.got(null)
    e.setup({ fixed: true })
    stage.expect(codeOf(o))
    e.write(codeOf(o))
    stage.code.classList.add('fixed')
    await s.arrive()
    const well = await playOpener(s, o)
    if (spec.tell[1]) {
      s.glim(spec.tell[1], 'down')
      stage.prompt([{ key: 'Enter', label: 'Go on', run: () => s.hurry() }])
      await s.rest(readingTime(spec.tell[1]) + 1200)
    }
    stage.prompt([])
    stage.glim.hide()
    stage.code.classList.remove('fixed')
    return well
  }

  // ---- writing ----

  private async write(well: boolean): Promise<void> {
    const { s } = this
    const { stage, spec, host } = s
    const e = stage.editor
    const n = spec.task.checks.length
    host.board.got(null)
    host.board.moth(null)
    stage.expect(spec.starter, spec.answers[0] ?? '')
    e.write(host.draft(spec.id) ?? spec.starter, spec.holes)
    e.setup({
      fixed: false,
      enterRuns: oneLine(spec.starter) && spec.answers.every(oneLine),
      closing: false,
      onRun: () => this.go?.(),
      onLeave: () => this.handsOff(),
      onChange: code => this.changed(code),
    })
    stage.regrow()
    stage.nights.set(n, Math.min(2, n))
    stage.nights.onPick = i => {
      clearInterval(this.flip)
      if (!this.busy) this.look(i)
    }
    stage.onScrap = () => this.help()
    stage.order(spec.job)
    s.lanterns(0)
    s.owner(spec.ask)
    await s.arrive()
    this.busy = false
    // The first two nights take turns until the first key, so it shows what moves and what stays.
    if (n > 1 && !stage.wire.still) this.flip = window.setInterval(() => !this.busy && s.lanterns(s.night ? 0 : 1), 3200)
    if (!well && spec.scrap) this.help()
    if (!spec.opener && spec.tell[0]) s.glim(spec.tell[0], 'down')
    e.focus(!spec.holes)
    this.prompts()
    for (;;) {
      await s.until(new Promise<void>(done => (this.go = done)))
      this.go = null
      if (await this.judge()) return
      this.prompts()
      e.focus()
    }
  }

  private changed(code: string): void {
    const { s } = this
    const { stage, spec, host } = s
    clearInterval(this.flip)
    host.keep(spec.id, code)
    stage.editor.mark([])
    host.board.moth(null)
    stage.moth(null)
    stage.machine(null)
    stage.regrow()
    // What Glim said about the last run stays up while you act on it.
    if (stage.glim.up) s.glimAgain()
    if (!this.last) return
    this.last = null
    host.board.got(null)
    stage.nights.set(spec.task.checks.length, Math.min(2, spec.task.checks.length))
    stage.slipAway(false)
    s.lanterns(Math.min(s.night, 1, spec.task.checks.length - 1))
  }

  /** Look at one night: its lanterns, its goal, and what your program last said there. */
  private look(i: number): void {
    this.s.lanterns(i)
    if (this.last) this.show(this.last.report, i)
  }

  private prompts(): void {
    const { stage, spec } = this.s
    const mac = /Mac|iP/.test(navigator.platform)
    const run = oneLine(spec.starter) && spec.answers.every(oneLine) && oneLine(stage.editor.code) ? 'Enter' : mac ? '⌘+Enter' : 'Ctrl+Enter'
    const more = this.last?.said?.more
    if (!this.hands)
      return stage.prompt([
        { key: run, label: 'Light it', run: () => this.go?.() },
        ...(more ? [{ key: '?', label: 'Why?', run: () => this.more() }] : []),
        ...(spec.scrap ? [{ key: 'H', label: "N.'s scrap", run: () => this.help() }] : []),
        { key: 'Esc', label: 'Let go', run: () => this.handsOff() },
      ].map((p, i) => (i && p.key !== 'Esc' ? { ...p, key: '' } : p)))
    stage.prompt([
      { key: 'Enter', label: 'Write', run: () => this.handsOn() },
      ...(this.last?.moments.length ? [{ key: '←', label: 'One step back', run: () => this.step(-1) }, { key: '→', label: 'One step on', run: () => this.step(1) }] : []),
      ...(spec.scrap ? [{ key: 'H', label: "N.'s scrap", run: () => this.help() }] : []),
      ...(more ? [{ key: 'W', label: 'Why?', run: () => this.more() }] : []),
      { key: 'Esc', label: 'Step back', run: () => this.leave() },
    ])
  }

  private handsOff(): void {
    if (this.busy) return
    this.hands = true
    this.s.stage.editor.view.contentDOM.blur()
    this.prompts()
  }

  private handsOn(): void {
    this.hands = false
    this.s.stage.editor.focus()
    this.prompts()
  }

  /**
   * N.'s notes, one step further each time: where to look, the idea with a
   * finished scrap, the shape with holes in it, then the long answer.
   */
  private help(): void {
    const { stage, spec, host } = this.s
    if (!spec.scrap || this.busy) return
    host.sound('paper')
    const { notes, code } = spec.scrap
    const ladder = [{ note: notes[0] }, { code, note: notes[1] }, { code: notes[2], note: 'It goes like this. The gaps are yours.' }, ...(spec.deep ? [{ note: spec.deep }] : [])]
    stage.scrap(ladder[this.hints % ladder.length]!)
    this.hints++
  }

  private more(): void {
    const said = this.last?.said
    if (!said?.more) return
    this.s.glim(said.fix ? `${said.more} Like this: \`${said.fix}\`` : said.more, 'down')
  }

  // ---- running ----

  /** Run it on every night. True when all of them came out right. */
  private async judge(): Promise<boolean> {
    const { s } = this
    const { stage, spec, host, perf } = s
    const e = stage.editor
    const code = e.code
    const n = spec.task.checks.length
    clearInterval(this.flip)
    if (!code.trim() || (spec.holes && e.gap)) {
      s.glim(spec.holes && code !== spec.starter ? 'One gap is still empty. I need something to read there.' : 'Nothing there yet. I need something to read.', 'down')
      stage.flame.mood = 'flat'
      return false
    }
    this.busy = true
    this.hands = false
    this.tries++
    e.lock(true)
    stage.code.classList.add('fixed')
    stage.prompt([{ key: 'Space', label: 'Faster', run: () => this.hurry() }])
    stage.glim.hide()
    stage.owner.hide()
    stage.scrap(null)
    stage.moth(null)
    stage.machine(null)
    host.board.moth(null)
    host.board.got(null)
    try {
      const report = await s.until(host.engine.run(spec.task, { code, files: spec.task.files }))
      const ok = spec.any ? !report.error && !report.checks[0]?.error && !!report.checks[0]?.gotText.trim() : report.ok
      const moments = toMoments(report.trace)
      const f = Math.min(report.traceIndex, n - 1)
      const said = ok ? null : explain({ task: spec.task, code, report, lang: spec.lang, history: this.history })
      this.history.push(code)
      this.last = { report, moments, said }
      this.at = moments.length - 1
      host.ran?.(spec, ok, this.tries, said, report)
      stage.nights.set(n, Math.min(2, n))
      stage.slipAway(true)
      if (report.error) {
        // It never ran: one look, straight to the place.
        s.lanterns(0)
        await this.moth(said!, null)
        stage.slipAway(false)
        return false
      }
      // The nights before the one worth watching go by quickly.
      if (!ok) for (let i = 0; i < f; i++) await this.pass(i, 230)
      s.lanterns(f)
      perf.load(moments, new Set(stage.wire.names))
      const first = this.tries === 1
      await perf.play({ fast: this.fast, first: first ? 620 : ok ? 420 : 560, budget: first ? 5200 : ok ? 2600 : 5200 })
      s.here()
      await this.answer(report, f)
      if (!ok) {
        await s.rest(260)
        if (!report.rule) stage.nights.put(f, 'fail')
        host.sound('fail')
        await this.moth(said!, f)
        stage.slipAway(false)
        return false
      }
      for (let i = 0; i < n; i++) await this.pass(i, n > 1 ? 190 : 80)
      await this.light(report)
      return true
    } finally {
      this.busy = false
      this.fast = false
      e.lock(false)
      stage.code.classList.remove('fixed')
      stage.flame.speed = 1
    }
  }

  /** Every night came out right: the answer turns solid. */
  private async light(report: RunReport): Promise<void> {
    const { stage, spec, host } = this.s
    this.s.lanterns(0)
    this.show(report, 0)
    host.board.solid(true)
    host.sound('lit')
    stage.flame.mood = 'proud'
    stage.flame.burst(stage.flame.x, stage.flame.y - 20, 18, 220)
    stage.prompt([{ key: 'Enter', label: 'Climb it', run: () => this.s.hurry() }])
    this.s.owner(spec.done)
    await this.s.rest(readingTime(spec.done) + 900)
  }

  /** A night that comes out right: its answer flashes by and its window lights. */
  private async pass(i: number, ms: number): Promise<void> {
    const { stage, host, spec } = this.s
    if (!spec.any) {
      this.s.lanterns(i)
      host.board.got(this.s.goal(i))
    }
    stage.nights.put(i, 'pass')
    host.sound('pass', i)
    await this.s.rest(this.fast ? 40 : ms, false)
  }

  private shapeAt(report: RunReport, i: number): Shape | null {
    const c = report.checks[i]
    if (!c || c.error) return null
    if (this.s.printed) return c.gotText ? shapeOf(c.gotText, true) : null
    return c.got === undefined ? null : shapeOf(c.got, false)
  }

  /** A function's answer is carried from the code to the building. What was printed is there already. */
  private async answer(report: RunReport, i: number): Promise<void> {
    const { host, stage } = this.s
    const c = report.checks[i]
    if (!this.s.printed && c && !c.error && !this.fast) {
      const to = host.board.spot(0, 0)
      await stage.flame.send(short(c.gotText, 16), { x: stage.flame.x, y: stage.flame.y - 20 }, to, 460, '#ffe08a', 30)
      stage.flame.burst(to.x, to.y, 8, 130)
    }
    this.show(report, i)
  }

  /** What the program answered on a night, over what the town wanted. */
  private show(report: RunReport, i: number): void {
    this.s.host.board.got(this.shapeAt(report, i))
  }

  /** Something is wrong: a moth sits on the line, and on the first wrong letter. */
  private async moth(said: Explanation, night: number | null): Promise<void> {
    const { s } = this
    const { stage, host } = s
    const report = this.last!.report
    if (night !== null && !report.checks[night]?.error && !report.rule) {
      const want = s.goal(night)
      const diff = want ? compare(this.shapeAt(report, night) ?? { kind: 'empty', rows: [] }, want) : []
      const row = diff.findIndex(r => r.some(x => x !== 'same'))
      if (row >= 0) host.board.moth({ row, col: diff[row]!.findIndex(x => x !== 'same') })
    }
    if (said.line && !said.file) {
      const marks: Mark[] = [{ line: said.line, class: 'l-err' }]
      if (said.span) marks.push({ line: said.line, c0: said.span[0] - 1, c1: said.span[1] - 1, class: 'c-wrong' })
      stage.editor.mark(marks)
      stage.moth({ line: said.line, species: said.species })
      await s.perf.walk(said.line, 260)
    }
    host.sound('moth')
    stage.flame.mood = 'wide'
    const error = report.error ?? (night === null ? undefined : report.checks[night]?.error)
    stage.machine(error ? `${error.kind}: ${error.message}` : null)
    s.glim(said.say, 'down')
  }

  /** Step through the last run by hand. */
  private step(d: number): void {
    const { perf, stage, host } = this.s
    if (!this.last?.moments.length || this.busy) return
    this.at = Math.max(0, Math.min(this.last.moments.length - 1, this.at + d))
    stage.moth(null)
    host.board.moth(null)
    if (this.s.night !== this.last.report.traceIndex) this.s.lanterns(this.last.report.traceIndex)
    perf.show(this.at)
  }

  // ---- keys ----

  private hurry(): void {
    this.fast = true
    this.s.perf.skip()
    this.s.hurry()
  }

  private key(e: KeyboardEvent): void {
    if (e.target instanceof HTMLTextAreaElement || this.s.typing) return
    const plain = !e.metaKey && !e.ctrlKey && !e.altKey
    const take = (): void => {
      e.preventDefault()
      e.stopPropagation()
    }
    if (this.busy) {
      if (e.key === 'Escape') this.leave()
      else if (plain) this.hurry()
      else return
      return take()
    }
    if (!this.hands) {
      if (e.key !== 'Escape' || this.s.stage.editor.view.hasFocus) return
      this.leave()
      return take()
    }
    const n = Number(e.key)
    if (e.key === 'Escape') this.leave()
    else if (e.key === 'Enter') this.handsOn()
    else if (e.key === 'ArrowLeft') this.step(-1)
    else if (e.key === 'ArrowRight') this.step(1)
    else if (plain && /^h$/i.test(e.key)) this.help()
    else if (plain && /^[w?]$/i.test(e.key)) this.more()
    else if (plain && n >= 1 && n <= Math.min(9, this.s.spec.task.checks.length)) this.look(n - 1)
    else if (plain && e.key.length === 1) return this.handsOn()
    else return
    take()
  }
}
