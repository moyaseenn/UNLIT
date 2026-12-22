def sub(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1, (p, s.count(a), a[:140])
        s=s.replace(a,b)
    open(p,'w').write(s)
sub('src/stage/say.ts', [
 ("  up = false\n\n  constructor(_near?: HTMLElement) {", "  up = false\n  /** a slip that hangs on the lower edge of its paper: the answer is written right under the question. home: where the page begins for it */\n  private slip: { el: HTMLElement; x: number; y: number; h: number } | null = null\n\n  constructor(_near?: HTMLElement) {"),
 ("    if (fresh) { this.text = text;", "    if (fresh) { this.holds(null); this.text = text;"),
 ("  hide(): void {\n    if (!this.up) return\n", "  /** This slip hangs on the paper from now on and comes and goes with it. With other words or null it stays where it is. */\n  holds(el: HTMLElement | null): void {\n    if (this.slip) { delete this.slip.el.dataset.held; this.slip.el.style.opacity = '' }\n    if (!el) { this.slip = null; return }\n    const home = el.offsetParent?.getBoundingClientRect(); el.dataset.held = ''; el.style.opacity = '0'\n    this.slip = { el, x: home?.left ?? 0, y: home?.top ?? 0, h: el.offsetHeight }; if (this.up) this.find(true)\n  }\n  hide(): void {\n    if (!this.up) return\n"),
 ("    let { found: best, on } = this.best(this.blocks, mouth, this.place && { x: this.place.x0, y: this.place.y0 })\n",
  "    const hangs = this.slip ? this.slip.h : 0, sizes = hangs ? this.blocks.map(b => ({ ...b, h: b.h + hangs })) : this.blocks // (a slip needs room too)\n    let { found: best, on } = this.best(sizes, mouth, this.place && { x: this.place.x0, y: this.place.y0 })\n"),
 ("    this.lies = { x0: x, y0: y, x1: x + w, y1: y + h, tip: t.tip, tongue: t, open: s.t >= 1 }\n",
  "    this.lies = { x0: x, y0: y, x1: x + w, y1: y + h, tip: t.tip, tongue: t, open: s.t >= 1 }\n    if (this.slip) {\n      // it hangs beside the tongue when that comes out below, and else in the middle\n      const { el } = this.slip, wide = el.offsetWidth, at = side !== 'down' ? x + (w - wide) / 2 : t.root.x > x + w / 2 ? x + em * 0.6 : x + w - wide - em * 0.6\n      el.style.left = `${(at - this.slip.x).toFixed(1)}px`; el.style.top = `${(y + h - em * 0.3 - this.slip.y).toFixed(1)}px`; el.style.opacity = open.toFixed(3)\n    }\n"),
])
sub('src/stage/stage.ts', [(".wire:not(.behind) .room, .answer, .album'))", ".wire:not(.behind) .room, .answer:not([data-held]), .album'))")])
sub('src/stage/openers/ask.ts', [
 (" * A question of Glim's that you answer by typing. A slip of paper lies under the\n * code, you write on it and press Enter.", " * A question of Glim's that you answer by typing. A slip of paper hangs on the\n * question, you write on it and press Enter."),
 ("  const at = s.asks(question, size * 2.2, size * 7)\n", "  s.glim(question)\n"),
 ("  el.style.cssText = `left:${at.x}px;top:${at.y}px;font-size:${size}px`\n", "  el.style.fontSize = `${size}px`\n"),
 ("  box.addEventListener('input', fit)\n  fit()\n", "  box.addEventListener('input', fit)\n  fit()\n  stage.glim.holds(el)\n"),
])
print('ok')
