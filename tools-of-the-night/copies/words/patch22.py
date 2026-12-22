def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:120]); s=s.replace(a,b)
    open(p,'w').write(s); print(p,'ok')
edit('src/stage/say.ts',[
("""  /** The answer goes along to the next paper, because that says something about it. */
""","""  /** What stands on the slip has become longer. If it doesn't fit there any more, the paper moves over together with it. */
  grown(): void { if (this.slip) { this.slip.h = this.slip.el.offsetHeight; if (this.up) this.find(false) } }
  /** The answer goes along to the next paper, because that says something about it. */
"""),
("""    const hangs = this.slip ? this.slip.h : 0, sizes = hangs ? this.blocks.map(b => ({ ...b, h: b.h + hangs })) : this.blocks // (a slip needs room too)
""","""    // a slip needs room too, and it may be wider than its paper
    const hangs = this.slip?.h ?? 0, wide = this.slip?.el.offsetWidth ?? 0, beside = (b: Block): number => Math.max(0, (wide - b.w) / 2), sizes = hangs ? this.blocks.map(b => ({ ...b, w: b.w + beside(b) * 2, h: b.h + hangs })) : this.blocks
"""),
("""    if (!fresh && old && size && Math.abs(old.x1 - old.x0 - size.w) < 1 && old.x1 <= innerWidth - EDGE && old.y1 <= innerHeight - EDGE) { const p = price(old, on); if (!p.hit && p.cost < best.cost + 45) best = { ...old, free: true, bend: p.bend, lean: p.lean, cost: p.cost } }
    this.place = best;""","""    if (!fresh && old && size && Math.abs(old.x1 - old.x0 - size.w) < 1) {
      const more = beside(size), all = { ...old, x0: old.x0 - more, x1: old.x1 + more, y1: old.y0 + size.h + hangs }, p = price(all, on)
      if (!p.hit && p.cost < best.cost + 45 && all.x0 >= EDGE && all.x1 <= innerWidth - EDGE && all.y1 <= innerHeight - EDGE) best = { ...all, free: true, bend: p.bend, lean: p.lean, cost: p.cost }
    }
    const more = beside(this.blocks[best.size]!); this.place = { ...best, x0: best.x0 + more, x1: best.x1 - more };"""),
("""wide = el.offsetWidth, at = side !== 'down' ? x + (w - wide) / 2 :""","""wide = el.offsetWidth, at = side !== 'down' || wide > w - em * 1.2 ? x + (w - wide) / 2 :"""),
])
edit('src/stage/scene.ts',[
("""    const { stage } = this, { flame } = stage; let stands = 0, waits = 0
""","""    const { stage } = this, { flame } = stage; let stands = stage.glim.up ? 9 : 0, waits = 0 // (while it's talking it stands there already)
"""),
])
edit('src/stage/openers/ask.ts',[
("""      cut()
      await s.aside(el)
""","""      cut()
      stage.glim.grown()
      await s.rest(260, false)
"""),
])
