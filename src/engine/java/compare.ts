/**
 * Is what the program printed what the sign needed? The same rule for every
 * language: text is compared the way a person reads a screen.
 *
 * A space at the end of a line and empty lines at the very end cannot be seen, so
 * they are forgiven. Everything a person can see stays exact. A printed decimal may
 * differ by float noise, and only when noise is what was printed (12 digits or more):
 * 0.30000000000000004 is 0.3, but 3.5 is not 3.50 and 0.33 is not 0.333.
 */
const NUMBER = /\d+(?:\.\d+)?(?:[eE][-+]?\d+)?/g
const decimal = (t: string): boolean => /[.eE]/.test(t)
const digits = (t: string): number => t.replace(/[eE].*$/, '').replace('.', '').replace(/^0+/, '').length

/** The lines a person would see. */
function seen(text: string): string[] {
  const rows = text.split('\n').map(row => row.replace(/[ \t]+$/, ''))
  while (rows.at(-1) === '') rows.pop()
  return rows
}

function sameNumber(got: string, want: string): boolean {
  if (got === want) return true
  if (!decimal(got) || digits(got) < 12 || !decimal(want)) return false
  const [g, w] = [Number(got), Number(want)]
  if (Number.isInteger(g) && Number.isInteger(w)) return g === w
  return Number.isFinite(g) && Math.abs(g - w) <= Math.max(1, Math.abs(w)) * 1e-6
}

function sameLine(got: string, want: string): boolean {
  if (got === want) return true
  const [g, w] = [got.split(NUMBER), want.split(NUMBER)]
  if (g.length !== w.length || g.some((part, i) => part !== w[i])) return false
  const [gn, wn] = [got.match(NUMBER) ?? [], want.match(NUMBER) ?? []]
  return gn.every((t, i) => sameNumber(t, wn[i] ?? ''))
}

export function sameScreen(got: string, want: string): boolean {
  const [g, w] = [seen(got), seen(want)]
  return g.length === w.length && g.every((row, i) => sameLine(row, w[i] ?? ''))
}
