/**
 * A building site: one whole program, from an empty page to something the town
 * uses. Somebody wants something, you say first what should come of it, and then
 * you write it. There is no gap to fill and no list of steps. You run it for
 * tonight and the thing in the street does what you wrote, and then every wish is
 * tried on many nights at once. The first one that breaks shows its night, and
 * that night stays there until you have it. Help only comes when it's asked for.
 */
import { slicesOf, wishesAt, type Broken, type BuildPlan, type Night, type Slice, type Wish } from '../content/build'
import { hangUp } from '../content/python'
import { places } from '../content/town/all'
import { explain, idle, type Explanation } from '../engine/explain'
import type { DemoReport, Json, RunError, Val } from '../engine/types'
import { alike, plain } from './alike'
import { closed, Desk, runKey, tripOf } from './desk'
import { typeIn } from './openers/ask'
import { Left } from './pick'
import { linesOf, meet, Scene, Stopped, turnsOf, type Host } from './scene'
import { toMoments } from './script'
import type { Spec } from './spec'
import type { Prompt, Stage } from './stage'
import { misplaced, together } from './turn'
import { Roads, unwalked } from './untaken'

const specFor = (b: BuildPlan): Spec => ({
  id: b.id,
  place: b.id,
  step: 'beacon',
  lang: 'python',
  folder: null,
  task: { id: b.id, mode: 'stdout', checks: [{}] },
  who: b.owner.name,
  ask: '',
  job: '',
  done: '',
  given: Object.fromEntries(Object.entries(b.given).map(([n, g]) => [n, g.is])),
  opener: null, picture: null, openPicture: null,
  tell: [],
  scrap: null,
  deep: null,
  starter: '',
  holes: null,
  any: false,
  test: null,
  queue: null,
  ride: null,
  drive: null,
  answers: b.change.answers,
})

/** What the player wrote in an earlier house, by its name in the town, for "you had this once before". */
/** the Ferry Office, the Crane, but Lost Property */
const houseOf = (step: string): string => { const name = places.get(step.split('/')[0]!)?.name; return !name ? 'an earlier house' : /^The /.test(name) ? `the ${name.slice(4)}` : /(Office|Tower|House|Boat|Bridge|Crane|Shop|Machine|Yard|Mill|Gate|Hall|Room|Station|School|Library|Market|Clock)$/.test(name) && !/['’]s? /.test(name) ? `the ${name}` : name }

export class Site extends Desk {
  protected s: Scene
  /** which piece is being written, and whether all of it was done before */
  private n = 0
  private over = false
  /** Glim has said something about an empty page. The first letter on it ends that */
  private blank = false
  /** what each value is tonight, however far the player has turned it */
  private now: Record<string, Json>
  private picked = 0
  private wish = 0
  private hints = 0
  private history: string[] = []
  /** the lines nobody came to on the night that broke it: they're dark until somebody writes again */
  private roads: Roads
  /** the night the last run was about, when that wasn't tonight */
  private shown: Night | null = null
  /** the line Glim talked about last, as it was then */
  private fault: { line: number; text: string } | null = null
  private eased = 0

  constructor(
    stage: Stage,
    host: Host,
    private readonly b: BuildPlan,
  ) {
    super()
    this.s = new Scene(stage, host, specFor(b))
    this.roads = new Roads(stage.editor)
    this.now = Object.fromEntries(Object.entries(b.given).map(([n, g]) => [n, g.tonight]))
    const at = host.draft(`${b.id}/at`) ?? '0'
    this.over = at === 'all'
    this.n = this.over ? b.slices.length : Math.min(Number(at) || 0, b.slices.length)
  }

  async play(): Promise<'done' | 'left'> {
    const { stage, host } = this.s
    const key = (e: KeyboardEvent): void => this.key(e)
    const refit = (): void => {
      stage.fit()
      stage.editor.see()
      this.s.settle(!this.busy)
      if (!this.busy && stage.glim.up) void this.s.stoop().then(() => this.s.glimAgain(), () => {}) // it goes on talking from the lower beam
    }
    addEventListener('keydown', key, true)
    stage.editor.view.contentDOM.addEventListener('focus', this.clicked)
    addEventListener('resize', refit)
    stage.wire.el.addEventListener('pointerdown', this.press)
    try {
      stage.editor.setup({ lang: 'python', closing: false, fixed: false, enterRuns: false, onRun: () => this.go?.(), onLeave: () => this.handsOff(), onChange: code => this.changed(code) })
      stage.editor.write(host.draft(this.b.id) ?? '')
      stage.regrow()
      this.hang({})
      if (this.n === 0 && !stage.editor.code) {
        stage.listening = true
        this.s.owner(this.b.arrive)
        await this.s.stay()
        stage.listening = false
      }
      for (;;) {
        await this.slice()
        if (this.n++ >= this.b.slices.length) break
      }
      stage.listening = true
      this.s.owner(this.b.lit)
      await this.s.stay()
      return 'done'
    } catch (e) {
      if (e instanceof Left) return 'left'
      throw e
    } finally {
      this.roads.stop()
      removeEventListener('keydown', key, true)
      stage.editor.view.contentDOM.removeEventListener('focus', this.clicked)
      removeEventListener('resize', refit)
      stage.wire.el.removeEventListener('pointerdown', this.press)
      stage.listening = false
      this.s.leave()
      this.s.perf.stop()
      stage.nights.onPick = undefined
      stage.onScrap = undefined
      stage.close()
    }
  }

  private get piece(): Slice {
    return slicesOf(this.b)[this.n]!
  }
  private get list(): { no: number; wish: Wish; fresh: boolean }[] {
    return wishesAt(this.b, this.n)
  }

  /** One piece: the owner asks, you say what will come, you write, and it's done when every wish so far holds. */
  private async slice(): Promise<void> {
    const { s, b, piece } = this
    const { stage, host } = s
    this.hints = 0
    this.tries = 0
    this.busy = true
    const list = this.list, said = `${b.id}/said${this.n}`, fresh = !this.over && host.draft(said) === null
    stage.order(null)
    if (fresh) {
      stage.listening = true
      s.owner(piece.ask)
      await s.stay()
      stage.listening = false
      stage.owner.hide()
    }
    // The sign isn't down yet, so now is the time to build it as big as this piece needs it: short programs are written large
    { const all = [...piece.answers, stage.editor.code].map(a => a.split('\n')); stage.expect({ lines: Math.max(8, ...all.map(a => a.length + 2)), cols: Math.max(30, ...all.flat().map(a => a.length + 2)), lamps: 1 }) }
    this.wish = Math.max(0, list.findIndex(w => w.fresh)) // the brass hand points at what's new, also while he asks
    this.hang({})
    stage.nights.set(list.length, list.length, list.map(w => w.wish.name))
    list.forEach((w, i) => stage.nights.put(i, w.fresh && !this.over ? 'open' : 'pass'))
    stage.nights.onPick = i => !this.busy && this.look(i)
    stage.onScrap = () => this.help()
    await s.lower()
    await s.arrive(stage.editor.code.split('\n').length)
    if (fresh) await this.guess(piece, said)
    this.look(Math.max(0, list.findIndex(w => w.fresh)))
    stage.flame.speed = 1 // (a key that sent the talk away isn't meant for the writing: floor.ts)
    this.busy = false
    stage.editor.lock(false)
    stage.editor.focus(true)
    stage.editor.settle()
    this.prompts()
    for (;;) {
      await s.until(new Promise<void>(done => (this.go = done)))
      this.go = null
      if (await this.judge()) break
      this.prompts()
      stage.editor.focus()
    }
    this.busy = true
    stage.flame.mood = 'proud'
    await this.compare(piece, said)
    await s.raise() // the sign makes room for whoever is glad about it now
    host.sound('lit')
    // It's written down and its light comes on, and only then somebody says something about it: they mostly talk about what just happened out there
    host.keep(`${b.id}/at`, this.n >= b.slices.length ? 'all' : String(Math.min(this.n + 1, b.slices.length)))
    host.grown?.()
    await s.rest(900)
    s.owner(piece.done)
    await s.stay()
    stage.owner.hide()
    stage.flame.mood = 'calm'
  }

  /** Before a line is written: the night hangs there, somebody asks what will come, and the player types it. Whether that's right doesn't matter yet. */
  private async guess(piece: Slice, said: string): Promise<void> {
    const { s } = this, { stage, host } = s, { guess } = piece
    this.hang({ values: guess.night })
    await s.stoop()
    const typed = await typeIn(s, guess.asks), ok = guess.want.some(w => alike(typed, w))
    stage.flame.mood = ok ? 'proud' : 'calm'
    if (!ok) {
      s.glim(guess.walk)
      await s.stay()
      stage.glim.hide()
    }
    host.keep(said, typed)
    stage.flame.mood = 'calm'
    this.hang({})
  }

  /** And when it runs, what they said stands beside what really came. */
  private async compare(piece: Slice, said: string): Promise<void> {
    const { s } = this, typed = s.host.draft(said)?.trim()
    if (!typed || this.over) return
    const ran = await s.run({ values: piece.guess.night, typed: piece.guess.typed }, this.now)
    const came = piece.guess.came({ out: ran.out, lines: linesOf(ran.out), names: Object.fromEntries(ran.trace.flatMap(e => (e.k === 'set' && e.d === 0 ? [[e.n, [plain(e.v.r)]] as const] : []))) })
    if (came === undefined) return
    await s.stoop()
    s.glim(alike(typed, String(came)) || piece.guess.want.some(w => alike(typed, w)) ? `You said ${typed.slice(0, 16)}, and ${String(came)} is what came.` : `You said ${typed.slice(0, 16)}. What came is ${String(came)}. Now you know why.`)
    await s.stay()
    s.stage.glim.hide()
  }

  // ---- tonight ----

  /** Hang a night's lanterns, whichever night it is, and the thing in the street gets that night too. */
  private hang(night: Night): void {
    const values = { ...this.now, ...night.values }
    this.s.hang({ setup: hangUp(values) })
    this.s.stage.nights.now(this.wish)
    this.s.host.night?.(values)
  }

  /** Choose the next lantern to turn. */
  private pick(d: number): void {
    const names = Object.keys(this.b.given)
    if (!names.length) return
    this.picked = (this.picked + d + names.length) % names.length
    this.s.stage.wire.mark(this.hands ? (names[this.picked] ?? null) : null, 'picked')
  }

  private turn(name: string | undefined, d: number): void {
    if (!name || this.busy) return
    const { turns } = this.b.given[name]!, was = { ...this.now, ...this.shown?.values }[name]
    const at = turns.findIndex(v => JSON.stringify(v) === JSON.stringify(was)), next = turns.length === 2 ? 1 - Math.max(0, at) : Math.max(0, Math.min(turns.length - 1, (at < 0 ? turns.filter(v => Number(v) < Number(was)).length - (d > 0 ? 1 : 0) : at) + d))
    if (next === at) return
    this.now = { ...this.now, ...this.shown?.values, [name]: turns[next]! }
    this.shown = null
    this.s.host.sound('dial', next)
    this.moments = []
    this.s.host.said?.([])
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
    const w = this.list[i]
    if (!w) return
    this.wish = i
    this.s.stage.nights.now(i)
    this.s.stage.order(w.wish.job)
    this.s.owner(w.wish.says)
  }
  protected count(): number {
    return this.list.length
  }
  protected rehang(): void {
    this.hang(this.shown ?? {})
  }

  protected writing(): Prompt[] {
    return [
      { key: runKey(), label: 'Run it', run: () => this.go?.() },
      ...this.whys('Esc+W'), // (without a mouse: Esc lets go of the page, and then it's one letter)
      { key: 'Esc+H', label: 'Give me a hint', run: () => this.help() },
      { key: 'Esc', label: 'Stop writing', run: () => this.handsOff() },
    ]
  }
  protected reading(): Prompt[] {
    return [
      { key: 'Enter', label: 'Keep writing', run: () => this.handsOn() },
      ...this.steps(),
      { key: '↑', label: 'Turn a lantern', run: () => this.turn(Object.keys(this.b.given)[this.picked], 1) },
      { key: 'H', label: 'Give me a hint', run: () => this.help() },
      ...this.whys('W'),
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

  /** Going through it by hand, what has been said up to this line is what they want to see. Glim has had its turn, and "Say it again" brings it back. */
  protected override step(d: number): void {
    if (!this.moments.length || this.busy) return
    this.s.stage.glim.hide()
    this.s.stage.owner.hide()
    super.step(d)
  }

  protected override own(e: KeyboardEvent): boolean {
    const name = Object.keys(this.b.given)[this.picked]
    if (e.key === 'ArrowUp') this.turn(name, 1)
    else if (e.key === 'ArrowDown') this.turn(name, -1)
    else if (e.key === 'Tab') this.pick(e.shiftKey ? -1 : 1)
    else return false
    return true
  }

  /** One step further every time it's asked for: a night worked out by hand, a program of their own where the same idea was in it, the thought by its name, the smallest beginning, and at the very end somebody else's program. */
  protected help(): void {
    if (this.busy) return
    const { stage, host } = this.s, { help, from, bit } = this.piece, mine = host.draft(from.step)?.trim()
    host.sound('paper')
    const ladder: { note: string; code?: string }[] = [
      { note: help[0] },
      mine && from.has.test(mine) && mine.split('\n').length < 10 ? { code: mine, note: `You wrote this at ${houseOf(from.step)}. ${from.idea}` } : { code: from.code, note: `This hangs at ${houseOf(from.step)}. ${from.idea}` },
      { note: help[1], code: bit }, { note: help[2] }, { note: this.b.sister.says, code: this.b.sister.code },
    ]
    stage.scrap(ladder[this.hints % ladder.length]!)
    this.hints++
  }

  private changed(code: string): void {
    const { host, stage } = this.s
    host.keep(this.b.id, code)
    this.clean()
    this.roads.to([])
    stage.pin() // a note stays while somebody writes with it, and makes room for every new line
    if (this.blank && code.trim()) { this.blank = false; stage.glim.hide() } else if (stage.glim.up) this.s.glimAgain()
    // What Glim said about a line stays up while you act on it. As soon as that line stands nowhere any more, and the one in its place is finished, it's no longer true: then it goes.
    clearTimeout(this.eased)
    const { fault } = this
    if (fault && stage.glim.up && !code.split('\n').includes(fault.text) && closed(stage.editor.lineText(fault.line))) this.eased = window.setTimeout(() => {
      if (this.s.signal.aborted || this.busy || this.fault !== fault || stage.editor.code !== code) return
      this.fault = null; stage.glim.hide(); stage.flame.mood = 'calm'; this.prompts()
    }, 900)
    if (!this.moments.length && !this.said) return
    this.moments = []
    this.said = null
    host.said?.([])
    this.list.forEach((w, i) => stage.nights.stateOf(i) === 'fail' && stage.nights.put(i, w.fresh ? 'open' : 'pass'))
  }

  // ---- running ----

  /** This night with whatever somebody says on it, when it's a program that listens. */
  private meet(night: Night): Promise<Night> { return meet(this.b.talks, night, n => this.s.run(n, this.now), this.n) }

  private async judge(): Promise<boolean> {
    const { s } = this
    const { stage, host } = s
    if (!stage.editor.code.trim()) {
      await s.stoop()
      s.glim('An empty page. I like those. Nothing on them can be wrong.')
      this.blank = true
      return false
    }
    this.busy = true
    this.fault = null
    this.fast = false // whoever hurried the talking before hasn't seen the run yet
    stage.flame.speed = 1
    this.hands = false
    this.tries++
    host.sound('run')
    stage.editor.lock(true)
    stage.code.classList.add('fixed')
    stage.prompt([{ key: 'Space', label: 'Faster', run: () => this.hurry() }])
    stage.glim.hide()
    stage.owner.hide()
    stage.scrap(null)
    this.clean()
    this.roads.to([])
    host.said?.([])
    this.pick(0)
    try {
      // a night that broke it is the first one it runs on again
      const again = await this.meet(this.shown ?? {}), first = await s.run(again, this.now)
      // the order only makes room when the values need it. As long as they fit beside it, nothing moves
      if (!this.roomy(first)) stage.slipAway(true)
      if (!(await this.watch(again, first, this.tries === 1 ? 5000 : 2000, this.tries === 1 ? 1 : 0.62))) return false
      const list = this.list
      for (const [i, w] of list.entries()) {
        const bad = await s.holds(w.wish.test, this.now, this.n)
        if (!bad) {
          stage.nights.put(i, 'pass')
          host.sound('pass', i)
          await s.rest(this.fast ? 40 : 170, false)
          continue
        }
        stage.nights.put(i, 'fail')
        host.sound('fail')
        this.wish = i
        stage.nights.now(i)
        stage.order(w.wish.job)
        if (bad instanceof Stopped) {
          // nobody had anything left to say, and it asked once more: then it went round too often, and one line in the wrong place can be why
          const cause = bad.ran.error?.kind === 'EOFError' ? this.cause(w.wish, { night: bad.night, says: '' }, bad.ran) : undefined
          await this.watch(bad.night, bad.ran, 2600, 0.75, cause)
          return false
        }
        const ran = await s.run(bad.night, this.now), cause = this.cause(w.wish, bad, ran) // (looked for while the night plays, so nobody waits for it)
        if (bad.night.values && !this.same(bad.night, again)) await this.watch(bad.night, ran, 2600, 0.75)
        this.said = await s.until(cause)
        if (this.said.line) { this.roads.to(unwalked(stage.editor.code, ran.trace)); await this.sit(this.said) }
        else {
          host.sound('moth')
          stage.flame.mood = 'wide'
          await s.stoop()
          this.tell(this.said.say, this.said.more)
        }
        return false
      }
      // what it does on other evenings, one after the other
      for (const values of this.piece.show ?? []) {
        const ran = await s.run(await this.meet({ values }), this.now)
        this.hang({ values })
        await s.until(host.perform?.(turnsOf(ran), this.fast, 0.6) ?? Promise.resolve())
        await s.rest(this.fast ? 60 : 450)
      }
      this.shown = null
      host.said?.([]) // the last evening is over, its words go with it
      this.hang({})
      await s.until(host.back?.(turnsOf(again.values ? await s.run(await this.meet({}), this.now) : first)) ?? Promise.resolve())
      return true
    } finally {
      stage.slipAway(false)
      this.busy = false
      this.fast = false
      stage.editor.lock(false)
      stage.code.classList.remove('fixed')
      stage.flame.speed = 1
    }
  }

  protected override async sit(said: Explanation, error?: RunError): Promise<void> {
    this.fault = said.line && !said.file ? { line: said.line, text: this.s.stage.editor.lineText(said.line) } : null
    await super.sit(said, error)
  }

  /** What is wrong on that night, and which line of theirs it was, when that can be proved: one that does nothing at all, or one that stood in the wrong place and never got its turn. */
  private async cause(wish: Wish, bad: Broken, ran: DemoReport): Promise<Explanation> {
    const { s, n } = this, { code } = s.stage.editor, from = performance.now()
    const lazy = idle({ code, lang: 'python', answer: this.piece.answers[0]! })
    if (lazy) return { ...lazy, say: together(bad.says, lazy.say) }
    const turns = new Map<number, number>()
    for (const e of ran.trace) if (e.k === 'line') turns.set(e.l, (turns.get(e.l) ?? 0) + 1)
    const it = await misplaced({ code, test: wish.test, at: n, bad, turns, run: other => s.nights(other, this.now), late: () => performance.now() - from > 5000, kept: this.list.map(w => w.wish).slice(0, this.list.findIndex(w => w.wish === wish)).map(w => w.test) })
    return it ? { species: it.species, line: it.line, say: together(bad.says, it.say), story: it.why, more: it.help } : { species: 'quiet', say: bad.says, ...(bad.why && { more: bad.why }) }
  }

  /** Is there room for everything this run gives a name to, beside the order? A function of their own hangs its values on a line of its own, that needs all of it. */
  private roomy(ran: DemoReport): boolean {
    const names = new Map<string, Val>()
    for (const e of ran.trace) if (e.k === 'call') return false; else if (e.k === 'set') names.set(e.n, e.v)
    return this.s.stage.wire.takes(names)
  }

  private same(a: Night, b: Night): boolean {
    const all = (n: Night): string => { const v: Record<string, Json> = { ...this.now, ...n.values }; return JSON.stringify(Object.keys(v).sort().map(k => v[k])) }
    return all(a) === all(b)
  }

  /** Play one night on the code and in the town, at this pace: whoever has seen an evening a few times wants to know how it ends. False when it stops with an error, and then the moth is already sitting there. */
  private async watch(night: Night, ran: DemoReport, budget: number, pace = 1, cause?: Promise<Explanation>): Promise<boolean> {
    const { s } = this
    const { stage, host, perf } = s
    const code = stage.editor.code
    this.shown = night.values && !this.same(night, {}) ? night : null
    this.hang(night)
    this.moments = toMoments(ran.trace)
    this.at = this.moments.length - 1
    this.said = null
    const never = !ran.trace.some(e => e.k === 'line')
    // why it stops is known before it's read, so Glim trips at the very word
    const told = ran.error && explain({ task: s.spec.task, code, report: { ok: false, checks: never ? [] : [{ index: 0, ok: false, gotText: ran.out, wantText: '', error: ran.error }], error: never ? ran.error : undefined, trace: ran.trace, traceIndex: 0, work: 0, ms: 0 }, lang: 'python', history: this.history, answer: this.piece.answers[0], given: Object.keys({ ...this.now, ...night.values }) })
    perf.load(this.moments, new Set(stage.wire.names), tripOf(told ?? null))
    if (!never) {
      await s.until(host.begin?.(this.fast, linesOf(ran.out), pace) ?? Promise.resolve())
      await s.until(perf.play({ fast: this.fast, first: 420, budget }))
      await s.until(host.over?.() ?? Promise.resolve())
    }
    if (!told) return true
    this.said = told
    const it = cause && (await s.until(cause))
    if (it?.line) { this.said = { ...it, say: together(this.said.say, it.say) }; this.roads.to(unwalked(code, ran.trace)) }
    this.history.push(code)
    host.sound('fail')
    await this.sit(this.said, ran.error)
    return false
  }
}
