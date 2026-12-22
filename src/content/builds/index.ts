/** Every whole program of the town, by its id. Which place it stands at is src/world/sites, what comes out right is checked by tools/words/builds.mts. */
import type { BuildPlan } from '../build'
import { build as organ } from './lamp-street'
import { build as parrot } from './quay'

export const builds: Record<string, BuildPlan> = Object.fromEntries([parrot, organ].map(b => [b.id, b]))
