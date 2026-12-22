/**
 * What people do in their first ten houses, each with its own words. These rules
 * look at the program as well as at what came out, because the reason stands in
 * the program: a word in quotes, a number typed for tonight, half a question.
 * All of them are about Python, and about jobs that light a sign.
 */
import { finding, firstRow, isNumber, needs, noText, texts, type Look, type Rule } from './look'
import { printed, rowsOf, short, tick } from './say'

const TEXT = /(?<![\w}])(["'])((?:\\.|(?!\1)[^\\])*)\1/g
const signs = (k: Look): boolean => k.c.lang === 'python' && !k.c.value
const rows = (k: Look): string[] => rowsOf(k.c.code)
const uses = (row: string, name: string): boolean => new RegExp(`(?<![\\w.])${name}(?!\\w)`).test(row)
/** the names of the program that have a value: what hangs there tonight, and what a line puts there */
const known = (k: Look): string[] => [...new Set([...k.given.map(g => g.name), ...rows(k).flatMap(r => /^\s*([A-Za-z_]\w*)\s*(?:[-+*/%]|\/\/)?=(?!=)/.exec(r)?.[1] ?? [])])]
const and = (names: string[]): string => (names.length < 2 ? names.map(tick).join('') : `${names.slice(0, -1).map(tick).join(', ')} and ${tick(names.at(-1)!)}`)

/** `bag and box <= 20`, read out loud, is a sum. For the program it's a question about the box. And `bag <= 20 and box <= 20` asks about each of them alone. */
export const andAdds: Rule = k => {
  if (k.c.lang !== 'python') return undefined
  const add = ['Two numbers together need a `+` between them.', 'The two belong together with a `+` between them.'], fix = 'print(tea + milk < 9)'
  const summed = (a: string, b: string): boolean => new RegExp(`\\b(?:${a}\\s*\\+\\s*${b}|${b}\\s*\\+\\s*${a})\\b`).test(k.c.answer ?? '')
  for (const [i, row] of rows(k).entries()) {
    const [, one, mark, limit, two_] = /(?<![\w.])([A-Za-z_]\w*)\s*(<=|>=|<|>)\s*(\d+)\s+and\s+([A-Za-z_]\w*)\s*\2\s*\3(?![\w.])/.exec(noText(row)) ?? []
    const num = (name?: string): number => Number(k.given.find(g => g.name === name)?.text ?? NaN), both = num(one) + num(two_)
    if (one && two_ && mark && limit && !Number.isNaN(both) && summed(one, two_)) return finding(k, 'crossed-sign', `Line ${i + 1} asks about \`${one}\` alone, and then about \`${two_}\` alone. Together they are \`${both}\`.`, add, { line: i + 1, fix })
    const [, a, word, b] = /(?:^|\(|=|\b(?:and|or|if|elif|while|return))\s*([A-Za-z_]\w*)\s+(and|or)\s+([A-Za-z_]\w*)\s*(?:<=|>=|<|>|==|!=)/.exec(noText(row)) ?? []
    const value = (name?: string): string | undefined => k.given.find(g => g.name === name)?.text, two = value(b)
    if (!a || !b || !two || !isNumber(value(a) ?? '') || !isNumber(two) || !summed(a, b)) continue
    return finding(k, 'crossed-sign', `\`${word}\` never adds. Line ${i + 1} only asks about \`${b}\`, and that is \`${two}\` tonight.`, add, { line: i + 1, fix })
  }
  return undefined
}

/** `print("now left")`, `bags = "guests + spare"`: a name between the quotes, together with other things. */
export const within: Rule = k => {
  if (!signs(k)) return undefined
  const names = known(k)
  for (const [i, row] of rows(k).entries()) {
    if (!k.walk.ran.has(i + 1) || /\bf["']/.test(row)) continue
    for (const [, , text = ''] of row.matchAll(TEXT)) {
      if (/\{\s*[\w"']/.test(text)) continue // (the missing `f` is the thing to say about those)
      // The word on the sign can be the name itself, `print("bags", bags)`, and a sentence can have it by chance.
      const name = names.find(n => text !== n && uses(text, n)), alone = text.trim().split(/\s+/).length < 5
      if (!name || !alone || k.want.includes(text) || k.c.report.checks.some(n => n.wantText.includes(text))) continue
      return finding(k, 'name-tag', [`Line ${i + 1} has ${tick(short(text, 24))} between the quotes. So I say the words, and look nothing up.`, `Line ${i + 1} has \`${name}\` between the quotes. So I say the word, not its value.`], ['Quotes mean say exactly this. What has a value stands outside of them.', 'Quotes mean say exactly this.'], { line: i + 1 })
    }
  }
  return undefined
}

/** `print(passenger, "SAILS ON", boat)` where every one of them has a line of its own. */
export const separate: Rule = k => {
  if (!signs(k) || k.g.length !== 1 || k.w.length < 2 || k.g[0] !== k.w.join(' ')) return undefined
  return finding(k, 'folded-line', `${k.came(0)} all of it on one line. The sign has ${k.w.length} lines.`, 'One `print` makes one line. A new line needs a `print` of its own.', { row: 0 })
}

/** Every night is the same, because no line asks for anything that changes. */
export const nothingUsed: Rule = k => {
  if (!signs(k) || !k.given.length || !k.got) return undefined
  const code = rows(k).map(noText), names = k.given.map(g => g.name), left = names.filter(n => !code.some(r => uses(r.replace(new RegExp(`^\\s*${n}\\s*=(?!=)`), ''), n)))
  const all = k.c.report.checks.filter(n => !n.error)
  if (left.length !== names.length || all.length < 2 || all.some(n => n.gotText !== all[0]!.gotText)) return undefined
  // The values of the first night, typed in by hand.
  const line = code.findIndex(r => k.c.task.checks[0]?.setup?.split('\n').some(s => { const v = /=\s*(-?\d+(?:\.\d+)?)\s*$/.exec(s)?.[1]; return v && uses(r, v) })) + 1
  const some = left.slice(0, 2), they = some.length > 1 ? `${and(some)} change` : `${and(some)} changes`
  return finding(k, 'frozen-answer', [line > 0 && `The numbers on line ${line} are typed in. ${they} every night, and no line uses ${some.length > 1 ? 'them' : 'it'}.`, `No line uses ${some.length > 1 ? some.map(tick).join(' or ') : and(some)}. So the sign says the same every night.`],
    ['Write the name in that place. Then I look up what hangs there tonight.'], { line: line || k.line(Math.max(0, firstRow(k))) || 1 })
}

/** `for n in rings: print(n)` where the sign has the sum of all of them. */
export const each: Rule = k => {
  if (!signs(k) || k.w.length !== 1 || !isNumber(k.w[0]!) || k.g.length < 2 || !k.g.every(isNumber)) return undefined
  const row = k.given.find(g => g.text.replace(/[[\]\s]/g, '') === k.g.join(',')), sum = k.g.reduce((s, x) => s + Number(x), 0)
  return row && sum === Number(k.w[0]) ? finding(k, 'paper-echo', `${k.came(0)} every number of \`${row.name}\` on its own. The sign needs one number, all of them together.`, ['Begin with `0` above the loop. In every round, add one of them to it.', 'Add them up first, and show what comes out.'], { row: 0 }) : undefined
}

/** `if nap:` where the hour has to be the same as `nap`: a number alone counts as a yes. */
export const noQuestion: Rule = k => {
  if (!signs(k)) return undefined
  for (const [i, row] of rows(k).entries()) {
    const name = /^\s*(?:if|elif)\s+([A-Za-z_]\w*)\s*:/.exec(row)?.[1], value = k.given.find(g => g.name === name)?.text
    if (!name || !value || !k.walk.ran.has(i + 1) || !isNumber(value) || Number(value) === 0 || new RegExp(`\\b(?:if|elif)\\s+${name}\\s*:`).test(k.c.answer ?? '')) continue
    return finding(k, 'wrong-hinge', `Line ${i + 1} only says \`${name}\`, and that is \`${value}\` tonight. A number alone always counts as a yes.`, ['A question has two sides, with a mark like `==` or `>` between them.', 'A question has two sides, with a mark like `>` between them.', 'A question has two sides, with a sign between them that asks.'], { line: i + 1 })
  }
  return undefined
}

/** `shirts[1:3]`: right for a row of four, and tonight there are three. */
export const typedPlace: Rule = k => {
  const i = signs(k) ? firstRow(k) : -1, line = i < 0 ? undefined : k.line(i), row = line ? noText(rows(k)[line - 1] ?? '') : ''
  const [, name = '', end = ''] = /([A-Za-z_]\w*)\[[^\]:]*:\s*(\d+)\s*\]/.exec(row) ?? [], text = k.given.find(g => g.name === name)?.text
  if (!text?.startsWith('[') || !k.c.report.checks[0]?.ok || k.c.bad.index < 1) return undefined
  return finding(k, 'frozen-answer', `Line ${line} stops before place \`${end}\` every night, and \`${name}\` is not always this long.`, ['Counted from the end, `-1` is the last place, however long the row is.', '`len()` says how long it is tonight.', 'The end has to go with how long the row is.'], { line: line! })
}

/** All the questions said no, there is no `else`, and the word that was needed stands nowhere. */
export const noRoad: Rule = k => {
  const h = signs(k) && !/^\s*(?:for|while)\b/m.test(k.c.code) && !/^\s*else\s*:/m.test(k.c.code) ? k.heard() : undefined, i = k.got ? firstRow(k) : 0
  const want = k.w[k.got ? (i < 0 ? k.g.length : i) : 0], asked = h?.asks ?? []
  if (!h || !want || k.g.length > k.w.length || !asked.length || asked.some(a => a.yes) || k.c.code.includes(want) || !/\p{L}{2}/u.test(want) || /^(?:True|False|None)$/.test(want) || k.given.some(g => g.text.includes(want))) return undefined
  const last = asked.at(-1)!.stmt.line
  return finding(k, 'forgotten-corner', `${asked.length === 1 ? 'The question got a no tonight' : asked.length === 2 ? 'Both questions got a no tonight' : 'Every question got a no tonight'}, and no line is there for that. ${needs(k, printed(want))}`, ['`else` takes everything that is left.', 'Something has to stand there for a no.'], { line: last })
}

/** A word that is needed tonight, and none like it anywhere: kept for what the other rules leave. */
export const noWord: Rule = k => {
  const i = signs(k) && texts(k) ? firstRow(k) : -1, got = k.g[i] ?? '', want = k.w[i] ?? ''
  // `['Dov', 'Wen']` on the sign, and `Dov Wen` came out: two things, and not the row.
  if (i < 0 || !/^\[.*\]$/.test(want) || /^\[/.test(got) || !got || want.replace(/[[\]',]/g, '') !== got.replace(/,/g, '')) return undefined
  return finding(k, 'wrong-jar', `${k.came(i)} ${printed(got)}, one after the other. The sign shows them as one list, ${tick(short(want))}.`, ['A piece cut out of a row, like `row[1:3]`, is a list already.', 'Square brackets around them make a list.'], { row: i })
}

/** `label.lower == name.lower`: a tool behind a point does nothing until it gets its parentheses. (A thing of somebody's own may have a part called `items`, and that one needs none.) */
const UNRUNG = /\.(lower|upper|strip|title|capitalize|split|append|pop|sort|reverse|keys|values|items|copy|isdigit|clear)\b(?!\s*\()/
export const unrung: Rule = k => {
  if (k.c.lang !== 'python') return undefined
  const i = rows(k).findIndex((r, n) => k.walk.ran.has(n + 1) && UNRUNG.test(noText(r))), tool = i < 0 ? '' : UNRUNG.exec(noText(rows(k)[i]!))![1]!
  if (new RegExp(`\\.${tool}\\b(?!\\s*\\()`).test(noText(k.c.answer ?? ''))) return undefined
  return tool ? finding(k, 'silent-bell', `Line ${i + 1} says \`.${tool}\` without \`( )\` behind it, so it never does its work.`, 'Every tool like that needs its `( )`, also when nothing goes in.', { line: i + 1, fix: tool === 'upper' ? 'word = word.lower()' : 'word = word.upper()' }) : undefined
}

/** `float(left > right)`: the question comes first, and only its answer is turned into a number. */
export const asksFirst: Rule = k => {
  const i = k.c.lang === 'python' ? rows(k).findIndex((r, n) => k.walk.ran.has(n + 1) && /\b(?:int|float)\(\s*\w+\s*(?:[<>]=?|[=!]=)\s*\w+\s*\)/.test(noText(r))) : -1
  const [, tool = '', a = '', mark = '', b = ''] = i < 0 ? [] : /\b(int|float)\(\s*(\w+)\s*([<>]=?|[=!]=)\s*(\w+)\s*\)/.exec(rows(k)[i]!) ?? []
  return tool ? finding(k, 'shuffler', `Line ${i + 1} asks \`${a} ${mark} ${b}\` first, and \`${tool}\` only gets the answer, a yes or a no.`, `Each of the two needs its own \`${tool}( )\`. The mark stands between them.`, { line: i + 1, fix: `${tool}(tea) ${mark} ${tool}(milk)` }) : undefined
}

/** `row[0:-lost]` on the one night when `lost` is 0: minus nothing is the first place, and the piece is over before it began. */
export const zeroCut: Rule = k => {
  if (k.c.lang !== 'python') return undefined
  for (const [i, row] of rows(k).entries()) {
    const name = /\w\[[^[\]:]*:\s*-\s*([A-Za-z_]\w*)\s*\]/.exec(noText(row))?.[1], value = name && k.given.find(g => g.name === name)?.text
    if (!value || !k.walk.ran.has(i + 1) || Number(value) !== 0) continue
    return finding(k, 'forgotten-corner', `Line ${i + 1} stops the piece at \`-${name}\`, and tonight \`${name}\` is \`0\`. So I stop at place 0, before I took anything.`, ['Count first how many stay, with `len( )`. Then stop the piece at that number.', 'Work out first where the piece ends. Then stop it at that number.'], { line: i + 1, fix: 'end = len(days) - 1\nprint(days[0:end])' })
  }
  return undefined
}

/** `boxes = 0`, a loop, `print(boxes)`: and no line in between ever counts. */
export const neverMoved: Rule = k => {
  const all = rows(k), loop = k.c.lang === 'python' ? all.findIndex((r, i) => /^\s*(?:for|while)\b/.test(r) && k.walk.ran.has(i + 1)) : -1
  if (loop < 0) return undefined
  for (const [i, row] of all.entries()) {
    const [, shown, back] = /^\s*(?:print\(\s*([A-Za-z_]\w*)\s*\)|return\s+([A-Za-z_]\w*))\s*$/.exec(row) ?? [], name = shown ?? back
    if (!name || i < loop || !k.walk.ran.has(i + 1)) continue
    const from = all.findIndex(r => new RegExp(`^\\s*${name}\\s*=(?!=)`).test(r)), start = /=\s*(-?\d+(?:\.\d+)?)\s*$/.exec(all[from] ?? '')?.[1], wrong = k.c.value ? k.got : k.g[firstRow(k)]
    if (!start || from > loop || wrong !== start || all.some((r, j) => j !== from && new RegExp(`(?<![\\w.])${name}\\s*(?:[-+*/%]|//)?=(?!=)|\\bfor\\b.*(?<![\\w.])${name}\\b.*\\bin\\b`).test(r))) continue
    return finding(k, 'round-rider', `\`${name}\` is \`${start}\` from line ${from + 1} on. No line in the loop changes it.`, 'What grows in a loop gets its new value there, once in every round.', { line: i + 1, fix: 'coins = coins + 1' })
  }
  return undefined
}

/** `f"2 for price * 2"`: the `f` is there and the braces aren't. And `f"{boat}:05d"`: the rule for a number stands outside of them. */
export const noBraces: Rule = k => {
  if (k.c.lang !== 'python') return undefined
  const names = [...new Set([...known(k), ...[...k.c.code.matchAll(/^\s*def\s+\w+\s*\(([^)]*)\)/gm)].flatMap(m => m[1]!.match(/[A-Za-z_]\w*/g) ?? [])])], want = k.w.join('\n')
  for (const [i, row] of rows(k).entries()) {
    if (!k.walk.ran.has(i + 1)) continue
    for (const [, , text = ''] of row.matchAll(/\bf(["'])((?:\\.|(?!\1)[^\\])*)\1/g)) {
      const rule = /\}\s*(:\d*(?:\.\d+)?[dfs]?)(?![\w{])/.exec(text)?.[1], plain = text.replace(/\{[^{}]*\}/g, ' ')
      if (rule && rule.length > 1 && !want.includes(rule)) return finding(k, 'wide-gap', `Line ${i + 1} has \`${rule}\` behind the \`}\`. Out there it is only text.`, 'What says how a number is written stands inside of the `{ }`, right behind the name.', { line: i + 1, fix: 'f"{7:02d}"   # 07' })
      const name = names.find(n => uses(plain, n) && !uses(want, n))
      if (name) return finding(k, 'name-tag', `Line ${i + 1} has \`${name}\` in the text and no \`{ }\` around it. So I say the word.`, 'In a text with an `f` in front, a name gives its value only between `{` and `}`.', { line: i + 1, fix: 'f"Tea for {guest}"' })
    }
  }
  return undefined
}
