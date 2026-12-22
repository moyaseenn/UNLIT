/**
 * A street grows a little in every picture. A house of today has three hundred
 * pieces, and building one in one go takes a tenth of a second or more on a
 * weak laptop: the picture would stand still while somebody runs. So this
 * holds a house that is half built and goes on with it for a few milliseconds
 * whenever it is asked. Nobody sees a house before it is finished.
 */
import { build, building, type Built, type Island } from './island'
import { useStrip } from './strip'

export class Raiser {
  private half: { i: number; g: Generator<void, Built> } | null = null
  constructor(private island: Island, private painted: boolean) {}
  /** the place that is being built right now, or -1 */
  get at(): number { return this.half?.i ?? -1 }
  /** Go on with place i, or begin it, for about `ms` milliseconds. Gives it back once it is finished. */
  some(i: number, ms: number): Built | null {
    if (this.half?.i !== i) this.half = { i, g: building(this.island, i, this.painted) }
    useStrip(this.island.strip)
    for (const end = performance.now() + ms; ;) { const r = this.half.g.next(); if (r.done) { this.half = null; return r.value } if (performance.now() > end) return null }
  }
  /** All of place i, now. What was already begun is not done twice. */
  all(i: number): Built { if (this.half?.i !== i) return build(this.island, i, this.painted); return this.some(i, Infinity)! }
}
