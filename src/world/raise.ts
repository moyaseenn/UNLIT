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

/**
 * The helpers, for all islands. The first one builds houses the whole game. The second one, where the laptop has room for it, waits for what's
 * needed right away (`soon`). When somebody waits for ten places at once, at the start or on the ferry, there are up to four of them, and all of
 * them build. The others go home as soon as those places stand.
 */
interface Helper { worker: Worker; /** what it hasn't answered yet */ waits: Map<number, (a: Answer | null) => void> }
interface Job { ask: Ask; /** somebody needs it right away */ now: boolean; done: (a: Answer | null) => void }
const crew: Helper[] = [], line: Job[] = []
const ROOM = Math.max(1, Math.min(4, Math.floor((navigator.hardwareConcurrency || 2) / 2))), KEEP = Math.min(2, ROOM)
/** room: how many of them build houses right now */
let nobody = false, room = 1, asks = 0
/** Is there somebody who builds beside the game? false: this browser has no helpers. */
function beside(): boolean {
  if (!crew.length && !nobody) hire()
  return crew.length > 0
}
function hire(): void {
  try {
    const h: Helper = { worker: new Beside(), waits: new Map() }; crew.push(h)
    h.worker.onmessage = (e: MessageEvent<Answer>) => { const done = h.waits.get(e.data.id); h.waits.delete(e.data.id); hand(); done?.(e.data) }
    h.worker.onerror = e => { console.warn('nobody builds beside the game:', e.message); crew.splice(crew.indexOf(h), 1); if (!crew.length) nobody = true; const all = [...h.waits.values(), ...(crew.length ? [] : line.splice(0).map(q => q.done))]; h.waits.clear(); for (const done of all) done(null); hand() }
  } catch { nobody = true }
}
/**
 * Gives out what's on the list. What's needed right away goes to whoever has the least to do. Of the houses, the one who stays has one in work and one
 * behind it, so it never waits for the next picture of the game. When several build, everybody gets one at a time: some take ten times as long as
 * others, and nothing should wait behind those.
 */
function hand(): void {
  while (line.length && crew.length < Math.max(room, KEEP) && crew.every(h => h.waits.size)) { const was = crew.length; hire(); if (crew.length === was) break }
  const give = (h: Helper, q: Job): void => { h.waits.set(q.ask.id, q.done); h.worker.postMessage(q.ask) }, free = (of: Helper[]): Helper[] => of.toSorted((a, b) => a.waits.size - b.waits.size)
  if (crew.length) for (let i = 0; i < line.length;) if (line[i]!.now) give(free(crew)[0]!, line.splice(i, 1)[0]!); else i++
  for (const h of free(crew.slice(0, room))) while (line.length && h.waits.size < (room > 1 ? 1 : 2)) give(h, line.shift()!)
  if (!line.length) for (const h of crew.slice(Math.max(room, KEEP))) if (!h.waits.size) { h.worker.terminate(); crew.splice(crew.indexOf(h), 1) }
}
/** What the helper works on, what it has brought and nobody took yet, and what it couldn't do. By island and place. */
const asked = new Map<string, Promise<void>>(), there = new Map<string, Ready>(), alone = new Set<string>()
const key = (q: What): string => ('thing' in q ? ('face' in q ? `${q.thing} ${JSON.stringify(q.face)}` : q.thing) : `${q.island}${q.painted ? '' : ', plain'} ${q.i}`)
function ask(q: What, now = false): Promise<void> {
  const k = key(q), was = asked.get(k); if (was || there.has(k) || alone.has(k) || !beside()) return was ?? Promise.resolve()
  const id = ++asks, job = new Promise<void>(done => {
    line.push({ ask: { ...q, id }, now, done: a => {
      asked.delete(k)
      if (a && 'error' in a) { console.warn(`the helper can't build ${k}:`, a.error); alone.add(k) }
      else if (a) {
        const paints: number[] = [], owners: number[] = []; for (const [name, n] of a.paints) paints[n] = paintOf(name); for (const [name, n] of a.owners) owners[n] = ownNumber(name)
        renumber(a.built, paints, owners); there.set(k, a.built)
      }
      done()
    } })
  })
  asked.set(k, job); hand(); return job
}
/** Places somebody will stand in front of in a moment, at the start of the game or after the ferry, and the sign over the roofs of the quay. Comes back when they're there, or after a while without them: then the game builds what's missing itself. each: how many of how many stand by now. */
export async function early(island: Island['id'], places: readonly number[], painted: boolean, each: (done: number, all: number) => void = () => undefined): Promise<void> {
  const all: What[] = [...(island === 'saltwick' && painted ? [{ thing: 'title' } as const] : []), ...places.map(i => ({ island, i, painted }))]
  let done = 0; room = ROOM; await Promise.race([Promise.all(all.map(q => ask(q).then(() => each(++done, all.length)))), new Promise(done => setTimeout(done, 20e3))]); room = 1; hand()
}
/** Something the helper has drawn that isn't a place, if it's finished. Whoever takes it has it alone. */
export function brought(thing: string): Ready | undefined { const r = there.get(thing); there.delete(thing); return r }

/** a script has stopped the clock and turns it by itself: then nothing may come later */
const STILL = typeof location !== 'undefined' && new URLSearchParams(location.search).has('film')
/** Something that's needed right away. undefined: nobody helps here, so whoever asks draws it themselves. The promise brings undefined when the helper couldn't do it, or not in time. */
export function soon(q: What): Promise<Ready | undefined> | undefined {
  if (STILL || !beside()) return undefined
  return Promise.race([ask(q, true), new Promise(done => setTimeout(done, 5e3))]).then(() => brought(key(q)))
}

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
    const i = crew.length ? missing.find(i => alone.has(this.name + i)) : missing[0]; if (i === undefined) return null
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
