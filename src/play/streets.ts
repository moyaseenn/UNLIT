/**
 * The road as progress needs it: which district a building stands in, and what
 * comes after what. The order itself is written in src/content/path.ts and
 * nowhere else. Moving a building there moves it here, and nobody loses a light,
 * because a save knows buildings and never places.
 */
import { road } from '../content/path'
import type { IslandId } from '../content/town'
import { streetInSave } from './moved'
import type { BuildingId, StreetId } from './player'

export interface Island {
  readonly id: IslandId
  /** each district ends at the gate of a Great Moth */
  readonly districts: readonly (readonly BuildingId[])[]
}

export type City = readonly Island[]

export const CITY: City = [...new Set(road.map(stretch => stretch.island))].map(id => ({
  id,
  districts: road.filter(stretch => stretch.island === id).map(stretch => stretch.lessons),
}))

/** Where a building stands. `street` also names the gate at the end of that district. */
export interface Spot {
  readonly building: BuildingId
  readonly island: IslandId
  readonly street: StreetId
  /** counted along the whole walk, so two spots can be compared */
  readonly at: number
}

/** 'saltwick/0' is the first district of Saltwick, the one with `index: 0` in its town plan, for as long as nobody has put another one before it (moved.ts). */
export const streetId = (id: IslandId, district: number): StreetId => streetInSave(id, district)

const maps = new WeakMap<City, { spots: ReadonlyMap<BuildingId, Spot>; streets: ReadonlyMap<StreetId, readonly BuildingId[]> }>()

function mapOfCity(city: City) {
  let map = maps.get(city)
  if (!map) {
    const spots = new Map<BuildingId, Spot>()
    const streets = new Map<StreetId, readonly BuildingId[]>()
    for (const isle of city) {
      isle.districts.forEach((buildings, i) => {
        const street = streetId(isle.id, i)
        streets.set(street, buildings)
        for (const building of buildings) spots.set(building, { building, island: isle.id, street, at: spots.size })
      })
    }
    map = { spots, streets }
    maps.set(city, map)
  }
  return map
}

export const spotOf = (city: City, building: BuildingId): Spot | undefined => mapOfCity(city).spots.get(building)
export const buildingsIn = (city: City, street: StreetId): readonly BuildingId[] => mapOfCity(city).streets.get(street) ?? []
export const allBuildings = (city: City): readonly BuildingId[] => [...mapOfCity(city).spots.keys()]
export const streetsOf = (city: City, id: IslandId): readonly StreetId[] =>
  city.find(isle => isle.id === id)?.districts.map((_, i) => streetId(id, i)) ?? []
