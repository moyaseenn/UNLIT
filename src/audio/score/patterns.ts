/**
 * Reads the small written patterns a rhythm section plays from.
 */
import type { SkinVoice } from '../forge'
import type { Role } from './bands'

export interface Stroke {
  /** pulses from the start of the bar */
  at: number
  skin: SkinVoice
  loud: number
}

const strokes: Record<string, readonly [SkinVoice, number]> = {
  D: ['doum', 1], d: ['doum', 0.55], T: ['tek', 0.9], t: ['tek', 0.5], k: ['ka', 0.5], s: ['slap', 0.8],
  r: ['riq', 0.5], R: ['riq', 0.9], z: ['zill', 0.7], x: ['tick', 0.8], X: ['tock', 0.7], c: ['clank', 0.55], h: ['steam', 0.7],
}

/** An island that changes its walk writes a pattern for each, divided by a bar line; the length says which is which. */
const fitting = (pattern: string, length: (part: string) => number, pulses: number): string =>
  pattern.split('|').find(p => length(p) === pulses) ?? pattern.split('|')[0]!

const drumCache = new Map<string, readonly Stroke[]>()

export function beats(pattern: string, pulses: number, role: Role): readonly Stroke[] {
  const id = `${role}/${pulses}/${pattern}`
  const known = drumCache.get(id)
  if (known) return known
  const text = fitting(pattern, p => p.length / 2, pulses)
  const out: Stroke[] = []
  ;[...text].forEach((c, i) => {
    const found = strokes[c]
    if (!found) return
    // The heartbeat is the wide frame drum, whatever the hands are playing.
    const skin = role === 'heart' ? (found[0] === 'doum' ? 'frame' : 'frameEdge') : found[0]
    out.push({ at: i / 2, skin, loud: found[1] })
  })
  drumCache.set(id, out)
  return out
}

export interface ChordNote {
  at: number
  lasts: number
  /** steps above the root of the chord, or null to walk to the next chord */
  up: number | null
}

/** 1 root, 2 third, 3 fifth, 4 octave, 5 the third above that, 6 the fifth above that. */
export const chordSteps = [0, 2, 4, 7, 9, 11] as const

const chordCache = new Map<string, readonly ChordNote[]>()

const lengthOf = (text: string) => text.trim().split(/\s+/).reduce((sum, w) => sum + Number(w.split(':')[1] ?? 1), 0)

export function chordNotes(pattern: string, pulses: number): readonly ChordNote[] {
  const id = `${pulses}/${pattern}`
  const known = chordCache.get(id)
  if (known) return known
  const out: ChordNote[] = []
  let at = 0
  for (const word of fitting(pattern, lengthOf, pulses).trim().split(/\s+/)) {
    const [what, long] = word.split(':') as [string, string | undefined]
    const lasts = long ? Number(long) : 1
    if (what !== '-') out.push({ at, lasts, up: what === 'w' ? null : chordSteps[Number(what) - 1]! })
    at += lasts
  }
  chordCache.set(id, out)
  return out
}
