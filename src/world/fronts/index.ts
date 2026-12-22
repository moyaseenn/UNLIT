/** Every front, by the id of the building it belongs to: drawn by hand (a file of its own), built from a description (kit/designs.ts), or, where neither is there, the plain house. */
import type { Front } from '../front'
import { plain } from './_plain'
import { front } from './kit/build'
import { DESIGNS } from './kit/designs'

const files = import.meta.glob<{ default: Front }>(['./*.ts', '!./index.ts', '!./_*.ts'])
const idOf = (f: string): string => f.replace(/^.*\/|\.ts$/g, '')
const fronts = new Map<string, Front>()
const made = new Map<string, Front>()

/** Fetch the drawings before a street is built. One that can't be read leaves its plain house standing. */
export async function loadFronts(ids?: readonly string[]): Promise<string[]> {
  const broken: string[] = []
  await Promise.all(Object.entries(files).map(async ([f, get]) => {
    const id = idOf(f)
    if (fronts.has(id) || (ids && !ids.includes(id))) return
    try { fronts.set(id, (await get()).default) } catch (e) { broken.push(`${id}: ${(e as Error).message}`) }
  }))
  return broken
}
export function frontOf(id: string): Front {
  const f = fronts.get(id) ?? made.get(id)
  if (f) return f
  const d = DESIGNS[id], q = d ? front(id, d, plain(id)) : plain(id); made.set(id, q)
  return q
}
export const drawn = (): string[] => Object.keys(files).map(idOf)
