/**
 * Small checks for data from the other laptop, to put together like bricks:
 *
 *   const hit = shape({ target: text(20), power: num(0, 100) })
 *   link.on('hit', ({ target, power }, from) => ..., hit)
 *
 * A check answers with the value, now of a known type, or with undefined. JSON has
 * no undefined, so it cannot be confused with anything that was really sent.
 */
export type Check<T> = (raw: unknown) => T | undefined

export const num = (low = -Number.MAX_VALUE, high = Number.MAX_VALUE): Check<number> =>
  raw => (typeof raw === 'number' && raw >= low && raw <= high ? raw : undefined)

export const whole = (low: number, high: number): Check<number> =>
  raw => (Number.isSafeInteger(raw) && (raw as number) >= low && (raw as number) <= high ? raw as number : undefined)

/** Raw text: for textContent or the editor, never for innerHTML. */
export const text = (most: number): Check<string> =>
  raw => (typeof raw === 'string' && raw.length <= most ? raw : undefined)

export const yesNo: Check<boolean> = raw => (typeof raw === 'boolean' ? raw : undefined)

/** Whatever JSON can hold. The size is already limited by the link. */
export const anything: Check<unknown> = raw => raw

/** All of them right, or the whole list is refused. */
export const list = <T>(item: Check<T>, most: number): Check<T[]> => raw => {
  if (!Array.isArray(raw) || raw.length > most) return undefined
  const out: T[] = []
  for (const one of raw) {
    const value = item(one)
    if (value === undefined) return undefined
    out.push(value)
  }
  return out
}

/** Exactly these fields; others that came along are left behind. */
export const shape = <T extends object>(fields: { [K in keyof T]: Check<T[K]> }): Check<T> => raw => {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return undefined
  const out = {} as T
  for (const key of Object.keys(fields) as (keyof T)[]) {
    const value = fields[key]((raw as T)[key])
    if (value === undefined) return undefined
    out[key] = value
  }
  return out
}
