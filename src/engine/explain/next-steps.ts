/**
 * What people do in houses five to ten, each with its own words: half a question behind a comma, a `print` for every half
 * of a question, all of a row where one of its things was meant, a sum between the quotes behind `return`.
 *
 * As in first-steps.ts the reason stands in the program, and `answer`, a program that does the job, tells what was wanted in
 * that place. Each of these can be seen in the program itself, so they come before the rehearsal, which only knows which
 * small change would light the night. The house keeps its own story for all of them.
 */
import { given, split } from './evidence'
import { ask, bare, finding, firstRow, isNumber, quoted, type Look, type Rule } from './look'
import { joint, JOINED } from './python-errors'
import { plural, printed, rowsOf, short, tick } from './say'

const QUOTED = /(["'])((?:\\.|(?!\1)[^\\])*)\1/g
/** a row with its texts emptied and its note gone. `//` stays, because in Python it divides */
const plain = (row: string): string => row.replace(/(["'])(?:\\.|(?!\1).)*\1/g, '""').replace(/#.*/, '')
const rows = (k: Look): string[] => rowsOf(k.c.code)
const wanted = (k: Look): string => rowsOf(k.c.answer ?? '').map(plain).join('\n')
const onSign = (k: Look): boolean => k.c.lang === 'python' && !k.c.value
const value = (k: Look, name: string | undefined): string | undefined => k.given.find(g => g.name === name)?.text
const ran = (k: Look, i: number): boolean => k.walk.ran.has(i + 1)
const uses = (text: string, name: string): boolean => new RegExp(`(?<![\\w.])${name}(?!\\w)`).test(text)
const yesNo = (text: string | undefined): boolean => /^(?:True|False)$/.test(text ?? '')
/** the code of the line that wrote the first wrong row, and where that is */
function wrote(k: Look): { i: number; line: number; row: string } | undefined {
  const i = onSign(k) ? firstRow(k) : -1, line = i < 0 ? undefined : k.line(i)
  return line ? { i, line, row: rows(k)[line - 1] ?? '' } : undefined
}
const JOINS: Record<string, { more: string; fix: string }> = {
  or: { more: '`or` makes one question out of two. A whole question stands on each side of it.', fix: 'print(day == "Sat" or day == "Sun")' },
  and: { more: '`and` makes one question out of two. A whole question stands on each side of it.', fix: 'print(n > 2 and n < 9)' },
}
const hinge = (k: Look): { more: string; fix: string } | undefined => JOINS[/\b(or|and)\b/.exec(wanted(k))?.[1] ?? '']

/** `print(flag == "red", "blue")`: two things for the sign, where one question was meant. */
const commaAsks: Rule = k => {
  const at = wrote(k), inside = at && /^\s*print\s*\((.*)\)\s*$/.exec(plain(at.row))?.[1], parts = split(inside ?? ''), join = hinge(k)
  if (!at || !join || parts.length < 2 || !yesNo(k.w[at.i]) || !/[<>]|[=!]=|\bin\b/.test(parts[0]!)) return undefined
  return finding(k, 'wrong-hinge', `Line ${at.line} has a \`,\` in it, so two things go on the sign, ${printed(k.g[at.i]!)}. It has room for one answer.`, join.more, { line: at.line, fix: join.fix })
}

/** `print(flag == "red")` and `print(flag == "blue")`: every half of the question has its own `print`. */
const twoAsks: Rule = k => {
  const join = hinge(k); if (!onSign(k) || !join || k.g.length <= k.w.length || !k.g.every(yesNo) || !k.w.every(yesNo)) return undefined
  const asks = rows(k).flatMap((r, i) => (ran(k, i) && /^\s*print\s*\(.*(?:[<>]|[=!]=|\bin\b)/.test(plain(r)) ? [i + 1] : [])), [a, b] = asks.filter(l => !/\b(?:and|or)\b/.test(plain(rows(k)[l - 1]!)))
  if (!a || !b || asks.length !== k.g.length) return undefined
  return finding(k, 'wrong-hinge', `Lines ${a} and ${b} each ask a question of their own. So the sign gets ${k.g.length} answers, and it has room for ${k.w.length}.`, join.more, { line: a, fix: join.fix })
}

/** `stamp == "salt"`, and on the stamp it says SALT. */
const otherCapitals: Rule = k => {
  for (const [i, row] of rows(k).entries()) if (k.c.lang === 'python' && ran(k, i) && /==|!=|\bin\b/.test(plain(row))) for (const [, , text = ''] of row.matchAll(QUOTED)) {
    const g = k.given.find(g => bare(g.text) !== text && /[a-z]/i.test(text) && bare(g.text).toLowerCase() === text.toLowerCase())
    if (g && uses(plain(row), g.name) && (k.c.answer ?? '').includes(`"${bare(g.text)}"`) && !(k.c.answer ?? '').includes(`"${text}"`))
      return finding(k, 'tall-letter', `Line ${i + 1} asks for ${tick(`"${short(text, 12)}"`)}, and \`${g.name}\` is ${tick(`"${short(bare(g.text), 12)}"`)} tonight. To me those are two different words.`, 'A capital and a small letter are two different letters. Compare them one by one.', { line: i + 1 })
  }
  return undefined
}

/** `shirts[lost:]` where the last ones had to go: it leaves out the first ones. */
const otherEnd: Rule = k => {
  for (const [i, row] of rows(k).entries()) {
    const [, name = '', from = ''] = /(?<![\w.])([A-Za-z_]\w*)\[\s*([^\]:]+?)\s*:\s*\]/.exec(plain(row)) ?? []
    if (!name || from === '0' || k.c.lang !== 'python' || !ran(k, i) || !new RegExp(`(?<![\\w.])${name}\\[\\s*0?\\s*:\\s*[^\\]\\s]`).test(wanted(k)) || new RegExp(`(?<![\\w.])${name}\\[[^\\]:]+:\\s*\\]`).test(wanted(k))) continue
    return finding(k, 'mirror-wing', `Line ${i + 1} starts at place ${tick(short(from, 14))} and goes on to the end. So the first ones are left out.`, 'In front of the `:` stands where I start, and behind it where I stop.', { line: i + 1, fix: '"lamp"[0:2]   # "la"' })
  }
  return undefined
}

/** `shirts[1:2]` where `shirts[1:3]` was meant: the right piece, and one end of it is off. */
const pieceEnds: Rule = k => {
  const at = wrote(k); if (!at || k.c.lang !== 'python' || !/\w\s*\[[^\]]*:[^\]]*\]/.test(plain(at.row))) return undefined
  const list = (t: string): boolean => /^\[.*\]$/.test(t), got = k.g[at.i]!, want = k.w[at.i]; if (want === undefined || list(got) !== list(want)) return undefined
  const parts = (t: string): string[] => (list(t) ? split(t.slice(1, -1)).map(bare) : [...t]), g = parts(got), w = parts(want), more = g.length > w.length, [long, small] = more ? [g, w] : [w, g], n = long.length - small.length
  if (!small.length || n < 1) return undefined
  const end = small.every((x, i) => x === long[i]), front = small.every((x, i) => x === long[i + n]); if (end === front) return undefined
  const odd = end ? long.slice(small.length) : long.slice(0, n), who = n === 1 ? `${tick(odd[0]!)} is` : list(want) ? `${n} of them are` : `${tick(short(odd.join(''), 14))} is`
  const say = `Line ${at.line} ${end ? (more ? 'goes too far' : 'stops too early') : more ? 'starts too early' : 'starts too late'}. ${who} ${more ? 'too much' : 'missing'} at the ${end ? 'end' : 'front'}.`
  return finding(k, 'miscount', say, end ? 'I stop right before the place behind the `:`. That one is not taken any more.' : 'The place in front of the `:` is the first one I take, and places count from `0`.', { line: at.line, fix: '"lamp"[0:2]   # "la"' })
}

/** `shirts[:-lost]` on a night when nothing is lost. */
const noneOff: Rule = k => {
  for (const [i, row] of rows(k).entries()) {
    const [cut = '', name = ''] = /\[\s*0?\s*:\s*-\s*([A-Za-z_]\w*)\s*\]/.exec(plain(row)) ?? []
    // often another line has worked out how many are left, and that is the very place to stop at
    const other = name ? rows(k).findIndex((r, j) => j !== i && new RegExp(`len\\([^)]*\\)\\s*-\\s*${name}(?!\\w)`).test(plain(r))) : -1, knows = other < 0 ? [] : [`Say where to stop counted from the front. How many are left is that place, and line ${other + 1} works it out already.`]
    if (name && k.c.lang === 'python' && ran(k, i) && value(k, name) === '0') return finding(k, 'forgotten-corner', `Tonight \`${name}\` is \`0\`. On line ${i + 1}, \`${cut.replace(name, '0').replace(/\s/g, '')}\` stops before the very first one, so nothing is left.`, [...knows, 'Counted from the front, the end is right every night. `len()` says how many there are.', 'Say where to stop counted from the front.'], { line: i + 1 })
  }
  return undefined
}

/** `fog = True` above it all: what hangs there tonight is gone before anybody asked. */
const overwritten: Rule = k => {
  if (k.c.lang !== 'python') return undefined
  for (const [i, row] of rows(k).entries()) {
    const [, name = '', put = ''] = new RegExp(`^ {${k.c.value ? 4 : 0}}([A-Za-z_]\\w*)\\s*=(?!=)\\s*(True|False|None|-?\\d+(?:\\.\\d+)?|"[^"]*"|'[^']*')\\s*(?:#.*)?$`).exec(row) ?? []
    if (!name || !ran(k, i) || !k.given.some(g => g.name === name) || new RegExp(`(?:^|\\n)\\s*${name}\\s*[-+*/]*=(?!=)`).test(wanted(k))) continue
    return finding(k, 'frozen-answer', `Line ${i + 1} puts ${tick(short(put, 16))} into \`${name}\` every night. ${k.c.value ? 'What was handed in' : 'What hangs there tonight'} is gone.`, `\`${name}\` has its value before I start. Take line ${i + 1} out, and I use that one.`, { line: i + 1 })
  }
  return undefined
}

/** `print(shirts, peg)` where `shirts[peg]` was meant, and `bag, box <= 20` where the two belong together. */
const commaBetween: Rule = k => {
  if (k.c.lang !== 'python') return undefined
  for (const [i, row] of rows(k).entries()) {
    if (!ran(k, i) || !/^\s*(?:print\s*\(|return\b|[A-Za-z_]\w*\s*=)/.test(row)) continue
    for (const [, a, b] of plain(row).matchAll(/(?<![\w.])(?=([A-Za-z_]\w*)\s*,\s*([A-Za-z_]\w*)(?![\w(]))/g)) {
      const sign = joint(k.c.answer ?? '', a!, b!), join = sign && JOINED[sign]
      // the two stand beside each other on purpose somewhere: in the brackets of a call, or on the sign
      if (!join || new RegExp(`(?<![\\w.])${a}\\s*,\\s*${b}(?!\\w)`).test(wanted(k)) || /\w\s*\([^()]*$/.test(plain(row).split(new RegExp(`(?<![\\w.])${a}\\s*,\\s*${b}`))[0]!.replace(/^\s*(?:print|return)\s*\(/, ''))) continue
      return finding(k, 'crossed-sign', `Line ${i + 1} has a \`,\` between \`${a}\` and \`${b}\`, so I take both, side by side.`, join.more, { line: i + 1, fix: join.fix })
    }
  }
  return undefined
}

/** `print(rings[0])` and `print(rings[1])`, one line for each place, on a night with more of them. */
const everyPlace: Rule = k => {
  if (k.c.lang !== 'python' || !/^\s*for\b/m.test(wanted(k)) || rows(k).some(r => /^\s*(?:for|while)\b/.test(r))) return undefined
  const code = rows(k).map(plain).join('\n'), name = /(?<![\w.])([A-Za-z_]\w*)\[\s*\d+\s*\]/.exec(code)?.[1], text = value(k, name), taken = name ? new Set([...code.matchAll(new RegExp(`(?<![\\w.])${name}\\[\\s*(\\d+)\\s*\\]`, 'g'))].map(m => m[1])).size : 0, there = text?.startsWith('[') ? split(text.slice(1, -1)).length : 0
  if (!name || taken < 2 || !there || taken === there) return undefined
  const line = rows(k).findIndex(r => new RegExp(`(?<![\\w.])${name}\\[\\s*\\d`).test(plain(r))) + 1
  return finding(k, 'frozen-answer', `You take ${taken} out of \`${name}\`, one by one. Tonight there are ${there}.`, 'A `for` takes them all, however many there are tonight.', { line, fix: name === 'cups' ? 'for egg in eggs:' : 'for cup in cups:' })
}

/** `shirts[1-3]`, the way one writes it on paper. */
const dash: Rule = k => {
  for (const [i, row] of rows(k).entries()) {
    const [, name = '', from = '', to = ''] = /(?<![\w.])([A-Za-z_]\w*)\[\s*(\d+)\s*-\s*(\d+)\s*\]/.exec(plain(row)) ?? []
    if (name && k.c.lang === 'python' && ran(k, i) && new RegExp(`(?<![\\w.])${name}\\[[^\\]]*:`).test(wanted(k))) return finding(k, 'crossed-sign', `Line ${i + 1} has a \`-\` between the two places, so I work out \`${from} - ${to}\` first, and that is one place.`, 'From one place to another is written with `:`.', { line: i + 1, fix: '"lamp"[0:2]   # "la"' })
  }
  return undefined
}

/** `print(shirts[1])` and `print(shirts[2])`, where a piece of the row was meant. */
const onePiece: Rule = k => {
  const at = wrote(k), [, name = ''] = at ? /(?<![\w.])([A-Za-z_]\w*)\[\s*[-\w ]+\s*\]/.exec(plain(at.row)) ?? [] : []
  if (!at || !name || !k.w[at.i]?.startsWith('[') || k.g[at.i]!.startsWith('[') || !new RegExp(`(?<![\\w.])${name}\\[[^\\]]*:`).test(wanted(k))) return undefined
  return finding(k, 'wrong-jar', `Line ${at.line} takes one of them out, ${printed(k.g[at.i]!)}. The sign needs a whole piece of the row, ${printed(k.w[at.i]!)}.`, 'From one place to another is written with `:` between the two.', { line: at.line, fix: '"lamp"[0:2]   # "la"' })
}

/** `fare` stands there ready, and no line calls it. */
const neverCalled: Rule = k => {
  if (k.c.lang !== 'python' || !k.c.value) return undefined
  const all = rows(k), made = all.flatMap((r, i) => { const n = /^def\s+(\w+)/.exec(r)?.[1]; return n ? [{ n, i }] : [] }), answer = rowsOf(k.c.answer ?? '')
  for (const { n, i } of made) {
    const calls = (rows: string[]): boolean => rows.some(r => !/^\s*def\b/.test(r) && new RegExp(`(?<![\\w.])${n}\\s*\\(`).test(plain(r)))
    if (made.length > 1 && calls(answer) && !all.some((r, j) => j !== i && uses(plain(r), n)) && !(k.c.check.call ?? '').startsWith(`${n}(`)) return finding(k, 'silent-bell', `\`${n}\` stands ready on line ${i + 1}, and no line calls it.`, 'Its name calls it, and behind it stands in `( )` what it gets. Give it one at a time.', { line: k.walk.left?.line ?? i + 1, fix: 'total += price(cup)' })
  }
  return undefined
}

/** Exactly at the limit: `9 > 9` in the middle of a longer question. */
const atLimit: Rule = k => {
  const at = wrote(k); if (!at || !yesNo(k.g[at.i]) || !yesNo(k.w[at.i])) return undefined
  const code = plain(at.row)
  for (const [, a = '', mark = '', b = ''] of code.matchAll(/(?<![\w.])([A-Za-z_]\w*|\d+(?:\.\d+)?)\s*(<=|>=|<|>)\s*([A-Za-z_]\w*|\d+(?:\.\d+)?)(?![\w.(])/g)) {
    const x = isNumber(a) ? a : value(k, a), y = isNumber(b) ? b : value(k, b), other = mark.length > 1 ? mark[0]! : `${mark}=`
    if (!x || !isNumber(x) || !y || Number(x) !== Number(y) || !/\b(?:and|or)\b/.test(code) || !new RegExp(`(?<![\\w.])${a}\\s*${other}(?!=)\\s*${b.replace('.', '\\.')}(?![\\w.])`).test(wanted(k))) continue
    return finding(k, 'edge', `Line ${at.line} asks \`${x} ${mark} ${y}\` tonight. That is a ${mark.length > 1 ? 'yes' : 'no'}.`, mark.length > 1 ? `\`${mark}\` lets the limit itself in. \`${other}\` leaves it out.` : `\`${mark}\` leaves the limit itself out. \`${other}\` lets it in.`, { line: at.line, fix: `9 ${mark[0]} 9    # False\n9 ${mark[0]}= 9   # True` })
  }
  return undefined
}

/** `print(len(rings))` or `print(rings)` on a night that needs all of them added up. */
const howMany: Rule = k => {
  const at = wrote(k), code = at ? plain(at.row) : '', name = /(?<![\w.])len\(\s*([A-Za-z_]\w*)\s*\)/.exec(code)?.[1], all = name ?? /^\s*print\s*\(\s*([A-Za-z_]\w*)\s*\)\s*$/.exec(code)?.[1], text = value(k, all), things = text?.startsWith('[') ? split(text.slice(1, -1)) : []
  if (!at || !things.length || !things.every(isNumber) || uses(wanted(k), 'len') || (name && k.g[at.i] !== String(things.length)) || Number(k.w[at.i]) !== things.reduce((s, x) => s + Number(x), 0)) return undefined
  return finding(k, 'wrong-hook', name ? `Line ${at.line} says how many there are, \`${things.length}\`. The sign needs all of them added up, ${printed(k.w[at.i]!)}.` : `Line ${at.line} printed all of them side by side. The sign needs them added up, ${printed(k.w[at.i]!)}.`, 'Begin with `0` above a `for`. In every round, add one of them to it.', { line: at.line, fix: 'for egg in eggs:\n    total = total + egg' })
}

/** `print(monday, tuesday)` where their sum was meant. */
const commaAdds: Rule = k => {
  const at = wrote(k), all = at ? k.g[at.i]!.trim().split(/\s+/) : []
  if (!at || all.length < 2 || !all.every(isNumber) || !plain(at.row).includes(',') || Number(k.w[at.i]) !== all.reduce((s, x) => s + Number(x), 0)) return undefined
  return finding(k, 'crossed-sign', `Line ${at.line} printed ${printed(k.g[at.i]!)}. A \`,\` only puts them side by side.`, 'To add them up, a `+` goes between them.', { line: at.line, fix: 'print(tea + milk)' })
}

/** `print(222)` where `ZZZ` belongs: a number for a word. In these letters some numbers look like one. */
const TWINS: Record<string, string> = { 0: 'O', 1: 'I', 2: 'Z', 5: 'S', 8: 'B' }
const numberForWord: Rule = k => {
  const at = wrote(k), got = at ? k.g[at.i]!.trim() : '', want = k.w[at?.i ?? 0]?.trim() ?? ''
  if (!at || !isNumber(got) || !/^\p{L}+$/u.test(want) || !new RegExp(`\\(\\s*${got.replace('.', '\\.')}\\s*\\)`).test(plain(at.row))) return undefined
  const twin = got.length === want.length && [...got].every((d, i) => TWINS[d] === want[i]!.toUpperCase()) ? want[0]! : undefined
  return finding(k, 'plain-moth', `Line ${at.line} printed the number ${tick(got)}. The sign needs ${tick(short(want, 16))}, and that is a word.`, twin ? `The letter \`${twin}\` and the number \`${got[0]}\` look almost the same here. Letters stand in quotes.` : 'A word is made of letters, and it stands in quotes.', { line: at.line, fix: want === 'BOAT' ? 'print("LAMP")' : 'print("BOAT")' })
}

/** `hook = "HOOK 1"`, and the line that shows it says HOOK as well. */
const saidTwice: Rule = k => {
  const at = wrote(k), word = at && /(?<!\S)(\S*\p{L}\S*) \1(?!\S)/u.exec(k.g[at.i]!)?.[1]; if (!at || !word || k.w[at.i]?.includes(`${word} ${word}`)) return undefined
  const says = (r: string): boolean => [...r.matchAll(QUOTED)].some(m => m[2]!.split(/\s+/).includes(word)), other = rows(k).findIndex((r, i) => i !== at.line - 1 && says(r) && /^\s*[A-Za-z_]\w*\s*=(?!=)/.test(r)) + 1
  return other && says(at.row) ? finding(k, 'plain-moth', `Line ${at.line} printed ${printed(k.g[at.i]!)}. ${tick(word)} stands on line ${at.line}, and once more on line ${other}.`, 'One of the two is enough. Take it out in one place.', { line: at.line }) : undefined
}

/** `if thing == int:`: no value is its own kind. */
const ownKind: Rule = k => {
  for (const [i, row] of rows(k).entries()) {
    const [, name = '', kind = ''] = /(?<![\w.])([A-Za-z_]\w*)\s*(?:==|!=|\bis\b(?:\s+not\b)?)\s*(int|str|float|bool|list|dict)\b(?!\s*[([])/.exec(plain(row)) ?? []
    // `kind = type(thing)` above it is right, and so is anything else that may have a kind in it
    if (!name || name === 'type' || k.c.lang !== 'python' || !ran(k, i) || rows(k).some(r => new RegExp(`(?<![\\w.])${name}\\s*=(?!=)`).test(plain(r))) || !(value(k, name) ?? k.given.some(g => rows(k).some(r => new RegExp(`\\bfor\\s+${name}\\s+in\\s+${g.name}\\b`).test(r))))) continue
    return finding(k, 'wrong-jar', `Line ${i + 1} asks if \`${name}\` is \`${kind}\` itself. A value is never its own kind, so that is always a no.`, ['`type( )` tells what kind something is. Ask about that.'], { line: i + 1, fix: kind === 'int' ? 'print(type("tea") == str)' : 'print(type(7) == int)' })
  }
  return undefined
}

/** `print(int(found))` where the kind was wanted: `int( )` makes a number, and `type( )` is the one that finds out. */
const kindTool: Rule = k => {
  const at = wrote(k), [, kind = '', name = ''] = /(?<![\w.])(int|str|float|bool)\s*\(\s*(\w+)\s*\)/.exec(plain(at?.row ?? '')) ?? [], v = value(k, name)
  if (!at || !kind || !/^<class '/.test(k.w[at.i] ?? '') || !/\btype\s*\(/.test(wanted(k)) || /\btype\s*\(/.test(plain(at.row))) return undefined
  return finding(k, 'wrong-hook', [v && `Line ${at.line} works out ${tick(`${kind}(${v})`)} and gets ${printed(k.g[at.i]!)}. The sign needs ${printed(k.w[at.i]!)}.`, `Line ${at.line} put ${printed(k.g[at.i]!)} on the sign. It needs ${printed(k.w[at.i]!)}.`], [`\`type( )\` finds out what kind a value is. \`${kind}( )\` makes one of that kind.`, '`type( )` finds out what kind a value is.'], { line: at.line })
}

/** `for k in prices:` goes along the keys, and what stands under them is never asked for. */
const keysOnly: Rule = k => {
  if (k.c.lang !== 'python') return undefined
  for (const [i, row] of rows(k).entries()) {
    const [, one = '', all = ''] = /^\s*for\s+(\w+)\s+in\s+(\w+)\s*:/.exec(plain(row)) ?? [], under = new RegExp(`(?<![\\w.])${all}\\s*(?:\\[|\\.(?:values|items|get)\\b)`)
    if (!one || !ran(k, i) || !/^\{.*:/s.test(value(k, all) ?? '') || rows(k).some(r => under.test(plain(r))) || (k.c.answer && !under.test(wanted(k)))) continue
    return finding(k, 'wrong-hook', `The \`for\` on line ${i + 1} goes along the keys of \`${all}\`. What stands under a key never gets a turn.`, 'With the key in `[ ]` behind the name you get what stands under it.', { line: i + 1, fix: 'for name in ages:\n    print(ages[name])' })
  }
  return undefined
}

/** `type[found]`: Python reads that as something else, and stays silent. */
const squareTool: Rule = k => {
  const at = onSign(k) ? rows(k).findIndex((r, i) => ran(k, i) && /(?<![\w.])type\[/.test(plain(r))) + 1 : 0
  return at ? finding(k, 'silent-bell', `Line ${at} has \`[ ]\` behind \`type\`. It needs \`( )\` there.`, 'What it looks at stands right behind it, between `(` and `)`.', { line: at, fix: 'print(type(7))' }) : undefined
}

/** `type(print(found))`: the print is done first, and what `type` finds out never gets to the sign. Told before anything about a line that does nothing. */
export const printInside: Rule = k => {
  for (const [i, row] of rows(k).entries()) {
    const tool = /^\s*(?!print\b)([A-Za-z_]\w*)\s*\(\s*print\s*\(/.exec(plain(row))?.[1]
    if (tool && k.c.lang === 'python' && ran(k, i)) return finding(k, 'mirror-wing', `Line ${i + 1} has \`print\` inside of \`${tool}( )\`. So the answer of \`${tool}\` never gets to the sign.`, 'What stands inside is done first. The `print` goes around all of it.', { line: i + 1, fix: tool === 'type' ? 'print(type(7))' : 'print(len("lamp"))' })
  }
  return undefined
}

/** `return "0"`, `return "km * rate"`: between the quotes it's only said. */
const quotedBack: Rule = k => {
  const line = k.c.lang === 'python' && k.c.value ? k.walk.left?.line : undefined, text = line ? /^\s*return\s*\(?\s*(["'])(.*)\1\s*\)?\s*$/.exec(rows(k)[line - 1] ?? '')?.[2] : undefined
  if (!line || !text || quoted(k.c.bad.wantText) || !quoted(k.c.bad.gotText)) return undefined
  const T = tick(`"${short(text, 20)}"`)
  if (isNumber(text)) return finding(k, 'paper-number', `Line ${line} gives back ${T}. With quotes around it that is a text, and a number was needed.`, 'A number stands there without quotes.', { line, fix: 'return 7' })
  return finding(k, 'name-tag', `Line ${line} gives back ${T}. In quotes I only say it, and ${/^[A-Za-z_]\w*$/.test(text) ? 'never look what is in it' : 'nobody works it out'}.`, /^[A-Za-z_]\w*$/.test(text) ? 'Without the quotes, a name gives its value.' : 'Without the quotes I work it out.', { line })
}

/** `range(1, 4)`: the number of the first night, typed in, where a name hangs that is another one every night. */
const typedIn: Rule = k => {
  const nights = k.c.task.checks.map(n => given(k.c, n)), first = nights[0] ?? []
  if (k.c.lang !== 'python') return undefined
  for (const { name, text } of first) {
    if (!isNumber(text) || uses(rows(k).map(plain).join('\n'), name) || !uses(wanted(k), name) || new Set(nights.map(n => n.find(g => g.name === name)?.text)).size < 2) continue
    const seen = (n: string, where: RegExp): { i: number; n: string }[] => { const i = rows(k).findIndex((r, i) => ran(k, i) && where.test(plain(r)) && new RegExp(`(?<![\\w.])${n.replace(/[-.]/g, '\\$&')}(?![\\w.])`).test(plain(r))); return i < 0 ? [] : [{ i, n }] }
    const hit = [...(/^[01]$/.test(text) ? [] : seen(text, /./)), ...(k.c.report.checks[0]?.ok ? seen(String(Number(text) + 1), /\brange\s*\(/) : [])][0]
    if (hit) return finding(k, 'frozen-answer', `The \`${hit.n}\` on line ${hit.i + 1} is typed in. \`${name}\` changes every night, and no line uses it.`, 'Write the name in that place. Then I look up what hangs there tonight.', { line: hit.i + 1 })
  }
  return undefined
}

/** An `else` level with the `for`: it belongs to the `for` then, and the question inside has none. */
const elseOfLoop: Rule = k => {
  if (k.c.lang !== 'python') return undefined
  const all = rows(k), deep = (r: string): number => r.search(/\S/)
  for (const [i, row] of all.entries()) {
    if (!/^\s*else\s*:/.test(row)) continue
    const own = all.slice(0, i).findLastIndex(r => r.trim() && deep(r) <= deep(row)), ask = all.slice(own + 1, i).findLastIndex(r => /^\s*(?:if|elif)\b/.test(r)) + own + 2
    if (own < 0 || !/^\s*(?:for|while)\b/.test(all[own]!) || ask < own + 2 || /^( *)(?:for|while)\b[^\n]*(?:\n\1 +[^\n]*|\n(?=\n))*\n\1else\s*:/m.test(k.c.answer ?? '')) continue
    return finding(k, 'leaning-line', `The \`else\` on line ${i + 1} stands level with the \`for\`. So it does not belong to the \`if\` on line ${ask}.`, 'Press the space bar in front of `else` until it stands right under the `if` it belongs to. Its own line goes in further.', { line: i + 1, fix: 'if n > 3:\n    print("big")\nelse:\n    print("small")' })
  }
  return undefined
}

/** A `print` right above an `if`, or right below what belongs to it: both come, where only one of them was meant. */
const bothRoads: Rule = k => {
  if (k.c.lang !== 'python' || k.g.length <= k.w.length || !/^\s*else\s*:/m.test(wanted(k)) || /^\s*(?:else\s*:|elif\b)/m.test(k.c.code)) return undefined
  const all = rows(k), deep = (r: string | undefined): number => (r ?? '').search(/\S/), says = (r: string | undefined): boolean => /^\s*print\s*\(/.test(r ?? ''), more = 'When only one of the two may come, the other one stands under an `else`.', fix = 'if n > 3:\n    print("big")\nelse:\n    print("small")'
  for (const [i, row] of all.entries()) {
    if (!/^\s*if\b.*:\s*(?:#.*)?$/.test(row) || !says(all[i + 1]) || deep(all[i + 1]) <= deep(row) || !ran(k, i + 1)) continue
    if (says(all[i - 1]) && deep(all[i - 1]) === deep(row)) return finding(k, 'wrong-room', `Line ${i} prints before anybody has asked. Then the \`if\` on line ${i + 1} got a yes, and line ${i + 2} prints as well.`, more, { line: i, fix })
    if (says(all[i + 2]) && deep(all[i + 2]) === deep(row)) return finding(k, 'wrong-room', `Line ${i + 3} runs on every road, also after the yes on line ${i + 1}. So both of them came.`, more, { line: i + 3, fix })
  }
  return undefined
}

/** `print(n)` below `for n in rings`: only the last one is left in it. */
const onlyLast: Rule = k => {
  const at = wrote(k), name = at && /^print\s*\(\s*([A-Za-z_]\w*)\s*\)/.exec(plain(at.row))?.[1], loop = name ? rows(k).slice(0, at.line - 1).findLastIndex(r => new RegExp(`^for\\s+${name}\\s+in\\b`).test(r)) + 1 : 0
  if (!at || !name || !loop || k.g.length !== k.w.length || uses(wanted(k).split('\n').at(-1) ?? '', name)) return undefined
  return finding(k, 'wrong-jar', `Line ${at.line} shows \`${name}\`. After the loop, only the last one is left in there, ${printed(k.g[at.i]!)}.`, 'What grew in every round has a name of its own. Show that one.', { line: at.line })
}

/** The rows of the loop came, and what stands on the sign below them stands nowhere in the program. */
const afterLoop: Rule = k => {
  const last = k.w.at(-1) ?? '', near = k.walk.rows[k.g.length - 1]?.line
  if (!onSign(k) || !near || k.g.length !== k.w.length - 1 || k.g.some((g, i) => g !== k.w[i]) || k.c.code.includes(last) || !/\p{L}{2}/u.test(last) || !k.c.report.checks.every(n => n.wantText.trimEnd().endsWith(last)) || !/^\s/.test(rows(k)[near - 1] ?? '') || !/^\s*(?:for|while)\b/m.test(k.c.code)) return undefined
  return finding(k, 'blank-sign', `Line ${near} printed ${plural(k.walk.ran.get(near) ?? 1, 'time')}, and that was all. No line says ${printed(last)}.`, 'A line below the loop, level with the `for`, runs once, after the last round.', { line: near, fix: 'for cup in cups:\n    print(cup)\nprint("full")' })
}

/** `line[shift::1]` or `line[shift:2]` where every second one was wanted: the step stands behind a second `:`. */
const stepOff: Rule = k => {
  const need = /\[[^\][]*:[^\][]*:\s*([^\][:]+?)\s*\]/.exec(wanted(k))?.[1]; if (k.c.lang !== 'python' || !need) return undefined
  for (const [i, row] of rows(k).entries()) {
    const m = /\w\s*\[([^\][:]*):([^\][:]*)(?::([^\][:]*))?\]/.exec(plain(row)); if (!m || !ran(k, i)) continue
    const step = m[3]?.trim() ?? '', fix = '"abcdef"[0::2]   # "ace"'; if (step && step !== '1') return undefined // (it steps already)
    if (m[3] === undefined && m[2]!.trim() === need) return finding(k, 'miscount', `On line ${i + 1} the \`${need}\` stands behind the first \`:\`. There it says where I stop.`, 'Behind a second `:` it says how far I step.', { line: i + 1, fix })
    return finding(k, 'miscount', step ? `Line ${i + 1} goes in steps of \`1\`, so it leaves nobody out.` : `Line ${i + 1} takes one after the other. No step stands in its brackets.`, 'The last number in the brackets says how far I step. With `2` I take every second one.', { line: i + 1, fix })
  }
  return undefined
}

/** `.index( )` where every place was wanted, or a later one: it stops at the first. */
const firstOnly: Rule = k => {
  if (k.c.lang !== 'python' || !k.c.value || /\.index\s*\(/.test(wanted(k))) return undefined
  const i = rows(k).findIndex((r, i) => ran(k, i) && /\.index\s*\(/.test(plain(r))); if (i < 0) return undefined
  const all = /^\[/.test(k.w[0] ?? '')
  return finding(k, 'wrong-hook', `\`.index( )\` on line ${i + 1} stops at the first one it finds. It never looks any further.`, all ? ['Go along the row with `enumerate`, and write down every place that fits.', 'Go along the places one by one, and write down every one that fits.'] : 'Go along the places one by one, and keep the one you need under a name.', { line: i + 1 })
}

/** `line[bells:] + line[:bells]` on a night with more bells than people. */
const pastEnd: Rule = k => {
  if (k.c.lang !== 'python' || !wanted(k).includes('%') || rows(k).some(r => plain(r).includes('%'))) return undefined
  for (const [i, row] of rows(k).entries()) {
    const [, list = '', n = ''] = /(\w+)\[\s*(\w+)\s*:\s*\]\s*\+\s*\1\[\s*:\s*\2\s*\]/.exec(plain(row)) ?? [], v = value(k, n), text = value(k, list), there = text?.startsWith('[') ? split(text.slice(1, -1)).length : text && quoted(text) ? bare(text).length : 0
    if (v && isNumber(v) && there && Number(v) > there && ran(k, i)) return finding(k, 'forgotten-corner', `Tonight \`${n}\` is \`${v}\`, and \`${list}\` has only ${plural(there, 'place')}. So line ${i + 1} cuts behind the last one.`, 'After a whole round everything stands where it began. `%` says how much is left over then.', { line: i + 1, fix: 'print(7 % 3)   # 1' })
  }
  return undefined
}

/** `return` with nothing behind it, where `break` was meant. */
const emptyHands: Rule = k => {
  if (k.c.lang !== 'python' || !k.c.value || k.g[0] !== 'None') return undefined
  const all = rows(k), deep = (r: string): number => r.search(/\S/), i = all.findIndex((r, i) => ran(k, i) && /^\s+return\s*(?:#.*)?$/.test(r)); if (i < 0) return undefined
  const loop = all.slice(0, i).some(r => /^\s*(?:for|while)\b/.test(r) && deep(r) < deep(all[i]!))
  return finding(k, 'empty-hand', `Line ${i + 1} says \`return\` with nothing behind it. So everything ended there, with empty hands.`, [...(loop ? ['`break` leaves only the loop. What stands below the loop still runs.'] : []), 'What should come back stands right behind `return`.'], { line: i + 1, ...(loop && { fix: 'for cup in cups:\n    if cup == "red":\n        break' }) })
}

/** `doors = doors // 2` in the loop, and below it the number from the beginning is needed again. */
const usedUp: Rule = k => {
  if (k.c.lang !== 'python' || !k.c.value) return undefined
  const all = rows(k), deep = (r: string): number => r.search(/\S/)
  for (const { name } of k.given) {
    const loop = all.findIndex((r, i) => ran(k, i) && /^\s*(?:for|while)\b/.test(r)), i = all.findIndex((r, i) => i > loop && loop >= 0 && ran(k, i) && deep(r) > deep(all[loop]!) && new RegExp(`^\\s*${name}\\s*(?:[-+*/%]+=|=(?!=)[^\\n]*(?<![\\w.])${name}(?!\\w))`).test(plain(r)))
    const end = all.findIndex((r, j) => j > i && i > 0 && ran(k, j) && /^\s*return\b/.test(r) && deep(r) <= deep(all[loop]!) && uses(plain(r), name)); if (i < 0 || end < 0 || !new RegExp(`(?:^|\\n)\\s*\\w+\\s*=\\s*${name}\\s*(?:\\n|$)`).test(wanted(k))) continue
    return finding(k, 'stale-loaf', `Line ${i + 1} changes \`${name}\` itself in every round. When line ${end + 1} needs it, the number from the beginning is gone.`, 'Put it into a second name above the loop, and count down with that one.', { line: i + 1, fix: 'rest = cake\nwhile rest > 1:\n    rest = rest // 2' })
  }
  return undefined
}

/** A line that should only run sometimes, and no `if` stands over it. */
const unasked: Rule = k => {
  if (k.c.lang !== 'python' || !k.c.value) return undefined
  const all = rows(k), right = rowsOf(k.c.answer ?? ''), deep = (r: string): number => r.search(/\S/), same = (r: string): string => plain(r).replace(/\s+/g, ''), over = (list: string[], i: number): string => list.slice(0, i).findLast(r => r.trim() && deep(r) < deep(list[i]!)) ?? ''
  for (const [i, row] of all.entries()) {
    if (!ran(k, i) || !/^\s+[A-Za-z_][\w.[\]]*\s*(?:[-+*/]?=(?!=)|\()/.test(row)) continue
    const j = right.findIndex(r => r.trim() && same(r) === same(row)); if (j < 0 || !/^\s*if\b/.test(over(right, j)) || /^\s*(?:if|elif|else)\b/.test(over(all, i)) || all.slice(0, i).some(r => /^\s*(?:continue|return|break)\b/.test(r))) continue
    return finding(k, 'forgotten-corner', `Line ${i + 1} runs every single time. Nobody asks first if it should.`, 'Put an `if` over it. Behind that `if` stands what has to be true for this line to fit.', { line: i + 1, fix: 'if n < 5:\n    n = n + 1' })
  }
  return undefined
}

/** `if loud > limit:` first, and `return loud * 2` below it: what goes out was never asked about. */
const askedEarly: Rule = k => {
  if (k.c.lang !== 'python' || !k.c.value) return undefined
  const fits = (x: number, sign: string, y: number): boolean => (sign === '<' ? x < y : sign === '>' ? x > y : sign === '<=' ? x <= y : x >= y)
  for (const [i, row] of rows(k).entries()) {
    const [, name = '', sign = '', other = ''] = /^\s*(?:if|elif)\s+([A-Za-z_]\w*)\s*(<=|>=|<|>)\s*([A-Za-z_]\w*|-?\d+(?:\.\d+)?)\s*:/.exec(plain(row)) ?? [], a = value(k, name), b = Number(value(k, other) ?? other), got = Number(k.c.bad.gotText)
    if (!a || !ran(k, i) || ![Number(a), b, got].every(Number.isFinite) || fits(Number(a), sign, b) || !fits(got, sign, b)) continue
    const j = rows(k).findIndex((r, n) => n > i && ran(k, n) && /^\s*return\b.*[-+*/]/.test(plain(r)) && uses(plain(r), name)); if (j < 0) continue
    return finding(k, 'early-bird', `Line ${i + 1} asks about \`${name}\` while it is still ${tick(a)}. Line ${j + 1} makes ${tick(short(k.c.bad.gotText))} of it afterwards, and nobody asks about that.`, 'Give the name its new number first, without a `return`. Then ask about it.', { line: i + 1, fix: 'if sale:\n    price = price / 2\nif price < 5:\n    return 5' })
  }
  return undefined
}

export const PLAINLY: Rule[] = [askedEarly, overwritten, quotedBack, numberForWord, commaAdds, commaBetween, commaAsks, twoAsks, otherCapitals, noneOff, otherEnd, pieceEnds, dash, onePiece, everyPlace, howMany, saidTwice, ownKind, kindTool, squareTool, elseOfLoop, bothRoads, onlyLast, afterLoop, neverCalled, atLimit, typedIn, stepOff, keysOnly, unasked, firstOnly, pastEnd, emptyHands, usedUp]

/** The first of them that sees something in this program. */
export const plainly: Rule = k => ask(PLAINLY, k)
