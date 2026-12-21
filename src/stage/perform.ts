/**
 * Plays a run. Every movement here comes from the trace of the real program:
 * the flame hops to the line that ran, touches the lantern it read, the line
 * folds as it is worked out, and what it prints flies to the sign.
 */
import type { Val } from '../engine/types'
import type { Editor } from './editor'
import type { Flame } from './flame'
import { Fold, short } from './fold'
import type { Effect, Moment } from './script'
import { tempo } from './script'
import type { Wire } from './wire'

/** The sign on the building, as far as the stage needs to know it. */
export interface Sign {
  /** everything printed so far, or the value given back */
  say(screen: string): void
  /** where the next letter lands, in CSS pixels */
  spot(screen: string): { x: number; y: number }
}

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

export interface PlayOptions {
  from?: number
  /** stop before this moment and keep everything standing */
  until?: number
  /** milliseconds for the first moments; later ones gather speed */
  first?: number
  budget?: number
}

export class Performer {
  private fold: Fold
  private stamp = 0
  /** the moment the flame is on */
  at = 0
  moments: readonly Moment[] = []
  given: ReadonlySet<string> = new Set()
  onMoment?: (i: number) => void

  constructor(
    private editor: Editor,
    private wire: Wire,
    private flame: Flame,
    private sign: Sign,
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
    this.stamp++
    this.flame.speed = 1
    this.fold.drop()
    this.editor.mark([])
  }

  /** Finish what is playing at once. */
  skip(): void {
    this.flame.speed = 40
  }

  /** Show one moment without playing it. Works forwards and backwards. */
  show(i: number): void {
    this.stop()
    const m = this.moments[Math.max(0, Math.min(this.moments.length - 1, i))]
    if (!m) return
    this.at = this.moments.indexOf(m)
    this.wire.show(m.frames, this.given)
    this.sign.say(m.screen)
    const spot = this.feet(m.line)
    this.flame.show(m.line > 0)
    if (spot) this.flame.at(spot.x, spot.y)
    if (m.line) this.editor.mark([{ line: m.line, class: 'l-now' }])
    this.onMoment?.(this.at)
  }

  async play(o: PlayOptions = {}): Promise<boolean> {
    this.stop()
    const mine = this.stamp
    const from = o.from ?? 0
    const end = Math.min(this.moments.length, o.until ?? this.moments.length)
    const beats = tempo(end - from, o.first ?? 720, o.budget ?? 9000)
    if (from === 0) {
      this.wire.show(this.moments[0]?.frames ?? [], this.given)
      this.sign.say('')
    } else this.show(from - 1)
    this.flame.show(true)
    for (let i = from; i < end; i++) {
      const m = this.moments[i]!
      this.at = i
      this.onMoment?.(i)
      await this.moment(m, beats[i - from]!, mine)
      if (mine !== this.stamp) return false
    }
    this.fold.drop()
    this.flame.speed = 1
    return true
  }

  private feet(line: number): { x: number; y: number } | null {
    const text = this.editor.lineText(line)
    const indent = text.length - text.trimStart().length
    const b = this.editor.box(line, indent, indent + 1)
    return b ? { x: b.x0 - this.flame.size * 0.62, y: b.y1 - 2 } : null
  }

  private wait(ms: number): Promise<void> {
    return new Promise(done => setTimeout(done, ms / this.flame.speed))
  }

  private async moment(m: Moment, ms: number, mine: number): Promise<void> {
    const live = () => mine === this.stamp
    const fast = ms < 90
    if (m.kind === 'start') return
    if (m.kind === 'call') {
      this.sound.call(m.depth)
      this.wire.enter(m.fn ?? '')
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
      const f = this.feet(m.line)
      if (!live()) return
      if (f) {
        const carry = m.value ? this.flame.send(short(m.value.r, 14), from, { x: f.x + 26, y: f.y - 18 }, fast ? 0 : Math.min(420, ms * 0.8), m.value.t === 'none' ? '#8fa3c8' : undefined) : null
        await Promise.all([this.flame.go(f.x, f.y, fast ? ms : Math.min(420, ms * 0.8)), carry])
      }
      return
    }
    if (m.kind === 'error') {
      this.fold.drop()
      this.sound.stop()
      this.editor.mark([{ line: m.line, class: 'l-err' }])
      const f = this.feet(m.line)
      if (f) await this.flame.go(f.x, f.y, Math.min(300, ms))
      this.flame.mood = 'wide'
      return
    }

    // An ordinary line: go there, work it out piece by piece, do what it says.
    this.sound.line(m.depth, m.line)
    this.editor.mark([{ line: m.line, class: 'l-now' }])
    const f = this.feet(m.line)
    const steps = m.effects.length
    const hop = fast ? ms * 0.5 : Math.min(320, ms * 0.42)
    this.flame.mood = 'work'
    this.fold.drop()
    if (f) await this.flame.go(f.x, f.y, hop)
    if (!live()) return
    const each = fast ? (ms * 0.5) / Math.max(1, steps) : Math.max(120, Math.min(420, (ms * 1.15) / Math.max(1, steps)))
    const text = this.editor.lineText(m.line)
    const box = this.editor.box(m.line)
    const works = !fast && m.effects.some(e => e.k === 'read' || e.k === 'calc')
    if (works && box) {
      const size = parseFloat(getComputedStyle(this.editor.view.contentDOM).fontSize)
      const indent = text.length - text.trimStart().length
      const start = this.editor.box(m.line, indent, indent + 1) ?? box
      this.fold.lift(text, start.x0, start.y0, size)
      this.editor.mark([{ line: m.line, class: 'l-now l-lifted' }])
    }
    for (const e of m.effects) {
      await this.effect(e, m, each, fast, works)
      if (!live()) return
    }
    if (!steps && !fast) await this.wait(ms * 0.3)
    if (works) {
      await this.wait(Math.min(260, ms * 0.25))
      if (!live()) return
      this.fold.drop()
    }
    this.flame.mood = 'calm'
  }

  private async effect(e: Effect, m: Moment, ms: number, fast: boolean, folding: boolean): Promise<void> {
    const flame = this.flame
    const middle = (r: DOMRect | null | undefined) => (r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null)
    switch (e.k) {
      case 'read': {
        if (fast) return
        const lantern = middle(this.wire.touch(e.n))
        this.sound.read()
        const b = this.editor.box(m.line, e.c0, e.c1)
        if (lantern && b) {
          flame.look(lantern.x, lantern.y)
          await flame.send(short(e.v.r, 12), lantern, { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 }, ms * 0.8, colourOf(e.v))
        }
        if (folding) this.fold.become(e.c0, e.c1, e.v, 'read')
        await this.wait(ms * 0.2)
        return
      }
      case 'calc': {
        if (fast || !folding) return
        this.sound.make()
        const r = this.fold.become(e.c0, e.c1, e.v, 'made')
        if (r) flame.look(r.left + r.width / 2, r.top)
        await this.wait(ms * 0.9)
        return
      }
      case 'test':
        this.sound.test(e.yes)
        this.editor.mark([{ line: m.line, class: e.yes ? 'l-yes' : 'l-no' }])
        flame.mood = e.yes ? 'calm' : 'flat'
        await this.wait(fast ? ms : Math.max(160, ms * 0.8))
        return
      case 'set': {
        const from = middle(this.fold.value?.getBoundingClientRect()) ?? { x: flame.x + 20, y: flame.y - 20 }
        const depth = Math.min(m.depth, m.frames.length - 1)
        const old = this.wire.find(e.n)
        if (!fast && e.v.t !== 'fn') {
          const body = old ?? this.wire.hang(e.n, e.v, { depth })
          const to = middle(body?.getBoundingClientRect())
          if (to && old) await flame.send(short(e.v.r, 12), from, to, ms * 0.8, colourOf(e.v))
        }
        this.sound.hang()
        this.wire.hang(e.n, e.v, { depth, quick: fast })
        if (!fast) await this.wait(ms * 0.35)
        return
      }
      case 'del':
        this.wire.drop(e.n)
        return
      case 'out':
      case 'ask': {
        // Letters leave the line one after another and settle on the sign.
        const before = m.screen.slice(0, m.screen.length - e.s.length)
        const from = middle(this.fold.value?.getBoundingClientRect()) ?? { x: flame.x + 30, y: flame.y - 24 }
        const letters = [...e.s]
        const step = fast ? 0 : Math.min(70, (ms * 1.5) / letters.length)
        let said = before
        const flights: Promise<void>[] = []
        for (const ch of letters) {
          const to = this.sign.spot(said)
          said += ch
          const now = said
          if (fast || ch === '\n' || ch === ' ') {
            flights.push(Promise.resolve().then(() => this.sign.say(now)))
            continue
          }
          flights.push(
            flame.send(ch, from, to, Math.max(170, ms * 0.9), '#fff0c4', 26).then(() => {
              this.sign.say(now)
              this.sound.letter(ch)
              flame.burst(to.x, to.y, 5, 90)
            }),
          )
          if (step) await this.wait(step)
        }
        await Promise.all(flights)
        this.sign.say(said)
        return
      }
      case 'repo':
        return
    }
  }
}

export const colourOf = (v: Val): string =>
  v.t === 'str' ? '#ffb489' : v.t === 'int' || v.t === 'float' ? '#ffe08a' : v.t === 'bool' ? '#b9f0c8' : v.t === 'none' ? '#8fa3c8' : '#ffe2a6'
