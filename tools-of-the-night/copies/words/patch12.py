# the answer stays on Glim's paper: it hung on the question, and then it hangs on the paper that says why
def swap(p,pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:90])
        s=s.replace(a,b)
    open(p,'w').write(s)
swap('src/stage/say.ts',[
("""  /** a slip that hangs on the lower edge of its paper: the answer is written right under the question. home: where the page begins for it */
  private slip: { el: HTMLElement; x: number; y: number; h: number } | null = null
""","""  /**
   * A slip that hangs on the lower edge of its paper: the answer is written right under the question, and when it was wrong it hangs under the reason after that. x, y: where the page
   * begins for it. at: where it lies. moves: where it comes from on its way to the next paper, and its box there, which is in nobody's way
   */
  private slip: { el: HTMLElement; x: number; y: number; h: number; at: Spot; moves?: Spot & { box: Rect } } | null = null
"""),
("""    if (fresh) { this.holds(null); this.text = text;""","""    if (fresh) { if (this.slip?.el.isConnected && this.slip.el.matches('.right, .wrong')) this.carries(this.slip.el); else this.holds(null); this.text = text;"""),
("""    this.slip = { el, x: home?.left ?? 0, y: home?.top ?? 0, h: el.offsetHeight }; if (this.up) this.find(true)
  }
""","""    this.slip = { el, x: home?.left ?? 0, y: home?.top ?? 0, h: el.offsetHeight, at: { x: el.offsetLeft, y: el.offsetTop } }; if (this.up) this.find(true)
  }
  /** The answer goes along to the next paper, because that says something about it. */
  private carries(el: HTMLElement): void {
    const { left, top, right, bottom } = el.getBoundingClientRect(); el.style.opacity = ''
    this.slip = { ...this.slip!, h: el.offsetHeight, moves: { ...this.slip!.at, box: { x0: left, y0: top, x1: right, y1: bottom } } }
  }
"""),
("""    const { within, clear } = this.o, { keep, spare } = clear?.() ?? { keep: [], spare: undefined }
""","""    const { within, clear } = this.o, { keep: all, spare } = clear?.() ?? { keep: [], spare: undefined }, own = this.slip?.moves?.box
    const keep = own ? all.filter(k => Math.abs(k.x0 - own.x0) + Math.abs(k.y0 - own.y0) + Math.abs(k.x1 - own.x1) > 12) : all // (the slip that comes along isn't in its way)
"""),
("""      el.style.left = `${(at - this.slip.x).toFixed(1)}px`; el.style.top = `${(y + h - em * 0.3 - this.slip.y).toFixed(1)}px`; el.style.opacity = open.toFixed(3)
""","""      const to = { x: at - this.slip.x, y: y + h - em * 0.3 - this.slip.y }, { moves } = this.slip
      if (!moves) { this.slip.at = to; el.style.opacity = open.toFixed(3) }
      // while the old paper rolls up it hangs still, and while the new one rolls out it slides under it
      else if (s.turn === this.turn && !s.shut) { const q = s.t * s.t * (3 - 2 * s.t); this.slip.at = { x: moves.x + (to.x - moves.x) * q, y: moves.y + (to.y - moves.y) * q } }
      el.style.left = `${this.slip.at.x.toFixed(1)}px`; el.style.top = `${this.slip.at.y.toFixed(1)}px`
"""),
])
