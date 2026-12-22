/**
 * Plays a run. Every movement here comes from the trace of the real program:
 * the flame hops to the line that ran, reads it from word to word, touches the
 * lantern it read, the line folds as it is worked out, and what it prints the
 * flame says out loud: the letters come out of its mouth and fly to the sign.
 */
import type { RepoView, Val } from '../engine/types'
import { onWall } from './album'
import { shapeOf } from '../world/shape'
import type { Board } from './board'
import type { Editor } from './editor'
import { BESIDE, type Flame } from './flame'
import { Fold } from './fold'
import { short } from './shown'
import type { Effect, Moment } from './script'
import { tempo } from './script'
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

export class Performer {
  private fold: Fold
  private stamp = 0
  private playing = false
  /** 2 for the very first programs, 1 for the next ones, 0 when they know it */
  private slow = 0
  /** the moment the flame is on */
  at = 0
  moments: readonly Moment[] = []
  given: ReadonlySet<string> = new Set()
  onMoment?: (i: number) => void
  /** Git only: the folder, drawn after every command */
  album?: { draw(repo: RepoView, quick?: boolean): void }
  /** the main program's names, every time one of them has changed */
  onNames?: (names: ReadonlyMap<string, Val>) => void

  constructor(
    private editor: Editor,
    private wire: Wire,
    private flame: Flame,
    private board: Board,
    private sound: Notes,
    layer: HTMLElement,
  ) {
    this.fold = new Fold(layer)
  }

  load(moments: readonly Moment[], given: ReadonlySet<string> = new Set()): void {
    this.stop()
    this.moments = moments
    this.given = given
    this.at = 0
  }

  /** Whatever is moving stops where it is. */
  stop(): void {
    this.playing = false
    this.stamp++
    this.flame.speed = 1
    this.fold.drop()
    this.editor.mark([])
  }

  /** Finish what is playing at once. */
  skip(): void {
    this.flame.speed = 40
  }

  private names(m: Moment | undefined): void {
    if (m?.frames[0]) this.onNames?.(m.frames[0].names)
  }

  /** Everything printed so far, standing on the building. */
  private say(screen: string): void {
    this.board.got(screen ? shapeOf(this.album ? onWall(screen) : screen, true) : null)
  }

  /** Where the next printed letter lands. */
  private spot(screen: string): { x: number; y: number } {
    const lines = screen.split('\n')
    return this.board.spot(lines.length - 1, lines[lines.length - 1]!.length)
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
    this.playing = true
    this.flame.small = this.under(this.moments[from]?.line || 1)
    for (let i = from; i < end; i++) {
      const m = this.moments[i]!
      this.at = i
      this.onMoment?.(i)
      await this.moment(m, beats[i - from]!, mine, !!o.arrived && i === from)
      if (mine !== this.stamp) return false
    }
    this.fold.drop()
    this.editor.mark([])
    this.flame.speed = 1
    this.playing = false
    return true
  }

  /** Go to a moment's line and stand there, before the line has done anything. */
  async arrive(i: number, ms = 380): Promise<void> {
    const m = this.moments[i]
    if (!m) return
    this.at = i
    this.fold.drop()
    this.editor.mark([{ line: m.line, class: 'l-now' }])
    this.sound.line(m.depth, m.line)
    await this.walk(m.line, ms)
    this.flame.mood = 'calm'
  }

  /** Is there more than one line on the sign? Then there is no room over the words, and the flame stays at the front of its line. */
  private get long(): boolean {
    return this.editor.code.trim().includes('\n')
  }

  /** Is something written right over the place where it stands on this line? Then it has to make itself small there. */
  private under(line: number): boolean {
    const text = this.editor.lineText(line), indent = text.search(/\S/)
    if (!this.long) return this.playing
    if (line < 2 || indent < 1) return false
    const above = this.editor.lineText(line - 1).trimEnd(), from = above.search(/\S/)
    return from >= 0 && from < indent && above.length > indent - 3
  }

  /** Walk to a line. Between the lines the flame makes itself small, so it never stands on the one above. */
  async walk(line: number, ms: number): Promise<void> {
    await this.editor.reveal(line)
    const f = this.feet(line)
    if (!f) return
    this.flame.small = this.under(line)
    await this.flame.go(f.x, f.y, ms)
  }

  /** Where the flame stands on a line. */
  feet(line: number): { x: number; y: number } | null {
    const text = this.editor.lineText(line)
    const indent = text.length - text.trimStart().length
    const b = this.editor.box(line, indent, indent + 1)
    return b ? { x: b.x0 - this.flame.size * BESIDE, y: b.y1 - 2 } : null
  }

  /** On top of a piece of a line: it stands on the letters and never in front of them. */
  over(line: number, c0: number, c1: number): { x: number; y: number } | null {
    const b = this.editor.box(line, c0, c1)
    return b && { x: (b.x0 + b.x1) / 2, y: b.y0 + (b.y1 - b.y0) * 0.1 }
  }

  /** It reads a line, and every word gets hot while it's on it and stays warm behind it. A program of one line it walks along on top of the words. In a longer one it stays at the front of the line and sends a spark along under them. */
  private async read(line: number, ms: number, live: () => boolean): Promise<void> {
    const { flame, editor } = this
    const words = wordsOf(editor.lineText(line))
    const start = words[0]?.[0] ?? 0
    const n = Math.max(1, words.length)
    const each = this.slow > 1 ? Math.max(320, Math.min(700, 1500 / n)) : this.slow ? Math.max(230, Math.min(420, 900 / n)) : Math.min(230, ms / n)
    const hot = (c0: number, c1: number): void => editor.mark([{ line, class: 'l-now' }, ...(c0 > start ? [{ line, c0: start, c1: c0, class: 'l-warm' }] : []), { line, c0, c1, class: 'l-hot' }])
    const at = (c: number): number => editor.box(line, c, c + 1)?.x0 ?? 0
    const last = words.length ? editor.box(line, start, words[words.length - 1]![1]) : null
    if (this.long && last) {
      const size = parseFloat(getComputedStyle(editor.view.contentDOM).fontSize), burnt = flame.burn(last.x0 - size * 0.1, last.x1, last.y1 + size * 0.04, each * n, size * 0.13)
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
    editor.mark([{ line, class: 'l-now' }, { line, c0: start, c1: editor.lineText(line).trimEnd().length, class: 'l-warm' }])
  }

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
      const f = this.feet(m.line)
      if (f) await this.flame.go(f.x, f.y, fast ? ms : Math.min(420, ms))
      if (!fast) await this.wait(ms * 0.35)
      return
    }
    if (m.kind === 'return') {
      this.sound.back(m.depth)
      const from = { x: this.flame.x, y: this.flame.y - 20 }
      this.wire.leave()
      this.wire.picture?.at(this.moments, this.at)
      const f = this.feet(m.line)
      if (!live()) return
      if (f) {
        const carry = m.value ? this.flame.send(short(m.value.r, 14), from, { x: f.x + 26, y: f.y - 18 }, fast ? 0 : Math.min(420, ms * 0.8), m.value.t === 'none' ? '#8fa3c8' : undefined) : null
        await Promise.all([this.flame.go(f.x, f.y, fast ? ms : Math.min(420, ms * 0.8)), carry])
      }
      // The line that asked goes on from where it stopped.
      if (live() && m.effects.length) await this.work(m, ms, live)
      return
    }
    if (m.kind === 'error') {
      this.fold.drop()
      this.sound.stop()
      this.editor.mark([{ line: m.line, class: 'l-err' }])
      const f = this.feet(m.line)
      if (f) await this.flame.go(f.x, f.y, Math.min(420, ms))
      this.flame.mood = 'wrong'
      return
    }

    // An ordinary line: go there, work it out piece by piece, do what it says.
    this.sound.line(m.depth, m.line)
    this.editor.mark([{ line: m.line, class: 'l-now' }])
    const f = this.feet(m.line)
    const hop = fast ? ms * 0.5 : Math.min(320, ms * 0.42)
    this.fold.drop()
    this.flame.mood = 'work'
    this.flame.small = this.under(m.line)
    if (f && !arrived) await this.flame.go(f.x, f.y, hop)
    // a slow line gets read out, a quick one only looked at
    if (live() && ms > 200) await this.read(m.line, ms * (this.moments.length < 4 ? 0.9 : 0.5), live)
    if (live()) await this.work(m, ms, live)
  }

  /** Work a line out piece by piece, then do what it says. */
  private async work(m: Moment, ms: number, live: () => boolean): Promise<void> {
    const fast = ms < 90
    const steps = m.effects.length
    this.flame.mood = 'work'
    const each = fast ? (ms * 0.5) / Math.max(1, steps) : Math.max(120, Math.min(420, (ms * 1.15) / Math.max(1, steps)))
    const text = this.editor.lineText(m.line)
    const box = this.editor.box(m.line)
    const folds = !fast && !!box && m.effects.some(e => e.k === 'read' || e.k === 'calc')
    if (folds) {
      const size = parseFloat(getComputedStyle(this.editor.view.contentDOM).fontSize)
      const indent = text.length - text.trimStart().length
      const start = this.editor.box(m.line, indent, indent + 1) ?? box
      this.fold.lift(text, start.x0, start.y0, size)
      this.editor.mark([{ line: m.line, class: 'l-now l-lifted' }])
    }
    for (const e of m.effects) {
      await this.effect(e, m, each, fast, folds)
      if (!live()) return
    }
    if (!steps && !fast) await this.wait(ms * 0.3)
    if (folds) {
      await this.wait(Math.min(260, ms * 0.25))
      if (!live()) return
      this.fold.drop()
      this.editor.mark([{ line: m.line, class: 'l-now' }])
    }
    this.flame.mood = 'calm'
  }

  private async effect(e: Effect, m: Moment, ms: number, fast: boolean, folding: boolean): Promise<void> {
    const flame = this.flame
    const middle = (r: DOMRect | null | undefined) => (r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null)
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
        const on = this.long ? null : this.over(m.line, e.c0, e.c1)
        if (on) void flame.go(on.x, on.y, ms * 0.3, 0.68)
        this.sound.read()
        const b = this.editor.box(m.line, e.c0, e.c1)
        // What hangs in the picture keeps its name in the line: a whole map written out says less than the word for it.
        const pictured = !!this.wire.picture?.takes(e.n, e.v) && !!(e.v.xs ?? e.v.kv)
        const part = cell === undefined ? undefined : e.v.xs?.[cell]
        if (lantern && b) {
          flame.look(lantern.x, lantern.y)
          if (!pictured || part) await flame.send(short((pictured ? part! : e.v).r, 12), lantern, { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 }, ms * 0.8, colourOf(e.v))
        }
        if (folding) this.fold.become(e.c0, e.c1, pictured ? { t: 'other', r: e.n } : e.v, 'read')
        await this.wait(ms * 0.2)
        return
      }
      case 'calc': {
        if (fast || !folding) return
        this.sound.make()
        const r = this.fold.become(e.c0, e.c1, e.v, 'made')
        if (r) {
          const look = (): void => flame.look(r.left + r.width / 2, r.bottom)
          if (this.long) look()
          else void flame.go(r.left + r.width / 2, flame.y, ms * 0.35, flame.low).then(look)
          flame.puff(0.5)
        }
        await this.wait(ms * 0.9)
        return
      }
      case 'test':
        this.sound.test(e.yes)
        this.editor.mark([{ line: m.line, class: `${e.yes ? 'l-yes' : 'l-no'}${folding ? ' l-lifted' : ''}` }])
        flame.mood = e.yes ? 'calm' : 'flat'
        flame.puff(e.yes ? 0.8 : -0.7)
        await this.wait(fast ? ms : Math.max(160, ms * 0.8))
        return
      case 'set': {
        const from = middle(this.fold.value?.getBoundingClientRect()) ?? { x: flame.x + 20, y: flame.y - 20 }
        const depth = Math.min(m.depth, m.frames.length - 1)
        const old = this.wire.has(e.n)
        if (!fast && e.v.t !== 'fn') {
          if (!old) this.wire.hang(e.n, e.v, { depth })
          const to = this.wire.spot(e.n)
          if (to && old && !(this.wire.picture?.takes(e.n, e.v) && (e.v.xs ?? e.v.kv))) await flame.send(short(e.v.r, 12), from, to, ms * 0.8, colourOf(e.v))
        }
        this.sound.hang()
        this.wire.picture?.at(this.moments, this.at)
        this.wire.hang(e.n, e.v, { depth, quick: fast })
        this.names(m)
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
            this.sound.letter(line.trim()[0]!)
            await this.wait(fast ? 0 : Math.min(150, ms * 0.5))
          }
          await this.wait(fast ? ms * 0.5 : Math.max(700, ms * 1.4))
          return
        }
        // Letters leave the line one after another and settle on the sign.
        const before = m.screen.slice(0, m.screen.length - e.s.length)
        // It says them: they come out of its mouth.
        const letters = [...e.s]
        const step = fast ? 0 : this.slow ? Math.min(130, 900 / letters.length) : Math.min(90, (ms * 1.7) / letters.length)
        flame.mood = 'calm'
        let said = before
        const flights: Promise<void>[] = []
        for (const ch of letters) {
          const to = this.spot(said)
          said += ch
          const now = said
          if (fast || ch === '\n' || ch === ' ') {
            flights.push(Promise.resolve().then(() => this.say(now)))
            continue
          }
          const from = flame.mouth()
          flame.look(to.x, to.y)
          flame.talk('')
          flights.push(
            flame.send(ch, from, to, Math.max(170, ms * 0.9), '#fff0c4', 26).then(() => {
              this.say(now)
              this.sound.letter(ch)
              flame.burst(to.x, to.y, 5, 90)
            }),
          )
          if (step) await this.wait(step)
        }
        await Promise.all(flights)
        this.say(said)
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

export const colourOf = (v: Val): string =>
  v.t === 'str' ? '#ffb489' : v.t === 'int' || v.t === 'float' ? '#ffe08a' : v.t === 'bool' ? '#b9f0c8' : v.t === 'none' ? '#8fa3c8' : '#ffe2a6'
