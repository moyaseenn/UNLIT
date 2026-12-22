/** Does what somebody typed say the same as what came out? Quotes, spaces and commas never matter. */
import type { Ran } from './types'

const NEVER_ENDS = /\b(forever|for ever|never (stops|ends)|endless|infinite|goes on|keeps going)\b/
const BREAKS = /\b(error|errors|crash|crashes|breaks|break|stops|fails|falls|[a-z]*error)\b/

/** Numbers, words and square brackets, one by one. `3` and `3.0` are the same, and so are `None` and nothing at all. */
const parts = (text: string): string =>
  (text.toLowerCase().match(/-?\d+(\.\d+)?|[a-z_]+|[[\]]/g) ?? [])
    .filter(part => part !== 'none' && part !== 'nothing')
    .map(part => (/\d/.test(part) ? String(Number(part)) : part))
    .join(' ')

export function sameOutcome(typed: string, ran: Ran): boolean {
  const text = typed.toLowerCase()
  if (ran.error === 'TimeLimit') return NEVER_ENDS.test(text)
  if (ran.error) return BREAKS.test(text)
  return parts(typed) === parts(ran.out)
}

/** How he says what came out. */
export function shown(ran: Ran): string {
  if (ran.error === 'TimeLimit') return 'never stops'
  if (ran.error) return 'error'
  return ran.out || 'nothing'
}
