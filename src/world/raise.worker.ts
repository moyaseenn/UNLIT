// Builds the houses beside the game, so no picture of the game ever waits for one. raise.ts asks for them.
import type { IslandId } from '../content/town'
import { build, type Island } from './island'
import { islands } from './islands'
import { mixed } from '../render/paint/colours'
import { owners } from '../render/paint/own'
import { buffersOf, ready, type Ready } from './ready'
import { wooden, type Face, type Part } from './signwood'
import { signOnRoofs } from './title'

/** a place of a street, or something else that takes long to draw: the name of the game over the roofs, a part of the sign with the code */
export type What = { island: IslandId; i: number; painted: boolean } | { thing: 'title' } | { thing: Part; face: Face }
export type Ask = What & { id: number }
/** paints, owners: which paint and whose sheet goes by which number here. In the game they have other numbers (they are given out in the order somebody asks), so whoever takes the place in swaps them. */
export type Answer = { id: number } & ({ built: Ready; paints: [string, number][]; owners: [string, number][] } | { error: string })

const post = self.postMessage.bind(self) as (m: Answer, move?: Transferable[]) => void, here = new Map<IslandId, Island>()
const place = (island: IslandId, i: number, painted: boolean) => { let isle = here.get(island); if (!isle) here.set(island, (isle = islands[island]())); return build(isle, i, painted) }
self.onmessage = ({ data: q }: MessageEvent<Ask>) => {
  try { const built = ready('thing' in q ? ('face' in q ? wooden(q.thing, q.face) : signOnRoofs()) : place(q.island, q.i, q.painted)); post({ id: q.id, built, paints: mixed(), owners: owners() }, buffersOf(built)) }
  catch (error) { post({ id: q.id, error: String((error as Error)?.stack ?? error) }) }
}
