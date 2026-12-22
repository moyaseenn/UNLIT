/**
 * What the player is told when every value is right but the task asked for a way
 * of working: recursion, a binary search, a merge without sorting again, …
 * driver.py watches the run (methods.py); this file only has the words.
 */

const SEARCH = 'The position fits. A binary search reads only a few items. Halve the range with each probe, without scanning or copying the list.'

const METHODS: Record<string, string> = {
  unchanged: 'The result fits, but the list you were given has changed. Work on a copy before you change it.',
  turns: 'The finish order fits, but the turns do not. Take the one at the front with popleft once per turn, and stop as soon as it has enough.',
  integer: 'The count fits. Give it back as a whole number. A count that starts at 0.0 stays a decimal.',
  lower: SEARCH,
  departure: 'The time fits, but this search read too many items. Narrow the range between the two allowed indexes without copying the row.',
  bounds: 'The two positions fit, but this search read too many items. Narrow the range once for each end, without scanning or copying the list.',
  insert: 'The order fits. Put in the one new row without sorting the whole list. Mind where it goes among equal ones.',
  merge: 'The order fits. Merge the two rows without sorting again: compare the first unused item on each side.',
  halves: 'The order fits. Split at the middle, call your function on each half, then merge without a built-in sort.',
  pivot: 'The order fits. Build the sorted row from your two recursive results and the ties, without a built-in sort.',
  sift: 'The heap fits. Repair one path at a time with your own comparisons and moves, without heapq or a built-in sort.',
  settle: 'The distances and the order fit. Take each next stop from the queue with heapq.heappop, and skip offers that are no longer the lowest.',
  heap: 'The ranks fit. Pick them with heapq: take the smallest from the heap without sorting the whole list.',
}

export const TUPLE = 'The result is a tuple. This task asks for a list. A list uses square brackets.'
export const TUPLE_INSIDE = 'The result has a tuple inside it. This task asks for lists. A list uses square brackets.'

export function methodRule(method: string): string {
  return METHODS[method] ?? 'The values are right, but the task asks for another way of getting them.'
}

export function recursionRule(name: string): string {
  return 'The values are right, but none of your functions called itself while it ran, and this step asks for recursion. ' +
    `Let ${name} (or a helper inside it) call itself on something smaller, and give an answer straight away in the case that stops.`
}
