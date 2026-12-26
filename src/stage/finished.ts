/**
 * A light that is already on, looked at once more: the sign comes down with what this player wrote there, every night beside it is golden, and the paper with the job says that it's completed (Mo, 34).
 * Nothing here can be changed or lost. Whoever has seen enough goes back to the street.
 */
import { Desk } from './desk'
import type { Outcome } from './floor'
import { needOf } from './openers'
import { Left } from './pick'
import { Scene, type Host } from './scene'
import { toMoments } from './script'
import type { Spec } from './spec'
import type { Prompt, Stage } from './stage'

/** a light of this house that is on: which one, from 1, and what this player wrote for it */
export interface Done { n: number; code: string }

export class Finished extends Desk {
  protected s: Scene
  constructor(stage: Stage, host: Host, spec: Spec, private code: string) { super(); this.s = new Scene(stage, host, spec) }

  async play(): Promise<Outcome> {
    const { s } = this, { stage, spec, host } = s, e = stage.editor, n = spec.task.checks.length, key = (ev: KeyboardEvent): void => this.key(ev); let later = 0
    const refit = (): void => { stage.fit(); s.settle(!this.busy); clearTimeout(later); later = window.setTimeout(() => s.settle(!this.busy), 300) }
    addEventListener('keydown', key, true); addEventListener('resize', refit)
    try {
      this.hands = true
      e.setup({ lang: spec.lang, closing: false, fixed: true }); stage.expect(needOf(spec)); stage.nights.set(0); stage.order(null); stage.picture.set(spec.picture)
      e.write(this.code); stage.regrow(); stage.code.classList.add('fixed')
      await s.lower()
      if (s.album && spec.task.exercise) { const repo = toMoments((await s.until(s.demo(this.code, { call: spec.task.exercise }))).trace).at(-1)?.repo; if (repo) s.album.draw(repo, true) }
      await s.arrive()
      stage.flame.mood = 'proud'
      stage.nights.set(n, n, s.album ? spec.task.checks.map(c => c.label ?? '') : spec.queue?.who); stage.nights.el.classList.toggle('goals', !!s.album)
      for (let i = 0; i < n; i++) stage.nights.put(i, 'pass')
      stage.nights.onPick = i => this.look(i)
      s.lanterns(0, false); stage.completed = true; s.order()
      host.sound('lit')
      this.busy = false; this.prompts()
      return await s.until(new Promise<Outcome>(() => {}))
    } catch (err) {
      if (err instanceof Left) return 'left'
      throw err
    } finally {
      clearTimeout(later); removeEventListener('keydown', key, true); removeEventListener('resize', refit)
      stage.completed = false; stage.code.classList.remove('fixed'); s.leave(); s.perf.stop(); stage.nights.onPick = undefined; s.album?.remove(); stage.close(); e.setup({ fixed: false })
    }
  }

  protected help(): void {}
  protected rehang(): void {}
  protected look(i: number): void { if (!this.busy) this.s.lanterns(i, false) }
  protected count(): number { return this.s.spec.task.checks.length }
  protected writing(): Prompt[] { return this.reading() }
  protected reading(): Prompt[] { return [{ key: 'Enter', label: 'Back to the street', run: () => this.leave() }] }
  /** The digits look at the nights. Every other key but Esc and Enter does nothing, because nothing is written here. */
  protected own(e: KeyboardEvent): boolean {
    if (e.key === 'Enter') { this.leave(); return true }
    return e.key !== 'Escape' && !(Number(e.key) >= 1)
  }
}
