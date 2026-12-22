/**
 * How a player changes a tune the second time round.
 *
 * Nobody in this tradition plays a melody twice the same way: a gap gets filled
 * with the note between, a long note gets a turn, a plain one is struck twice.
 * The tune underneath must stay easy to hum, so only a share of it is touched
 * and phrase endings are left alone.
 */
import type { Dice } from '../random'
import type { Tone } from './notation'

export function dress(tones: readonly Tone[], pulses: number, dice: Dice, amount: number): Tone[] {
  const out: Tone[] = []
  tones.forEach((tone, i) => {
    const next = tones[i + 1]
    const end = tone.at + tone.lasts
    const tied = next !== undefined && next.at - end < 0.01
    const last = !next || !tied
    const strong = tone.at % pulses === 0
    if (last && tone.lasts >= 4 && dice.chance(amount * 0.45)) {
      // A turn around the resting note, once, before it settles.
      out.push(
        { ...tone, lasts: 1.5 },
        { at: tone.at + 1.5, lasts: 0.5, step: tone.step + 1 },
        { at: tone.at + 2, lasts: 0.5, step: tone.step },
        { at: tone.at + 2.5, lasts: 0.5, step: tone.step - 1 },
        { at: tone.at + 3, lasts: tone.lasts - 3, step: tone.step },
      )
    } else if (tied && Math.abs(next.step - tone.step) === 2 && tone.lasts >= 2 && dice.chance(amount * 0.7)) {
      out.push({ ...tone, lasts: tone.lasts - 1 }, { at: end - 1, lasts: 1, step: (tone.step + next.step) / 2 })
    } else if (tied && strong && tone.lasts >= 2 && dice.chance(amount * 0.35)) {
      out.push({ ...tone, lasts: 0.5 }, { at: tone.at + 0.5, lasts: 0.5, step: tone.step + 1 }, { at: tone.at + 1, lasts: tone.lasts - 1, step: tone.step })
    } else if (tied && tone.lasts === 2 && dice.chance(amount * 0.4)) {
      out.push({ ...tone, lasts: 1 }, { at: tone.at + 1, lasts: 1, step: tone.step })
    } else if (!tone.slide && tone.lasts >= 2 && i > 0 && tone.step > tones[i - 1]!.step && dice.chance(amount * 0.3)) {
      out.push({ ...tone, slide: true })
    } else out.push(tone)
  })
  return out
}

/** Only the bones: what falls on the strong pulses, held until the next one. */
export function bones(tones: readonly Tone[], meter: readonly number[]): Tone[] {
  const pulses = meter.reduce((a, b) => a + b)
  const starts = new Set<number>()
  meter.reduce((at, group) => (starts.add(at), at + group), 0)
  const kept = tones.filter(t => starts.has(t.at % pulses))
  return kept.map((t, i) => {
    const next = kept[i + 1]
    const end = next ? next.at : t.at + t.lasts
    return { ...t, lasts: Math.min(end - t.at, pulses) }
  })
}

/**
 * A reply that fits a silence: it picks up what the tune just said, or leans
 * towards what it is about to say.
 */
export type Manner = 'echo' | 'run' | 'turn'

export function reply(before: readonly Tone[], next: Tone | undefined, from: number, room: number, manner: Manner): Tone[] {
  const said = before.slice(-4)
  const end = said.at(-1)
  if (!end || room < 1.5) return []
  if (manner === 'run' && next) {
    // Walk up or down the scale so that the next step would be the tune's own note.
    const count = Math.min(4, Math.floor(room * 2))
    const from2 = next.at - count * 0.5
    const way = next.step > end.step ? -1 : 1
    return Array.from({ length: count }, (_, i) => ({ at: from2 + i * 0.5, lasts: 0.5, step: next.step + way * (count - i) }))
  }
  if (manner === 'turn') {
    const s = end.step
    const shape = room >= 3 ? [[0, 0.5, s + 1], [0.5, 0.5, s], [1, 0.5, s - 1], [1.5, room - 1.5, s]] : [[0, 0.5, s + 1], [0.5, room - 0.5, s]]
    return shape.map(([at, lasts, step]) => ({ at: from + at!, lasts: lasts!, step: step! }))
  }
  // The last few notes again, twice as quick, ending on the same one.
  const count = Math.min(said.length, Math.floor(room * 2) - 1)
  const picked = said.slice(said.length - count)
  return picked.map((t, i) => ({ at: from + i * 0.5, lasts: i === picked.length - 1 ? Math.max(0.5, room - i * 0.5) : 0.5, step: t.step }))
}
