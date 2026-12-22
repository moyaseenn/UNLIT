// Builds the houses beside the game, so no picture of the game ever waits for one. raise.ts asks for them.
import type { IslandId } from '../content/town'
import { build, type Island } from './island'
import { islands } from './islands'
import { mixed } from '../render/paint/colours'
import { owners } from '../render/paint/own'
import { buffersOf, ready, type Ready } from './ready'

export interface Ask { id: number; island: IslandId; i: number; painted: boolean }
/** paints, owners: which paint and whose sheet goes by which number here. In the game they have other numbers (they are given out in the order somebody asks), so whoever takes the place in swaps them. */
export type Answer = { id: number; i: number } & ({ built: Ready; paints: [string, number][]; owners: [string, number][] } | { error: string })

const post = self.postMessage.bind(self) as (m: Answer, move?: Transferable[]) => void, here = new Map<IslandId, Island>()
self.onmessage = (e: MessageEvent<Ask>) => {
  const { id, i, island, painted } = e.data
  try {
    let isle = here.get(island); if (!isle) here.set(island, (isle = islands[island]()))
    const built = ready(build(isle, i, painted)); post({ id, i, built, paints: mixed(), owners: owners() }, buffersOf(built))
  } catch (error) { post({ id, i, error: String((error as Error)?.stack ?? error) }) }
}
