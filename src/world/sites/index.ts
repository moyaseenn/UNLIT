// Every building site of the town, by the id of its build (src/content/builds).
import parrot from './build-65-1'
import organ from './build-65-2'
import safe from './build-65-3'
import jukebox from './build-65-4'
import type { SiteDef } from './site'

export const sites: Record<string, SiteDef> = { 'build-65-1': parrot, 'build-65-2': organ, 'build-65-3': safe, 'build-65-4': jukebox }
/** Which street ends with which site. Only what is really here stands in the street */
export const siteOf = (island: string, part: number): string | null => { const id = `build-${{ saltwick: '65', deepwick: '66' }[island] ?? '00'}-${part + 1}`; return sites[id] ? id : null }
