/**
 * Two words on one wall. Both players write every floor themselves, and where their words differ both hang there, each on
 * the paper of a coat: one town, the same on both screens, and the same letters to stand on.
 *
 * Both laptops have to end up with the very same sign, whoever tells the other first. So what comes out doesn't depend on
 * the order, and putting the same two together again changes nothing.
 */
import type { Cell, Shape } from '../world/shape'

export type Coat = 'red' | 'blue'
export const other = (c: Coat): Coat => (c === 'red' ? 'blue' : 'red')

interface Part { coat: Coat | undefined; rows: Cell[][] }

/** Up to so many rows it's one under the other, and everybody has rows of their own. With more of them it's whatever makes the bigger letters. */
const FEW = 6, GAP = 2
/** The narrowest wall there is, the one of a roof, in metres. On any other one the letters get bigger, so this one decides, and it decides the same on both screens. */
const WALL = { wide: 4.2, high: 3.6 }
/** how wide a letter gets there, and how narrow it may be */
const letter = (rows: number, cols: number): number => Math.min(WALL.wide / Math.max(1, cols), (WALL.high / (rows + 1)) * 0.74), LEAST = 0.13

const bare = (c: Cell): Cell => { const { coat: _, ...rest } = c; return rest }
const words = (rows: Cell[][]): string => rows.map(r => r.map(c => c.text).join('').trimEnd()).join('\n')
const wide = (rows: Cell[][]): number => Math.max(0, ...rows.map(r => r.length))

/** Who wrote what. One part when it's one word, or when nobody has written another one yet. */
function parts(s: Shape): Part[] {
  const coats = [...new Set(s.rows.flat().map(c => c.coat))].filter(c => c !== undefined)
  if (coats.length < 2) return [{ coat: coats[0], rows: s.rows.map(r => r.map(bare)) }]
  return (['red', 'blue'] as const).map(coat => {
    const rows = s.rows.map(r => ({ any: r.some(c => c.coat === coat), cells: r.filter(c => c.coat === coat).map(bare) }))
    const from = rows.findIndex(r => r.any), to = rows.findLastIndex(r => r.any)
    return { coat, rows: rows.slice(from, to + 1).map(r => trim(r.cells)) }
  })
}
const trim = (r: Cell[]): Cell[] => { let n = r.length; while (n && r[n - 1]!.text === ' ') n--; return r.slice(0, n) }

function hung(red: Cell[][], blue: Cell[][]): Shape {
  const wear = (r: Cell[], coat: Coat): Cell[] => (r.length ? r : [{ text: ' ' }]).map(c => ({ ...c, coat }))
  const room = wide(red) + GAP, rows = red.length + blue.length, under = letter(rows, Math.max(wide(red), wide(blue))), beside = letter(Math.max(red.length, blue.length), room + wide(blue))
  // Side by side two secrets of a whole line each run into one another, and on a roof they had to be broken in the middle. So that's only for short words with many lines
  if (rows <= FEW || (under >= beside && under >= LEAST)) return { kind: 'text', rows: [...red.map(r => wear(r, 'red')), ...blue.map(r => wear(r, 'blue'))] }
  // no room for both: the one in red stays up, on both screens
  if (beside < LEAST) return { kind: 'text', rows: red }
  return {
    kind: 'text',
    rows: Array.from({ length: Math.max(red.length, blue.length) }, (_, i) => {
      const left = red[i] ?? [], pad: Cell[] = Array.from({ length: room - left.length }, () => ({ text: ' ' }))
      return [...wear([...left, ...pad], 'red'), ...(blue[i] ? wear(blue[i]!, 'blue') : [])]
    }),
  }
}

/** The same sign says the same here, however it was put together. */
export const sig = (s: Shape | null | undefined): string => (s ? s.kind + s.rows.map(r => r.map(c => `${c.coat?.[0] ?? ''}${c.off ? '-' : ''}${c.text}${c.tag ?? ''}`).join('\u0001')).join('\u0002') : '')

/** What hangs here and what hangs there, together. mine: the coat of whoever `here` belongs to, for two who both wrote alone until now. */
export function both(here: Shape | null, there: Shape | null, mine: Coat): Shape | null {
  if (!here || !there) return here ?? there
  if (sig(here) === sig(there)) return here
  // numbers and grids are the same for everybody. If they aren't, both take the same one of the two
  if (here.kind !== 'text' || there.kind !== 'text') return sig(here) < sig(there) ? here : there
  const a = parts(here), b = parts(there)
  if (a.length === 2 || b.length === 2) return a.length === b.length ? (sig(here) < sig(there) ? here : there) : a.length === 2 ? here : there
  if (words(a[0]!.rows) === words(b[0]!.rows)) return { kind: 'text', rows: a[0]!.rows }
  return mine === 'red' ? hung(a[0]!.rows, b[0]!.rows) : hung(b[0]!.rows, a[0]!.rows)
}
