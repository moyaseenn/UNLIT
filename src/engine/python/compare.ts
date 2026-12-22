/**
 * How the game decides that a Python answer is right.
 *
 * Numbers, everywhere: whole numbers match exactly, decimals may differ by the
 * noise every language has (0.1 + 0.2 is not quite 0.3).
 *
 * Returned values: lists and dictionaries item by item, text exactly.
 *
 * The screen is compared the way a person reads it. Spaces at the end of a line
 * and blank lines at the bottom cannot be seen, so they are forgiven. All that
 * can be seen stays exact: spaces at the start of a line, capital letters, blank
 * lines in the middle. A printed decimal gets the number rule only when the
 * program printed noise (12 or more digits): 0.30000000000000004 passes for 0.3,
 * but 3.50 for 3.5 or 4.0 for 4 is a choice the player made, and stays wrong.
 */
import type { Json } from '../types'

function sameNumber(got: number, want: number): boolean {
  if (got === want) return true
  if (Number.isInteger(got) && Number.isInteger(want)) return false
  return Number.isFinite(got) && Math.abs(got - want) <= Math.max(1, Math.abs(want)) * 1e-6
}

export function sameValue(got: Json | undefined, want: Json | undefined): boolean {
  if (got === undefined || want === undefined) return false
  if (typeof got === 'number' && typeof want === 'number') return sameNumber(got, want)
  if (got === null || want === null || typeof got !== 'object' || typeof want !== 'object') return got === want
  if (Array.isArray(got) !== Array.isArray(want)) return false
  const a = got as Record<string, Json>, b = want as Record<string, Json>
  const keys = Object.keys(b)
  return Object.keys(a).length === keys.length && keys.every(key => Object.hasOwn(a, key) && sameValue(a[key], b[key]))
}

/** The rows a person sees. */
function seen(text: string): string[] {
  const rows = text.split('\n').map(row => row.replace(/[ \t]+$/, ''))
  while (rows.length && rows.at(-1) === '') rows.pop()
  return rows
}

const NUMBER = /\d+(?:\.\d+)?(?:[eE][-+]?\d+)?/g
const isDecimal = (text: string) => /[.eE]/.test(text)
const isNoisy = (text: string) =>
  isDecimal(text) && text.replace(/[eE].*$/, '').replace('.', '').replace(/^0+/, '').length >= 12

function sameRow(got: string, want: string): boolean {
  if (got === want) return true
  const words = want.split(NUMBER)
  if (got.split(NUMBER).join('\0') !== words.join('\0')) return false
  const numbers = want.match(NUMBER) ?? []
  return (got.match(NUMBER) ?? []).every((text, i) => {
    const goal = numbers[i] ?? ''
    return text === goal || (isNoisy(text) && isDecimal(goal) && sameNumber(Number(text), Number(goal)))
  })
}

export function sameScreen(got: string, want: string): boolean {
  const rows = seen(got), goal = seen(want)
  return rows.length === goal.length && rows.every((row, i) => sameRow(row, goal[i] ?? ''))
}
