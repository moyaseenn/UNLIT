/**
 * The street gets built while somebody walks in it, long before they see it.
 * A house of today has three hundred pieces and takes a tenth of a second here
 * and half a second on a weak laptop. So a helper beside the game builds them
 * one after another (raise.worker.ts), and no picture ever waits for one.
 *
 * Where a browser has no helpers, the game does it itself, a few milliseconds
 * of work in every picture. Nobody ever sees a house before it is finished.
 */
import { build, building, type Built, type Island } from './island'
import { useStrip } from './strip'
import { paintOf } from '../render/paint/colours'
import { ownNumber } from '../render/paint/own'
import { ready, renumber, type Ready } from './ready'
import Beside from './raise.worker?worker&inline'
import type { Answer, Ask } from './raise.worker'

/** The one helper, for all islands. null: this browser has none. */
let helper: Worker | null | undefined, asks = 0
const waits = new Map<number, (a: Answer | null) => void>()
function beside(): Worker | null {
  if (helper === undefined) try {
    helper = new Beside(); helper.onmessage = (e: MessageEvent<Answer>) => { const done = waits.get(e.data.id); waits.delete(e.data.id); done?.(e.data) }
    helper.onerror = e => { console.warn('nobody builds beside the game:', e.message); helper = null; const all = [...waits.values()]; waits.clear(); for (const done of all) done(null) }
  } catch { helper = null }
  return helper
}
/** How many places the helper has on its list at once: one it works on and one behind it, so it never waits for the next picture. */
const LIST = 2

export class Raiser {
  private half: { i: number; g: Generator<void, Built> } | null = null
  /** what the helper works on, what it has brought, and what it couldn't do */
  private asked = new Set<number>(); private there = new Map<number, Ready>(); private alone = new Set<number>()
  constructor(private island: Island, private painted: boolean) {}

  /** The nearest place that's finished, or null while there is none. missing: every place that doesn't stand yet, the nearest first. ms: for how long the game may build by itself in this picture, where nobody helps. */
  next(missing: readonly number[], ms: number): [i: number, Ready] | null {
    for (const i of missing) { const r = this.there.get(i); if (r) { this.there.delete(i); return [i, r] } }
    if (beside()) for (const i of missing) { if (this.asked.size >= LIST) break; if (!this.asked.has(i) && !this.alone.has(i)) this.ask(i) }
    const i = missing.find(i => !helper || this.alone.has(i)), r = i === undefined ? null : this.some(this.half && missing.includes(this.half.i) ? this.half.i : i, ms); return r && [r[0], ready(r[1])]
  }
  private ask(i: number): void {
    const id = ++asks; this.asked.add(i)
    waits.set(id, a => {
      this.asked.delete(i); if (!a) return // the helper is gone, from now on the game does it
      if ('error' in a) { console.warn(`the helper can't build place ${i}:`, a.error); this.alone.add(i); return }
      const paints: number[] = [], owners: number[] = []; for (const [name, n] of a.paints) paints[n] = paintOf(name); for (const [name, n] of a.owners) owners[n] = ownNumber(name)
      renumber(a.built, paints, owners); this.there.set(i, a.built)
    })
    helper!.postMessage({ id, island: this.island.id, i, painted: this.painted } satisfies Ask)
  }
  /** Go on with place i, or begin it, for about `ms` milliseconds. */
  private some(i: number, ms: number): [number, Built] | null {
    if (this.half?.i !== i) this.half = { i, g: building(this.island, i, this.painted) }
    useStrip(this.island.strip)
    for (const end = performance.now() + ms; ;) { const r = this.half.g.next(); if (r.done) { this.half = null; return [i, r.value] } if (performance.now() > end) return null }
  }
  /** All of place i, now: somebody stands in front of it already. */
  all(i: number): Ready {
    const r = this.there.get(i); if (r) { this.there.delete(i); return r }
    return ready(this.half?.i === i ? this.some(i, Infinity)![1] : build(this.island, i, this.painted))
  }
}
