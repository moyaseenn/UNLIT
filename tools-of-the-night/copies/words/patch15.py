import sys
root='/Users/yaseenmo/Developer/unlit-try/live/words/src/'
def edit(name, pairs):
    p=root+name; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(name,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)

edit('world/scrap.ts',[
("""export interface Lie { x: number; y: number; t: Tongue; grow: number; open: number; foot: number }""",
 """export interface Lie { x: number; y: number; t: Tongue; grow: number; open: number; foot: number; behind?: Rect | null }"""),
("""    for (let i = 0; i < 2 * TN * (TM + 1); i++) uv.push(0, 0)
    for (const back of [0, 1]) for (let i = 0; i + 1 < TN; i++) for (let j = 0; j < TM; j++) { const a = first + (back * TN + i) * (TM + 1) + j, b = a + 1, c = a + TM + 2, d = a + TM + 1; if (back) idx.push(a, b, c, a, c, d); else idx.push(a, c, b, a, d, c) }
""",
"""    for (let i = 0; i < 4 * TN * (TM + 1); i++) uv.push(0, 0)
    for (const part of [0, 1, 2, 3]) for (let i = 0; i + 1 < TN; i++) for (let j = 0; j < TM; j++) { const a = first + (part * TN + i) * (TM + 1) + j, b = a + 1, c = a + TM + 2, d = a + TM + 1; if (part % 2) idx.push(a, b, c, a, c, d); else idx.push(a, c, b, a, d, c) }
"""),
("""key = [o.x, o.y, t.tip.x, t.tip.y, t.root.x, t.root.y, grow * 200, o.open * 400].map(v => v.toFixed(1)).join()""",
 """key = [o.x, o.y, t.tip.x, t.tip.y, t.root.x, t.root.y, grow * 200, o.open * 400, ...(o.behind ? [o.behind.x0, o.behind.y0, o.behind.x1, o.behind.y1] : [])].map(v => v.toFixed(1)).join()"""),
])
s=open(root+'world/scrap.ts').read()
a=s.index("    // the tongue: a horn that bends from the edge to the mouth"); b=s.index("    for (const name of ['position', 'normal', 'aUV']) at[name]!.needsUpdate = true")
s=s[:a]+"""    // The tongue: a horn that bends from the edge to the mouth, a little hollow like a leaf. Its last two rows lie on the sheet.
    const from = this.flat.length, half = o.foot / DOTS, rx = (t.root.x - wide) / DOTS, ry = (high - t.root.y) / DOTS, zr = this.lift(rx - cx, ry - cy) * Math.min(1, F / 0.35)
    /** how far it is from the sheet to here, along its middle: the paint goes on from there */
    const way: number[] = Array.from({ length: WAY + 1 }, () => 0); for (let i = WAY - 1, was = along(t, 1); i >= 0; i--) { const p = along(t, i / WAY); way[i] = way[i + 1]! + Math.hypot(p.x - was.x, p.y - was.y) / DOTS; was = p }
    /** a corner of it: c1 along it (0 the mouth, 1 the edge of the sheet), so much further onto the sheet, c across (-1 to 1) */
    const horn = (c1: number, more: number, c: number): { X: number; Y: number; sx: number; sy: number; fat: number } => {
      const on = along(t, c1), e = 0.02, n0 = along(t, Math.max(0, c1 - e)), n1 = along(t, Math.min(1, c1 + e)), dx = n1.x - n0.x, dy = n0.y - n1.y, l = Math.hypot(dx, dy) || 1, sx = -dy / l, sy = dx / l
      const fat = 0.012 + (half - 0.012) * c1 ** 1.15 + half * 0.8 * Math.max(0, (c1 - 0.66) / 0.34) ** 2.2; return { X: (on.x - wide) / DOTS + ax * more + sx * fat * c, Y: (high - on.y) / DOTS + ay * more + sy * fat * c, sx, sy, fat }
    }
    // What hangs in front of it (the boards of the nights) hides a piece of it: it goes in behind them on one side and comes out on the other. For every lane, where that is
    const box = o.behind, hid = (c1: number, c: number): boolean => { const { X, Y } = horn(c1, 0, c), x = wide + (tx + (X - tx) * grow) * DOTS, y = high - (ty + (Y - ty) * grow) * DOTS; return !!box && x > box.x0 && x < box.x1 && y > box.y0 && y < box.y1 }
    const lanes = Array.from({ length: TM + 1 }, (_, j) => (j / TM) * 2 - 1), cuts = lanes.map((c): [number, number] | null => {
      if (!box) return null; let a = -1, b = -1
      for (let i = 0; i <= WAY; i++) if (hid(i / WAY, c)) { if (a < 0) a = i / WAY; b = i / WAY }
      if (a < 0) return null
      const edge = (free: number, under: number): number => { for (let n = 0; n < 9; n++) { const m = (free + under) / 2; if (hid(m, c)) under = m; else free = m } return free }
      return [a ? edge(a - 1 / WAY, a) : 0, b < 1 ? edge(b + 1 / WAY, b) : 1]
    }), cut = cuts.filter(q => q !== null), mid = cut.length ? cut.reduce((n, q) => n + q[0] + q[1], 0) / cut.length / 2 : 0
    for (const part of [0, 1]) for (let i = 0; i < TN; i++) for (let j = 0; j <= TM; j++) {
      // the first part is the end at the mouth, as long as something hides the middle. The second one is all the rest
      const [a, b] = cuts[j] ?? [mid, mid], q = i / (TN - 3), more = part && q > 1 ? 0.05 * (i - TN + 3) : 0, c1 = part ? b + (1 - b) * Math.min(1, q) : a * (i / (TN - 1)), c = lanes[j]!
      const { X, Y, sx, sy, fat } = horn(c1, more, c), free = 1 - c1, z = zr * c1 + 0.05 * c * c * free + 0.006, tilt = c * 0.55 * Math.min(1, free * 3), n = c1 * WAY, n0 = Math.min(WAY - 1, Math.floor(n)), run = -(way[n0]! + (way[n0 + 1]! - way[n0]!) * (n - n0))
      for (const back of [0, 1]) {
        const k = from + ((part * 2 + back) * TN + i) * (TM + 1) + j, d = back ? -1 : 1; set(k, X, Y, z + (d * THICK) / 2, -sx * tilt * d, -sy * tilt * d, d)
        // the paint goes on from the sheet without a seam, and belongs to the paper: when the tongue gets longer it doesn't slide
        U[k * 2] = rx - cx + 7 + ax * (more + run) - ay * fat * c; U[k * 2 + 1] = ry - cy + 3 + ay * (more + run) + ax * fat * c
      }
    }
"""+s[b:]
s=s.replace("""const TN = 17, TM = 4
""","""const TN = 17, TM = 4
/** and so many steps along it, to find out what hides it */
const WAY = 48
""")
s=s.replace("""foot: half as wide as the tongue is where it leaves the paper, in dot""","""behind: a box on the page with something in it that hangs in front of the tongue. foot: half as wide as the tongue is where it leaves the paper, in dot""",1)
open(root+'world/scrap.ts','w').write(s)

edit('stage/say.ts',[
("""  lay(o: { x: number; y: number; t: Tongue; grow: number; open: number; foot: number }): void""",
 """  lay(o: { x: number; y: number; t: Tongue; grow: number; open: number; foot: number; behind?: Rect | null }): void"""),
("""    press.paper?.lay({ x, y, t, grow, open, foot: em * 0.6 })""","""    press.paper?.lay({ x, y, t, grow, open, foot: em * 0.6, behind: this.o.behind?.() ?? null })"""),
("""  rows?: number
}

/** What the words are written on.""","""  rows?: number
  /** what hangs in front of the tongue: that goes behind it and comes out on the other side. Asked in every picture, because the sign can still be moving */
  behind?: () => Rect | null
}

/** What the words are written on."""),
])
edit('stage/nights.ts',[
("""  /** `open` nights can be looked at before anything runs.""","""  /** All of them with the two bars they hang between, as a box on the page. Null while there are none. */
  get box(): { x0: number; y0: number; x1: number; y1: number } | null {
    if (this.el.hidden) return null
    const r = [...this.el.querySelectorAll('.night')].map(e => e.getBoundingClientRect()).filter(q => q.width > 2), a = r[0], b = r[r.length - 1]
    return a && b ? { x0: a.left - 6, y0: a.top - 14, x1: a.right + 6, y1: b.bottom + 9 } : null
  }

  /** `open` nights can be looked at before anything runs."""),
])
edit('stage/board.ts',[
("""  /** how far down on the page it reaches while it hangs small under a sign, null while nothing hangs there */""",
"""  /** what stands there right now */
  readonly shown?: Shape | null
  /** how far down on the page it reaches while it hangs small under a sign, null while nothing hangs there */"""),
])
edit('stage/scene.ts',[
("""    const { board } = this.host, h = this.stage.plan.tell, rows = board.low == null || !h ? [] : this.goal(this.night)?.rows ?? []
    return rows.flatMap((row, r) => {""","""    const { board } = this.host, h = this.stage.plan.tell; if (board.low == null || !h) return []
    // what it should say, and what it says right now
    return [this.goal(this.night), board.shown].flatMap(s => s?.rows.map((row, r) => ({ row, r })) ?? []).flatMap(({ row, r }) => {"""),
("""      voice: 'glim', clear: () =>""","""      voice: 'glim', behind: () => stage.nights.box, clear: () =>"""),
])
edit('stage/floor.ts',[
("""const each = (n: number): number => (n > 1 ? Math.max(280, Math.min(520, 2800 / n)) : 80)""","""const each = (n: number): number => (n > 1 ? Math.max(330, Math.min(800, 3600 / n)) : 80)"""),
("""/** So long one of n nights is there to be read, in ms. Few of them get half a second each, and many together never take longer than about three. */""","""/** So long one of n nights is there to be read, in ms. Few of them get most of a second each, and many together never take much longer than those. */"""),
("""this.fast ? 40 : spec.queue || spec.ride ? ms * 2.4 : ms, false)""","""this.fast ? 40 : spec.queue || spec.ride ? ms * 1.5 : ms, false)"""),
("""this.pass(report, i, Math.min(420, each(n)))""","""this.pass(report, i, Math.min(560, each(n)))""") if False else ("""  private fault: { line: number; text: string } | null = null""","""  private fault: { line: number; text: string } | null = null"""),
("""    this.fault = error && said.line && !said.file ?""","""    this.fault = said.line && !said.file ?"""),
("""    this.soon = window.setTimeout(() => {
      if (s.signal.aborted || this.busy || this.last || stage.glim.up || stage.editor.code !== code || !host.once?.(lines > 1 ? 'light' : 'enter')) return""","""    // whoever has fewer lines than it takes is only thinking, and hears it much later
    const all = lines >= Math.min(...s.spec.answers.map(a => a.trimEnd().split('\\n').length))
    this.soon = window.setTimeout(() => {
      if (s.signal.aborted || this.busy || this.last || stage.glim.up || stage.editor.code !== code || !host.once?.(lines > 1 ? 'light' : 'enter')) return"""),
("""    }, lines > 1 ? 1700 : 600)""","""    }, lines === 1 ? 600 : all ? 1700 : 14000)"""),
])
