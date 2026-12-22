/**
 * Days as a person counts them: by the calendar on the wall, not by 24 hours.
 * A light won at 11 at night belongs to that evening, and one minute after
 * midnight is the next day, also in the two nights a year when the clocks change.
 */

/** The number of a local calendar day. It goes up by exactly one at each local midnight. */
export function dayOf(ms: number): number {
  const d = new Date(ms)
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000)
}

/**
 * The day something in the past happened. A date ahead of now was written while
 * a laptop's clock was wrong. A little ahead counts as today. More than a day
 * ahead counts as long ago, so nobody has to wait until a year that a broken
 * clock made up.
 */
export const pastDay = (ms: number, now: number): number => (ms > now + 86_400_000 ? 0 : Math.min(dayOf(ms), dayOf(now)))
