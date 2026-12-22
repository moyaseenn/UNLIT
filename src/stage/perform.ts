/**
 * Plays a run. Every movement here comes from the trace of the real program:
 * the flame hops to the line that ran, reads it from word to word, touches the
 * lantern it read, the line folds as it is worked out. What it prints the flame
 * says out loud, down on the lower beam, and the small boards there turn over.
 */
import type { RepoView, Val } from '../engine/types'
import { onWall } from './album'
import { shapeOf } from '../world/shape'
import type { Board } from './board'
import type { Editor } from './editor'
import { BESIDE, type Flame } from './flame'
import { Fold } from './fold'
import type { Effect, Moment } from './script'
import { tempo } from './script'
import { short } from './shown'
import type { Wire } from './wire'

export interface Notes {
  line(depth: number, line: number): void
  read(): void
  make(): void
  hang(): void
  letter(ch: string): void
  test(yes: boolean): void
  call(depth: number): void
  back(depth: number): void
  stop(): void
}

export const quiet: Notes = { line() {}, read() {}, make() {}, hang() {}, letter() {}, test() {}, call() {}, back() {}, stop() {} }

/** The words of a line, as columns: names, numbers, words in quotes and signs that do something. Brackets, quotes and commas aren't read out. */
export function wordsOf(text: string): [number, number][] {
  return [...text.matchAll(/[\p{L}\p{N}_]+(?:['.][\p{L}\p{N}_]+)*|[-+*/%=<>!&|^~]+/gu)].map(m => [m.index, m.index + m[0].length])
}

/** Is this place inside of quotes? */
const quoted = (text: string, at: number): boolean => { let q = ''; for (const ch of text.slice(0, at)) if (q ? ch === q : ch === '"' || ch === "'") q = q ? '' : ch; return !!q }

/** The flame runs along a beam no faster than this: so many ms for every step as long as itself is big. Faster than that and it's here, and then it's there, and nobody has seen it run. */
const PACE = 32

/** How many programs it has read since the page was opened. The first ones slowly: somebody who sees this for the first time follows every word, at about the pace they read themselves. */
let reads = 0

export interface PlayOptions {
  from?: number
  /** stop before this moment and keep everything standing */
  until?: number
  /** go on from what is already on the stage instead of setting it up again */
  standing?: boolean
  /** the first moment has been arrived at: only do what its line says */
  arrived?: boolean
  /** somebody is in a hurry */
  fast?: boolean
  /** milliseconds for the first moments; later ones gather speed */
  first?: number
  budget?: number
}

/** A word on a line, as columns. */
export interface Place { line: number; c0: number; c1: number }

export class Performer {
  private stamp = 0
  /** 2 for the very first programs, 1 for the next ones, 0 when they know it */
  private slow = 0
  /** the moment the flame is on */
  at = 0
  moments: readonly Moment[] = []
  given: ReadonlySet<string> = new Set()
  /** the word this run is going to trip over, when it is known */
  private trips: Place | null = null
  onMoment?: (i: number) => void
  /** Git only: the folder, drawn after every command */
  album?: { draw(repo: RepoView, quick?: boolean): void }
  /** Glim's words end before he leaves his line: they hang on his mouth, and he would draw them over the code */
  hush: () => Promise<void> = () => Promise.resolve()
  /** the main program's names, every time one of them has changed */
  onNames?: (names: ReadonlyMap<string, Val>) => void | Promise<void>

  constructor(
    private editor: Editor,
    private wire: Wire,
    private flame: Flame,
    private board: Board,
    private sound: Notes,
    private fold: Fold,
  ) {}

  /** trips: the place that stops it. Nobody reads on after a word they have tripped over */
  load(moments: readonly Moment[], given: ReadonlySet<string> = new Set(), trips: Place | null = null): void {
    const all = (moments[moments.length - 1]?.screen ?? '').replace(/\n$/, ''), lines = all.split('\n'); if (!this.album) this.board.room?.(Math.max(0, ...lines.map(l => l.length)), lines.length, all.replace(/\s/g, '').length)
    this.stop()
    this.moments = moments
    this.given = given
    this.trips = trips
    this.at = 0
  }

  /** Whatever is moving stops where it is. */
  stop(): void {
    this.stamp++
    this.flame.speed = 1
    this.fold.drop()
    this.editor.mark([])
  }

  /** Finish what is playing at once. */
  skip(): void {
    this.flame.speed = 40
  }

  private names(m: Moment | undefined): void | Promise<void> {
    if (m?.frames[0]) return this.onNames?.(m.frames[0].names)
  }

  /** Everything printed so far, standing on the building. */
  private say(screen: string): void {
    if (this.board.stands) return this.board.stands(screen)
    this.board.got(screen ? shapeOf(this.album ? onWall(screen) : screen, true) : null)
  }

  /** Show one moment without playing it. Works forwards and backwards. */
  show(i: number): void {
    this.stop()
    const m = this.moments[Math.max(0, Math.min(this.moments.length - 1, i))]
    if (!m) return
    this.at = this.moments.indexOf(m)
    this.wire.show(m.frames, this.given)
    this.wire.picture?.at(this.moments, this.at)
    this.names(m)
    this.say(m.screen)
    if (m.repo) this.album?.draw(m.repo, true)
    const spot = this.feet(m.line)
    this.flame.show(m.line > 0)
    if (spot) this.flame.at(spot.x, spot.y)
    if (m.line) this.editor.mark([{ line: m.line, class: 'l-now' }])
    this.onMoment?.(this.at)
  }

  async play(o: PlayOptions = {}): Promise<boolean> {
    this.stop()
    let mine = this.stamp
    const from = o.from ?? 0
    const end = Math.min(this.moments.length, o.until ?? this.moments.length)
    if (o.fast) this.flame.speed = 40
    else if (from === 0) reads++
    this.slow = o.fast || this.moments.length > 12 ? 0 : reads < 3 ? 2 : reads < 6 ? 1 : 0
    const beats = tempo(end - from, o.first ?? 720, o.budget ?? 9000)
    if (this.wire.picture?.waysBack) {
      const back = this.moments.slice(from, end).map((m, i) => (m.kind === 'return' ? i : -1)).filter(i => i >= 0)
      if (back.length < 16) for (const i of back) beats[i] = Math.max(beats[i]!, (o.first ?? 720) * 0.8)
    }
    if (!o.standing) {
      if (from === 0) {
        this.wire.show(this.moments[0]?.frames ?? [], this.given)
        this.wire.picture?.at(this.moments, 0)
        this.names(this.moments[0])
        this.say('')
        if (this.moments[0]?.repo) this.album?.draw(this.moments[0].repo, true)
      } else {
        // show() stops whatever plays, this run included, so the run takes its number again
        this.show(from - 1)
        mine = this.stamp
      }
    }
    // nothing is read before the one who reads is there
    if (!this.flame.shown) {
      const first = this.feet(this.moments[from]?.line || 1)
      if (first) await this.flame.out(first.x, first.y)
      if (mine !== this.stamp) return false
    }
    this.flame.show(true)
    this.flame.small = false
    for (let i = from; i < end; i++) {
      const m = this.moments[i]!
      this.at = i
      this.onMoment?.(i)
      await this.moment(m, beats[i - from]!, mine, !!o.arrived && i === from)
      if (mine !== this.stamp) return false
    }
    // a last line without an end is a line too
    const rest = end === this.moments.length ? (this.moments[end - 1]?.screen ?? '').split('\n') : ['']
    if (rest[rest.length - 1]) await this.board.heard?.(rest[rest.length - 1]!, rest.length - 1)
    if (mine !== this.stamp) return false
    this.fold.drop()
    this.editor.mark([])
    if (!o.fast && end === this.moments.length) { await this.turned(mine); await this.wait(220) } // the last word can be read before anything else changes
    if (mine !== this.stamp) return false
    this.flame.speed = 1
    return true
  }

  /** Something in the street takes every finished line and does it. The flame waits at the line that printed it and looks there. */
  private async hand(before: string, screen: string): Promise<void> {
    const { stamp, flame, board } = this, lines = screen.split('\n')
    for (let n = before.split('\n').length - 1; n < lines.length - 1; n++) {
      if (stamp !== this.stamp) return
      const to = board.spot(n, 0)
      flame.mood = 'calm'
      flame.look(to.x, to.y)
      await board.heard!(lines[n]!, n)
    }
  }

  /** Go to a moment's line and stand there, before the line has done anything. */
  async arrive(i: number, ms = 380): Promise<void> {
    const m = this.moments[i]
    if (!m) return
    this.at = i
    this.fold.drop()
    this.editor.mark([])
    this.sound.line(m.depth, m.line)
    await this.walk(m.line, ms)
    this.editor.mark([{ line: m.line, class: 'l-now' }])
    this.flame.mood = 'calm'
  }

  /** Is there more than one line on the sign? Then there is no room over the words, and the flame stays at the front of its line. */
  private get long(): boolean {
    return this.editor.code.trim().includes('\n')
  }

  /** Walk to a line. */
  async walk(line: number, ms: number): Promise<void> {
    await this.editor.reveal(line)
    await this.front(line, ms)
  }

  /** Where the flame stands on a line: in the strip left of all letters, on indented lines too, so it's never near the line above. */
  feet(line: number): { x: number; y: number } | null {
    const b = this.editor.box(line, 0, 1) ?? this.editor.box(line)
    return b && { x: b.x0 - this.flame.size * BESIDE, y: b.y1 - 2 }
  }

  /**
   * From wherever it is to the front of a line, and never over a letter: from a beam it runs back to its strip first. It never gets faster than eyes can follow: down at the answers,
   * and in the next picture up at the "for", would be gone and there again. chase: a long loop goes so fast that it can't stop at every line. Then the lines light up without
   * waiting for it, and it runs along behind them as fast as it can be seen.
   */
  private async front(line: number, ms: number, chase = false): Promise<void> {
    const f = this.feet(line), { flame, stamp } = this
    if (chase) {
      if (!flame.going) void this.front(line, ms)
      return this.wait(ms)
    }
    if (!f) return
    await this.aside(Math.max(24, Math.min(200, ms * 0.4)))
    if (stamp === this.stamp) await flame.go(f.x, f.y, Math.max(ms, (Math.abs(f.y - flame.y) / flame.size) * PACE))
  }

  /** The lower beam of the sign, where the small boards hang: how far down it is, and where it ends on the left and on the right (stage.ts) */
  beam: () => { y: number; left: number; right: number } = () => ({ y: 0, left: 0, right: 1e4 })

  /** Along a beam in small hops, as far as x. It never gets faster than eyes can follow, however little time there is, and never leaves the beam. */
  private async run(x: number, y: number, ms: number): Promise<void> {
    const { flame } = this, far = Math.abs(x - flame.x)
    if (far > 1) await flame.go(x, y, ms < 24 ? ms : Math.max(ms, (far / flame.size) * PACE), 0.68)
  }

  /** Down its strip to the lower beam of the sign, where the small boards hang. */
  private async down(): Promise<void> {
    await this.hush()
    const { flame } = this, x = this.feet(1)?.x ?? flame.x, { y } = this.beam()
    if (flame.low < 1 && Math.abs(flame.y - y) < 3) return // it's there already
    if (Math.abs(flame.x - x) > 2) await flame.go(x, flame.y, Math.max(180, (Math.abs(flame.x - x) / flame.size) * PACE), flame.low)
    await flame.go(x, y, 220, 0.68)
  }

  /** Down to the lower beam before it says something about a whole program: its words hang under the sign, and nothing lies between them and its mouth. */
  async stoop(): Promise<void> {
    await this.down(); const x = this.feet(1)?.x; if (x !== undefined) await this.run(x, this.beam().y, 260) // at its left end, or the words would hang over the small boards
  }

  /** The program has ended, and it still stands on the beam where the last word went up. Back to the front of the line it did last. */
  async back(): Promise<void> {
    const line = this.moments.slice(0, this.at + 1).findLast(m => m.line > 0)?.line
    if (line) await this.walk(line, 320)
  }

  /** The lower left corner of the frame. No letter is on the way there, and nothing hangs between it and the free room under the sign. */
  async corner(ms = 200): Promise<void> {
    await this.down()
    const { y, left } = this.beam()
    await this.run(left, y, ms)
  }
  get cornered(): boolean { const { flame } = this, { y, left } = this.beam(); return Math.hypot(flame.x - left, flame.y - y) < 3 }

  /** Home into the lantern. It leaves the sign at that corner. */
  async home(): Promise<void> {
    if (this.flame.shown) await this.corner()
    await this.flame.home()
  }

  /** From the beam it stands on back to its strip, the way it came and never across the letters. */
  private async aside(ms = 220): Promise<void> {
    const x = this.feet(1)?.x
    if (this.flame.low < 1 && x !== undefined) await this.run(x, this.flame.y, ms)
  }

  /** Up its strip and along under the upper beam, until it stands below the lantern that is about to change. In a hurry it only looks up. */
  private async up(to: { x: number; y: number } | null, ms: number): Promise<void> {
    const b = this.editor.box(1), x = this.feet(1)?.x, { flame, stamp } = this
    if (!to) return
    if (b && x !== undefined && this.wire.real && ms > 260 && this.moments.length <= 8) {
      const y = b.y0 + (b.y1 - b.y0) * 0.1
      if (flame.low === 1) await flame.go(x, y, 190, 0.68)
      if (stamp !== this.stamp) return
      await this.run(Math.max(x, Math.min(this.beam().right - flame.size, to.x)), y, ms * 0.5)
      if (stamp !== this.stamp) return
    }
    flame.look(to.x, to.y)
  }

  /**
   * It says what a line prints, and no letter leaves the code: it goes down its strip to the lower beam and runs along over the small boards, and
   * each of them turns when its light gets there. When a loop goes fast it says it from where it is.
   */
  private async tell(before: string, text: string, ms: number): Promise<void> {
    const { flame, board, stamp } = this, letters = [...text], step = ms ? Math.min(this.slow ? 130 : 105, 1300 / letters.length) : 0
    let said = before
    const next = (): { x: number; y: number } | null => {
      const lines = said.split('\n')
      return board.over?.(lines.length - 1, lines[lines.length - 1]!.length) ?? null
    }
    const from = ms ? next() : null
    const along = !!from && (!before.trim() || ms > 260) // (no boards yet: it says it from where it stands)
    if (along) await this.down()
    flame.mood = 'calm'
    for (const ch of letters) {
      if (stamp !== this.stamp) return
      const to = along ? next() : null
      said += ch
      if (!ch.trim()) continue
      flame.talk('')
      if (to) await this.run(to.x, this.beam().y, step)
      this.say(said)
      if (!this.board.over) this.sound.letter(ch) // (real boards are heard when they turn: world/lanterns.ts)
      if (!to && step) await this.wait(step)
    }
    this.say(said)
    if (ms > 260) await this.turned(stamp)
  }
  /** First the boards finish turning, then the flame goes on. */
  private async turned(stamp: number): Promise<void> {
    for (let i = 0; i < 14 && this.stamp === stamp && this.board.still?.() === false; i++) await this.wait(50)
  }

  /** What a function gives back: the flame takes it down to the small boards, and they turn while it runs along over them. */
  async give(cells: readonly { row: number; col: number }[], show: () => void): Promise<void> {
    const at = cells.map(c => this.board.over?.(c.row, c.col)).filter(p => !!p), first = at[0], last = at[at.length - 1]
    if (first && last) await this.down()
    show()
    if (first && last) await this.run(last.x, this.beam().y, Math.min(520, 110 * at.length))
  }

  /** Another night goes by: back along the beam and up to the line that works with one of these names, a look at the word, and what it makes of it goes down to the small boards. */
  async again(names: readonly string[], cells: readonly { row: number; col: number }[], show: () => void): Promise<void> {
    const { stamp, editor } = this, rows = editor.code.split('\n')
    const found = rows.flatMap((text, i) => wordsOf(text).filter(([a, b]) => names.includes(text.slice(a, b)) && !quoted(text, a)).map(([c0, c1]) => ({ line: i + 1, c0, c1 })))[0]
    await this.walk(found?.line ?? Math.max(1, rows.findIndex(l => l.trim()) + 1), 240)
    if (stamp !== this.stamp) return
    if (found) editor.mark([{ ...found, class: 'l-hot' }])
    await this.wait(220)
    if (stamp !== this.stamp) return
    editor.mark([])
    await this.give(cells, show)
  }

  /** On top of a piece of a line: it stands on the letters and never in front of them. */
  over(line: number, c0: number, c1: number): { x: number; y: number } | null {
    const b = this.editor.box(line, c0, c1)
    return b && { x: (b.x0 + b.x1) / 2, y: b.y0 + (b.y1 - b.y0) * 0.1 }
  }

  /** Over to a piece of the line it works out, on top of the words and as they stand by now. In a longer program it does that from the front of the line. */
  private async atop(line: number, c0: number, c1: number, ms: number): Promise<void> {
    const b = this.long ? null : this.editor.box(line, 0, 1), x = b && b.x0 + this.fold.middle(c0, c1) * this.editor.letter
    if (b && x !== null && Number.isFinite(x)) await this.run(x, b.y0 + (b.y1 - b.y0) * 0.1, ms)
  }

  /** It reads a line, and every word gets hot while it's on it. A program of one line it walks along on top of the words. In a longer one it stays at the front of the line and sends a spark along under them. */
  private async read(line: number, ms: number, live: () => boolean, trips?: Place): Promise<void> {
    const { flame, editor } = this
    const all = wordsOf(editor.lineText(line)), end = trips ? all.findLastIndex(([c0, c1]) => c0 < trips.c1 && c1 > trips.c0) : -1, words = end < 0 ? all : all.slice(0, end + 1)
    const start = words[0]?.[0] ?? 0
    const n = Math.max(1, words.length)
    const each = this.slow > 1 ? Math.max(320, Math.min(700, 1500 / n)) : this.slow ? Math.max(230, Math.min(420, 900 / n)) : Math.min(230, ms / n)
    const hot = (c0: number, c1: number): void => editor.mark([{ line, class: 'l-now' }, { line, c0, c1, class: 'l-hot' }])
    const at = (c: number): number => editor.box(line, c, c + 1)?.x0 ?? 0
    const last = words.length ? editor.box(line, start, words[words.length - 1]![1]) : null
    if (this.long && last) {
      const size = parseFloat(getComputedStyle(editor.view.contentDOM).fontSize), burnt = flame.burn(last.x0 - size * 0.1, last.x1, last.y1 + size * 0.13, each * n, size * 0.13)
      for (const [i, [c0, c1]] of words.entries()) {
        hot(c0, c1)
        const next = words[i + 1]
        await this.wait((each * n * ((next ? at(next[0]) : last.x1) - at(c0))) / Math.max(1, last.x1 - last.x0))
        if (!live()) return
      }
      await burnt
    } else for (const [c0, c1] of words) {
      const to = this.over(line, c0, c1)
      if (!to) break
      hot(c0, c1)
      const hop = Math.min(210, each * 0.72)
      await flame.go(to.x, to.y, hop, 0.68)
      if (!live()) return
      await this.wait(each - hop)
    }
    if (!live()) return
    editor.mark([{ line, class: 'l-now' }])
  }

  /** when something in the line last turned into its value */
  private became = 0
  /** So long a value stands in the line before the next thing happens: a list takes longer to read than a number. (A long run has no time for that.) */
  private seen(v: Val, ms: number): number { return this.moments.length > 12 ? ms : Math.max(ms, (this.slow ? 420 : 320) + Math.min(560, short(v.r).length * 20)) }
  private wait(ms: number): Promise<void> {
    return new Promise(done => setTimeout(done, ms / this.flame.speed))
  }

  private async moment(m: Moment, ms: number, mine: number, arrived = false): Promise<void> {
    const live = () => mine === this.stamp
    const fast = ms < 90
    if (m.kind === 'start') return
    await this.editor.reveal(m.line)
    if (!live()) return
    if (m.kind === 'call') {
      this.sound.call(m.depth)
      this.wire.picture?.at(this.moments, this.at)
      this.wire.enter(this.wire.picture?.call(m.fn ?? '', m.args ?? []) ?? m.call ?? `${m.fn}( )`)
      for (const [n, v] of m.args ?? []) this.wire.hang(n, v, { quick: fast })
      this.fold.drop()
      await this.front(m.line, fast ? ms : Math.min(420, ms), fast)
      if (!fast) await this.wait(ms * 0.35)
      return
    }
    if (m.kind === 'return') {
      this.sound.back(m.depth)
      this.wire.leave()
      this.wire.picture?.at(this.moments, this.at)
      await this.front(m.line, fast ? ms : Math.min(420, ms * 0.8), fast)
      if (!live()) return
      // The line that asked goes on from where it stopped.
      if (live() && m.effects.length) await this.work(m, ms, live)
      return
    }
    if (m.kind === 'error') {
      this.fold.drop()
      const { trips } = this, there = trips?.line === m.line ? trips : null
      if (!there) await this.front(m.line, Math.min(420, ms))
      if (!live()) return
      // it trips right there, on that word, and everybody sees which one it was. Then it goes back to the front of the line
      this.sound.stop()
      this.editor.mark([{ line: m.line, class: 'l-err' }, ...(there ? [{ ...there, class: 'c-wrong' }] : [])])
      this.flame.mood = 'wrong'
      if (there) { this.flame.puff(-0.7); await this.wait(420); if (live()) await this.front(m.line, 300) }
      return
    }

    // An ordinary line: go there, work it out piece by piece, do what it says. The line gets its mark when the flame is there, and not while it's still on its way.
    this.sound.line(m.depth, m.line)
    const hop = fast ? ms * 0.5 : Math.min(320, ms * 0.42)
    this.fold.drop()
    this.flame.mood = 'work'
    if (!arrived) {
      if (!fast) this.editor.mark([])
      await this.front(m.line, hop, fast)
    }
    if (live()) this.editor.mark([{ line: m.line, class: 'l-now' }])
    // a slow line gets read out, a quick one only looked at
    const { trips } = this, last = trips?.line === m.line && this.moments[this.at + 1]?.kind === 'error' ? trips : undefined
    if (live() && ms > 200) await this.read(m.line, ms * (this.moments.length < 4 ? 0.9 : 0.5), live, last)
    if (live()) await this.work(m, ms, live)
  }

  /** Work a line out piece by piece, then do what it says. */
  private async work(m: Moment, ms: number, live: () => boolean): Promise<void> {
    const fast = ms < 90
    const steps = m.effects.length
    this.flame.mood = 'work'
    const each = fast ? (ms * 0.5) / Math.max(1, steps) : Math.max(120, Math.min(420, (ms * 1.15) / Math.max(1, steps)))
    const text = this.editor.lineText(m.line)
    const folds = !fast && m.effects.some(e => e.k === 'read' || e.k === 'calc')
    if (folds) this.fold.lift(m.line, text, this.editor.most, (c0, c1) => this.editor.span(m.line, c0, c1))
    for (const e of m.effects) {
      await this.effect(e, m, each, fast, folds)
      if (!live()) return
    }
    if (!steps && !fast) await this.wait(ms * 0.3)
    if (folds) {
      // what a name or a sum became stays in the line until everybody has read it
      await this.wait(Math.max(Math.min(260, ms * 0.25), Math.min(900, ms * 1.4) - (performance.now() - this.became) * this.flame.speed))
      if (!live()) return
      this.fold.drop()
    }
    this.flame.mood = 'calm'
  }

  private async effect(e: Effect, m: Moment, ms: number, fast: boolean, folding: boolean): Promise<void> {
    const { flame, stamp } = this
    /** `crates[2]` and `crates[i + 1]` touch one lamp on the rail, not the whole list. */
    const cellOf = (c1: number): number | undefined => {
      const i = /^\[\s*(?:(\d+)|([A-Za-z_]\w*)\s*(?:([+-])\s*(\d+))?)\s*\]/.exec(this.editor.lineText(m.line).slice(c1))
      if (!i) return undefined
      const held = i[2] ? m.frames.at(-1)?.names.get(i[2]) : undefined
      const n = i[1] ? Number(i[1]) : held?.t === 'int' ? Number(held.r) + (i[4] ? Number(i[4]) * (i[3] === '-' ? -1 : 1) : 0) : NaN
      return n >= 0 ? n : undefined
    }
    switch (e.k) {
      case 'read': {
        if (fast) return
        const cell = cellOf(e.c1)
        const lantern = this.wire.touch(e.n, cell)
        await this.atop(m.line, e.c0, e.c1, ms * 0.3)
        if (stamp !== this.stamp) return
        this.sound.read()
        // What hangs in the picture keeps its name in the line: a whole map written out says less than the word for it.
        const pictured = !!this.wire.picture?.takes(e.n, e.v) && !!(e.v.xs ?? e.v.kv)
        if (lantern) {
          flame.look(lantern.x, lantern.y)
          await this.wait(ms * 0.5)
        }
        if (folding) { this.fold.become(e.c0, e.c1, pictured ? { t: 'other', r: e.n } : e.v); this.became = performance.now() }
        await this.wait(folding && !pictured ? this.seen(e.v, ms * 0.2) : ms * 0.2)
        return
      }
      case 'calc': {
        if (fast || !folding) return
        // first it hops over to the piece it works out, and when it's there the piece becomes its value
        await this.atop(m.line, e.c0, e.c1, ms * 0.35)
        if (stamp !== this.stamp) return
        this.sound.make(); this.became = performance.now()
        const at = this.fold.become(e.c0, e.c1, e.v), first = this.editor.box(m.line, 0, 1)
        if (at !== null && first) {
          const x = first.x0 + at * this.editor.letter
          if (!this.long) void this.run(x, flame.y, ms * 0.35).then(() => flame.look(x, first.y1))
          else flame.look(x, first.y1)
          flame.puff(0.5)
        }
        await this.wait(this.seen(e.v, ms * 0.9))
        return
      }
      case 'test':
        this.sound.test(e.yes)
        this.editor.mark([{ line: m.line, class: e.yes ? 'l-yes' : 'l-no' }])
        flame.mood = e.yes ? 'calm' : 'flat'
        flame.puff(e.yes ? 0.8 : -0.7)
        await this.wait(fast ? ms : Math.max(160, ms * 0.8))
        return
      case 'set': {
        const depth = Math.min(m.depth, m.frames.length - 1)
        if (!fast && e.v.t !== 'fn') {
          await this.hush()
          if (!this.wire.has(e.n)) this.wire.hang(e.n, e.v, { depth })
          await this.up(this.wire.spot(e.n), ms)
        }
        if (!this.wire.real || e.v.t === 'fn') this.sound.hang() // (a real lantern is heard when it hangs there: world/values.ts)
        this.wire.picture?.at(this.moments, this.at)
        this.wire.hang(e.n, e.v, { depth, quick: fast })
        const shows = this.names(m)
        if (shows && !fast) { let still = false; void shows.then(() => (still = true)); while (!still && stamp === this.stamp && flame.speed < 20) await this.wait(40) } // something real moves because of it, and nothing goes on before that hangs still
        if (!fast) await this.wait(ms * 0.35)
        return
      }
      case 'del':
        this.wire.drop(e.n)
        this.wire.picture?.at(this.moments, this.at)
        return
      case 'out':
      case 'ask': {
        if (this.album) {
          // Git answers in whole lines, so they come up one under the other.
          let said = m.screen.slice(0, m.screen.length - e.s.length)
          for (const line of e.s.split(/(?<=\n)/)) {
            said += line
            this.say(said)
            if (!line.trim()) continue
            if (!this.board.over) this.sound.letter(line.trim()[0]!)
            await this.wait(fast ? 0 : Math.min(150, ms * 0.5))
          }
          await this.wait(fast ? ms * 0.5 : Math.max(700, ms * 1.4))
          return
        }
        const before = m.screen.slice(0, m.screen.length - e.s.length)
        if (this.board.heard) { await this.hand(before, m.screen); if (e.k === 'ask') await this.board.asked?.(e.reply); return }
        await this.tell(before, e.s, fast ? 0 : ms)
        return
      }
      case 'repo':
        if (!this.album) return
        this.album.draw(e.repo, fast)
        await this.wait(fast ? ms : Math.max(560, ms))
        return
    }
  }
}
