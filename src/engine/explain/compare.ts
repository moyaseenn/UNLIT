/**
 * Lays what came out beside what was needed and says which pieces match.
 *
 * Every mark covers a stretch of both texts. `missing` has an empty stretch on
 * the got side, at the place where the piece should be, and `extra` has one on
 * the want side. In values the brackets, commas and colons carry no mark.
 */

export interface Mark {
  how: 'same' | 'differ' | 'missing' | 'extra'
  /** [from, to) in `got` */
  got: [number, number]
  /** [from, to) in `want` */
  want: [number, number]
}

export interface Compare {
  kind: 'text' | 'value'
  /** as it counts: spaces at line ends and blank lines at the bottom are already gone */
  got: string
  want: string
  marks: Mark[]
}

/** More cells than this, and the middle of two texts is called different as a whole. */
const MOST_CELLS = 160_000

/** The longest row of equal things in two lists, as pairs of places. */
export function align<T>(a: readonly T[], b: readonly T[], same: (x: T, y: T) => boolean = (x, y) => x === y): [number, number][] {
  let from = 0, back = 0
  while (from < a.length && from < b.length && same(a[from]!, b[from]!)) from++
  while (back < a.length - from && back < b.length - from && same(a[a.length - 1 - back]!, b[b.length - 1 - back]!)) back++
  const n = a.length - from - back, m = b.length - from - back
  const pairs: [number, number][] = Array.from({ length: from }, (_, i) => [i, i])
  if (n && m && n * m <= MOST_CELLS) {
    const w = m + 1, best = new Uint32Array((n + 1) * w)
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) {
      best[i * w + j] = same(a[from + i]!, b[from + j]!) ? best[(i + 1) * w + j + 1]! + 1 : Math.max(best[(i + 1) * w + j]!, best[i * w + j + 1]!)
    }
    for (let i = 0, j = 0; i < n && j < m;) {
      if (same(a[from + i]!, b[from + j]!) && best[i * w + j] === best[(i + 1) * w + j + 1]! + 1) pairs.push([from + i++, from + j++])
      else if (best[(i + 1) * w + j]! >= best[i * w + j + 1]!) i++
      else j++
    }
  }
  for (let i = back; i > 0; i--) pairs.push([a.length - i, b.length - i])
  return pairs
}

/** Calls `alone` for each stretch between two pairs that has something in it, and `pair` for each pair, in order. */
function walk(pairs: [number, number][], n: number, m: number, pair: (i: number, j: number) => void, alone: (i: [number, number], j: [number, number]) => void): void {
  let i = 0, j = 0
  for (const [x, y] of [...pairs, [n, m] as [number, number]]) {
    if (x > i || y > j) alone([i, x], [j, y])
    if (x < n || y < m) pair(x, y)
    i = x + 1
    j = y + 1
  }
}

const how = (got: [number, number], want: [number, number]): Mark['how'] => (got[0] === got[1] ? 'missing' : want[0] === want[1] ? 'extra' : 'differ')

/** Neighbouring marks of one kind become one, so a word is one stretch and not five. */
function joined(marks: Mark[]): Mark[] {
  const out: Mark[] = []
  for (const m of marks) {
    const last = out.at(-1)
    if (last && last.how === m.how && last.got[1] === m.got[0] && last.want[1] === m.want[0]) out[out.length - 1] = { how: m.how, got: [last.got[0], m.got[1]], want: [last.want[0], m.want[1]] }
    else out.push(m)
  }
  return out
}

interface Piece { text: string; at: number }
const pieces = (text: string, at: number, by: RegExp): Piece[] => [...text.matchAll(by)].map(m => ({ text: m[0], at: at + m.index }))
const LINES = /[^\n]*\n|[^\n]+$/g, WORDS = /\d+(?:\.\d+)?|\p{L}+|./gsu, LETTERS = /./gsu

/** Marks for two pieces of text that are not equal: by lines first, then words, then letters. */
function spell(got: string, want: string, g0: number, w0: number, levels: RegExp[]): Mark[] {
  const [level, ...finer] = levels
  if (!got || !want || !level) return [{ how: how([0, got.length], [0, want.length]), got: [g0, g0 + got.length], want: [w0, w0 + want.length] }]
  const a = pieces(got, g0, level), b = pieces(want, w0, level), pairs = align(a, b, (x, y) => x.text === y.text)
  const equal = pairs.reduce((sum, [i]) => sum + a[i]!.text.length, 0)
  // Two words with only a letter or two in common are two words, not one word with mistakes.
  if (level === LETTERS && equal * 2 < Math.max(got.length, want.length)) return spell(got, want, g0, w0, [])
  const at = (row: Piece[], i: number, end: number) => row[i]?.at ?? end
  const out: Mark[] = []
  walk(pairs, a.length, b.length, (i, j) => {
    const x = a[i]!, y = b[j]!
    out.push({ how: 'same', got: [x.at, x.at + x.text.length], want: [y.at, y.at + y.text.length] })
  }, ([i, x], [j, y]) => {
    // Lines that stand across from each other are compared one with one.
    const step = level === LINES ? Math.min(x - i, y - j) : 0
    for (let k = 0; k < step; k++) out.push(...spell(a[i + k]!.text, b[j + k]!.text, a[i + k]!.at, b[j + k]!.at, finer))
    const gf = at(a, i + step, g0 + got.length), gt = at(a, x, g0 + got.length), wf = at(b, j + step, w0 + want.length), wt = at(b, y, w0 + want.length)
    if (gf < gt || wf < wt) out.push(...spell(got.slice(gf - g0, gt - g0), want.slice(wf - w0, wt - w0), gf, wf, step ? [] : finer))
  })
  return out
}

/** The same forgiveness the engines have: spaces at line ends and blank lines at the bottom cannot be seen. */
export function seenText(text: string): string {
  return text.replace(/\r\n/g, '\n').split('\n').map(row => row.replace(/[ \t]+$/, '')).join('\n').replace(/\n+$/, '')
}

export function compareText(got: string, want: string): Compare {
  const a = seenText(got), b = seenText(want)
  return { kind: 'text', got: a, want: b, marks: a === b ? [{ how: 'same', got: [0, a.length], want: [0, b.length] }] : joined(spell(a, b, 0, 0, [LINES, WORDS, LETTERS])) }
}

/** A value as it is written: one thing, or a row of them in brackets. */
interface Written {
  at: [number, number]
  open: string
  items?: Written[]
  /** the text of the key, in a dictionary */
  key?: string
}

/** Reads a value back from its own text. Gives nothing when it is cut off or not a plain value. */
function readValue(text: string): Written | undefined {
  let i = 0
  const space = () => { while (text[i] === ' ' || text[i] === '\n') i++ }
  const one = (): Written | undefined => {
    space()
    const from = i, open = text[i] ?? ''
    if ('[({'.includes(open) && open) {
      const close = { '[': ']', '(': ')', '{': '}' }[open]!
      i++
      const items: Written[] = []
      for (space(); text[i] !== close; space()) {
        if (i >= text.length) return undefined
        const start = i, item = one()
        if (!item) return undefined
        space()
        if (open === '{' && (text[i] === ':' || text[i] === '=')) {
          i++
          const value = one()
          if (!value) return undefined
          items.push({ ...value, key: text.slice(start, item.at[1]) })
        } else items.push(item)
        space()
        if (text[i] === ',') i++
        else if (text[i] !== close) return undefined
      }
      i++
      return { at: [from, i], open, items }
    }
    if (open === '"' || open === "'") {
      for (i++; text[i] !== open; i++) { if (i >= text.length) return undefined; if (text[i] === '\\') i++ }
      return { at: [from, ++i], open }
    }
    while (i < text.length && !',:=])}'.includes(text[i]!)) i++
    return i > from ? { at: [from, i], open: '' } : undefined
  }
  const v = one()
  space()
  return i === text.length ? v : undefined
}

function match(got: string, want: string, a: Written, b: Written, out: Mark[]): void {
  const x = got.slice(...a.at), y = want.slice(...b.at), equal = (p: Written, q: Written) => p.key === q.key && got.slice(...p.at) === want.slice(...q.at)
  if (x === y) { out.push({ how: 'same', got: a.at, want: b.at }); return }
  if (!a.items || !b.items || (a.open === '{') !== (b.open === '{')) {
    if (a.open && a.open === b.open && !a.items) out.push(...spell(x.slice(1, -1), y.slice(1, -1), a.at[0] + 1, b.at[0] + 1, [WORDS, LETTERS]))
    else out.push({ how: 'differ', got: a.at, want: b.at })
    return
  }
  /** `at` is the place on the other side where the thing should be, or would have been */
  const gone = (w: Written, at = a.at[1] - 1) => out.push({ how: 'missing', got: [at, at], want: w.at }), over = (w: Written, at = b.at[1] - 1) => out.push({ how: 'extra', got: w.at, want: [at, at] })
  if (a.open === '{' && [...a.items, ...b.items].some(w => w.key !== undefined)) {
    for (const p of a.items) { const q = b.items.find(q => q.key === p.key); if (q) match(got, want, p, q, out); else over(p) }
    b.items.filter(q => !a.items!.some(p => p.key === q.key)).forEach(q => gone(q))
    return
  }
  const xs = a.items, ys = b.items
  walk(align(xs, ys, equal), xs.length, ys.length, (i, j) => match(got, want, xs[i]!, ys[j]!, out), ([i, x], [j, y]) => {
    const pairs = Math.min(x - i, y - j)
    for (let k = 0; k < pairs; k++) match(got, want, xs[i + k]!, ys[j + k]!, out)
    for (const w of xs.slice(i + pairs, x)) over(w, ys[y]?.at[0])
    for (const w of ys.slice(j + pairs, y)) gone(w, xs[x]?.at[0])
  })
}

export function compareValue(got: string, want: string): Compare {
  const a = readValue(got), b = readValue(want), marks: Mark[] = []
  if (a && b) match(got, want, a, b, marks)
  else if (got === want) marks.push({ how: 'same', got: [0, got.length], want: [0, want.length] })
  else marks.push(...spell(got, want, 0, 0, [WORDS, LETTERS]))
  return { kind: 'value', got, want, marks: joined(marks) }
}
