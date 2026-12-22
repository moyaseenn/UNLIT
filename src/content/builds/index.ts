/** Every whole program of the town, by its id. Which place it stands at is src/world/sites, what comes out right is checked by tools/words/builds.mts. */
import type { BuildPlan } from '../build'
import { build as organ } from './lamp-street'
import { build as safe } from './market'
import { build as parrot } from './quay'
import { build as jukebox } from './ribbon-row'

export const builds: Record<string, BuildPlan> = Object.fromEntries([parrot, organ, safe, jukebox].map(b => [b.id, b]))
