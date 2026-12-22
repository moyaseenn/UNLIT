/**
 * What can be said when no single slip was proved: how the thing that came out
 * differs from the thing that was needed.
 *
 * Every sentence here is a fact about the two values, the lines that ran or the
 * nights that failed. A species with a cause in it is only named when the facts
 * leave no other reading, or when every failed night shows the same pattern.
 */
import type { Check, CheckResult, Json } from '../types'
import { align, seenText } from './compare'
import { calledIn, follow, given, printedAt, split, type Given } from './evidence'
import { bare, finding, firstRow, isList, isNumber, needs, noText, quoted, texts, tonight, written, type Look, type Rule } from './look'
import { listen, type Heard } from './heard'
import type { Rehearsal } from './mini/slips'
import { plural, printed, rowsOf, short, tall, tick, type Case, type Finding, type Ways } from './say'
import { told, turned } from './traced'

/** a minus belongs to the number only when nothing it could be taken away from stands before it */
const NUMBER = /(?:(?<![\w)\]])-)?\d+(?:\.\d+)?/g
const places = (text: string): number => (text.split('.')[1] ?? '').length
const counts = (xs: string[]): Map<string, number> => { const m = new Map<string, number>(); for (const x of xs) m.set(x, (m.get(x) ?? 0) + 1); return m }
const sameThings = (a: string[], b: string[]): boolean => { if (a.length !== b.length) return false; const m = counts(a); return b.every(x => { const n = m.get(x) ?? 0; m.set(x, n - 1); return n > 0 }) }

// Nothing at all ------------------------------------------------------------------

const PRINT = { python: /(?<![\w.])print\s*\(/, java: /\bSystem\s*\.\s*out\s*\.\s*print/, git: /(?!)/ }
const printLine = (c: Case): number => rowsOf(c.code).findIndex(r => PRINT[c.lang].test(r.replace(/#.*|\/\/.*/, ''))) + 1

const blank: Rule = k => {
  const { c, walk } = k
  if (c.value || k.got.trim() || !k.want.trim()) return undefined
  const line = printLine(c), word = c.lang === 'java' ? 'System.out.println' : 'print'
  if (c.bad.gotText.trim() === '' && c.bad.gotText !== '') return finding(k, 'blank-sign', `Only empty space was printed. ${needs(k, printed(k.w[0]!))}`, 'Empty quotes print an empty line.')
  if (!line) return finding(k, 'blank-sign', `I ran every line, and none of them has a \`${word}\`. So the sign stays dark.`, `Only \`${word}\` puts something on the sign.`)
  if (walk.whole && !walk.ran.has(line)) return finding(k, 'blank-sign', `The \`${word}\` is on line ${line}, and tonight I never got to line ${line}.`, 'A line under an `if` waits for a yes. A line in a function waits for a call.', { line })
  return finding(k, 'blank-sign', `Nothing was printed tonight. ${needs(k, printed(k.w[0]!))}`, 'Follow tonight\'s values down the lines and see where they pass the print.', { line })
}

/** The first line of the function that the night calls, down to its last. */
function body(c: Case, from: number): string[] {
  const rows = rowsOf(c.code), indent = rows[from - 1]!.search(/\S/), end = rows.findIndex((r, i) => i >= from && r.trim() && r.search(/\S/) <= indent && !/^\s*[)}]/.test(r))
  return rows.slice(from - 1, end < 0 ? undefined : end)
}

/** The call came back with nothing in hand. */
const empty: Rule = k => {
  const { c, walk } = k, { bad } = c
  if (!c.value || !/^(None|null)$/.test(bad.gotText) || /^(None|null)$/.test(bad.wantText)) return undefined
  const call = calledIn(c), rows = call ? body(c, call.line) : [], gives = rows.findIndex(r => /(?<![\w.])return\s+[^\s;#]/.test(noText(r))), prints = rows.findIndex(r => PRINT[c.lang].test(noText(r)))
  const at = call && prints >= 0 ? call.line + prints : undefined, name = call ? tick(call.name) : 'the function'
  if (at && gives < 0) return finding(k, 'shouter', [bad.printed?.trim() ? `Line ${at} prints ${tick(short(bad.printed.trim()))}. Nothing is given back, so the call got \`None\`.` : undefined, `${tall(name)} prints and gives nothing back. So the call got \`None\`.`], '`print` lights the sign. `return` puts the value in the hand of whoever called.', { line: at, fix: 'def twice(n):\n    return n * 2' })
  if (call && gives < 0) return finding(k, 'dead-end', `There is no \`return\` with a value in ${name}. So the call got \`None\`.`, 'Whatever a function works out is gone at its end, unless `return` hands it over.', { line: walk.left?.line ?? call.line, fix: 'def twice(n):\n    return n * 2' })
  if (walk.left && walk.left.gave === 'None') {
    const l = walk.left.line, row = noText(rowsOf(c.code)[l - 1] ?? '')
    if (/^\s*return\b/.test(row)) return finding(k, 'dead-end', `Line ${l} gave back \`None\`. ${needs(k, tick(short(bad.wantText)))}`, 'A `return` hands over what stands behind it, and with nothing there it hands over `None`.', { line: l })
    return finding(k, 'dead-end', `Tonight line ${l} was the last one I ran in ${name}. No \`return\` came, so the call got \`None\`.`, 'Walk every road through the function, and see that each one ends in a `return`.', { line: l })
  }
  return undefined
}

// Another kind of value -----------------------------------------------------------

type Kind = 'text' | 'number' | 'decimal' | 'yes or no' | 'list' | 'tuple' | 'dictionary' | 'set' | 'nothing' | 'thing'
const A: Record<Kind, string> = { text: 'a text', number: 'a number', decimal: 'a decimal', 'yes or no': 'a yes or no', list: 'a list', tuple: 'a tuple', dictionary: 'a dictionary', set: 'a set', nothing: 'nothing', thing: 'something else' }
function kindOf(text: string): Kind {
  if (quoted(text)) return 'text'
  if (isNumber(text)) return /[.e]/.test(text) ? 'decimal' : 'number'
  if (/^(True|False|true|false)$/.test(text)) return 'yes or no'
  if (/^(None|null)$/.test(text)) return 'nothing'
  if (text.startsWith('[')) return 'list'
  if (text.startsWith('(')) return 'tuple'
  if (text.startsWith('{')) return /^\{\}$|^\{(?:[^'":]|'[^']*'|"[^"]*")*:/.test(text) ? 'dictionary' : 'set'
  return 'thing'
}
const isNumeric = (kind: Kind): boolean => kind === 'number' || kind === 'decimal'

const otherKind: Rule = k => {
  if (!k.c.value) return undefined
  const { gotText: got, wantText: want } = k.c.bad, a = kindOf(got), b = kindOf(want), G = tick(short(got)), W = tick(short(want))
  if (a === b || a === 'nothing' || (isNumeric(a) && isNumeric(b))) return undefined
  const say: Ways = [`${k.came()} ${G}. That is ${A[a]}, and ${A[b]} was needed, ${W}.`, `${k.came()} ${A[a]}, ${G}. ${tall(A[b])} was needed.`, `The call gave ${A[a]}, and ${A[b]} was needed.`]
  if ((a === 'text' && isNumeric(b)) || (isNumeric(a) && b === 'text')) return finding(k, bare(got) === bare(want) ? 'paper-number' : 'wrong-jar', say, a === 'text' ? 'Quotes around digits make a text. `int()` turns it into a number.' : '`str()` turns a number into a text.')
  if (b === 'list' && want === `[${got}]`) return finding(k, 'wrong-jar', [`${k.came()} ${G}, the thing itself. It was needed in a list, ${W}.`, 'The call gave the thing itself. It was needed in a list.'], 'Square brackets around one thing make a list with one thing in it.', { fix: 'return [word]' })
  if (a === 'list' && got === `[${want}]`) return finding(k, 'wrong-jar', [`${k.came()} ${G}, a list with one thing in it. The thing itself was needed.`, 'The call gave a list with one thing in it. The thing itself was needed.'], '`[0]` takes the first thing out of a list.', { fix: 'row = ["Ana"]\nrow[0]   # "Ana"' })
  if (b === 'nothing') return finding(k, 'forgotten-corner', [`${k.came()} ${G}. Tonight there is nothing to give, and \`None\` was needed.`, 'Tonight there is nothing to give, and `None` was needed.'], '`None` is the value for nothing here. Give it back on the nights that have no answer.')
  return finding(k, 'wrong-jar', say, 'A list has square brackets, a tuple round ones, and a text has quotes. Each is a kind of its own.')
}

/** A list was wanted, and there is a tuple somewhere in it. */
const roundBrackets: Rule = k => {
  const { bad, task } = k.c
  if (!k.c.value || !task.list || !/[([]\s*\(|,\s*\(|^\(|:\s*\(/.test(bad.gotText) || bad.gotText.replace(/[()]/g, '') === '') return undefined
  return bad.gotText.startsWith('(') ? undefined : finding(k, 'wrong-jar', [`${k.came()} ${tick(short(bad.gotText))}. There are tuples inside, and lists were needed.`, 'There are tuples inside, and lists were needed.'], 'Round brackets make a tuple. Square brackets make a list.')
}

// Text against text ---------------------------------------------------------------

/** Where two rows part, as pieces: what came out, what was needed, and what stands before. */
function part(got: string, want: string): { got: string; want: string; before: string; after: string; col: number } {
  let a = 0, b = 0
  while (a < got.length && a < want.length && got[a] === want[a]) a++
  while (b < got.length - a && b < want.length - a && got.at(-1 - b) === want.at(-1 - b)) b++
  // Whole words and numbers, never half of one.
  const inWord = (s: string, i: number) => i > 0 && i < s.length && /[\p{L}\d]/u.test(s[i]!) && /[\p{L}\d]/u.test(s[i - 1]!)
  while (a && (inWord(got, a) || inWord(want, a))) a--
  while (b && (inWord(got, got.length - b) || inWord(want, want.length - b))) b--
  return { got: got.slice(a, got.length - b), want: want.slice(a, want.length - b), before: got.slice(0, a), after: b ? got.slice(-b) : '', col: a }
}

const capitals: Rule = k => {
  if (!texts(k) || k.got.toLowerCase() !== k.want.toLowerCase()) return undefined
  const i = firstRow(k), p = part(k.g[i]!, k.w[i]!)
  return finding(k, 'tall-letter', [`${k.came(i, p.col)} ${tick(short(p.got))}. ${needs(k, tick(short(p.want)))} Only the capitals differ.`], 'To me a capital and a small letter are two different letters.', { row: i, col: p.col })
}

const spaces: Rule = k => {
  const flat = (s: string) => s.replace(/[ \t]+/g, '')
  if (!texts(k) || k.g.length !== k.w.length || flat(k.got) !== flat(k.want)) return undefined
  const i = firstRow(k), g = k.g[i]!, w = k.w[i]!
  let a = 0
  while (g[a] === w[a]) a++
  const extra = g[a] === ' ', near = (s: string, at: number) => /(\S+)\s*$/.exec(s.slice(0, at))?.[1] ?? '', before = near(g, a), after = /^\s*(\S+)/.exec(g.slice(a))?.[1] ?? ''
  const where = !before ? `before ${tick(short(after, 14))}` : !after ? `after ${tick(short(before, 14))}` : `between ${tick(short(before, 14))} and ${tick(short(after, 14))}`
  const row = k.walk.rows[i]?.line, code = row ? noText(rowsOf(k.c.code)[row - 1] ?? '') : ''
  const more = k.c.lang === 'python' && /print\s*\(.*,/.test(code) ? 'A comma in `print` puts one space between its parts. `+` puts none.' : 'I add no space of my own when text is joined with `+`. Every space has to stand inside quotes.'
  return finding(k, 'wide-gap', [`${k.came(i, a)} ${printed(g)}. There is a space ${extra ? 'too many' : 'missing'} ${where}.`, `One space ${extra ? 'too many' : 'is missing'}, ${where}.`], more, { row: i, col: a })
}

const lineBreaks: Rule = k => {
  const flat = (s: string) => s.replace(/\s+/g, '')
  if (!texts(k) || flat(k.got) !== flat(k.want) || k.g.length === k.w.length) return undefined
  const more = k.c.lang === 'java' ? '`println` ends its line. `print` stays on it.' : 'Every `print` ends its line. With `end=""` it stays on it.'
  return finding(k, 'folded-line', `The words are right. They stand on ${plural(k.g.length, 'line')}, and the sign has ${k.w.length}.`, more, { row: Math.max(0, firstRow(k)) })
}

const order: Rule = k => {
  if (!texts(k) || k.g.length < 2 || !sameThings(k.g, k.w)) return undefined
  const i = firstRow(k)
  if (k.g.join('\n') === [...k.w].reverse().join('\n')) return finding(k, 'mirror-wing', 'All the lines are there, from last to first.', `The first one I printed is ${printed(k.g[0]!)}. The sign begins with ${printed(k.w[0]!)}.`, { row: 0 })
  return finding(k, 'shuffler', [`The lines are all there, in another order. ${tall(place(i))} comes ${printed(k.g[i]!)}, and the sign has ${printed(k.w[i]!)}.`, 'The lines are all there, in another order.'], 'What I print first stands first.', { row: i })
}
const place = (i: number): string => (i === 0 ? 'first' : i === 1 ? 'second' : i === 2 ? 'third' : `in row ${i + 1}`)

/** Every wanted line is there, and more besides. */
const tooMany: Rule = k => {
  if (!texts(k) || k.g.length <= k.w.length) return undefined
  const pairs = align(k.g, k.w)
  if (pairs.length < k.w.length) return undefined
  const kept = new Set(pairs.map(([i]) => i)), over = k.g.map((_, i) => i).filter(i => !kept.has(i)), i = over[0]!, line = k.walk.rows[i]?.line
  const mine = line ? k.g.map((_, j) => j).filter(j => k.walk.rows[j]?.line === line) : [], stay = mine.filter(j => kept.has(j))
  if (line && k.walk.ran.get(line) === mine.length && mine.length > 1 && stay.length === 1 && over.every(j => mine.includes(j)) && (stay[0] === mine.at(-1) || stay[0] === mine[0])) {
    return finding(k, 'paper-echo', `Line ${line} ran and printed ${mine.length} times. The sign needs only the ${stay[0] === mine[0] ? 'first' : 'last'} of them, ${printed(k.g[stay[0]!]!)}.`, 'A line inside a loop runs in every round. Below the loop it runs once.', { row: i })
  }
  return finding(k, 'folded-line', [`${k.came(i)} ${printed(k.g[i]!)}. The sign has no such line${over.length > 1 ? `, and ${over.length} lines too many in all` : ''}.`], 'Every `print` that runs makes a line of its own.', { row: i })
}

/** Nothing wrong was printed, but lines are missing. */
const tooFew: Rule = k => {
  if (!texts(k) || !k.got || k.g.length >= k.w.length) return undefined
  const pairs = align(k.g, k.w)
  if (pairs.length < k.g.length) return undefined
  const there = new Set(pairs.map(([, j]) => j)), gone = k.w.map((_, j) => j).filter(j => !there.has(j)), j = gone[0]!
  const near = k.walk.rows[Math.min(k.g.length - 1, Math.max(0, j - 1))]?.line, times = near && k.walk.rows.filter(r => r.line === near).length === k.walk.ran.get(near) ? k.walk.ran.get(near)! : 0
  const end = gone.length === 1 && (j === 0 ? 'first' : j === k.w.length - 1 ? 'last' : ''), text = printed(k.w[j]!)
  // One end of a run of lines from one loop, and the same end every night.
  if (end && times > 1 && k.wrong.length > 1 && k.wrong.every(n => { const g = rowsOf(seenText(n.gotText)), w = rowsOf(seenText(n.wantText)); return (end === 'last' ? w.slice(0, -1) : w.slice(1)).join('\n') === g.join('\n') })) {
    return finding(k, 'miscount', `Line ${near} printed ${plural(times, 'time')}. The ${end} line of the sign, ${text}, never came.`, 'Write down the first and the last value of your loop, and compare them with the ones the sign needs.', { line: near! })
  }
  return finding(k, 'folded-line', [`The sign has ${plural(k.w.length, 'line')}, and I printed ${k.g.length}. ${text} is missing${j ? ` after ${printed(k.w[j - 1]!)}` : ''}.`, `The sign has ${plural(k.w.length, 'line')}, and I printed ${k.g.length}. ${tall(text)} is missing.`], 'Point at each line of the sign and find the `print` that makes it.', { ...(near && { line: near }) })
}

/** The name was printed where its value belongs. */
const label: Rule = k => {
  if (!texts(k)) return undefined
  const braces = /(?<!\{)\{([A-Za-z_][\w.[\]]*)[^{}]*\}/.exec(k.got)
  if (braces && !k.want.includes(braces[0]) && k.c.lang === 'python' && rowsOf(k.c.code).some(r => r.includes(braces[0]))) {
    const i = k.g.findIndex(r => r.includes(braces[0]))
    return finding(k, 'name-tag', `${k.came(i)} ${tick(short(braces[0]))}, braces and all. There is no \`f\` in front of those quotes.`, 'With an `f` in front of the quotes, `{ }` is filled in. Without it, braces are text like any other.', { row: i, fix: 'name = "Ana"\nprint(f"Hi {name}")' })
  }
  const i = firstRow(k)
  if (i < 0 || k.w[i] === undefined) return undefined
  for (const { name, text } of k.given) {
    const word = new RegExp(`(?<![\\w])${name}(?![\\w])`)
    if (word.test(k.g[i]!) && k.g[i]!.replace(word, () => bare(text)) === k.w[i]) return finding(k, 'name-tag', [`${k.came(i)} the word \`${name}\`. Tonight \`${name}\` is ${tick(short(text))}.`], 'Quotes mean say exactly this. Without them, a name gives its value.', { row: i, col: k.g[i]!.search(word) })
  }
  return undefined
}

/** A list or a text in quotes, printed the way code writes it. */
const inBrackets: Rule = k => {
  if (!texts(k) || k.c.value) return undefined
  const i = firstRow(k), g = k.g[i]
  if (!g || !/^[[({].*[\])}]$/s.test(g) || /^[[({]/.test(k.w[i] ?? '')) return undefined
  return finding(k, 'wrong-jar', [`${k.came(i)} a whole row at once, ${tick(short(g))}. The sign needs ${printed(k.w[i] ?? k.w[0]!)}.`], 'Printed whole, a list shows its brackets, commas and quotes. A loop prints the things one by one.', { row: i })
}

/** One row, and only its marks are different. */
const marks: Rule = k => {
  const i = firstRow(k), flat = (s: string) => s.replace(/[^\p{L}\d\n]+/gu, '')
  if (!texts(k) || k.g.length !== k.w.length || i < 0 || flat(k.got) !== flat(k.want) || !flat(k.got)) return undefined
  const p = part(k.g[i]!, k.w[i]!)
  // A minus or a point inside a number is more than a mark.
  if (/\d$/.test(p.before) && /^\d/.test(p.after) && /[.]/.test(p.got + p.want)) return undefined
  const say = !p.got ? `There is a ${mark(p.want)} missing ${spot(p)}.` : !p.want ? `There is a ${mark(p.got)} too many ${spot(p)}.` : `I printed ${mark(p.got)} where ${mark(p.want)} belongs, ${spot(p)}.`
  return finding(k, 'lost-comma', [`${k.came(i, p.col)} ${printed(k.g[i]!)}. ${say}`, say], 'Marks count like letters. Copy the line of the sign from its first mark to its last.', { row: i, col: p.col })
}
const mark = (text: string): string => (text.trim() ? tick(text.trim()) : 'space')
const spot = (p: { before: string; after: string }): string => {
  const word = (s: string, re: RegExp) => tick(short(re.exec(s)?.[0].trim() ?? '', 14))
  return !p.before.trim() ? 'at the start' : !p.after.trim() ? `at the end, after ${word(p.before, /\S+\s*$/)}` : `after ${word(p.before, /\S+\s*$/)}`
}

// Numbers -------------------------------------------------------------------------

/** The same text with other numbers in it: those numbers, as they are written. */
function otherNumbers(got: string, want: string): [string, string][] | undefined {
  if (got.replace(NUMBER, '#') !== want.replace(NUMBER, '#')) return undefined
  const a = got.match(NUMBER) ?? [], b = want.match(NUMBER) ?? []
  return a.flatMap((x, i) => (x === b[i] ? [] : [[x, b[i]!] as [string, string]]))
}
const pairsOf = (k: Look, n: CheckResult): [string, string][] => (k.c.value ? otherNumbers(n.gotText, n.wantText) : otherNumbers(seenText(n.gotText), seenText(n.wantText))) ?? []

/** the number that is off, with everything it stands in when that is short */
const off = (number: string, whole: string): string => tick(whole.length <= 26 ? whole : number)

const numbers: Rule = k => {
  const all = pairsOf(k, k.c.bad)
  if (!all.length) return undefined
  const [a, b] = all[0]!, x = Number(a), y = Number(b), row = k.c.value ? 0 : k.g.findIndex((r, i) => r !== k.w[i]), col = (k.g[row] ?? '').indexOf(a), at = { row, col }
  const [g, w] = k.c.value ? [k.c.bad.gotText, k.c.bad.wantText] : [k.g[row]!, k.w[row]!], says = `${k.came(row, col)} ${off(a, g)}. ${needs(k, off(b, w))}`
  if (x === y) {
    const same = places(a) > places(b) ? 'A decimal always shows a point. `int()` makes a whole number of it, and `//` gives one straight away.' : places(a) < places(b) ? '`:.2f` in an f-string writes two places after the point.' : 'A number has no zeros in front. A text keeps every one, and `f"{7:03}"` writes `007`.'
    return finding(k, 'cut-coin', [`${says} It is the same number, written another way.`], same, at)
  }
  if (!Number.isInteger(y) && Math.trunc(y) === x) return finding(k, 'cut-coin', [`${says} The part after the point is gone.`], k.c.lang === 'java' ? 'Two whole numbers divide to a whole number. One of them has to be a decimal first.' : '`/` keeps the part after the point. `//` and `int()` drop it.', at)
  if (Number.isInteger(y) && Math.trunc(x) === y && x !== y) return finding(k, 'cut-coin', [`${says} Only the whole part was needed.`], k.c.lang === 'java' ? 'Two whole numbers divide to a whole number. A decimal in the sum keeps the rest.' : '`//` drops the part after the point. `/` keeps it.', at)
  if (places(a) > places(b) && Math.abs(x - y) <= 0.5 * 10 ** -places(b) + 1e-9) return finding(k, 'cut-coin', [`${says} ${places(b) ? `That is ${plural(places(b), 'place')} after the point.` : 'That is the nearest whole number.'}`], '`round(x)` goes to the nearest whole number, and `round(x, 2)` keeps two places. `:.2f` in an f-string writes exactly two.', at)
  if (x === -y) return finding(k, 'mirror-wing', [`${says} It is the same number on the other side of zero.`], '`3 - 10` and `10 - 3` differ only in their sign. The first number is the one you start from.', at)
  const glue = k.given.flatMap(p => k.given.map(q => [bare(p.text), bare(q.text)] as const)).find(([p, q]) => isNumber(p) && isNumber(q) && p + q === a && Number(p) + Number(q) === y)
  if (glue) return finding(k, 'paper-number', [`${says} \`${glue[0]}\` and \`${glue[1]}\` were put side by side, not added.`], 'With text on both sides, `+` joins. `int()` makes a number out of digits.', at)
  return undefined
}

/** One too many, or one too few, on every wrong night. */
const byOne: Rule = k => {
  const all = pairsOf(k, k.c.bad), each = (by: number) => k.wrong.every(n => { const ps = pairsOf(k, n); return ps.length > 0 && ps.every(([a, b]) => Number(a) === Number(b) + by) })
  if (!all.length || k.wrong.length < 2 || !(each(1) || each(-1))) return undefined
  const [a, b] = all[0]!, row = k.c.value ? 0 : firstRow(k), col = (k.g[row] ?? '').indexOf(a), [g, w] = k.c.value ? [k.c.bad.gotText, k.c.bad.wantText] : [k.g[row]!, k.w[row]!]
  return finding(k, 'miscount', [`${k.came(row, col)} ${off(a, g)}. ${needs(k, off(b, w))} Every wrong night is ${Number(a) > Number(b) ? 'one too many' : 'one too few'}.`], 'Look at the first and the last one you count, at `<` and `<=`, and at the number the count starts from.', { row, col })
}

/** Two given numbers: the sum was done with another sign on every night. */
const OPS: [string, (a: number, b: number) => number][] = [['+', (a, b) => a + b], ['-', (a, b) => a - b], ['*', (a, b) => a * b], ['/', (a, b) => a / b], ['%', (a, b) => a % b]]
const otherSign: Rule = k => {
  const each = k.c.report.checks.filter(n => !n.error).map(n => {
    const check = k.c.task.checks[n.index]!, xs = given(k.c, check).map(g => g.text)
    return { a: Number(xs[0]), b: Number(xs[1]), two: xs.length === 2 && xs.every(isNumber), got: Number(n.gotText), want: Number(n.wantText) }
  })
  if (each.length < 3 || !each.every(n => n.two && Number.isFinite(n.got) && Number.isFinite(n.want))) return undefined
  const fits = (key: 'got' | 'want') => OPS.filter(([, f]) => each.every(n => Math.abs(f(n.a, n.b) - n[key]) < 1e-9)), did = fits('got'), asked = fits('want')
  if (did.length !== 1 || asked.length !== 1 || did[0] === asked[0]) return undefined
  const [x, y] = k.given.map(g => g.text), op = did[0]![0]
  return finding(k, 'crossed-sign', `${tick(`${x} ${op} ${y}`)} is ${tick(k.c.bad.gotText)}, and that is what came out. ${needs(k, tick(k.c.bad.wantText))}`, 'Do one small night by hand, and write down which sign you used.')
}

// Rows of things ------------------------------------------------------------------

const lists: Rule = k => {
  const { got, want, bad } = { got: k.c.bad.got, want: k.c.check.want, bad: k.c.bad }
  if (!k.c.value || !isList(got) || !isList(want)) return undefined
  const a = got.map(x => JSON.stringify(x)), b = want.map(x => JSON.stringify(x)), G = tick(short(bad.gotText)), W = tick(short(bad.wantText)), show = (x: string) => tick(short(written(k, JSON.parse(x) as Json)))
  if (sameThings(a, b)) {
    if ([...a].reverse().join() === b.join()) return finding(k, 'mirror-wing', [a.length === 2 && `${k.came()} ${G}. ${W} was needed. The two have changed places.`, `${k.came()} ${G}. ${W} was needed, the same row from its other end.`, 'All of it is there, from last to first.'], '`[::-1]` turns a row round. `reverse=True` sorts from big to small.')
    return finding(k, 'shuffler', [`${k.came()} ${G}. All of it is there, in another order. ${W} was needed.`, 'All of it is there, in another order.'], 'The row keeps the order in which things went in, until something sorts it.')
  }
  if (a.length === b.length && got.every((x, i) => typeof x !== typeof want[i] && String(x) === String(want[i]))) return finding(k, 'paper-number', [`${k.came()} ${G}. ${W} was needed. They look alike, and one kind has quotes.`, 'They look alike, and one kind has quotes.'], 'Digits in quotes are text. `int()` makes a number of each one.')
  if (JSON.stringify(got.flat(9)) === JSON.stringify(want.flat(9))) return finding(k, 'wrong-jar', [`${k.came()} ${G}. ${W} was needed: the same things, packed another way.`, 'The same things are there, packed another way.'], '`.append()` puts a whole list in as one thing. `.extend()` puts its things in one by one.')
  const inRow = align(a, b), there = new Set(inRow.map(([, j]) => j)), gone = b.map((_, j) => j).filter(j => !there.has(j)), j = gone[0]!, end = gone.length > 1 ? '' : j === 0 ? 'first' : j === b.length - 1 ? 'last' : ''
  if (inRow.length === a.length && end && a.length && k.wrong.length > 1 && k.wrong.every(n => sameEnd(n, k.c.task.checks[n.index]!, end))) {
    return finding(k, 'miscount', [`${k.came()} ${G}. The ${end} one, ${show(b[j]!)}, is missing, and so it is on every wrong night.`, `The ${end} one, ${show(b[j]!)}, is missing, and so it is on every wrong night.`], 'Look at where the loop or the cut begins, and where it ends.')
  }
  return undefined
}
const sameEnd = (n: CheckResult, check: Check, end: string): boolean => isList(n.got) && isList(check.want) && JSON.stringify(n.got) === JSON.stringify(end === 'first' ? check.want.slice(1) : check.want.slice(0, -1))

/** The first thing in the row that is missing, too much, or something else. */
const inPlace: Rule = k => {
  const { got, want, bad } = { got: k.c.bad.got, want: k.c.check.want, bad: k.c.bad }
  if (!k.c.value || !isList(got) || !isList(want)) return undefined
  const a = got.map(x => JSON.stringify(x)), b = want.map(x => JSON.stringify(x)), G = tick(short(bad.gotText)), W = tick(short(bad.wantText)), show = (x: string) => tick(short(written(k, JSON.parse(x) as Json)))
  const inRow = align(a, b)
  if (inRow.length === a.length && a.length < b.length) {
    const there = new Set(inRow.map(([, j]) => j)), gone = b.map((_, j) => j).filter(j => !there.has(j)), j = gone[0]!
    return finding(k, 'plain-moth', [`${k.came()} ${G}. ${gone.length > 1 ? `${gone.length} things are missing, first ${show(b[j]!)}` : `${tall(show(b[j]!))} is missing`}.`, `${show(b[j]!)} is missing.`], `${W} was needed.`)
  }
  if (inRow.length === b.length && a.length > b.length) {
    const kept = new Set(inRow.map(([i]) => i)), i = a.findIndex((_, i) => !kept.has(i)), again = b.includes(a[i]!)
    return finding(k, 'plain-moth', [`${k.came()} ${G}. ${tall(show(a[i]!))} is ${again ? 'in it once too often' : 'too much'}.`, `${show(a[i]!)} is ${again ? 'in it once too often' : 'too much'}.`], `${W} was needed.`)
  }
  const i = a.findIndex((x, i) => x !== b[i]), away = a.filter((x, i) => x !== b[i]).length
  if (a.length === b.length) return finding(k, 'plain-moth', [`${k.came()} ${G}. In place \`${i}\` stands ${show(a[i]!)}, and ${show(b[i]!)} was needed${away > 1 ? ' there' : ''}.`, `In place \`${i}\` stands ${show(a[i]!)}, and ${show(b[i]!)} was needed.`], 'Places start at `0`. Find the line that puts something in that place.')
  return undefined
}

const dictionaries: Rule = k => {
  const got = k.c.bad.got, want = k.c.check.want, plain = (v: Json | undefined): v is { [k: string]: Json } => typeof v === 'object' && v !== null && !isList(v)
  if (!k.c.value || !plain(got) || !plain(want)) return undefined
  const gone = Object.keys(want).filter(x => !(x in got)), over = Object.keys(got).filter(x => !(x in want)), off = Object.keys(want).find(x => x in got && JSON.stringify(got[x]) !== JSON.stringify(want[x]))
  const show = (x: Json) => tick(short(written(k, x))), key = (x: string) => tick(short(new RegExp(`(['"])${x.replace(/\W/g, '\\$&')}\\1`).exec(k.c.bad.gotText + k.c.bad.wantText)?.[0] ?? x))
  const names = gone.length && over.length ? `Under ${key(over[0]!)} there is something, and ${key(gone[0]!)} is missing.` : gone.length ? `The key ${key(gone[0]!)} is missing${gone.length > 1 ? `, and ${gone.length - 1} more` : ''}.` : over.length ? `The key ${key(over[0]!)} is there and was not needed.` : ''
  const say = names || (off !== undefined ? `Under ${key(off)} stands ${show(got[off]!)}, and ${show(want[off]!)} was needed.` : '')
  return say ? finding(k, 'plain-moth', [`${k.came()} ${tick(short(k.c.bad.gotText))}. ${say}`, say], 'Find the line that saves something under that key.') : undefined
}

// All the nights together ---------------------------------------------------------

/** Every night came out the same, and the nights are not: the row it shows in, and the words for it. */
function alike(k: Look): { row: number; text: string | undefined; say: Ways } | undefined {
  const ran = k.c.report.checks.filter(n => !n.error), rows = ran.map(n => rowsOf(n.gotText)), wants = ran.map(n => rowsOf(n.wantText))
  if (ran.length < 3) return undefined
  const whole = ran.every(n => n.gotText === ran[0]!.gotText) && new Set(wants.map(w => w.join('\n'))).size > 1
  const row = whole ? 0 : k.c.value ? -1 : k.g.findIndex((g, i) => g !== k.w[i] && rows.every(r => r[i] === g) && new Set(wants.map(w => w[i])).size > 1)
  if (row < 0) return undefined
  const text = whole && !k.c.value && k.g.length > 1 ? undefined : k.c.value ? k.c.bad.gotText : k.g[row]!
  return { row, text, say: [`${k.came(row)} ${text === undefined ? 'the same thing' : k.c.value ? tick(short(text)) : printed(text)}, tonight and every other night. The nights are not the same.`, 'Out came the same thing every night. The nights are not the same.'] }
}
/** The same because it was typed in, and no question stands on the way to it. */
const frozen: Rule = k => {
  const same = alike(k), literal = same && bare(same.text ?? k.g[0]!)
  if (!same || !literal || /^(True|False|true|false|0|1|-1)$/.test(literal) || k.heard()?.asks.length) return undefined
  const line = rowsOf(k.c.code).findIndex(r => r.includes(`"${literal}"`) || r.includes(`'${literal}'`) || (isNumber(literal) && new RegExp(`(?<![\\w.])${literal.replace('.', '\\.')}(?![\\w.])`).test(r))) + 1
  return line ? finding(k, 'frozen-answer', same.say, 'What you are given changes from night to night. A typed value does not.', { line }) : undefined
}
const always: Rule = k => {
  const same = alike(k)
  return same && finding(k, 'plain-moth', same.say, 'Something you are given has to reach that line, or it says the same for ever.', { row: same.row })
}

/** The answer is the opposite, every time. */
const opposite: Rule = k => {
  const { checks } = k.c.report, yes = /^(True|true)$/, no = /^(False|false)$/, pair = (n: CheckResult) => (yes.test(n.gotText) && no.test(n.wantText)) || (no.test(n.gotText) && yes.test(n.wantText))
  if (!pair(k.c.bad)) return undefined
  if (checks.length > 2 && checks.every(pair) && new Set(checks.map(n => n.gotText)).size === 2) return finding(k, 'mirror-wing', `Every night the answer is the opposite. ${k.came()} \`${k.c.bad.gotText}\`, and ${needs(k, `\`${k.c.bad.wantText}\``)}`, 'Read the question out loud with tonight\'s values in it. Then say yes or no.')
  return undefined
}

const EDGES: [test: (texts: string[]) => boolean, say: (at: Given) => string, more: string][] = [
  [t => t.length === 1 && /^(\[\]|\(\)|\{\}|set\(\)|""|''|List\.of\(\)|Map\.of\(\)|new ArrayList<\w*>\(\)|new \w+\[(0\]|\]\s*\{\s*\}))$/.test(t[0]!), at => `Tonight \`${at.name}\` is empty, ${tick(short(at.text))}.`, 'When there is nothing to walk through, a loop does nothing at all. Say what comes out then.'],
  [t => t.length === 1 && /^0(\.0+)?$/.test(t[0]!), at => `Tonight \`${at.name}\` is \`${at.text}\`.`, 'Zero is a number like any other to me. Follow it through each question and each sum.'],
  [t => t.length === 1 && /^-\d/.test(t[0]!), at => `Tonight \`${at.name}\` is \`${at.text}\`, below zero.`, 'Follow a number below zero through each question and each sum.'],
  [t => t.length === 1 && /^[[(][^,[\](){}]+[\])]$/.test(t[0]!), at => `Tonight \`${at.name}\` has only one thing in it.`, 'With one thing, the first is also the last. Follow it through the program.'],
]
/** Only the nights with something odd in them went wrong. */
const corner: Rule = k => {
  const { checks } = k.c.report, right = checks.filter(n => n.ok)
  if (right.length < 2) return undefined
  for (const [test, say, more] of EDGES) for (const [i, at] of k.given.entries()) {
    const odd = (n: CheckResult) => { const g = given(k.c, k.c.task.checks[n.index]!)[i]; return g !== undefined && test([g.text]) }
    if (!checks.every(n => odd(n) !== n.ok)) continue
    const out = `${k.came()} ${k.c.value ? tick(short(k.c.bad.gotText)) : printed(k.g[0] ?? '')}. ${needs(k, k.c.value ? tick(short(k.c.bad.wantText)) : printed(k.w[0]!))}`
    return finding(k, 'forgotten-corner', [`${say(at)} ${out} Every other night is right.`, `${say(at)} ${out}`, `${say(at)} Every other night is right.`], more)
  }
  // Two things alike: a tie.
  const tie = (n: CheckResult) => { const g = given(k.c, k.c.task.checks[n.index]!); return g.length > 1 && g.slice(0, 2).every(x => x.text === g[0]!.text) }
  if (k.given.length > 1 && checks.every(n => tie(n) !== n.ok)) return finding(k, 'forgotten-corner', [`Tonight \`${k.given[0]!.name}\` and \`${k.given[1]!.name}\` are both ${tick(short(k.given[0]!.text))}. Only nights with two alike went wrong.`], 'When two things are the same size, neither is bigger. Say what comes out then.')
  return undefined
}

// Whatever is left ----------------------------------------------------------------

/** One row, one piece of it: missing, too much, or something else in its place. */
const piece: Rule = k => {
  if (!texts(k) || !k.got) return undefined
  const i = firstRow(k)
  if (i < 0 || k.w[i] === undefined || k.g[i] === undefined) return undefined
  const p = part(k.g[i]!, k.w[i]!), at = { row: i, col: p.col }, letters = /^\p{L}{4,}$/u
  if (letters.test(p.got) && letters.test(p.want) && near(p.got, p.want) && rowsOf(k.c.code).some(r => r.includes(p.got)) && !k.c.code.includes(p.want)) {
    return finding(k, 'nearly', `${k.came(i, p.col)} ${tick(p.got)}. ${needs(k, tick(p.want))}`, 'Put the two words side by side and go letter by letter.', at)
  }
  if (!p.got.trim() && p.want.trim()) return finding(k, 'plain-moth', [`${k.came(i, p.col)} ${printed(k.g[i]!)}. ${tall(printed(p.want.trim()))} is missing ${spot(p)}.`, `${tall(printed(p.want.trim()))} is missing ${spot(p)}.`], tonight(k), at)
  if (p.got.trim() && !p.want.trim()) return finding(k, 'plain-moth', [`${k.came(i, p.col)} ${printed(k.g[i]!)}. ${tall(printed(p.got.trim()))} is too much ${spot(p)}.`, `${tall(printed(p.got.trim()))} is too much ${spot(p)}.`], tonight(k), at)
  return finding(k, 'plain-moth', [`${k.came(i, p.col)} ${printed(k.g[i]!)}. ${needs(k, printed(k.w[i]!))}`, `${k.came(i, p.col)} ${printed(p.got)}. ${needs(k, printed(p.want))}`, `${k.came(i, p.col)} something else than the sign has.`], tonight(k), at)
}
/** one or two letters apart */
function near(a: string, b: string): boolean {
  return Math.abs(a.length - b.length) <= 2 && align([...a.toLowerCase()], [...b.toLowerCase()]).length >= Math.max(a.length, b.length) - (a.length > 5 ? 2 : 1)
}

const plain: Rule = k => {
  const { bad, value } = k.c
  if (value) return finding(k, 'plain-moth', [`${k.came()} ${tick(short(bad.gotText))}. ${needs(k, tick(short(bad.wantText)))}`, `The call gave ${tick(short(bad.gotText))}. ${needs(k, tick(short(bad.wantText)))}`], tonight(k))
  const i = Math.max(0, firstRow(k))
  return finding(k, 'plain-moth', [`${k.came(i)} ${printed(k.g[i] ?? '')}. ${needs(k, printed(k.w[i] ?? k.w[0]!))}`, 'What came out is not what the sign has.'], tonight(k), { row: i })
}

/** From the most certain to the least. The last one always has something to say. */
const RULES: Rule[] = [blank, empty, otherKind, roundBrackets, capitals, spaces, lineBreaks, label, order, frozen, opposite, corner, otherSign, numbers, marks, inBrackets, turned, byOne, lists, tooMany, tooFew, told, always, inPlace, dictionaries, piece, plain]

export function shapeFinding(c: Case, r?: Rehearsal): Finding {
  const walk = follow(c), got = c.value ? bare(c.bad.gotText) : seenText(c.bad.gotText), want = c.value ? bare(c.bad.wantText) : seenText(c.bad.wantText), call = calledIn(c)
  // The call as it stands, unless the player's function is only a part of it.
  const alone = call && new RegExp(`^${call.name}\\(`).test(c.check.call ?? '') && split((c.check.call ?? '').slice(call.name.length + 1, -1)).length === call.args.length
  const asked = alone ? tick(short(`${call.name}(${call.args.join(', ')})`, 30)) : 'The call'
  const line = (row = 0, col = 0): number | undefined => (c.value ? walk.left?.line ?? call?.line : printedAt(walk, row, col))
  let heard: { h: Heard | undefined } | undefined
  const k: Look = {
    heard: () => (heard ??= { h: listen(k) }).h,
    c, r, walk, got, want, g: rowsOf(got), w: rowsOf(want), given: given(c),
    wrong: [c.bad, ...c.report.checks.filter(n => n !== c.bad && !n.ok && !n.error)],
    came: (row, col) => { const l = line(row, col); return c.value ? `${asked} gave` : l ? `Line ${l} printed` : 'I printed' },
    line,
  }
  for (const rule of RULES) { const found = rule(k); if (found) return found }
  return plain(k)!
}
