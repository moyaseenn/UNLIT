/** Every front, by the id of the building it belongs to: drawn by hand (a file of its own), built from a description (kit/designs.ts), or, where neither is there, the plain house. */
import type { Front } from '../front'
import { plain } from './_plain'
import { front } from './kit/build'
import { DESIGNS } from './kit/designs'

// (all at once: whoever builds beside the game, raise.worker.ts, is one single script and can't fetch anything later)
const files = import.meta.glob<{ default: Front }>(['./*.ts', '!./index.ts', '!./_*.ts'], { eager: true })
const idOf = (f: string): string => f.replace(/^.*\/|\.ts$/g, '')
const fronts = new Map<string, Front>()
const made = new Map<string, Front>()

for (const [f, file] of Object.entries(files)) fronts.set(idOf(f), file.default)
/** Which drawings couldn't be read (their plain house stands). They all come with the script now, so there is nothing to wait for. */
export const loadFronts = async (ids?: readonly string[]): Promise<string[]> => (ids ?? []).filter(id => id in files && !fronts.has(id))
export function frontOf(id: string): Front {
  const f = fronts.get(id) ?? made.get(id)
  if (f) return f
  const d = DESIGNS[id], q = d ? front(id, d, plain(id)) : plain(id); made.set(id, q)
  return q
}
export const drawn = (): string[] => Object.keys(files).map(idOf)
