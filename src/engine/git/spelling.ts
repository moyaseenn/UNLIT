/** Finds the word a player most likely meant. */

/**
 * How many slips turn one word into another. Two neighbouring letters typed in
 * the wrong order count as one slip.
 */
export function slips(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0]![j] = j
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const swap = a[i - 1] === b[j - 1] ? 0 : 1
      d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + swap)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i]![j] = Math.min(d[i]![j]!, d[i - 2]![j - 2]! + 1)
      }
    }
  }
  return d[a.length]![b.length]!
}

/**
 * The closest of some names, or nothing when none is close. One slip in three
 * letters is allowed, and a word cut short (`stat`) counts as close.
 */
export function nearest(word: string, names: Iterable<string>): string | undefined {
  const typed = word.toLowerCase()
  let best: { name: string; far: number } | undefined
  for (const name of names) {
    const real = name.toLowerCase()
    const far = typed.length > 2 && real.startsWith(typed) ? 0.5 : slips(typed, real)
    const allowed = Math.max(1, Math.floor(Math.max(typed.length, real.length) / 3))
    // Two different one-letter names are not a spelling slip.
    if (far <= allowed && far < Math.max(typed.length, real.length) && (!best || far < best.far)) best = { name, far }
  }
  return best?.name
}

/** Everyday words for a job, and the Git command that does it. */
const MEANT = new Map(Object.entries({
  start: 'init',
  new: 'init',
  create: 'init',
  begin: 'init',
  initialize: 'init',
  setup: 'init',
  save: 'commit',
  record: 'commit',
  snapshot: 'commit',
  send: 'push',
  upload: 'push',
  publish: 'push',
  combine: 'merge',
  join: 'merge',
  compare: 'diff',
  difference: 'diff',
  changes: 'diff',
  history: 'log',
  copy: 'clone',
  download: 'clone',
  unstage: 'restore',
  undo: 'restore',
}))

export const meant = (word: string, commands: readonly string[]): string | undefined =>
  MEANT.get(word.toLowerCase()) ?? nearest(word, commands)
