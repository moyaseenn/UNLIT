import type { IslandId } from '../../content/town'
import type { Island } from '../island'
import { cogwick } from './cogwick'
import { dawnwick } from './dawnwick'
import { deepwick } from './deepwick'
import { foxwick } from './foxwick'
import { saltwick } from './saltwick'
import { starwick } from './starwick'

export const islands: Record<IslandId, () => Island> = { saltwick, deepwick, cogwick, foxwick, starwick, dawnwick }
export const ISLANDS = Object.keys(islands) as IslandId[]
