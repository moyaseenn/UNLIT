/** A page with nothing on it but the engines and the stored puzzles, for verify.mjs to drive. */
import { git } from '../../../src/engine/git'
import { java } from '../../../src/engine/java'
import { python } from '../../../src/engine/python'
import type { Engine, Lang } from '../../../src/engine/types'
import { loadTrack, type Track } from '../../../src/play/puzzles'
import { prove } from '../prove'

const engines: Record<Lang, Engine> = { python, java, git }

const lab = {
  /** Proves one puzzle by its place in the track. */
  async proveAt(track: Track, at: number): Promise<string[]> {
    const puzzle = (await loadTrack(track))[at]
    if (!puzzle) return ['there is no such puzzle']
    return prove(puzzle, engines[puzzle.lang])
  },
}
Object.assign(window, lab)

declare global {
  interface Window extends Readonly<typeof lab> {}
}
