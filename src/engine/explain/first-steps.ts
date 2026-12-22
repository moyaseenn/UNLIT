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

/** `bag and box <= 20`, read out loud, is a sum. For the program it's a question about the box. */
export const andAdds: Rule = k => {
  if (k.c.lang !== 'python') return undefined
  for (const [i, row] of rows(k).entries()) {
    const [, a, word, b] = /(?:^|\(|=|\b(?:and|or|if|elif|while|return))\s*([A-Za-z_]\w*)\s+(and|or)\s+([A-Za-z_]\w*)\s*(?:<=|>=|<|>|==|!=)/.exec(noText(row)) ?? []
    const value = (name?: string): string | undefined => k.given.find(g => g.name === name)?.text, one = value(a), two = value(b)
    if (!a || !b || !one || !two || !isNumber(one) || !isNumber(two)) continue
    const sum = new RegExp(`\\b(?:${a}\\s*\\+\\s*${b}|${b}\\s*\\+\\s*${a})\\b`).test(k.c.answer ?? '')
    return sum
      ? finding(k, 'crossed-sign', `\`${word}\` never adds. Line ${i + 1} only asks about \`${b}\`, and that is \`${two}\` tonight.`, ['Two numbers together need a `+` between them.', 'The two belong together with a `+` between them.'], { line: i + 1, fix: 'print(tea + milk < 9)' })
      : finding(k, 'wrong-hinge', `Line ${i + 1} only asks about \`${b}\`. \`${a}\` stands there alone, and a number alone counts as a yes.`, [`Each side of \`${word}\` is a whole question, with a sign in it.`], { line: i + 1, fix: word === 'and' ? 'n > 2 and n < 9' : 'n < 2 or n > 9' })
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
      // The word on the sign can be the name itself, `print("bags", bags)`, and a sentence can have it by chance.
      const name = names.find(n => text !== n && uses(text, n)), alone = text.trim().split(/\s+/).length < 5
      if (!name || !alone || k.want.includes(text) || k.c.report.checks.some(n => n.wantText.includes(text))) continue
      return finding(k, 'name-tag', [`Line ${i + 1} has ${tick(short(text, 24))} between the quotes. So I say the words, and look nothing up.`, `Line ${i + 1} has \`${name}\` between the quotes. So I say the word, not its value.`], ['Quotes mean say exactly this. What has a value stands outside of them.', 'Quotes mean say exactly this.'], { line: i + 1 })
    }
  }
  return undefined
}

/** `print(left)` where the sign says `now 13`: the word in front is missing. */
export const half: Rule = k => {
  const i = signs(k) ? firstRow(k) : -1, got = k.g[i]?.trim(), want = k.w[i]
  if (!got || !want || !want.endsWith(` ${got}`)) return undefined
  const word = want.slice(0, -got.length).trim(), at = k.line(i)
  // `print("YOURS")` where it should be `NOT YOURS`: that is another answer, and no word is missing.
  if (!at || /["']/.test(rows(k)[at - 1] ?? '')) return undefined
  if (!/^\p{L}[\p{L} ]*:?$/u.test(word) || k.g.some((g, j) => j < i && g !== k.w[j])) return undefined
  return finding(k, 'folded-line', `${k.came(i)} ${printed(got)}. The sign has ${tick(word)} in front of it, on the same line.`, ['The word goes in front in its quotes, with a comma behind it.', 'The word goes in front, in its quotes.'], { row: i, fix: 'print("tea", 5)' })
}

/** `print(passenger, "SAILS ON", boat)` where every one of them has a line of its own. */
export const separate: Rule = k => {
  if (!signs(k) || k.g.length !== 1 || k.w.length < 2 || k.g[0] !== k.w.join(' ')) return undefined
  return finding(k, 'folded-line', `${k.came(0)} all of it on one line. The sign has ${k.w.length} lines.`, 'One `print` makes one line. A new line needs a `print` of its own.', { row: 0 })
}

/** Every night is the same, because no line asks for anything that changes. */
export const unused: Rule = k => {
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
    return finding(k, 'wrong-hinge', `Line ${i + 1} only says \`${name}\`, and that is \`${value}\` tonight. A number alone always counts as a yes.`, ['A question has two sides, with a sign like `==` or `>` between them.', 'A question has two sides, with a sign like `>` between them.', 'A question has two sides, with a sign between them that asks.'], { line: i + 1 })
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
