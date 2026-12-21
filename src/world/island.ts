/** An island as a list of places along its street, and how one of those places is built. */
import type { IslandId } from '../content/town'
import { frontOf } from './fronts'
import { Kit, Notes } from './kit'
import { FACADE, useStrip, type Strip } from './strip'
import { behind, edge, flight, footings, gap, near, pave, rest, type Dress, type Edge, type Gap, type Near, type Rest } from './street'
import { Pen, Sink } from './pen'

export interface LotPlan {
  kind: 'house' | 'rest' | 'gate' | 'set'
  /** the building's lesson id, the Great Moth's id, or the name of a set piece */
  id: string
  /** what is written over the door */
  name: string
  /** which district, and so which Dress */
  part: number
  /** -1 when the building is mirrored */
  flip: 1 | -1
  rest?: Rest
  edge: Edge
  /** what closes the gap before the next place */
  fill: Gap
  near: Near
}

export interface Island {
  id: IslandId
  strip: Strip
  lots: LotPlan[]
  dress: Dress[]
  /** the four inks of the night sky, from the horizon up */
  sky: [string, string, string, string]
  /** inner and outer edge of the land, for the foam. 0 for none */
  shore: [number, number]
  /** things that belong to no lot: the gate, set pieces, and what stands far away */
  extra?: (k: Kit, lot: number, kind: 'gate' | 'set') => void
  far?: (k: Kit) => void
}

export interface Built { sink: Sink; notes: Notes }

/** Everything that stands on one stretch of street and in the gap after it. No page needed, so it can run anywhere. */
export function build(island: Island, i: number): Built {
  useStrip(island.strip)
  const l = island.strip.lots[i]!, n = island.strip.lots[i + 1], q = island.lots[i]!, d = island.dress[q.part]!
  const sink = new Sink(), notes = new Notes(), p = new Pen(sink), k = new Kit(p, notes, 1009 * (i + 1) + q.part)
  p.zone = i
  pave(k, l, d); footings(k, l, d)
  edge(k, l.s0, l.s1, q.edge, d)
  if (n) { flight(k, l, n, d); if (q.edge !== 'open') edge(k, l.s1, n.s0, 'rail', d) }
  p.at(l.s, FACADE, l.y)
  if (q.kind === 'house') p.group(() => { if (q.flip < 0) p.scale(-1, 1, 1); frontOf(q.id).draw(k, q.name) })
  else if (q.kind === 'rest') rest(k, l, q.rest ?? 'trees', d)
  else island.extra?.(k, i, q.kind)
  p.flag = 0; p.shared = 0; p.sway = 0; p.both = false
  if (n) gap(k, l, n, q.fill, d)
  if (q.kind !== 'rest') behind(k, l.s0, n ? n.s0 : l.s1, d, l.y)
  near(k, l, q.near, d)
  if (q.kind !== 'gate') { p.at(l.s, FACADE, l.y); k.streetLamp(5.15, 0, 4.72, { h: 2.9, side: 1, r: 5 }) }
  return { sink, notes }
}
