/** What typing sounds like: one small wooden tile for every letter, set down in the same picture in which the letter appears. */
import type { ChangeSet } from '@codemirror/state'
import { noise } from '../audio/noise'

export function typed(changes: ChangeSet): void {
  let put = '', gone = 0
  changes.iterChanges((a, b, _from, _to, text) => { gone += b - a; put += text.toString() })
  const word = put.trim()
  if (word.length > 4) noise('page') // nobody types that much at once: it was pasted
  else if (word) noise('key', { key: word[0]! })
  else if (put.includes('\n')) noise('enter')
  else if (put) noise('space')
  else if (gone) noise('erase')
}
