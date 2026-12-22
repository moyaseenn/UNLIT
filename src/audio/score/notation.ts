/**
 * How tunes are written down here.
 *
 *   1 2 3:2 5:3 - | 6 5 4:2 5:3 -
 *
 * Numbers are steps of the scale. 8 and 9 are the first two an octave up, a
 * comma after a number puts it an octave down. `:3` holds it for three pulses,
 * a dash is silence, a bar line ends a bar. `/3` slides into the note.
 */
export interface Tone {
  /** pulses from the start of the phrase */
  at: number
  lasts: number
  /** 0 is the first note of the scale */
  step: number
  slide?: boolean
}

export function read(text: string, pulses: number): Tone[] {
  const tones: Tone[] = []
  text.split('|').forEach((bar, b) => {
    let at = 0
    for (const word of bar.trim().split(/\s+/)) {
      const m = /^(-|(\/?)([1-9])(,?))(?::([\d.]+))?$/.exec(word)
      if (!m) throw new Error(`cannot read "${word}" in "${text}"`)
      const lasts = m[5] ? Number(m[5]) : 1
      if (m[1] !== '-') tones.push({ at: b * pulses + at, lasts, step: Number(m[3]) - 1 - (m[4] ? 7 : 0), ...(m[2] ? { slide: true } : {}) })
      at += lasts
    }
    if (Math.abs(at - pulses) > 1e-6) throw new Error(`bar ${b + 1} of "${text}" has ${at} pulses, not ${pulses}`)
  })
  return tones
}

export const barsIn = (text: string): number => text.split('|').length

/** Back to the way it is written, for reading a finished piece on paper. */
export function write(step: number): string {
  if (step < -7) return `${step + 15},,`
  if (step < 0) return `${step + 8},`
  if (step < 9) return `${step + 1}`
  return step < 14 ? `${step - 6}'` : `${step - 13}"`
}
