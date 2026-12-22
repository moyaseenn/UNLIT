def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1, (p, s.count(a), a[:100])
        s=s.replace(a,b)
    open(p,'w').write(s)
edit('src/stage/floor.ts',[
("    void host.sign?.(true)\n  }\n","  }\n\n  private hung = false\n  /** The sign comes down with its first program on it. After that it hangs there. */\n  private async hang(): Promise<void> {\n    if (this.hung) return\n    this.hung = true\n    await this.s.until(this.s.host.sign?.(true) ?? Promise.resolve())\n  }\n"),
("    stage.code.classList.add('fixed')\n    await this.unfold(spec.folder)\n","    stage.code.classList.add('fixed')\n    await this.hang()\n    await this.unfold(spec.folder)\n"),
("    s.lanterns(0)\n    await this.unfold(spec.task.exercise)\n","    s.lanterns(0)\n    await this.hang()\n    await this.unfold(spec.task.exercise)\n"),
])
edit('src/stage/stage.ts',[
("""      this.slip.style.left = `${p.slip.x0}px`
      this.slip.style.top = `${p.slip.y0}px`
      this.slip.style.width = `${p.slip.x1 - p.slip.x0}px`
      const w = this.slip.offsetWidth
""","""      // the sheet is as wide as its words
      const most = p.slip.x1 - p.slip.x0, words = document.createRange()
      this.slip.style.width = `${most}px`
      words.selectNodeContents(this.slipWords)
      const lines = [...words.getClientRects()], pad = parseFloat(getComputedStyle(this.slipWords).fontSize) * 2.6
      const wide = this.big || !lines.length ? most : Math.min(most, Math.max(...lines.map(r => r.right)) - Math.min(...lines.map(r => r.left)) + pad)
      this.slip.style.left = `${this.big || this.need.lamps ? p.slip.x0 : (p.slip.x0 + p.slip.x1 - wide) / 2}px`
      this.slip.style.top = `${p.slip.y0}px`
      this.slip.style.width = `${wide}px`
      const w = this.slip.offsetWidth
"""),
("this.wire.place(p.wire.x1 - p.wire.x0, p.wire.y1 - p.wire.y0, Math.max(13, p.u * 2.62), busy ? p.slip.x1 - p.slip.x0 + p.u * 2 : 0)","this.wire.place(p.wire.x1 - p.wire.x0, p.wire.y1 - p.wire.y0, Math.max(13, p.u * 2.62), busy ? this.slip.offsetLeft + this.slip.offsetWidth - p.wire.x0 + p.u * 2 : 0)"),
])
edit('src/stage/stage.css',[("font-size: var(--words); line-height: 1.36; text-wrap: pretty;","font-size: var(--words); line-height: 1.36; text-wrap: balance;")])
edit('src/world/shot.ts',[
("  '1': [{ owner: 1.95, you: 3.15 }, { owner: 3.85, you: 4.9 }, { owner: -3.8, you: -2.6 }, { owner: 3.6, you: 2.3 }],\n  '-1': [{ owner: -3.75, you: -2.5 }, { owner: -4.95, you: -4.05 }, { owner: 2.1, you: 3.3 }, { owner: -3.6, you: -2.75 }],\n",
 "  '1': [{ owner: 1.8, you: 3.3 }, { owner: 3.6, you: 4.95 }, { owner: -3.85, you: -2.35 }, { owner: 3.6, you: 2.3 }],\n  '-1': [{ owner: -3.85, you: -2.35 }, { owner: -4.95, you: -3.95 }, { owner: 1.95, you: 3.45 }, { owner: -3.6, you: -2.6 }],\n"),
("  const x0 = Math.min(b.x0 - 0.15, you[0] - 0.4, alone ? 9 : owner[0] - BACK), x1 = Math.max(b.x1 + 0.15, you[0] + LANTERN)\n  const s = Math.min(f.h * TALL.house, (f.w * 0.95) / (x1 - x0)), y = climb * H\n",
 "  const x0 = Math.min(b.x0 - 0.15, you[0] - 0.4, alone ? 9 : owner[0] - BACK, climb ? 9 : -5.3), x1 = Math.max(b.x1 + 0.15, you[0] + LANTERN, climb ? -9 : 5.3) // on the ground floor the whole front\n  const s = Math.min(f.h * TALL.house, (f.w * 0.95) / (x1 - x0)), y = climb * H\n"),
])
edit('src/world/lot.ts',[
("  { from: ROOF, to: PERCH, x0: -AREA / 2, x1: AREA / 2 },\n","  { from: ROOF, to: PERCH, x0: -AREA / 2, x1: 1.6 }, // on the roof you stand beside the letters\n"),
])
