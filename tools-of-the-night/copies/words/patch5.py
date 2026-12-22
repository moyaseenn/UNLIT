def sub(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1, (p, s.count(a), a[:140])
        s=s.replace(a,b)
    open(p,'w').write(s)
sub('src/stage/say.ts', [
 ("/** what lies on the paper right now. mx, my: the mouth it goes along with, without the nodding */\ninterface Sheet { by: Say; turn: number;",
  "/** what lies on the paper right now. at: whose mouth its tongue ends at, from the first moment to the last, because one paper belongs to one person. mx, my: that mouth, without the nodding */\ninterface Sheet { by: Say; turn: number; at: () => Mouth; along: boolean;"),
 ("    this.find(fresh)\n  }\n  /** This slip hangs", "    else if (now?.by === this) now.at = this.at\n    this.find(fresh)\n  }\n  /** This slip hangs"),
 ("    return { by: this, turn: this.turn, block,", "    return { by: this, turn: this.turn, at: this.at, along: !!this.o.along, block,"),
 ("    const m = this.at(), em = this.em, { block: { w, h }, side } = s\n    if (this.up && !s.shut) {\n      // it goes along with whoever talks, but it doesn't nod with their head\n      if (this.o.along) { const dx",
  "    const m = s.at(), em = this.em, { block: { w, h }, side } = s\n    // it goes along with whoever talks, also while it rolls up, but it doesn't nod with their head\n    if (s.along) { const dx"),
 ("s.x += dx * k; s.y += dy * k }\n      // and it glides", "s.x += dx * k; s.y += dy * k }\n    if (this.up && !s.shut) {\n      // it glides"),
 ("this.at(), this.em) > REACH * 1.3 }", "s.at(), this.em) > REACH * 1.3 }"),
])
sub('src/game/talk.ts', [
 ("    if (this.who && this.who !== who) this.who.voice = 0\n    this.who = who;", "    if (this.who && this.who !== who) this.who.voice = 0\n    if (this.who !== who) this.off = { on: false, x: 0, y: 0, looks: 0 }\n    const off = this.off; this.who = who;"),
 ("this.say.show(text, () => this.mouth(who), {", "this.say.show(text, () => this.mouth(who, off), {"),
 ("  private mouth(who: Folk): Mouth {", "  private mouth(who: Folk, o = this.off): Mouth {"),
 ("    if (!out) { const o = this.off; return o.on ?", "    if (!out) return o.on ?"),
 ("far: p.far! * 0.4 } : p }\n", "far: p.far! * 0.4 } : p\n"),
 ("box, price: 260 }))", "box, price: 1500 }))"),
])
print('ok')
