import re
def edit(p, subs):
    s=open(p).read()
    for a,b in subs:
        assert s.count(a)==1,(p,s.count(a),a[:110]); s=s.replace(a,b,1)
    open(p,'w').write(s)
E='src/engine/explain/'
edit(E+'python-errors.ts',[
# 24 sweets: a note that lost its #
("  [/^NameError$/, /name '(\\w+)'/, 'crossed-sign', k => saidIs(k)],\n","  [/^NameError$/, /name '(\\w+)'/, 'bare-word', k => noteLost(k)],\n  [/^NameError$/, /name '(\\w+)'/, 'crossed-sign', k => saidIs(k)],\n"),
("  [/^SyntaxError$/, /invalid syntax/, 'crossed-sign', k => saidIs(k)],\n","  [/^SyntaxError$/, /./, 'bare-word', k => noteLost(k)],\n  [/^SyntaxError$/, /invalid syntax/, 'crossed-sign', k => saidIs(k)],\n"),
("/** `i am bo`, or `I'm bo.`: somebody talks to the sign, and no order puts it up there. */\n",
 """/** `24 sweets`, where a note for people was asked for: the `#` in front of it is missing. */
function noteLost(k: Look): Told | undefined {
  const row = k.row.trim()
  if (!/^\\s*#/m.test(k.answer) || k.rows.some(r => /^\\s*#/.test(r)) || !/[A-Za-z]/.test(row) || /["'`()=[\\]{}<>:]/.test(row) || WORD.test(/^[A-Za-z_]\\w*/.exec(row)?.[0] ?? '')) return undefined
  return { species: 'bare-word', span: undefined, say: `Is line ${k.line} a note for people? Then it starts with \\`#\\`.`, more: 'Behind a `#` I stop reading, so anything can stand there.', fix: '# about 30 cups' }
}

/** `i am bo`, or `I'm bo.`: somebody talks to the sign, and no order puts it up there. */
"""),
("  if (!prints(k) || !/^[A-Za-z][\\w\\s.,!?'’-]*$/.test(row) || WORD.test(words[0]!)","  if (!prints(k) || !words.length || !/^[A-Za-z\\d][\\w\\s.,!?'’-]*$/.test(row) || (/^\\d/.test(row) && words.some(w => SPOKEN[w])) || WORD.test(words[0]!)"),
# now = now - 4 inside print
("""    // It has a value already, so this was meant as a question. Without one it was meant to be saved.
    return k.known.includes(name) || setOn(k, name).some(l => l !== k.line)
      ? { say: `${k.L} asks with one \\`=\\`. One \\`=\\` saves a value, it asks nothing.`, more: 'Two of them, `==`, ask if both sides are the same.', fix: 'print(n == 5)' }
      : { say: `${k.L} wants to save \\`${name}\\` inside the brackets of \\`print\\`. A \\`print\\` only shows things.`, more: 'Save it on a line of its own, and show it on the next one.', fix: 'pet = "Milo"\\nprint(pet)' }
""","""    // It has a value already, and the job asks something? Then this was meant as a question. `now = now - 4` never is one.
    const put = new RegExp(`(?<![\\\\w.])${name}\\\\s*=(?!=)\\\\s*((?:[^(),]|\\\\([^()]*\\\\))+)`).exec(noText(k.row)), piece = put && k.row.slice(put.index, put.index + put[0].length).trim()
    return (k.known.includes(name) || setOn(k, name).some(l => l !== k.line)) && /[<>]|[=!]=/.test(noText(k.answer)) && !names(put?.[1] ?? '').includes(name)
      ? { say: `${k.L} asks with one \\`=\\`. One \\`=\\` saves a value, it asks nothing.`, more: ['Two of them, `==`, ask if both sides are the same.', 'The marks that ask are `<`, `>`, `<=` and `>=`.', 'The marks that ask are `<` and `>`.'], fix: 'print(n == 5)' }
      : { say: [piece && `A \\`print\\` can only show. Put ${tick(short(piece, 40))} on a line of its own above it.`, `${k.L} wants to save \\`${name}\\` inside the brackets of \\`print\\`. A \\`print\\` only shows things.`], more: 'First comes the line that changes the value, and then the `print` that shows it.', fix: name === 'coins' ? 'cups = cups + 5\\nprint(cups)' : 'coins = coins + 5\\nprint(coins)' }
"""),
# a mark is a mark, and the sign is the board with the letters
("It is not on the list of signs I can work with.","It is not on the list of marks I can work with."),
("has the sign \\`${k.m[1]}\\` in it.","has the mark \\`${k.m[1]}\\` in it."),
("in it. The sign I know is","in it. The mark I know is"),
("['In signs like `>=`, `<=` and `!=` the `=` stands last.'","['In marks like `>=`, `<=` and `!=` the `=` stands last.', 'In marks like `>=` and `<=` the `=` stands last.'"),
("in it. I do not know that sign.`","in it. I do not know that mark.`"),
("That is not the sign for a power.","That is not the mark for a power."),
("more: ['A sign that asks goes in between, like `<` or `==`.', 'A sign that asks goes in between, like `<`.', 'A sign goes in between that says what to do with the two.']","more: ['A mark that asks goes in between, like `<` or `==`.', 'A mark that asks goes in between, like `<`.', 'A mark goes in between that says what to do with the two.']"),
("`I know a sign for that, \\`${SPOKEN[word]}\\`.`","`I know a mark for that, \\`${SPOKEN[word]}\\`.`"),
("more: ['A sign goes in between. `*` is for times, `+` for more and `-` for less.', 'A sign goes in between. `*` is for times and `-` is for less.', 'A sign goes in between. `+` is for more and `-` for less.'","more: [!/=|\\breturn\\b/.test(k.row) && 'If that line is a note for people, a `#` goes in front of it.', 'A mark goes in between. `*` is for times, `+` for more and `-` for less.', 'A mark goes in between. `*` is for times and `-` is for less.', 'A mark goes in between. `+` is for more and `-` for less.'"),
("  const right = /^\\s*(?:[A-Za-z_][\\w.]*\\s*=(?!=)|return\\b)\\s*(.+)$/.exec(noText(k.row))?.[1]\n","  const right = /^\\s*(?:[A-Za-z_][\\w.]*\\s*=(?!=)|return\\b)\\s*(.+)$/.exec(noText(k.row))?.[1] ?? /^\\s*\\d+(?:\\.\\d+)?\\s+[A-Za-z_]\\w*\\s*$/.exec(noText(k.row))?.[0]\n"),
("Then take one thing out of the row, or change the sign.'","Then take one thing out of the row, or change the mark between them.'"),
])
edit(E+'slip-look.ts',[("'Say the sum in words first. The sign on the line has to say the same.'","'Say the sum in words first. The mark on the line has to say the same.'")])
s=open(E+'java-errors.ts').read()
for a,b in [("in it. The sign I know is","in it. The mark I know is"),("'In signs like `>=`","'In marks like `>=`"),("in it. The sign for not the same is","in it. The mark for not the same is"),("has the sign \\`${sign}\\` in it. It is not on the list of signs I can","has the mark \\`${sign}\\` in it. It is not on the list of marks I can")]:
    assert s.count(a)>=1,a; s=s.replace(a,b)
open(E+'java-errors.ts','w').write(s)
edit(E+'shape.ts',[
("and see which sign you use there.'","and see which mark you use there.'"),
("/** Every night came out the same, and the nights are not: the row it shows in, and the words for it. */\n",
 """/** What is given, is another value on another night, and never comes up on that line of the code: `jars` and `eaten`. */
function unused(k: Look, row?: number): { names: string; many: boolean } | undefined {
  const sets = k.c.task.checks.map(n => given(k.c, n)), code = row === undefined ? k.c.code : rowsOf(k.c.code)[(k.line(row) ?? 0) - 1] ?? k.c.code
  const left = k.given.map(g => g.name).filter(name => new Set(sets.map(s => s.find(g => g.name === name)?.text)).size > 1 && !new RegExp(`\\\\b${name}\\\\b`).test(noText(code))), last = left.at(-1)
  return last && left.length < 4 ? { names: left.length > 1 ? `${left.slice(0, -1).map(tick).join(', ')} and ${tick(last)}` : tick(last), many: left.length > 1 } : undefined
}
/** Every night came out the same, and the nights are not: the row it shows in, and the words for it. */
"""),
("  return line ? finding(k, 'frozen-answer', same.say, 'What you are given changes from night to night. A typed value does not.', { line }) : undefined",
 "  const n = unused(k)\n  return line ? finding(k, 'frozen-answer', same.say, [n && `${n.names} ${n.many ? 'change' : 'changes'} from night to night. A typed value does not.`, 'What you are given changes from night to night. A typed value does not.'], { line }) : undefined"),
("  return same && finding(k, 'plain-moth', same.say, 'Something you are given has to reach that line, or it says the same for ever.', { row: same.row })",
 "  const n = same && unused(k, k.c.value ? undefined : same.row)\n  return same && finding(k, 'plain-moth', same.say, [n && `Use ${n.names}${k.c.value ? '' : ' on that line'}. ${n.many ? 'They change' : 'It changes'} from night to night.`, 'Something you are given has to reach that line, or it says the same for ever.'], { row: same.row })"),
("`The words are right. They stand on ${plural(k.g.length, 'line')}, and the sign has ${k.w.length}.`","`The words are right. On the sign they need ${plural(k.w.length, 'line')}, and you have ${k.g.length}.`"),
])
edit('src/content/town.ts',[("  | { kind: 'set'; /** ≤10 words */ ask: string }","  | { kind: 'set'; /** ≤10 words */ ask: string; /** how one gets there on the third night, with its numbers. Said to whoever was wrong twice */ how?: string }")])
edit('src/stage/openers/set.ts',[
("      s.glim('Read the order once more. Then look at the lanterns.')","      s.glim('Read the paper once more. Then look at the lanterns.')"),
("(host.once?.(`looks.${near.look}`) ?? true)) { s.glim(near.says); await s.stay() } else await s.rest(700)","(host.once?.(`looks.${near.look}`) ?? true)) { s.glim(near.says); await s.stay() }\n  else if (!near && o.how) { s.glim(o.how); await s.stay() } // it was wrong twice: how one gets there, step by step\n  else await s.rest(700)"),
])
P='src/content/town/places/'
edit(P+'65-first.ts',[
("opener: { kind: 'set', ask: 'What goes on the sign tonight? Two lines.' },","opener: { kind: 'set', ask: 'What goes on the sign tonight? Two lines.', how: 'Two jars hold 12. One is gone, so 11. Four more go, and 7 are left.' },"),
("tell: ['There is a new sign, `#`. I read it differently.'","tell: ['Here is a new mark, `#`. I read it differently.'"),
])
edit(P+'65-variables.ts',[("slip: 'writes the times sign from school, and I only know the star'","slip: 'writes times with an x, like in school, and I only know the star'")])
edit(P+'65-booleans.ts',[
("slip: 'has both signs the wrong way round, so he only takes anvils'","slip: 'has both marks the wrong way round, so he only takes anvils'"),
("'has the sign from school. Mine are two, first `<` and then `=`'","'has the mark from school. Mine are two, first `<` and then `=`'"),
("'has the sign from school. Mine are two, first `>` and then `=`'","'has the mark from school. Mine are two, first `>` and then `=`'"),
("'The open side of the sign looks at the bigger one. The `=` lets the edge in.'","'The open side of `<` looks at the bigger one. The `=` lets the edge in.'"),
("slip: 'uses one equals sign, and that one hangs things up'","slip: 'has only one `=` each time, and that one hangs things up'"),
("Every sign turns, and the little word too.'","Every mark turns, and the little word too.'"),
])
edit(P+'65-types.ts',[("tell: ['The same plus sign twice. Look at what stands beside it.'","tell: ['The same `+` twice. Look at what stands beside it.'")])
edit('src/stage/scene.ts',[
("    const answer = host.answer?.()\n","    const answer = this.hangs ? null : host.answer?.() // (while the sign hangs here, the house says nothing yet)\n"),
("    if (who) keep.push(who.owner.face, who.you, who.lamp)\n","    if (who) keep.push(who.owner.face, who.you, who.lamp)\n    keep.push(...(host.names?.() ?? []))\n"),
(", ...(host.names?.() ?? []).map(box => ({ box, price: 2600 }))] }","] }"),
])
edit('src/game/talk.ts',[
("return { keep: this.taken(who, i), spare: [...[i - 1, i, i + 1].flatMap(n => names(w, n)).map(b => ({ box: { x0: b.x0 - 8, y0: b.y0 - 8, x1: b.x1 + 8, y1: b.y1 + 8 }, price: 4000 })), {","return { keep: [...this.taken(who, i), ...[i - 1, i, i + 1].flatMap(n => names(w, n))], spare: [{"),
])
