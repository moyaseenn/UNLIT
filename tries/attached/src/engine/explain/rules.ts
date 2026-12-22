/**
 * Words for a program whose every answer is right, when the job also asked for a
 * way of getting there: calling itself, reading only a few things, leaving the
 * given list alone. The engine says that something is missing, this says what.
 */
import type { RunReport, Task } from '../types'
import type { Finding } from './say'

const SEARCH: Told = ['side-door', 'The place is right, and I had to read nearly the whole row to find it.', 'Look at the middle one, throw away the half that cannot have it, and do the same with the rest.']
type Told = [species: string, say: string, more: string]

const BY_METHOD: Record<string, Told> = {
  unchanged: ['twin', 'The answer is right, and the list that was handed in is not the same any more.', 'Make a copy first, `list(row)`, and change only the copy.'],
  turns: ['side-door', 'The order is right, and the turns were not taken one by one from the front.', 'Take the front one with `popleft()`, once for each turn, and stop as soon as it has enough.'],
  integer: ['cut-coin', 'The count is right, and it came back as a decimal.', 'A count that starts at `0.0` stays a decimal for ever. One that starts at `0` does not.'],
  lower: SEARCH, departure: SEARCH, bounds: SEARCH,
  insert: ['side-door', 'The order is right, and the whole row was sorted again for one new thing.', 'Walk to the place where the new one belongs, and put it in there.'],
  merge: ['side-door', 'The order is right, and it was sorted again from nothing.', 'Both rows are in order already. Compare the first one left in each and take the smaller.'],
  halves: ['side-door', 'The order is right, and it did not come from two sorted halves.', 'Cut the row in the middle, call your function on each half, then merge the two.'],
  pivot: ['side-door', 'The order is right, and a ready-made sort did the work.', 'Pick one value. Put the smaller ones on one side, the bigger ones on the other, and do the same with both.'],
  sift: ['side-door', 'The heap is right, and a ready-made tool did the work.', 'Compare one value with its parent or its children, swap if needed, and follow it one step at a time.'],
  settle: ['side-door', 'The ways are right, and the next stop did not come from the heap.', 'Take each next stop with `heapq.heappop()`, and skip the offers that are too old.'],
  heap: ['side-door', 'The answer is right, and the whole list was sorted for it.', 'A heap gives the smallest again and again with `heapq.heappop()`, without sorting the rest.'],
}

/** Words the engines may use among themselves and a player never sees. */
const INNER = /\b(task|check|exercise|lesson|correct|incorrect|course|student|display|holds?\b|step asks)/i

export function ruleFinding(task: Task, rule: NonNullable<RunReport['rule']>): Finding {
  const at = rule.line ? { line: rule.line } : {}
  if (task.recursive && /itself/.test(rule.message)) return { species: 'side-door', say: 'Every answer is right, and no function here called itself while it ran. This job asks for that.', more: 'Let the function call itself on something smaller, and answer straight away when there is almost nothing left.', ...at }
  const told = task.method ? BY_METHOD[task.method] : undefined
  if (told) return { species: told[0], say: told[1], more: told[2], ...at }
  const [first = '', ...rest] = rule.message.split(/(?<=\.)\s+/), whole = rule.message
  return {
    species: 'side-door', ...at,
    say: INNER.test(whole) ? 'What came out is right, and the way there is not the one this job asks for.' : [whole, first, 'What came out is right, and the way there is not the one this job asks for.'],
    more: INNER.test(whole) ? 'Read the job once more and look for the word that says how.' : [rest.join(' '), 'Read the job once more and look for the word that says how.'],
  }
}
