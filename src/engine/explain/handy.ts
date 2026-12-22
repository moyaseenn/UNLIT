/**
 * What people write when they know a tool, and its name or its marks aren't quite right yet: `print("tea", "milk"), sep="/"`,
 * `sep=/`, `stop` for `break`, `read()` for `input()`, `def tea(cups, spoons == 2)`. A row here speaks only when the
 * job wants exactly that tool, so nobody hears about one they never met. All of them come before the rows of
 * python-errors.ts, which say what the error itself is.
 */
import type { Row } from './python-errors'
import { short, tick } from './say'

/** a row without what stands in its quotes and in its notes, every other letter in its old place */
const bare = (row: string): string => row.replace(/(["'])(?:\\.|(?!\1).)*\1/g, m => m[0] + '_'.repeat(m.length - 2) + m[0]).replace(/#.*/, '')
const wants = (answer: string, code: RegExp): boolean => code.test(answer)
const TEXT = 'A mark you want to see is text, and text needs its quotes.'
const PARTS = { sep: 'print("tea", "milk", sep="-")', end: 'print("tea", end="!")' } as const
const USUAL = /^\s*def\s+\w+\s*\([^)]*[^=!<>]=(?!=)/m
/** words for leaving a loop, and for going on with the next one */
const LEAVE = /^(?:stop|exit|quit|leave|out|end|finish|done|halt)$/i, NEXT = /^(?:skip|next|jump|ignore|goon|go_on)$/i
const SAME: Record<string, string> = {
  read: 'input', ask: 'input', get: 'input', readline: 'input', question: 'input', show: 'print', say: 'print', write: 'print', output: 'print', echo: 'print', length: 'len', size: 'len', number: 'int', integer: 'int',
  string: 'str', text: 'str', decimal: 'float', add: 'sum', total: 'sum', biggest: 'max', largest: 'max', highest: 'max', smallest: 'min', lowest: 'min', sort: 'sorted', absolute: 'abs',
}
const ERASE = /^(?:sep\w+|between|divider|join\w*|space)$/i, AFTER = /^(?:end\w+|last|finish|after|stop)$/i

export const HANDY: Row[] = [
  // ---- what belongs to a print
  [/^SyntaxError$/, /./, 'wrong-room', k => {
    const how = /^\s*print\s*\(.*\)\s*,?\s*(sep|end)\s*=/.exec(bare(k.row))?.[1] as 'sep' | 'end' | undefined
    return how ? { span: undefined, say: `${k.L} has \`${how}=\` behind the last \`)\`. That is outside, so \`print\` never hears of it.`, more: `\`${how}=\` goes in as the last thing, with a comma in front.`, fix: PARTS[how] } : undefined
  }],
  [/^SyntaxError$/, /./, 'bare-word', k => {
    const [, how, mark] = /\b(sep|end)\s*=\s*([^\s\w"'()[\]{}]{1,3})\s*[,)]/.exec(bare(k.row)) ?? []
    return how && mark ? { span: undefined, say: `${k.L} says \`${how}=${mark}\`, and there are no quotes around the \`${mark}\`.`, more: TEXT, fix: PARTS[how as 'sep' | 'end'] } : undefined
  }],
  [/^TypeError$/, /^print\(\) got an unexpected keyword argument '(\w+)'/, 'nearly', k => {
    const word = k.m[1]!, how = ERASE.test(word) ? 'sep' : AFTER.test(word) ? 'end' : undefined
    return how && wants(k.answer, new RegExp(`\\b${how}\\s*=`)) ? { say: `${k.L} says \`${word}=\`. The word \`print\` knows is \`${how}\`.`, more: how === 'sep' ? 'What stands behind `sep=` comes between the parts.' : 'What stands behind `end=` comes after the last part.', fix: PARTS[how] } : undefined
  }],
  // `code + - + part`
  [/^(?:SyntaxError|TypeError)$/, /invalid syntax|bad operand type for unary/, 'bare-word', k => {
    const mark = /^\s*def\b/.test(k.row) ? undefined : /[+,(]\s*(<-|->|[-*/=:>!?]{1,3})\s*[+,)]/.exec(bare(k.row))?.[1]
    return mark ? { span: undefined, say: `${k.L} has \`${mark}\` in the middle, and no quotes around it.`, more: TEXT, fix: 'print("tea" + "-" + "milk")' } : undefined
  }],
  // `tram/start`, and the sign has a slash between two words
  [/^TypeError$/, /unsupported operand type\(s\) for (\S+): 'str' and 'str'/, 'bare-word', k => {
    const mark = k.m[1]!, plain = mark.replace(/[/*+\-%]/g, '\\$&')
    if (!wants(k.answer, new RegExp(`(["'])[^"'\\n]*${plain}[^"'\\n]*\\1`))) return undefined
    return { say: `${k.L} has \`${mark}\` between two texts. I take that for a sum, and words cannot do sums.`, more: /\bsep\s*=/.test(k.answer) ? 'Put commas between them. What stands behind `sep=` comes between the parts.' : 'To see it on the sign it needs quotes, and a `+` on each side.', fix: /\bsep\s*=/.test(k.answer) ? PARTS.sep : 'print("tea" + "-" + "milk")' }
  }],

  // ---- a text with an `f` in front
  [/^SyntaxError$/, /./, 'bare-word', k => (/(?<![\w"'])f\s*\{/.test(bare(k.row)) ? { span: undefined, say: `${k.L} has an \`f\` and then a \`{\`. Between the two the quotes are missing.`, more: 'First the `f`, then a text in quotes, and the `{ }` stand inside of that text.', fix: 'print(f"Tea for {guest}")' } : undefined)],
  [/^ValueError$/, /Precision not allowed in integer format specifier/, 'cut-coin', k => {
    const rule = /:(\d*\.\d+d)\s*\}/.exec(k.row)?.[1]
    return { span: undefined, say: rule ? `${k.L} has a dot in \`:${rule}\`, and the \`d\` is for whole numbers. They have no places after the dot.` : `${k.L} wants places after the dot from a whole number. It has none.`, more: '`:03d` fills up with zeros. `:.2f` writes two places after the dot.', fix: 'f"{7:03d}"   # 007' }
  }],

  // ---- a usual value
  [/^SyntaxError$/, /without a default follows|non-default argument follows/, 'shuffler', k => ({ span: undefined, say: `${k.L} has a name with a usual value in front of one without.`, more: 'The names without a usual value come first.', fix: 'def tea(cups, spoons=2):' })],
  [/^SyntaxError$/, /./, 'crossed-sign', k => {
    if (!wants(k.answer, USUAL)) return undefined
    const [, name, , value] = /^\s*def\s+\w+\s*\([^)]*?\b([A-Za-z_]\w*)\s*(==|:|\bor\b|\bis\b)?\s*(-?\d+(?:\.\d+)?|["'][^"']*["'])\s*[,)]/.exec(k.row) ?? []
    if (name && value) return { span: undefined, say: `${k.L} wants to give \`${name}\` a usual value. That is written with one \`=\`.`, more: 'When nobody hands one over, the value behind the `=` counts.', fix: 'def tea(cups, spoons=2):' }
    const alone = /^\s*def\s+\w+\s*\([^)]*?[(,]\s*(-?\d+(?:\.\d+)?)\s*[,)]/.exec(k.row)?.[1]
    return alone ? { span: undefined, say: `${k.L} has \`${short(alone, 10)}\` between the parentheses, and no name for it.`, more: 'A usual value stands behind its name, with one `=` between them.', fix: 'def tea(cups, spoons=2):' } : undefined
  }],
  // `blend(ice == cold)` and `blend(ice cold)`
  [/^NameError$/, /name '(\w+)'/, 'crossed-sign', k => {
    const name = k.m[1]!
    return new RegExp(`[(,]\\s*${name}\\s*==\\s*[\\w"'-]`).test(bare(k.row)) && wants(k.answer, new RegExp(`[(,]\\s*${name}\\s*=(?!=)`)) ? { span: undefined, say: `${k.L} asks with \`==\` in there. To hand something over by its name, use one \`=\`.`, more: 'Left of the `=` stands the name it has in there, right of it stands your value.', fix: name === 'cups' ? 'tea(milk=2)' : 'tea(cups=3)' } : undefined
  }],
  [/^SyntaxError$/, /./, 'lone-equals', k => {
    const [, name, value] = /\w\([^()]*?(?<![\w.])([A-Za-z_]\w*)\s+([A-Za-z_]\w*|\d+)\s*[,)]/.exec(bare(k.row)) ?? []
    return name && value && !/^(?:not|in|is|and|or|if|else|for)$/.test(name) && wants(k.answer, new RegExp(`[(,]\\s*${name}\\s*=(?!=)`)) ? { span: undefined, say: `On line ${k.line} two things stand side by side with nothing between them, \`${name} ${value}\`.`, more: 'To hand something over by its name, put one `=` between the two.', fix: name === 'cups' ? 'tea(milk=2)' : 'tea(cups=3)' } : undefined
  }],
  // `return photo = wall`
  [/^SyntaxError$/, /./, 'lone-equals', k => (/^\s*return\s+[\w.]+\s*=(?![=!])/.test(bare(k.row)) && wants(k.answer, /^\s*return\b.*[=!]=/m)
    ? { span: undefined, say: `${k.L} asks with one \`=\`. One \`=\` saves a value, it asks nothing.`, more: /^\s*return\b.*!=/m.test(k.answer) ? '`==` asks if both are the same, and `!=` asks if they are different.' : 'Two of them, `==`, ask if both sides are the same.', fix: 'return n == 5' } : undefined)],

  // ---- the right tool under another name
  [/^(?:NameError|SystemExit)$/, /./, 'nearly', k => {
    const word = /^\s*([A-Za-z_]\w*)\s*(?:\(\s*\))?\s*$/.exec(bare(k.row))?.[1] ?? '', tool = LEAVE.test(word) ? 'break' : NEXT.test(word) ? 'continue' : ''
    return tool && wants(k.answer, new RegExp(`\\b${tool}\\b`)) ? { say: `${k.L} says \`${word}\`. The word I know for that is \`${tool}\`.`, more: tool === 'break' ? '`break` leaves the loop. It stands alone on its line.' : '`continue` goes on with the next one. It stands alone on its line.' } : undefined
  }],
  // `append(hole)`: whose list?
  [/^NameError$/, /name '(append|insert|remove|pop|sort|copy|upper|lower|title|strip|split|join|replace|startswith|endswith|get|items|keys|values)'/, 'wrong-handle', k => {
    const tool = k.m[1]!
    if (!k.rest.trimStart().startsWith('(') || SAME[tool] && wants(k.answer, new RegExp(`\\b${SAME[tool]}\\(`)) || !wants(k.answer, new RegExp(`\\.${tool}\\(`))) return undefined
    const list = /^(?:append|insert|remove|pop|sort|copy)$/.test(tool)
    return { say: `${k.L} says \`${tool}()\` with nothing in front. That tool belongs to ${list ? 'a list' : /^(?:get|items|keys|values)$/.test(tool) ? 'a dictionary' : 'a text'}, and I do not know which one.`, more: 'First its name, then a dot, then the tool.', fix: list ? 'guests.append("Bo")' : /^(?:get|items|keys|values)$/.test(tool) ? 'ages.items()' : 'word.upper()' }
  }],
  [/^NameError$/, /name '(\w+)'/, 'nearly', k => {
    const word = k.m[1]!, tool = SAME[word.toLowerCase()]
    return tool && k.rest.trimStart().startsWith('(') && wants(k.answer, new RegExp(`\\b${tool}\\(`)) ? { say: `${k.L} says \`${word}()\`. The word I know for that is \`${tool}()\`.`, more: 'A tool only comes when it is called by its own name.' } : undefined
  }],

  // ---- input
  [/^(?:NameError|UnboundLocalError)$/, /(?:name|variable) '(\w+)'/, 'dropped-result', k => {
    const name = k.m[1]!, inside = new RegExp(`\\binput\\(\\s*${name}\\s*\\)`).test(k.row), kept = /^\s*\w+\s*=/.test(k.row), lost = k.rows.findIndex((r, i) => i < k.line && /^\s*input\s*\(.*\)\s*$/.test(bare(r)))
    if (!inside && lost < 0) return undefined
    const line = inside ? k.line : lost + 1, fix = name === 'guest' ? 'town = input()' : 'guest = input()'
    return { line, span: undefined, fix, say: inside ? `${k.L} has \`${name}\` between the parentheses of \`input\`, and nothing is in there yet.` : `Line ${line} asks, and nobody keeps the answer.`, more: inside && kept ? 'What was typed comes out in front. Between the parentheses nothing has to stand.' : 'What `input()` brings back is saved with a name and a `=` in front.' }
  }],
  [/^TypeError$/, /'str'|\bstr\b/, 'paper-number', k => {
    const at = k.rows.findIndex(r => /\binput\s*\(\s*(?:int|float)\s*\(/.test(bare(r))), tool = at < 0 ? undefined : /\binput\s*\(\s*(int|float)/.exec(k.rows[at]!)?.[1]
    return tool ? { line: at + 1, span: undefined, say: `Line ${at + 1} has \`${tool}()\` inside of \`input()\`. So what comes in stays a text.`, more: `\`${tool}( )\` goes around the whole \`input()\`.`, fix: `cups = ${tool}(input())` } : undefined
  }],

  // `(left, right) / 2`
  [/^TypeError$/, /unsupported operand type\(s\) for \S+: '(?:tuple|int|float)' and '(?:tuple|int|float)'/, 'crossed-sign', k => {
    const [, a, b] = /(?<![\w\])])\(\s*([A-Za-z_]\w*)\s*,\s*([A-Za-z_]\w*)\s*\)\s*(?:\/\/?|[-+*%])/.exec(bare(k.row)) ?? []
    return a && b ? { span: undefined, say: `${k.L} has a comma between ${tick(a)} and ${tick(b)}. That keeps them side by side, as two.`, more: 'To add the two up, put a `+` between them.', fix: a === 'tea' ? '(3 + 5) / 2' : '(tea + milk) / 2' } : undefined
  }],
]
