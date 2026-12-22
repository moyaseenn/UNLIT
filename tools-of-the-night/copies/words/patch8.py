p='src/engine/explain/slip-words.ts'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)>=1,(p,a[:80]); s=s.replace(a,b,n)
sub("""const TELL: Record<""","""/** `total = total + 1` in a loop, on a night that needs all of them added up. */
function counts(k: Look): Told | undefined {
  const rows = rowsOf(k.c.code), at = Number(/\\d+/.exec(k.L)?.[0] ?? 0), row = (rows[at - 1] ?? '').replace(/#.*|\\/\\/.*/, '')
  if (!/^\\s*([A-Za-z_]\\w*)\\s*(?:\\+=\\s*1|=\\s*\\1\\s*\\+\\s*1|=\\s*1\\s*\\+\\s*\\1|\\+\\+)\\s*;?\\s*$/.test(row)) return undefined
  const edge = row.search(/\\S/), loop = rows.slice(0, at - 1).findLast(r => /^\\s*(?:for|while)\\b/.test(r) && r.search(/\\S/) < edge); if (!loop) return undefined
  const one = /^\\s*for\\s+(\\w+)\\s+in\\b/.exec(loop)?.[1] ?? /^\\s*for\\s*\\(\\s*\\w+\\s+(\\w+)\\s*:/.exec(loop)?.[1]
  return { species: 'wrong-hook', say: `${k.L} adds \\`1\\` in each round. That counts them, and this night needs them added up.`, more: one ? `\\`${one}\\` is another one in every round. Whoever adds that adds them all up.` : 'Adding up the things and counting the things are two different jobs.' }
}

const TELL: Record<""")
open(p,'w').write(s)

p='src/engine/explain/shape.ts'; s=open(p).read()
sub("""  const row = whole ? 0 : k.c.value ? -1 : k.g.findIndex((g, i) => g !== k.w[i] && rows.every(r => r[i] === g) && new Set(wants.map(w => w[i])).size > 1)
  if (row < 0) return undefined
""","""  // (a row the sign has too, a bit further down, isn't the one that's wrong)
  const row = whole ? 0 : k.c.value ? -1 : k.g.findIndex((g, i) => g !== k.w[i] && !k.w.includes(g) && rows.every(r => r[i] === g) && new Set(wants.map(w => w[i])).size > 1)
  if (row < 0 || (whole && !k.c.value && k.g.length === 1 && k.w.length > 1 && k.w.includes(k.g[0]!))) return undefined
""")
sub("""/** The same because it was typed in, and no question stands on the way to it. */
""","""/** `print("bags")`, and the sign has `bags 7`: what came out is right, and it isn't all of that line yet. */
const begun: Rule = k => {
  const i = firstRow(k), g = (k.g[i] ?? '').trim(), w = (k.w[i] ?? '').trim(); if (!texts(k) || k.c.value || i < 0 || !g || !w) return undefined
  const front = w.startsWith(`${g} `), rest = front ? w.slice(g.length).trim() : w.endsWith(` ${g}`) ? w.slice(0, -g.length).trim() : ''; if (!rest) return undefined
  if ((k.g[i + 1] ?? '').trim() === rest && front) return finding(k, 'folded-line', [`${k.came(i)} ${printed(g)}, and ${printed(rest)} stands on a line of its own. The sign has both on one line.`], k.c.lang === 'java' ? '`println` ends its line. `print` stays on it.' : 'Every `print` makes a new line. A comma between two things in one `print` keeps them together.', { row: i })
  return finding(k, 'plain-moth', [`${k.came(i)} ${printed(g)}. That is right, and ${printed(rest)} is missing ${front ? 'behind' : 'in front of'} it.`], k.c.lang === 'java' ? '`+` puts a second thing on the same line.' : 'A comma in `print` puts a second thing on the same line, with a space between them.', { row: i, ...(k.c.lang === 'python' && { fix: 'print("cups", cups)' }) })
}
/** `print("type")`: the word for a tool went up, and the tool stayed in its box. */
const toolInQuotes: Rule = k => {
  const i = k.c.lang === 'python' && !k.c.value ? firstRow(k) : -1, word = (k.g[i] ?? '').trim(), line = i < 0 ? undefined : k.line(i); if (!line || !/^(type|len|sum|max|min|round|sorted|int|str|float)$/.test(word) || k.w.includes(word)) return undefined
  return new RegExp(`(["'])${word}\\\\1`).test(rowsOf(k.c.code)[line - 1] ?? '') ? finding(k, 'name-tag', `${k.came(i)} the word \\`${word}\\`. In quotes it is only a word.`, `Without quotes, and with something in \\`( )\\` behind it, \\`${word}\\` goes to work.`, { row: i }) : undefined
}
/** `lamp and n <= 9`, where `lamp` is a number: half a question that is always a yes. */
const halfQuestion: Rule = k => {
  const tree = k.c.lang === 'python' ? k.r?.room.trees.get('') : undefined; if (!tree) return undefined
  let lone: { line: number; op: string; text: string } | undefined
  walk(tree, { expr: x => {
    if (lone || x.k !== 'bool' || !x.xs.some(e => e.k === 'cmp') || !k.walk.ran.has(x.line)) return
    const e = x.xs.find(e => e.k === 'name' && k.given.some(g => g.name === e.id && isNumber(g.text)))
    if (e?.k === 'name') lone = { line: x.line, op: x.op, text: e.id }
  } })
  return lone && finding(k, 'wrong-hinge', `Line ${lone.line} has \\`${lone.text}\\` on its own beside \\`${lone.op}\\`. That is half a question, and it counts as yes.`, `Write a whole question on each side of \\`${lone.op}\\`. Two numbers that belong together are added up first, with \\`+\\`.`, { line: lone.line })
}
/** The same because it was typed in, and no question stands on the way to it. */
""")
sub("""  if (made) return finding(k, 'silent-bell',""","""  if (/^<class 'type'>$/.test(text) && /(?<![\\w.])type\\s*[,)]/.test(noText(rowsOf(k.c.code)[(k.line(i) ?? 0) - 1] ?? ''))) return finding(k, 'silent-bell', [`${came} \\`type\\` stands there alone, so it tells about itself.`], 'What it should tell about goes into round brackets behind it.', { row: i, fix: 'print(type(5))' })
  if (made) return finding(k, 'silent-bell',""")
sub("sumInQuotes, label, order, words, frozen,","sumInQuotes, label, toolInQuotes, order, words, halfQuestion, begun, frozen,")
open(p,'w').write(s)

p='src/engine/explain/index.ts'; s=open(p).read()
sub("""  const story = (bad || report.error) && known(lang, code, task, report, all, slips)
""","""  const own = (bad || report.error) && known(lang, code, task, report, all, slips)
  // The house says what it looks like from outside only when nothing is proved from inside. With two causes for one mistake nobody knows which one to look at.
  const story = own && own.startsWith('It comes out as if') && PROVED.has(finding.species) ? undefined : own
""")
sub("""export function explain({""","""/** What these say is the cause, and there is no second one. */
const PROVED = new Set(['shouter', 'silent-bell', 'name-tag', 'dead-end', 'dropped-result', 'half-quote', 'paper-number', 'bare-word'])

export function explain({""")
open(p,'w').write(s)
