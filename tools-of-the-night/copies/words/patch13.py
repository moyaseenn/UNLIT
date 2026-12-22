def swap(p,pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:110])
        s=s.replace(a,b)
    open(p,'w').write(s)
# 1. somebody who looks away from their paper: its tongue comes from behind, to their cheek, and never round over their eyes
swap('src/stage/room.ts',[
("""/** How the tongue goes from this sheet to that mouth: from the front of whoever looks to a side, from under the chin or over the brow of somebody who looks at us, and never across the face. */
""","""/**
 * How the tongue goes from this sheet to that mouth: from the front of whoever looks to a side, from under the chin or over the brow of somebody who looks at us, and never across the face.
 * When the whole paper hangs behind their back it comes from there, level with the mouth, to their cheek: round to the front it would run over their eyes.
 */
"""),
("""flat = side === 'left' || side === 'right', front = Math.abs(looks) > 0.25 ? Math.sign(looks) : 0
""","""flat = side === 'left' || side === 'right', ahead = Math.abs(looks) > 0.25 ? Math.sign(looks) : 0
  const front = (ahead > 0 && b.x1 < m.x + letter) || (ahead < 0 && b.x0 > m.x - letter) ? -ahead : ahead
"""),
# 2. what a tongue runs over, for the price and for whoever looks again later
("""/** What a place costs, less is better.""","""/** How many of its steps run over something, and how many of those over something nearer to us, behind which it only passes. */
export function crosses(t: Tongue, keep: readonly Keep[], letter: number): { over: number; behind: number } {
  let over = 0, behind = 0
  for (let i = 1; i < 12; i++) {
    const p = along(t, i / 12), half = letter * thick(i / 12)
    for (const q of keep) if (!q.area && p.x > q.x0 - half && p.x < q.x1 + half && p.y > q.y0 - half && p.y < q.y1 + half && !inside(t.tip, q)) { if (q.front) behind++; else over++; break }
  }
  return { over, behind }
}

/** What a place costs, less is better."""),
("""    const t = tongue(b, m, letter, undefined, k); let more = (k - BENDS[0]) * 6
    for (let i = 1; i < 12; i++) {
      const p = along(t, i / 12), half = letter * thick(i / 12)
      for (const q of r.keep) if (!q.area && p.x > q.x0 - half && p.x < q.x1 + half && p.y > q.y0 - half && p.y < q.y1 + half && !inside(t.tip, q)) { more += q.front ? 4 : 60; break }
      if (h2 && i > 1 && Math.hypot(p.x - h2.x, p.y - h2.y) < h2.r * 1.12) more += 40
    }
""","""    const t = tongue(b, m, letter, undefined, k), on = crosses(t, r.keep, letter); let more = (k - BENDS[0]) * 6 + on.over * 60 + on.behind * 4
    if (h2) for (let i = 2; i < 12; i++) { const p = along(t, i / 12); if (Math.hypot(p.x - h2.x, p.y - h2.y) < h2.r * 1.12) more += 40 }
"""),
])
# 3. a fault that is gone: Glim doesn't go on saying it
swap('src/stage/floor.ts',[
("""const oneLine = (code: string): boolean => !code.includes('\\n')
""","""/** Is everything closed again that this line opens? */
const closed = (line: string): boolean => {
  const row = line.replace(/\\\\./g, '').replace(/"[^"]*"|'[^']*'/g, 'x'), count = (all: RegExp): number => row.match(all)?.length ?? 0
  return !/["']/.test(row) && count(/[([{]/g) === count(/[)\\]}]/g)
}
const oneLine = (code: string): boolean => !code.includes('\\n')
"""),
("""    // What Glim said about the last run stays up while you act on it.
    if (stage.glim.up) s.glimAgain()
""","""    // What Glim said about the last run stays up while you act on it. Only when it was about a line that couldn't work, and that line is another one now, it's no longer true: then it goes.
    if (stage.glim.up) s.glimAgain()
    clearTimeout(this.eased)
    const { fault } = this, line = fault && stage.editor.lineText(fault.line)
    if (fault && stage.glim.up && line !== fault.text && closed(line!)) this.eased = window.setTimeout(() => {
      if (s.signal.aborted || this.busy || this.fault !== fault || stage.editor.code !== code) return
      this.fault = null; this.said = null; stage.glim.hide(); stage.flame.mood = 'calm'; this.prompts()
    }, 900)
"""),
("""  /** Look at one night: its lanterns, its goal, and what your program last said there. */
""","""  /** the line that couldn't work in the last run, as it was then */
  private fault: { line: number; text: string } | null = null
  private eased = 0

  /** Look at one night: its lanterns, its goal, and what your program last said there. */
"""),
("""    await this.sit(said, report.error ?? (night === null ? undefined : report.checks[night]?.error))
""","""    const error = report.error ?? (night === null ? undefined : report.checks[night]?.error)
    this.fault = error && said.line && !said.file ? { line: said.line, text: s.stage.editor.lineText(said.line) } : null
    await this.sit(said, error)
"""),
])
# 4. how a line gets back to the edge: said once, when the next line belongs further out (the beginner had to guess it in house 6)
swap('src/stage/floor.ts',[
("""    if (this.hint) { this.hint = false; stage.glim.hide() }
    if (!this.many || !finished(code)) return
""","""    if (this.hint) { this.hint = false; stage.glim.hide() }
    const out = this.outer(code)
    if (out !== null && !stage.glim.up) {
      this.soon = window.setTimeout(() => {
        if (s.signal.aborted || this.busy || this.last || stage.glim.up || stage.editor.code !== code || !host.once?.('edge')) return
        this.hint = true
        s.glim(`\\`${/Mac|iP/.test(navigator.platform) ? 'delete' : 'Backspace'}\\` takes this line ${out ? 'one step back out' : 'back to the edge'}.`)
      }, 1100)
      return
    }
    if (!this.many || !finished(code)) return
"""),
("""  /** What the corner says Enter does: true while it goes to another gap. */
""","""  /** An empty line stands further in than the next one in the answer: how far in that one belongs. Null when there is nothing to say about it. */
  private outer(code: string): number | null {
    const { spec, stage } = this.s; if (spec.lang !== 'python' || spec.holes) return null
    const rows = code.split('\\n'), k = code.slice(0, stage.editor.view.state.selection.main.head).split('\\n').length - 1, here = rows[k] ?? '', above = rows[k - 1] ?? ''
    if (here.trim() || here.length < 4 || !above.trim() || /:\\s*$/.test(above)) return null
    const to = spec.answers[0]!.split('\\n').filter(l => l.trim())[rows.slice(0, k).filter(l => l.trim()).length]?.search(/\\S/) ?? here.length
    return to < here.length ? to : null
  }

  /** What the corner says Enter does: true while it goes to another gap. */
"""),
])
