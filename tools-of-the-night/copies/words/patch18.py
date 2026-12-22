# Better words for what people get wrong in houses 5 to 10: the errors Python tells. Run with the root of a copy: python3 .cache/patch18.py .cache/psrc
import sys
root = sys.argv[1]
p = f'{root}/src/engine/explain/python-errors.ts'
s = open(p).read()
def sub(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:120])
    s = s.replace(a, b)

# --- words of people, and how I write them
sub("""const SPOKEN: Record<string, string> = { more: '>', greater: '>', bigger: '>', higher: '>', above: '>', less: '<', smaller: '<', lower: '<', below: '<', equals: '==', equal: '==', plus: '+', minus: '-', times: '*', x: '*', X: '*', twice: '* 2', double: '* 2', doubled: '* 2', half: '/ 2', halved: '/ 2' }
""", """const SPOKEN: Record<string, string> = { more: '>', greater: '>', bigger: '>', higher: '>', above: '>', over: '>', less: '<', fewer: '<', smaller: '<', lower: '<', below: '<', under: '<', equals: '==', equal: '==', plus: '+', minus: '-', times: '*', x: '*', X: '*' }
/** Words that are good English, and I have another word or a small sum for them. */
const TWICE = { more: 'I write that as `* 2`, behind the name.', fix: 'print(cups * 2)' }, HALF = { more: 'I write that as `/ 2`, behind the name.', fix: 'print(cups / 2)' }, ELIF = { more: 'The word I know for that is `elif`.', fix: 'elif n > 3:' }, LEN = { more: 'The word I know for that is `len`. What it counts stands right behind it, in `( )`.', fix: 'print(len(cups))' }
const MINE: Record<string, { more: string; fix: string }> = {
  twice: TWICE, double: TWICE, doubled: TWICE, half: HALF, halved: HALF,
  otherwise: { more: 'The word I know for that is `else`.', fix: 'if n > 3:\\n    print("big")\\nelse:\\n    print("small")' }, elseif: ELIF, elsif: ELIF, elseIf: ELIF,
  count: LEN, length: LEN, size: LEN,
}
const NUMBERS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
/** the sign that stands between these two in a program that does the job */
export const joint = (answer: string, a: string, b: string): string | undefined => new RegExp(`(?<![\\\\w.])${a}\\\\s*(\\\\[|[-+*/%]|//|[<>]=?|[=!]=)\\\\s*${b}(?![\\\\w])`).exec(noText(answer))?.[1]
/** what has to stand between two things, by that sign */
export const JOINED: Record<string, { more: string; fix: string }> = {
  '+': { more: 'Two numbers together need a `+` between them.', fix: 'print(tea + milk)' }, '-': { more: 'A `-` between them takes the second away from the first.', fix: 'print(cups - 2)' }, '*': { more: 'For times, a `*` stands between them.', fix: 'print(cups * 2)' },
  '[': { more: 'Which one you take out of a row stands in `[ ]`, right behind the name of the row.', fix: 'print(cups[2])' },
}
""")

# --- one of them, and not another name that looks like it
sub("""    if (near?.startsWith('self.')) return""", """    const each = otherRound(k, name)
    if (each) return each
    if (near?.startsWith('self.')) return""")
sub("""    const own = name.length > 2 && k.line ? all.find(n => slips(name, n) === 1) : undefined
""", """    const own = name.length > 2 && k.line ? all.find(n => slips(name, n) === 1) ?? all.find(n => n.length > 2 && (name.startsWith(n) || n.startsWith(name)) && Math.abs(n.length - name.length) < 4) : undefined
""")
# numbers as words, before anything that looks alike
sub("""  [/^NameError$/, /name '(\\w+)'/, 'nearly', k => {
    const { near } = k.d, name = k.m[1]!
    if (!k.line) return near""", """  [/^NameError$/, /name '(\\w+)'/, 'false-number', k => {
    const n = NUMBERS.indexOf(k.m[1]!.toLowerCase())
    return n < 0 || !k.line || madeOn(k, k.m[1]!) ? undefined : { say: `${k.L} says \\`${k.m[1]}\\`. I know numbers only in digits, like \\`${n}\\`.`, more: 'Digits need no quotes. With quotes around them they are a word again.', fix: 'cups = 7' }
  }],
  [/^NameError$/, /name '(\\w+)'/, 'nearly', k => {
    const { near } = k.d, name = k.m[1]!
    if (!k.line) return near""")
sub("""    const other = otherRound(k, name)
    if (other) return { species: 'empty-jar', say: `${k.L} says \\`${name}\\`, and nothing has that name. In this loop, each one is called \\`${other}\\`.`, more: 'The name behind `for` stands for the next one in every round. Use that one.' }
""", "")
sub("""/** `for ride in rides: total += fare(km)`: the name behind `for` that no line of the loop asks for, when this one is wrong inside it. */
function otherRound(k: Look, name: string): string | undefined {""", """/** `for ride in rides: total += fare(km)`: the name behind `for` that no line of the loop asks for, when this one is wrong inside it. And `for bells in bell`, the wrong way round. */
function otherRound(k: Look, name: string): Told | undefined {
  const row = /^\\s*for\\s+(\\w+)\\s+in\\s+(\\w+)\\s*:/.exec(k.row)
  if (row && row[2] === name && k.known.includes(row[1]!)) return { species: 'mirror-wing', say: `${k.L} has the two names the wrong way round. The row is called \\`${row[1]}\\`, and it stands behind \\`in\\`.`, more: 'Behind `for` comes a new name, for the one that is in my hand.', fix: 'for cup in cups:' }""")
sub("""    if (each && each !== name && k.rows.slice(i + 1).every(x => !new RegExp(`\\\\b${each}\\\\b`).test(noText(x)))) return each
""", """    if (each && each !== name && k.rows.slice(i + 1).every(x => !new RegExp(`\\\\b${each}\\\\b`).test(noText(x)))) return { species: 'empty-jar', say: `${k.L} says \\`${name}\\`, and nothing has that name. In this loop, each one is called \\`${each}\\`.`, more: 'The name behind `for` stands for the next one in every round. Use that one.' }
""")

# --- a word nobody knows
sub("""    const name = k.m[1]!
    if (k.rest.trimStart().startsWith('(')) return {""", """    const name = k.m[1]!, mine = MINE[name]
    if (mine) return { say: `${k.L} says \\`${name}\\`, and I do not know that word.`, more: mine.more, fix: mine.fix }
    // `if there is fog`: a name that is a yes or a no is a whole question already
    const alone = /^\\s*(?:if|elif|while)\\b/.test(k.row) ? /^\\s*(?:if|elif|while)\\s+([A-Za-z_]\\w*)\\s*:/m.exec(k.answer)?.[1] : undefined
    if (alone && names(k.row).includes(alone)) return { say: `${k.L} says \\`${name}\\`, and nothing has that name.`, more: `\\`${alone}\\` is a yes or a no already. The name alone is the whole question.`, fix: alone === 'rain' ? 'if snow:' : 'if rain:' }
    if (k.rest.trimStart().startsWith('(')) return {""")
sub("""    const text = /[A-Z]/.test(name) || /^\\s*print\\(\\s*\\w+\\s*\\)\\s*$/.test(noText(k.row))
""", """    const text = /[A-Z]/.test(name) || /^\\s*print\\(\\s*\\w+\\s*\\)\\s*$/.test(noText(k.row))
    // In a function that hands back a number nobody forgot any quotes. What came in has names of its own.
    const came = /^\\s*def\\s+\\w+\\s*\\(([^)]*)\\)/.exec(k.rows[homeOf(k, k.line) - 1] ?? '')?.[1]?.match(/[A-Za-z_]\\w*/g) ?? []
    if (came.length && came.length < 4 && !/["']/.test(k.answer)) return { species: 'empty-jar', say: `${k.L} says \\`${name}\\`, and nothing has that name.`, more: `What comes in here is called ${came.length > 1 ? `${came.slice(0, -1).map(tick).join(', ')} and ${tick(came.at(-1)!)}` : tick(came[0]!)}. A new name needs a line above that gives it a value.` }
""")

# --- what cannot be read
sub("""  [/^SyntaxError$/, /invalid syntax/, 'crossed-sign', k => saidIs(k)],
  [/^SyntaxError$/, /./, 'bare-word', k => plainWords(k)],
""", """  [/^SyntaxError$/, /invalid syntax/, 'crossed-sign', k => saidIs(k)],
  [/^SyntaxError$/, /./, 'crossed-sign', k => {
    // `is 20 or less`, `9 or more`
    const [, value = '', word = ''] = /([A-Za-z_]\\w*|\\d+(?:\\.\\d+)?)\\s+or\\s+(more|higher|greater|bigger|above|later|less|fewer|lower|smaller|below|earlier)\\b/.exec(noText(k.row)) ?? []
    return word && !k.known.includes(word) && !setOn(k, word).length ? { span: undefined, say: `${k.L} says \\`${value} or ${word}\\`. I have one mark for that, \\`${/more|higher|greater|bigger|above|later/.test(word) ? '>=' : '<='}\\`, and it stands in front of the number.`, more: 'The `=` in it says that the number itself counts too.', fix: /more|higher|greater|bigger|above|later/.test(word) ? 'print(n >= 5)' : 'print(n <= 5)' } : undefined
  }],
  [/^SyntaxError$/, /invalid syntax|expected/, 'second-question', k => {
    const word = /^\\s*(if|elif|while)\\s*:/.exec(noText(k.row))?.[1]
    return word ? { say: `${k.L} says \\`${word}\\` and asks nothing. The question stands between \\`${word}\\` and \\`:\\`.`, ...(word === 'elif' && !k.rows.some(r => /^\\s*else\\b/.test(r)) ? { more: 'When there is nothing left to ask, the word is `else`.', fix: 'else:' } : { more: 'A question has two sides, with a mark between them that asks.', fix: `${word} n > 3:` }) } : undefined
  }],
  [/^SyntaxError$/, /invalid syntax|expected/, 'lost-comma', k => {
    const one = /^\\s*for\\s+([A-Za-z_]\\w*)\\s*:/.exec(noText(k.row))?.[1]
    return one ? { say: `${k.L} says \\`for\\` and then only \\`${one}\\`. There are two names, with \\`in\\` between them.`, more: 'First a new name for the one that is in my hand, then `in`, then the row.', fix: one === 'cups' ? 'for egg in eggs:' : 'for cup in cups:' } : undefined
  }],
  [/^SyntaxError$/, /./, 'bare-word', k => plainWords(k)],
""")
# type stands in front
sub("""    const tool = /\\b(range|len|int|str|float|input|sorted|sum|max|min)\\s+(?!(?:and|or|not|in|is|if|else|for)\\b)["'\\w[]/.exec(noText(k.row))?.[1]
""", """    const tool = /\\b(range|len|int|str|float|input|sorted|sum|max|min|type)\\s+(?!(?:and|or|not|in|is|if|else|for)\\b)["'\\w[]/.exec(noText(k.row))?.[1]
""")
sub("""fix: tool === 'range' ? 'for n in range(5):' : tool === 'sum' ? 'sum(prices)' : 'len("lamp")   # 4' } : undefined
  }],
""", """fix: tool === 'range' ? 'for n in range(5):' : tool === 'sum' ? 'sum(prices)' : tool === 'type' ? 'print(type(7))' : 'len("lamp")   # 4' } : undefined
  }],
  [/^SyntaxError$/, /invalid syntax|expected ':'/, 'mirror-wing', k => {
    const [, what, tool] = /(?<![\\w.])([A-Za-z_]\\w*)\\s+(type|len|sum|max|min|str|int)\\b(?!\\s*[(\\w])/.exec(noText(k.row)) ?? []
    return tool && what && !WORD.test(what) && what !== 'print' && !setOn(k, tool).length ? { say: `${k.L} has \\`${tool}\\` behind \\`${what}\\`. It stands in front, and what it works on comes right behind it, in \\`( )\\`.`, more: ['First the tool, then `(`, then what it works on, then `)`.'], fix: tool === 'type' ? 'print(type(7))' : tool === 'len' ? 'print(len("lamp"))' : `print(${tool}(cups))` } : undefined
  }],
""")
sub("""if (word === 'else' && /^\\s*else\\s+[^\\s:#]/.test(k.row)) return { species: 'second-question', say: `${k.L} asks something after \\`else\\`. \\`else\\` takes everything that is left and asks nothing.`, more: 'A question of its own needs `elif`.', fix: 'elif n < 10:' }
""", """if (word === 'else' && /^\\s*else\\s+[^\\s:#]/.test(k.row)) return { species: 'second-question', say: `${k.L} asks something after \\`else\\`. \\`else\\` takes everything that is left and asks nothing.`, ...(/\\belif\\b/.test(noText(k.answer)) && !k.rows.some(r => /^\\s*elif\\b/.test(r)) ? { more: 'A question of its own needs `elif`.', fix: 'elif n < 10:' } : { more: 'So that line is only the word and its `:`, nothing in between.', fix: 'else:' }) }
""")
sub("""{ say: `${k.L} compares with \\`is\\`. That asks if two things are one and the same, not if they are equal.`, more: '`==` asks if two values are equal.', fix: 'if n == 5:' }""",
    """{ say: `${k.L} asks with the word \\`is\\`. I have a mark for that question, \\`==\\`.`, more: 'It asks if both sides are the same.', fix: /^\\s*(?:if|elif|while)\\b/.test(k.row) ? 'if n == 5:' : 'print(n == 5)' }""")
# the left edge
sub("""  [/^IndentationError$/, /unindent does not match/, 'leaning-line', k => ({ say: `${k.L} starts ${k.indent(k.line)} spaces in. The lines above it start at ${(k.d.expected ?? '0').replaceAll(' or ', ', ').replace(/, (\\d+)$/, ' or $1')}.`, more: 'Lines that belong together start in exactly the same column.' })],
""", """  [/^IndentationError$/, /unindent does not match/, 'leaning-line', k => {
    const at = k.indent(k.line), word = tick(/^\\W*\\w*/.exec(k.row.trim())![0]), flat = (r: string): string => r.replace(/\\s+/g, ''), home = k.answer.split('\\n').find(r => flat(r) === flat(k.row)), to = home === undefined ? undefined : indentOf(home)
    // where such a line stands in a program that works: the last line above that begins there
    const over = to === undefined || to === at ? 0 : k.rows.slice(0, k.line - 1).findLastIndex(r => r.trim() && indentOf(r) === to) + 1
    return { say: `${k.L} starts ${spaces(at)}. The lines above it start at ${(k.d.expected ?? '0').replaceAll(' or ', ', ').replace(/, (\\d+)$/, ' or $1')}.`, more: [
      over > 0 && `Go in front of ${word} and press ${to! < at ? '`Backspace`' : 'the space bar'} until it stands right under the first letter of line ${over}.`, 'Lines that belong together start in exactly the same column.'] }
  }],
""")
sub("""const FURTHER = 'The lines that belong to it start 4 spaces further in.'
""", """const FURTHER = 'The lines that belong to it start 4 spaces further in.'
const spaces = (n: number): string => (n ? `${n} space${n === 1 ? '' : 's'} in` : 'at the edge')
""")

# --- two things with nothing between them
sub("""const touching = (k: Look, code: string): Told => {
  // where the way asks something, a comma would only hide what is missing
  const right = noText(k.answer), asks = /[<>]|[=!]=/.test(right) && !right.includes(',')
""", """const touching = (k: Look, code: string): Told => {
  // where the way asks something, a comma would only hide what is missing
  const right = noText(k.answer), asks = /[<>]|[=!]=/.test(right) && !right.includes(',')
  const [, a, b] = [...noText(k.row).matchAll(/(?<![\\w.])(?=([A-Za-z_]\\w*|\\d+(?:\\.\\d+)?)\\s+([A-Za-z_]\\w*|\\d+(?:\\.\\d+)?)(?![\\w(]))/g)].find(m => !WORD.test(m[1]!) && !WORD.test(m[2]!) && m[1] !== 'print') ?? []
  const join = a && b ? JOINED[joint(k.answer, a, b) ?? ''] ?? (joint(k.answer, a, '\\\\w+') === '[' ? JOINED['['] : undefined) : undefined
  if (a && b && join) return { say: `On line ${k.line} \\`${a}\\` and \\`${b}\\` stand side by side, and nothing says what to do with them.`, more: join.more, fix: join.fix }
""")
# questions and sums said out loud are no words for the sign
sub("""k.known.includes(w) || SPOKEN[w] || (BUILTIN.test(w) && w !== 'id')) || !/[A-Za-z]""", """k.known.includes(w) || SPOKEN[w] || MINE[w] || (BUILTIN.test(w) && w !== 'id')) || /\\s-\\s/.test(inside) || !/[A-Za-z]""")
sub("""  const all = strangers(k), word = all.find(w => SPOKEN[w]) ?? all[0],""", """  const all = strangers(k), word = all.find(w => MINE[w]) ?? all.find(w => SPOKEN[w]) ?? all[0],""")
sub("""  const put = !!first && (k.known.includes(first)""", """  if (MINE[word]) return { ...here, say: `${k.L} says \\`${word}\\`, and I do not know that word.`, more: MINE[word]!.more, fix: MINE[word]!.fix }
  if (word === 'between' || (/^(?:to|until|till)$/.test(word) && !/^\\s*for\\b/.test(k.row))) return { ...here, say: `${k.L} says \\`${word}\\`, and I do not know that word.`, more: ['Ask two questions, one for each end, and put `and` in the middle.', 'Ask two questions, one for each end.'], fix: 'print(n > 2 and n < 9)' }
  const put = !!first && (k.known.includes(first)""")
sub("""    word === 'between' && 'Ask two questions, one for each end, and put `and` in the middle.',
""", "")
sub("""  if (!a || [a, b].some(w => WORD.test(w) || w === 'x' || w in SPOKEN)) return undefined
  return {""", """  if (!a || [a, b].some(w => WORD.test(w) || w === 'x' || w in SPOKEN || w in MINE)) return undefined
  const join = JOINED[joint(k.answer, a, b) ?? '']
  if (join) return { say: `On line ${k.line} \\`${a}\\` and \\`${b}\\` stand side by side, and nothing says what to do with them.`, more: join.more, fix: join.fix }
  return {""")

# --- side by side: the comma, also with brackets round both
sub("""export function sideBySide(rows: string[]): number {
  return rows.findIndex(r => { let t = noText(r), was = '';""", """export function sideBySide(rows: string[]): number {
  return rows.findIndex(r => { let t = noText(r).replace(/^(\\s*return)\\s*\\(([^()]*)\\)\\s*$/, '$1 $2'), was = '';""")
sub("""export const SIDE_BY_SIDE = 'A comma does not add. To add the two up, put a `+` between them.'
""", """export const SIDE_BY_SIDE = 'A comma does not add. To add the two up, put a `+` between them.'
/** The same for a job that wants another sign between those two. */
export function insteadOfComma(row: string, answer: string): { more: string; fix: string } {
  const [, a = '', b = ''] = /([A-Za-z_]\\w*)\\s*,\\s*([A-Za-z_]\\w*)/.exec(noText(row)) ?? [], sign = a && b ? joint(answer, a, b) ?? joint(answer, b, a) : undefined
  return sign === '*' ? { more: 'A comma only keeps them both. For times, a `*` stands between them.', fix: 'total = cups * 2' } : sign === '-' ? { more: 'A comma only keeps them both. To take one away from the other, a `-` stands between them.', fix: 'left = cups - 2' } : { more: SIDE_BY_SIDE, fix: 'total = total + 5' }
}
""")

# --- kinds that do not mix
sub("""    if (/^sum\\s*\\(/.test(k.piece)) return { say: `\\`sum()\\` on line ${k.line} starts at \\`0\\` and adds the things one by one. It met ${kind(right)}, and \\`+\\` cannot mix those.`, more: text ?""", """    // The job is to find out what is what, and then nothing has to be turned into anything.
    const mixed = text && /\\btype\\s*\\(/.test(noText(k.answer)) && !k.rows.some(r => /\\btype\\s*\\(/.test(noText(r))) && 'Ask first what kind it is. Only the numbers get added.'
    if (/^sum\\s*\\(/.test(k.piece)) return { say: `\\`sum()\\` on line ${k.line} starts at \\`0\\` and adds the things one by one. It met ${kind(right)}, and \\`+\\` cannot mix those.`, more: mixed ? mixed : text ?""")
sub("""...(text && { fix: 'sum(int(n) for n in ["3", "4"])' }) }
""", """...(mixed ? { fix: 'if type(cup) == str:' } : text && { fix: 'sum(int(n) for n in ["3", "4"])' }) }
""")
sub("""more: [dressed(k), '`str()` turns a number into text, and `int()` turns digits into a number.', /^\\s*print""", """more: [dressed(k), mixed, '`str()` turns a number into text, and `int()` turns digits into a number.', /^\\s*print""")
sub("""...(!dressed(k) && { fix: '"Coins: " + str(5)' }) }
""", """...(!dressed(k) && { fix: mixed ? 'if type(cup) == str:' : '"Coins: " + str(5)' }) }
""")
sub("""    if (text) return { species: 'paper-number', say: [`${k.L} works out ${worked(k)}. ${what}, and \\`${op}\\` needs numbers.`, `${k.L} uses \\`${op}\\` on a text. It needs numbers.`], more: [dressed(k),""", """    // `shirts[peg] - 1` where the one before it was meant: the sum belongs to the place
    const [, row1, step] = /\\b([A-Za-z_]\\w*)\\[[^\\]]+\\]\\s*([-+])\\s*\\d+/.exec(noText(k.row)) ?? []
    if (text && row1 && step && new RegExp(`\\\\b${row1}\\\\[[^\\\\]]*\\\\${step}\\\\s*\\\\d+\\\\s*\\\\]`).test(noText(k.answer))) return { species: 'shuffler', say: [`${k.L} works out ${worked(k)}. ${what}, and \\`${op}\\` needs numbers.`, `${k.L} uses \\`${op}\\` on a text. It needs numbers.`], more: `The \\`${step}\\` belongs to the place, so it stands inside of the \\`[ ]\\`.`, fix: `print(cups[n ${step} 1])` }
    if (text) return { species: 'paper-number', say: [`${k.L} works out ${worked(k)}. ${what}, and \\`${op}\\` needs numbers.`, `${k.L} uses \\`${op}\\` on a text. It needs numbers.`], more: [dressed(k),""")
sub("""'Digits in quotes are text. Without the quotes they are a number.'] : 'Two values can be put in order only when they are of one kind.' }
""", """'Digits in quotes are text. Without the quotes they are a number.'] : [[k.m[2], k.m[3]].includes('list') && /^\\s*for\\b/m.test(k.answer) && 'A `for` takes them out one by one. Then you can ask about each of them.', 'Two values can be put in order only when they are of one kind.'] }
""")

# --- places
sub("""more: 'Without the quotes, a name gives its value.', fix: name === 'age' ? 'print(size > 5)' : 'print(age > 5)' } : undefined""",
    """more: 'Without the quotes, a name gives its value.', fix: new RegExp(`\\\\[\\\\s*["']${name}["']`).test(k.row) ? 'print(cups[n])' : new RegExp(`\\\\brange\\\\(.*["']${name}["']`).test(k.row) ? 'range(3, end)' : name === 'age' ? 'print(size > 5)' : 'print(age > 5)' } : undefined""")
sub("""more: 'Texts, lists and tuples have places. Dictionaries have keys.' })],
""", """more: [turnedRound(k) && 'First comes the row. Which one you take out of it stands behind it, in `[ ]`.', 'Texts, lists and tuples have places. Dictionaries have keys.'], ...(turnedRound(k) && { fix: 'print(cups[2])' }) })],
""")
sub("""    if (k.m[2] === 'str' && asked && /^['"]\\d+['"]$/.test(asked)) return { species: 'paper-number',""", """    const named = k.m[2] === 'str' ? nameInQuotes(k) : undefined, inside = /\\b([A-Za-z_]\\w*)\\[\\s*([A-Za-z_]\\w*)\\s*\\]/.exec(noText(k.row))
    if (named) return named
    if (k.m[2] === 'str' && inside && new RegExp(`\\\\b${inside[2]}\\\\s+in\\\\s+${inside[1]}\\\\b`).test(noText(k.answer))) return { say: [`${k.L} asks the ${row} for place ${asked ? tick(short(asked)) : kind(k.m[2])}. That is ${kind(k.m[2])}, and places are whole numbers.`, `${k.L} asks for a place with ${kind(k.m[2])}. Places are whole numbers.`], more: ['To ask if something is in a row, put `in` between the two.', 'Only a number can stand there.'], fix: 'print("tea" in cups)' }
    if (k.m[2] === 'str' && asked && /^['"]\\d+['"]$/.test(asked)) return { species: 'paper-number',""")
sub("""    const fn = /(\\w+)\\s*\\(/.exec(k.piece)?.[1] ?? 'range', value = k.parts.find((_, i) => i > 0)
""", """    const fn = /(\\w+)\\s*\\(/.exec(k.piece)?.[1] ?? 'range', is = { str: /^['"]/, float: /^-?\\d*\\.\\d/, list: /^\\[/ }[k.m[1]!], value = k.parts.find((v, i) => i > 0 && is?.test(v)) ?? k.parts.find((_, i) => i > 0), named = k.m[1] === 'str' ? nameInQuotes(k) : undefined
    if (named) return named
""")
sub("""    if (length === '0') return { say: `${k.L} asks for place""", """    // `rings[0] + rings[1] + rings[2]`, on a night with one ring
    const typed = /^\\s*for\\b/m.test(k.answer) && !k.rows.some(r => /^\\s*(?:for|while)\\b/.test(r)) && (noText(k.rows.join('\\n')).match(/\\w\\[\\s*\\d+\\s*\\]/g)?.length ?? 0) > 1 && 'A `for` takes them all, however many there are tonight.'
    if (typed && index && length && length !== '0') return { say: `${k.L} asks for place \\`${index}\\`. Tonight the ${what} has only ${length} ${things}${length === '1' ? '' : 's'}.`, more: [typed], fix: 'for cup in cups:' }
    if (length === '0') return { say: `${k.L} asks for place""")
# --- tools that stand in front
sub("""  length: '`len()` counts the things in a list or the letters in a text.', len:""", """  type: '`type` stands in front, and what it looks at right behind it, in `( )`.', length: '`len()` counts the things in a list or the letters in a text.', len:""")
sub("""    return { say: `${k.L} asks ${kind(type)} for \\`.${tool}${call}\\`. ${tall(kind(type))} has no such tool.""", """    // `shirts.peg`: a dot where the place goes in brackets
    if (k.known.includes(tool) && new RegExp(`\\\\w\\\\[\\\\s*${tool}\\\\b`).test(noText(k.answer))) return { species: 'crossed-sign', say: `${k.L} asks ${kind(type)} for \\`.${tool}\\`. ${tall(kind(type))} has no such tool.`, more: JOINED['[']!.more, fix: JOINED['[']!.fix }
    return { say: `${k.L} asks ${kind(type)} for \\`.${tool}${call}\\`. ${tall(kind(type))} has no such tool.""")
sub("""more: FOREIGN[tool] ?? 'Say what kind of value stands in front of the dot, and look at the line it came from.' }
""", """more: FOREIGN[tool] ?? 'Say what kind of value stands in front of the dot, and look at the line it came from.', ...(tool === 'type' && { fix: 'print(type(7))' }) }
""")
sub("""/** `"weight" <= 20`: the quotes stand round""", """/** `peg[shirts]` where `shirts[peg]` was meant. */
function turnedRound(k: Look): boolean {
  const [, a, b] = /\\b([A-Za-z_]\\w*)\\[\\s*([A-Za-z_]\\w*)/.exec(noText(k.row)) ?? []
  return !!a && !!b && new RegExp(`\\\\b${b}\\\\[\\\\s*${a}\\\\b`).test(noText(k.answer))
}
/** `"weight" <= 20`: the quotes stand round""")
# an `else:` with nothing under it, and the job has none
sub("""more: `Below \\`${word}\\` stands at least one line. ${FURTHER}`, ...form(word) }""",
    """...(word === 'else' && !/^\\s*else\\b/m.test(k.answer) ? { more: ['When nothing happens on that road, it needs no line at all. Take the `else:` out.'] } : { more: `Below \\`${word}\\` stands at least one line. ${FURTHER}`, ...form(word) }) }""")
# the job is a function, and there is no function yet
sub("""    const name = k.m[1]!, mine = MINE[name]
""", """    const name = k.m[1]!, mine = MINE[name], [, does = '', takes = ''] = /^def\\s+(\\w+)\\s*\\(([^)]*)\\)/m.exec(k.answer) ?? []
    if (does && takes.split(/[\\s,]+/).includes(name) && !k.rows.some(r => /^\\s*def\\b/.test(r))) return { species: 'wrong-room', say: `${k.L} says \\`${name}\\`, and that only comes in when somebody calls \\`${does}\\`. There is no \\`def\\` yet.`, more: 'The first line says `def`, then its name, then in `( )` what comes in.', fix: 'def twice(n):\\n    return n * 2' }
""")
sub("""more: [`\\`${word}\\` starts in the same column as the line it belongs to. ${other.at < at ? '`Backspace` at its start takes it back' : 'Four spaces at its start push it in'}.`, `\\`${word}\\` starts in the same column as the line it belongs to.`] }""", """more: [`Go in front of \\`${word}\\` and press ${other.at < at ? '`Backspace`' : 'the space bar'} until it stands right under the ${head(other)}.`, `\\`${word}\\` stands right under the line it belongs to.`] }""")
open(p, 'w').write(s)
print('python-errors ok')
