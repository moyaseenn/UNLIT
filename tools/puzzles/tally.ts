/** How many puzzles of each kind every lesson has, and where that is fewer than were asked for. */

const KINDS = ['g', 'm', 'o', 'h', 's'] as const
type Kind = (typeof KINDS)[number]
/** guess, mend, order, hunt. Step puzzles come by themselves where a program has something to follow. */
const ASKED: Record<Kind, number> = { g: 6, m: 6, o: 4, h: 4, s: 0 }

const words = (n: Record<Kind, number>) => KINDS.map(k => `${k}${n[k]}`.padEnd(6)).join('')
const none = (): Record<Kind, number> => ({ g: 0, m: 0, o: 0, h: 0, s: 0 })

/** One line for each lesson that has too few, or for every lesson, and one for the whole set. */
export function shelf(lessons: readonly string[], puzzles: readonly { lesson: string; kind: Kind }[], every: boolean): string[] {
  const all = none()
  const counts = new Map(lessons.map(id => [id, none()]))
  for (const { lesson, kind } of puzzles) {
    counts.get(lesson)![kind]++
    all[kind]++
  }
  const out: string[] = []
  for (const [id, n] of counts) {
    const short = KINDS.filter(k => n[k] < ASKED[k])
    if (every || short.length) out.push(`${id.padEnd(22)}${words(n)}${short.length ? `fewer than asked: ${short.join(' ')}` : ''}`.trimEnd())
  }
  return [...out, `${`${lessons.length} lessons`.padEnd(22)}${words(all)}${puzzles.length} puzzles`]
}
