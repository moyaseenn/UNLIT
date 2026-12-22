import re
S='.cache/explain-src/'; T='.cache/psrc3/tests/explain/'
def sub(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub(S+'python-errors.ts',[("    if (mine) return { say: `${k.L} says \\`${name}\\`, and I do not know that word.`, more: mine.more, fix: mine.fix }\n",
"    if (mine) return { say: k.rest.trimStart().startsWith('(') ? `${k.L} calls \\`${name}()\\`, and no function has that name.` : `${k.L} says \\`${name}\\`, and I do not know that word.`, more: mine.more, fix: mine.fix }\n")])
sub(S+'traced.ts',[
("/** The answer is a value somebody typed in, and a question sent me to it. */\n","""/** The questions of a program that does the job, with the first two the other way round: the line of the one that has to come first, or 0. `!=` is `==` seen from the other side. */
function sooner(k: Look): number {
  const asked = (text: string): { q: string; line: number }[] => rowsOf(text).flatMap((r, i) => { const q = /^\\s*(?:el)?if\\s+(.+?)\\s*:\\s*$/.exec(noText(r))?.[1]; return q ? [{ q: q.replace(/\\s+/g, '').replace('!=', '=='), line: i + 1 }] : [] })
  const [mine, ...rest] = asked(k.c.code), [first, second] = asked(k.c.answer ?? '')
  return mine && first && second && mine.q !== first.q && mine.q === second.q ? rest.find(r => r.q === first.q)?.line ?? 0 : 0
}

/** The answer is a value somebody typed in, and a question sent me to it. */
"""),
("""    const then = `${answer(last.yes)}, and out came ${gave}.`
""","""    const then = `${answer(last.yes)}, and out came ${gave}.`, first = sooner(k)
"""),
("""      `${tall(printed(want as string))} stands on line ${line}, and tonight no road led there.`, sit(last.test))
""","""      [first > 0 && `The first yes wins, and the rest is never asked. The question from line ${first} has to come first.`, `${tall(printed(want as string))} stands on line ${line}, and tonight no road led there.`], sit(last.test))
"""),
])
sub(S+'next-steps.ts',[
("/** `type[found]`: Python reads that as something else, and stays silent. */\n","""/** `print(int(found))` where the kind was wanted: `int( )` makes a number, and `type( )` is the one that finds out. */
const kindTool: Rule = k => {
  const at = wrote(k), [, kind = '', name = ''] = /(?<![\\w.])(int|str|float|bool)\\s*\\(\\s*(\\w+)\\s*\\)/.exec(plain(at?.row ?? '')) ?? [], v = value(k, name)
  if (!at || !kind || !/^<class '/.test(k.w[at.i] ?? '') || !/\\btype\\s*\\(/.test(wanted(k)) || /\\btype\\s*\\(/.test(plain(at.row))) return undefined
  return finding(k, 'wrong-hook', [v && `Line ${at.line} works out ${tick(`${kind}(${v})`)} and gets ${printed(k.g[at.i]!)}. The sign needs ${printed(k.w[at.i]!)}.`, `Line ${at.line} put ${printed(k.g[at.i]!)} on the sign. It needs ${printed(k.w[at.i]!)}.`], [`\\`type( )\\` finds out what kind a value is. \\`${kind}( )\\` makes one of that kind.`, '`type( )` finds out what kind a value is.'], { line: at.line })
}

/** `for k in prices:` goes along the keys, and what stands under them is never asked for. */
const keysOnly: Rule = k => {
  if (k.c.lang !== 'python') return undefined
  for (const [i, row] of rows(k).entries()) {
    const [, one = '', all = ''] = /^\\s*for\\s+(\\w+)\\s+in\\s+(\\w+)\\s*:/.exec(plain(row)) ?? [], under = new RegExp(`(?<![\\\\w.])${all}\\\\s*(?:\\\\[|\\\\.(?:values|items|get)\\\\b)`)
    if (!one || !ran(k, i) || !/^\\{.*:/s.test(value(k, all) ?? '') || rows(k).some(r => under.test(plain(r))) || (k.c.answer && !under.test(wanted(k)))) continue
    return finding(k, 'wrong-hook', `The \\`for\\` on line ${i + 1} goes along the keys of \\`${all}\\`. What stands under a key never gets a turn.`, 'With the key in `[ ]` behind the name you get what stands under it.', { line: i + 1, fix: 'for name in ages:\\n    print(ages[name])' })
  }
  return undefined
}

/** `type[found]`: Python reads that as something else, and stays silent. */
"""),
("ownKind, squareTool,","ownKind, kindTool, squareTool,"),
("typedIn, stepOff, firstOnly, pastEnd, emptyHands, usedUp, unasked]","typedIn, stepOff, keysOnly, unasked, firstOnly, pastEnd, emptyHands, usedUp]"),
])
# the tests
sub(T+'python.test.ts',[("  expect(e.say).toMatch(t.says)\n  if (t.more) expect(e.more).toMatch(t.more)\n","  // (which kind of quotes stands round a text is one and the same in Python, and everybody here types \")\n  expect(e.say.replaceAll('\"', \"'\")).toMatch(alike(t.says))\n  if (t.more) expect(e.more?.replaceAll('\"', \"'\")).toMatch(alike(t.more))\n"),
("let python: Awaited<ReturnType<typeof start>>\n","const alike = (t: RegExp): RegExp => new RegExp(t.source.replaceAll('\"', \"'\"), t.flags)\nlet python: Awaited<ReturnType<typeof start>>\n")])
s=open(T+'python-cases.ts').read()
def one(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
one("sign('a question with nothing in it', 'plain-moth'","sign('a question with nothing in it', 'second-question'")
one("/Line 2 stops the piece at `-lost`, and tonight `lost` is `0`/","/Tonight `lost` is `0`\\. On line 2, `\\[0:-0\\]` stops before the very first one/")
open(T+'python-cases.ts','w').write(s)
s=open(T+'ten.test.ts').read()
one("The sign needs `ZZZ`, and that is a word","The sign needs `SNORE`, and that is a word")
one("row.trim() && row.trim() !== 'else:')","row.trim() && !/^\\w+:?$/.test(row.trim()))")
one("  ['66-cost', 'floor0',","""  ['65-types', 'floor0', 'print(found)\\nprint(int(found))', /works out `int\\(7\\)` and gets `7`/, /`type\\( \\)` finds out/],
  ['65-types', 'floor2', 'coins = 0\\nfor thing in pockets:\\n    if thing == int:\\n        coins = coins + thing\\nprint(coins)', /A value is never its own kind/, /`type\\( \\)`/],
  ['65-types', 'beacon', 'if found == claim:\\n    print("YOURS")\\nelif type(found) == type(claim):\\n    print("NOT YOURS")\\nelse:\\n    print("WRONG KIND")', /That is a yes, and out came `YOURS`/, /The question from line 3 has to come first/],
  ['66-cost', 'floor0',""")
open(T+'ten.test.ts','w').write(s)
