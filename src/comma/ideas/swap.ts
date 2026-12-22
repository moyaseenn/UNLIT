/** Writes a slip as one small change of the right program, so that nobody copies the rest of it by hand. */
export function swap(code: string, from: string, to: string): string {
  if (!code.includes(from)) throw new Error(`"${from}" does not stand in the program:\n${code}`)
  return code.replace(from, () => to)
}
