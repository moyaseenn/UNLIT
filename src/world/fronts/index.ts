/** Every hand-drawn front, by the id of the building it belongs to. */
import type { Front } from '../front'
import { plain } from './_plain'

const files = import.meta.glob<{ default: Front }>(['./*.ts', '!./index.ts', '!./_*.ts'], { eager: true })
const fronts = new Map(Object.entries(files).map(([f, m]) => [f.replace(/^.*\/|\.ts$/g, ''), m.default]))
const made = new Map<string, Front>()
export function frontOf(id: string): Front {
  const f = fronts.get(id) ?? made.get(id)
  if (f) return f
  const q = plain(id); made.set(id, q)
  return q
}
export const drawn = (): string[] => [...fronts.keys()]
