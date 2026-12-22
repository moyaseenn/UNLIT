/**
 * What javac and a stopped Java program say, in words about this very line.
 *
 * Rows are tried from top to bottom, and the first that fits speaks. javac often
 * points a little behind the place where something is missing, so most rows look
 * at the code as well as at the message.
 */
import type { RunError } from '../types'
import { noText } from './look'
import { short, tick, type Finding, type Ways } from './say'

export interface Trouble {
  error: RunError
  rows: string[]
  /** where it is, from 1; 0 when Java named no line of the player's */
  line: number
  /** the piece that was at work when a running program stopped, and the values it was made from */
  piece: string
  parts: string[]
  /** is it a whole file, with imports of its own? */
  file: boolean
}

interface Look extends Trouble {
  m: RegExpExecArray
  /** 'Line 3' */
  L: string
  row: string
  /** what stands on the line before the place javac points at */
  before: string
  d: Record<string, string>
}

type Told = Partial<Finding> & { say: Ways }
type Row = [kind: RegExp, words: RegExp, species: string, tell: (k: Look) => Told | undefined]

// ---- what the code says about a name

/** The kind a name was made with, on whatever line that was. */
function madeAs(k: Trouble, name: string): { type: string; line: number } | undefined {
  for (let i = (k.line || k.rows.length) - 1; i >= 0; i--) {
    const m = new RegExp(`(?:^|[\\s(,;{])((?:int|long|double|char|boolean|[A-Z]\\w*(?:<[^=;()]*>)?)(?:\\[\\])*)\\s+${name}\\s*(?=[=;,):]|$)`).exec(noText(k.rows[i]!))
    if (m && !/^(return|new)$/.test(m[1]!)) return { type: m[1]!, line: i + 1 }
  }
  return undefined
}
const KINDS: Record<string, string> = { int: 'a whole number', long: 'a long whole number', double: 'a decimal', boolean: 'a yes or no', char: 'a single letter', String: 'a text', Integer: 'a whole number', Double: 'a decimal' }
const kind = (type: string): string => (type.endsWith('[]') ? 'an array' : KINDS[type] ?? (/^(\w*List|List)\b/.test(type) ? 'a list' : /Map\b/.test(type) ? 'a map' : /Set\b/.test(type) ? 'a set' : `a ${tick(short(type, 18))}`))
/** how each kind of value says how many there are */
const SIZES: [RegExp, string, string][] = [
  [/\[\]$/, '`row.length`, without brackets, says how many places an array has.', 'row.length'],
  [/^String$/, '`word.length()`, with brackets, says how many letters a text has.', 'word.length()'],
  [/^(\w*List|\w*Map|\w*Set|\w*Deque|\w*Queue)\b/, '`row.size()` says how many things there are in it.', 'row.size()'],
]
/** which box each class comes out of */
const BOXES: Record<string, string> = {
  ...Object.fromEntries('Scanner ArrayList List LinkedList Map HashMap TreeMap LinkedHashMap Set HashSet TreeSet Arrays Collections Comparator Iterator Optional Random Deque ArrayDeque Queue PriorityQueue Objects StringJoiner InputMismatchException NoSuchElementException'.split(' ').map(c => [c, 'java.util'])),
  ...Object.fromEntries('BufferedReader InputStreamReader StringReader StringWriter PrintWriter IOException Reader Writer'.split(' ').map(c => [c, 'java.io'])),
  ...Object.fromEntries('Function Predicate Supplier Consumer BiFunction UnaryOperator'.split(' ').map(c => [c, 'java.util.function'])),
}
/** words from Python, and how Java says it */
const FOREIGN: Record<string, [species: string, more: string, fix: string]> = {
  None: ['bare-word', 'Java calls nothing at all `null`.', 'String word = null;'], print: ['wrong-handle', 'In Java the way to the sign has a long name, `System.out.println()`.', 'System.out.println("tea");'],
  len: ['wrong-handle', 'A text has `.length()`, an array has `.length`, and a list has `.size()`.', 'word.length()'], str: ['wrong-handle', '`String.valueOf()` makes a text, and `"" + n` does too.', 'String.valueOf(5)'],
  input: ['wrong-handle', 'A `Scanner` reads what was typed in.', 'Scanner in = new Scanner(System.in);'], range: ['wrong-handle', 'Java counts with a `for` in three parts.', 'for (int i = 0; i < 3; i++)'],
  sorted: ['wrong-handle', '`Collections.sort(row)` puts a list in order.', 'Collections.sort(row);'], println: ['wrong-handle', 'Its full name is `System.out.println()`.', 'System.out.println("tea");'],
  max: ['wrong-handle', 'It lives on the shelf `Math`.', 'Math.max(a, b)'], min: ['wrong-handle', 'It lives on the shelf `Math`.', 'Math.min(a, b)'], abs: ['wrong-handle', 'It lives on the shelf `Math`.', 'Math.abs(n)'], sqrt: ['wrong-handle', 'It lives on the shelf `Math`.', 'Math.sqrt(n)'],
}
const WORDS: [RegExp, string, Told][] = [
  [/(?<![\w.])elif\b/, 'second-question', { say: 'says `elif`. In Java those are two words, `else if`.', more: '`else if` asks a new question when the one above said no.', fix: '} else if (n > 3) {' }],
  [/(?<![\w.])and\b/, 'wrong-hinge', { say: 'says `and`. In Java that is `&&`.', more: '`&&` needs a yes on both sides. `||` needs only one yes.', fix: 'if (n > 3 && n < 9) {' }],
  [/(?<![\w.])or\b/, 'wrong-hinge', { say: 'says `or`. In Java that is `||`.', more: '`||` needs only one yes. `&&` needs a yes on both sides.', fix: 'if (n < 3 || n > 9) {' }],
  [/(?<![\w.])not\b/, 'wrong-hinge', { say: 'says `not`. In Java that is `!`, in front of the question.', more: '`!` turns a yes into a no, and a no into a yes.', fix: 'if (!open) {' }],
  [/(?<![\w.])def\b/, 'wrong-handle', { say: 'says `def`. In Java a method begins with the kind of value it gives back.', more: '`static int` in front means it gives back a whole number.', fix: 'static int twice(int n) {' }],
  [/=>(?!=)/, 'crossed-sign', { say: 'has `=>` in it. The sign I know is `>=`.', more: 'In signs like `>=`, `<=` and `!=` the `=` stands last.' }],
  [/=</, 'crossed-sign', { say: 'has `=<` in it. The sign I know is `<=`.', more: 'In signs like `>=`, `<=` and `!=` the `=` stands last.' }],
  [/=!/, 'crossed-sign', { say: 'has `=!` in it. The sign I know is `!=`.', more: 'In signs like `>=`, `<=` and `!=` the `=` stands last.' }],
  [/\*\*/, 'crossed-sign', { say: 'has `**` in it. Java has no such sign.', more: '`Math.pow(a, b)` multiplies `a` with itself, `b` times.', fix: 'Math.pow(2, 3)   // 8.0' }],
  [/<>/, 'crossed-sign', { say: 'has `<>` in it. The sign for not the same is `!=`.', more: 'In signs like `>=`, `<=` and `!=` the `=` stands last.' }],
]
/** A word or a sign from somewhere else that explains why javac was lost here. */
function foreign(k: Look): Told | undefined {
  const row = noText(k.row)
  for (const [word, species, told] of WORDS) if (word.test(row) && !/\bimport\b/.test(row)) return { ...told, species, say: `${k.L} ${told.say as string}` }
  return undefined
}
const remark = (k: Look): Told | undefined => {
  const at = k.row.replace(/(["'])(?:\\.|(?!\1).)*\1/g, s => '"'.repeat(s.length)).indexOf('//')
  return at >= 0 && at >= k.before.trimEnd().length - 1 && /[\w)\]]\s*$/.test(k.row.slice(0, at)) && /^\/\/\s*[\w(]+\s*[;)]/.test(k.row.slice(at)) ? { species: 'crossed-sign', say: `${k.L} has \`//\` in the middle. In Java that starts a note, so I read nothing behind it.`, more: '`/` between two whole numbers already gives a whole number.', fix: '7 / 2   // 3' } : undefined
}

const HEAD = /^\s*(?:(?:public|private|protected|static|final|abstract)\s+)*[\w<>[\],]+(?:\s*<[^=;]*>)?\s+(\w+)\s*\(/
/** the first line of the method a line stands in */
function methodAt(k: Trouble): { name: string; type: string; line: number } | undefined {
  for (let i = k.line - 1; i >= 0; i--) {
    const row = noText(k.rows[i]!), m = /^\s*(?:(?:public|private|protected|static|final)\s+)*((?:int|long|double|boolean|char|void|String|[A-Z]\w*)(?:<[^=;()]*>)?(?:\[\])*)\s+(\w+)\s*\(/.exec(row)
    if (m && !/^(new|return|else)$/.test(m[1]!) && !/;\s*$/.test(row)) return { type: m[1]!, name: m[2]!, line: i + 1 }
  }
  return undefined
}
const last = (k: Look): string => /(?:"[^"]*"|[\w.)\]}]+)\s*$/.exec(k.before)?.[0].trim() ?? ''
const first = (text: string): string => /^"[^"]*"|^[\w.]+/.exec(text)?.[0] ?? text
const LETTER = 'Small letters and capitals are different letters to me, in every name.'
const COMPARE = 'Put the two side by side and compare them letter by letter.'

const ROWS: Row[] = [
  // What cannot be read -----------------------------------------------------------
  [/^Compile$/, /illegal character: '(.+)'$/, 'curled-quote', k => {
    const sign = k.m[1]!.replace(/\\u([0-9a-f]{4})/i, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)))
    return /[“”„«»‘’‚]/.test(sign) ? { say: `${k.L} has a curled quote in it, \`${sign}\`. I only know the straight ones, \`"\` and \`'\`.`, more: 'Curled quotes come along when text is copied out of a document. Delete each one and type it again.', fix: 'System.out.println("tea");' }
      : { species: 'crossed-sign', say: `${k.L} has the sign \`${sign}\` in it. It is not on the list of signs I can work with.`, more: '`*` multiplies, `/` divides, and the minus is the plain `-` on the keyboard.', fix: '3 * 4' }
  }],
  [/^Compile$/, /^unclosed string literal/, 'half-quote', k => ({ say: `The text on line ${k.line} opens with \`"\` and never closes.`, more: 'A text needs a `"` at both ends, on the same line.', fix: 'System.out.println("tea");' })],
  [/^Compile$/, /^(unclosed|empty) character literal/, 'wrong-jar', k => {
    const text = /^'([^']*)'?/.exec(k.row.slice(k.before.length))?.[1] ?? ''
    return { say: [text && `${k.L} puts ${tick(short(text, 16))} in single quotes. Those are for one letter only.`, `${k.L} uses single quotes, and there is not one single letter in them.`], more: `A text stands between two \`"\`. A single letter, a \`char\`, stands between two \`'\`.`, fix: 'String word = "yes";\nchar first = \'y\';' }
  }],
  [/^Compile$/, /^reached end of file/, 'open-gate', k => ({ say: k.d.open ? `Line ${k.d.open} opens a \`{\`, and it is never closed.` : `${k.L} is the last one, and a \`{\` is still open.`, ...(k.d.open && { line: Number(k.d.open), span: undefined }), more: 'Each `{` needs a `}` after the last line that belongs to it. Count both kinds.' })],
  [/^Compile$/, /^class, interface.*expected$/, 'open-gate', k => (/^\s*\}/.test(k.row) || k.row[k.before.length] === '}' ? { say: `${k.L} closes with \`}\`, and no \`{\` is open any more.`, more: 'Count the braces from the top. Each one that closes needs one that opened before it.' }
    : { species: 'wrong-room', say: `${k.L} stands outside of every class. Nothing runs out there.`, more: 'The `}` above it may have closed the class too early.' })],
  [/^Compile$/, /'(else|catch|finally)' without '(if|try)'|illegal start of type/, 'open-gate', k => {
    const word = k.m[1] ?? /^\s*\}?\s*(else)\b/.exec(k.row)?.[1]
    if (!word) return foreign(k) ?? (/[&|<>=+*/-]\s*$/.test(k.before.trimEnd()) || /&&|\|\|/.test(k.row) ? { species: 'wrong-hinge', say: `${k.L} has half a question in it. Each side of \`${/\|\|/.test(k.row) ? '||' : '&&'}\` needs one of its own.`, more: 'Write the name again on the second side.', fix: 'if (n > 3 && n < 9) {' } : undefined)
    const above = [...Array(Math.max(0, k.line - 1)).keys()].reverse().find(i => /\bif\s*\(/.test(noText(k.rows[i]!)))
    if (word === 'else' && above !== undefined && /\)\s*;\s*$/.test(noText(k.rows[above]!))) return { species: 'loose-end', line: above + 1, span: undefined, say: `Line ${above + 1} ends the \`if\` with a \`;\`. So the braces and the \`else\` belong to nothing.`, more: 'After the question comes a `{`, never a `;`.', fix: 'if (n > 3) {' }
    return { say: `The \`${word}\` on line ${k.line} has no \`${k.m[2] ?? 'if'}\` in front of it.`, more: word === 'else' ? 'Without braces, an `if` owns only the one line below it. Put braces around all of its lines.' : 'The braces of the `try` have to close right in front of it.', fix: word === 'else' ? 'if (n > 3) {\n    word = "big";\n} else {\n    word = "small";\n}' : 'try {\n    open();\n} catch (Exception e) {' }
  }],
  [/^Compile$/, /^'\)' or ',' expected$|^'([)\]}])' expected$/, 'open-gate', k => {
    const other = foreign(k) ?? remark(k), sign = k.m[1] ?? ')', text = k.row.slice(k.before.length).trimStart()
    if (other) return other
    if (/^["\w(]/.test(text) && /["\w)\]]\s*$/.test(k.before)) {
      const pair = `${tick(short(last(k), 12))} and ${tick(short(first(text), 12))}`
      return { species: 'lost-comma', say: sign === '}' ? `Two values touch on line ${k.line}, ${pair}. A \`,\` is missing between them.` : `Two things touch on line ${k.line}, ${pair}, with no sign between them.`, more: 'Values in a row need a `,` between them. Two texts are joined with `+`.', fix: sign === '}' ? 'int[] row = {1, 2, 3};' : '"Hi " + name' }
    }
    const open = { ')': '(', ']': '[', '}': '{' }[sign]!
    return { say: `${k.L} opens a \`${open}\`, and the \`${sign}\` that closes it is missing.`, more: `Each \`${open}\` needs a \`${sign}\`. Count both kinds from left to right.` }
  }],
  [/^Compile$/, /^'\(' expected$/, 'open-gate', k => {
    const word = /\b(if|while|for|switch)\b/.exec(k.row)?.[1]
    return word ? { say: `${k.L} says \`${word}\` without a \`(\` behind it.`, more: `What \`${word}\` asks stands in round brackets.`, fix: word === 'for' ? 'for (int i = 0; i < 3; i++) {' : `${word} (n > 3) {` } : { say: `${k.L} needs a \`(\` after ${tick(short(last(k), 16))}.`, more: 'Methods and questions have round brackets behind them.' }
  }],
  [/^Compile$/, /^',', '\)', or '\[' expected$|^<identifier> expected$/, 'lost-comma', k => {
    const head = HEAD.exec(noText(k.row)), inside = noText(k.row).slice(noText(k.row).indexOf('(') + 1)
    if (/^<ident/.test(k.m[0]) && head) { const name = /(\w+)\s*$/.exec(k.before)?.[1] ?? /^(\w+)/.exec(inside)?.[1]; return { species: 'wrong-jar', say: [name && `${k.L} takes in \`${name}\` without saying what kind of value it is.`, `${k.L} takes in a value without saying what kind it is.`], more: 'In the first line of a method, every name has its kind in front of it.', fix: 'static int twice(int n) {' } }
    if (/^<ident/.test(k.m[0])) return foreign(k) ?? { species: 'wrong-room', say: `${k.L} stands outside of every method, or a name is missing on it.`, more: 'Lines that do something belong between the braces of a method.' }
    return { say: `${k.L} has no \`,\` after ${tick(short(last(k), 16))}.`, more: 'In the first line of a method, the values that come in are set apart with commas.', fix: 'static int add(int a, int b) {' }
  }],
  [/^Compile$/, /^';' expected$/, 'loose-end', k => {
    const other = foreign(k) ?? remark(k), text = k.row.slice(k.before.length).trimStart(), loop = /^\s*for\s*\(/.test(k.row)
    if (other) return other
    if (loop && k.row.includes(',')) return { say: `The \`for\` on line ${k.line} has a \`,\` where a \`;\` belongs.`, more: 'Its three parts are set apart with `;`. They say where to start, when to go on, and how to step.', fix: 'for (int i = 0; i < 3; i++) {' }
    if (loop) return { say: `The \`for\` on line ${k.line} needs two \`;\` in its brackets.`, more: 'They set apart where to start, when to go on, and how to step.', fix: 'for (int i = 0; i < 3; i++) {' }
    if (/^\s*(int|double|String|boolean|long|char)\s+\w+\s+\w+\s*=/.test(k.row)) return { species: 'nearly', say: `${k.L} has a space inside a name. For me the name ends there.`, more: 'A name has letters, digits and `_` in it, and no spaces.', fix: 'int lastBoat = 5;' }
    if (/^["\w(]/.test(text) && /["\w)\]]$/.test(k.before.trimEnd()) && !/^(int|double|String|boolean|long|char|return|if|for|while|System)\b/.test(text)) return { species: 'lost-comma', say: `${k.L} has nothing between ${tick(short(last(k), 14))} and ${tick(short(first(text), 14))}. I cannot tell what the two do together.`, more: 'Two texts are joined with `+`. Two lines are set apart with `;`.' }
    return { say: text.trim() && !text.startsWith('//') ? `${k.L} has no \`;\` after ${tick(short(last(k), 16))}.` : `${k.L} has no \`;\` at its end.`, more: 'In Java `;` says that a line is over. Lines that end in `{` or `}` need none.', fix: 'int total = 4;' }
  }],
  [/^Compile$/, /^not a statement$/, 'dropped-result', k => {
    const digits = /^\s*(?:(?:int|double|String|long)\s+)?(\d+[A-Za-z_]\w*)/.exec(k.row)?.[1], other = foreign(k)
    if (digits) return { species: 'false-number', say: `${k.L} has \`${short(digits)}\` in it. It starts like a number and goes on like a word.`, more: 'A name cannot begin with a digit.', fix: 'int second = 2;' }
    if (other) return other
    if (/^\s*\w+\s*==/.test(k.row)) return { species: 'lone-equals', say: `${k.L} asks something with \`==\`, and nobody hears the answer.`, more: 'Two of them ask. A single `=` saves a value under a name.', fix: 'total = 5;' }
    return { say: `${k.L} works something out and does nothing with it. Java does not allow that.`, more: 'Save it under a name with `=`, print it, or hand it to a method.', fix: 'int next = n + 1;' }
  }],
  [/^Compile$/, /^illegal start of (expression|statement)$/, 'crossed-sign', k => {
    const other = foreign(k) ?? remark(k), text = k.row.slice(k.before.length).trimStart()
    if (other) return other
    if (/^(public|private|protected|static)\b/.test(text)) return { species: 'open-gate', say: `${k.L} starts a new method, and the one above it is still open.`, more: 'A method ends with its own `}` before the next one begins.' }
    if (/(&&|\|\|)\s*$/.test(k.before) || /^(&&|\|\|)/.test(text)) return { species: 'wrong-hinge', say: `${k.L} has half a question beside \`${/&&\s*$/.test(k.before) || text.startsWith('&&') ? '&&' : '||'}\`. Each side needs a whole one.`, more: 'Write the name again on the second side.', fix: 'if (n > 3 && n < 9) {' }
    return { say: [text && `${k.L} makes sense to me up to ${tick(short(text, 14))}. No value can begin like that.`, `${k.L} stops where a value has to come.`], more: 'Two signs may stand side by side there, or something between them is missing.' }
  }],
  [/^Compile$/, /^invalid method declaration/, 'wrong-jar', k => ({ say: `${k.L} starts the method \`${/(\w+)\s*\(/.exec(k.row)?.[1] ?? ''}\` and does not say what kind of value it gives back.`, more: 'The kind stands in front of the name. `void` means that nothing comes back.', fix: 'static int twice(int n) {' })],
  [/^Compile$/, /^missing method body/, 'loose-end', k => ({ say: `${k.L} ends with a \`;\`, so the method ends there, before it has done anything.`, more: 'After the round brackets comes a `{`, and then the lines of the method.', fix: 'static int twice(int n) {' })],
  [/^Compile$/, /^(variable declaration|declarations?) not allowed here|^orphaned (\w+)|^(break|continue) outside/, 'wrong-room', k => ({ say: k.m[3] ? `${k.L} says \`${k.m[3]}\`, and there is no loop around it.` : k.m[2] ? `${k.L} says \`${k.m[2]}\` outside of a \`switch\`.` : `${k.L} makes a new name in a place that has no braces of its own.`, more: k.m[1] ? 'Put `{` and `}` around it.' : 'Look at the braces above it. One of them may close too early.' })],

  // Names nobody made -------------------------------------------------------------
  [/^Compile$/, /^package (\w+) does not exist$/, 'tall-letter', k => (/^system$/i.test(k.m[1]!) ? { say: `${k.L} says \`${k.m[1]}\`. I only know \`System\`, with a capital.`, more: LETTER, fix: 'System.out.println("tea");' }
    : { species: 'closed-box', say: `${k.L} looks for something in \`${k.m[1]}\`, and there is no such name.`, more: 'Compare the name with the line that made it, letter by letter.' })],
  [/^Compile$/, /^package ([\w.]+) does not exist$/, 'closed-box', k => ({ say: `${k.L} opens a box called \`${k.m[1]}\`. There is no such box here.`, more: 'Most tools live in `java.util`. Compare the name letter by letter.' })],
  [/^Compile$/, /^this Java has no (.+)$/, 'closed-box', k => ({ say: `${k.L} uses \`${short(k.m[1]!, 30)}\`. Real Java has it, and the small one in here does not.`, more: 'There is another way with the tools you have met so far.' })],
  [/^Compile$/, /^cannot find symbol: (\w+) (.+)$/, 'nearly', k => missing(k)],

  // Kinds that do not fit ---------------------------------------------------------
  [/^Compile$/, /^incompatible types: (\w+) cannot be converted to boolean$/, 'wrong-jar', k => {
    if (/[^=!<>]=[^=]/.test(noText(k.row).replace(/^\s*boolean\s+\w+\s*=/, ''))) return { species: 'lone-equals', say: `${k.L} asks its question with one \`=\`. One \`=\` saves a value and asks nothing.`, more: 'Two of them, `==`, ask if both sides are the same.', fix: 'if (n == 5) {' }
    return { say: `${k.L} needs a yes or a no, and ${k.piece ? tick(short(k.piece, 20)) : 'this'} is ${kind(k.m[1]!)}.`, more: 'Write a whole question. In Java a number is never a yes by itself.', fix: 'if (n > 0) {' }
  }],
  [/^Compile$/, /^incompatible types: possible lossy conversion from (\w+) to (\w+)$/, 'wrong-jar', k => ({ say: `${k.L} puts ${k.m[1] === 'double' ? 'a decimal' : `a \`${k.m[1]}\``} into \`${k.m[2]}\`. ${k.m[1] === 'double' ? 'The part after the point has no place in there.' : 'There may not be enough room for it.'}`, more: `Make the name a \`${k.m[1]}\`, or say with \`(${k.m[2]})\` that ${k.m[1] === 'double' ? 'the rest may be cut off' : 'it will fit'}.`, fix: k.m[1] === 'double' ? 'double half = 2.5;\nint whole = (int) 2.5;   // 2' : 'long far = 5000000000L;' })],
  [/^Compile$/, /^incompatible types: unexpected return value$/, 'wrong-jar', k => {
    const home = methodAt(k)
    return home?.type === 'void' ? { say: `${k.L} gives a value back. Line ${home.line} says \`void\`, and that means nothing comes back.`, more: 'Put the kind of the value in the place of `void`.', fix: 'static int twice(int n) {' } : { say: `${k.L} gives a value back, and nothing here may do that.`, more: 'Look at the first line of the method. The kind in front of its name says what comes back.' }
  }],
  [/^Compile$/, /^incompatible types: missing return value$|^missing return statement$/, 'dead-end', k => {
    const home = methodAt(k), { name, type } = home ?? {}, bare = k.m[0].startsWith('inc')
    const back = type && `Line ${home!.line} promises ${kind(type)}`, some = home && k.rows.slice(home.line, k.line).some(r => /\breturn\b/.test(noText(r)))
    if (bare) return { say: [back && `${back}, and the \`return\` on line ${k.line} gives back nothing.`, `The \`return\` on line ${k.line} gives back nothing.`], more: 'Put the value behind `return`.', fix: 'return n * 2;' }
    return { say: [name && (some ? `There is a road through \`${name}\` that comes to the \`}\` on line ${k.line} without a \`return\`.` : `${back}, and \`${name}\` comes to its end on line ${k.line} without any \`return\`.`), `Line ${k.line} is the end of the method, and I can get there without a \`return\`.`], more: some ? 'Walk it once with every question answered no, and see where you come out.' : 'A method hands its value over with `return`.', fix: 'return n * 2;' }
  }],
  [/^Compile$/, /^incompatible types: void cannot be converted to (\w+)$|^'void' type not allowed here$/, 'empty-hand', k => ({ say: `${k.L} wants a value from ${tick(short(k.piece || 'this call', 20))}. That method is \`void\`, so nothing comes back.`, more: 'A `void` method does its work and gives nothing back. One that gives something back needs a kind and a `return`.' })],
  [/^Compile$/, /^incompatible types: (.+?) cannot be converted to (.+)$/, 'wrong-jar', k => {
    const [, from, to] = k.m as unknown as [string, string, string], here = k.piece ? tick(short(k.piece, 18)) : 'this'
    const more = from === 'String' && /^(int|Integer|double|Double|long)$/.test(to) ? (/^"-?[\d.]+"$/.test(k.piece) ? 'With quotes around it, it is a text. Without them, it is a number.' : `\`${/^(int|I)/.test(to) ? 'Integer.parseInt(text)' : 'Double.parseDouble(text)'}\` reads a number out of a text.`)
      : to === 'String' ? (from === 'char' ? 'A `String` stands between two `"`. Single quotes are for a `char`.' : '`String.valueOf(n)` makes a text out of it. So does a `"" +` in front.')
      : to === 'char' ? 'A `char` is one letter between two single quotes.' : 'Say what kind each side is, then change the value or change the place it goes to.'
    const fix = to === 'char' ? "char first = 'a';" : to === 'String' ? 'String word = "a";' : from === 'String' && /^int$/.test(to) ? 'int n = 5;\nint m = Integer.parseInt("5");' : undefined
    return { say: `${k.L} puts ${here} where a ${tick(short(to, 18))} belongs. It is ${kind(from)}.`, more, ...(fix && { fix }) }
  }],
  [/^Compile$/, /^bad operand types? (?:(.+) )?for (?:binary|unary) operator '(\S+?)'$/, 'wrong-jar', k => {
    const op = k.m[2]!, first = k.m[1] ?? k.d.first ?? '', here = tick(short(k.piece, 24))
    if (/^[<>]=?$/.test(op) && first === 'boolean') return { species: 'wrong-hinge', say: [`${k.L} asks two questions at once, ${here}. The first gives a yes or a no, and that is no number.`, `${k.L} asks two questions at once. The first gives a yes or a no, and that is no number.`], more: 'Ask each question on its own, with `&&` between the two.', fix: 'if (1 < n && n < 9) {' }
    if (/^[=!]=$/.test(op)) return { species: 'paper-number', say: `${k.L} compares two kinds of value, ${here}. They can never be the same.`, more: 'A text in quotes is not a number, even when it looks like one.', fix: 'n == 5' }
    if (/^(&&|\|\||!)$/.test(op)) return { species: 'wrong-hinge', say: `${k.L} uses \`${op}\` on something that is no question, ${here}.`, more: `\`${op}\` works with a yes or a no. Write a whole question on every side.` }
    if (/["]|String/.test(k.piece + first + k.d.second)) return { species: 'oil-and-water', say: `${k.L} uses \`${op}\` on a text, ${here}. A text knows only \`+\`.`, more: '`Integer.parseInt(text)` makes a number out of a text. Then every sign works.', fix: 'Integer.parseInt("9") - 1   // 8' }
    return { say: `${k.L} uses \`${op}\` on two kinds of value that do not go together, ${here}.`, more: 'Say what kind of value stands on each side of the sign.' }
  }],
  [/^Compile$/, /^unexpected type$/, 'wrong-jar', k => (/^(int|double|char|boolean|long)$/.test(k.d.found ?? '') ? { say: `${k.L} has \`${k.d.found}\` between \`<\` and \`>\`. Lists and maps want the name with a capital there.`, more: '`Integer`, `Double`, `Character` and `Boolean` are the ones for the boxes with `<` and `>`.', fix: 'List<Integer> row = new ArrayList<>();' }
    : { say: `${k.L} has ${k.piece ? tick(short(k.piece, 20)) : 'a value'} where only a name can stand.`, more: 'The name goes on the left of `=`, and the value it gets on the right.', fix: 'count = 5;', species: 'mirror-wing' })],
  [/^Compile$/, /^(?:(method|constructor) )?(\w+)(?: in \w+ \S+)? cannot be applied to given types$|^no suitable (method|constructor) found for (\w+)\((.*?)\)/, 'extra-guest', k => {
    const name = (k.m[2] ?? k.m[4])!, { required, found } = k.d, made = (k.m[1] ?? k.m[3]) === 'constructor', count = (list: string) => (list === 'no arguments' ? 0 : list.split(',').length), values = (n: number) => (n ? `${n} value${n > 1 ? 's' : ''}` : 'no value')
    if (required === undefined || found === undefined) return { species: 'wrong-jar', say: `${k.L} hands \`${name}\` something it cannot take.`, more: 'Look at how many values it wants, and of which kind.' }
    const [want, got] = [count(required), count(found)]
    if (want !== got) return { say: `${k.L} ${made ? `makes a \`${name}\` out of` : `hands \`${name}\``} ${values(got)}. It takes ${values(want)}.`, more: made ? 'The brackets behind `new` have to fit the brackets of the constructor.' : 'Every name in the brackets of its first line needs one value.' }
    return { species: 'wrong-jar', say: `${k.L} hands \`${name}\` ${tick(short(found, 24))}. It takes ${tick(short(required, 24))}.`, more: 'The kinds have to come in the same order as in its first line.' }
  }],
  [/^Compile$/, /^(\w+) cannot be dereferenced$/, 'wrong-handle', k => {
    const name = /([\w\])]+)\s*\.\s*\w+(?:\([^)]*\))?$/.exec(k.piece)?.[1]
    return { say: [name && `${k.L} asks \`${name}\` for a tool with a dot. It is ${kind(k.m[1]!)}, and those have no tools.`, `${k.L} puts a dot behind ${kind(k.m[1]!)}. Those have no tools.`], more: 'Only objects have tools behind a dot. A text is one, a plain number is not.' }
  }],
  [/^Compile$/, /^array required, but (.+) found$/, 'wrong-jar', k => ({ say: `${k.L} looks into ${tick(short(k.piece.replace(/\s*\[.*$/, ''), 20))} with \`[ ]\`. That works on arrays, and this is ${kind(k.m[1]!)}.`, more: k.m[1] === 'String' ? '`.charAt(0)` takes a letter out of a text.' : '`.get(0)` takes a thing out of a list.', fix: k.m[1] === 'String' ? 'word.charAt(0)' : 'row.get(0)' })],
  [/^Compile$/, /^for-each not applicable/, 'wrong-jar', k => ({ say: `The \`for\` on line ${k.line} wants to walk through ${tick(short(k.piece || 'this', 20))}, and that is no row of things.`, more: 'It walks through arrays, lists and sets. A text gives its letters with `.toCharArray()`.', fix: 'for (char c : word.toCharArray()) {' })],

  // Lines and roads ---------------------------------------------------------------
  [/^Compile$/, /^variable (\w+) might not have been initialized$/, 'empty-jar', k => ({ say: `${k.L} uses \`${k.m[1]}\`. There is a road to that line on which nothing gave it a value.`, more: 'Give it a first value on the line that makes it.', fix: 'int coins = 0;' })],
  [/^Compile$/, /^variable (\w+) (?:might already have been assigned|not initialized in the default constructor)/, 'locked-drawer', k => ({ say: `${k.L} deals with \`${k.m[1]}\`, and that one is \`final\`. It gets a value exactly once.`, more: 'A `final` name is set on its own line or in the constructor, and never again.' })],
  [/^Compile$/, /^(variable|method|class|constructor) (\w+)(?:\(.*?\))? is already defined/, 'extra-guest', k => {
    const name = k.m[2]!, first = k.m[1] === 'variable' ? k.rows.findIndex(r => new RegExp(`\\b[\\w>\\]]+\\s+${name}\\s*[=;,):]`).test(noText(r))) + 1 : 0, type = /^\s*([\w<>[\]]+)\s/.exec(k.row)?.[1]
    return k.m[1] === 'variable' ? { say: `${k.L} makes a new \`${name}\`${first && first < k.line ? `, and line ${first} made one already` : ', and there is one already'}.`, more: `Leave the \`${short(type ?? 'int', 16)}\` away to give the old one a new value.`, fix: 'int total = 4;\ntotal = 5;' } : { say: `${k.L} makes \`${name}\` a second time.`, more: 'Two methods may share a name only when they take different values.' }
  }],
  [/^Compile$/, /^unreachable statement$/, 'early-bird', k => {
    let at = k.line - 2
    while (at >= 0 && !noText(k.rows[at]!).trim()) at--
    const word = /\b(return|break|continue|throw)\b/.exec(noText(k.rows[at] ?? ''))?.[1]
    if (word) return { say: `Line ${at + 1} says \`${word}\`, and that leaves. Nothing can ever come to line ${k.line}.`, more: `Lines below a \`${word}\` on the same road never run. Java refuses them.` }
    return { species: 'round-rider', say: `The loop above line ${k.line} never ends, so nothing can come to this line.`, more: 'A `while (true)` goes on until something inside it says `break`.' }
  }],
  [/^Compile$/, /^non-static (method|variable) (\w+)(?:\(.*\))? cannot be referenced/, 'locked-drawer', k => ({ say: `${k.L} uses \`${k.m[2]}\`, and that belongs to an object. Here is only \`static\` code, and no object.`, more: `Make an object first and ask that one, or make \`${k.m[2]}\` \`static\` too.`, fix: 'Box b = new Box();\nb.open();' })],
  [/^Compile$/, /^non-static variable (this|super) cannot/, 'locked-drawer', k => ({ say: `${k.L} needs an object, and here is only \`static\` code.`, more: 'A class inside another one needs `static` in front, or an object around it.', fix: 'static class Box {' })],
  [/^Compile$/, /^(\w+)(?:\(.*\))? has (private|protected) access in (\w+)$/, 'locked-drawer', k => ({ say: `${k.L} reaches for \`${k.m[1]}\`. In \`${k.m[3]}\` it is \`${k.m[2]}\`, so only \`${k.m[3]}\` itself may touch it.`, more: 'Ask through a method that is `public`.', fix: 'public int getSize() {\n    return size;\n}' })],
  [/^Compile$/, /^cannot assign a value to final variable (\w+)$/, 'locked-drawer', k => ({ say: `${k.L} gives \`${k.m[1]}\` a new value. It is \`final\`, so it keeps the first one for ever.`, more: k.m[1] === 'length' ? 'An array never changes its length. Make a new one, or use a list.' : 'Leave out `final` where the name is made, or use another name here.' })],
  [/^Compile$/, /^local variables referenced from (a lambda expression|an inner class)/, 'locked-drawer', k => ({ say: `${k.L} uses ${k.piece ? `\`${short(k.piece, 20)}\`` : 'a name from outside'} inside ${k.m[1]!.includes('lambda') ? 'a lambda' : 'a class'}. In there, a name from outside may never change.`, more: 'A `for` loop can change names that stand outside of it.', fix: 'for (int n : row) {\n    total += n;\n}' })],
  [/^Compile$/, /^unreported exception (\w+)/, 'unsaid-warning', k => ({ say: `${k.L} can end in a \`${k.m[1]}\`, and nobody here is ready for it.`, more: 'Catch it with `try` and `catch`, or say `throws` in the first line of the method.', fix: `try {\n    open();\n} catch (${k.m[1]} e) {\n    // what to do then\n}` })],
  [/^Compile$/, /^exception (\w+) is never thrown/, 'unsaid-warning', k => ({ say: `${k.L} waits for a \`${k.m[1]}\`, and nothing inside the \`try\` can throw one.`, more: 'Something further down may have caught it already, or the wrong lines stand in the `try`.' })],
  [/^Compile$/, /^exception (\w+) has already been caught$/, 'second-question', k => ({ say: `${k.L} waits for a \`${k.m[1]}\`. A \`catch\` above it takes all of those first.`, more: 'The narrow ones stand above the wide ones. `Exception` comes last.' })],
  [/^Compile$/, /^(\w+|<anonymous \w+>) is not abstract and does not override abstract method (\w+)\(.*\) in (\w+)$/, 'dead-end', k => ({ say: `${k.L} promises that \`${k.m[1]!.replace(/<anonymous (\w+)>/, '$1')}\` can do what \`${k.m[3]}\` asks for. There is no \`${k.m[2]}\` in it.`, more: `Write the method \`${k.m[2]}\`, letter by letter as \`${k.m[3]}\` has it, and make it \`public\`.` })],
  [/^Compile$/, /^method does not override or implement a method from a supertype$/, 'nearly', k => ({ say: `${k.L} says \`@Override\`, and there is no method with that name and those values above it.`, more: 'Compare the first line of both methods, the kinds in the brackets as well.' })],
  [/^Compile$/, /^(\w+)\(.*\) in (\w+) cannot (?:override|implement) (\w+)\(.*\) in (\w+)/, 'locked-drawer', k => ({ say: `\`${k.m[1]}\` in \`${k.m[2]}\` does not fit the one in \`${k.m[4]}\`.`, more: 'Same name, same kinds, and no less open. A method from an interface has to be `public`.' })],
  [/^Compile$/, /^call to (super|this) must (?:be first|appear)/, 'shuffler', k => ({ say: `\`${k.m[1]}(...)\` on line ${k.line} has to be the first line of the constructor.`, more: 'The class above is made ready first, and then this one.' })],
  [/^Compile$/, /^(\w+) is abstract; cannot be instantiated$/, 'silent-bell', k => ({ say: `${k.L} wants to make a \`${k.m[1]}\`. That is only a plan, so no object can be made from it.`, more: 'Make an object of a class that fills the plan in.' })],
  [/^Compile$/, /^the switch (?:expression|statement) does not cover/, 'forgotten-corner', k => ({ say: `The \`switch\` on line ${k.line} has no answer for some values.`, more: '`default` takes everything that no `case` names.', fix: 'default -> "many";' })],
  [/^Compile$/, /^Leave out the package line/, 'wrong-room', () => ({ say: 'There is a `package` line at the top. This file lives on its own, so nothing belongs there.', more: 'A `package` line says which folder a file is in.' })],
  [/^Compile$/, /^class (\w+) is public, should be declared in a file named/, 'nearly', k => (k.rows.some(r => /\bclass\s+Main\b/.test(noText(r)))
    ? { species: 'locked-drawer', say: `${k.L} makes a second \`public\` class, \`${k.m[1]}\`. One file can have only one, and here that is \`Main\`.`, more: 'Leave out the word `public` in front of it. The class works without it.', fix: 'class Lamp {' }
    : { say: `${k.L} calls the public class \`${k.m[1]}\`. The file is \`Main.java\`, so the class has to be \`Main\`.`, more: 'In Java a `public` class and its file have the same name, capitals and all.', fix: 'public class Main {' })],
  [/^Compile$/, /^Declare public class Main/, 'nearly', () => ({ say: 'Java looks for a class called `Main`, with `public` in front, and finds none.', more: 'Capitals count. The class that starts the program is always the one Java is told to look for.', fix: 'public class Main {' })],
  [/^Compile$/, /^Declare public static void main/, 'nearly', () => ({ say: 'Java starts in a method called `main`, and this program has none that fits.', more: 'Its first line has to be the same in every program, word by word.', fix: 'public static void main(String[] args) {' })],

  // It ran, and stopped -----------------------------------------------------------
  [/^ArrayIndexOutOfBoundsException$|^IndexOutOfBoundsException$|^StringIndexOutOfBoundsException$/, /^begin (-?\d+), end (-?\d+), length (\d+)$/, 'ledge-walker', k => {
    const [a, b, n] = [k.m[1], k.m[2], k.m[3]].map(Number) as [number, number, number]
    return { say: a > b && b >= 0 ? `${k.L} cuts from place \`${a}\` to place \`${b}\`. The end stands before the start.` : `${k.L} cuts from place \`${a}\` to place \`${b}\`. The text tonight has ${n} letter${n === 1 ? '' : 's'}.`, more: b < 0 ? '`.indexOf()` gives `-1` when it finds nothing. Ask for that first.' : '`.substring(a, b)` starts at place `a` and stops one before `b`. `b` may be as big as the length, never bigger.', fix: '"lamp".substring(0, 4)   // "lamp"' }
  }],
  [/^ArrayIndexOutOfBoundsException$|^IndexOutOfBoundsException$|^StringIndexOutOfBoundsException$/, /Index:? (-?\d+)(?: out of bounds for length| Size:) (\d+)/, 'ledge-walker', k => {
    const at = Number(k.m[1]), n = Number(k.m[2]), what = k.error.kind.startsWith('String') ? 'text' : 'row', many = `${n} ${what === 'text' ? 'letter' : 'thing'}${n === 1 ? '' : 's'}`
    return { say: n === 0 ? `${k.L} asks for place \`${at}\`. Tonight there is nothing in it at all.` : at < 0 ? `${k.L} asks for place \`${at}\`. Places start at \`0\`.` : `${k.L} asks for place \`${at}\`. There are ${many}, and the last one stands in place \`${n - 1}\`.`, more: n === 0 ? 'Ask first if there is anything in it.' : at < 0 ? 'A minus never counts from the end in Java. The last one stands in place `length - 1`.' : 'Places are counted from `0`, so the last place is one less than how many there are.' }
  }],
  [/IndexOutOfBoundsException$/, /./, 'ledge-walker', k => ({ say: `${k.L} asks for a place that is not there.`, more: 'Places are counted from `0`, so the last place is one less than how many there are.' })],
  [/^NullPointerException$/, /"Map\.get\(Object\)" is null|return value of "Map\.get/, 'wrong-key', k => ({ say: [/\.get\([^()]*\)$/.test(k.piece) && k.parts[1] && `${k.L} asks the map for ${tick(short(k.parts[1], 16))}. Nothing stands under that key, so \`null\` comes back, and I cannot use that.`, `${k.L} asks a map for a key that is not in it. What comes back is \`null\`, and I cannot use that.`], more: '`.getOrDefault(key, 0)` gives `0` when the key is not there.', fix: 'ages.getOrDefault("Bo", 0)' })],
  [/^NullPointerException$/, /^Cannot (?:invoke "(?:[\w.$<>[\]]+\.)?(\w+)\(.*?\)"|(?:read|assign) field "(\w+)"|(?:load|store) (?:from|to) (\w+) array|read the (array) length)(?: because "(.+?)" is null| because the return value of "(?:[\w.$]+\.)?(\w+)\(.*?\)" is null)?/, 'empty-hand', k => {
    const [, tool, field, load, length, name, from] = k.m, what = tool ? `\`.${tool}()\`` : field ? `\`.${field}\`` : load ? 'a place' : length ? '`.length`' : 'something', at = name?.replace(/^this\./, '')
    const unboxed = tool && /^(int|double|long|boolean|char)Value$/.test(tool)
    return { say: [at && !/^<local/.test(at) ? (unboxed ? `${k.L} needs a real value from \`${short(at, 20)}\`, and that is \`null\`, nothing at all.` : `${k.L} asks \`${short(at, 20)}\` for ${what}. Tonight that is \`null\`, nothing at all.`) : from && `${k.L} asks what \`${from}()\` gave back for ${what}. It gave back \`null\`, nothing at all.`, `${k.L} uses something that is \`null\`, nothing at all.`], more: '`null` has no tools and no parts. Find the line it came from, or ask for it first with `if`.', fix: 'if (word != null) {' }
  }],
  [/^NullPointerException$/, /./, 'empty-hand', k => ({ say: `${k.L} uses something that is \`null\`, nothing at all.`, more: '`null` has no tools and no parts. Find the line it came from, or ask for it first with `if`.', fix: 'if (word != null) {' })],
  [/^NumberFormatException$/, /^(?:For input string|Cannot parse null string)(?:: "(.*?)")?/, 'false-number', k => ({ say: k.m[1] === undefined ? `${k.L} reads a number out of \`null\`, and that is nothing at all.` : k.m[1].trim() ? `${k.L} reads a number out of \`"${short(k.m[1], 20)}"\`, and that is not one.` : `${k.L} reads a number out of ${k.m[1] ? 'spaces' : 'an empty text'}.`, more: '`Integer.parseInt()` takes digits and a minus, and nothing else. A space counts as something else.' })],
  [/^NumberFormatException$/, /./, 'false-number', k => ({ say: `${k.L} reads a number out of a text that is not one.`, more: '`Integer.parseInt()` takes digits and a minus, and nothing else. A space counts as something else.' })],
  [/^InputMismatchException$/, /./, 'false-number', k => ({ say: `${k.L} waits for a number, and the next thing in the line is something else.`, more: '`nextInt()` takes only whole numbers. `next()` takes a word, and `nextLine()` a whole line.' })],
  [/^NoSuchElementException$/, /./, 'extra-guest', k => (/\.(next\w*|readLine)\(/.test(k.row) && k.file ? { say: `${k.L} reads once more, and everything that was typed is used up.`, more: '`hasNext()` says if there is something left to read. Count how often you read.', fix: 'while (in.hasNext()) {' } : { species: 'ledge-walker', say: `${k.L} asks for one more, and there is none left.`, more: 'Ask first with `.isEmpty()` or `.hasNext()`.' })],
  [/^ArithmeticException$/, /./, 'nobodys-share', k => {
    const [a, b] = k.parts, sum = tick(short(k.piece, 24))
    return /zero/.test(k.error.message) || b === '0' ? { say: [k.piece && a && `${k.L} works out ${sum}. Tonight that is \`${short(a, 12)}\` shared by \`0\`, and that has no answer.`, `${k.L} divides by \`0\`, and that has no answer.`], more: 'Ask if the number is `0` before the line that divides by it.', fix: 'if (people > 0) {' } : undefined
  }],
  [/^ClassCastException$/, /class (\S+) cannot be cast to class (\S+)/, 'wrong-jar', k => ({ say: `${k.L} says that something is a \`${k.m[2]}\`. It is a \`${k.m[1]}\`.`, more: 'The name in round brackets changes no value. Ask first with `instanceof`.', fix: 'if (thing instanceof Integer n) {' })],
  [/^UnsupportedOperationException$/, /./, 'locked-drawer', k => ({ say: `${k.L} changes a list or a map that can never be changed.`, more: 'What `List.of()` and `Map.of()` make stays as it is. A new one made from it can change.', fix: 'List<Integer> row = new ArrayList<>(List.of(4, 5));' })],
  [/^ConcurrentModificationException$/, /./, 'twin', k => ({ say: `The loop on line ${k.line} walks through a list, and a line inside it takes things out or puts some in.`, more: 'Walk along a copy, and change the real one.', fix: 'for (int n : new ArrayList<>(row)) {' })],
  [/^NegativeArraySizeException$/, /(-\d+)/, 'false-number', k => ({ say: `${k.L} makes an array with \`${k.m[1]}\` places. It cannot have less than none.`, more: 'Look at the sum in the square brackets, and at tonight\'s values.' })],
  [/^StackOverflowError$/, /./, 'endless-stair', k => {
    const home = methodAt(k)
    return { say: [home && `\`${home.name}\` calls itself, and that one calls itself, and so on. No call ever stopped.`, 'A method calls itself, and that one calls itself, and so on. No call ever stopped.'], more: 'One case has to answer without calling, and every call has to come closer to that case.', fix: 'static int count(int n) {\n    if (n == 0) return 0;\n    return 1 + count(n - 1);\n}' }
  }],
  [/^(TimeLimit|OutputLimit|MemoryLimit)$/, /./, 'round-rider', k => endless(k)],
  [/./, /./, 'unsaid-warning', k => (/\bthrow\b/.test(noText(k.row)) ? { say: `${k.L} says \`throw\`, and I did. Nobody caught the \`${short(k.error.kind, 30)}\`.`, more: 'Look at the question in front of it. Tonight it came out as a yes.' } : undefined)],
]

/** A name, a tool or a class that javac does not know. */
function missing(k: Look): Told | undefined {
  const [, what, text] = k.m as unknown as [string, string, string], name = k.d.name ?? /^\w+/.exec(text)?.[0] ?? text, near = k.d.near, call = what === 'method', shown = call ? `${name}()` : name
  const spot = new RegExp(`([\\w\\])]+|\\)|"[^"]*")\\s*\\.\\s*${name}\\b`).exec(k.row), owner = spot?.[1], held = /of type (.+)$|^(?:class|interface) (.+)$/.exec(k.d.location ?? ''), type = owner ? held?.[1] ?? held?.[2] ?? madeAs(k, owner)?.type : undefined
  if (near && near !== name && near.toLowerCase() === name.toLowerCase()) return { species: 'tall-letter', say: `${k.L} says \`${name}\`. I only know \`${near}\`. A capital makes it another name.`, more: LETTER }
  if (!k.line) return near ? { say: `The night asks for \`${shown}\`, and nothing here has that name. There is a \`${near}\`.`, more: COMPARE } : { species: 'bare-word', say: `The night asks for \`${shown}\`, and nothing here has that name.`, more: 'Compare it with the first line of your method, letter by letter.' }
  if (/^(True|False)$/.test(name)) return { species: 'tall-letter', say: `${k.L} says \`${name}\`. I know \`${name.toLowerCase()}\`, with a small letter.`, more: LETTER, fix: `boolean open = ${name.toLowerCase()};` }
  if (owner && owner !== 'this' && what !== 'class') {
    // Every kind of value has its own way to say how many there are.
    const size = /^(length|size|len|count)$/.test(name) && type ? SIZES.find(([fits]) => fits.test(type)) : undefined
    if (size) return { species: 'wrong-handle', say: `${k.L} asks ${kind(type!)}, \`${owner}\`, for \`${shown}\`. It does not know that one.`, more: size[1], fix: size[2] }
    if (near) return { say: `${k.L} asks for \`${shown}\`. There is no such tool. There is a \`${near}${call ? '()' : ''}\`.`, more: COMPARE }
    return { species: 'wrong-handle', say: type ? `${k.L} asks ${kind(type)}, \`${owner}\`, for \`${shown}\`. It has no such tool.` : `${k.L} asks for \`${shown}\` behind a dot, and what stands in front has no such tool.`, more: type?.endsWith('[]') ? 'An array has only its places and `.length`. A list can grow with `.add()`.' : 'Say what kind of value stands in front of the dot, and look at the line that made it.' }
  }
  const own = FOREIGN[name], row = noText(k.row)
  if (own && !(near && madeAs(k, near))) return { species: own[0], say: `${k.L} says \`${shown}\`. Java has nothing with that name.`, more: own[1], fix: own[2] }
  const ended = what === 'variable' ? madeAs(k, name) : undefined
  if (ended && ended.line < k.line) return { species: 'wrong-room', say: `${k.L} uses \`${name}\`. It was made ${/^\s*(for|if|while)\b/.test(k.rows[ended.line - 1]!) ? 'for the braces that start on' : 'inside braces, on'} line ${ended.line}, and it ended with them.`, more: 'A name lives until the `}` that closes its block. Make it above the block to use it below.', fix: 'int coins = 0;\nif (n > 3) {\n    coins = n;\n}' }
  if (what === 'class' && BOXES[name]) return { species: 'closed-box', say: `${k.L} uses \`${name}\`. It lives in the box \`${BOXES[name]}\`, and nothing took it out.`, more: k.file ? 'An `import` line at the very top brings it in.' : 'That box is not open here, so there is another way.', ...(k.file && { fix: `import ${BOXES[name]}.${name};` }) }
  if (near && !(near.length < 3)) return { say: `${k.L} says \`${shown}\`. Nothing has that name. There is a \`${near}\`.`, more: COMPARE }
  if (what === 'variable' && new RegExp(`^\\s*${name}\\s*[-+*/%]?=(?!=)`).test(row)) return { species: 'bare-word', say: `${k.L} gives \`${name}\` a value, and no line has made a \`${name}\` yet.`, more: 'In Java a new name says first what kind of value it is for.', fix: 'int coins = 5;' }
  if (call) return { species: 'bare-word', say: `${k.L} calls \`${shown}\`, and no method has that name.`, more: 'Write the method, or compare the name with the one you wrote.' }
  if (what === 'class') return { species: 'bare-word', say: `${k.L} says \`${name}\` where a kind of value belongs, and there is no kind with that name.`, more: '`int`, `double`, `boolean` and `String` are kinds. Compare the letters.' }
  return { species: 'bare-word', say: `${k.L} says \`${name}\` without quotes. So I looked for something with that name, and there is nothing.`, more: 'Text needs `"` around it. Without quotes it has to be a name that was made above.', fix: 'System.out.println("tea");' }
}

/** A loop that was stopped from outside: does anything in it change what it asks? */
function endless(k: Look): Told {
  const what = k.error.kind === 'OutputLimit' ? 'printed more than 20,000 letters' : k.error.kind === 'MemoryLimit' ? 'used up all the memory' : 'was still going after 10 million lines'
  let at = k.line - 1
  while (at >= 0 && !/^\s*(\}?\s*while|for|do)\b/.test(noText(k.rows[at] ?? ''))) at--
  const test = at < 0 ? '' : /\bwhile\s*\((.*)\)\s*\{?/.exec(noText(k.rows[at]!))?.[1] ?? /\bfor\s*\([^;]*;([^;]*);/.exec(noText(k.rows[at]!))?.[1] ?? '', word = /\b(while|for|do)\b/.exec(k.rows[at] ?? '')?.[1]
  if (!word) return { say: k.line ? `I stopped it on line ${k.line}. The program ${what}.` : `The program ${what}, so I stopped it.`, more: 'Look for a loop whose question never turns to no.' }
  const line = at + 1, place = { line, span: undefined }, edge = k.rows[at]!.length - k.rows[at]!.trimStart().length, below = k.rows.slice(line), stop = below.findIndex(r => r.trim() && r.length - r.trimStart().length <= edge), inside = (stop < 0 ? below : below.slice(0, stop)).map(noText)
  if (word === 'while' && test.trim() === 'true') return inside.some(r => /\b(break|return)\b/.test(r)) ? { ...place, say: `The \`while (true)\` on line ${line} ${what}. Tonight I never came to the line that leaves it.`, more: 'Look at the question in front of `break`, and at whether it can ever be a yes.' } : { ...place, say: `\`while (true)\` on line ${line} never hears a no, and no line inside it says \`break\`.`, more: 'Put a question inside the loop that ends in `break`, or put the question behind `while`.' }
  const asked = [...new Set(test.match(/[A-Za-z_]\w*/g) ?? [])].filter(n => !/^(true|false|null|length|size)$/.test(n)), moved = asked.filter(n => inside.some(r => new RegExp(`\\b${n}\\s*(?:[-+*/%]?=(?!=)|\\+\\+|--|\\.\\w+\\()|(?:\\+\\+|--)${n}\\b`).test(r)))
  if (word === 'while' && asked.length && !moved.length && !/\w\(/.test(test.replace(/\.(length|size)\(\)/g, ''))) return { ...place, say: `The \`while\` on line ${line} asks about ${asked.slice(0, 2).map(tick).join(' and ')}, and no line inside the loop changes ${asked.length > 1 ? 'them' : 'it'}.`, more: 'The answer stays the same for ever. One line inside has to bring the loop closer to its end.', fix: 'while (n > 0) {\n    n = n - 1;\n}' }
  return { ...place, say: [test.trim() && `The \`${word}\` on line ${line} ${what}. Its question, \`${short(test.trim(), 24)}\`, never got a no.`, `The \`${word}\` on line ${line} ${what}.`], more: 'Follow the names in its question through two rounds, and see if they move towards the end.' }
}

export function javaError(t: Trouble): Finding {
  const { error, rows, line } = t, row = rows[line - 1] ?? '', col = error.col ?? 0, end = error.endCol ?? 0, piece = col && end > col ? row.slice(col - 1, end - 1) : t.piece
  const at = !col && piece ? row.indexOf(piece) + 1 : col, place = { ...(line && { line }), ...(line && piece && at && { span: [at, at + piece.length] as [number, number] }) }
  for (const [kinds, words, species, tell] of ROWS) {
    const m = kinds.test(error.kind) ? words.exec(error.message || '-') : null
    const told = m && tell({ ...t, piece, m, L: line ? `Line ${line}` : 'The program', row, before: col ? row.slice(0, col - 1) : '', d: error.detail ?? {} })
    if (told && (line || told.line || !/[Ll]ine 0/.test(JSON.stringify(told.say)))) return { species, ...place, ...told }
  }
  const spot = line ? ` at line ${line}` : ''
  return error.kind === 'Compile'
    ? { species: 'plain-moth', ...place, say: [`I could not get past ${line ? `line ${line}` : 'the start'}. Java says ${tick(short(error.message, 60))}.`, `I could not get past ${line ? `line ${line}` : 'the start'}.`], more: 'Look at that spot first, then at the end of the line above it. The trouble often begins a little earlier.' }
    : { species: 'plain-moth', ...place, say: [`I stopped${spot}. Java calls it \`${error.kind}\`${error.message ? ` and says ${tick(short(error.message, 60))}` : ''}.`, `I stopped${spot}. Java calls it \`${short(error.kind, 40)}\`.`], more: 'Look at the values on that line, one by one.' }
}
