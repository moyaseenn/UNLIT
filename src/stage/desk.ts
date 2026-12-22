/**
 * What writing always needs, on a floor (floor.ts) and on a building site
 * (site.ts): hands on and off the code, stepping through the last run, the moth
 * on the line that went wrong, and the keys for all of it.
 */
import type { Explanation } from '../engine/explain'
import type { Lang, RunError } from '../engine/types'
import type { Mark } from './editor'
import type { Place } from './perform'
import type { Scene } from './scene'
import type { Moment } from './script'
import type { Prompt } from './stage'

/** What a language is called, and what it says itself when it stops. Java often says no more than the name of what happened. */
export const tongueOf = (lang: Lang): string => ({ python: 'Python', java: 'Java', git: 'Git' })[lang]
export const ownWords = (e: RunError): string => `${e.kind}: ${e.message}`.replace(/: ?$/, '')
export { runKey } from './laptop'

/** The word Glim is going to talk about, for the reading before that (perform.ts). */
export const tripOf = (said: Explanation | null): Place | null => (said?.line && said.span && !said.file ? { line: said.line, c0: said.span[0] - 1, c1: said.span[1] - 1 } : null)

/** A note of N.'s that Glim can read out as help. One about whoever wrote it ("My hat is still down there.") only makes sense on N.'s own paper. */
export const readOut = (note?: string): string | undefined => (note && !/\b(I|me|my|mine|Glim)\b/i.test(note) ? note : undefined)

/** Is everything closed again that this line opens? */
export const closed = (line: string): boolean => {
  const row = line.replace(/\\./g, '').replace(/"[^"]*"|'[^']*'/g, 'x'), count = (all: RegExp): number => row.match(all)?.length ?? 0
  return !/["']/.test(row) && count(/[([{]/g) === count(/[)\]}]/g)
}

export abstract class Desk {
  protected abstract s: Scene
  protected tries = 0
  /** true while keys belong to the stage and not to the code */
  protected hands = false
  /** true while something plays and the code cannot be touched */
  protected busy = true
  protected fast = false
  /** set while the desk waits for a run */
  protected go: (() => void) | null = null
  /** the last run, step by step, and what Glim made of it */
  protected moments: Moment[] = []
  protected said: Explanation | null = null
  /** the moment looked at when stepping through the last run by hand */
  protected at = 0

  protected abstract help(): void
  /** Look at a night, or a wish, by its number. */
  protected abstract look(i: number): void
  protected abstract count(): number
  /** Before a step of the last run is shown: hang the lanterns it ran with. */
  protected abstract rehang(): void
  /** What can be pressed while writing, and with the hands off the code. */
  protected abstract writing(): Prompt[]
  protected abstract reading(): Prompt[]

  /** Walk away. Everything on the stage comes down. */
  leave(): void {
    this.s.leave()
  }

  protected prompts(): void {
    const { stage } = this.s
    stage.code.classList.toggle('resting', this.hands) // (a click beside the code leaves it alone then)
    stage.prompt(this.hands ? this.reading() : this.writing())
  }

  /** Whoever clicks into the code wants to write there. As long as the typing line stands in it, an h is an h, and not "Give me a hint". */
  protected readonly clicked = (): void => {
    if (this.hands && !this.busy) this.handsOn()
  }

  /** The keys everybody has with the hands off the code. */
  protected steps(): Prompt[] {
    return this.moments.length ? [{ key: '←', label: '', run: () => this.step(-1) }, { key: '→', label: 'One step', run: () => this.step(1) }] : []
  }

  protected handsOff(): void {
    if (this.busy) return
    this.hands = true
    this.s.stage.editor.view.contentDOM.blur()
    this.prompts()
  }

  protected handsOn(): void {
    this.hands = false
    this.s.stage.editor.focus()
    this.prompts()
  }

  /** What there is to say about the last run, one thing after the other: what's wrong, why, what helps, and what the language itself calls it. */
  private ladder: { label: string; text: string }[] = []
  private rung = 0
  /** when Glim was last asked to say something about it */
  private told = 0
  /** Glim says the first of them. "Why?" brings the next one, and after the last it begins again. */
  protected tell(say: string, more?: string, error?: RunError, story?: string, note = false): void {
    // A mistake this house knows by heart is told in its own story first, and only then in general. A question is only on the key when the next sentence answers it.
    const then = more && /^The sign needs |was needed\.$/.test(more) ? 'What was needed?' : story || note ? 'What helps?' : 'Why?'
    this.ladder = [{ label: 'Say it again', text: say }, ...(story ? [{ label: 'Why?', text: story }] : []), ...(more ? [{ label: then, text: more }] : []), ...(error ? [{ label: `In ${this.tongue}'s words`, text: `${this.tongue} calls it this:\n\`${ownWords(error)}\`` }] : [])]
    this.rung = 0; this.told = performance.now()
    this.s.glim(say)
  }
  protected more(): void {
    const { glim } = this.s.stage, next = (this.rung + 1) % this.ladder.length
    // an answer that's still on its way can't be skipped, and the key gets its next words when the answer is there
    if (this.ladder.length < 2 || (glim.up && !glim.legible && performance.now() - this.told < 3000)) return
    this.told = performance.now(); this.s.glim(this.ladder[next]!.text, [], false, () => { this.rung = next; if (!this.busy) this.prompts() })
  }
  /** The key cap for what comes next, if there's anything. */
  protected whys(key = ''): Prompt[] {
    return this.said && this.ladder.length > 1 ? [{ key, label: this.ladder[(this.rung + 1) % this.ladder.length]!.label, run: () => this.more() }] : []
  }
  protected get tongue(): string { return tongueOf(this.s.spec.lang) }

  /** A moth sits down on the line, and Glim says it in people's words. */
  protected async sit(said: Explanation, error?: RunError): Promise<void> {
    const { stage, host, perf } = this.s
    if (said.line && !said.file) {
      await stage.editor.reveal(said.line)
      const marks: Mark[] = [{ line: said.line, class: 'l-err' }]
      if (said.span) marks.push({ line: said.line, c0: said.span[0] - 1, c1: said.span[1] - 1, class: 'c-wrong' })
      stage.editor.mark(marks)
      stage.moth({ line: said.line, species: said.species })
      stage.editor.goTo(said.line, said.span)
      await perf.walk(said.line, 260)
    }
    host.sound('moth')
    stage.flame.mood = said.line && !said.file ? 'wrong' : 'wide'
    const spot = said.line && said.span ? stage.editor.box(said.line, said.span[0] - 1, said.span[1] - 1) : null
    if (stage.whole) await this.s.rest(700, false) // the moth sits there for a moment, and then Glim goes down to say it
    await (said.line && !said.file ? this.s.stoop() : this.s.back())
    if (spot) stage.flame.look((spot.x0 + spot.x1) / 2, (spot.y0 + spot.y1) / 2)
    // Nothing could be said that needs only what was shown so far? Then N.'s first note helps on.
    const note = said.more || said.story ? undefined : readOut(this.s.spec.scrap?.notes[0])
    this.tell(said.say, said.more ? (said.fix ? `${said.more} Like this:\n\`${said.fix}\`` : said.more) : note, error, said.story, !!note)
  }

  /** Everything the last run left on the code goes away. */
  protected clean(): void {
    const { stage, host } = this.s
    stage.editor.mark([])
    stage.moth(null)
    host.board.moth(null)
  }

  /** Step through the last run by hand. */
  protected step(d: number): void {
    const { perf, stage, host } = this.s
    if (!this.moments.length || this.busy) return
    this.at = Math.max(0, Math.min(this.moments.length - 1, this.at + d))
    stage.moth(null)
    host.board.moth(null)
    this.rehang()
    // (what it says in the corner under the nights can't go along to a line)
    if (this.s.fenced && stage.glim.up) this.s.hush().then(() => perf.show(this.at), () => {})
    else perf.show(this.at)
  }

  protected hurry(): void {
    this.fast = true
    this.s.perf.skip()
    this.s.hurry()
  }

  protected key(e: KeyboardEvent): void {
    if (e.target instanceof HTMLTextAreaElement || this.s.typing) return
    const plain = !e.metaKey && !e.ctrlKey && !e.altKey
    const take = (): void => {
      e.preventDefault()
      e.stopPropagation()
    }
    if (this.busy) {
      if (e.key === 'Escape') this.leave()
      else if (this.s.staying && plain) {
        if (e.key === 'Enter' && !e.repeat) this.s.goOn()
        else if (this.s.letters && e.key.length === 1) { this.s.stage.editor.focus(); return this.s.goOn() } // the letter lands in the code
      } else if (plain && this.s.letters && e.key.length === 1) { this.s.stage.editor.focus(); this.s.hurry(); return } // the job is just coming down, and somebody writes already: none of their letters gets lost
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
    if (this.own(e)) return take()
    if (e.key === 'Escape') this.leave()
    else if (e.key === 'Enter') this.handsOn()
    else if (e.key === 'ArrowLeft') this.step(-1)
    else if (e.key === 'ArrowRight') this.step(1)
    else if (plain && /^h$/i.test(e.key)) this.help()
    else if (plain && /^[w?]$/i.test(e.key)) this.more()
    else if (plain && n >= 1 && n <= Math.min(9, this.count())) this.look(n - 1)
    else if (plain && e.key.length === 1) return this.handsOn()
    else return
    take()
  }

  /** Keys that only this kind of desk knows. */
  protected own(_e: KeyboardEvent): boolean {
    return false
  }
}
