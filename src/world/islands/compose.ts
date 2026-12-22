/** Turns the road (which ideas come in which order) into a street with a building for each of them. */
import { road } from '../../content/path'
import { nameOf } from '../../content/town/all'
import type { IslandId } from '../../content/town'
import type { Island, LotPlan } from '../island'
import { rng } from '../pen'
import type { Dress, Rest } from '../street'
import { siteOf } from '../sites'
import { Strip, type Piece } from '../strip'

/** How one district runs: its look, how steeply it climbs and where it catches its breath. */
export interface Part {
  dress: Dress
  /** metres up from one building to the next, least and most */
  climb: [number, number]
  /** what stands after the fourth building */
  rest?: Rest
}
export interface Recipe {
  id: IslandId
  side: 1 | -1
  /** radius at the start and at the end */
  from: number
  to: number
  y: number
  turn: number
  parts: Part[]
  sky: Island['sky']
  shore?: Island['shore']
  /** places before the first building */
  before?: { id: string; len: number; gap: number; step: number }[]
  /** length of a gate */
  gate?: number
  seed: number
  extra?: Island['extra']
  sets?: Island['sets']
  far?: Island['far']
}

export function compose(r: Recipe): Island {
  const pieces: Piece[] = [], lots: LotPlan[] = [], a = rng(r.seed)
  const parts = road.filter(s => s.island === r.id)
  let run = 0, last: 1 | -1 = -1
  const put = (piece: Piece, lot: Omit<LotPlan, 'edge' | 'fill' | 'near' | 'flip'> & Partial<LotPlan>): void => {
    const d = r.parts[lot.part]!.dress, n = lots.length, before = lots[n - 1]
    pieces.push(piece)
    const fills = d.gaps.filter(g => g !== before?.fill), nears = d.near.filter(g => g !== before?.near || g === 'none')
    lots.push({ flip: 1, edge: d.edges[n % d.edges.length]!, fill: a.pick(fills.length ? fills : d.gaps), near: a.pick(nears.length ? nears : d.near), ...lot })
  }
  for (const b of r.before ?? []) put({ len: b.len, gap: b.gap, step: b.step }, { kind: 'set', id: b.id, name: '', part: 0, edge: 'open', fill: 'view', near: 'none' })
  parts.forEach((stretch, part) => {
    const q = r.parts[part]!, step = () => a.range(...q.climb)
    stretch.lessons.forEach((id, j) => {
      let flip = (a.chance(0.72) ? -last : last) as 1 | -1
      if (flip === last && ++run > 1) { flip = -last as 1 | -1; run = 0 } else if (flip !== last) run = 0
      if (!lots.some(l => l.kind === 'house')) flip = 1
      last = flip
      put({ len: 10.5, gap: 2.5, step: step() }, { kind: 'house', id, name: nameOf(id), part, flip, ...(lots.some(l => l.kind === 'house') ? {} : { near: 'none' as const }) }) // nothing slides past in front of an island's first door, everybody has to find it
      if (j === 3 && q.rest) put({ len: 8.4, gap: 2.4, step: step() }, { kind: 'rest', id: `${r.id}-${part + 1}-rest`, name: '', part, rest: q.rest, near: 'none' })
    })
    // the big thing at the end of the street that waits for a whole program. It draws no dice, so every other place looks the way it did
    const site = siteOf(r.id, part); if (site) { pieces.push({ len: 12, gap: 2.6, step: (q.climb[0] + q.climb[1]) / 2 }); lots.push({ kind: 'site', id: site, name: '', part, flip: 1, edge: q.dress.edges[0]!, fill: 'view', near: 'none' }) }
    put({ len: r.gate ?? 15, gap: 2.6, step: step() }, { kind: 'gate', id: `${r.id}-${part + 1}`, name: '', part, near: 'none', fill: 'view' })
  })
  return { id: r.id, strip: new Strip({ side: r.side, from: r.from, to: r.to, y: r.y, turn: r.turn, pieces }), lots, dress: r.parts.map(p => p.dress), sky: r.sky, shore: r.shore ?? [0, 0], extra: r.extra, sets: r.sets, far: r.far }
}
