/** An island as a list of places along its street, and how one of those places is built. */
import type { IslandId, OwnerLook } from '../content/town'
import type { Move } from './front'
import { frontOf } from './fronts'
import { drawGate } from './gate'
import { Kit, Notes } from './kit'
import { footing } from './footing'
import { FACADE, useStrip, type Strip } from './strip'
import { FILLED, SEA, behind, edge, flight, footings, gap, near, pave, rest, type Dress, type Edge, type Gap, type Near, type Rest } from './street'
import type { Colours, Holds, Pose } from './people'
import { Pen, Sink, type V3 } from './pen'
import { sites } from './sites'

export interface LotPlan {
  kind: 'house' | 'rest' | 'gate' | 'set' | 'site'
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

/** Somebody who belongs to a place without a building: where they stand and what they do by light and by dark. */
export interface Extra { look: OwnerLook; at: V3; face?: number; pose: Pose; dark?: Pose; holds?: Holds; colours?: Partial<Colours>; seed: number; /** walks up and down this many metres */ stroll?: number }
/** A place that is neither a building nor a gate. Everything in its own metres: x along the street, y up, z towards the reader. */
export interface SetPiece {
  draw(k: Kit): void
  ledges?: { x0: number; x1: number; y: number; y1?: number; bounce?: number }[]
  lines?: { from: [number, number]; to: [number, number] }[]
  /** x of something too high to jump, solid like everything else only while it is lit. shut: a gate says for itself whether it's in the way */
  wall?: number
  shut?(): boolean
  people?: Extra[]
  gulls?: V3[]
  moves?: Move[]
  /** a platform that carries you up when you step on it */
  lift?: { x0: number; x1: number; lo: number; hi: number; z: number; draw(p: Pen): void }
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
  sets?: Record<string, SetPiece>
  far?: (k: Kit) => void
}

export interface Built { sink: Sink; notes: Notes; /** what is painted, and the marks on it (only with `painted`) */ paint?: Sink; marks?: Sink }

/** Everything that stands on one stretch of street and in the gap after it. No page needed, so it can run anywhere. */
export function build(island: Island, i: number, painted = false): Built { const g = building(island, i, painted); for (;;) { const r = g.next(); if (r.done) return r.value } }
/** The same, a handful at a time: whoever calls it says when to go on (the world gives it a few milliseconds in every picture). */
export function* building(island: Island, i: number, painted = false): Generator<void, Built> {
  useStrip(island.strip)
  const l = island.strip.lots[i]!, n = island.strip.lots[i + 1], q = island.lots[i]!, d = island.dress[q.part]!
  const sink = new Sink(), notes = new Notes(), p = new Pen(sink), k = new Kit(p, notes, 1009 * (i + 1) + q.part)
  p.zone = i; const paint = painted ? (p.paint = new Sink(true)) : undefined, marks = painted ? (p.marks = new Sink(true)) : undefined; p.repaint = painted
  pave(k, l, d); yield; footings(k, l, d); yield
  edge(k, l.s0, l.s1, q.edge, d)
  if (n) { flight(k, l, n, d); if (q.edge !== 'open') edge(k, l.s1, n.s0, 'rail', d) }
  p.at(l.s, FACADE, l.y)
  if (q.kind === 'house') { p.push(); if (q.flip < 0) p.scale(-1, 1, 1); const g = frontOf(q.id).draw(k, q.name); if (g) yield* g; p.pop() }
  else if (q.kind === 'rest') yield* rest(k, l, q.rest ?? 'trees', d)
  else if (q.kind === 'set' && island.sets?.[q.id]) island.sets[q.id]!.draw(k)
  else if (q.kind === 'site') sites[q.id]?.draw(k)
  else if (q.kind === 'gate') drawGate(k, d)
  else island.extra?.(k, i, q.kind)
  yield; p.flag = 0; p.shared = 0; p.sway = 0; p.both = false
  const open = painted ? SEA[q.id] : undefined; if (n && q.id !== (painted ? '65-conditions' : '')) gap(k, l, n, q.fill, d, [q.kind === 'rest', island.lots[i + 1]!.kind === 'rest']) // (in the gap of The Drawbridge stands its bridge)
  yield; if (q.kind !== 'rest') behind(k, l.s0, (n ? n.s0 : l.s1) - (painted && island.lots[i + 1]?.rest === 'boats' ? 4.6 : 0), d, l.y, open && [l.s + open[0], l.s + open[1]]) // behind the paper boat is the sea and nothing else
  yield; near(k, l, q.near, d, n, q.kind === 'house' && island.lots[i + 1]?.kind === 'house' && !(painted && FILLED.has(island.lots[i + 1]!.id)))
  if (q.kind !== 'gate' && q.kind !== 'set' && q.kind !== 'site') { p.at(l.s, FACADE, l.y); k.streetLamp(l.s0 - l.s + 0.1, 0, 0.62, { h: 2.9, side: -1, r: 5 }) } // at the left end, because on the right the sign with the code comes down, and behind the lane we walk on, so nothing ever stands between us and her
  yield; const seen = paint ?? sink; notes.platforms = footing(island.strip, seen.p, seen.i, notes.platforms)
  return { sink, notes, paint, marks }
}
