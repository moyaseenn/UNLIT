p='src/engine/explain/python-errors.ts'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)>=1,(p,a[:80]); s=s.replace(a,b,n)
# a comparison keeps its sign: only += and its kind lose the =
sub("${k.d.op.replace('=', '')}","${k.d.op.replace(/^([-+*/%]|\\/\\/|\\*\\*)=$/, '$1')}")
# the name stands in quotes
sub("""    const comma = [k.m[2], k.m[3]].includes('tuple') && sideBySide(k.rows)
""","""    const comma = [k.m[2], k.m[3]].includes('tuple') && sideBySide(k.rows), named = nameInQuotes(k)
    if (named) return named
""")
sub("""const DIGITS = /^(["'])-?""","""/** `"weight" <= 20`: the quotes stand round a name that has a value, so I get the word and not what is in it. */
function nameInQuotes(k: Look): Told | undefined {
  const name = [...k.row.matchAll(/(["'])([A-Za-z_]\\w*)\\1/g)].map(m => m[2]!).find(n => k.known.includes(n) || setOn(k, n).some(l => l < k.line))
  return name ? { species: 'name-tag', say: `${k.L} has \\`${name}\\` in quotes, so I take the word and not what is in it. A word and a number cannot be compared.`, more: 'Without the quotes, a name gives its value.', fix: name === 'age' ? 'print(size > 5)' : 'print(age > 5)' } : undefined
}
const DIGITS = /^(["'])-?""")
# a row and a number: how many there are is what somebody means
sub("""    return { species: 'wrong-jar', say: [`${k.L} works out ${worked(k)}. ${what}, and \\`${op}\\` does not work on those.`""","""    const row = sides.some(s => /^(int|float)$/.test(s ?? '')) && sides.some(s => /^(list|tuple|dict|set)$/.test(s ?? '')) && names(k.piece || k.row).find(n => n !== names(k.piece || k.row).at(-1) || sides[1] !== 'int')
    if (row) return { species: 'wrong-jar', say: [`${k.L} works out ${worked(k)}. ${what}, and \\`${op}\\` needs a number on both sides.`, `${k.L} uses \\`${op}\\` on a row of things. It needs a number on both sides.`], more: [`\\`len(${row})\\` is a number. It says how many are in there.`, '`len()` says how many things are in a row, and that is a number.'], fix: row === 'cups' ? 'len(eggs) - 1' : 'len(cups) - 1' }
    return { species: 'wrong-jar', say: [`${k.L} works out ${worked(k)}. ${what}, and \\`${op}\\` does not work on those.`""")
# the first line of a function without its def
sub("""  [/^SyntaxError$/, /invalid syntax/, 'crossed-sign', k => saidIs(k)],
""","""  [/^SyntaxError$/, /invalid syntax/, 'open-gate', k => {
    const name = /^\\s*([A-Za-z_]\\w*)\\s*\\([^()]*\\)\\s*:\\s*(?:#.*)?$/.exec(k.row)?.[1]
    if (!name || KIND.test(k.row) || WORD.test(name) || indentOf(k.rows.slice(k.line).find(r => r.trim()) ?? '') <= indentOf(k.row)) return undefined
    return { say: `${k.L} begins \\`${name}\\`, with its \\`:\\` and the lines under it. The word \\`def\\` is missing in front.`, more: '`def` says that a new function begins here.', fix: FORMS.def }
  }],
  [/^SyntaxError$/, /invalid syntax/, 'crossed-sign', k => saidIs(k)],
""")
open(p,'w').write(s)

p='src/engine/explain/slip-words.ts'; s=open(p).read()
sub("""    : { say: [`${k.L} says ${k.code}. It says ${k.code} every night, whatever I am given.`""","""    : counts(k) ?? { say: [`${k.L} says ${k.code}. It says ${k.code} every night, whatever I am given.`""")
sub("""    if (plus && loopAround(k)) return { say: `${k.L} adds \\`1\\` in each round. That counts them, and this night needs them added up.`, more }
""","""    const counted = counts(k); if (counted) return counted
""")
s=s.replace("const s = k.slip.watch, plus = s.k === 'aug' && s.op === '+', more = 'Adding up","const s = k.slip.watch, plus = s.k === 'aug' && /^\\+=?$/.test(s.op), more = 'Adding up")
open(p,'w').write(s)
