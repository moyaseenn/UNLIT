/**
 * Every Python error a beginner meets, in words about this very line.
 *
 * Rows are tried from top to bottom, and the first that fits speaks. A row knows
 * the kind of error, the words Python used, and the facts that came with it. It
 * may look at the code, and it may say nothing when the code tells another story.
 */
import { slips } from '../git/spelling'
import type { RunError } from '../types'
import { split } from './evidence'
import { HANDY } from './handy'
import { bare, quietly } from './look'
import { aboveLoop, askedOnly, calledOtherwise, madeOtherwise, stuckLoop } from './made'
import { endedIn, hung, short, tall, tick, type Finding, type Ways } from './say'

export interface Trouble {
  error: RunError
  code: string
  /** the lines of the file the error is in */
  rows: string[]
  /** where it is, from 1; 0 when Python named no line */
  line: number
  /** the values the failing piece was made from, as they are written, when they are known */
  parts: string[]
  /** what somebody typed in, in a night with input */
  typed: string[]
  /** names that have a value before the program begins */
  known: string[]
  /** a program that does this job, as far as it's known: it tells whether anything goes on the sign here, and whether any words in quotes are needed */
  answer: string
}

export interface Look extends Trouble {
  m: RegExpExecArray
  /** 'Line 3' */
  L: string
  row: string
  /** the code Python points at */
  piece: string
  /** what stands behind it on the line */
  rest: string
  d: Record<string, string>
  /** how many spaces a line starts with */
  indent(line: number): number
}

export type Told = Partial<Finding> & { say: Ways }
export type Row = [kind: RegExp, words: RegExp, species: string, tell: (k: Look) => Told | undefined]

const KINDS: Record<string, string> = {
  str: 'a text', int: 'a number', float: 'a decimal', bool: 'a yes or no', list: 'a list', tuple: 'a tuple', dict: 'a dictionary', set: 'a set', NoneType: 'nothing at all', function: 'a function',
  builtin_function_or_method: 'a tool', method: 'a tool', method_descriptor: 'a tool', type: 'a kind of value', module: 'a box of tools', range: 'a range', generator: 'a generator', dict_keys: 'a row of keys', dict_values: 'a row of values', dict_items: 'a row of pairs', deque: 'a deque', sequence: 'a row',
}
const kind = (type: string | undefined): string => (type === undefined ? 'something else' : KINDS[type] ?? `a \`${type}\``)
const noText = (row: string): string => row.replace(/(["'])(?:\\.|(?!\1).)*\1/g, m => m[0] + '_'.repeat(m.length - 2) + m[0]).replace(/#.*/, '')
const names = (row: string): string[] => noText(row).match(/[A-Za-z_]\w*/g) ?? []
/** the lines that give this name a value */
const setOn = (k: Trouble, name: string): number[] => k.rows.flatMap((r, i) => (new RegExp(`(?:^|[\\s(,;])${name}\\s*(?:[-+*/%]=|=(?!=))|\\bfor\\s+(?:\\w+\\s*,\\s*)*${name}\\b|\\bas\\s+${name}\\b`).test(noText(r)) ? [i + 1] : []))
/** the def a line stands in, from 1, or 0 */
function homeOf(k: Trouble, line: number): number {
  for (let i = line - 1, edge = indentOf(k.rows[line - 1] ?? ''); i >= 0; i--) {
    const r = k.rows[i]!, at = indentOf(r)
    if (r.trim() && at < edge) { if (/^\s*def\b/.test(r)) return i + 1; edge = at }
  }
  return 0
}
const indentOf = (row: string): number => row.length - row.trimStart().length
/** the last line of code above this one, from 1, or 0 */
const codeAbove = (k: Trouble, line: number): number => k.rows.slice(0, Math.max(0, line - 1)).findLastIndex(r => r.trim() && !r.trimStart().startsWith('#')) + 1
const firstWord = (row: string): string => tick(/^\W*\w*/.exec(row.trim())![0])
/**
 * A line at the left edge, with lines of one function above and below it. The one below can't be read, and it is not the one that is wrong: a `return` further
 * on belongs to that function, and it would stand outside of it.
 */
function tooFarOut(k: Look): Told | undefined {
  const line = codeAbove(k, k.line), row = k.rows[line - 1] ?? '', over = codeAbove(k, line), at = k.indent(k.line), home = /^\s*def\s+(\w+)/.exec(k.rows[homeOf(k, over) - 1] ?? '')?.[1]
  if (!line || !home || /^\s*(?:def|class)\b/.test(row) || homeOf(k, line) || k.indent(over) < at) return undefined
  const below = k.rows.slice(k.line - 1), end = below.findIndex(r => r.trim() && indentOf(r) < at), own = end < 0 ? below : below.slice(0, end)
  if (!own.some(r => /^\s*return\b/.test(r))) return undefined
  return { line, span: undefined, say: `Line ${line} stands too far to the left. The lines above and below it belong to \`${home}\`.`, more: `Go in front of ${firstWord(row)} and press the space bar until it stands right above the first letter of line ${k.line}.` }
}
/** One line alone starts 5 spaces in, right under a `:`, and everything after it starts 4 spaces in. The one that is alone is the crooked one. */
function crooked(k: Look): Told | undefined {
  const line = codeAbove(k, k.line), over = codeAbove(k, line), at = k.indent(k.line), one = k.indent(line)
  if (!over || !/:\s*(?:#.*)?$/.test(k.rows[over - 1]!) || at !== k.indent(over) + 4 || Math.abs(one - at) > 3) return undefined
  return { line, span: undefined, say: `Line ${line} starts ${spaces(one)}, and line ${k.line} starts ${at}. They belong together, and only line ${line} stands crooked.`, more: `Go in front of ${firstWord(k.rows[line - 1]!)} and press \`Backspace\` until it stands right above the first letter of line ${k.line}.` }
}
/**
 * `fare(rides)`, and the mistake shows inside `fare`, on a line nobody wrote tonight:
 * the call handed over a whole row where the function takes one of them.
 */
function wholeCall(k: Look): Told | undefined {
  const home = homeOf(k, k.line), [, fn, inside] = /^\s*def\s+(\w+)\s*\(([^)]*)\)/.exec(k.rows[home - 1] ?? '') ?? []
  const one = inside?.split(',').map(p => p.trim().split(/\W/)[0]!).find(p => names(k.piece || k.row).includes(p))
  if (!fn || !one || setOn(k, one).some(l => l > home && l <= k.line)) return undefined
  const at = k.rows.findIndex((r, i) => i + 1 !== home && new RegExp(`\\b${fn}\\s*\\(\\s*[A-Za-z_]\\w*\\s*\\)`).test(noText(r))) + 1, row = at && new RegExp(`\\b${fn}\\s*\\(\\s*([A-Za-z_]\\w*)`).exec(k.rows[at - 1]!)?.[1]
  return row ? { line: at, span: undefined, species: 'wrong-jar', say: `Line ${at} hands \`${fn}\` all of \`${row}\` at once. It works with one at a time.`, more: `Go through \`${row}\` with a \`for\`, and hand over one each time round.`, fix: 'for cup in cups:\n    total += price(cup)' } : undefined
}
/** `total + rings` inside `for n in rings`: all of them, where the one in my hand was meant. */
function wholeRow(k: Look): Told | undefined {
  const here = names(k.piece || k.row)
  for (let i = k.line - 2, edge = indentOf(k.row); i >= 0; i--) {
    const r = k.rows[i]!, at = indentOf(r)
    if (!r.trim() || at >= edge) continue
    edge = at
    const [, one, all] = /^\s*for\s+(\w+)\s+in\s+(\w+)\s*:/.exec(r) ?? []
    if (one && all && here.includes(all)) return { species: 'wrong-jar', say: `${k.L} takes \`${all}\`, and that is all of them. \`${one}\` is one of them.`, more: `Every time round, \`${one}\` is the next one. Work with that.`, fix: one === 'egg' ? 'for coin in coins:\n    total = total + coin' : 'for egg in eggs:\n    total = total + egg' }
  }
  return undefined
}
/** `peg[shirts]` where `shirts[peg]` was meant. */
function turnedRound(k: Look): boolean {
  const [, a, b] = /\b([A-Za-z_]\w*)\[\s*([A-Za-z_]\w*)/.exec(noText(k.row)) ?? []
  return !!a && !!b && new RegExp(`\\b${b}\\[\\s*${a}\\b`).test(noText(k.answer))
}
/** `"weight" <= 20`: the quotes stand round a name that has a value, so I get the word and not what is in it. */
function nameInQuotes(k: Look): Told | undefined {
  const name = [...k.row.matchAll(/(["'])([A-Za-z_]\w*)\1/g)].map(m => m[2]!).find(n => k.known.includes(n) || setOn(k, n).some(l => l < k.line))
  return name ? { species: 'name-tag', say: [`${k.L} has \`${name}\` in quotes, so I take the word, and not what is in it.`, `${k.L} has a name in quotes, so I take the word, and not what is in it.`], more: 'Without the quotes, a name gives its value.', fix: new RegExp(`\\[\\s*["']${name}["']`).test(k.row) ? 'print(cups[n])' : new RegExp(`\\brange\\(.*["']${name}["']`).test(k.row) ? 'range(3, end)' : name === 'age' ? 'print(size > 5)' : 'print(age > 5)' } : undefined
}
const DIGITS = /^(["'])-?\d+(?:\.\d+)?\1$/, PLAIN_NUMBER = /^-?\d+(?:\.\d+)?$/
/** `left + 3`, and `left` is a text: which names of the piece got digits in quotes, or a number without them, and where. */
function dressed(k: Look): string | undefined {
  const from = [...new Set(names(k.piece || k.row))].flatMap(name => { const at = setOn(k, name), right = at.length === 1 ? /=(?!=)\s*(.+?)\s*$/.exec(k.rows[at[0]! - 1]!)?.[1] : undefined; return right ? [{ name, line: at[0]!, right }] : [] })
  const quoted = from.filter(f => DIGITS.test(f.right)), plain = from.filter(f => PLAIN_NUMBER.test(f.right)), word = k.parts.some(p => /^['"]/.test(p) && !DIGITS.test(p))
  const [a, b] = word ? plain : quoted
  if (!a) return undefined
  if (word) return `\`${a.name}\` is a number on line ${a.line}. Only text joins onto text, and text has quotes around it.`
  return b ? `\`${a.name}\` and \`${b.name}\` have quotes on lines ${a.line} and ${b.line}, so they are text. Without the quotes they are numbers.` : `\`${a.name}\` has quotes on line ${a.line}, so it is text. Without the quotes it is a number.`
}
/** `return km * 2, 1` or `total = total, ring`: a comma outside of all brackets keeps the two side by side. The line, from 1, or 0. */
export function sideBySide(rows: string[]): number {
  return rows.findIndex(r => { let t = noText(r).replace(/^(\s*return)\s*\(([^()]*)\)\s*$/, '$1 $2'), was = ''; while (t !== was) { was = t; t = t.replace(/[([{][^()[\]{}]*[)\]}]/g, '_') } return /^\s*(?:return\b|[A-Za-z_]\w*\s*[-+*/]?=(?!=))[^,=]*,\s*\S/.test(t) }) + 1
}
export const SIDE_BY_SIDE = 'A comma does not add. To add the two up, put a `+` between them.'
/** The same for a job that wants another sign between those two. */
export function insteadOfComma(row: string, answer: string): { more: string; fix: string } {
  const [, a = '', b = ''] = /([A-Za-z_]\w*)\s*,\s*([A-Za-z_]\w*)/.exec(noText(row)) ?? [], sign = a && b ? joint(answer, a, b) ?? joint(answer, b, a) : undefined
  return sign === '*' ? { more: 'A comma only keeps them both. For times, a `*` stands between them.', fix: 'total = cups * 2' } : sign === '-' ? { more: 'A comma only keeps them both. To take one away from the other, a `-` stands between them.', fix: 'left = cups - 2' } : { more: SIDE_BY_SIDE, fix: 'total = total + 5' }
}
/** the line on which a function or a class with this name is made, from 1, or 0 */
const madeOn = (k: Trouble, name: string): number => k.rows.findIndex(r => new RegExp(`^\\s*(?:def|class)\\s+${name}\\b`).test(r)) + 1

const BUILTIN = /^(abs|all|any|ascii|bin|bool|breakpoint|bytearray|bytes|callable|chr|classmethod|compile|complex|copyright|credits|delattr|dict|dir|divmod|enumerate|eval|exec|exit|filter|float|format|frozenset|getattr|globals|hasattr|hash|help|hex|id|input|int|isinstance|issubclass|iter|len|license|list|locals|map|max|memoryview|min|next|object|oct|open|ord|pow|print|property|quit|range|repr|reversed|round|set|setattr|slice|sorted|staticmethod|str|sum|super|tuple|type|vars|zip|[A-Z]\w*(?:Error|Exception|Warning|Exit|Iteration|Interrupt))$/
/**
 * Python offers the closest of all names it knows. For `row` that is `pow`, and
 * nobody meant that. A name of Python's own counts only where something is called,
 * and only when a single slip lies between the two.
 */
const meant = (k: Look, name: string, near: string | undefined): near is string =>
  !!near && (!BUILTIN.test(near) || (k.rest.trimStart().startsWith('(') && !madeOn(k, name) && slips(name, near) === 1 && (near.length > 3 || near[0] === name[0])))

/** what beginners call, most used first */
const TOOLS = ['print', 'range', 'input', 'len', 'int', 'str', 'float', 'sum', 'max', 'min', 'type', 'round', 'sorted', 'list', 'abs']
/** tools that live in a box, and the box */
const BOXED: Record<string, string> = {
  sqrt: 'math', pi: 'math', floor: 'math', ceil: 'math', sin: 'math', cos: 'math', log: 'math', exp: 'math', hypot: 'math', gcd: 'math', isclose: 'math', randint: 'random', choice: 'random', shuffle: 'random', sample: 'random', uniform: 'random',
  deque: 'collections', Counter: 'collections', defaultdict: 'collections', namedtuple: 'collections', heappush: 'heapq', heappop: 'heapq', heapify: 'heapq', bisect_left: 'bisect', bisect_right: 'bisect', insort: 'bisect',
  dataclass: 'dataclasses', field: 'dataclasses', ABC: 'abc', abstractmethod: 'abc', mean: 'statistics', median: 'statistics', reduce: 'functools', lru_cache: 'functools', cache: 'functools', combinations: 'itertools', permutations: 'itertools', product: 'itertools', Path: 'pathlib', sleep: 'time',
}
/** tools with other names in other languages, and how Python says it */
const FOREIGN: Record<string, string> = {
  type: '`type` stands in front, and what it looks at right behind it, in `( )`.', length: '`len()` counts the things in a list or the letters in a text.', len: '`len()` stands in front, `len(row)`, and not behind a dot.', size: '`len()` counts the things in a list or the letters in a text.', push: '`.append()` puts one thing at the end of a list.', add: '`.append()` puts one thing at the end of a list. `.add()` belongs to sets.',
  contains: '`in` asks if something is there, `"a" in word`.', includes: '`in` asks if something is there, `"a" in word`.', charAt: 'Square brackets take one letter, `word[0]`.', substring: 'Square brackets cut out a piece, `word[0:3]`.', toUpperCase: '`.upper()` makes every letter a capital.', toLowerCase: '`.lower()` makes every letter small.',
  indexOf: '`.find()` gives the place of a piece of text, `.index()` the place of a thing in a list.', sum: '`sum()` stands in front, `sum(row)`, and not behind a dot.', max: '`max()` stands in front, `max(row)`, and not behind a dot.', min: '`min()` stands in front, `min(row)`, and not behind a dot.', print: '`print()` stands alone, with the value in its brackets.', sorted: '`sorted()` stands in front, `sorted(row)`, and not behind a dot.', trim: '`.strip()` cuts the spaces at both ends.', equals: '`==` asks if two values are the same.', reverse: '`[::-1]` turns a text or a row round.', sort: '`sorted()` works on anything that has a row of things in it.', has_key: '`in` asks if a key is there.',
}
/** which kind of value owns a tool */
const OWNER: Record<string, string> = {
  append: 'a list', extend: 'a list', insert: 'a list', sort: 'a list', remove: 'a list', upper: 'a text', lower: 'a text', strip: 'a text', split: 'a text', replace: 'a text', join: 'a text', title: 'a text', startswith: 'a text', endswith: 'a text', find: 'a text', isdigit: 'a text', capitalize: 'a text',
  keys: 'a dictionary', values: 'a dictionary', items: 'a dictionary', get: 'a dictionary', popleft: 'a deque', appendleft: 'a deque',
}
const SIGN: Record<string, string> = { '=>': '>=', '=<': '<=', '=!': '!=', '<>': '!=', '===': '==', '!==': '!=' }

const KIND = /^\s*(if|elif|else|while|for|def|class|try|except|finally|with)\b/
const WORD = /^(?:False|None|True|and|as|assert|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield)$/
/** What people say where Python writes a sign. */
const SPOKEN: Record<string, string> = { more: '>', greater: '>', bigger: '>', higher: '>', above: '>', over: '>', less: '<', fewer: '<', smaller: '<', lower: '<', below: '<', under: '<', equals: '==', equal: '==', plus: '+', minus: '-', times: '*', x: '*', X: '*' }
/** Words that are good English, and I have another word or a small sum for them. */
const TWICE = { more: 'I write that as `* 2`, behind the name.', fix: 'print(cups * 2)' }, HALF = { more: 'I write that as `/ 2`, behind the name.', fix: 'print(cups / 2)' }, ELIF = { more: 'The word I know for that is `elif`.', fix: 'elif n > 3:' }, LEN = { more: 'The word I know for that is `len`. What it counts stands right behind it, in `( )`.', fix: 'print(len(cups))' }
const MINE: Record<string, { more: string; fix: string }> = {
  twice: TWICE, double: TWICE, doubled: TWICE, half: HALF, halved: HALF,
  otherwise: { more: 'The word I know for that is `else`.', fix: 'if n > 3:\n    print("big")\nelse:\n    print("small")' }, elseif: ELIF, elsif: ELIF, elseIf: ELIF,
  count: LEN, length: LEN, size: LEN,
}
const NUMBERS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
/** the sign that stands between these two in a program that does the job */
export const joint = (answer: string, a: string, b: string): string | undefined => new RegExp(`(?<![\\w.])${a}\\s*(\\[|[-+*/%]|//|[<>]=?|[=!]=)\\s*${b}(?![\\w])`).exec(noText(answer))?.[1]
/** what has to stand between two things, by that sign */
export const JOINED: Record<string, { more: string; fix: string }> = {
  '+': { more: 'Two numbers together need a `+` between them.', fix: 'print(tea + milk)' }, '-': { more: 'A `-` between them takes the second away from the first.', fix: 'print(cups - 2)' }, '*': { more: 'For times, a `*` stands between them.', fix: 'print(cups * 2)' },
  '[': { more: 'Which one you take out of a row stands in `[ ]`, right behind the name of the row.', fix: 'print(cups[2])' },
}
const prints = (k: Trouble): boolean => /\bprint\s*\(/.test(k.answer)
/** Nothing has a name yet, not tonight and not in this program. Then nobody can have meant one. */
const nameless = (k: Trouble): boolean => !k.known.length && !k.rows.some(r => /^\s*[A-Za-z_]\w*\s*=(?!=)/.test(r))
/** The words of a line that mean nothing here: none of my own, and nothing hangs under them. */
const strangers = (k: Look): string[] => [...noText(k.row).matchAll(/(?<![.\w])[A-Za-z_]\w*(?!\w|\s*=(?!=))/g)].map(m => m[0]).filter(w => /[A-Za-z]/.test(w) && !WORD.test(w) && !BUILTIN.test(w) && !k.known.includes(w) && !setOn(k, w).length && !madeOn(k, w) && !k.rows.some(r => /^\s*def\b/.test(r) && names(r).includes(w)))
const QUOTED = /(["'])(?:\\.|(?!\1).)*\1/g
/** what a whole line of each kind looks like */
const FORMS: Record<string, string> = {
  if: 'if n > 3:\n    print("big")', elif: 'elif n > 3:', else: 'if n > 3:\n    print("big")\nelse:\n    print("small")', for: 'for name in names:\n    print(name)', while: 'while n > 0:\n    n = n - 1',
  def: 'def wave():\n    print("bye")', class: 'class Lamp:\n    lit = False', try: 'try:\n    n = int(text)\nexcept ValueError:\n    n = 0', with: 'with open("log.txt") as log:',
}
const form = (word: string): { fix?: string } => (FORMS[word] ? { fix: FORMS[word] } : {})
const FURTHER = 'The lines that belong to it start 4 spaces further in.'
const spaces = (n: number): string => (n ? `${n} space${n === 1 ? '' : 's'} in` : 'at the edge')

/** the values on both sides of a sign, `'Age: ' + 5`, or else the code */
const worked = (k: Look): string => (k.parts.length > 1 && k.parts[0] && k.d.op ? tick(`${short(k.parts[0]!, 16)} ${k.d.op.replace(/^([-+*/%]|\/\/|\*\*)=$/, '$1')} ${short(k.parts[1]!, 16)}`) : tick(short(k.piece || k.row.trim(), 34)))
const isNone = (k: Look): boolean => k.d.left === 'NoneType' || k.d.right === 'NoneType' || k.d.type === 'NoneType' || k.d.given === 'NoneType'
/** the line that saved what .append() or .sort() gives back, if one did */
function savedNothing(k: Look): { line: number; name: string; tool: string } | undefined {
  for (const name of names(k.piece || k.row)) for (const line of setOn(k, name)) {
    const m = new RegExp(`\\b${name}\\s*=(?!=).*(?:\\.(append|sort|extend|insert|remove|reverse|clear|update|add)|\\b(print))\\s*\\(`).exec(noText(k.rows[line - 1]!))
    if (m && line !== k.line) return { line, name, tool: m[1] ? `.${m[1]}()` : 'print()' }
  }
  return undefined
}
/** the sign that goes on after the closing bracket of `print( )` */
function behindPrint(row: string): string | undefined {
  const plain = noText(row), open = /^\s*print\s*\(/.exec(plain)?.[0].length
  if (!open) return undefined
  let depth = 1, i = open
  while (i < plain.length && depth) { depth += plain[i] === '(' ? 1 : plain[i] === ')' ? -1 : 0; i++ }
  return depth ? undefined : /^\s*([-+*/%])/.exec(plain.slice(i))?.[1]
}
const NOTHING = '`print()`, `.append()`, `.sort()` and functions without `return` give nothing back. Find the line this value came from.'
/** the line that saves what a function without `return` hands back, `jar = drop(jar)` */
function savedMute(k: Look): { line: number; name: string; tool: string } | undefined {
  for (const [i, row] of k.rows.entries()) {
    const tool = /^\s*def\s+(\w+)/.exec(row)?.[1]; if (!tool) continue
    let end = i + 1; while (end < k.rows.length && (!k.rows[end]!.trim() || k.indent(end + 1) > k.indent(i + 1))) end++
    if (k.rows.slice(i + 1, end).some(r => /\b(?:return|yield)\b/.test(noText(r)))) continue
    const at = k.rows.findIndex((r, n) => (n < i || n >= end) && new RegExp(`^\\s*\\w+\\s*=(?!=).*\\b${tool}\\(`).test(noText(r)))
    if (at >= 0) return { line: at + 1, tool, name: /^\s*(\w+)/.exec(k.rows[at]!)![1]! }
  }
  return undefined
}
const nothing = (k: Look, say: Ways): Told => {
  const mute = savedMute(k), from = savedNothing(k)
  if (mute) return { species: 'empty-hand', line: mute.line, span: undefined, say: `Line ${mute.line} saves what \`${mute.tool}()\` hands back in \`${mute.name}\`. That is nothing at all, \`None\`.`, more: `No line in \`${mute.tool}\` says \`return\`. So what it works out stays in there.` }
  return from ? { species: 'empty-hand', line: from.line, span: undefined, say: `Line ${from.line} saves what \`${from.tool}\` gives back as \`${from.name}\`. That is nothing at all, \`None\`.`, more: `\`${from.tool}\` does its work and hands nothing back. Line ${k.line} then has nothing to use.` } : { species: 'empty-hand', say, more: NOTHING }
}

const ROWS: Row[] = [
  [/^(?:SyntaxError|NameError)$/, /./, 'bare-word', k => noteLost(k)],
  // a tool that is known, and its name or its marks aren't quite right yet (handy.ts)
  ...HANDY,
  // Names -------------------------------------------------------------------------
  [/^NameError$/, /name '(true|false|none)' is not defined/, 'tall-letter', k => ({ say: `${k.L} says \`${k.m[1]}\`. I know \`${tall(k.m[1]!)}\`, with a capital.`, more: ['Capitals count. `True`, `False` and `None` are the three words that begin with one.', 'To me a capital and a small letter are two different letters.'] })],
  // The line that made the name can be the one with the slip in it, and then the moth sits up there (made.ts).
  [/^(?:NameError|UnboundLocalError)$/, /(?:name|variable) '(\w+)'/, 'nearly', k => askedOnly(k) ?? calledOtherwise(k) ?? madeOtherwise(k)],
  [/^NameError$/, /name '(\w+)'/, 'tall-letter', k => {
    const { near } = k.d, name = k.m[1]!
    if (near && /^\s*\./.test(k.rest) && madeOn(k, near)) { const none = aboveLoop(k); if (none) return none }
    return near && near !== name && near.toLowerCase() === name.toLowerCase() ? { say: `${k.L} says \`${name}\`. I only know \`${near}\`. A capital makes it another name.`, more: 'Small letters and capitals are different letters to me, in every name.' } : undefined
  }],
  [/^NameError$/, /name '(\w+)'/, 'crossed-sign', k => (new RegExp(`^\\s*${k.m[1]}\\s*==`).test(k.row) ? { say: `${k.L} asks with \`==\`, and nobody hears the answer. So \`${k.m[1]}\` is still a name with nothing in it.`, more: 'To save something under a name, use one `=`.', fix: 'count = 5' } : undefined)],
  [/^NameError$/, /name '(\w+)'/, 'false-number', k => {
    const n = NUMBERS.indexOf(k.m[1]!.toLowerCase())
    return n < 0 || !k.line || madeOn(k, k.m[1]!) ? undefined : { say: `${k.L} says \`${k.m[1]}\`. I know numbers only in digits, like \`${n}\`.`, more: 'Digits need no quotes. With quotes around them they are a word again.', fix: 'cups = 7' }
  }],
  [/^NameError$/, /name '(\w+)'/, 'nearly', k => {
    const { near } = k.d, name = k.m[1]!
    if (!k.line) return near ? { say: `The night calls \`${name}\`, and nothing here has that name. There is a \`${near}\`.`, more: 'The name behind `def` has to be the one that is called, letter by letter.' } : { species: 'bare-word', say: `The night calls \`${name}\`, and nothing here has that name.`, more: `Somewhere a line has to begin with \`def ${name}\`, level with the left edge.` }
    const each = otherRound(k, name)
    if (each) return each
    if (near?.startsWith('self.')) return { say: `${k.L} says \`${name}\`. The object keeps it as \`${near}\`, and only that name works here.`, more: 'Inside a class, what belongs to the object is always asked for through `self`.' }
    // For `rint` Python offers `int`. Whoever writes a word with parentheses behind it as good as always means the tool that people use most.
    const tool = k.rest.trimStart().startsWith('(') && !madeOn(k, name) ? TOOLS.find(t => slips(name, t) === 1) : undefined
    if (tool) return { say: `${k.L} says \`${name}\`. I do not know \`${name}\`. I only know \`${tool}\`.`, more: 'Put the two side by side and compare them letter by letter.' }
    return meant(k, name, near) ? { say: BUILTIN.test(near) ? `${k.L} says \`${name}\`. I do not know \`${name}\`. I only know \`${near}\`.` : `${k.L} says \`${name}\`. Nothing has that name. There is a \`${near}\`.`, more: 'Put the two side by side and compare them letter by letter.' } : undefined
  }],
  [/^NameError$/, /name '(\w+)'/, 'nearly', k => {
    // Python offered one of its own names, `max` for `mas`. What hangs there tonight, or was saved above, is nearer to what was meant.
    const name = k.m[1]!, all = [...new Set([...k.known, ...k.rows.flatMap(r => names(r))])].filter(n => n !== name && !BUILTIN.test(n) && !KIND.test(n) && (k.known.includes(n) || setOn(k, n).some(l => homeOf(k, l) === homeOf(k, k.line) || !homeOf(k, l)) || madeOn(k, n)))
    const own = name.length > 2 && k.line ? all.find(n => slips(name, n) === 1) ?? all.find(n => n.length > 2 && (name.startsWith(n) || n.startsWith(name)) && Math.abs(n.length - name.length) < 4) : undefined
    return own ? { say: `${k.L} says \`${name}\`. Nothing has that name. There is a \`${own}\`.`, more: 'Put the two side by side and compare them letter by letter.' } : undefined
  }],
  [/^NameError$/, /name '(\w+)'/, 'closed-box', k => {
    const name = k.m[1]!, box = BOXED[name]
    if (k.d.import && k.rest.startsWith('.')) return { say: `${k.L} reaches into \`${name}\`, and no line has opened that box.`, more: 'A box of tools is opened once, at the top of the program, with `import`.', fix: `import ${name}` }
    return box && k.line ? { say: `${k.L} uses \`${name}\`. That tool lives in the box \`${box}\`, and nothing took it out.`, more: 'Tools from a box have to be brought in at the top, with `import`.', fix: `from ${box} import ${name}` } : undefined
  }],
  [/^NameError$/, /name '(\w+)'/, 'empty-jar', k => {
    const name = k.m[1]!, made = madeOn(k, name)
    if (!made || !k.line) return undefined
    const owner = indentOf(k.rows[made - 1]!) && k.rows.slice(0, made - 1).findLast(r => r.trim() && indentOf(r) < indentOf(k.rows[made - 1]!))
    if (owner && /^\s*class\b/.test(owner)) return { species: 'silent-bell', say: `${k.L} calls \`${name}()\` on its own. It belongs to a class, so an object has to stand in front of it.`, more: 'A dot joins the two. Inside the class, the object is called `self`.', fix: 'lamp.on()' }
    return made > k.line ? { say: `${k.L} uses \`${name}\`. It is made on line ${made}, and I am not there yet.`, more: 'I read from top to bottom. A `def` has to stand above the first line that calls it.' } : undefined
  }],
  [/^(?:NameError|UnboundLocalError)$/, /(?:name|variable) '(\w+)'/, 'empty-jar', k => aboveLoop(k)],
  [/^NameError$/, /name '(\w+)'/, 'empty-jar', k => {
    const name = k.m[1]!, all = setOn(k, name), here = new RegExp(`\\b${name}\\s*(?:[-+*/%]=|=(?!=).*\\b${name}\\b)`).test(noText(k.row))
    if (here) return { say: `${k.L} works with the old value of \`${name}\`, and there is no old value yet.`, more: `Give \`${name}\` a value above this line first. For a sum that starts with nothing, that is \`0\`.`, fix: 'coins = 0\ncoins = coins + 5' }
    const later = all.find(l => l > k.line && !homeOf(k, l)), within = all.find(l => homeOf(k, l) && homeOf(k, l) !== homeOf(k, k.line))
    if (later && !homeOf(k, k.line)) return { say: `${k.L} uses \`${name}\`. It gets its value on line ${later}, and I am not there yet.`, more: 'I read from top to bottom. A name has to be given a value above the line that uses it.' }
    if (within) return { say: `${k.L} uses \`${name}\`. It was only made inside a function, on line ${within}, and it stayed in there.`, more: 'Names made in a function end with it. `return` hands the value out.' }
    return all.some(l => l < k.line) ? { say: `${k.L} uses \`${name}\`. Line ${all.filter(l => l < k.line).at(-1)} would have given it a value, and I never came past there.`, more: 'A line under an `if` or in a loop may never run. Give the name a value above it.' } : undefined
  }],
  [/^NameError$/, /name '(\w+)'/, 'crossed-sign', k => saidIs(k)],
  [/^NameError$/, /name '(\w+)'/, 'bare-word', k => plainWords(k)],
  [/^NameError$/, /name '(\w+)'/, 'bare-word', k => {
    const name = k.m[1]!, mine = MINE[name], [, does = '', takes = ''] = /^def\s+(\w+)\s*\(([^)]*)\)/m.exec(k.answer) ?? []
    if (does && takes.split(/[\s,]+/).includes(name) && !k.rows.some(r => /^\s*def\b/.test(r))) return { species: 'wrong-room', say: `${k.L} says \`${name}\`, and that only comes in when somebody calls \`${does}\`. There is no \`def\` yet.`, more: 'The first line says `def`, then its name, then in `( )` what comes in.', fix: 'def twice(n):\n    return n * 2' }
    if (mine) return { say: k.rest.trimStart().startsWith('(') ? `${k.L} calls \`${name}()\`, and no function has that name.` : `${k.L} says \`${name}\`, and I do not know that word.`, more: mine.more, fix: mine.fix }
    // `if there is fog`: a name that is a yes or a no is a whole question already
    const alone = /^\s*(?:if|elif|while)\b/.test(k.row) ? /^\s*(?:if|elif|while)\s+([A-Za-z_]\w*)\s*:/m.exec(k.answer)?.[1] : undefined
    if (alone && names(k.row).includes(alone)) return { say: `${k.L} says \`${name}\`, and nothing has that name.`, more: `\`${alone}\` is a yes or a no already. The name alone is the whole question.`, fix: alone === 'rain' ? 'if snow:' : 'if rain:' }
    if (k.rest.trimStart().startsWith('(')) return { say: [`${k.L} calls \`${name}()\`, and no function has that name.`, `${k.L} says \`${name}\`, and I do not know that word.`], more: ['A function needs a `def` with exactly this name above the line that calls it.', prints(k) && !k.rows.some(r => /\bprint\b/.test(r)) && 'Only `print` puts something on the sign.', 'I only know the words you have seen here. Look for the one that fits, letter by letter.'] }
    const before = noText(k.row).slice(0, Math.max(0, (k.error.col ?? 1) - 1))
    // `row.append(n)` and `price * 2` are no texts whose quotes were forgotten.
    if (/^\s*(?:[.[*/%<>-]|\+=)/.test(k.rest) || /(?:[*/%<>-]|\bin|\b(?:range|len|sum|max|min|sorted|reversed|enumerate|zip|int|float|round|abs)\()\s*$/.test(before)) return { species: 'empty-jar', say: `${k.L} uses \`${name}\`, and no line ever gave it a value.`, more: /^\s*\.(append|insert|extend)/.test(k.rest) ? 'A list that starts empty is `[]`. It has to be there before something goes in.' : 'Give it a value above this line, under exactly this name.', ...(/^\s*\.(append|insert|extend)/.test(k.rest) && { fix: 'bag = []' }) }
    if (/^(?:last|end)$/.test(name) && /\[\s*$/.test(before)) return { species: 'empty-jar', say: `${k.L} asks for place \`${name}\`, and nothing has that name.`, more: ['Counted from the end, the last place is `-1`.', '`len()` says how many there are, and the last place is one less.', 'Every place has a number.'] }
    const text = /[A-Z]/.test(name) || /^\s*print\(\s*\w+\s*\)\s*$/.test(noText(k.row))
    // In a function that hands back a number nobody forgot any quotes. What came in has names of its own.
    const came = /^\s*def\s+\w+\s*\(([^)]*)\)/.exec(k.rows[homeOf(k, k.line) - 1] ?? '')?.[1]?.match(/[A-Za-z_]\w*/g) ?? []
    if (came.length && came.length < 4 && !/["']/.test(k.answer)) return { species: 'empty-jar', say: `${k.L} says \`${name}\`, and nothing has that name.`, more: `What comes in here is called ${came.length > 1 ? `${came.slice(0, -1).map(tick).join(', ')} and ${tick(came.at(-1)!)}` : tick(came[0]!)}. A new name needs a line above that gives it a value.` }
    if (nameless(k) && text) return { say: `The word \`${name}\` on line ${k.line} has no quotes around it. So I do not see where it starts and stops.`, more: 'Put a quote mark in front of it and the same one behind.', fix: 'print("tea")' }
    return { say: `${k.L} says \`${name}\` without quotes, and nothing has that name yet.`, more: ['A word for the sign needs quotes around it. A name has to get its value on a line above this one.', 'A word for the sign needs quotes around it.'], ...(text && { fix: 'print("tea")' }) }
  }],
  [/^UnboundLocalError$/, /variable '(\w+)'/, 'empty-jar', k => {
    const name = k.m[1]!, home = homeOf(k, k.line), set = setOn(k, name).filter(l => homeOf(k, l) === home)
    if (k.d.outside && set[0] === k.line) return { say: `${k.L} sets \`${name}\`, so inside this function it is a new name. The line needs its old value first, and there is none.`, more: 'A name that is set anywhere in a function belongs to that function. The one outside is another.' }
    if (k.d.outside && set.length) return { say: `Line ${set[0]} sets \`${name}\`, so inside this function \`${name}\` is a new name. On line ${k.line} it has no value yet.`, more: 'A name that is set anywhere in a function belongs to that function. The one outside is another.' }
    return { say: `${k.L} uses \`${name}\`. Tonight no line in this function gave it a value before that.`, more: 'A line under an `if` or in a loop may never run. Give the name a value above it.' }
  }],

  // What cannot be read -----------------------------------------------------------
  // People talk to the sign before they know that it wants orders, and the end of a bracket gets lost with them more than anything else.
  [/^SyntaxError$/, /invalid syntax/, 'open-gate', k => {
    const name = /^\s*([A-Za-z_]\w*)\s*\([^()]*\)\s*:\s*(?:#.*)?$/.exec(k.row)?.[1]
    if (!name || KIND.test(k.row) || WORD.test(name) || indentOf(k.rows.slice(k.line).find(r => r.trim()) ?? '') <= indentOf(k.row)) return undefined
    return { say: [`${k.L} says what \`${name}\` does. The word \`def\` is missing in front of it.`, `${k.L} says what a function does. The word \`def\` is missing in front of it.`], more: 'With `def` in front I know that a new function begins here.', fix: FORMS.def }
  }],
  [/^SyntaxError$/, /invalid syntax/, 'crossed-sign', k => saidIs(k)],
  [/^SyntaxError$/, /./, 'crossed-sign', k => {
    // `is 20 or less`, `9 or more`
    const [, value = '', word = ''] = /([A-Za-z_]\w*|\d+(?:\.\d+)?)\s+or\s+(more|higher|greater|bigger|above|later|less|fewer|lower|smaller|below|earlier)\b/.exec(noText(k.row)) ?? []
    return word && !k.known.includes(word) && !setOn(k, word).length ? { span: undefined, say: `${k.L} says \`${value} or ${word}\`. I have one mark for that, \`${/more|higher|greater|bigger|above|later/.test(word) ? '>=' : '<='}\`, and it stands in front of the number.`, more: 'The `=` in it says that the number itself counts too.', fix: /more|higher|greater|bigger|above|later/.test(word) ? 'print(n >= 5)' : 'print(n <= 5)' } : undefined
  }],
  [/^SyntaxError$/, /invalid syntax|expected/, 'second-question', k => {
    const word = /^\s*(if|elif|while)\s*:/.exec(noText(k.row))?.[1]
    return word ? { say: `${k.L} says \`${word}\` and asks nothing. The question stands between \`${word}\` and \`:\`.`, ...(word === 'elif' && !k.rows.some(r => /^\s*else\b/.test(r)) ? { more: 'When there is nothing left to ask, the word is `else`.', fix: 'else:' } : { more: 'A question has two sides, with a mark between them that asks.', fix: `${word} n > 3:` }) } : undefined
  }],
  [/^SyntaxError$/, /invalid syntax|expected/, 'lost-comma', k => {
    const one = /^\s*for\s+([A-Za-z_]\w*)\s*:/.exec(noText(k.row))?.[1]
    return one ? { say: `${k.L} says \`for\` and then only \`${one}\`. There are two names, with \`in\` between them.`, more: 'First a new name for the one that is in my hand, then `in`, then the row.', fix: one === 'cups' ? 'for egg in eggs:' : 'for cup in cups:' } : undefined
  }],
  [/^SyntaxError$/, /./, 'bare-word', k => plainWords(k)],
  [/^SyntaxError$/, /invalid syntax|unterminated/, 'bare-word', k => bareWords(k)],
  [/^SyntaxError$/, /invalid syntax|never closed|you meant|cannot assign/, 'open-gate', k => leftOpen(k)],
  [/^SyntaxError$/, /after line continuation/, 'half-quote', k => {
    const at = /\\(["'])/.exec(k.row)
    if (at && /[(=,]\s*\\["']/.test(k.row)) return { say: 'The two outer quotes still have to be there. `\\"` is only the one that people see.', more: 'So there are two marks at the front and two at the end.', fix: 'print("\\"HI\\"")' }
    const what = /\\\w?/.exec(noText(k.row))?.[0] ?? '\\'
    return { say: `On line ${k.line} the \`${what}\` stands outside the quotes. It only works between them.`, more: 'Put it between the quotes, together with the words around it.', fix: 'print("TEA\\nTIME")' }
  }],
  [/^SyntaxError$/, /invalid syntax/, 'folded-line', k => (/^\s*(?:[A-Za-z_]\w*\s*=\s*[^=\s,([{][^=]*?|print\s*\([^()]*\))\s+(?:[A-Za-z_]\w*\s*=(?!=)|print\s*\()/.test(noText(k.row)) ? { say: `${k.L} has two orders on it. Each of them needs a line of its own.`, more: '`Enter` makes a new line. The second one goes there.' } : undefined)],
  [/^SyntaxError$/, /invalid syntax/, 'crossed-sign', k => (/^\s*return\s*=/.test(k.row) ? { say: `${k.L} has a \`=\` behind \`return\`. What it gives back stands right behind the word.`, more: 'No mark goes in between.', fix: 'return n * 2' } : undefined)],
  [/^SyntaxError$/, /invalid syntax/, 'extra-guest', k => {
    const value = /^\s*def\s+\w+\s*\(\s*(?:[A-Za-z_]\w*\s*,\s*)*(["'][^"']*["']|-?\d[\d.]*)/.exec(k.row)?.[1]
    return value ? { say: `${k.L} has ${tick(short(value, 16))} between the parentheses. Only names can stand there.`, more: 'The values come in later, when somebody calls it.', fix: 'def twice(n):' } : undefined
  }],
  [/^SyntaxError$/, /invalid syntax/, 'open-gate', k => {
    const [, row = '', cut = ''] = /\b([A-Za-z_]\w*)\(\s*([\w\s+*/-]*:[\w\s+*/-]*)\)/.exec(noText(k.row)) ?? []
    return row && !/^\s*(?:def|class|lambda)\b/.test(k.row) ? { say: `${k.L} cuts \`${short(row, 12)}\` with \`( )\`. A piece is taken out with \`[ ]\`.`, more: `So that is \`${short(row, 12)}[${short(cut.trim(), 16)}]\`.` } : undefined
  }],
  [/^SyntaxError$/, /invalid syntax/, 'mirror-wing', k => (/^\s*(["']).*\1\s*print\b/.test(k.row) ? { say: `${k.L} has \`print\` behind the words. I read from left to right, so it comes first.`, more: 'First `print`, then the words in their quotes, between `(` and `)`.', fix: 'print("tea")' } : undefined)],
  [/^SyntaxError$/, /invalid syntax/, 'crossed-sign', k => sideways(k)],
  [/^SyntaxError$/, /invalid syntax/, 'extra-guest', k => (/\bis\s+(?:not\s+)?in\b/.test(noText(k.row)) ? { say: `${k.L} says \`is in\`. One of the two is enough for me, \`in\`.`, more: '`in` asks if something is there.', fix: 'print("tea" in cups)' } : undefined)],
  [/^SyntaxError$/, /invalid character '([“”„«»‘’‚])'/, 'curled-quote', k => ({ say: `${k.L} has a curled quote in it, \`${k.m[1]}\`. I only know the straight ones, \`"\` and \`'\`.`, more: 'Curled quotes come along when text is copied out of a document. Delete each one and type it again.', fix: 'print("tea")' })],
  [/^SyntaxError$/, /invalid character '([×÷−–—✕∗])'/, 'crossed-sign', k => ({ say: `${k.L} has the mark \`${k.m[1]}\` in it. It is not on the list of marks I can work with.`, more: '`*` multiplies, `/` divides, and the minus is the plain `-` on the keyboard.', fix: '3 * 4' })],
  [/^SyntaxError$/, /invalid character '([≤≥≠])'/, 'crossed-sign', k => ({ say: `${k.L} has the mark \`${k.m[1]}\` in it. I write that with two, \`${{ '≤': '<=', '≥': '>=', '≠': '!=' }[k.m[1]!]}\`.`, more: ['In marks like `>=`, `<=` and `!=` the `=` stands last.', 'In marks like `>=` and `<=` the `=` stands last.', 'The `=` stands last.'] })],
  [/^SyntaxError$/, /invalid (?:non-printable )?character(?: '(.+?)')?/, 'curled-quote', k => ({ say: [k.m[1] && `${k.L} has a character I cannot read, \`${k.m[1]}\`.`, `${k.L} has a character in it that cannot be seen, and I cannot read it.`], more: 'It often comes along when code is copied from a page. Delete that spot and type it again.' })],
  [/^SyntaxError$/, /unterminated triple-quoted|unterminated f?-?string|unterminated triple-quoted f-string/, 'half-quote', k => {
    if (/triple/.test(k.m[0])) return { say: `${k.L} opens a long text with three quotes, and three more never come.`, more: 'Three quotes at the start need the same three at the end.' }
    const inside = /'[^']*?(\w+'\w+)/.exec(k.row)
    if (inside && !k.row.includes('"')) return { say: `The \`'\` in \`${inside[1]}\` closes the text on line ${k.line}. The rest has no quotes around it.`, more: 'Put `"` around a text that has a `\'` in it.', fix: 'print("don\'t")' }
    const mark = /["']/.exec(k.row.slice((k.error.col ?? 1) - 1))?.[0] ?? '"'
    const end = /(["'])[)\]},\s]*$/.exec(k.row)?.[1]
    if (end && end !== mark) return { say: `The text on line ${k.line} opens with \`${mark}\` and ends with \`${end}\`. To me those are two different marks.`, more: 'Both ends of a text need the same mark.', fix: 'print("tea")' }
    if (/(?:^|[^\\])\\["'][)\]},\s]*$/.test(k.row)) return { say: `The last quote on line ${k.line} has a \`\\\` in front, so it is one for the sign. And the words never end.`, more: 'One more quote mark behind it ends them.', fix: 'print("\\"HI\\"")' }
    return { say: `The text on line ${k.line} opens with \`${mark}\` and never closes.`, more: 'The same mark has to stand at both ends of a text, on the same line.', fix: 'print("tea")' }
  }],
  [/^SyntaxError$/, /'([([{])' was never closed/, 'open-gate', k => ({ say: `${k.L} opens a \`${k.m[1]}\`, and it is never closed.`, more: `Each \`${k.m[1]}\` needs a \`${{ '(': ')', '[': ']', '{': '}' }[k.m[1]!]}\`. Count both kinds from left to right.` })],
  [/^SyntaxError$/, /unmatched '\)'/, 'open-gate', k => (/^\s*print\s*[^\s(]/.test(k.row) && !noText(k.row).includes('(') ? { say: `${k.L} says \`print\` without its \`(\`.`, more: 'What goes on the sign stands between `(` and `)`.', fix: 'print("tea")' } : undefined)],
  [/^SyntaxError$/, /unmatched '([)\]}])'/, 'open-gate', k => ({ say: `${k.L} closes with \`${k.m[1]}\`, and no \`${{ ')': '(', ']': '[', '}': '{' }[k.m[1]!]}\` was open.`, more: 'Count the brackets from left to right. Each one that closes needs one that opened before it.' })],
  [/^SyntaxError$/, /closing parenthesis '(.)' does not match opening parenthesis '(.)'(?: on line (\d+))?/, 'open-gate', k => ({ say: k.m[3] ? `Line ${k.m[3]} opens with \`${k.m[2]}\`, and line ${k.line} closes with \`${k.m[1]}\`.` : `${k.L} opens with \`${k.m[2]}\` and closes with \`${k.m[1]}\`.`, more: 'The bracket that opened last closes first, with one of its own kind.' })],
  [/^SyntaxError$/, /f-string: (?:expecting '}'|.*'\{' was never closed|unterminated)|f-string: single '}'/, 'open-gate', k => ({ say: `In the text on line ${k.line} a \`${/single/.test(k.m[0]) ? '}' : '{'}\` stands without its partner.`, more: 'In a text with an `f` in front, `{` opens a place for a value and `}` closes it.', fix: 'f"Tea for {guest}"' })],
  [/^SyntaxError$/, /f-string: valid expression required before '}'/, 'bare-word', k => ({ say: `The \`{ }\` in the text on line ${k.line} is empty.`, more: 'Between the braces stands a name or a sum. Its value is put into the text.', fix: 'f"Tea for {guest}"' })],
  [/^SyntaxError$/, /Missing parentheses in call to 'print'/, 'open-gate', k => ({ say: `${k.L} says \`print\` without its \`( )\`.`, more: 'What goes on the sign stands between `(` and `)`.', fix: 'print("tea")' })],
  [/^SyntaxError$/, /"is(?: not)?" with '(\w+)' literal/, 'lookalike', k => ({ say: `${k.L} asks with the word \`is\`. I have a mark for that question, \`==\`.`, more: 'It asks if both sides are the same.', fix: /^\s*(?:if|elif|while)\b/.test(k.row) ? 'if n == 5:' : 'print(n == 5)' })],
  [/^SyntaxError$/, /cannot assign to|Maybe you meant '=='|[Pp]erhaps you meant "=="/, 'lone-equals', k => {
    const [, left = '', right = ''] = /^\s*(.+?)\s*=(?!=)\s*(.+?)\s*$/.exec(noText(k.row)) ?? [], [, was = ''] = /^\s*(.+?)\s*=(?!=)/.exec(k.row) ?? []
    if (/^[A-Za-z_]\w*(-[A-Za-z_]\w*)+$/.test(left)) return { species: 'nearly', say: `${k.L} has \`-\` in a name, \`${short(left)}\`. I read that as a minus.`, more: 'A name has letters, digits and `_` in it, and nothing else.', fix: 'last_boat = 5' }
    if (!KIND.test(k.row) && !/^\s*(print|return)\b/.test(k.row)) return /^[A-Za-z_]\w*$/.test(right) || /^["'\d]/.test(left) ? { species: 'mirror-wing', say: `${k.L} has \`${short(was)}\` on the left of \`=\`. Only a name can stand there.`, more: 'The name goes on the left, and the value it gets on the right.', fix: /^["']/.test(left) ? 'pet = "Milo"' : 'count = 5' } : { species: 'mirror-wing', say: `${k.L} has \`${short(was)}\` on the left of \`=\`. Only a name can stand there.`, more: 'Work out on the right, and save under one name on the left.', fix: 'total = a + b' }
    return { say: `${k.L} asks its question with one \`=\`. One \`=\` saves a value, and I cannot save inside a question.`, more: 'Two of them, `==`, ask if both sides are the same.', fix: 'if n == 5:' }
  }],
  [/^SyntaxError$/, /expected ':'/, 'loose-end', k => {
    const word = KIND.exec(k.row)?.[1] ?? 'if', body = noText(k.row).trimEnd()
    if (/^\s*else\s+if\b/.test(k.row)) return { species: 'second-question', say: `${k.L} says \`else if\`. I know those two as one word, \`elif\`.`, more: '`elif` asks a new question when the one above said no.', fix: 'elif n < 10:' }
    if (word === 'else' && /^\s*else\s+[^\s:#]/.test(k.row)) return { species: 'second-question', say: `${k.L} asks something after \`else\`. \`else\` takes everything that is left and asks nothing.`, ...(/\belif\b/.test(noText(k.answer)) && !k.rows.some(r => /^\s*elif\b/.test(r)) ? { more: 'A question of its own needs `elif`.', fix: 'elif n < 10:' } : { more: 'So that line is only the word and its `:`, nothing in between.', fix: 'else:' }) }
    if (body.endsWith(':')) return { say: `${k.L} should come to its \`:\` earlier. At \`${short(k.piece || k.rest.trim(), 16)}\` I could not go on.`.replace('should come', 'has to come'), more: `Between \`${word}\` and \`:\` stands one whole question or name, and nothing else.` }
    return { say: `${k.L} starts with \`${word}\` and has no \`:\` at its end.`, more: `A line that begins with \`${word}\` ends with \`:\`. What belongs to it stands below, further in.`, ...form(word) }
  }],
  [/^SyntaxError$/, /'(return|yield)' outside function/, 'wrong-room', k => ({ say: `${k.L} says \`${k.m[1]}\`, and it stands in no function.`, more: `\`${k.m[1]}\` belongs to a \`def\`, so it stands further in than the \`def\` above it.`, fix: 'def twice(n):\n    return n * 2' })],
  [/^SyntaxError$/, /'elif' block follows an 'else' block/, 'second-question', k => ({ say: `${k.L} says \`elif\` below an \`else\`. The \`else\` took everything that was left, so nothing gets to line ${k.line}.`, more: '`else` asks nothing and comes last. Every `elif` stands above it.', fix: FORMS.elif! })],
  [/^SyntaxError$/, /'(break)' outside loop|'(continue)' not properly in loop/, 'wrong-room', k => ({ say: `${k.L} says \`${k.m[1] ?? k.m[2]}\`, and there is no loop around it.`, more: 'It belongs inside a `for` or a `while`, so it stands further in than that line.' })],
  [/^SyntaxError$/, /leading zeros|invalid (?:decimal|hexadecimal|octal|binary) literal|invalid digit/, 'false-number', k => {
    const word = /(?<![\w.])\d+\w*/.exec(noText(k.row).slice(Math.max(0, (k.error.col ?? 1) - 6)))?.[0] ?? /(?<![\w.])\d\w*/.exec(noText(k.row))?.[0] ?? k.piece
    return /leading/.test(k.m[0]) ? { say: `${k.L} writes the number \`${short(word)}\` with a \`0\` in front.`, more: 'A number begins with its first real digit. With zeros in front it has to be text, in quotes.' } : { say: `${k.L} has \`${short(word)}\` in it. It starts like a number and goes on like a word.`, more: 'A name cannot begin with a digit, and a number has no letters in it.', fix: 'second = 2' }
  }],
  [/^SyntaxError$/, /positional argument follows keyword argument/, 'shuffler', k => ({ say: `${k.L} hands over a plain value after one with a name.`, more: 'In the brackets, plain values come first and the ones with a name, like `end=""`, come last.' })],
  [/^SyntaxError$/, /duplicate (?:parameter|argument) '(\w+)'/, 'extra-guest', k => ({ say: `${k.L} uses the name \`${k.m[1]}\` for two different values.`, more: 'Every value that comes in needs a name of its own.' })],
  [/^SyntaxError$/, /expected 'except' or 'finally' block/, 'leaning-line', k => ({ say: `The \`try\` above line ${k.line} has no \`except\` level with it.`, more: '`try` and its `except` start in the same column.' })],
  [/^SyntaxError$/, /invalid syntax/, 'folded-line', k => (/\)\s*(print|input|return|for|if|while)\b/.test(noText(k.row)) && !/\bif\b.*\belse\b/.test(k.row) ? { say: `${k.L} has two orders on one line. I expected the line to end after \`${short(k.row.slice(0, (k.error.col ?? 1) - 1).trim(), 24)}\`.`, more: 'Each order gets a line of its own.' } : undefined)],
  [/^SyntaxError$/, /invalid syntax|expected ':'/, 'open-gate', k => {
    const tool = /\b(range|len|int|str|float|input|sorted|sum|max|min|type)\s+(?!(?:and|or|not|in|is|if|else|for)\b)["'\w[]/.exec(noText(k.row))?.[1]
    return tool && !setOn(k, tool).length ? { say: `${k.L} says \`${tool}\` without parentheses. What it works on has to stand between \`(\` and \`)\`.`, more: 'Right behind its name comes a `(`, then what it works on, then a `)`.', fix: tool === 'range' ? 'for n in range(5):' : tool === 'sum' ? 'sum(prices)' : tool === 'type' ? 'print(type(7))' : 'len("lamp")   # 4' } : undefined
  }],
  [/^SyntaxError$/, /invalid syntax|expected ':'/, 'mirror-wing', k => {
    const [, what, tool] = /(?<![\w.])([A-Za-z_]\w*)\s+(type|len|sum|max|min|str|int)\b(?!\s*[(\w])/.exec(noText(k.row)) ?? []
    return tool && what && !WORD.test(what) && what !== 'print' && !setOn(k, tool).length ? { say: `${k.L} has \`${tool}\` behind \`${what}\`. It stands in front, and what it works on comes right behind it, in \`( )\`.`, more: ['First the tool, then `(`, then what it works on, then `)`.'], fix: tool === 'type' ? 'print(type(7))' : tool === 'len' ? 'print(len("lamp"))' : `print(${tool}(cups))` } : undefined
  }],
  [/^SyntaxError$/, /invalid syntax\. Did you mean '(\w+)'/, 'nearly', k => {
    const name = k.d.name || k.piece
    // Python tries its own words in that place and offers the first one that could be read.
    // `now 13` is no `not` and `9 to 12` no `or`: a short word is only meant when a single letter slipped, and nobody begins a line with `or`.
    const word = k.m[1]!, first = new RegExp(`^\\s*${name}\\b`).test(k.row)
    return BUILTIN.test(name) || setOn(k, name).length || k.known.includes(name) || slips(name, word) > (word.length > 4 ? 2 : 1) || (first && /^(?:not|and|or|in|is)$/.test(word)) ? undefined : { say: `${k.L} says \`${name}\`. The word I know is \`${k.m[1]}\`.`, more: 'My own words have one spelling each. Compare them letter by letter.' }
  }],
  [/^SyntaxError$/, /expected '\('/, 'open-gate', k => ({ say: `${k.L} makes the function ${tick(/^\s*def\s+(\w+)/.exec(k.row)?.[1] ?? k.piece)}, and there are no parentheses after its name.`, more: 'They stand there even when nothing comes in.', fix: 'def wave():' })],
  [/^SyntaxError$/, /invalid syntax|expected ':'/, 'loose-end', k => {
    const word = KIND.exec(k.row)?.[1], end = /(?:\s(then|do)\s*:?|([;{,.]))\s*$/.exec(noText(k.row)), last = end?.[1] ?? end?.[2]
    if (!word || !last) return undefined
    return { say: `${k.L} starts with \`${word}\` and ends with \`${last}\`. Such a line ends with \`:\`.`, more: `Behind the \`:\` comes nothing else on that line. What belongs to the \`${word}\` stands below, further in.`, ...form(word) }
  }],
  [/^SyntaxError$/, /invalid syntax|expected ':'/, 'loose-end', k => {
    const row = noText(k.row), word = /^\s*(if|elif|while|for)\b.*?\s(?:print\s*\(|[A-Za-z_]\w*\s*=(?!=))/.exec(row)?.[1]
    return word && !row.includes(':') ? { say: `${k.L} needs a \`:\` after ${word === 'for' ? 'its row' : 'its question'}, and then a new line.`, more: `What belongs to the \`${word}\` stands below it, 4 spaces further in.`, ...form(word) } : undefined
  }],
  [/^SyntaxError$/, /invalid syntax/, 'lost-comma', k => (/^\s*for\s+\w+(?:\s*,\s*\w+)*\s+(?!in\b)[A-Za-z_[(]/.test(noText(k.row)) ? { say: `${k.L} has a \`for\` and no \`in\` after the name.`, more: 'A `for` names one thing, then says `in`, then names the row it walks through.', fix: 'for name in names:' } : undefined)],
  [/^SyntaxError$/, /invalid syntax/, 'empty-jar', k => {
    const [, name] = /^\s*([A-Za-z_]\w*)\s*=\s*$/.exec(noText(k.row)) ?? []
    return name ? { say: `${k.L} has nothing on the right of \`=\`, so there is no value to save as \`${name}\`.`, more: 'A text that starts empty is `""`, a number that starts from nothing is `0`, and an empty list is `[]`.', fix: 'coins = 0' } : undefined
  }],
  [/^SyntaxError$/, /invalid syntax/, 'bare-word', k => bareWords(k)],
  [/^SyntaxError$/, /invalid syntax/, 'empty-jar', k => besides(k)],
  [/^SyntaxError$/, /invalid syntax/, 'crossed-sign', k => {
    const row = noText(k.row), sign = /=>|=<|=!|<>|!==|===/.exec(row)?.[0]
    if (sign) return { say: `${k.L} has \`${sign}\` in it. The mark I know is \`${SIGN[sign]}\`.`, more: ['In marks like `>=`, `<=` and `!=` the `=` stands last.', 'In marks like `>=` and `<=` the `=` stands last.', 'The `=` stands last.'] }
    const gap = /([<>!=])\s+=(?!=)/.exec(row)
    if (gap) return { say: `${k.L} has a gap inside \`${gap[1]}=\`. To me those are two marks, one after the other.`, more: 'Take the gap out, and I read them as one.' }
    if (/[\w)\]"]\s+not\s+(?!in\b)["'\w(]/.test(row)) return { say: `${k.L} has \`not\` between two things. For that I know a mark, \`!=\`.`, more: ['`!=` asks if the two are different.', 'It stands between them, in the place of `not`.'] }
    if (/\+\+|--/.test(row) && /\w\s*(\+\+|--)/.test(row)) return { say: `${k.L} has \`${/\+\+|--/.exec(row)![0]}\` in it. I do not know that mark.`, more: '`+= 1` adds one, and `-= 1` takes one away.', fix: 'n += 1' }
    if (/&&|\|\||(?:^|\s)!(?!=)/.test(row)) return { species: 'wrong-hinge', say: `${k.L} has \`${/&&|\|\||!/.exec(row)![0]}\` in it. I know a word for that.`, more: 'The words are `and`, `or` and `not`.', fix: 'if a and not b:' }
    return undefined
  }],
  [/^SyntaxError$/, /invalid syntax/, 'lone-equals', k => {
    // `print(flag = "red" or flag = "blue")`: print could take the first `=` as a name for a value, and nobody can read the second one
    const row = noText(k.row)
    return /^\s*(?:if|elif|while|print|return)\b/.test(row) && /\b(?:and|or|not)\b/.test(row) && /(?<![=!<>+\-*/%])=(?!=)/.test(row)
      ? { say: `${k.L} asks with one \`=\`. One \`=\` saves a value, it asks nothing.`, more: 'Two of them, `==`, ask if both sides are the same.', fix: 'print(n == 5)' }
      : undefined
  }],
  [/^SyntaxError$/, /invalid syntax/, 'lost-comma', k => {
    const side = /(["'])[^"']*\1\s*([A-Za-z_]\w*)\s*(["'])[^"']*\3/.exec(k.row), name = side?.[2]
    return name && (setOn(k, name).length || k.known.includes(name) || k.rows.some(r => /^\s*def\b/.test(r) && names(r).includes(name))) ? touching(k, side[0]) : undefined
  }],
  [/^SyntaxError$/, /invalid syntax/, 'half-quote', k => {
    const inner = /"[^"]*"\s?\w[^"]*"[^"]*"|'[^']*'\w[^']*'?/.exec(k.row)
    return inner && !/,/.test(inner[0].replace(QUOTED, '')) && !/\+/.test(inner[0].replace(QUOTED, '')) && /\w["']\s*\)?\s*$|["']\w/.test(k.row) && (k.row.match(/"/g)?.length ?? 0) !== 2 ? { say: `On line ${k.line} the second quote closes the text. What comes after it stands outside.`, more: ['Put a `\\` in front of each quote that belongs to the text.', 'I take a quote for the end of the words. Leave the ones in the middle out.'], fix: 'print("She said \\"hi\\"")' } : undefined
  }],
  [/^SyntaxError$/, /invalid syntax/, 'plain-moth', k => {
    const sign = /([-+*/%<>]|[=!<>]=|\b(?:and|or|not|in))\s*(?=[):\],]|$)/.exec(noText(k.row).slice(0, (k.error.endCol ?? 1) - 1 || undefined))?.[1]
    // `and < 9`: people say it like that, and each half needs its own name here
    const hinge = sign && /^(?:[<>]=?|[=!]=)$/.test(sign) ? /\b(and|or|not)\s*$/.exec(noText(k.row).slice(0, (k.error.endCol ?? 1) - 1 || undefined).trimEnd().slice(0, -sign.length))?.[1] : undefined
    if (hinge) return { species: 'wrong-hinge', say: `The \`${sign}\` on line ${k.line} has nothing on its left. After \`${hinge}\` a whole new question starts.`, more: `Say the name again on both sides of \`${hinge}\`.`, fix: hinge === 'not' ? 'not n > 2' : `n > 2 ${hinge} n < 9` }
    const open = sign && new RegExp(`(?:[(\\[{,=]|^)\\s*${sign.replace(/[-+*/%<>=!]/g, '\\$&')}\\s*$`).test(noText(k.row).slice(0, (k.error.endCol ?? 1) - 1 || undefined).trimEnd()) && !/[-+]/.test(sign)
    return sign ? { say: `The \`${sign}\` on line ${k.line} has nothing on its ${open ? 'left' : 'right'}. It works with what stands on both sides.`, more: 'Put the missing value there, or take the mark out.' } : undefined
  }],
  [/^SyntaxError$/, /Perhaps you forgot a comma/, 'bare-word', k => bareWords(k)],
  [/^SyntaxError$/, /Perhaps you forgot a comma/, 'bare-word', k => stranger(k)],
  [/^SyntaxError$/, /Perhaps you forgot a comma/, 'lost-comma', k => touching(k, k.piece)],
  [/^SyntaxError$/, /invalid syntax/, 'leaning-line', k => {
    const word = /^\s*(else|elif|except|finally)\b/.exec(k.row)?.[1]
    if (!word) return undefined
    const at = k.indent(k.line), above = k.rows.slice(0, k.line - 1).map((r, i) => ({ r, l: i + 1, at: indentOf(r) })).filter(x => x.r.trim() && !x.r.trimStart().startsWith('#')), opener = /else|elif/.test(word) ? /^\s*(if|elif|for|while|try|except)\b/ : /^\s*(try|except)\b/
    const head = (x: { r: string }) => tick(x.r.trim().split(/\W/)[0]!), level = above.findLast(x => x.at === at && opener.test(x.r)), cut = level && above.find(x => x.l > level.l && x.at <= at), other = above.findLast(x => opener.test(x.r))
    if (level && cut && word === 'else' && /^\s*else\b/.test(cut.r)) return { species: 'second-question', say: `Line ${level.l} has an \`else\` already, on line ${cut.l}. Line ${k.line} is a second one.`, more: '`else` takes everything that is left, so there is only one. A question of its own needs `elif`.' }
    if (level && cut) return { say: `Line ${cut.l} stands between the ${head(level)} on line ${level.l} and the \`${word}\` on line ${k.line}.`, more: `\`${word}\` comes right after the lines that stand further in. Anything else between them cuts it off.` }
    if (other && other.at !== at) return { say: `${k.L} says \`${word}\`, ${at} spaces in. The ${head(other)} on line ${other.l} starts ${other.at ? `${other.at} spaces in` : 'at the edge'}.`, more: [`Go in front of \`${word}\` and press ${other.at < at ? '`Backspace`' : 'the space bar'} until it stands right under the ${head(other)}.`, `\`${word}\` stands right under the line it belongs to.`] }
    return { say: `${k.L} says \`${word}\`, and there is no \`${/else|elif/.test(word) ? 'if' : 'try'}\` above it.`, more: `\`${word}\` is the other road of a question. The question itself comes first.` }
  }],
  [/^SyntaxError$/, /invalid syntax/, 'wide-gap', k => {
    const name = /^\s*([A-Za-z_]\w*) ([A-Za-z_]\w*)\s*=(?!=)/.exec(noText(k.row))
    if (name && !/^(for|if|while|return|def|class|import|from|not|and|or|in|is|print)$/.test(name[1]!)) return { say: `${k.L} has a space inside a name, \`${name[1]} ${name[2]}\`. A name is one piece.`, more: 'Join the words of a name with `_`.', fix: 'last_boat = 5' }
    const own = /^\s*(for|if|while|return|def|class|import|from|not|and|or|in|is|pass|break|else|elif|try|with|as|lambda|global|del)\s*=(?!=)/.exec(k.row)
    return own ? { species: 'locked-drawer', say: `${k.L} uses \`${own[1]}\` as a name. That is one of my own words, and it stays mine.`, more: 'Pick another name, or put `_` behind it.' } : undefined
  }],
  [/^SyntaxError$/, /invalid syntax|expected/, 'bare-word', k => stranger(k)],
  [/^SyntaxError$/, /unexpected EOF|unexpected end/, 'open-gate', () => ({ say: 'The program ends in the middle of something. I was still waiting for the rest.', more: 'Look for a bracket, a quote or a `:` with nothing after it.' })],

  // The left edge -----------------------------------------------------------------
  [/^IndentationError$/, /expected an indented block after (?:'(\w+)' statement|(\w+) definition) on line (\d+)/, 'leaning-line', k => {
    const word = k.m[1] ?? (k.m[2] === 'function' ? 'def' : 'class'), rest = k.rows.slice(Number(k.m[3])).some(r => r.trim() && !r.trimStart().startsWith('#'))
    return rest ? { say: `Line ${k.m[3]} ends with \`:\`, and line ${k.line} does not stand further in.`, more: `What belongs to the \`${word}\` starts 4 spaces further in than the \`${word}\` does.`, ...form(word) } : { say: `Line ${k.m[3]} ends with \`:\`, and nothing comes after it.`, ...(word === 'else' && !/^\s*else\b/m.test(k.answer) ? { more: ['When nothing happens on that road, it needs no line at all. Take the `else:` out.'] } : { more: `Below \`${word}\` stands at least one line. ${FURTHER}`, ...form(word) }) }
  }],
  [/^IndentationError$/, /unexpected indent/, 'leaning-line', tooFarOut],
  [/^IndentationError$/, /unindent does not match/, 'leaning-line', crooked],
  [/^IndentationError$/, /unexpected indent/, 'leaning-line', k => {
    const above = k.rows.slice(0, k.line - 1).findLastIndex(r => r.trim() && !r.trimStart().startsWith('#')) + 1, under = above ? `right under the first letter of line ${above}` : 'at the left edge'
    const back = `Go in front of \`${/^\W*\w*/.exec(k.row.trim())![0]}\` and press \`Backspace\` until it stands ${under}.`
    return { say: `${k.L} stands too far to the right.`, more: [`Only a line that ends with \`:\` lets the next one start further in. ${back}`, back] }
  }],
  [/^IndentationError$/, /unindent does not match/, 'leaning-line', k => {
    const at = k.indent(k.line), word = tick(/^\W*\w*/.exec(k.row.trim())![0]), flat = (r: string): string => r.replace(/\s+/g, ''), home = k.answer.split('\n').find(r => flat(r) === flat(k.row)), to = home === undefined ? undefined : indentOf(home)
    // where such a line stands in a program that works: the last line above that begins there
    const over = to === undefined || to === at ? 0 : k.rows.slice(0, k.line - 1).findLastIndex(r => r.trim() && indentOf(r) === to) + 1
    return { say: `${k.L} starts ${spaces(at)}. The lines above it start at ${(k.d.expected ?? '0').replaceAll(' or ', ', ').replace(/, (\d+)$/, ' or $1')}.`, more: [
      over > 0 && `Go in front of ${word} and press ${to! < at ? '`Backspace`' : 'the space bar'} until it stands right under the first letter of line ${over}.`, 'Lines that belong together start in exactly the same column.'] }
  }],
  [/^TabError$/, /./, 'leaning-line', k => ({ say: `${k.L} starts with a tab where other lines start with spaces. To me those are not the same.`, more: 'Use spaces everywhere, 4 for each step in.' })],

  // Nothing, used as something ----------------------------------------------------
  [/^AttributeError$/, /'NoneType' object has no attribute '(\w+)'/, 'empty-hand', k => nothing(k, `${k.L} wants \`.${k.m[1]}\` from nothing at all, from \`None\`.`)],
  [/^TypeError$/, /'NoneType' object is not callable/, 'silent-bell', k => ({ say: `${k.L} has parentheses twice. The first pair gave nothing back, and nothing cannot be called.`, more: 'One pair of brackets runs a function. Look for a second pair that has no job.' })],
  [/^TypeError$/, /NoneType/, 'empty-hand', k => (!isNone(k) ? undefined : behindPrint(k.row) ? { say: `${k.L} goes on with \`${behindPrint(k.row)}\` after \`print( )\`. A print gives nothing back to work with.`, more: 'Everything that goes on the sign stands inside the brackets of `print`.', fix: 'print("Tea for " + guest)' } : nothing(k, [`${k.L} works with nothing at all, with \`None\`, in \`${short(k.piece || k.row.trim(), 30)}\`.`, `${k.L} works with nothing at all, with \`None\`.`]))],

  // Kinds that do not mix ---------------------------------------------------------
  [/^TypeError$/, /unsupported operand type\(s\) for (\S+?)(?: or pow\(\))?: '(\w+)' and '(\w+)'|can only concatenate (\w+) \(not "(\w+)"\)|must be str, not/, 'oil-and-water', k => {
    const { op = '+', left, right } = k.d, sides = [left, right], text = sides.includes('str'), what = `That is ${kind(left)} and ${kind(right)}`
    if (sides.some(s => /function|method|^type$/.test(s ?? ''))) return { species: 'silent-bell', say: [`${k.L} works with a function itself, in ${tick(short(k.piece, 30))}. Nobody rang it, so there is no answer yet.`, `${k.L} works with a function itself. Nobody rang it, so there is no answer yet.`], more: ['Parentheses after the name run the function and give its answer.', 'What it works on stands right behind it, between `(` and `)`.'], fix: 'total() + 1' }
    // The job is to find out what is what, and then nothing has to be turned into anything.
    const mixed = text && /\btype\s*\(/.test(noText(k.answer)) && !k.rows.some(r => /\btype\s*\(/.test(noText(r))) && 'Ask first what kind it is. Only the numbers get added.'
    if (/^sum\s*\(/.test(k.piece)) return { say: `\`sum()\` on line ${k.line} starts at \`0\` and adds the things one by one. It met ${kind(right)}, and \`+\` cannot mix those.`, more: mixed ? mixed : text ? 'Digits in quotes are text. `int()` makes a number of each.' : '`sum()` adds numbers, and nothing else.', ...(mixed ? { fix: 'if type(cup) == str:' } : text && { fix: 'sum(int(n) for n in ["3", "4"])' }) }
    if (op === '^' || op === '^=') return { species: 'crossed-sign', say: `${k.L} has \`^\` in it. That is not the mark for a power.`, more: '`**` is, as in `3 ** 2`.', fix: '3 ** 2   # 9' }
    if (/^\+=?$/.test(op) && text) return { say: [`${k.L} works out ${worked(k)}. ${what}, and \`+\` cannot mix them.`, `${k.L} adds a text and something else. \`+\` cannot mix them.`], more: [dressed(k), mixed, '`str()` turns a number into text, and `int()` turns digits into a number.', /^\s*print\s*\(/.test(k.row) && 'A comma between the two shows both, one after the other.', 'With quotes around it a number is text too, and `+` joins two texts.'], ...(!dressed(k) && { fix: mixed ? 'if type(cup) == str:' : '"Coins: " + str(5)' }) }
    const comma = sides.includes('tuple') && sideBySide(k.rows)
    if (comma) return { species: 'crossed-sign', line: comma, span: undefined, say: `On line ${comma} a comma stands between two things, so I keep both, side by side.`, more: SIDE_BY_SIDE, fix: 'total = total + 5' }
    if (sides.includes('list') && (wholeRow(k) ?? wholeCall(k))) return wholeRow(k) ?? wholeCall(k)
    if (/^\+=?$/.test(op) && sides.includes('list')) return { species: 'wrong-jar', say: [`${k.L} works out ${worked(k)}. ${what}, and \`+\` joins only two lists.`, `${k.L} adds a list and something else. \`+\` joins only two lists.`], more: ['`.append()` puts one thing at the end of a list.', 'A whole list is no number. A `for` takes the things out of it one by one.', 'A whole list is no number.'], fix: 'bag = [1, 2]\nbag.append(3)' }
    // `shirts[peg] - 1` where the one before it was meant: the sum belongs to the place
    const [, row1, step] = /\b([A-Za-z_]\w*)\[[^\]]+\]\s*([-+])\s*\d+/.exec(noText(k.row)) ?? []
    if (text && row1 && step && new RegExp(`\\b${row1}\\[[^\\]]*\\${step}\\s*\\d+\\s*\\]`).test(noText(k.answer))) return { species: 'shuffler', say: [`${k.L} works out ${worked(k)}. ${what}, and \`${op}\` needs numbers.`, `${k.L} uses \`${op}\` on a text. It needs numbers.`], more: `The \`${step}\` belongs to the place, so it stands inside of the \`[ ]\`.`, fix: `print(cups[n ${step} 1])` }
    if (text) return { species: 'paper-number', say: [`${k.L} works out ${worked(k)}. ${what}, and \`${op}\` needs numbers.`, `${k.L} uses \`${op}\` on a text. It needs numbers.`], more: [dressed(k), 'Digits in quotes are text. `int()` makes a number of them.', 'Digits in quotes are text. Without the quotes they are a number.'], ...(!dressed(k) && { fix: 'int("7") - 2   # 5' }) }
    const row = sides.some(s => /^(int|float)$/.test(s ?? '')) && sides.some(s => /^(list|tuple|dict|set)$/.test(s ?? '')) && names(k.piece || k.row).find(n => n !== names(k.piece || k.row).at(-1) || sides[1] !== 'int')
    if (row) return { species: 'wrong-jar', say: [`${k.L} works out ${worked(k)}. ${what}, and \`${op}\` needs a number on both sides.`, `${k.L} uses \`${op}\` on a row of things. It needs a number on both sides.`], more: [`\`len(${row})\` is a number. It says how many are in there.`, '`len()` says how many things are in a row, and that is a number.'], fix: row === 'cups' ? 'len(eggs) - 1' : 'len(cups) - 1' }
    return { species: 'wrong-jar', say: [`${k.L} works out ${worked(k)}. ${what}, and \`${op}\` does not work on those.`, `${k.L} uses \`${op}\` on two kinds of value that it does not work on.`], more: 'Say what kind each side is. Then take one thing out of the row, or change the mark between them.' }
  }],
  [/^TypeError$/, /can't multiply sequence by non-int of type '(\w+)'/, 'paper-number', k => (k.m[1] === 'float' ? { species: 'cut-coin', say: `${k.L} repeats something ${k.parts[1] ? tick(k.parts[1]) : 'half a'} times. I can only repeat a whole number of times.`, more: '`//` gives a whole number, and so does `int()`.' } : { say: [`${k.L} works out ${worked(k)}. With \`*\`, at least one side has to be a number.`, `${k.L} multiplies, and neither side is a number.`], more: ['Digits in quotes are text. `int()` makes a number of them.', 'Digits in quotes are text. Without the quotes they are a number.'], fix: 'int("7") * 2   # 14' })],
  [/^TypeError$/, /'(\S+)' not supported between instances of '(\w+)' and '(\w+)'/, 'paper-number', k => {
    const text = k.m[2] === 'str' || k.m[3] === 'str', digits = k.parts.some(p => /^['"]\d+['"]$/.test(p))
    if ((k.m[2] === 'list' || k.m[3] === 'list') && (wholeRow(k) ?? wholeCall(k))) return wholeRow(k) ?? wholeCall(k)
    const comma = [k.m[2], k.m[3]].includes('tuple') && sideBySide(k.rows), named = nameInQuotes(k)
    if (named) return named
    if (comma) return { species: 'crossed-sign', line: comma, span: undefined, say: `On line ${comma} a comma stands between two things, so I keep both, side by side.`, more: SIDE_BY_SIDE, fix: 'total = total + 5' }
    return { species: text && (digits || !k.parts.length) ? 'paper-number' : 'wrong-jar', say: [`${k.L} asks ${worked(k)}. That is ${kind(k.m[2])} and ${kind(k.m[3])}, and neither can be the bigger one.`, `${k.L} compares ${kind(k.m[2])} with ${kind(k.m[3])}. Neither can be the bigger one.`], more: text ? [dressed(k), '`int()` turns digits into a number. After that they can be compared.', 'Digits in quotes are text. Without the quotes they are a number.'] : [[k.m[2], k.m[3]].includes('list') && /^\s*for\b/m.test(k.answer) && 'A `for` takes them out one by one. Then you can ask about each of them.', 'Two values can be put in order only when they are of one kind.'] }
  }],
  [/^TypeError$/, /bad operand type for (?:unary )?(\S+?):? '(\w+)'/, 'paper-number', k => ({ species: k.m[2] === 'str' ? 'paper-number' : 'wrong-jar', say: `${k.L} puts \`${k.m[1]!.replace('()', '')}\` in front of ${kind(k.m[2])}. It needs a number.`, more: '`int()` turns digits in a text into a number.' })],
  [/^TypeError$/, /type (\w+) doesn't define __(round|floor|ceil|trunc)__/, 'paper-number', k => {
    const fn = `\`${k.m[2]}()\` on line ${k.line}`
    if (k.m[1] === 'NoneType') return nothing(k, `${fn} got nothing at all, \`None\`. It needs a number.`)
    return { species: k.m[1] === 'str' ? 'paper-number' : 'wrong-jar', say: `${fn} got ${kind(k.m[1])}. It needs a number.`, more: k.m[1] === 'str' ? 'Digits in quotes are text. `float()` makes a number of them.' : 'Take one number out of the row first.' }
  }],
  [/^TypeError$/, /sequence item (\d+): expected str instance, (\w+) found/, 'oil-and-water', k => ({ say: `\`.join()\` on line ${k.line} met ${kind(k.m[2])} in the row. It joins only texts.`, more: '`str()` turns each number into a text first.', fix: '", ".join(str(n) for n in [1, 2])' })],

  // Calling -----------------------------------------------------------------------
  [/^TypeError$/, /'(\w+)' object is not callable/, 'silent-bell', k => {
    const name = /^[A-Za-z_]\w*/.exec(k.piece)?.[0], set = name ? setOn(k, name).find(l => l !== k.line) ?? setOn(k, name)[0] : undefined, type = k.m[1]!
    if (type === 'module') return { species: 'closed-box', say: `${k.L} calls \`${name ?? 'a box'}\` itself. That is the whole box of tools, and only a tool in it can be called.`, more: 'Name the box, then a dot, then the tool.', fix: 'random.randint(1, 6)' }
    if (/^(list|tuple|dict|str)$/.test(type) && name && !/^(list|str|dict|tuple|sum|max|min|len|input|print|sorted)$/.test(name)) return { say: [`${k.L} puts parentheses after \`${name}\`, and \`${name}\` is ${kind(type)}. Parentheses call a function.`, `${k.L} puts \`( )\` after \`${name}\`. That is not how something is taken out of \`${name}\`.`], more: type === 'dict' ? 'Square brackets look something up, `ages["Ana"]`.' : 'Square brackets take one thing out, `row[0]`.' }
    if (name && set) return { say: `${k.L} calls \`${name}\`. Since line ${set} that name stands for ${kind(type)}, and that cannot be called.`, more: `Give the value on line ${set} another name, and \`${name}\` is a function again.` }
    return { say: [`${k.L} has parentheses right after ${kind(type)}, in ${tick(short(k.piece, 24))}. Only a function can be called.`, `${k.L} has parentheses right after ${kind(type)}. Only a function can be called.`], more: 'To multiply, there has to be a `*` in front of the bracket.', fix: '3 * (4 + 5)' }
  }],
  [/^TypeError$/, /([\w.]+)\(\) missing \d+ required \S+ arguments?: (.+)/, 'extra-guest', k => {
    const [fn = '', owner] = k.m[1]!.split('.').reverse(), gone = (k.d.missing ?? '').split(', ').filter(Boolean), list = gone.map(tick).join(' and '), def = k.rows.findIndex(r => new RegExp(`^\\s*def\\s+${fn}\\b`).test(r)) + 1
    if (gone[0] === 'self') return { say: `${k.L} calls \`${fn}\` on the class itself, so there is no object to be \`self\`.`, more: 'Make an object first, then ask that object.', fix: 'lamp = Lamp()\nlamp.on()' }
    if (k.line === def || !k.line) return { say: [`The night hands \`${fn}\` fewer values than line ${def || 1} has names. Nothing is left for ${list}.`, `The night hands \`${fn}\` fewer values than it has names for.`], more: 'Each name in the brackets of `def` needs one value from the call.', ...(def && { line: def }) }
    const does = fn === '__init__' && owner ? `makes a \`${owner}\`` : `calls \`${fn}\``
    return { say: [`${k.L} ${does} and hands over nothing for ${list}.`, `${k.L} ${does} with too few values.`], more: def ? `Line ${def} has a name for each value that must come in. ${owner ? 'Only `self` is filled in by itself.' : 'Count both.'}` : 'Each name in the brackets of `def` needs one value from the call.' }
  }],
  [/^TypeError$/, /([\w.]+)\(\) takes (?:from \d+ to )?(\d+|no) (?:positional )?arguments?(?: but (\d+) )?|([\w.]+)\(\) takes (?:exactly )?(\w+) arguments? \((\d+) given\)/, 'extra-guest', k => {
    const [fn = '', owner] = (k.m[1] ?? k.m[4])!.split('.').reverse(), to = fn === '__init__' && owner ? owner : fn, wants = Number(k.m[2] ?? { no: 0, one: 1 }[k.m[5] ?? ''] ?? k.d.wants) || 0, given = Number(k.m[3] ?? k.m[6]) || 0, def = k.rows.findIndex(r => new RegExp(`^\\s*def\\s+${fn}\\b`).test(r)) + 1, method = def && indentOf(k.rows[def - 1]!) > 0 && !/\(\s*self\b/.test(k.rows[def - 1]!)
    if (k.m[2] === 'no' && !def) return { say: `${k.L} hands \`${fn}\` a value, and it has no \`__init__\` to take one.`, more: 'A class takes values through the names in the brackets of `__init__`.' }
    if (method && given === wants + 1) return { line: def, span: undefined, say: `Line ${def} has no \`self\` in its brackets. The object itself always comes in first, so there is one value too many.`, more: 'The first name in the brackets of a method is `self`.', fix: 'def on(self):' }
    const count = (n: number) => (n === 1 ? '1 value' : `${n} values`), own = method || (def && indentOf(k.rows[def - 1]!) > 0) ? 1 : 0
    if (!k.line || k.line === def) return { say: `The night hands \`${fn}\` ${count(given - own)}, and line ${def || 1} has room for ${wants - own}.`, more: 'Each name in the brackets of `def` takes one value from the call.', ...(def && { line: def }) }
    return { say: `${k.L} hands \`${to}\` ${count(given - own)}. It has room for ${wants - own}.`, more: def ? `Line ${def} has one name for each value that may come in. Count both.` : 'Count the commas between the brackets.' }
  }],
  [/^TypeError$/, /^print\(\) got an unexpected keyword argument '(\w+)'/, 'lone-equals', k => {
    const name = k.m[1]!; if (k.d.near) return undefined
    // It has a value already, and the job asks something? Then this was meant as a question. `now = now - 4` never is one.
    const put = new RegExp(`(?<![\\w.])${name}\\s*=(?!=)\\s*((?:[^(),]|\\([^()]*\\))+)`).exec(noText(k.row)), piece = put ? k.row.slice(put.index, put.index + put[0].length).trim() : undefined
    return (k.known.includes(name) || setOn(k, name).some(l => l !== k.line)) && /[<>]|[=!]=/.test(noText(k.answer)) && !names(put?.[1] ?? '').includes(name)
      ? { say: `${k.L} asks with one \`=\`. One \`=\` saves a value, it asks nothing.`, more: ['Two of them, `==`, ask if both sides are the same.', 'The marks that ask are `<`, `>`, `<=` and `>=`.', 'The marks that ask are `<` and `>`.'], fix: 'print(n == 5)' }
      : { say: [piece && `A \`print\` can only show. Put ${tick(short(piece, 40))} on a line of its own above it.`, `${k.L} wants to save \`${name}\` inside the brackets of \`print\`. A \`print\` only shows things.`], more: 'First comes the line that changes the value, and then the `print` that shows it.', fix: name === 'coins' ? 'cups = cups + 5\nprint(cups)' : 'coins = coins + 5\nprint(coins)' }
  }],
  [/^TypeError$/, /([\w.]+)\(\) got an unexpected keyword argument '(\w+)'/, 'nearly', k => ({ say: `${k.L} hands \`${k.m[1]!.split('.').at(-1)}\` a value called \`${k.m[2]}\`, and it has no such name.${k.d.near ? ` It has \`${k.d.near}\`.` : ''}`, more: k.m[1] === 'print' ? 'One `=` in the brackets names a value. `print` knows only `sep` and `end`. To ask, use `==`.' : 'One `=` in the brackets of a call has to use a name from the brackets of the `def`.' })],
  [/^TypeError$/, /([\w.]+)\(\) got multiple values for argument '(\w+)'/, 'extra-guest', k => ({ say: `${k.L} hands \`${k.m[1]!.split('.').at(-1)}\` two values for \`${k.m[2]}\`.`, more: 'The first value already went to the first name. Count along the brackets.' })],

  // Things with places, and things without ------------------------------------------
  [/^TypeError$/, /(?:'(\w+)' object|type '\w+') is not subscriptable/, 'wrong-jar', k => (/function|method|type/.test(k.m[1] ?? 'type') ? { species: 'silent-bell', say: `${k.L} puts \`[ ]\` behind ${tick(short(/^[\w.]+/.exec(k.piece)?.[0] ?? 'a function'))}. It needs \`( )\`.`, more: ['Square brackets take one thing out of a row. Parentheses run something.', 'What goes on the sign stands between `(` and `)`.'], fix: k.piece.startsWith('range') ? 'for n in range(5):' : 'print("tea")' }
    : { say: [`${k.L} looks for a place in ${k.parts[0] ? tick(short(k.parts[0])) : tick(short(/^[\w.]+/.exec(k.piece)?.[0] ?? k.piece))}. That is ${kind(k.m[1])}, and it has no places.`, `${k.L} looks for a place in ${kind(k.m[1])}, and that has no places.`], more: [turnedRound(k) && 'First comes the row. Which one you take out of it stands behind it, in `[ ]`.', 'Texts, lists and tuples have places. Dictionaries have keys.'], ...(turnedRound(k) && { fix: 'print(cups[2])' }) })],
  [/^TypeError$/, /'(\w+)' object is not iterable|argument of type '(\w+)' is not (?:iterable|a container)|cannot unpack non-iterable (\w+)/, 'wrong-jar', k => {
    const type = (k.m[1] ?? k.m[2] ?? k.m[3])!, loop = /^\s*for\s.*\bin\s+(.+?):/.exec(k.row)
    if (k.m[3]) return { species: 'extra-guest', say: `${k.L} has more than one name on the left, and only ${kind(type)} on the right.`, more: 'Two names on the left need two values on the right.', fix: 'a, b = 3, 5' }
    if (loop && k.m[1]) return { say: [`The \`for\` on line ${k.line} walks through \`${short(loop[1]!)}\`. That is ${kind(type)}, and there is nothing in it to walk through.`, `The \`for\` on line ${k.line} walks through ${kind(type)}, and there is nothing in it to walk through.`], more: [type === 'int' && '`range(5)` gives `0, 1, 2, 3, 4`, one in each round.', type !== 'int' && 'A `for` walks through a list, a text, a range or a dictionary.', 'Behind `in` stands the row itself, with the things in it.'], ...(type === 'int' && { fix: 'for n in range(5):' }) }
    const inIt = /\bin\s+([A-Za-z_][\w.]*(?:\([^()]*\))?)/.exec(noText(k.row))?.[1]
    if (k.m[2] || inIt) return { say: [inIt && `${k.L} looks for something in ${tick(short(inIt, 20))}. That is ${kind(type)}, and nothing is inside it.`, `${k.L} looks inside ${kind(type)}, and there is nothing in it.`], more: ['Behind `in` stands the row itself, with the things in it.'] }
    return { say: `${k.L} looks inside ${kind(type)}, and there is nothing in it to walk through.`, more: 'Lists, texts, ranges and dictionaries have things in them. A single number does not.' }
  }],
  [/^TypeError$/, /'in <string>' requires string as left operand, not (\w+)/, 'mirror-wing', k => {
    const [, a, b] = /([A-Za-z_]\w*|\d+)\s+in\s+([A-Za-z_]\w*)/.exec(noText(k.row)) ?? []
    return /^(?:list|tuple|dict|set)$/.test(k.m[1]!) ? { say: a && b ? `${k.L} looks for all of \`${a}\` inside \`${b}\`. That is the wrong way round.` : `${k.L} looks for ${kind(k.m[1])} inside a text. That is the wrong way round.`, more: 'First comes what you look for, then `in`, then the row you look in.' }
      : { species: 'paper-number', say: `${k.L} looks for ${kind(k.m[1])} inside a text. Only a text can be in there.`, more: 'With quotes around it, a number is text too.' }
  }],
  [/^TypeError$/, /unhashable type: '(\w+)'/, 'wrong-jar', k => ({ say: `${k.L} uses ${kind(k.m[1])} as a key or puts it in a set. Keys must never change, and it can.`, more: k.m[1] === 'list' ? 'A tuple never changes, so it can be a key. `tuple(row)` makes one.' : 'Texts, numbers and tuples can be keys.' })],
  [/^TypeError$/, /(string|list|tuple|byte) indices must be integers.*?, not '?(\w+)/, 'wrong-jar', k => {
    const row = { string: 'text', list: 'list', tuple: 'tuple', byte: 'text' }[k.m[1]!]!, asked = k.parts[1]
    if (k.m[2] === 'float') return { species: 'cut-coin', say: `${k.L} asks for place ${asked ? tick(asked) : 'number something and a half'}. That is a decimal, and places are whole numbers.`, more: '`/` always gives a decimal. `//` gives a whole number.', fix: 'middle = len(row) // 2' }
    if (k.m[2] === 'tuple' && /\[[^\]:]*,[^\]:]*\]/.test(noText(k.row))) return { species: 'crossed-sign', say: `${k.L} has a \`,\` between the two places. From one place to another is written with \`:\`.`, more: 'I start at the first of the two and stop right before the second.', fix: 'row[1:3]' }
    const named = k.m[2] === 'str' ? nameInQuotes(k) : undefined, inside = /\b([A-Za-z_]\w*)\[\s*([A-Za-z_]\w*)\s*\]/.exec(noText(k.row))
    if (named) return named
    if (k.m[2] === 'str' && inside && new RegExp(`\\b${inside[2]}\\s+in\\s+${inside[1]}\\b`).test(noText(k.answer))) return { say: [`${k.L} asks the ${row} for place ${asked ? tick(short(asked)) : kind(k.m[2])}. That is ${kind(k.m[2])}, and places are whole numbers.`, `${k.L} asks for a place with ${kind(k.m[2])}. Places are whole numbers.`], more: ['To ask if something is in a row, put `in` between the two.', 'Only a number can stand there.'], fix: 'print("tea" in cups)' }
    if (k.m[2] === 'str' && asked && /^['"]\d+['"]$/.test(asked)) return { species: 'paper-number', say: `${k.L} asks for place ${tick(asked)}. That is a text, and places are numbers.`, more: '`int()` turns digits into a number.' }
    return { say: [`${k.L} asks the ${row} for place ${asked ? tick(short(asked)) : kind(k.m[2])}. That is ${kind(k.m[2])}, and places are whole numbers.`, `${k.L} asks for a place with ${kind(k.m[2])}. Places are whole numbers.`], more: k.m[2] === 'str' && row === 'list' ? ['A `for` over a list gives the things themselves, not their places. Only a dictionary is asked by name.', 'A `for` over a list gives the things themselves, not their places.', 'Places start at `0`.'] : ['Places start at `0`. Only a dictionary is asked by name.', 'Every letter has a number, and the first one has `0`.'] }
  }],
  [/^TypeError$/, /'(\w+)' object does not support item (assignment|deletion)/, 'wrong-jar', k => ({ say: `${k.L} changes one place inside ${kind(k.m[1])}. Nothing in ${kind(k.m[1])} can be changed.`, more: k.m[1] === 'str' ? 'Build a new text out of pieces and save that.' : k.m[1] === 'tuple' ? 'A list can be changed. `list(pair)` makes one out of a tuple.' : 'Only lists and dictionaries have places you can change.', ...(k.m[1] === 'str' && { fix: 'word = "J" + word[1:]' }) })],
  [/^TypeError$/, /'(\w+)' object cannot be interpreted as an integer/, 'wrong-jar', k => {
    const fn = /(\w+)\s*\(/.exec(k.piece)?.[1] ?? 'range', is = { str: /^['"]/, float: /^-?\d*\.\d/, list: /^\[/ }[k.m[1]!], value = k.parts.find((v, i) => i > 0 && is?.test(v)) ?? k.parts.find((_, i) => i > 0), named = k.m[1] === 'str' ? nameInQuotes(k) : undefined
    if (named) return named
    if (k.m[1] === 'float') return { species: 'cut-coin', say: `\`${fn}\` on line ${k.line} got a decimal${value ? `, ${tick(value)}` : ''}. It needs a whole number.`, more: '`/` always gives a decimal. `//` gives a whole number.', fix: 'range(10 // 2)' }
    if (k.m[1] === 'str') return { species: 'paper-number', say: `\`${fn}\` on line ${k.line} got a text${value ? `, ${tick(short(value))}` : ''}. It needs a whole number.`, more: '`int()` turns digits into a number.', fix: 'range(int("5"))' }
    return { say: `\`${fn}\` on line ${k.line} got ${kind(k.m[1])}. It needs a whole number.`, more: k.m[1] === 'list' ? '`len(row)` says how many things are in a list.' : 'Say which number is needed there, and where it comes from.', ...(k.m[1] === 'list' && { fix: 'for i in range(len(bag)):' }) }
  }],
  [/^TypeError$/, /object of type '(\w+)' has no len/, 'wrong-jar', k => ({ say: `\`len\` on line ${k.line} got ${kind(k.m[1])}${k.parts[1] ? `, ${tick(short(k.parts[1]))}` : ''}. There is nothing in it to count.`, more: '`len()` counts the things in a list or the letters in a text.' })],
  [/^TypeError$/, /(int|float)\(\) argument must be .*not '?(\w+)/, 'wrong-jar', k => ({ say: `\`${k.m[1]}()\` on line ${k.line} got ${kind(k.m[2])}. It takes one text or one number.`, more: 'Take one thing out of the row first, then turn that into a number.' })],
  [/^TypeError$/, /unsupported format string passed to (\w+)/, 'wrong-jar', k => ({ say: `The \`{ }\` on line ${k.line} has a rule for numbers in it, and it got ${kind(k.m[1])}.`, more: 'What stands after the `:` in `{ }` says how a number is written. Here there is no number.' })],
  [/^TypeError$/, /Can't instantiate abstract class (\w+)|without an implementation for abstract method/i, 'wrong-handle', k => ({ say: `${k.L} makes a \`${k.m[1] ?? 'thing'}\`, and that class has not kept its promise yet.`, more: 'Every method marked as abstract needs its own version in the class that is used.' })],

  // Places and keys that are not there ----------------------------------------------
  [/^IndexError$/, /pop from (?:an )?empty/, 'ledge-walker', k => ({ say: `${k.L} takes something out, and nothing is left in there.`, more: 'Ask if there is still something in it before you take. An empty list counts as no.', fix: 'if bag:\n    bag.pop()' })],
  [/^IndexError$/, /assignment index out of range/, 'ledge-walker', k => ({ say: `${k.L} saves into place ${k.d.index ? tick(k.d.index) : 'that is not there'}, and the list has ${k.d.length && k.d.length !== '0' ? `only ${k.d.length} places` : 'no places yet'}.`, more: '`.append()` makes a new place at the end. `row[0] = x` only changes one that is there.', fix: 'bag = []\nbag.append(5)' })],
  [/^IndexError$/, /./, 'ledge-walker', k => {
    const [row = '', place = ''] = k.parts, seen = /^-?\d+$/.test(place) && /^['"[(]/.test(row)
    const type = k.d.type ?? (/^['"]/.test(row) ? 'str' : row.startsWith('(') ? 'tuple' : 'list'), index = k.d.index ?? (seen ? place : undefined), length = k.d.length ?? (!seen ? undefined : String(type === 'str' ? [...bare(row)].length : split(row.slice(1, -1)).length)), what = type === 'str' ? 'text' : type === 'tuple' ? 'tuple' : 'list', things = type === 'str' ? 'letter' : 'thing'
    // `rings[0] + rings[1] + rings[2]`, on a night with one ring
    const typed = /^\s*for\b/m.test(k.answer) && !k.rows.some(r => /^\s*(?:for|while)\b/.test(r)) && (noText(k.rows.join('\n')).match(/\w\[\s*\d+\s*\]/g)?.length ?? 0) > 1 && 'A `for` takes them all, however many there are tonight.'
    if (typed && index && length && length !== '0') return { say: `${k.L} asks for place \`${index}\`. Tonight the ${what} has only ${length} ${things}${length === '1' ? '' : 's'}.`, more: [typed], fix: 'for cup in cups:' }
    if (length === '0') return { say: `${k.L} asks for place \`${index ?? 0}\`, and tonight the ${what} is empty.`, more: 'Ask if there is anything in it first. An empty list or text counts as no.' }
    if (!index || !length) return { say: `${k.L} asks for a place that is not there. The ${what} is shorter than that.`, more: 'Places start at `0`, so five things end at place `4`.' }
    const n = Number(length), last = n - 1
    return { say: Number(index) < 0 ? `${k.L} asks for place \`${index}\`, counted from the end. The ${what} has only ${n} ${things}${n === 1 ? '' : 's'}.` : `${k.L} asks for place \`${index}\`. The ${what} has ${n} ${things}${n === 1 ? '' : 's'}, so its last place is \`${last}\`.`, more: Number(index) === n ? 'Places start at `0`. The number of things is always one more than the last place.' : 'Places start at `0`. Write down the first and the last place this line asks for.' }
  }],
  [/^KeyError$/, /./, 'wrong-key', k => {
    const { key, near } = k.d
    if (/pop from an empty/.test(k.m.input)) return { species: 'ledge-walker', say: `${k.L} takes something out of a set, and nothing is left in there.`, more: 'Ask if there is still something in it before you take.' }
    if (key && near && near.toLowerCase() === key.toLowerCase()) return { species: 'tall-letter', say: `${k.L} looks up ${tick(short(key))}. The key in there is ${tick(short(near))}. Capitals count.`, more: 'To me a capital and a small letter are two different letters.' }
    if (/^\s*(\w+\s*\[.+?\])\s*(?:[-+*/]=|=\s*\1)/.test(k.row)) return { say: `${k.L} adds to what is kept under ${tick(short(key ?? k.m.input))}, and nothing is kept there yet.`, more: 'The first time there is no old value. `.get()` can give one to start with.', fix: 'seen.get("tea", 0)' }
    return { say: [`${k.L} looks up ${tick(short(key ?? k.m.input))}, and there is no such key.${near ? ` There is ${tick(short(near))}.` : ''}`], more: 'Ask with `in` first, or use `.get()` and say what to take when the key is not there.', fix: 'count = seen.get(word, 0)' }
  }],

  // Numbers that do not work --------------------------------------------------------
  [/^ZeroDivisionError$/, /negative power/, 'nobodys-share', k => ({ say: `${k.L} raises \`0\` to a power below zero. That is dividing by zero.`, more: 'Ask if the number is `0` before this line.' })],
  [/^ZeroDivisionError$/, /./, 'nobodys-share', k => {
    const by = /(?:\/\/|\/|%)=?\s*(\([^()]*\)|[\w.]+(?:\([^()]*\)|\[[^\]]*\])*)/.exec(noText(k.piece || k.row))?.[1], real = by ? (k.row.includes(by) ? by : undefined) : undefined
    return { say: real && !/^0/.test(real) ? `${k.L} divides by \`${short(real)}\`, and tonight that is \`0\`.` : `${k.L} divides by \`0\`. There is no answer to that.`, more: 'Ask if it is `0` above this line, and say what comes out then.', fix: 'if people > 0:\n    share = total / people' }
  }],
  [/^ValueError$/, /invalid literal for int\(\) with base \d+: (.+)/, 'false-number', k => {
    const v = k.m[1]!, inside = v.slice(1, -1), more = !inside.trim() ? 'There is not a single digit in it. Ask if the text is empty first.' : /^\s*-?\d+\.\d+\s*$/.test(inside) ? '`float()` reads a number with a point. `int()` reads only digits.' : /^\s*-?\d+(\s+-?\d+)+\s*$/.test(inside) ? 'Those are several numbers in one text. `.split()` takes them apart.' : /\d,\d/.test(inside) ? 'A comma is no digit. `.split(",")` takes the text apart at each one.' : /\d/.test(inside) ? 'Take away everything that is not a digit, then try again.' : '`int()` takes digits with nothing else around them, and a minus in front if needed.'
    return { say: `\`int()\` on line ${k.line} got ${tick(short(v))}, and that is not a whole number.`, more }
  }],
  [/^ValueError$/, /could not convert string to float: (.+)/, 'false-number', k => ({ say: `\`float()\` on line ${k.line} got ${tick(short(k.m[1]!))}, and that is not a number.`, more: 'Only digits, one point and a minus in front can become a number.' })],
  [/^ValueError$/, /too many values to unpack \(expected (\d+)(?:, got (\d+))?|not enough values to unpack \(expected (?:at least )?(\d+), got (\d+)/, 'extra-guest', k => {
    const wants = k.m[1] ?? k.m[3]!, given = k.m[2] ?? k.m[4], loop = /^\s*for\b/.test(k.row)
    return { say: given ? `${k.L} has ${wants} names on the left, and ${loop ? 'each round brings' : 'the right side has'} ${given === '1' ? '1 value' : `${given} values`}.` : `${k.L} has ${wants} names, and more values than that come in.`, more: 'Every value needs one name, and every name needs one value.', fix: 'a, b = 3, 5' }
  }],
  [/^ValueError$/, /(?:list\.(remove|index)\(x\): x|.+? is) not in (list|deque|tuple)|substring not found|tuple\.index/, 'wrong-key', k => ({ say: k.m[0] === 'substring not found' ? `${k.L} looks for a piece of text that is not in there.` : `${k.L} looks for something in the list that is not there.`, more: 'Ask with `in` first, then look for its place or take it out.', fix: 'if name in row:\n    row.remove(name)' })],
  [/^(ValueError|StatisticsError)$/, /(max|min)\(\) (?:iterable argument is empty|arg is an empty sequence)|at least one data point|no median for empty|empty sequence|must be non-empty/, 'forgotten-corner', k => ({ say: `${k.m[1] ? `\`${k.m[1]}()\`` : 'The tool'} on line ${k.line} got nothing at all. An empty row has no ${k.m[1] === 'max' ? 'biggest' : k.m[1] === 'min' ? 'smallest' : 'middle'} thing.`, more: 'Ask if there is anything in the row first, and say what comes out when there is not.', fix: 'if bag:\n    best = max(bag)' })],
  [/^ValueError$/, /Unknown format code '(.)' for object of type '(\w+)'|Invalid format specifier/, 'cut-coin', k => ({ species: k.m[2] === 'float' ? 'cut-coin' : k.m[2] === 'str' ? 'oil-and-water' : 'lost-comma', say: k.m[2] ? `The \`{ }\` on line ${k.line} wants to write ${k.m[1] === 'd' ? 'a whole number' : 'a number'}, and it got ${kind(k.m[2])}.` : `I cannot read what stands after the \`:\` in the \`{ }\` on line ${k.line}.`, ...(k.m[2] === 'str' ? { more: 'Digits in quotes are text. `float()` makes a number of them.', fix: 'f"{float(\'2.5\'):.2f}"   # 2.50' } : { more: '`:.2f` writes two places after the point, and `:02d` writes a whole number with zeros in front.', fix: 'f"{2.5:.2f}"   # 2.50' }) })],
  [/^ValueError$/, /math domain error|nonnegative|positive input/, 'forgotten-corner', k => ({ say: `The sum on line ${k.line} got a number it has no answer for${/got (-?[\d.]+)/.exec(k.m.input)?.[1] ? `, \`${/got (-?[\d.]+)/.exec(k.m.input)![1]}\`` : ''}.`, more: 'There is no square root of a number below zero. Ask for that before this line.' })],
  [/^ValueError$/, /slice step cannot be zero|arg 3 must not be zero/, 'round-rider', k => ({ say: `The steps on line ${k.line} are \`0\` long. With steps like that I never get anywhere.`, more: 'The third number says how far each step goes. It can be anything except `0`.' })],
  [/^ValueError$/, /I\/O operation on closed file/, 'wrong-room', k => ({ say: `${k.L} uses the file, and the file is closed by then.`, more: 'A file from `with` is open only for the lines that stand further in.' })],
  [/^(JSONDecodeError|ValueError)$/, /Expecting|Extra data/, 'false-number', k => ({ say: `The text that line ${k.line} reads is not written the way JSON is.`, more: 'JSON wants double quotes around every text and key, and no comma after the last thing.' })],

  // Tools ---------------------------------------------------------------------------
  [/^AttributeError$/, /module '(\w+)' has no attribute '(\w+)'/, 'closed-box', k => ({ say: `${k.L} takes \`${k.m[2]}\` out of the box \`${k.m[1]}\`, and it is not in there.${k.d.near ? ` There is a \`${k.d.near}\`.` : ''}`, more: 'Compare the name of the tool letter by letter, and see that it lives in this box and not in another.' })],
  [/^AttributeError$/, /'(\w+)' object has no attribute '(\w+)'|type object '(\w+)' has no attribute '(\w+)'/, 'wrong-handle', k => {
    const type = (k.m[1] ?? k.m[3])!, tool = (k.m[2] ?? k.m[4])!, { near } = k.d, own = k.rows.some(r => new RegExp(`^\\s*class\\s+${type}\\b`).test(r)), call = k.row.includes(`.${tool}(`) ? '()' : ''
    if (near && near.toLowerCase() === tool.toLowerCase()) return { species: 'tall-letter', say: `${k.L} says \`.${tool}\`. I only know \`.${near}\`, with other capitals.`, more: 'Small letters and capitals are different letters to me, in every name.' }
    if (near) return { say: `${k.L} asks ${kind(type)} for \`.${tool}${call}\`. It has no such tool. It has \`.${near}${call}\`.`, more: 'Compare the two names letter by letter.' }
    if (own) return { say: `${k.L} asks a \`${type}\` for \`.${tool}\`, and no line ever gave it one.`, more: 'What an object keeps is set in `__init__`, with `self.` in front.', fix: 'def __init__(self, coins):\n    self.coins = coins' }
    // `shirts.peg`: a dot where the place goes in brackets
    if (k.known.includes(tool) && new RegExp(`\\w\\[\\s*${tool}\\b`).test(noText(k.answer))) return { species: 'crossed-sign', say: `${k.L} asks ${kind(type)} for \`.${tool}\`. ${tall(kind(type))} has no such tool.`, more: JOINED['[']!.more, fix: JOINED['[']!.fix }
    return { say: `${k.L} asks ${kind(type)} for \`.${tool}${call}\`. ${tall(kind(type))} has no such tool.${OWNER[tool] ? ` That is for ${OWNER[tool]}.` : ''}`, more: FOREIGN[tool] ?? 'Say what kind of value stands in front of the dot, and look at the line it came from.', ...(tool === 'type' && { fix: 'print(type(7))' }) }
  }],
  [/^(ModuleNotFoundError|ImportError)$/, /No module named '([\w.]+)'|cannot import name '(\w+)' from '([\w.]+)'/, 'closed-box', k => {
    const { near } = k.d
    if (k.m[2]) return { say: `${k.L} takes \`${k.m[2]}\` out of the box \`${k.m[3]}\`, and it is not in there.${near ? ` There is a \`${near}\`.` : ''}`, more: 'Compare the name letter by letter, and see that it lives in this box and not in another.' }
    return { say: `${k.L} wants to open a box called \`${k.m[1]}\`. There is no such box here.${near ? ` There is one called \`${near}\`.` : ''}`, more: near ? 'Compare the two names letter by letter.' : 'Only the boxes that everybody has are here, like `math` and `random`, and your own files.' }
  }],
  [/^FileNotFoundError$/, /'(.+)'$/, 'wrong-key', k => ({ species: k.d.near ? 'nearly' : 'wrong-key', say: `${k.L} opens \`${short(k.m[1]!)}\`, and there is no file with that name.${k.d.near ? ` There is \`${short(k.d.near)}\`.` : ''}`, more: 'The name has to fit letter by letter, with the part after the point.' })],
  [/^UnsupportedOperation$/, /not (readable|writable)/, 'wrong-handle', k => ({ say: `${k.L} wants to ${k.m[1] === 'readable' ? 'read from' : 'write into'} a file that was opened ${k.m[1] === 'readable' ? 'for writing' : 'for reading'}.`, more: '`open(name, "r")` reads, `"w"` writes from the start, and `"a"` writes at the end.' })],

  // Without an end --------------------------------------------------------------------
  [/^RecursionError$/, /./, 'endless-stair', k => ({ say: `\`${k.d.fn ?? 'The function'}\` calls itself, and that one calls itself, and so on. No call ever stopped.`, more: 'One case has to answer without calling, and every call has to come closer to that case.', fix: 'def count(n):\n    if n == 0:\n        return 0\n    return 1 + count(n - 1)' })],
  [/^(TimeLimit|OutputLimit|MemoryLimit)$/, /./, 'round-rider', k => endless(k)],
  [/^EOFError$/, /./, 'extra-guest', k => ({ say: k.typed.length ? `${k.L} asks for another answer. Tonight ${k.typed.length === 1 ? 'only one is typed, and it is' : `only ${k.typed.length} are typed, and all of them are`} used up.` : `${k.L} waits for somebody to type, and tonight nobody does.`, more: 'Each `input()` uses up one answer. Count how often it runs.' })],
  [/^StopIteration$/, /./, 'ledge-walker', k => ({ say: `${k.L} asks for the next one, and there is no next one left.`, more: 'A `for` stops by itself after the last one. `next()` does not.' })],

  // Errors the program makes on purpose ---------------------------------------------
  [/^NotImplementedError$/, /./, 'dead-end', k => ({ say: `${k.L} says that this part is not written yet, and I stopped there.`, more: 'Put the real lines in the place of `raise NotImplementedError`.' })],
  [/^SystemExit$/, /./, 'early-bird', () => ({ say: 'The program ended itself, and then the night called and nobody was there.', more: '`exit()` and `quit()` end everything at once. Leave them out.' })],
  [/^AssertionError$/, /./, 'unsaid-warning', k => ({ say: `${k.L} says \`assert\`, and tonight what it asks is not true. So I stopped.`, more: '`assert` stops the program when the answer is no.' })],
  [/./, /./, 'unsaid-warning', k => (/^\s*raise\b/.test(k.row) ? { say: `${k.L} says \`raise ${k.error.kind}\`. I did as told, and nobody caught it.`, more: 'An error that is raised ends the program, unless a `try` around the call has an `except` for it.' } : undefined)],
]

/** Two values in one pair of brackets, and no mark between them. */
const touching = (k: Look, code: string): Told => {
  // where the way asks something, a comma would only hide what is missing
  const right = noText(k.answer), asks = /[<>]|[=!]=/.test(right) && !right.includes(',')
  const [, a, b] = [...noText(k.row).matchAll(/(?<![\w.])(?=([A-Za-z_]\w*|\d+(?:\.\d+)?)\s+([A-Za-z_]\w*|\d+(?:\.\d+)?)(?![\w(]))/g)].find(m => !WORD.test(m[1]!) && !WORD.test(m[2]!) && m[1] !== 'print') ?? []
  const join = a && b ? JOINED[joint(k.answer, a, b) ?? ''] ?? (joint(k.answer, a, '\\w+') === '[' ? JOINED['['] : undefined) : undefined
  if (a && b && join) return { say: `On line ${k.line} \`${a}\` and \`${b}\` stand side by side, and nothing says what to do with them.`, more: join.more, fix: join.fix }
  return { say: [`On line ${k.line} two things stand side by side with nothing between them, \`${short(code, 30)}\`.`, `On line ${k.line} two things stand side by side with nothing between them.`], ...(asks ? { more: ['A mark that asks goes in between, like `<` or `==`.', 'A mark that asks goes in between, like `<`.', 'A mark goes in between that says what to do with the two.'], fix: 'print(n < 5)' } : { more: 'Things in brackets need a `,` between them. To join two texts, use `+`.', fix: 'print("Tea for", guest)' }) }
}

/** `print(Good evening)`, `boat = SOUP BOAT`: a whole sentence without quotes. */
function bareWords(k: Look): Told | undefined {
  const [, name, put] = /^\s*([A-Za-z_]\w*)\s*=\s*([^"()=+*/%[\]{}<>]+)$/.exec(k.row) ?? [], inside = (put ?? /\bprint\s*\(([^"()=+*/%[\]{}<>]*)\)?/.exec(k.row)?.[1] ?? '').trim(), found = inside.match(/[A-Za-z_]\w*/g) ?? []
  // `9 to 12`, `hour between 9 and 12`, `more than 4`: those are questions said out loud, and no words for the sign
  if (found.length < 2 || found.some(w => setOn(k, w).length || madeOn(k, w) || k.known.includes(w) || SPOKEN[w] || MINE[w] || (BUILTIN.test(w) && w !== 'id')) || /\s-\s/.test(inside) || !/[A-Za-z]['’]?[A-Za-z]* +[A-Za-z]|[!?.]$/.test(inside)) return undefined
  // `'don't go'` has its quotes, and one of them is an apostrophe.
  if (/^['’]|['’]$/.test(inside)) return undefined
  // Somebody who asks for `first shirt` in a job without any words doesn't want to say them.
  if (!/["']/.test(k.answer)) return undefined
  return { say: [`The words ${tick(short(inside, 30))} on line ${k.line} have no quotes around them. So I do not see where they start and stop.`, `The words on line ${k.line} have no quotes around them. So I do not see where they start and stop.`], more: 'Put a quote mark in front of them and the same one behind.', fix: put ? `${name === 'pet' ? 'cat' : 'pet'} = "Old Milo"` : 'print("tea at five")' }
}

/** `24 sweets`, where a note for people was asked for: the `#` in front of it is missing. */
function noteLost(k: Look): Told | undefined {
  const row = k.row.trim(), told = { species: 'bare-word', span: undefined, more: 'Behind a `#` I stop reading, so anything can stand there.', fix: '# about 30 cups' }
  if (!/^\s*#/m.test(k.answer) || k.rows.some(r => r.includes('#'))) return undefined
  if (/^\/\//.test(row)) return { ...told, species: 'crossed-sign', say: `${k.L} begins with \`//\`. A note for people begins with \`#\`.` }
  if (!/[A-Za-z]/.test(row) || /["'`()=[\]{}<>]/.test(row) || WORD.test(/^[A-Za-z_]\w*/.exec(row)?.[0] ?? '')) return undefined
  return { ...told, say: `${k.L} looks like a note for people, and it has no \`#\` in front.` }
}

/** `i am bo`, or `I'm bo.`: somebody talks to the sign, and no order puts it up there. */
function plainWords(k: Look): Told | undefined {
  const row = k.row.trim(), words = row.match(/[A-Za-z_]\w*/g) ?? []
  if (!prints(k) || !words.length || !/^[A-Za-z\d][\w\s.,!?'’-]*$/.test(row) || (/^\d/.test(row) && words.some(w => SPOKEN[w])) || WORD.test(words[0]!) || BUILTIN.test(words[0]!) || words.some(w => k.known.includes(w) || setOn(k, w).length || madeOn(k, w))) return undefined
  // `guests 7`, where a value goes under a name: nobody says that to a sign.
  if (/^[A-Za-z_]\w*\s+-?\d+(?:\.\d+)?$/.test(row) && /(?<![=!<>])=(?!=)/.test(k.answer)) return undefined
  // `foo.bar` and `a - b` are meant for me, `see you. bye` is not
  if (/\w\.\w|\s-\s|\w-\w/.test(row)) return undefined
  return { species: 'bare-word', span: undefined, say: words.length > 1 ? `${k.L} has words on it and no \`print\`, so I do not say them.` : `${k.L} has a word on it and no \`print\`, so I do not say it.`, more: `Tell me to say ${words.length > 1 ? 'them' : 'it'}. The words stand between two quotes.`, fix: 'print("hi")' }
}

/** The lines that open a bracket and never close it, while the line below already begins something new. */
function leftOpen(k: Look): Told | undefined {
  const all = k.rows.flatMap((r, i) => {
    const row = noText(r), open: string[] = [], next = k.rows.slice(i + 1).find(x => x.trim())
    if ((row.match(/["']/g)?.length ?? 0) % 2) return []
    for (const c of row) if ('([{'.includes(c)) open.push(c); else if (')]}'.includes(c)) open.pop()
    return open.length && !(KIND.test(r) && /\{\s*$/.test(row)) && (!next || /^\s*(?:print\b|[A-Za-z_]\w*\s*[-+*/]?=(?!=)[^,]*$|(?:for|if|while|def|return|else|elif|import|from)\b)/.test(next)) ? [{ line: i + 1, sign: open.at(-1)!, words: /["']\s*$/.test(row) }] : []
  })
  const [first] = all, on = all.map(a => a.line)
  if (!first || first.line > k.line) return undefined
  const close = { '(': ')', '[': ']', '{': '}' }[first.sign]!
  return {
    species: 'open-gate', line: first.line, span: undefined,
    say: on.length > 1 ? `Lines ${on.slice(0, -1).join(', ')} and ${on.at(-1)} open a \`${first.sign}\`, and none of them closes it.` : `Line ${first.line} opens a \`${first.sign}\`, and it is never closed.`,
    more: first.words ? `Each \`${first.sign}\` needs a \`${close}\`. Here it belongs behind the last quote.` : `Each \`${first.sign}\` needs a \`${close}\`. Count both kinds from left to right.`,
  }
}

/** `boat is SOUP`: people say `is` where a value goes under a name. */
function saidIs(k: Look): Told | undefined {
  const name = /^\s*([A-Za-z_]\w*)\s+is\s+[^=]+$/.exec(k.row)?.[1]
  if (!name || WORD.test(name) || BUILTIN.test(name) || k.known.includes(name) || setOn(k, name).length) return undefined
  // Who has never seen a `=` only talked to the sign.
  const talk = plainWords(k)
  return { species: 'crossed-sign', span: undefined, say: [`${k.L} says \`is\` where a \`=\` has to stand.`, ...[talk?.say ?? []].flat()], more: ['`=` puts the value on its right under the name on its left.', ...[talk?.more ?? []].flat()], fix: name === 'pet' ? 'cat = "Milo"' : 'pet = "Milo"' }
}

/** `for ride in rides: total += fare(km)`: the name behind `for` that no line of the loop asks for, when this one is wrong inside it. And `for bells in bell`, the wrong way round. */
function otherRound(k: Look, name: string): Told | undefined {
  const row = /^\s*for\s+(\w+)\s+in\s+(\w+)\s*:/.exec(k.row)
  if (row && row[2] === name && k.known.includes(row[1]!)) return { species: 'mirror-wing', say: `${k.L} has the two names the wrong way round. The row is called \`${row[1]}\`, and it stands behind \`in\`.`, more: 'Behind `for` comes a new name, for the one that is in my hand.', fix: 'for cup in cups:' }
  for (let i = k.line - 2, edge = indentOf(k.row); i >= 0 && edge; i--) {
    const r = k.rows[i]!, at = indentOf(r)
    if (!r.trim() || at >= edge) continue
    edge = at
    const each = /^\s*for\s+(\w+)\s+in\b/.exec(r)?.[1]
    if (each && each !== name && k.rows.slice(i + 1).every(x => !new RegExp(`\\b${each}\\b`).test(noText(x)))) return { species: 'empty-jar', say: `${k.L} says \`${name}\`, and nothing has that name. In this loop, each one is called \`${each}\`.`, more: 'The name behind `for` stands for the next one in every round. Use that one.' }
  }
  return undefined
}

/** Nothing else fits. Then the word that nobody knows is at least the place where it went wrong. */
function stranger(k: Look): Told | undefined {
  const all = strangers(k), word = all.find(w => MINE[w]) ?? all.find(w => SPOKEN[w]) ?? all[0], tool = word && TOOLS.find(t => slips(word, t) === 1), first = /^\s*([A-Za-z_]\w*)/.exec(k.row)?.[1]
  if (!word) return undefined
  const at = noText(k.row).search(new RegExp(`(?<![.\\w])${word}\\b`)) + 1, here = { species: 'bare-word', span: [at, at + word.length] as [number, number] }
  if (tool) return { ...here, species: 'nearly', say: `${k.L} says \`${word}\`. I do not know \`${word}\`. I only know \`${tool}\`.`, more: 'Put the two side by side and compare them letter by letter.' }
  if (/^x$/i.test(word) && /[\w)\]]\s*x\s*[\w(]/i.test(noText(k.row))) return { ...here, species: 'crossed-sign', say: `${k.L} has the letter \`${word}\` in the middle. I take a letter for a name, and not for a mark.`, more: ['For times I know the star, `*`.', 'Only the marks you have seen here work.'] }
  if (MINE[word]) return { ...here, say: `${k.L} says \`${word}\`, and I do not know that word.`, more: MINE[word]!.more, fix: MINE[word]!.fix }
  if (word === 'between' || (/^(?:to|until|till)$/.test(word) && !/^\s*for\b/.test(k.row))) return { ...here, say: `${k.L} says \`${word}\`, and I do not know that word.`, more: ['Ask two questions, one for each end, and put `and` in the middle.', 'Ask two questions, one for each end.'], fix: 'print(n > 2 and n < 9)' }
  const put = !!first && (k.known.includes(first) || setOn(k, first).length > 0) && !/=/.test(k.row)
  return { ...here, say: `${k.L} says \`${word}\`, and I do not know that word.`, more: [
    SPOKEN[word] && `I know a mark for that, \`${SPOKEN[word]}\`.`,
    word === 'to' && /^\s*for\b/.test(k.row) && '`range(1, 4)` counts for me, 1, 2, 3. The last number is where it stops.',
    put && `To put something new into \`${first}\`, write \`=\` behind it and then the value.`,
    /["']/.test(k.row) && prints(k) && !k.rows.some(r => /\bprint\b/.test(r)) && 'Only `print` puts something on the sign.',
    'I only know the words you have seen here. Look for the one that fits.',
  ] }
}

/** `boat "SOUP"`, `= boat "SOUP"`: a name and its value, and no `=` between them. */
function sideways(k: Look): Told | undefined {
  const [, name, value] = /^\s*=?\s*([A-Za-z_]\w*)\s+(["'].*["']|-?\d+(?:\.\d+)?)\s*$/.exec(k.row) ?? []
  if (!name || WORD.test(name) || BUILTIN.test(name) || !/(?<![=!<>])=(?!=)/.test(k.answer)) return undefined
  return { span: undefined, say: `On line ${k.line} \`${name}\` and ${tick(short(value!, 20))} have no \`=\` between them.`, more: 'The `=` puts what is on its right under the name on its left.', fix: /^["']/.test(value!) ? (name === 'pet' ? 'cat = "Milo"' : 'pet = "Milo"') : 'count = 5' }
}

/** `pile = crates 2`: two values side by side, and nobody says what to do with them. */
function besides(k: Look): Told | undefined {
  const right = /^\s*(?:[A-Za-z_][\w.]*\s*=(?!=)|return\b)\s*(.+)$/.exec(noText(k.row))?.[1] ?? /^\s*\d+(?:\.\d+)?\s+[A-Za-z_]\w*\s*$/.exec(noText(k.row))?.[0]
  const [, a = '', b = ''] = /(?:^|[\s(+\-*/%])([A-Za-z_]\w*|\d+(?:\.\d+)?)\s+([A-Za-z_]\w*|\d+(?:\.\d+)?)(?=\s*(?:$|[)+\-*/%]))/.exec(right ?? '') ?? []
  if (!a || [a, b].some(w => WORD.test(w) || w === 'x' || w in SPOKEN || w in MINE)) return undefined
  const join = JOINED[joint(k.answer, a, b) ?? '']
  if (join) return { say: `On line ${k.line} \`${a}\` and \`${b}\` stand side by side, and nothing says what to do with them.`, more: join.more, fix: join.fix }
  return { say: `On line ${k.line} \`${a}\` and \`${b}\` stand side by side, and nothing says what to do with them.`, more: [!/=|\breturn\b/.test(k.row) && 'If that line is a note for people, a `#` goes in front of it.', 'A mark goes in between. `*` is for times, `+` for more and `-` for less.', 'A mark goes in between. `*` is for times and `-` is for less.', 'A mark goes in between. `+` is for more and `-` for less.', 'Something has to stand in between that says what happens with the two.'] }
}

/** The loop around a line that was at work when the program was stopped: the closest one that can go on for ever. */
function around(k: Look): number {
  const loops: number[] = []
  for (let i = k.line, edge = Infinity; i > 0; i--) {
    const r = k.rows[i - 1]!, at = indentOf(r)
    if (!r.trim() || at >= edge) continue
    if (/^\s*(while|for)\b/.test(r)) loops.push(i)
    if (/^\s*def\b/.test(r)) break
    edge = at
  }
  return loops.find(i => /^\s*while\b/.test(k.rows[i - 1]!)) ?? loops[0] ?? k.line
}

/** A loop that was stopped from outside: does anything in it change what it asks? */
function endless(was: Look): Told | undefined {
  const step = hung(was.error, was.line)
  if (step) return step
  const stuck = stuckLoop(was, around(was))
  if (stuck) return stuck
  const line = around(was), k: Look = line === was.line ? was : { ...was, line, row: was.rows[line - 1]! }
  const told = endlessAt(k)
  return told && line !== was.line ? { ...told, line, span: undefined } : told
}
function endlessAt(k: Look): Told | undefined {
  const { row } = k, at = k.indent(k.line), rows = k.rows.slice(k.line), stop = rows.findIndex(r => r.trim() && indentOf(r) <= at), inside = (stop < 0 ? rows : rows.slice(0, stop)).map(noText), loop = /^\s*(while|for)\b\s*(.*?):/.exec(noText(row))
  const what = endedIn(k.error)
  if (!loop) return { say: k.line ? `I stopped it on line ${k.line}. The program ${what}.` : `The program ${what}, so I stopped it.`, more: 'Look for a loop whose question never turns to no.' }
  const [, word, test = ''] = loop, asked = [...new Set(test.match(/[A-Za-z_]\w*/g) ?? [])].filter(n => !/^(and|or|not|in|is|True|False|None|len|int|str|range)$/.test(n))
  if (word === 'for') {
    const list = /\bin\s+(\w+)$/.exec(test)?.[1], grows = list ? inside.findIndex(r => new RegExp(`\\b${list}\\s*(\\.(append|insert|extend)|\\+=)`).test(r)) : -1
    return grows >= 0 ? { say: `The \`for\` on line ${k.line} walks along \`${list}\`, and line ${k.line + 1 + grows} makes \`${list}\` longer in every round.`, more: 'Walk along a copy, or put the new things in another list.', fix: 'for n in list(row):' } : { say: `The \`for\` on line ${k.line} ${what}, so I stopped it.`, more: 'Count how many rounds it needs, then how many it makes.' }
  }
  // `price - drop` in there works something out, and nothing in the loop ever changes
  const lost = inside.findIndex(r => { const n = /^\s*([A-Za-z_]\w*)\s*(?:[-+*/%]|\/\/)\s*[\w.]+\s*$/.exec(r)?.[1]; return !!n && [test, ...inside.filter(q => /^\s*(?:if|elif)\b/.test(q))].some(q => new RegExp(`\\b${n}\\b`).test(q)) })
  if (lost >= 0) { const n = /[A-Za-z_]\w*/.exec(inside[lost]!)![0]; return { say: `Line ${k.line + 1 + lost} works out ${tick(short(inside[lost]!.trim(), 24))}, and then it is gone. So \`${n}\` stays the same in every round.`, more: `Begin the line with \`${n} =\`. Then the new value goes in there.`, fix: n === 'coins' ? 'cups = cups - 5' : 'coins = coins - 5' } }
  if (/^\s*(True|1)\s*$/.test(test)) return inside.some(r => /\b(break|return)\b/.test(r)) ? { say: `The \`while True\` on line ${k.line} ${what}. Tonight I never came to the line that leaves it.`, more: 'Look at the question in front of `break`, and at whether it can ever be a yes.' } : { say: `\`while True\` on line ${k.line} never hears a no, and no line inside it says \`break\`.`, more: 'Put a question inside the loop that ends in `break`, or put the question behind `while`.' }
  const skips = inside.findIndex(r => /^\s+continue\b/.test(r)), step = inside.findIndex(r => asked.some(n => new RegExp(`^\\s*${n}\\s*(?:[-+*/%]|//)?=(?!=)`).test(r)))
  if (skips >= 0 && step > skips && !inside.slice(0, skips).some(r => asked.some(n => new RegExp(`^\\s*${n}\\s*(?:[-+*/%]|//)?=(?!=)`).test(r)))) return { say: `Line ${k.line + 1 + skips} says \`continue\`. That jumps over line ${k.line + 1 + step}, the only one that changes what the \`while\` on line ${k.line} asks about.`, more: '`continue` goes straight back to the question. Nothing below it runs in that round.' }
  const moved = asked.filter(n => inside.some(r => new RegExp(`(?:^|[\\s,(])${n}\\s*(?:[-+*/%]|//|\\*\\*)?=(?!=)|\\b${n}\\s*\\.\\s*\\w+\\(|\\b${n}\\s*\\[.*\\]\\s*[-+*/]?=(?!=)|\\bdel\\s+${n}\\b|\\bfor\\s.*\\b${n}\\b.*\\bin\\b`).test(r)))
  if (asked.length && !moved.length && !/\(/.test(test.replace(/\blen\s*\(/g, ''))) return { say: `The \`while\` on line ${k.line} asks about ${asked.slice(0, 2).map(tick).join(' and ')}, and no line inside the loop changes ${asked.length > 1 ? 'them' : 'it'}.`, more: 'The answer stays the same for ever. One line inside has to bring the loop closer to its end.', fix: 'while n > 0:\n    n = n - 1' }
  return { say: [`The \`while\` on line ${k.line} ${what}. Its question, \`${short(test.trim(), 24)}\`, never got a no.`, `The \`while\` on line ${k.line} ${what}.`], more: 'Follow the names in its question through two rounds, and see if they move towards the end.' }
}

export function pythonError(t: Trouble): Finding {
  const { error, rows, line } = t, row = rows[line - 1] ?? '', col = error.col ?? 0, end = error.endCol ?? 0
  const piece = col && end > col ? row.slice(col - 1, end - 1) : '', where = error.file ? ` of \`${error.file}\`` : ''
  const place = { ...(line && { line }), ...(line && piece && { span: [col, end] as [number, number] }), ...(error.file && { file: error.file }) }
  for (const [kinds, words, species, tell] of ROWS) {
    const m = kinds.test(error.kind) ? words.exec(error.message || '-') : null
    const told = m && quietly(species, () => tell({ ...t, m, L: line ? `Line ${line}${where}` : 'The program', row, piece, rest: end ? row.slice(end - 1) : '', d: error.detail ?? {}, indent: l => indentOf(rows[l - 1] ?? '') }))
    // Some errors come from the night's own call, and Python names no line for those.
    if (told && (line || !JSON.stringify(told.say).includes('line 0'))) return { species, ...place, ...told }
  }
  const message = tick(short(error.message, 60))
  return {
    species: 'plain-moth', ...place,
    say: error.kind === 'SyntaxError' ? [piece.trim() ? `I can follow line ${line} up to \`${short(piece, 20)}\`. From there on it makes no sense to me.` : '', line ? `I could not read line ${line}.` : 'I could not read the program.'] : [`I stopped${line ? ` at line ${line}` : ''}. That is called \`${error.kind}\`, and it says ${message}.`, `I stopped${line ? ` at line ${line}` : ''}. That is called \`${error.kind}\`.`],
    more: error.kind === 'SyntaxError' ? 'Look at that spot first, then at the end of the line above it. The trouble often begins a little earlier.' : 'Look at the values on that line, one by one.',
  }
}
