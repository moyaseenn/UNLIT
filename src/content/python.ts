/** A value the way Python writes it, for hanging it up before a program runs. */
import type { Json } from '../engine/types'
import type { Night } from './build'

export function asPython(v: Json): string {
  if (v === null) return 'None'
  if (typeof v === 'boolean') return v ? 'True' : 'False'
  if (typeof v === 'number') return String(v)
  if (typeof v === 'string') return JSON.stringify(v)
  if (Array.isArray(v)) return `[${v.map(asPython).join(', ')}]`
  const pair = v['()'] // two things that belong together, in round brackets: JSON has no word for that
  if (Array.isArray(pair)) return `(${pair.map(asPython).join(', ')})`
  return `{${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${asPython(x)}`).join(', ')}}`
}

/** Tonight's lanterns as the lines that hang them up. */
export const hangUp = (values: Record<string, Json>): string => Object.entries(values).map(([n, v]) => `${n} = ${asPython(v)}`).join('\n')

/** The lines that come before the program on this night, and what somebody will type while it runs. `always` hangs there unless the night says otherwise. */
export const before = (night: Night, always: Night['values'] = {}): string => [hangUp({ ...always, ...night.values }), night.setup, ...(night.typed ?? []).map(t => `# Typed ${JSON.stringify(t)}`)].filter(Boolean).join('\n')
