/** A value the way Python writes it, for hanging it up before a program runs. */
import type { Json } from '../engine/types'

export function asPython(v: Json): string {
  if (v === null) return 'None'
  if (typeof v === 'boolean') return v ? 'True' : 'False'
  if (typeof v === 'number') return String(v)
  if (typeof v === 'string') return JSON.stringify(v)
  if (Array.isArray(v)) return `[${v.map(asPython).join(', ')}]`
  return `{${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${asPython(x)}`).join(', ')}}`
}

/** Tonight's lanterns as the lines that hang them up. */
export const hangUp = (values: Record<string, Json>): string => Object.entries(values).map(([n, v]) => `${n} = ${asPython(v)}`).join('\n')
