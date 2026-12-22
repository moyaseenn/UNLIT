# The same for programs that run and light the wrong sign. Run after patch18: python3 .cache/patch19.py <root>
import sys
root = sys.argv[1]
def edit(name, subs):
    p = f'{root}/src/engine/explain/{name}'; s = open(p).read()
    for a, b in subs:
        assert s.count(a) == 1, (name, s.count(a), a[:130]); s = s.replace(a, b)
    open(p, 'w').write(s); print(name, 'ok')

edit('first-steps.ts', [
  # `(bag and box) <= 20`
  ("""\\s+(and|or)\\s+([A-Za-z_]\\w*)\\s*(?:<=|>=|<|>|==|!=)/.exec(noText(row))""", """\\s+(and|or)\\s+([A-Za-z_]\\w*)\\s*\\)?\\s*(?:<=|>=|<|>|==|!=)/.exec(noText(row))"""),
])
edit('shape.ts', [
  ("""import { andAdds, each, noQuestion, noRoad, noWord, nothingUsed, separate, typedPlace, within } from './first-steps'
""", """import { andAdds, each, noQuestion, noRoad, noWord, nothingUsed, separate, typedPlace, within } from './first-steps'
import { plainly, printInside } from './next-steps'
"""),
  ("""import { SIDE_BY_SIDE, sideBySide } from './python-errors'
""", """import { insteadOfComma, sideBySide } from './python-errors'
"""),
  # an empty sign, because every question got a no
  ("""  if (walk.whole && !walk.ran.has(line)) return finding(k, 'blank-sign', `The""", """  // Every question got a no, and nothing stands there for that.
  const all = rowsOf(c.code), asks = c.lang === 'python' && /^\\s*else\\s*:/m.test(c.answer ?? '') && !/^\\s*(?:else\\s*:|for\\b|while\\b)/m.test(c.code) ? all.flatMap((r, i) => (/^\\s*(?:if|elif)\\b/.test(r) ? [i + 1] : [])) : []
  if (walk.whole && asks.length && asks.every(l => walk.ran.has(l)) && all.every((r, i) => !PRINT.python.test(noText(r)) || !walk.ran.has(i + 1))) return finding(k, 'forgotten-corner', `${asks.length === 1 ? 'The question got a no tonight' : asks.length === 2 ? 'Both questions got a no tonight' : 'Every question got a no tonight'}, and no line is there for that. ${needs(k, printed(k.w[0]!))}`, ['`else` takes everything that is left.', 'Something has to stand there for a no.'], { line: asks.at(-1)!, fix: 'else:' })
  if (walk.whole && !walk.ran.has(line)) return finding(k, 'blank-sign', `The"""),
  # only the night with a zero in it is wrong: show the line that is wrong, not the first one
  ("""    const out = `${k.came()} ${k.c.value ? tick(short(k.c.bad.gotText)) : printed(k.g[0] ?? '')}. ${needs(k, k.c.value ? tick(short(k.c.bad.wantText)) : printed(k.w[0]!))}`
""", """    const row = k.c.value ? 0 : Math.max(0, firstRow(k)), out = `${k.came(row)} ${k.c.value ? tick(short(k.c.bad.gotText)) : printed(k.g[row] ?? '')}. ${needs(k, k.c.value ? tick(short(k.c.bad.wantText)) : printed(k.w[row] ?? k.w[0]!))}`
"""),
  # a value of a function of one's own that nobody keeps
  ("""/** A line that works something out or asks something, and then does nothing with it. */
const dropped: Rule = k => {
  const idle = k.c.lang === 'python' && !k.c.value ? idleLine(k.c.code, k.c.answer) : undefined
  if (idle) return idle
  const tree = k.c.lang === 'python' ? k.r?.room.trees.get('') : undefined
""", """/** A function of the player's own that only works something out: it has a `return`, and it shows and changes nothing. */
function onlyGives(code: string, name: string): boolean {
  const all = rowsOf(code), at = all.findIndex(r => new RegExp(`^\\\\s*def\\\\s+${name}\\\\s*\\\\(`).test(r)); if (at < 0) return false
  const edge = all[at]!.search(/\\S/), end = all.findIndex((r, i) => i > at && !!r.trim() && r.search(/\\S/) <= edge), inside = all.slice(at + 1, end < 0 ? undefined : end).map(noText)
  return inside.some(r => /^\\s*return\\s+\\S/.test(r)) && !inside.some(r => /\\bprint\\s*\\(|\\b(?:global|nonlocal|del)\\b|\\.\\w+\\s*\\(|\\w\\.\\w+\\s*[-+*/]?=(?!=)|\\]\\s*[-+*/]?=(?!=)/.test(r))
}
/** A line with only a value on it, or with a call that only gives something back: told before anything else, whatever small change would light the night. */
const lone: Rule = k => {
  const found = dropped(k), row = found?.line ? noText(rowsOf(k.c.code)[found.line - 1] ?? '').trim() : ''
  return found?.species === 'dropped-result' && (/^(?:-?\\d+(?:\\.\\d+)?|[A-Za-z_]\\w*|"")$/.test(row) || onlyGives(k.c.code, /^([A-Za-z_]\\w*)\\(.*\\)$/.exec(row)?.[1] ?? '-')) ? found : undefined
}
/** A line that works something out or asks something, and then does nothing with it. */
const dropped: Rule = k => {
  const idle = k.c.lang === 'python' && !k.c.value ? idleLine(k.c.code, k.c.answer) : undefined
  if (idle) return idle
  const tree = k.c.lang === 'python' ? k.r?.room.trees.get('') : undefined
"""),
  ("""x.k === 'call' ? ONLY_GIVES.test(called(x)) :""", """x.k === 'call' ? ONLY_GIVES.test(called(x)) || onlyGives(k.c.code, called(x)) :"""),
  ("""  const plain = x.k === 'name' || x.k === 'str' || x.k === 'num' || x.k === 'attr', word =""", """  // `fare(km)` alone in a loop, where a sum was meant to grow
  const grows = x.k === 'call' ? /^\\s+([A-Za-z_]\\w*)\\s*(?:\\+=|=\\s*\\1\\s*\\+)/m.exec(k.c.answer ?? '')?.[1] : undefined
  if (grows && new RegExp(`^\\\\s*${grows}\\\\s*=(?!=)`, 'm').test(k.c.code) && /^\\s*(?:for|while)\\b/m.test(k.c.code)) return finding(k, 'dropped-result', `Line ${lost.line} works out ${told}, and then it is gone. Nothing goes into \\`${grows}\\`.`, [`Begin the line with \\`${grows} +=\\`. Then it is added to what is in there.`, `Add it to \\`${grows}\\` in every round.`], { ...at, fix: grows === 'coins' ? 'cups += 5' : 'coins += 5' })
  const plain = x.k === 'name' || x.k === 'str' || x.k === 'num' || x.k === 'attr', word ="""),
  ("""  return line && k.walk.ran.has(line) ? finding(k, 'crossed-sign', `On line ${line} a comma stands between two things, so I keep both, side by side.`, SIDE_BY_SIDE, { line, fix: 'total = total + 5' }) : undefined
""", """  const instead = line ? insteadOfComma(rowsOf(k.c.code)[line - 1]!, k.c.answer ?? '') : undefined
  return instead && k.walk.ran.has(line) ? finding(k, 'crossed-sign', `On line ${line} a comma stands between two things, so I keep both, side by side.`, instead.more, { line, fix: instead.fix }) : undefined
"""),
  ("""const RULES: Rule[] = [dropped, sideways,""", """const RULES: Rule[] = [printInside, dropped, plainly, sideways,"""),
  ("""  return andAdds(k) ?? (r.slip""", """  return andAdds(k) ?? printInside(k) ?? lone(k) ?? plainly(k) ?? (r.slip"""),
])
edit('say.ts', [
  ("""  const letters = [...text]
  return letters.length <= most ? text : letters.slice(0, most - 1).join('') + '…'
""", """  const letters = [...text]; if (letters.length <= most) return text
  // of a row only whole things are left, because half a name looks like one that is in it
  const cut = letters.slice(0, most - 1).join(''), item = /^[[({]/.test(text) ? cut.lastIndexOf(', ') : -1
  return (item > most / 3 ? cut.slice(0, item + 2) : cut) + '…'
"""),
])
edit('shape.ts', [
  ("  return lone && finding(k, 'wrong-hinge', `Line ${lone.line} has", """  if (!lone) return undefined
  const word = /^\\s*(if|elif|while)\\b/.exec(rowsOf(k.c.code)[lone.line - 1] ?? '')?.[1]
  return finding(k, 'wrong-hinge', `Line ${lone.line} has"""),
  ("Two numbers that belong together are added up first, with \\`+\\`.`, { line: lone.line })", "Two numbers that belong together are added up first, with \\`+\\`.`, { line: lone.line, fix: word ? `${word} n > 2 and n < 9:` : 'print(n > 2 and n < 9)' })"),
])
edit('slip-words.ts', [
  ("more: 'Anything that is not empty and not `0` counts as yes. Write a whole question on each side.', fix: 'if day == \"Sat\" or day == \"Sun\":',", "more: 'Anything that is not empty and not `0` counts as yes. Write a whole question on each side.', fix: /^\\s*(?:if|elif|while)\\b/.test(rowsOf(k.c.code)[k.slip.at.line - 1] ?? '') ? 'if day == \"Sat\" or day == \"Sun\":' : k.slip.was === 'and' ? 'print(n > 2 and n < 9)' : 'print(day == \"Sat\" or day == \"Sun\")',"),
  ("more: '`len()` counts the things in a list or the letters in a text.' })],", "more: ['`len()` counts the things in a list or the letters in a text.', '`len` counts them. The row goes in between its `(` and `)`.'], fix: 'print(len(cups))' })],"),
  ("more: 'Walk every road through the function, and see that each one ends in a `return`.' })],", "more: rowsOf(k.c.code).some(r => /^\\s*return\\b/.test(r)) ? 'Walk every road through the function, and see that each one ends in a `return`.' : '`return` hands the answer to whoever called.', ...(!rowsOf(k.c.code).some(r => /^\\s*return\\b/.test(r)) && { fix: 'def twice(n):\\n    return n * 2' }) })],"),
  ("""export function slipFinding(c: Case""", """/** The same name once more on that line would light every night. That is proved, and it tells nobody where it went wrong. */
export function onceMore(c: Case, { slip, was, now, at, watch, file }: Slip): boolean {
  return slip === 'piece' && was !== 'part' && !file && new RegExp(`(?<![\\\\w.])${now}(?!\\\\w)`).test(rowsOf(c.code)[at.line - 1] ?? '') && !(was === 'used +' && watch.k === 'name' && watch.id !== now)
}

export function slipFinding(c: Case"""),
])
edit('index.ts', [
  ("""import { slipFinding } from './slip-words'
""", """import { onceMore, slipFinding } from './slip-words'
"""),
  ("""  return rehearsal?.slip ? halfAsked(c, rehearsal) ?? slipFinding(c, rehearsal, rehearsal.slip) : shapeFinding(c, rehearsal)
""", """  return rehearsal?.slip ? halfAsked(c, rehearsal) ?? (onceMore(c, rehearsal.slip) ? shapeFinding(c, rehearsal) : slipFinding(c, rehearsal, rehearsal.slip)) : shapeFinding(c, rehearsal)
"""),
  ("""    ...written(finding, history.at(-1) === code ? again(finding.more) : finding.more, clear),
""", """    ...written(finding, history.at(-1) === code ? again(finding.more) : finding.more, clear, lang === 'python' ? asTyped(code, shown && task.mode !== 'function' ? [bad.gotText, bad.wantText] : []) : undefined),
"""),
  ("""/** Picks the words that fit, and leaves out whatever is not known. */
function written(f: Finding, extra: Ways | undefined, clear: (sentence: string) => boolean): Explanation {
""", """/** Python writes a text with `'` around it, and everybody here types `"`. What stands on the sign or in the program itself stays as it is. */
function asTyped(code: string, signs: string[]): (sentence: string) => string {
  const rows = signs.flatMap(rowsOf)
  return text => text.replace(/`[^`]*`/g, part => {
    const inside = part.slice(1, -1)
    return !inside.includes("'") || inside.includes('"') || rows.some(r => r.startsWith(inside.replace(/…$/, ''))) ? part : part.replace(/'([^'\\\\]*)('|(?=…))/g, (all, x: string, end: string) => (code.includes(`'${x}'`) ? all : `"${x}${end && '"'}`))
  })
}

/** Picks the words that fit, and leaves out whatever is not known. */
function written(f: Finding, extra: Ways | undefined, clear: (sentence: string) => boolean, look: (sentence: string) => string = t => t): Explanation {
"""),
  ("""    species: f.species, say: spoken(say ?? 'I did what the lines say, and what came out is not what was needed.'),
    ...(more && { more: spoken(more) }),""", """    species: f.species, say: look(spoken(say ?? 'I did what the lines say, and what came out is not what was needed.')),
    ...(more && { more: look(spoken(more)) }),"""),
])
