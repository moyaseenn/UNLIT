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
import type { Answer, Ask, What } from './raise.worker'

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
/** What the helper works on, what it has brought and nobody took yet, and what it couldn't do. By island and place. */
const asked = new Map<string, Promise<void>>(), there = new Map<string, Ready>(), alone = new Set<string>()
const key = (q: What): string => ('thing' in q ? q.thing : `${q.island}${q.painted ? '' : ', plain'} ${q.i}`)
function ask(q: What): Promise<void> {
  const k = key(q), was = asked.get(k); if (was || there.has(k) || alone.has(k) || !beside()) return was ?? Promise.resolve()
  const id = ++asks, job = new Promise<void>(done => {
    waits.set(id, a => {
      asked.delete(k)
      if (a && 'error' in a) { console.warn(`the helper can't build ${k}:`, a.error); alone.add(k) }
      else if (a) {
        const paints: number[] = [], owners: number[] = []; for (const [name, n] of a.paints) paints[n] = paintOf(name); for (const [name, n] of a.owners) owners[n] = ownNumber(name)
        renumber(a.built, paints, owners); there.set(k, a.built)
      }
      done()
    })
    helper!.postMessage({ ...q, id } satisfies Ask)
  })
  asked.set(k, job); return job
}
/** Places somebody will stand in front of in a moment, at the start of the game or after the ferry, and the sign over the roofs of the quay. Comes back when they're there, or after a while without them: then the game builds what's missing itself. */
export async function early(island: Island['id'], places: readonly number[], painted: boolean): Promise<void> {
  const all: What[] = [...(island === 'saltwick' && painted ? [{ thing: 'title' } as const] : []), ...places.map(i => ({ island, i, painted }))]
  await Promise.race([Promise.all(all.map(ask)), new Promise(done => setTimeout(done, 20e3))])
}
/** Something the helper has drawn that isn't a place, if it's finished. Whoever takes it has it alone. */
export function brought(thing: string): Ready | undefined { const r = there.get(thing); there.delete(thing); return r }

/** How many places the helper has on its list at once: one it works on and one behind it, so it never waits for the next picture. */
const LIST = 2

export class Raiser {
  private half: { i: number; g: Generator<void, Built> } | null = null
  private readonly name: string
  constructor(private island: Island, private painted: boolean) { this.name = key({ island: island.id, i: 0, painted }).slice(0, -1); for (const k of there.keys()) if (!k.startsWith(this.name)) there.delete(k) }

  /** The nearest place that's finished, or null while there is none. missing: every place that doesn't stand yet, the nearest first. ms: for how long the game may build by itself in this picture, where nobody helps. */
  next(missing: readonly number[], ms: number): [i: number, Ready] | null {
    const id = this.island.id; for (const k of there.keys()) if (k.startsWith(this.name) && !missing.includes(Number(k.slice(this.name.length)))) there.delete(k) // (somebody couldn't wait for that one, and the game has built it itself)
    for (const i of missing) { const r = this.take(i); if (r) return [i, r] }
    if (beside()) for (const i of missing) { if (asked.size >= LIST) break; void ask({ island: id, i, painted: this.painted }) }
    const i = helper ? missing.find(i => alone.has(this.name + i)) : missing[0]; if (i === undefined) return null
    const r = this.some(this.half && missing.includes(this.half.i) ? this.half.i : i, ms); return r && [r[0], ready(r[1])]
  }
  private take(i: number): Ready | undefined { const k = this.name + i, r = there.get(k); there.delete(k); return r }
  /** Go on with place i, or begin it, for about `ms` milliseconds. */
  private some(i: number, ms: number): [number, Built] | null {
    if (this.half?.i !== i) this.half = { i, g: building(this.island, i, this.painted) }
    useStrip(this.island.strip)
    for (const end = performance.now() + ms; ;) { const r = this.half.g.next(); if (r.done) { this.half = null; return [i, r.value] } if (performance.now() > end) return null }
  }
  /** All of place i, now: somebody stands in front of it already. */
  all(i: number): Ready { return this.take(i) ?? ready(this.half?.i === i ? this.some(i, Infinity)![1] : build(this.island, i, this.painted)) }
}
