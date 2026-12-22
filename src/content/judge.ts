/** Small words for writing what a wish tests. See builds/quay.ts for how they read. */
import type { Check, Json } from '../engine/types'
import type { Broken, Night, Ran, Run, Test } from './build'
import type { Ride } from './town'

type Values = Record<string, Json>

/** Every combination of these values, the first name turning slowest. */
export function nights<T extends Values>(all: { [K in keyof T]: T[K][] }): T[] {
  return Object.entries(all).reduce<Values[]>((list, [name, options]) => list.flatMap(v => (options as Json[]).map(o => ({ ...v, [name]: o }))), [{}]) as T[]
}

/** The first night where `look` finds something wrong. */
export async function each<T extends Values>(run: Run, list: T[], look: (ran: Ran, v: T) => string | null | undefined | false): Promise<Broken | null> {
  for (const values of list) {
    const says = look(await run({ values }), values)
    if (says) return { night: { values }, says }
  }
  return null
}

/**
 * Nights of one kind get the same answer, nights of different kinds different
 * ones. That's how a program can be right without anybody saying which words.
 */
export async function kinds<T extends Values>(
  run: Run,
  list: T[],
  o: {
    /** which kind of night this is, said the way a person would: "a mood of 6 to 11" */
    kind(v: T): string
    /** what to look at: a line, or a part of one */
    part(ran: Ran): string | undefined
    /** the same kind and another answer */
    apart(a: T, b: T): string
    /** two kinds and one answer */
    alike(a: T, b: T): string
    /** nothing there at all */
    empty: string
  },
): Promise<Broken | null> {
  const seen = new Map<string, { text: string; v: T }>()
  for (const v of list) {
    const night: Night = { values: v }
    const text = o.part(await run(night))
    if (!text?.trim()) return { night, says: o.empty }
    const kind = o.kind(v)
    const before = seen.get(kind)
    if (before && before.text !== text) return { night, says: o.apart(before.v, v) }
    if (before) continue
    for (const other of seen.values()) if (other.text === text) return { night, says: o.alike(other.v, v) }
    seen.set(kind, { text, v })
  }
  return null
}

/** Is this number in the line, as a number of its own? 3 is not in 13. */
export const says = (line: string | undefined, n: Json): boolean => (line ?? '').match(/-?\d+(?:\.\d+)?/g)?.some(x => Number(x) === Number(n)) ?? false

/** Every hook hangs where it should when the program is done, on every night of the job. */
export const hooks = (checks: Check[], ride: Ride): Test => async run => {
  for (const [i, c] of checks.entries()) {
    const night: Night = { setup: c.setup ?? '' }
    const { names } = await run(night)
    for (const [name, at] of Object.entries(ride.ends[i] ?? {})) {
      const end = names[name]?.at(-1)
      if (end === undefined) return { night, says: `Nobody hung up a \`${name}\`, so there is no hook.` }
      if (typeof end !== 'number') return { night, says: `\`${name}\` is not a number. A hook needs a height.` }
      if (end !== at) return { night, says: `\`${name}\` hangs at ${end}. The load is at ${at}.` }
    }
  }
  return null
}

/** Both tests, one after the other. */
export const both = (a: Test, b: Test): Test => async (run, code, at) => (await a(run, code, at)) ?? (await b(run, code, at))
