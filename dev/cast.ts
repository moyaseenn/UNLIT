// Everybody who lives in town with a name for their painted sheet: owners by their house (65-first), people of the street by their number (s201).
import { places } from '../src/content/town/all'
import type { OwnerLook } from '../src/content/town'
import { islands, ISLANDS } from '../src/world/islands'
import { coloursOf, DYES, type Colours } from '../src/world/people'

export interface Somebody { name: string; look: OwnerLook; seed: number; colours: Colours; hat: string; trim: string }
export const CAST: Somebody[] = ISLANDS.flatMap(id => {
  const isl = islands[id](); return isl.lots.flatMap((l, i): Somebody[] => {
    const one = (name: string, look: OwnerLook, seed: number, own: Partial<Colours> = {}): Somebody => { const c = { ...coloursOf(look, seed), ...own }, cloth = look.head === 'cap' || look.head === 'hat' ? c.low : look.head === 'hood' ? c.top : c.trim; return { name, look, seed, colours: c, hat: DYES[cloth] ?? '#888888', trim: DYES[cloth === c.trim ? (c.low === 'navy' ? 'bone' : c.top) : c.trim] ?? '#ccaa77' } }
    if (l.kind === 'house') { const look = places.get(l.id)?.owner?.look; return look ? [one(l.id, look, 11 + i * 3)] : [] }
    return l.kind === 'set' ? (isl.sets?.[l.id]?.people ?? []).map(p => one('s' + p.seed, p.look, p.seed, p.colours)) : []
  })
})
