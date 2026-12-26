/**
 * What can be said when no single slip was proved: how the thing that came out
 * differs from the thing that was needed.
 *
 * Every sentence here is a fact about the two values, the lines that ran or the
 * nights that failed. A species with a cause in it is only named when the facts
 * leave no other reading, or when every failed night shows the same pattern.
 */
import type { CheckResult, Json } from '../types'
import { align, seenText } from './compare'
import { calledIn, follow, given, printedAt, shownBy, split, type Given } from './evidence'
import { ask, bare, finding, firstRow, isList, isNumber, needs, noText, quoted, texts, tonight, written, type Look, type Rule } from './look'
import { listen, type Heard } from './heard'
import { gap } from './gaps'
import { loose } from './loose'
import { andAdds, asksFirst, each, neverMoved, noBraces, noQuestion, noRoad, nothingUsed, noWord, separate, typedPlace, unrung, within } from './first-steps'
import { plainly, printInside } from './next-steps'
import { called } from './mini/graft'
import type { Rehearsal } from './mini/slips'
import { walk, type Stmt } from './mini/tree'
import { insteadOfComma, sideBySide } from './python-errors'
import { endOf, homeAt, onlyWorksOut, treeOf } from './place'
import { plural, printed, rowsOf, short, source, tall, tick, type Case, type Finding, type Ways } from './say'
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
  // In a night that prints by itself, an empty sign came back from a method.
  if (c.value || k.got.trim() || !k.want.trim() || shownBy(c).length) return undefined
  const line = printLine(c), word = c.lang === 'java' ? 'System.out.println' : 'print'
  if (c.bad.gotText.trim() === '' && c.bad.gotText !== '') return finding(k, 'blank-sign', `Only empty space was printed. ${needs(k, printed(k.w[0]!))}`, 'Empty quotes print an empty line.')
  if (!line) return finding(k, 'blank-sign', `I ran every line, and none of them has a \`${word}\`. So the sign stays dark.`, `Only \`${word}\` puts something on the sign.`)
  const home = c.lang === 'python' ? uncalled(rowsOf(c.code), line) : undefined
  if (walk.whole && home) return finding(k, 'blank-sign', `Line ${home.line} makes \`${home.name}\`, and no line calls it. So the \`print\` inside it never ran.`, 'A `def` only teaches me what to do. A line with the name and `()` makes me do it.', { line: home.line, fix: 'def wave():\n    print("bye")\nwave()' })
  // Every question got a no, and nothing stands there for that.
  const all = rowsOf(c.code), asks = c.lang === 'python' && /^\s*else\s*:/m.test(c.answer ?? '') && !/^\s*(?:else\s*:|for\b|while\b)/m.test(c.code) ? all.flatMap((r, i) => (/^\s*(?:if|elif)\b/.test(r) ? [i + 1] : [])) : []
  if (walk.whole && asks.length && asks.every(l => walk.ran.has(l)) && all.every((r, i) => !PRINT.python.test(noText(r)) || !walk.ran.has(i + 1))) return finding(k, 'forgotten-corner', `${asks.length === 1 ? 'The question got a no tonight' : asks.length === 2 ? 'Both questions got a no tonight' : 'Every question got a no tonight'}, and no line is there for that. ${needs(k, printed(k.w[0]!))}`, ['`else` takes everything that is left.', 'Something has to stand there for a no.'], { line: asks.at(-1)!, fix: 'else:' })
  if (walk.whole && !walk.ran.has(line)) return finding(k, 'blank-sign', `The \`${word}\` is on line ${line}, and tonight I never got to line ${line}.`, home ? 'A line in a function waits for a call.' : 'A line under an `if` waits for a yes.', { line })
  return finding(k, 'blank-sign', `Nothing was printed tonight. ${needs(k, printed(k.w[0]!))}`, 'Follow tonight\'s values down the lines and see where they pass the print.', { line })
}

/** The function around this line, when nothing in the program ever calls it. */
function uncalled(rows: string[], line: number): { line: number; name: string } | undefined {
  const edge = rows[line - 1]!.search(/\S/), at = rows.slice(0, line).findLastIndex(r => /^\s*(def|class)\b/.test(r) && r.search(/\S/) < edge), name = /^\s*def\s+(\w+)/.exec(rows[at] ?? '')?.[1]
  return name && !rows.some((r, i) => i !== at && new RegExp(`(?<!\\w)${name}(?!\\w)`).test(r.replace(/#.*/, ''))) ? { line: at + 1, name } : undefined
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
  if (at && gives < 0) return finding(k, 'shouter', [bad.printed?.trim() ? `Line ${at} prints ${tick(short(bad.printed.trim()))}. Nothing is given back, so the call got \`None\`.` : undefined, `${tall(name)} prints and gives nothing back. So the call got \`None\`.`], 'Here the sign shows what comes back. `print` hands nothing back, and `return` does.', { line: at, fix: 'def twice(n):\n    return n * 2' })
  // What is missing belongs at the end of the function.
  const tree = treeOf(c.lang, c.code), home = call && tree && homeAt(tree, call.line), end = home && endOf(home.body)
  if (call && gives < 0) return finding(k, 'dead-end', [!!end && `Line ${end} is the last line of ${name}, and no line says \`return\` with a value. So the call got \`None\`.`, `There is no \`return\` with a value in ${name}. So the call got \`None\`.`], 'Whatever a function works out is gone at its end, unless `return` hands it over.', { line: end || (walk.left?.line ?? call.line), fix: 'def twice(n):\n    return n * 2' })
  if (walk.left && walk.left.gave === 'None') {
    const l = walk.left.line, row = noText(rowsOf(c.code)[l - 1] ?? '')
    if (/^\s*return\s+print\s*\(/.test(row)) return finding(k, 'shouter', `Line ${l} gives back what \`print\` gives back, and that is nothing, \`None\`.`, 'Take the `print` away. What stands behind `return` is handed over by itself.', { line: l, fix: 'return n * 2' })
    if (/^\s*return\b/.test(row)) return finding(k, 'dead-end', `Line ${l} gave back \`None\`. ${needs(k, tick(short(bad.wantText)))}`, 'A `return` hands over what stands behind it, and with nothing there it hands over `None`.', { line: l })
    if (end) return finding(k, 'dead-end', `Line ${end} is the last line of ${name}, and tonight no \`return\` came before the end. So the call got \`None\`.`, 'Walk every road through the function, and see that each one ends in a `return`.', { line: end })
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
  return finding(k, 'wrong-jar', say, ['A list has square brackets, a tuple has parentheses, and a text has quotes. Each is a kind of its own.', 'A list has square brackets, and a text has quotes. Each is a kind of its own.', a === 'text' && 'Quotes make a text. Without them I work it out.'])
}

/** A list was wanted, and there is a tuple somewhere in it. */
const roundBrackets: Rule = k => {
  const { bad, task } = k.c
  if (!k.c.value || !task.list || !/[([]\s*\(|,\s*\(|^\(|:\s*\(/.test(bad.gotText) || bad.gotText.replace(/[()]/g, '') === '') return undefined
  return bad.gotText.startsWith('(') ? undefined : finding(k, 'wrong-jar', [`${k.came()} ${tick(short(bad.gotText))}. There are tuples inside, and lists were needed.`, 'There are tuples inside, and lists were needed.'], 'Parentheses make a tuple. Square brackets make a list.')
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
  const extra = g[a] === ' ' && w[a] !== '\t', near = (s: string, at: number) => /(\S+)\s*$/.exec(s.slice(0, at))?.[1] ?? '', before = near(g, a), after = /^\s*(\S+)/.exec(g.slice(a))?.[1] ?? ''
  const where = !before ? `before ${tick(short(after, 14))}` : !after ? `after ${tick(short(before, 14))}` : `between ${tick(short(before, 14))} and ${tick(short(after, 14))}`
  if (g[a] === '\t' || w[a] === '\t') return finding(k, 'wide-gap', `${k.came(i, a)} a ${g[a] === '\t' ? 'tab' : 'space'} ${where}. The sign has ${g[a] === '\t' ? 'something else' : 'a tab'} there.`, '`\\t` inside quotes is a tab, one wide gap. A space is another letter.', { row: i, col: a })
  const row = k.walk.rows[i]?.line, code = row ? noText(rowsOf(k.c.code)[row - 1] ?? '') : ''
  const more = k.c.lang === 'python' && /print\s*\(.*,/.test(code) ? 'A comma in `print` puts one space between its parts. `+` puts none.' : 'I add no space of my own when text is joined with `+`. Every space has to stand inside quotes.'
  return finding(k, 'wide-gap', [`${k.came(i, a)} ${printed(g)}. There is a space ${extra ? 'too many' : 'missing'} ${where}.`, `One space ${extra ? 'too many' : 'is missing'}, ${where}.`], more, { row: i, col: a })
}

const lineBreaks: Rule = k => {
  const bare = (s: string) => s.replace(/[\s,]+/g, '')
  if (texts(k) && k.c.lang === 'python' && k.g.length === 1 && k.w.length > 1 && bare(k.got) === bare(k.want)) return finding(k, 'folded-line', [`${k.came()} everything on one line. The sign has ${plural(k.w.length, 'line')}.`], 'One `print` makes one line. A new line needs a `print` of its own.', { row: 0 })
  const flat = (s: string) => s.replace(/\s+/g, '')
  if (!texts(k) || flat(k.got) !== flat(k.want) || k.g.length === k.w.length) return undefined
  const more = k.c.lang === 'java' ? '`println` ends its line. `print` stays on it.' : k.g.length < k.w.length ? 'One `print` makes one line. A new line needs a `print` of its own.' : 'Every `print` makes a new line. What belongs on one line goes into one `print`.'
  return finding(k, 'folded-line', `The words are right. On the sign they need ${plural(k.w.length, 'line')}, and you have ${k.g.length}.`, more, { row: Math.max(0, firstRow(k)) })
}

const order: Rule = k => {
  if (!texts(k) || k.g.length < 2 || !sameThings(k.g, k.w)) return undefined
  // A yes and a no that have changed places are two questions gone wrong, not two lines.
  if (k.w.every(l => /^(?:true|false)$/i.test(l.trim()))) return undefined
  const i = firstRow(k)
  if (k.g.join('\n') === [...k.w].reverse().join('\n')) return finding(k, 'mirror-wing', 'All the lines are there, from last to first.', `The first one I printed is ${printed(k.g[0]!)}. The sign begins with ${printed(k.w[0]!)}.`, { row: 0 })
  return finding(k, 'shuffler', [`The lines are all there, in another order. ${tall(place(i))} comes ${printed(k.g[i]!)}, and the sign has ${printed(k.w[i]!)}.`, 'The lines are all there, in another order.'], 'What I print first stands first.', { row: i })
}
/** One row with the right words in it, in another order. */
const words: Rule = k => {
  const i = firstRow(k), split = (r: string | undefined) => r?.split(/\s+/).filter(Boolean) ?? []
  if (!texts(k) || i < 0 || split(k.g[i]).length < 2 || !sameThings(split(k.g[i]), split(k.w[i]))) return undefined
  return finding(k, 'shuffler', [`${k.came(i)} ${printed(k.g[i]!)}. ${needs(k, printed(k.w[i]!))} The words are the same, in another order.`, `${k.came(i)} ${printed(k.g[i]!)}. The words are right, and their order is not.`], 'I print things in the order in which they stand on the line.', { row: i })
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
  const text = k.g[i]!, there = k.w.filter(r => r === text).length, all = over.length > 1 ? `, and ${over.length} lines too many in all` : ''
  return finding(k, 'folded-line', [there ? `${k.came(i)} ${printed(text)}. The sign has that line only ${there === 1 ? 'once' : there === 2 ? 'twice' : `${there} times`}${all}.` : `${k.came(i)} ${printed(text)}. The sign has no such line${all}.`], `Every \`${k.c.lang === 'java' ? 'println' : 'print'}\` that runs makes a line of its own.`, { row: i })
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
/** `print("now, jars * 6 - eaten")`: the sum stands between the quotes, so it goes up letter by letter. */
const sumInQuotes: Rule = k => {
  const i = k.c.lang === 'python' && !k.c.value ? firstRow(k) : -1, line = i < 0 ? undefined : k.line(i), row = line ? rowsOf(k.c.code)[line - 1] ?? '' : ''
  for (const [, text = ''] of row.matchAll(/(?<![\w}])"((?:[^"\\]|\\.)*)"/g)) for (const { name } of k.given) {
    const sum = new RegExp(`(?<![\\w.])(?:[\\w.]+\\s*(?:[-+*/%]|//)\\s*)*${name}(?:\\s*(?:[-+*/%]|//)\\s*[\\w.]+)*`).exec(text)?.[0]
    if (sum && sum !== name && !k.want.includes(sum)) return finding(k, 'frozen-answer', `Line ${line} has ${tick(short(sum))} between the quotes, so it goes up letter by letter.`, ['Close the quotes in front of it. What stands outside them gets worked out.'], { line: line!, fix: 'print("tea", cups * 2)' })
  }
  return undefined
}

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
    if (!word.test(k.g[i]!) || k.g[i]!.replace(word, () => bare(text)) !== k.w[i]) continue
    const braces = k.c.lang === 'python' && /(?<!\w)f["']/.test(rowsOf(k.c.code)[(k.line(i) ?? 0) - 1] ?? '')
    return finding(k, 'name-tag', `${k.came(i)} the word \`${name}\`. Tonight \`${name}\` is ${tick(short(text))}.`, braces ? 'In a text with an `f` in front, a name gives its value only between `{` and `}`.' : 'Quotes mean say exactly this. Without them, a name gives its value.', { row: i, col: k.g[i]!.search(word), ...(braces && { fix: 'f"Tea for {guest}"' }) })
  }
  return undefined
}

/** An array or an object without a look of its own: Java prints its class and a number. */
const address: Rule = k => {
  const i = firstRow(k), found = /(\[+(?:[BCDFIJSZ]|L[\w.$]+;)|(?<![\w@.])[A-Z]\w*)@[0-9a-f]+/.exec(k.g[i] ?? '')
  if (k.c.lang !== 'java' || !found || k.w[i]?.includes(found[0])) return undefined
  return found[1]!.startsWith('[') ? finding(k, 'name-tag', `${k.came(i, found.index)} ${tick(short(found[0]))}. That says it is an array, and not what is in it.`, 'An array has no look of its own. `Arrays.toString(row)` writes out what is in it.', { row: i, col: found.index, fix: 'int[] row = {1, 2};\nArrays.toString(row)   // "[1, 2]"' })
    : finding(k, 'name-tag', `${k.came(i, found.index)} ${tick(short(found[0]))}. That is the name of the class, and no line says how a \`${found[1]}\` is written.`, 'A method `public String toString()` in the class says what is printed.', { row: i, col: found.index, fix: 'public String toString() {\n    return name;\n}' })
}

/** The same in Python: a function that was never called, an object without a look of its own, a row that nobody has walked through. */
const itself: Rule = k => {
  const i = k.c.value ? 0 : firstRow(k), text = (k.c.value ? k.got : k.g[i] ?? '').replace(/ at 0x\w+/g, ''), want = k.c.value ? k.want : k.w[i] ?? ''
  const kind = k.c.lang === 'python' && /<class 'type'>/.test(text) ? k.line(i) : undefined
  if (kind && /\btype\b(?!\s*\()/.test(noText(rowsOf(k.c.code)[kind - 1] ?? ''))) return finding(k, 'silent-bell', `Line ${kind} has \`type\` and nothing behind it. So \`type\` tells about itself.`, ['What it looks at stands right behind it, between `(` and `)`.'], { line: kind, fix: 'print(type(7))' })
  if (k.c.lang !== 'python' || /^<|[[(, ]<\w/.test(want)) return undefined
  const tool = /<(?:built-in |bound )?(?:function|method) (?:[\w.]*(?:<locals>)?\.)?(\w+|<lambda>)/.exec(text), made = /<class '__main__\.(\w+)'>/.exec(text), thing = /<__main__\.(\w+) object>/.exec(text), row = /^(?:<(?:generator|map|filter|zip|enumerate|reversed|\w*iterator) object|range\(|dict_(?:keys|values|items)\()/.exec(text)
  const at = (m: RegExpExecArray) => ({ row: i, col: m.index }), came = `${k.came(i)} ${tick(short(text, 30))}.`
  if (tool) return finding(k, 'silent-bell', [`${came} That is ${tool[1]!.startsWith('<') ? 'the function' : tick(tool[1]!)} itself, and not what it gives back.`, `${came} That is a function itself, and not what it gives back.`], ['Parentheses after the name run a function and give its answer.', 'What it works on stands right behind it, between `(` and `)`.'], { ...at(tool), fix: tool[1] === 'len' ? 'print(len("lamp"))' : 'print("tea".upper())' })
  if (made) return finding(k, 'silent-bell', [`${came} That is the class \`${made[1]}\` itself, and not an object made from it.`, `${came} That is a class itself, and not an object made from it.`], 'Parentheses after the name of a class make an object.', { ...at(made), fix: 'lamp = Lamp()' })
  if (thing) return finding(k, 'name-tag', [`${came} That names the class, and no line says how a \`${thing[1]}\` is written.`, `${came} That names the class, and not what is in it.`], 'A method `def __str__(self):` in the class gives back the text that is printed.', { ...at(thing), fix: 'def __str__(self):\n    return self.name' })
  return row ? finding(k, 'wrong-jar', [`${came} That is a row that nobody has walked through yet, and not the things in it.`, `${came} That is not yet the things in it.`], '`list()` walks through it once and makes a list of what it finds.', { ...at(row), fix: 'list(range(3))   # [0, 1, 2]' }) : undefined
}

/** Java writes a big decimal with an E in it. */
const bigDecimal: Rule = k => {
  const i = firstRow(k), found = k.c.lang === 'java' ? /-?\d+\.\d+E(-?\d+)/.exec(k.g[i] ?? '') : null, want = found && /^-?\d+(\.\d+)?/.exec((k.w[i] ?? '').slice(found.index))?.[0]
  if (!found || !want || Number(found[0]) !== Number(want)) return undefined
  return finding(k, 'cut-coin', `${k.came(i, found.index)} ${tick(found[0])}. That is ${tick(want)}, written the way a \`double\` writes its big numbers.`, 'The `E` says how far the point moves. An `int` or a `long` writes all of its digits.', { row: i, col: found.index })
}

/** A night that is ready for an error: it says one word when the call throws, and the answer when it does not. */
const thrown: Rule = k => {
  const row = firstRow(k), call = k.c.check.call ?? '', nets = [...call.matchAll(/catch \((\w+) \w+\) \{\s*System\.out\.println\("([^"]*)"\);\s*\}/g)]
  const fell = nets.find(n => n[2] === k.g[row]), due = nets.find(n => n[2] === k.w[row]), asked = /^\s*try \{\s*System\.out\.println\((.*)\);\s*\} catch/.exec(call)?.[1], line = k.walk.left?.line
  if (!asked || !fell === !due) return undefined
  if (due) return finding(k, 'forgotten-corner', [`${tick(short(asked, 30))} gave ${printed(k.g[row] ?? '')}. The sign says ${printed(due[2]!)} only when that call throws \`${due[1]}\`.`, `The sign says ${printed(due[2]!)} only when the call throws \`${due[1]}\`. Tonight nothing was thrown.`], tonight(k), { row })
  return line ? finding(k, 'plain-moth', `An error came out of line ${line}, so the sign says ${printed(fell![2]!)}. ${needs(k, printed(k.w[row] ?? ''))}`, tonight(k), { line }) : undefined
}

/** A list or a text in quotes, printed the way code writes it. */
const inBrackets: Rule = k => {
  if (!texts(k) || k.c.value) return undefined
  const i = firstRow(k), g = k.g[i]
  if (!g || !/^[[({].*[\])}]$/s.test(g) || /^[[({]/.test(k.w[i] ?? '')) return undefined
  return finding(k, 'wrong-jar', [`${k.came(i)} a whole row at once, ${tick(short(g))}. The sign needs ${printed(k.w[i] ?? k.w[0]!)}.`], [`Printed whole, a list shows its brackets${k.c.lang === 'java' ? ' and commas' : ', commas and quotes'}. A loop prints the things one by one.`, isNumber(k.w[i] ?? '') && '`len` counts how many are in there.', 'A number in `[ ]` behind the name takes one of them out.'], { row: i })
}

/** One row, and only its marks are different. */
const marks: Rule = k => {
  const i = firstRow(k), flat = (s: string) => s.replace(/[^\p{L}\d\n]+/gu, '')
  if (!texts(k) || k.g.length !== k.w.length || i < 0 || flat(k.got) !== flat(k.want) || !flat(k.got)) return undefined
  const p = part(k.g[i]!, k.w[i]!), said = (s: string) => s.replace(/"/g, '')
  // The quotes that everybody can see are the ones people forget: "LAST CALL" and LAST CALL look the same when somebody says it.
  if (k.g[i] === said(k.w[i]!)) {
    const all = k.w[i] === `"${k.g[i]}"`, some = /"[^"]*"/.exec(k.w[i]!)?.[0] ?? '"'
    return finding(k, 'half-quote', [all ? `${k.came(i)} ${printed(k.g[i]!)} without quote marks. The sign needs one before it and one after it.` : `${k.came(i)} ${printed(k.g[i]!)}. On the sign it is \`${short(some, 24)}\`, with its quote marks.`], ['The outer quotes stay down here. For the sign, `\\"` goes in front of the words and behind them.', 'Marks count like letters. Copy the line of the sign from its first mark to its last.'], { row: i, col: p.col, ...(k.c.lang === 'python' && { fix: 'print("\\"HI\\"")' }) })
  }
  if (k.w[i] === said(k.g[i]!)) return finding(k, 'half-quote', [`${k.came(i)} ${printed(k.g[i]!)}. The sign has no quote marks on it.`], ['One pair of quotes round the words is enough. Those stay down here.'], { row: i, col: p.col })
  // A minus or a point inside a number is more than a mark.
  if (/\d$/.test(p.before) && /^\d/.test(p.after) && /[.]/.test(p.got + p.want)) return undefined
  const g = k.g[i]!, w = k.w[i]!, from = g.indexOf(w), ends = [g.slice(0, from), g.slice(from + w.length)].map(t => t.trim())
  const say = from > 0 && ends[0] && ends[1] ? `The ${mark(ends[0])} in front and the ${mark(ends[1])} at the end are too much.` : !p.got ? `There is a ${mark(p.want)} missing ${spot(p)}.` : !p.want ? `There is a ${mark(p.got)} too many ${spot(p)}.` : `I printed ${mark(p.got)} where ${mark(p.want)} belongs, ${spot(p)}.`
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
    const same = k.c.lang === 'java' ? (places(a) > places(b) ? 'A `double` always shows a point. An `int` never does.' : places(a) < places(b) ? '`String.format("%.2f", x)` writes two places after the point.' : 'A number has no zeros in front. `String.format("%03d", 7)` writes `007`.')
      : places(a) > places(b) ? ['A decimal always shows a point. `int()` makes a whole number of it, and `//` gives one straight away.', '`//` gives a whole number, without a point.', 'A sum with `/` always gives a number with a point.'] : places(a) < places(b) ? [/\.0$/.test(b) && /[^/]\/[^/]/.test(k.c.answer ?? '') && '`/` gives a number with a point, also when nothing is left over.', '`:.2f` in an f-string writes two places after the point.', 'A number with a point and one without are written in two ways.'] : ['A number has no zeros in front. A text keeps every one, and `f"{7:03}"` writes `007`.', 'A number has no zeros in front. A text keeps every one.']
    return finding(k, 'cut-coin', [`${says} It is the same number, written another way.`], same, at)
  }
  if (!Number.isInteger(y) && Math.trunc(y) === x) return finding(k, 'cut-coin', [`${says} The part after the point is gone.`], k.c.lang === 'java' ? 'Two whole numbers divide to a whole number. One of them has to be a decimal first.' : '`/` keeps the part after the point. `//` and `int()` drop it.', at)
  if (Number.isInteger(y) && Math.trunc(x) === y && x !== y) return finding(k, 'cut-coin', [`${says} Only the whole part was needed.`], k.c.lang === 'java' ? 'Two whole numbers divide to a whole number. A decimal in the sum keeps the rest.' : '`//` drops the part after the point. `/` keeps it.', at)
  // two boxes and three quarters are three boxes, and nobody rounded anything
  if (Number.isInteger(y) && Math.ceil(x) === y && !/\bround\(|:\.0f/i.test(k.c.answer ?? '')) return finding(k, 'cut-coin', [`${says} What is left over counts as one more.`], k.c.lang === 'java' ? 'A division of whole numbers drops the rest. `%` says how much that is.' : ['`//` drops what is left over, and `%` says how much that is.', '`//` drops what is left over.', 'A piece of one still counts as a whole one.'], at)
  if (places(a) > places(b) && Math.abs(x - y) <= 0.5 * 10 ** -places(b) + 1e-9) return finding(k, 'cut-coin', [`${says} ${places(b) ? `That is ${plural(places(b), 'place')} after the point.` : 'That is the nearest whole number.'}`], k.c.lang === 'java' ? '`Math.round(x)` goes to the nearest whole number. `%.2f` in a format writes exactly two places.' : '`round(x)` goes to the nearest whole number, and `round(x, 2)` keeps two places. `:.2f` in an f-string writes exactly two.', at)
  if (x === -y) return finding(k, 'mirror-wing', [`${says} It is the same number on the other side of zero.`], '`3 - 10` and `10 - 3` differ only in their sign. The first number is the one you start from.', at)
  const glue = k.given.flatMap(p => k.given.map(q => [bare(p.text), bare(q.text)] as const)).find(([p, q]) => isNumber(p) && isNumber(q) && p + q === a && Number(p) + Number(q) === y)
  if (glue) return finding(k, 'paper-number', [`${says} \`${glue[0]}\` and \`${glue[1]}\` were put side by side, not added.`], k.c.lang === 'java' ? 'Once there is a text, every `+` behind it glues. A sum in brackets is added up first.' : 'With text on both sides, `+` joins. `int()` makes a number out of digits.', at)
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
  return finding(k, 'crossed-sign', `${tick(`${x} ${op} ${y}`)} is ${tick(k.c.bad.gotText)}, and that is what came out. ${needs(k, tick(k.c.bad.wantText))}`, 'Work it out in your head, and see which mark you use there.')
}

// Rows of things ------------------------------------------------------------------

/** The things in a list that came out, and the ones that were needed: from the values, or from the way Java prints a list. */
interface Things { a: string[]; b: string[]; G: string; W: string; show(x: string): string; at: { row?: number } }
const inRow = (text: string): string[] | undefined => (text === '[]' ? [] : /^\[[^[\]]*\]$/.test(text) ? text.slice(1, -1).split(', ') : undefined)
function things(k: Look): Things | undefined {
  const { bad, check, value, lang } = k.c, want = check.want
  if (value) return isList(bad.got) && isList(want) ? { a: bad.got.map(x => JSON.stringify(x)), b: want.map(x => JSON.stringify(x)), G: tick(short(bad.gotText)), W: tick(short(bad.wantText)), show: x => tick(short(written(k, JSON.parse(x) as Json))), at: {} } : undefined
  const row = firstRow(k), a = inRow(k.g[row] ?? ''), b = inRow(k.w[row] ?? '')
  return lang === 'java' && a && b ? { a, b, G: printed(k.g[row]!), W: printed(k.w[row]!), show: x => printed(x), at: { row } } : undefined
}

const lists: Rule = k => {
  const t = things(k), { bad, check } = k.c, java = k.c.lang === 'java'
  if (!t) return undefined
  const { a, b, G, W, show, at } = t, came = `${k.came(at.row)} ${G}.`, need = needs(k, W)
  if (sameThings(a, b)) {
    if ([...a].reverse().join() === b.join()) return finding(k, 'mirror-wing', [a.length === 2 && `${came} ${need} The two have changed places.`, `${came} ${need} It is the same row from its other end.`, 'All of it is there, from last to first.'], java ? 'Sorting goes from small to big. `Collections.reverse(row)` turns a list round.' : '`[::-1]` turns a row round. `reverse=True` sorts from big to small.', at)
    return finding(k, 'shuffler', [`${came} All of it is there, in another order. ${need}`, 'All of it is there, in another order.'], 'The row keeps the order in which things went in, until something sorts it.', at)
  }
  const { got } = bad, { want } = check
  if (k.c.value && isList(got) && isList(want)) {
    if (a.length === b.length && got.every((x, i) => typeof x !== typeof want[i] && String(x) === String(want[i]))) return finding(k, 'paper-number', [`${came} ${need} They look alike, and one kind has quotes.`, 'They look alike, and one kind has quotes.'], 'Digits in quotes are text. `int()` makes a number of each one.')
    if (JSON.stringify(got.flat(9)) === JSON.stringify(want.flat(9))) return finding(k, 'wrong-jar', [`${came} ${W} was needed: the same things, packed another way.`, 'The same things are there, packed another way.'], '`.append()` puts a whole list in as one thing. `.extend()` puts its things in one by one.')
  }
  const pairs = align(a, b), there = new Set(pairs.map(([, j]) => j)), gone = b.map((_, j) => j).filter(j => !there.has(j)), j = gone[0]!, end = gone.length > 1 ? '' : j === 0 ? 'first' : j === b.length - 1 ? 'last' : ''
  if (pairs.length === a.length && end && a.length && k.wrong.length > 1 && k.wrong.every(n => sameEnd(k, n, end))) {
    return finding(k, 'miscount', [`${came} The ${end} one, ${show(b[j]!)}, is missing, and so it is on every wrong night.`, `The ${end} one, ${show(b[j]!)}, is missing, and so it is on every wrong night.`], 'Look at where the loop or the cut begins, and where it ends.', at)
  }
  return undefined
}
/** Is the first or the last one missing on this night as well? */
function sameEnd(k: Look, n: CheckResult, end: string): boolean {
  const { want } = k.c.task.checks[n.index]!, pair = k.c.value ? [n.got, want] : [inRow(seenText(n.gotText)), inRow(seenText(n.wantText))], [g, w] = pair
  return isList(g) && isList(w) && JSON.stringify(g) === JSON.stringify(end === 'first' ? w.slice(1) : w.slice(0, -1))
}

/** The first thing in the row that is missing, too much, or something else. */
const inPlace: Rule = k => {
  const t = things(k)
  if (!t) return undefined
  const { a, b, G, W, show, at } = t, came = `${k.came(at.row)} ${G}.`, need = needs(k, W), pairs = align(a, b)
  if (pairs.length === a.length && a.length < b.length) {
    const there = new Set(pairs.map(([, j]) => j)), gone = b.map((_, j) => j).filter(j => !there.has(j)), j = gone[0]!
    return finding(k, 'plain-moth', [`${came} ${gone.length > 1 ? `${gone.length} things are missing, first ${show(b[j]!)}` : `${tall(show(b[j]!))} is missing`}.`, `${show(b[j]!)} is missing.`], need, at)
  }
  if (pairs.length === b.length && a.length > b.length) {
    const kept = new Set(pairs.map(([i]) => i)), i = a.findIndex((_, i) => !kept.has(i)), x = a[i]!, more = a.filter(y => y === x).length - b.filter(y => y === x).length
    const over = `is ${!b.includes(x) || more < 1 ? 'too much' : more === 1 ? 'in it once too often' : `in it ${more} times too often`}`
    return finding(k, 'plain-moth', [`${came} ${tall(show(x))} ${over}.`, `${show(x)} ${over}.`], need, at)
  }
  const i = a.findIndex((x, i) => x !== b[i]), away = a.filter((x, i) => x !== b[i]).length
  if (a.length === b.length) return finding(k, 'plain-moth', [`${came} In place \`${i}\` stands ${show(a[i]!)}, and ${show(b[i]!)} was needed${away > 1 ? ' there' : ''}.`, `In place \`${i}\` stands ${show(a[i]!)}, and ${show(b[i]!)} was needed.`], 'Places start at `0`. Find the line that puts something in that place.', at)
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

/** What is given, is another value on another night, and never comes up on that line of the code: `jars` and `eaten`. */
function unused(k: Look, row?: number): { names: string; many: boolean } | undefined {
  const sets = k.c.task.checks.map(n => given(k.c, n)), code = row === undefined ? k.c.code : rowsOf(k.c.code)[(k.line(row) ?? 0) - 1] ?? k.c.code
  const left = k.given.map(g => g.name).filter(name => new Set(sets.map(s => s.find(g => g.name === name)?.text)).size > 1 && !new RegExp(`\\b${name}\\b`).test(noText(code))), last = left.at(-1)
  return last && left.length < 4 ? { names: left.length > 1 ? `${left.slice(0, -1).map(tick).join(', ')} and ${tick(last)}` : tick(last), many: left.length > 1 } : undefined
}
/** Every night came out the same, and the nights are not: the row it shows in, and the words for it. */
function alike(k: Look): { row: number; text: string | undefined; say: Ways } | undefined {
  const ran = k.c.report.checks.filter(n => !n.error), rows = ran.map(n => rowsOf(n.gotText)), wants = ran.map(n => rowsOf(n.wantText))
  if (ran.length < 3) return undefined
  const whole = ran.every(n => n.gotText === ran[0]!.gotText) && new Set(wants.map(w => w.join('\n'))).size > 1
  // (a row the sign has too, a bit further down, isn't the one that's wrong)
  const row = whole ? 0 : k.c.value ? -1 : k.g.findIndex((g, i) => g !== k.w[i] && !k.w.includes(g) && rows.every(r => r[i] === g) && new Set(wants.map(w => w[i])).size > 1)
  if (row < 0 || (whole && !k.c.value && k.g.length === 1 && k.w.length > 1 && k.w.includes(k.g[0]!))) return undefined
  const text = whole && !k.c.value && k.g.length > 1 ? undefined : k.c.value ? k.c.bad.gotText : k.g[row]!
  return { row, text, say: [`${k.came(row)} ${text === undefined ? 'the same thing' : k.c.value ? tick(short(text)) : printed(text)}, tonight and every other night. The nights are not the same.`, 'Out came the same thing every night. The nights are not the same.'] }
}
/** `print("bags")`, and the sign has `bags 7`: what came out is right, and it isn't all of that line yet. */
const begun: Rule = k => {
  const i = firstRow(k), g = (k.g[i] ?? '').trim(), w = (k.w[i] ?? '').trim(); if (!texts(k) || k.c.value || i < 0 || !g || !w) return undefined
  const front = w.startsWith(`${g} `), rest = front ? w.slice(g.length).trim() : w.endsWith(` ${g}`) ? w.slice(0, -g.length).trim() : ''; if (!rest) return undefined
  // `print("YOURS")` where it should be `NOT YOURS`: that is another answer, and no word is missing
  if (!front && /["']/.test(rowsOf(k.c.code)[(k.line(i) ?? 0) - 1] ?? '')) return undefined
  if ((k.g[i + 1] ?? '').trim() === rest && front) return finding(k, 'folded-line', [`${k.came(i)} ${printed(g)}, and ${printed(rest)} stands on a line of its own. The sign has both on one line.`], k.c.lang === 'java' ? '`println` ends its line. `print` stays on it.' : 'Every `print` makes a new line. A comma between two things in one `print` keeps them together.', { row: i })
  return finding(k, 'plain-moth', [`${k.came(i)} ${printed(g)}. That is right, and ${printed(rest)} is missing ${front ? 'behind' : 'in front of'} it.`], k.c.lang === 'java' ? '`+` puts a second thing on the same line.' : 'A comma in `print` puts a second thing on the same line, with a space between them.', { row: i, ...(k.c.lang === 'python' && { fix: 'print("cups", cups)' }) })
}
/** `print("type")`: the word for a tool went up, and the tool stayed in its box. */
const toolInQuotes: Rule = k => {
  const i = k.c.lang === 'python' && !k.c.value ? firstRow(k) : -1, word = (k.g[i] ?? '').trim(), line = i < 0 ? undefined : k.line(i); if (!line || !/^(type|len|sum|max|min|round|sorted|int|str|float)$/.test(word) || k.w.includes(word)) return undefined
  return new RegExp(`(["'])${word}\\1`).test(rowsOf(k.c.code)[line - 1] ?? '') ? finding(k, 'name-tag', `${k.came(i)} the word \`${word}\`. In quotes it is only a word.`, `Without quotes, and with something in \`( )\` behind it, \`${word}\` goes to work.`, { row: i }) : undefined
}
/** `lamp and n <= 9`, where `lamp` is a number: half a question that is always a yes. */
const halfQuestion: Rule = k => {
  const tree = k.c.lang === 'python' ? k.r?.room.trees.get('') : undefined; if (!tree) return undefined
  let lone: { line: number; op: string; text: string; no?: boolean } | undefined
  walk(tree, { expr: x => {
    if (lone || x.k !== 'bool' || !x.xs.some(e => e.k === 'cmp') || !k.walk.ran.has(x.line)) return
    const e = x.xs.find(e => e.k === 'name' && k.given.some(g => g.name === e.id && isNumber(g.text)))
    if (e?.k === 'name') lone = { line: x.line, op: x.op, text: e.id }
    // `call == "SOLD" or ""`: words alone count as a yes, and nothing between the quotes as a no
    const word = x.xs.find(q => q.k === 'str')
    if (!lone && word?.k === 'str') lone = { line: x.line, op: x.op, text: short(source(k.c.code, word), 14), no: !word.v }
  } })
  if (!lone) return undefined
  const word = /^\s*(if|elif|while)\b/.exec(rowsOf(k.c.code)[lone.line - 1] ?? '')?.[1]
  return finding(k, 'wrong-hinge', `Line ${lone.line} has \`${lone.text}\` on its own beside \`${lone.op}\`. That is half a question, and it counts as ${lone.no ? 'no' : 'yes'}.`, [!/^["']/.test(lone.text) && `Write a whole question on each side of \`${lone.op}\`. Two numbers that belong together are added up first, with \`+\`.`, `Say the name again, so there is a whole question on each side of \`${lone.op}\`.`].filter(w => typeof w === 'string'), { line: lone.line, fix: word ? `${word} n > 2 and n < 9:` : 'print(n > 2 and n < 9)' })
}
/** The same because it was typed in, and no question stands on the way to it. */
const frozen: Rule = k => {
  const same = alike(k), literal = same && bare(same.text ?? k.g[0]!)
  if (!same || !literal || /^(True|False|true|false|0|1|-1)$/.test(literal) || k.heard()?.asks.length) return undefined
  const line = rowsOf(k.c.code).findIndex(r => r.includes(`"${literal}"`) || r.includes(`'${literal}'`) || (isNumber(literal) && new RegExp(`(?<![\\w.])${literal.replace('.', '\\.')}(?![\\w.])`).test(r))) + 1
  const n = unused(k)
  return line ? finding(k, 'frozen-answer', same.say, [n && `${n.names} ${n.many ? 'change' : 'changes'} from night to night. A typed value does not.`, 'What you are given changes from night to night. A typed value does not.'], { line }) : undefined
}
const always: Rule = k => {
  const same = alike(k)
  const n = same && unused(k, k.c.value ? undefined : same.row)
  return same && finding(k, 'plain-moth', same.say, [n && `Use ${n.names}${k.c.value ? '' : ' on that line'}. ${n.many ? 'They change' : 'It changes'} from night to night.`, 'Something you are given has to reach that line, or it says the same for ever.'], { row: same.row })
}

/** The answer is the opposite, every time. */
const opposite: Rule = k => {
  const { checks } = k.c.report, yes = /^(True|true)$/, no = /^(False|false)$/, pair = (n: CheckResult) => (yes.test(n.gotText) && no.test(n.wantText)) || (no.test(n.gotText) && yes.test(n.wantText))
  if (!pair(k.c.bad)) return undefined
  if (checks.length > 2 && checks.every(pair) && new Set(checks.map(n => n.gotText)).size === 2) return finding(k, 'mirror-wing', `Every night the answer is the opposite. ${k.came()} \`${k.c.bad.gotText}\`, and ${needs(k, `\`${k.c.bad.wantText}\``)}`, 'Read the question out loud with tonight\'s values in it. Then say yes or no.')
  return undefined
}

const EDGES: [test: (texts: string[]) => boolean, say: (at: Given) => string, more: string][] = [
  [t => t.length === 1 && /^(\[\]|\(\)|\{\}|set\(\)|""|''|List\.of\(\)|Map\.of\(\)|new ArrayList<\w*>\(\)|new \w+\[(0\]|\]\s*\{\s*\}))$/.test(t[0]!), at => `Tonight \`${at.name}\` is empty, ${tick(short(at.text))}.`, 'Nothing at all is a case of its own. Walk through the lines with it, and say what has to come out.'],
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
    // (the first line that came out wrong, and not the first line of all: that one may be right)
    const row = k.c.value ? undefined : firstRow(k), out = `${k.came(row)} ${k.c.value ? tick(short(k.c.bad.gotText)) : printed(k.g[row!] ?? '')}. ${needs(k, k.c.value ? tick(short(k.c.bad.wantText)) : printed(k.w[row!] ?? ''))}`
    if (row === -1) return finding(k, 'forgotten-corner', `${say(at)} Every other night is right.`, more) // (a line is missing, and none is wrong)
    return finding(k, 'forgotten-corner', [`${say(at)} ${out} Every other night is right.`, `${say(at)} ${out}`, `${say(at)} Every other night is right.`], more, row === undefined ? undefined : { row })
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
  const i = Math.max(0, firstRow(k)), text = printed(k.g[i] ?? ''), row = rowsOf(k.c.code)[(k.line(i) ?? 0) - 1] ?? ''
  const typed = /^\s*(?:print|System\.out\.println)\(\s*(?:"([^"]*)"|'([^']*)'|(-?\d+))\s*\);?\s*$/.exec(row)?.slice(1).includes(k.g[i] ?? '')
  if (typed) return finding(k, 'plain-moth', `${k.came(i)} ${text}. ${needs(k, printed(k.w[i] ?? k.w[0]!))}`, `${tall(text)} is typed into that line, so it says ${text} whenever I come there.`, { row: i })
  return finding(k, 'plain-moth', [`${k.came(i)} ${printed(k.g[i] ?? '')}. ${needs(k, printed(k.w[i] ?? k.w[0]!))}`, 'What came out is not what the sign has.'], tonight(k), { row: i })
}

/** From the most certain to the least. The last one always has something to say. */
/** tools that only work something out: whoever calls one and does nothing with the answer has lost it */
const ONLY_GIVES = /^(type|len|sum|max|min|int|str|float|bool|round|abs|sorted|list|tuple|range|\.(upper|lower|title|capitalize|strip|lstrip|rstrip|replace|split|join|find|count|index|startswith|endswith|keys|values|items|get|format|read))$/
/**
 * A line Python can read and that never does anything: words without `print`, `print` without its parentheses, a sum about `hook` that nobody puts back
 * into it. Nobody writes those on purpose, so they are the first thing to tell, whatever came out. `answer` is a program that does the job: it tells
 * which names are meant to change.
 */
export function idleLine(code: string, answer = ''): Finding | undefined {
  const rows = rowsOf(code), moves = (n: string): boolean => new RegExp(`(?:^|\\n)\\s*${n}\\s*(?:[-+*/%]|//)?=(?!=)`).test(`${answer}\n${code}`)
  const note = /^\s*#/m.test(answer) && !code.includes('#') // a note for people is missing, and the house itself says so
  for (const [i, r] of rows.entries()) {
    const row = r.trim(), at = { line: i + 1 }
    if (note && row && !/[=(]|^print\b/.test(row)) continue
    if (/^(["']{3})/.test(row)) return undefined // a long note, or a long text over several lines
    if (/^\(?\s*(?:"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')\s*\)?\s*;?$/.test(row)) return { species: 'dropped-result', ...at, say: `Line ${i + 1} has no \`print\`, so I do not say it.`, more: 'Only `print` puts something on the sign.', fix: 'print("hi")' }
    if (/^print\s*;?$/.test(row)) return { species: 'silent-bell', ...at, say: `Line ${i + 1} says \`print\` and nothing behind it, so I do nothing.`, more: 'Even an empty line needs its `( )`.', fix: 'print()' }
    const sign = /^print\s*([:=](?!=)|\[|<|-|\+|,|\.)/.exec(row)?.[1]
    if (sign) return { species: 'silent-bell', ...at, say: `Line ${i + 1} has \`${sign}\` behind \`print\`. I need \`( )\` there.`, more: 'What goes on the sign stands between `(` and `)`.', fix: 'print("hi")' }
    const label = /^([A-Za-z_]\w*)\s*:\s*[^=\s][^=]*$/.exec(row)?.[1]
    if (label && !/^(?:else|try|finally|lambda|if|for|while|def|class|with|elif|except)$/.test(label)) return { species: 'crossed-sign', ...at, say: `Line ${i + 1} has \`:\` behind \`${label}\`, so nothing goes in there.`, more: 'A `=` puts what is on its right under the name on its left.', fix: label === 'pet' ? 'cat = "Milo"' : 'pet = "Milo"' }
    const asks = /^([A-Za-z_]\w*)\s*==\s*[^=]+$/.exec(row)?.[1]
    if (asks && moves(asks)) return { species: 'crossed-sign', ...at, say: `Line ${i + 1} asks with \`==\`, and nobody hears the answer. Nothing new goes into \`${asks}\`.`, more: 'To put something new in there, use one `=`.', fix: 'count = 5' }
    const sum = /^([A-Za-z_]\w*)\s*(?:[-+*/%]|\/\/)\s*[-+]?[\w.]+(?:\s*[-+*/%]\s*[\w.]+)*$/.exec(row)?.[1]
    // the job shows exactly this, and nothing here shows anything
    if (sum && !rows.some(q => /\bprint\b/.test(q)) && answer.split('\n').some(q => q.replace(/\s/g, '') === `print(${row.replace(/\s/g, '')})`)) return { species: 'dropped-result', ...at, say: `Line ${i + 1} works out ${tick(short(row))}, and then it is gone. No \`print\` takes it.`, more: 'Only `print` puts something on the sign.', fix: 'print(9 - 2)' }
    if (sum && moves(sum)) return { species: 'dropped-result', ...at, say: `Line ${i + 1} works out ${tick(short(row))}, and then it is gone. Nothing new goes into \`${sum}\`.`, more: `Begin the line with \`${sum} =\`. Then the new value goes in there.`, fix: sum === 'coins' ? 'cups = cups + 5' : 'coins = coins + 5' }
  }
  return undefined
}

/** `hook = -2`, where the hook has to go down by 2 from where it is: the old value was forgotten. `answer` proves that it is needed. */
export function forgotten(code: string, answer: string): Finding | undefined {
  for (const [i, r] of rowsOf(code).entries()) {
    const [, name, sign = '', n] = /^\s*([A-Za-z_]\w*)\s*=\s*([-+]?)\s*(\d+(?:\.\d+)?)\s*$/.exec(noText(r)) ?? []
    if (!name || !new RegExp(`(?:^|\\n)\\s*${name}\\s*=\\s*${name}\\s*[-+]\\s*${n}\\s*(?:\\n|$)`).test(answer)) continue
    return { species: 'crossed-sign', line: i + 1, say: `Line ${i + 1} puts \`${sign}${n}\` into \`${name}\`. What was in there is gone.`, more: 'To go on from the old value, it has to be on the right too.', fix: name === 'coins' ? 'cups = cups + 5' : 'coins = coins + 5' }
  }
  return undefined
}

/** A function of the player's own that only works something out: it has a `return`, and it shows and changes nothing. */
function onlyGives(code: string, name: string): boolean {
  const all = rowsOf(code), at = all.findIndex(r => new RegExp(`^\\s*def\\s+${name}\\s*\\(`).test(r)); if (at < 0) return false
  const edge = all[at]!.search(/\S/), end = all.findIndex((r, i) => i > at && !!r.trim() && r.search(/\S/) <= edge), inside = all.slice(at + 1, end < 0 ? undefined : end).map(noText)
  return inside.some(r => /^\s*return\s+\S/.test(r)) && !inside.some(r => /\bprint\s*\(|\b(?:global|nonlocal|del)\b|\.\w+\s*\(|\w\.\w+\s*[-+*/]?=(?!=)|\]\s*[-+*/]?=(?!=)/.test(r))
}
/** `line.join(name)` with a class of our own whose `join` hands nothing back: that isn't the one of the texts, and it's there because it does something */
function ours(k: Look, tool: string): boolean {
  const all = rowsOf(`${k.c.check.setup ?? ''}\n${k.c.code}`).map(noText), at = tool.startsWith('.') ? all.findIndex(r => new RegExp(`^\\s*def\\s+${tool.slice(1)}\\s*\\(`).test(r)) : -1; if (at < 0) return false
  const edge = all[at]!.search(/\S/), end = all.findIndex((r, i) => i > at && !!r.trim() && r.search(/\S/) <= edge)
  return !all.slice(at + 1, end < 0 ? undefined : end).some(r => /^\s*return\s+\S/.test(r))
}
/** what the night itself brings along: its functions and its names */
const setup = (k: Look): Stmt[] => treeOf(k.c.lang, k.c.check.setup ?? '') ?? []
/** A line that works something out or asks something, and then does nothing with it. */
const dropped: Rule = k => {
  const idle = k.c.lang === 'python' && !k.c.value ? idleLine(k.c.code, k.c.answer) : undefined
  if (idle) return idle
  const tree = k.c.lang === 'python' ? k.r?.room.trees.get('') : undefined
  let lost: (Stmt & { k: 'expr' }) | undefined
  if (tree) walk(tree, { stmt: (s, _b, i, around) => {
    if (lost || s.k !== 'expr' || !k.walk.ran.has(s.line)) return
    if (rowsOf(k.c.answer ?? '').some(r => r.trim() === (rowsOf(k.c.code)[s.line - 1] ?? '').trim())) return // (the very same line stands alone in the town's program too: `int(input())` in a `try`)
    const { x } = s
    if (x.k === 'str' ? around.at(-1)?.k !== 'def' && !(i === 0 && around.length) : x.k === 'call' ? (ONLY_GIVES.test(called(x)) && !ours(k, called(x))) || onlyGives(k.c.code, called(x)) || onlyWorksOut([setup(k), tree], called(x)) : ['num', 'name', 'bin', 'cmp', 'bool', 'sub', 'items', 'format', 'attr', 'un', 'lit'].includes(x.k)) lost = s
  } })
  if (!lost) return undefined
  const { x } = lost, home = calledIn(k.c), at = { line: lost.line }, told = tick(short(source(k.c.code, x), 26))
  // `x * 2` in a loop, and the list for it stays empty: that says more about the same mistake.
  const hungry = loose(k), into = hungry?.species === 'stale-loaf' ? /`(\w+)`/.exec([hungry.say].flat()[0] || '')?.[1] : undefined
  if (hungry && into) return { ...hungry, ...at, span: undefined, say: [`Line ${lost.line} works out ${told}, and then it is gone. No line puts anything in \`${into}\`.`, `Line ${lost.line} works something out, and then it is gone. No line puts anything in \`${into}\`.`] }
  if (x.k === 'cmp' && x.ops.length === 1 && x.ops[0] === '==' && x.l.k !== 'str' && x.l.k !== 'num') return finding(k, 'crossed-sign', `Line ${lost.line} asks with \`==\`, and nobody hears the answer.`, 'To save something under a name, use one `=`.', { ...at, fix: 'count = 5' })
  // `float(left)` on a line of its own, and later somebody works with `left`: what comes out has to go somewhere
  const [, tool, inside, before] = /^(?:(int|float|str|round|abs|sorted)\(\s*([A-Za-z_]\w*)\s*\)|([A-Za-z_]\w*)(?:\.(?:upper|lower|title|capitalize|strip|lstrip|rstrip|replace|split)\([^()]*\))+)$/.exec(source(k.c.code, x)) ?? [], name = inside ?? before, from = lost.line
  if (name && k.c.lang === 'python' && rowsOf(k.c.code).some((r, i) => i >= from && new RegExp(`(?<![\\w.])${name}(?!\\w)`).test(noText(r)))) return finding(k, 'dropped-result', [`Line ${from} works out ${told}, and then it is gone. \`${name}\` stays as it was.`, `Line ${from} works something out, and then it is gone. \`${name}\` stays as it was.`], `Begin the line with \`${name} =\`. Then the new value goes in there.`, { ...at, fix: tool ? `cups = ${tool}(cups)` : 'word = word.upper()' })
  // `fare(km)` alone in a loop, where a sum was meant to grow
  const grows = x.k === 'call' ? /^\s+([A-Za-z_]\w*)\s*(?:\+=|=\s*\1\s*\+)/m.exec(k.c.answer ?? '')?.[1] : undefined
  if (grows && new RegExp(`^\\s*${grows}\\s*=(?!=)`, 'm').test(k.c.code) && /^\s*(?:for|while)\b/m.test(k.c.code)) return finding(k, 'dropped-result', `Line ${lost.line} works out ${told}, and then it is gone. Nothing goes into \`${grows}\`.`, [`Begin the line with \`${grows} +=\`. Then it is added to what is in there.`, `Add it to \`${grows}\` in every round.`], { ...at, fix: grows === 'coins' ? 'cups += 5' : 'coins += 5' })
  const plain = x.k === 'name' || x.k === 'str' || x.k === 'num' || x.k === 'attr', word = home && k.c.value ? 'return' : 'print'
  return finding(k, 'dropped-result', [`Line ${lost.line} ${plain ? 'says' : 'works out'} ${told}, and then it is gone. No \`${word}\` takes it.`, `Line ${lost.line} works something out, and then it is gone. No \`${word}\` takes it.`],
    word === 'print' ? 'Only `print` puts something on the sign.' : '`return` hands the answer to whoever called.', at)
}

/** `total = total, ring`: a comma where a sign was meant, and out comes `(3, 4)`. */
const sideways: Rule = k => {
  const line = k.c.lang === 'python' && /\(.*, /.test(k.got) && !/\(/.test(k.want) ? sideBySide(rowsOf(k.c.code)) : 0
  const instead = line ? insteadOfComma(rowsOf(k.c.code)[line - 1]!, k.c.answer ?? '') : undefined
  return instead && k.walk.ran.has(line) ? finding(k, 'crossed-sign', `On line ${line} a comma stands between two things, so I keep both, side by side.`, instead.more, { line, fix: instead.fix }) : undefined
}

const RULES: Rule[] = [printInside, dropped, gap, plainly, sideways, andAdds, unrung, asksFirst, neverMoved, noBraces, noRoad, blank, empty, otherKind, roundBrackets, capitals, spaces, separate, lineBreaks, address, itself, sumInQuotes, within, label, toolInQuotes, order, words, halfQuestion, begun, nothingUsed, each, noQuestion, typedPlace, noWord, frozen, opposite, corner, otherSign, bigDecimal, numbers, marks, inBrackets, loose, turned, thrown, byOne, lists, tooMany, tooFew, told, always, inPlace, dictionaries, piece, plain]

/** `and` never adds, whatever else would light tonight. And with half a question beside `and`, turning a mark round may light this one night, but that isn't what went wrong. */
export function halfAsked(c: Case, r: Rehearsal): Finding | undefined {
  const k = look(c, r)
  // (`float(left)` on a line of its own does nothing, and then two texts are compared: that line is the reason, whichever way the mark stands)
  return ask([andAdds, printInside, dropped, plainly, gap], k) ?? (r.slip && /^(?:flip|edge|logic|test)$/.test(r.slip.slip) ? halfQuestion(k) : undefined)
}

/** Before an error came: a line that works something out for nobody, or a line that is missing in a loop. Either one is a mistake whatever the error says. */
export const before = (c: Case, r: Rehearsal): Finding | undefined => ask([dropped, gap], look(c, r))

export function shapeFinding(c: Case, r?: Rehearsal): Finding {
  const k = look(c, r)
  return ask(RULES, k) ?? plain(k)!
}

function look(c: Case, r?: Rehearsal): Look {
  const walk = follow(c), got = c.value ? bare(c.bad.gotText) : seenText(c.bad.gotText), want = c.value ? bare(c.bad.wantText) : seenText(c.bad.wantText), call = calledIn(c)
  // The call as it stands, unless the player's function is only a part of it.
  const alone = call && new RegExp(`^${call.name}\\(`).test(c.check.call ?? '') && split((c.check.call ?? '').slice(call.name.length + 1, -1)).length === call.args.length
  const asked = alone ? tick(short(`${call.name}(${call.args.join(', ')})`, 30)) : 'The call'
  // What the night prints by itself came back from the player's method, so the moth sits on the line that handed it over.
  const line = (row = 0, col = 0): number | undefined => (c.value ? walk.left?.line ?? call?.line : printedAt(walk, row, col) ?? walk.rows[row]?.back)
  const night = shownBy(c), own = walk.rows.findIndex(r => r.line)
  const shown = (row: number): string | undefined => {
    const x = walk.whole && (own < 0 || row < own) ? night[row] : undefined, only = x && (/^Arrays\.(?:toString|deepToString)\((\w+)\)$/.exec(x)?.[1] ?? (/\(/.test(x) ? undefined : x))
    return x && (only ? `Printing ${tick(short(only, 30))} gave` : `${tick(short(x, 34))} gave`)
  }
  let heard: { h: Heard | undefined } | undefined
  const k: Look = {
    heard: () => (heard ??= { h: listen(k) }).h,
    c, r, walk, got, want, g: rowsOf(got), w: rowsOf(want), given: given(c),
    wrong: [c.bad, ...c.report.checks.filter(n => n !== c.bad && !n.ok && !n.error)],
    came: (row = 0, col) => { const l = printedAt(walk, row, col ?? 0); return c.value ? `${asked} gave` : l ? `Line ${l} printed` : shown(row) ?? 'I printed' },
    line,
  }
  return k
}
