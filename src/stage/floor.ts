/**
 * One floor, from the first look to the light: a small game that meets the new
 * idea with the hands (openers/), then the order, then your own program against
 * every night.
 *
 * Nothing here knows Python from Java or a tower from a bakery. It gets a Spec
 * (spec.ts), a building to write on and an engine (Host, in scene.ts), and it
 * ends as 'lit' or 'left'.
 */
import type { Broken } from '../content/build'
import { before } from '../content/python'
import { metAt, strange } from '../content/taught'
import type { Explanation } from '../engine/explain'
import { explain, idle, known, ours } from '../engine/explain'
import { given, nextLine } from '../engine/explain/next-line'
import type { RepoView, RunReport } from '../engine/types'
import { compare, shapeOf, type Shape } from '../world/shape'
import { lastSaid } from './album'
import { closed, Desk, readOut, runKey, tripOf } from './desk'
import type { Hole } from './editor'
import { rollers, starts } from './dials'
import { codeOf, needOf, play as playOpener } from './openers'
import { Left } from './pick'
import { readingTime } from './say'
import { linesOf, Scene, Stopped, TURNS, type Host } from './scene'
import { toMoments } from './script'
import { refill, type Spec } from './spec'
import type { Prompt, Stage } from './stage'
import { forks, Roads, unwalked } from './untaken'

/** After so many milliseconds without an answer Glim says that it's still at it: a laptop can be busy with something else */
const SLOW = 3500
/** how many nights there are, or people in a line */
const ALL = ['', '', 'both', 'all three', 'all four', 'all five', 'all six']

export type { Host, StageSound } from './scene'
export type Outcome = 'lit' | 'left'

/** Does the last line stand there with everything it opened closed again? */
const finished = (code: string): boolean => {
  const row = (code.trimEnd().split('\n').at(-1) ?? '').replace(/\\./g, '').replace(/"[^"]*"|'[^']*'/g, 'x'), count = (all: RegExp): number => row.match(all)?.length ?? 0
  return /\w\(.*\)\s*$|=\s*\S/.test(row) && !/["']/.test(row) && count(/[([{]/g) === count(/[)\]}]/g)
}
const oneLine = (code: string): boolean => !code.includes('\n')
/** The owner may thank you for one night's words ("Cloud Bay. How pretty that sounds.", "That last one. Say it again."). Then that's the night the house shows, and else it's the first one. */
const about = (spec: Spec): number => /\bthat last one\b/i.test(spec.done) ? spec.task.checks.length - 1 : Math.max(0, spec.task.checks.findIndex(c => typeof c.want === 'string' && c.want.split('\n').some(l => l.length > 3 && spec.done.includes(l))))
/** So long one of n nights is there to be read, in ms. Few of them get more than a second each, and many together never take much longer than those. */
const each = (n: number): number => Math.max(450, Math.min(1300, 8000 / n))

export class Floor extends Desk {
  protected s: Scene
  private hints = 0
  private last: RunReport | null = null
  /** Git only: the folder every run starts with */
  private folder: RepoView | undefined
  private history: string[] = []
  private won = false

  constructor(stage: Stage, host: Host, spec: Spec) {
    super()
    this.s = new Scene(stage, host, spec)
  }

  async play(): Promise<Outcome> {
    const { s } = this
    const { stage, spec } = s
    const key = (e: KeyboardEvent): void => this.key(e)
    let later = 0
    const refit = (): void => {
      stage.fit()
      s.settle(!this.busy)
      clearTimeout(later)
      later = window.setTimeout(() => s.settle(!this.busy), 300) // once more when the camera has moved too, because words look where faces are
    }
    addEventListener('keydown', key, true)
    stage.editor.view.contentDOM.addEventListener('focus', this.clicked)
    addEventListener('resize', refit)
    try {
      stage.editor.setup({ lang: spec.lang, closing: false })
      stage.expect(needOf(spec))
      // Somebody who wrote here before comes back to their own lines, not to the wish and the small game before them.
      const fresh = this.kept === null
      await this.greet(fresh)
      if (spec.opener && fresh) await this.open()
      await this.write()
      return 'lit'
    } catch (e) {
      // Somebody who walks off while the owner still talks has lit it all the same.
      if (e instanceof Left) return this.won ? 'lit' : 'left'
      throw e
    } finally {
      clearTimeout(later)
      removeEventListener('keydown', key, true)
      stage.editor.view.contentDOM.removeEventListener('focus', this.clicked)
      removeEventListener('resize', refit)
      s.leave()
      stage.listening = false
      s.perf.stop()
      stage.nights.onPick = undefined
      stage.onScrap = undefined
      s.album?.remove()
      stage.close()
    }
  }

  /**
   * What somebody wrote here before. A newer version of the game can ask for another program on this floor, and then the old lines don't
   * fit into its gaps any more: it starts like new, with the wish and the small game, and not in the middle of something nobody explained.
   */
  private get kept(): { code: string; gaps: Hole[] | null } | null {
    const { spec, host } = this.s, code = host.draft(spec.id)
    if (code === null || !spec.holes) return code === null ? null : { code, gaps: null }
    const gaps = refill(spec.starter, spec.holes, code)
    return gaps && { code, gaps }
  }

  // ---- before writing ----

  /** Whoever wants something says so first, and you look at each other. Then the sign with the code comes down. A key is enough to go on. */
  private async greet(fresh: boolean): Promise<void> {
    const { s } = this
    const { stage, spec, host } = s
    stage.editor.write('')
    host.board.want(null)
    host.board.got(null)
    if (fresh) {
      stage.listening = true
      s.owner(spec.ask)
      try {
        await s.stay()
      } finally {
        stage.listening = false
        stage.owner.hide()
      }
    }
  }

  private async open(): Promise<void> {
    const { s } = this
    const { stage, spec, host } = s
    const o = spec.opener!
    const e = stage.editor
    stage.nights.set(0)
    stage.order(null)
    host.board.want(null)
    host.board.got(null)
    e.setup({ fixed: true })
    stage.picture.set(spec.openPicture)
    e.write(codeOf(o))
    if (o.kind === 'toy') e.holes(rollers(o.code, starts(o.code))) // its dials come down with the sign
    stage.regrow() // the board was measured with the program of the floor before still on it: with more lines than here, Glim and his line hung one line too high
    stage.code.classList.add('fixed')
    await s.lower()
    await this.unfold(spec.folder)
    await s.arrive()
    await playOpener(s, o)
    if (o.kind !== 'toy' && !s.album && forks(e.code)) await this.dark(e.code)
    // The other games have said why themselves, and waited for you there. It talks from beside the code, where the question hung too: below the sign its words would hang on the letters they are about.
    if (spec.tell[1]) { await s.back(); s.glim(spec.tell[1]) }
    if (spec.tell[1] || !('why' in o)) await s.stay()
    host.board.solid(false)
    host.board.want(null) // and with it goes what was said
    stage.glim.hide()
    stage.code.classList.remove('fixed')
  }

  /** While Glim says what the small game was about, the roads nobody took in it are dark. (With dials they always are.) */
  private async dark(code: string): Promise<void> {
    const { s } = this, ran = await s.until(s.demo(code)), lines = ran.error ? [] : unwalked(code, ran.trace)
    if (!lines.length) return
    new Roads(s.stage.editor).to(lines)
    await s.rest(260)
  }

  /** Git only: how the folder of an exercise looks before anybody types. */
  private async unfold(exercise: string | null | undefined): Promise<void> {
    const { s } = this
    if (!s.album || !exercise) return
    this.folder = toMoments((await s.until(s.demo('', { call: exercise }))).trace)[0]?.repo
    if (this.folder) s.album.draw(this.folder, true)
  }

  // ---- writing ----

  private async write(): Promise<void> {
    const { s } = this
    const { stage, spec, host } = s
    const e = stage.editor
    const n = spec.task.checks.length
    host.board.got(null)
    host.board.moth(null)
    stage.picture.set(spec.picture)
    const { kept } = this
    if (kept) e.write(kept.code, kept.gaps)
    else e.write(spec.starter, spec.holes)
    const single = oneLine(spec.starter) && spec.answers.every(oneLine)
    e.setup({
      fixed: false,
      enterRuns: single,
      closing: false,
      onRun: () => this.go?.(),
      onLeave: () => this.handsOff(),
      onChange: code => this.changed(code),
      onMove: () => this.corner(),
    })
    stage.regrow()
    stage.nights.set(0)
    stage.nights.onPick = i => { if (!this.busy) this.look(i) }
    stage.onScrap = () => (stage.old ? this.older() : this.help())
    // One thing after the other. The sign comes down and Glim jumps onto it. Without a small game before it he says the one new thing first. Then the
    // boards of the nights swing down, right where he flew in, then the paper with the job is let down past where they came, and then it's your turn.
    this.many = !single && !spec.holes
    const first = spec.opener ? '' : spec.tell[0] ?? ''
    await s.lower()
    await this.unfold(spec.task.exercise)
    await s.arrive()
    if (first) {
      s.glim(first)
      await s.stay('Go on', true)
      stage.glim.hide()
    }
    this.shutters()
    s.lanterns(0)
    if (first || n > 1) await s.rest(first ? 450 : 380)
    // The boards are new to everybody one time, in whichever house that is, and nobody can guess that all of them get the same program.
    if (n > 1 && !s.album && host.once?.(spec.queue ? 'line' : 'nights')) {
      s.glim(`One program for ${ALL[n] ?? `all ${n}`}${spec.queue ? ' of them' : ' nights'}. Only what hangs up there changes.`)
      await s.stay('Go on', true)
      stage.glim.hide()
      await s.rest(300)
      await s.beside()
    }
    s.order()
    if (first) await s.rest(650)
    s.letters = false
    this.busy = false
    stage.flame.speed = 1 // (whoever hurried the talking was in a hurry, the fire isn't: it burned three times too fast until the first run)
    // (The first night stays there until somebody clicks on another one. The first two took turns by themselves once, to show what moves and what stays, and that was only annoying while one was thinking. Mo, 34)
    e.focus(!spec.holes)
    e.settle()
    this.prompts()
    for (;;) {
      await s.until(new Promise<void>(done => (this.go = done)))
      this.go = null
      if (await this.judge()) return
      this.prompts()
      e.focus()
    }
  }

  /** More than one line to write, and what Enter does then. Said once, in the moment it helps: when the first line stands there finished, and when all of them do. */
  private many = false
  private soon = 0
  private hint = false
  private enters(code: string): void {
    const { s } = this, { stage, host } = s, lines = code.trimEnd().split('\n').length
    clearTimeout(this.soon)
    if (this.hint) { this.hint = false; stage.glim.hide() }
    const out = this.outer(code)
    if (out !== null && !stage.glim.up) {
      this.soon = window.setTimeout(() => {
        if (s.signal.aborted || this.busy || this.last || stage.glim.up || stage.editor.code !== code || !host.once?.('edge')) return
        this.hint = true
        s.glim(`\`Backspace\` takes this line ${out ? 'one step back out' : 'back to the edge'}.`)
      }, 1100)
      return
    }
    if (!this.many || !finished(code)) return
    // whoever has fewer lines than it takes is only thinking, and hears it much later
    const all = lines >= Math.min(...s.spec.answers.map(a => a.trimEnd().split('\n').length))
    this.soon = window.setTimeout(() => {
      if (s.signal.aborted || this.busy || this.last || stage.glim.up || stage.editor.code !== code || !host.once?.(lines > 1 ? 'light' : 'enter')) return
      this.hint = true
      s.glim(lines > 1 ? `Is it all there? Then hold \`${runKey().split('+')[0]}\` and press \`Enter\`.` : '`Enter` makes a new line.')
    }, lines === 1 ? 600 : all ? 1700 : 14000)
  }

  /** An empty line stands further in than the next one in the answer: how far in that one belongs. Null when there is nothing to say about it. */
  private outer(code: string): number | null {
    const { spec, stage } = this.s; if (spec.lang !== 'python' || spec.holes) return null
    const rows = code.split('\n'), k = code.slice(0, stage.editor.view.state.selection.main.head).split('\n').length - 1, here = rows[k] ?? '', above = rows[k - 1] ?? ''
    if (here.trim() || here.length < 4 || !above.trim() || /:\s*$/.test(above)) return null
    const to = spec.answers[0]!.split('\n').filter(l => l.trim())[rows.slice(0, k).filter(l => l.trim()).length]?.search(/\S/) ?? here.length
    return to < here.length ? to : null
  }

  /** What the corner says Enter does: true while it goes to another gap. */
  private onward = false
  private corner(): void { if (!this.hands && !this.busy && !!this.s.spec.holes && this.s.stage.editor.more !== this.onward) this.prompts() }
  private changed(code: string): void {
    const { s } = this
    const { stage, spec, host } = s
    host.keep(spec.id, code)
    this.clean()
    this.corner()
    this.enters(code)
    stage.regrow()
    // What Glim said about the last run stays up while you act on it. Only when it was about a line that couldn't work, and that line is another one now, it's no longer true: then it goes.
    if (stage.glim.up) s.glimAgain()
    clearTimeout(this.eased)
    const { fault } = this, line = fault && stage.editor.lineText(fault.line)
    if (fault && stage.glim.up && line !== fault.text && closed(line!)) this.eased = window.setTimeout(() => {
      if (s.signal.aborted || this.busy || this.fault !== fault || stage.editor.code !== code) return
      this.fault = null; this.said = null; stage.glim.hide(); stage.flame.mood = 'calm'; this.prompts(); s.beside(fault.line).catch(() => {})
    }, 900)
    if (spec.any) host.board.want(s.goal(0))
    if (!this.last) return
    this.last = null
    this.moments = []
    this.said = null
    host.board.got(null)
    if (this.folder) s.album?.draw(this.folder, true)
    this.shutters()
    stage.slipAway(false)
    s.lanterns(Math.min(s.night, 1, spec.task.checks.length - 1))
  }

  /** the line that couldn't work in the last run, as it was then */
  private fault: { line: number; text: string } | null = null
  private eased = 0

  /** Look at one night: its lanterns, its goal, and what your program last said there. */
  protected look(i: number): void {
    const { s } = this, turns = s.lanterns(i, !this.last).length ? TURNS : 0
    if (this.last) s.host.board.got(this.shapeAt(this.last, i), s.goal(i) ?? undefined, turns, !!this.last.checks[i]?.error)
  }
  protected count(): number {
    return this.s.spec.task.checks.length
  }
  protected rehang(): void {
    if (this.last && this.s.night !== this.last.traceIndex) this.s.lanterns(this.last.traceIndex)
  }

  protected writing(): Prompt[] {
    const { stage, spec } = this.s
    // In a program with gaps Enter goes from gap to gap, and lights it from the last one.
    const e = stage.editor, on = this.onward = !!spec.holes && e.more
    const run = spec.holes || (oneLine(spec.starter) && spec.answers.every(oneLine) && oneLine(e.code)) ? 'Enter' : runKey()
    return [
      on ? { key: run, label: 'Next gap', run: () => { e.nextEmpty(); e.focus() } } : { key: run, label: 'Light it', run: () => this.go?.() },
      ...this.whys('Esc+W'), // (without a mouse: Esc lets go of the line, and then it's one letter)
      ...this.helps('Esc+H'),
      ...this.lights('Esc+L'),
      { key: 'Esc', label: 'Stop writing', run: () => this.handsOff() },
    ]
  }

  protected reading(): Prompt[] {
    return [
      { key: 'Enter', label: 'Keep writing', run: () => this.handsOn() },
      ...this.steps(),
      ...this.helps('H'),
      ...this.whys('W'),
      ...this.lights('L'),
      { key: 'Esc', label: 'Back to the street', run: () => this.leave() },
    ]
  }

  /** What this player wrote for the lights of this house that are on already: one paper after the other beside the sign, the newest first, and then none (Mo, 34). */
  private lights(key: string): Prompt[] {
    const next = this.nextLight; if (!this.s.host.done?.length) return []
    return [{ key, label: next ? `See light ${next.n}` : 'Put it away', run: () => this.older() }]
  }
  private get nextLight(): { n: number; code: string } | undefined { const all = this.s.host.done ?? [], { old } = this.s.stage; return all[old ? all.findIndex(d => d.n === old) + 1 : 0] }
  private older(): void {
    const { stage, host } = this.s, next = this.nextLight; if (this.busy || !host.done?.length) return
    host.sound('paper'); stage.scrap(next ? { note: '', code: next.code.trimEnd(), done: next.n } : null); this.prompts()
  }
  protected override own(e: KeyboardEvent): boolean {
    if (!/^l$/i.test(e.key) || e.metaKey || e.ctrlKey || e.altKey || !this.s.host.done?.length) return false
    this.older(); return true
  }

  /** N.'s notes: where to look, the idea with a finished scrap, the shape with holes in it, then the long answer. */
  private get notes(): { note: string; code?: string }[] {
    const { scrap, deep } = this.s.spec
    return scrap ? [{ note: scrap.notes[0] }, { code: scrap.code, note: scrap.notes[1] }, { code: scrap.notes[2], note: 'It goes like this. The gaps are yours.' }, ...(deep ? [{ note: deep }] : [])] : []
  }
  /** Nobody stands here for ever: after three programs that came out wrong, and all the notes, N. shows lines of their own, one at a time. On the roof and for a visitor there are no notes, so there it's the lines at once. */
  private get stuck(): boolean { return this.tries > 2 && this.hints >= this.notes.length }
  private helps(key: string): Prompt[] {
    return this.notes.length || this.stuck ? [{ key, label: this.stuck ? 'Show me one line' : 'Give me a hint', run: () => this.help() }] : []
  }
  /** One step further each time. */
  protected help(): void {
    const { stage, host } = this.s, { notes } = this
    if ((!notes.length && !this.stuck) || this.busy) return
    host.sound('paper')
    const who = host.once?.('n') ? 'N., the lamplighter before you' : undefined
    stage.scrap({ ...(this.stuck ? this.line() : notes[this.hints % notes.length]!), who })
    this.hints++
    this.prompts()
  }
  private asked = { code: '', times: 0 }
  private line(): { note: string; code?: string } {
    const { stage, spec } = this.s, code = stage.editor.code
    this.asked = { code, times: this.asked.code === code ? this.asked.times + 1 : 0 }
    const next = nextLine(code, spec.answers, spec.lang, given(spec.task, spec.starter, spec.job, spec.like ?? '', ...Object.keys(spec.given)), this.asked.times)
    if (next === 'extra') return { note: 'You have every line of mine, and one more. Which one is too much?' }
    if (!next) return { note: 'Yours looks like mine. Read it to me, slowly, from the top.' }
    return next.before === undefined ? { code: next.line, note: 'This is my first line. What does it do?' } : { code: `${next.before}\n${next.line}`, note: 'The last line here is the one I would write next. What does it do?' }
  }

  // ---- running ----

  /** Run it on every night. True when all of them came out right. */
  private async judge(): Promise<boolean> {
    const { s } = this
    const { stage, spec, host, perf } = s
    const e = stage.editor
    const code = e.code
    const n = spec.task.checks.length
    if (!code.trim() || (spec.holes && e.gap)) {
      s.glim(spec.holes && code !== spec.starter ? 'One gap is still empty. I need something to read there.' : 'Nothing there yet. I need something to read.')
      stage.flame.mood = 'flat'
      return false
    }
    this.busy = true
    this.fast = false // whoever hurried the talking before hasn't seen the run yet
    stage.flame.speed = 1
    host.sound('run')
    this.hands = false
    this.tries++
    if (this.many && code.includes('\n')) { host.once?.('enter'); host.once?.('light') } // whoever got here knows both keys
    e.lock(true)
    stage.code.classList.add('fixed')
    stage.prompt([{ key: 'Space', label: 'Faster', run: () => this.hurry() }])
    stage.glim.hide()
    stage.owner.hide()
    stage.scrap(null)
    stage.moth(null)
    host.board.moth(null)
    host.board.got(null)
    try {
      let slow = false
      const wait = setTimeout(() => { slow = true; s.glim('Still reading. Give me a moment.') }, SLOW)
      const report = await s.until(host.engine.run(spec.task, { code, files: spec.task.files })).finally(() => clearTimeout(wait))
      if (slow) stage.glim.hide()
      const trouble = report.error ?? report.checks.find(c => c.error)?.error
      if (ours(trouble)) {
        // The laptop had no time, or something of ours broke. That's no try, and no moth sits down for it.
        this.tries--
        this.said = null
        s.glim(explain({ task: spec.task, code, report, lang: spec.lang }).say)
        stage.flame.mood = 'flat'
        return false
      }
      const stopped = !!report.error || report.checks.some(c => c.error)
      const bad = spec.test && !stopped ? await s.holds(spec.test) : null
      const ok = spec.test ? !stopped && !bad : spec.any ? !stopped && !!report.checks[0]?.gotText.trim() : report.ok
      if (bad) return await this.odd(bad, report)
      const moments = toMoments(report.trace)
      const f = Math.min(report.traceIndex, n - 1)
      const met = ok ? null : metAt(spec.place, spec.step), own = `${code}\n${spec.starter}`
      const said = ok ? null : explain({ task: spec.task, code, report, lang: spec.lang, history: this.history, known: spec.known ?? [], answer: spec.answers[0]!, ...(met && { clear: text => !strange(text, met, own).length }) })
      this.history.push(code)
      this.last = report
      this.moments = moments
      this.said = said
      this.at = moments.length - 1
      host.ran?.(spec, ok, this.tries, said, report)
      this.shutters()
      stage.slipAway(true)
      if (report.error) {
        // It never ran: one look, straight to the place.
        s.lanterns(0)
        await this.moth(said!, null)
        stage.slipAway(false)
        return false
      }
      // The nights before the one worth watching go by quickly.
      if (!ok && !s.album) for (let i = 0; i < f; i++) await this.pass(report, i, Math.min(900, each(f)))
      s.lanterns(f)
      perf.load(moments, new Set(stage.wire.names), tripOf(said))
      const first = this.tries === 1
      await perf.play({ fast: this.fast, first: first ? 620 : ok ? 420 : 560, budget: first ? 5200 : ok ? 2600 : 5200 })
      s.here()
      await this.answer(report, f)
      // Git runs once for all of its windows, so the ones that are right light up after it.
      if (!ok && s.album) for (let i = 0; i < f; i++) await this.pass(report, i, Math.min(420, each(n)))
      if (!ok) {
        await s.rest(260)
        if (!report.rule) stage.nights.put(f, 'fail')
        host.sound('fail')
        if (spec.queue) await this.serve(report, f, false)
        await this.moth(said!, f)
        stage.slipAway(false)
        return false
      }
      // The one that has just been played first, it hangs there already. The house is going to say the last one.
      const last = about(spec)
      await this.pass(report, f, 0)
      for (let i = 0; i < n; i++) if (i !== f && i !== last) await this.pass(report, i, each(n))
      if (last !== f) await this.pass(report, last, each(n))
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

  /** A job with many right answers found a night where this one isn't: that night plays, and its own words say why. */
  private async odd(bad: Broken | Stopped, report: RunReport): Promise<boolean> {
    const { s } = this
    const { stage, host, perf } = s
    this.last = report
    const ran = bad instanceof Stopped ? bad.ran : await s.run(bad.night)
    this.moments = toMoments(ran.trace)
    this.at = this.moments.length - 1
    // Such a job only sees what came out. A line that says nothing at all is told first: it's nearly always the reason, and it can be pointed at.
    const met = metAt(s.spec.place, s.spec.step), code = stage.editor.code, own = `${code}\n${s.spec.starter}`
    const lazy = bad instanceof Stopped ? null : idle({ code, lang: s.spec.lang, answer: s.spec.answers[0]!, clear: text => !met || !strange(text, met, own).length })
    const story = bad instanceof Stopped ? undefined : known(s.spec.lang, code, s.spec.task, report, s.spec.task.files ?? {}, s.spec.known ?? [])
    this.said = lazy ? { ...lazy, ...(story && { story }) } : bad instanceof Stopped ? { say: 'I stopped on this night. It never came up before.', species: 'quiet' } : { say: bad.says, species: 'quiet', ...(bad.why && { more: bad.why }), ...(story && { story }) }
    host.ran?.(s.spec, false, this.tries, this.said, report)
    stage.slipAway(true)
    // One of the job's own nights has a window, and a place where the load is. Any other night just hangs its lanterns.
    const i = s.spec.task.checks.findIndex(c => c.setup === before(bad.night))
    if (i >= 0) s.lanterns(i)
    else s.hang({ setup: before(bad.night) })
    host.board.want(null)
    perf.load(this.moments, new Set(stage.wire.names))
    await perf.play({ fast: this.fast, first: 480, budget: 4200 })
    s.here()
    const out = linesOf(ran.out)
    host.board.got(out.length ? shapeOf(out.join('\n'), true) : null)
    if (i >= 0) stage.nights.put(i, 'fail')
    host.sound('fail')
    stage.slipAway(false)
    stage.flame.mood = 'wide'
    if (lazy) await this.sit(this.said)
    else {
      await s.back() // from wherever the program ended to where it always talks: nothing it says lies on the nights or the code
      this.tell(this.said.say, this.said.more ?? readOut(s.spec.scrap?.notes[0]), ran.error, this.said.story, !this.said.more)
    }
    return false
  }

  /** Every night came out right: the answer turns solid. */
  private async light(report: RunReport): Promise<void> {
    const { stage, spec, host } = this.s, night = about(spec)
    if (this.s.night !== night) await this.bring(report, night, 1300)
    if (spec.ride) host.hooks?.(spec.ride.ends[0]!, {})
    void this.s.seen(0, this.fast)
    host.board.solid(true)
    host.sound('lit')
    stage.flame.mood = 'proud'
    stage.flame.burst(stage.flame.x, stage.flame.y - 20, 18, 220)
    this.won = true
    host.lit?.()
    if (host.home) {
      // First the small letters under the sign, lit. Then the sign is out of the way and the whole house says it.
      await this.s.rest(this.fast ? 250 : 1700)
      stage.order(null)
      stage.wire.clear()
      stage.nights.set(0)
      await this.s.until(this.s.perf.home()) // first it's back in the lantern, then the sign goes up
      await this.s.home()
      // the owner sees it too: only when the last board on the house has stopped turning, and a breath later
      for (let k = 0; k < 60 && host.board.still?.() === false; k++) await this.s.rest(80, false)
      await this.s.rest(this.fast ? 200 : 500)
    }
    stage.listening = true
    this.s.owner(spec.done)
    await this.s.stay(host.then ?? 'Climb it')
  }

  /** Every window shut again but the first two, or everybody back in the queue. */
  private shutters(): void {
    const { stage, spec } = this.s
    const n = spec.task.checks.length
    const git = !!this.s.album
    stage.nights.set(n, git ? n : Math.min(2, n), git ? spec.task.checks.map(c => c.label ?? '') : spec.queue?.who)
    stage.nights.el.classList.toggle('goals', git)
  }

  /** A night that comes out right, in about so many milliseconds: everything it changes, then its board lights up. 0: it hangs there already. */
  private async pass(report: RunReport, i: number, ms: number): Promise<void> {
    const { stage, host, spec } = this.s
    this.s.passing = true; try { if (ms) await this.bring(report, i, ms) } finally { this.s.passing = false }
    if (spec.ride) host.hooks?.(spec.ride.ends[i]!, spec.ride.ends[i]!)
    const seen = this.s.seen(i, this.fast); if (seen && !this.fast) await this.s.until(seen)
    stage.nights.put(i, 'pass')
    if (!stage.nights.built) host.sound('pass', i) // (a real board is heard when its golden side is there: world/nights.ts)
    if (spec.queue) await this.serve(report, i, true)
    await this.s.rest(this.fast ? 40 : spec.queue || spec.ride ? 460 : 170)
  }

  /** One thing after the other, as in the program: the lanterns with the values turn round, Glim reads what's new, and the sign says what comes of it. When there's no time for all of that he stays where he is, and the sign still comes last. */
  private async bring(report: RunReport, i: number, ms: number): Promise<void> {
    const { s } = this, { board } = s.host, fresh = s.lanterns(i, false), shape = this.shapeAt(report, i), goal = s.goal(i)
    const show = (after = 0): void => { if (!goal) board.want(null); board.got(shape, goal ?? undefined, after) }
    if (this.fast || !fresh.length || ms < 800) { show(this.fast || !fresh.length ? 0 : TURNS * 0.7); return this.s.rest(this.fast ? 30 : fresh.length ? ms - 170 : 90) }
    s.stage.flame.speed = Math.max(1.25, 1600 / ms)
    await s.rest(60)
    await s.until(s.perf.again(fresh, shape?.rows.flatMap((r, row) => r.map((_, col) => ({ row, col }))) ?? [], show))
    if (!this.fast) s.stage.flame.speed = 1
  }

  /** The next one in the queue gets what the program said, and has something to say when it's wrong. */
  private async serve(report: RunReport, i: number, ok: boolean): Promise<void> {
    const { host, spec } = this.s
    await host.serve?.(i, linesOf(report.checks[i]?.gotText ?? ''), ok)
    if (ok) return
    this.s.guest(i, spec.queue!.grumble)
    await this.s.rest(readingTime(spec.queue!.grumble))
  }

  private shapeAt(report: RunReport, i: number): Shape | null {
    const c = report.checks[i]
    if (this.s.album) return shapeOf(lastSaid(this.moments, report.ok), true)
    if (!c || (c.error && !this.s.printed)) return null
    if (this.s.printed) return c.gotText ? shapeOf(c.gotText, true) : null
    // Nothing came back: then the sign says so, or nobody sees what went wrong.
    if (c.got === null && !c.ok) return shapeOf(c.gotText || 'None', true)
    return c.got === undefined ? null : shapeOf(c.got, false)
  }

  /** A function's answer: the flame takes it down to the small boards. What was printed is there already. */
  private async answer(report: RunReport, i: number): Promise<void> {
    const c = report.checks[i], show = (): void => this.show(report, i)
    if (this.s.printed || !c || c.error || this.fast) return show()
    await this.s.perf.give(this.shapeAt(report, i)?.rows[0]?.map((_, col) => ({ row: 0, col })) ?? [], show)
  }

  /** What the program answered on a night, over what the town wanted. */
  private show(report: RunReport, i: number): void {
    this.s.host.board.got(this.shapeAt(report, i), undefined, 0, !!report.checks[i]?.error)
  }

  /** Something is wrong: a moth sits on the line, and on the first wrong letter. */
  private async moth(said: Explanation, night: number | null): Promise<void> {
    const { s } = this
    const { host } = s
    const report = this.last!
    if (night !== null && !report.checks[night]?.error && !report.rule) {
      const want = s.goal(night)
      const diff = want ? compare(this.shapeAt(report, night) ?? { kind: 'empty', rows: [] }, want) : []
      const row = diff.findIndex(r => r.some(x => x !== 'same'))
      if (row >= 0) host.board.moth({ row, col: diff[row]!.findIndex(x => x !== 'same') })
    }
    const error = report.error ?? (night === null ? undefined : report.checks[night]?.error)
    this.fault = said.line && !said.file ? { line: said.line, text: s.stage.editor.lineText(said.line) } : null
    await this.sit(said, error)
  }
}
