/**
 * The mistakes a job knows by heart: whole programs (`wrong`), and what people
 * type into the gaps of its frame (`fills`), put into the frame here.
 */
import type { Job } from './town'

const GAP = /«[^«»]*»/
const plain = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** What the answer has in the gaps of the frame, or nothing when no answer fits into it. */
export function inTheGaps(job: Pick<Job, 'frame' | 'answers'>): string[] | undefined {
  if (!job.frame) return undefined
  const like = new RegExp(`^${job.frame.split(GAP).map(plain).join('([^\\n]*?)')}$`)
  return job.answers.map(a => like.exec(a)).find(Boolean)?.slice(1)
}

/** The frame with these in its gaps. An empty one stays what the answer has there. */
export function filled(job: Pick<Job, 'frame' | 'answers'>, gaps: readonly string[]): string | undefined {
  const right = inTheGaps(job)
  return right && job.frame!.split(GAP).map((text, i) => text + (i < right.length ? gaps[i] || right[i]! : '')).join('')
}

export function mistakes(job: Pick<Job, 'frame' | 'answers' | 'wrong' | 'fills'>): { code: string; slip: string }[] {
  return [...(job.wrong ?? []), ...(job.fills ?? []).map(([gaps, slip]) => ({ code: filled(job, gaps) ?? '', slip }))]
}
