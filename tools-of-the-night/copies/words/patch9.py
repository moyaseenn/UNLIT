def edit(p, subs):
    s=open(p).read()
    for a,b in subs:
        assert s.count(a)>=1,(p,a[:90]); s=s.replace(a,b,1)
    open(p,'w').write(s)
edit('src/game/talk.ts',[
("      along: true, ready: () => who.there, within: { x0: 14, y0: 14, x1: innerWidth - 14, y1: innerHeight * 0.86 },",
 "      along: true, ready: () => who.there && !this.leaves, within: { x0: 14, y0: 14, x1: innerWidth - 14, y1: innerHeight * 0.82 },"),
("map(box => ({ box, price: 1500 }))","map(b => ({ box: { x0: b.x0 - 8, y0: b.y0 - 8, x1: b.x1 + 8, y1: b.y1 + 8 }, price: 4000 }))"),
("  private run = 0; private was = NaN; private near = Infinity\n",
 "  private run = 0; private was = NaN; private near = Infinity\n  /** we have stood beside them and run on: nobody opens a paper behind our back */\n  private leaves = false\n"),
("this.near = Math.min(this.near, off)\n","this.near = Math.min(this.near, off)\n    this.leaves = this.near < 3 && off > this.near + 0.5 && Math.abs(this.run) > 1.5 && (x - this.who.along) * this.run > 0\n"),
])
edit('src/stage/scene.ts',[
("...(host.names?.() ?? []).map(box => ({ box, price: 260 }))","...(host.names?.() ?? []).map(box => ({ box, price: 2600 }))"),
])
edit('src/stage/room.ts',[
("  was?: Spot | null\n}","  was?: Spot | null\n  /** the side its tongue leaves it on right now. To hang it round the other way it has to roll up first, so that has to be worth it */\n  side?: Side | null\n}"),
("  if (r.was) cost += (Math.hypot(b.x0 - r.was.x, b.y0 - r.was.y) / letter) * 0.6\n","  if (r.was) cost += (Math.hypot(b.x0 - r.was.x, b.y0 - r.was.y) / letter) * 0.6\n  if (r.side && sideOf(b, m, letter) !== r.side) cost += 60\n"),
])
edit('src/stage/say.ts',[
("  private best(sizes: Block[], mouth: Mouth, was: Spot | null): { found: Found; on: Room } {","  private best(sizes: Block[], mouth: Mouth, was: Spot | null, side: Side | null = null): { found: Found; on: Room } {"),
("letter: letterSize(), was }, found = room(on)","letter: letterSize(), was, side }, found = room(on)"),
("this.best(sizes, mouth, this.place && { x: this.place.x0, y: this.place.y0 })","this.best(sizes, mouth, this.place && { x: this.place.x0, y: this.place.y0 }, !fresh && this.o.along && now?.by === this && !now.shut && now.turn === this.turn ? now.side : null)"),
])
edit('src/engine/explain/python-errors.ts',[
("say: `${k.L} has \\`${name}\\` in quotes, so I take the word and not what is in it. A word and a number cannot be compared.`","say: [`${k.L} has \\`${name}\\` in quotes, so I take the word, and not what is in it.`, `${k.L} has a name in quotes, so I take the word, and not what is in it.`]"),
("    return { say: `${k.L} begins \\`${name}\\`, with its \\`:\\` and the lines under it. The word \\`def\\` is missing in front.`, more: '`def` says that a new function begins here.', fix: FORMS.def }",
 "    return { say: [`${k.L} says what \\`${name}\\` does. The word \\`def\\` is missing in front of it.`, `${k.L} says what a function does. The word \\`def\\` is missing in front of it.`], more: 'With `def` in front I know that a new function begins here.', fix: FORMS.def }"),
])
edit('src/engine/explain/slip-words.ts',[
("`\\`${one}\\` is another one in every round. Whoever adds that adds them all up.`","`Every time round, \\`${one}\\` is the next one. Add that, and they add up.`"),
])
s=open('src/engine/explain/shape.ts').read()
a=s.index("  if (/^<class 'type'>$/.test(text)"); b=s.index("\n",a)+1; line=s[a:b]; s=s[:a]+s[b:]
key="  if (k.c.lang !== 'python' || /^<|[[(, ]<\\w/.test(want)) return undefined\n"
assert s.count(key)==1
line=line.replace("[`${came} \\`type\\` stands there alone, so it tells about itself.`]","[`${k.came(i)} ${tick(short(text, 30))}. \\`type\\` stands there alone, so it tells about itself.`, `\\`type\\` stands there alone, so it tells about itself.`]")
s=s.replace(key,"  if (k.c.lang === 'python' && "+line.strip()[4:]+"\n"+key)
open('src/engine/explain/shape.ts','w').write(s)
