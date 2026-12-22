/**
 * Where things went. The only place that knows that a house once had another name.
 *
 * A save knows a house by its id, and every version of the game that comes later
 * opens it. So there are three rules, the same ones Factorio and Google's data
 * format live by (docs/research/real/saves.md):
 *
 * 1. Whoever gives a house another id, or takes one away, writes one line in
 *    HOUSES. Lights, programs and the answers on its walls move along by
 *    themselves, in every save there is.
 * 2. An id that has been in the game once is never used for something else.
 * 3. Whoever puts a street between two others, takes one out or changes their
 *    order writes the whole island into STREETS.
 *
 * A house that only stands somewhere else now, a new house, or a house with
 * another program needs no line at all: a save knows houses and never places.
 *
 * tests/play/old.test.ts opens real saves of the versions so far. It is red until
 * the line is here, and says which one is missing.
 */

/**
 * The old id → the id the house has today. null: it's gone on purpose. What
 * somebody did in it stays in their save, for the day it comes back.
 *
 *   '65-names': '65-naming',
 *   '65-history': null,
 */
export const HOUSES: Readonly<Record<string, string | null>> = {}

/**
 * The numbers that saves know the streets of an island by, in the order the
 * streets stand in today. A save says 'saltwick/2' for the gate of the third
 * street it ever knew, so a street keeps its number wherever it goes, and a new
 * one gets the next number nobody has had. Without a line, they are counted.
 *
 *   saltwick: [0, 1, 6, 2, 3, 4, 5],   a new street stands behind the second one
 */
export const STREETS: Readonly<Record<string, readonly number[]>> = {}

/** The name something has today, for a name out of a save: '65-names' is a house, '65-names/1' something that belongs to it. */
export function today(name: string, houses = HOUSES): string {
  const end = name.indexOf('/')
  const was = end < 0 ? name : name.slice(0, end)
  let now = was
  // A house can have been renamed more than once. No way is longer than the list itself, not even one that goes in a circle.
  for (let i = Object.keys(houses).length; i > 0; i--) {
    const next = Object.hasOwn(houses, now) ? houses[now] : null
    if (!next) break
    now = next
  }
  return now === was ? name : now + name.slice(was.length)
}

/** What saves call a street, by the island and its place there today, counted from 0. */
export const streetInSave = (island: string, place: number, streets = STREETS): string => `${island}/${streets[island]?.[place] ?? place}`
