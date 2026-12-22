/**
 * What writing always needs, on a floor (floor.ts) and on a building site
 * (site.ts): hands on and off the code, stepping through the last run, the moth
 * on the line that went wrong, and the keys for all of it.
 */
import type { Explanation } from '../engine/explain'
import type { RunError } from '../engine/types'
import type { Mark } from './editor'
import type { Scene } from './scene'
import type { Moment } from './script'
import type { Prompt } from './stage'

const mac = (): boolean => /Mac|iP/.test(navigator.platform)
/** How this laptop says "run it". */
export const runKey = (): string => (mac() ? '⌘+Enter' : 'Ctrl+Enter')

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
    this.s.stage.prompt(this.hands ? this.reading() : this.writing())
  }

  /** The keys everybody has with the hands off the code. */
  protected steps(): Prompt[] {
    return this.moments.length ? [{ key: '←', label: 'One step back', run: () => this.step(-1) }, { key: '→', label: 'One step on', run: () => this.step(1) }] : []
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

  protected more(): void {
    const said = this.said
    if (said?.more) this.s.glim(said.fix ? `${said.more} Like this: \`${said.fix}\`` : said.more, 'down')
  }

  /** A moth sits down on the line, the machine's own words stand under the code, and Glim says it in people's words. */
  protected async sit(said: Explanation, error?: RunError): Promise<void> {
    const { stage, host, perf } = this.s
    if (said.line && !said.file) {
      await stage.editor.reveal(said.line)
      const marks: Mark[] = [{ line: said.line, class: 'l-err' }]
      if (said.span) marks.push({ line: said.line, c0: said.span[0] - 1, c1: said.span[1] - 1, class: 'c-wrong' })
      stage.editor.mark(marks)
      stage.moth({ line: said.line, species: said.species })
      await perf.walk(said.line, 260)
    }
    host.sound('moth')
    stage.flame.mood = 'wide'
    stage.machine(error ? `${error.kind}: ${error.message}` : null)
    this.s.glim(said.say, 'down')
  }

  /** Everything the last run left on the code goes away. */
  protected clean(): void {
    const { stage, host } = this.s
    stage.editor.mark([])
    stage.moth(null)
    stage.machine(null)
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
    perf.show(this.at)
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

  /** While a program is open, keys come here first, and a click into the dark leaves the cursor where it was. */
  protected listen(on: boolean): void {
    const set = on ? addEventListener : removeEventListener
    set('keydown', this.keys, true)
    set('mousedown', this.still, true)
  }
  private keys = (e: KeyboardEvent): void => {
    if (!this.lost(e)) this.key(e)
  }
  private still = (e: MouseEvent): void => {
    if (!(e.target as Element).closest?.('textarea, [contenteditable="true"]')) e.preventDefault()
  }

  /** The cursor can still get lost, for instance to another window. Then the next key brings it back to what is being written, and counts. */
  private lost(e: KeyboardEvent): boolean {
    const { el, editor } = this.s.stage, code = editor.view.contentDOM, now = document.activeElement
    if (now === code || now instanceof HTMLTextAreaElement) return false
    const slip = el.querySelector<HTMLElement>('textarea:not([readonly])'), to = slip ?? (this.s.typing || (!this.busy && !this.hands) ? code : null)
    if (!to || (to === code && !code.isContentEditable)) return false
    to.focus()
    // a letter is typed by the browser, wherever the cursor is by now. Every other key has to be pressed there once more
    const letter = e.key.length === 1 && ((!e.ctrlKey && !e.metaKey) || e.getModifierState('AltGraph'))
    if (!letter && !to.dispatchEvent(new KeyboardEvent('keydown', e))) {
      e.preventDefault()
      e.stopPropagation()
    }
    return true
  }

  /** Keys that only this kind of desk knows. */
  protected own(_e: KeyboardEvent): boolean {
    return false
  }
}
