import re
def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1, (p, s.count(a), a[:90])
        s=s.replace(a,b)
    open(p,'w').write(s)
edit('src/stage/plan.ts',[
("""  says?: { wide: number; high: number }
}
""","""  says?: { wide: number; high: number }
  /** values hang on the rope beside the paper */
  lamps?: boolean
}
"""),
("""  /** size of the code's letters in CSS pixels, and how high one line (one plank of the sign) is */
  code: number
  row: number
""","""  /** size of the code's letters in CSS pixels, and how high one line (one plank of the sign) is */
  code: number
  row: number
  /** width of one of the small letters under the sign, when they are as big as they get here */
  tell: number
  /** size of the letters on paper and in balloons */
  words: number
"""),
("""/** The small letters under the sign: how high they hang down, with the hooks. In CSS pixels. */
function small(size: number, across: number, u: number, says: Need['says']): number {
  if (!says) return 0
  const one = Math.min(size * 1.15, across / says.wide, (u * 17) / says.high)
  return one * says.high + size * HOOK
}
""","""/** The small letters under the sign: how wide one is. In CSS pixels. */
const small = (size: number, across: number, u: number, says: Need['says']): number => (says ? Math.min(size * 1.15, across / says.wide, (u * 17) / says.high) : 0)
"""),
("/** the hooks the small letters hang on, in sizes of a letter */","/** the hooks the small letters hang on, in sizes of a letter of the code */"),
("  const { cols, says } = need\n","  const { cols, says, lamps } = need\n"),
("Math.max(0, low - top - under - small(size, across * size, u, says)) / down)","Math.max(0, low - top - under - (says ? small(size, across * size, u, says) * says.high + size * HOOK : 0)) / down)"),
("""  const letters = { x0: text.x0, y0: sign.y1, x1: text.x1, y1: sign.y1 + small(size, text.x1 - text.x0, u, says) }
""","""  const tell = small(size, text.x1 - text.x0, u, says), letters = { x0: text.x0, y0: sign.y1, x1: text.x1, y1: sign.y1 + (says ? tell * says.high + size * HOOK : 0) }
"""),
])
s=open('src/stage/plan.ts').read()
a=s.index("  // The paper and the lanterns hang over the sign"); b=s.index("  return {\n    w,\n    h,\n    u,\n    code: size,")
s=s[:a]+"""  // The paper hangs over the middle of the sign, on a rope. Where values hang there too it moves to the left, and they get the rest.
  const words = Math.max(14, u * 2.12), rope0 = Math.max(w * 0.42, right - u * 112), rope = right - rope0, sheet = Math.min(rope * (lamps ? 0.6 : 0.92), Math.max(u * 60, 400))
  const paper = lamps ? rope0 + u * 2 : Math.max(rope0 + u * 2, Math.min(right - u * 2 - sheet, (sign.x0 + sign.x1 - sheet) / 2))
"""+s[b:]
s=s.replace("    code: size,\n    row: size * LINE,\n","    code: size,\n    row: size * LINE,\n    tell,\n    words,\n")
s=s.replace("    wire: { x0: rope0, y0: 0, x1: rope0 + room, y1: top },\n    slip: { x0: paper, y0: h * 0.09, x1: paper + words, y1: top },\n","    wire: { x0: rope0, y0: 0, x1: right, y1: top },\n    slip: { x0: paper, y0: h * 0.09, x1: paper + sheet, y1: top },\n")
s=s.replace("    code,\n    row: code * 1.5,\n","    code,\n    row: code * 1.5,\n    tell: 0,\n    words: Math.max(14, u * 2.12),\n")
open('src/stage/plan.ts','w').write(s)
edit('src/stage/openers/index.ts',[
("export function needOf(s: Spec): [codes: string[], says: Need['says']] {","export function needOf(s: Spec): Need {"),
("  return [[...first, s.starter, s.answers[0] ?? ''], { wide: Math.max(s.any ? 9 : 4, ...all.map(q => q.wide)), high: Math.max(1.4, ...all.map(q => q.high)) }]\n","""  const rows = [...first, s.starter, s.answers[0] ?? ''].map(c => c.split('\\n'))
  return {
    lines: Math.max(1, ...rows.map(r => r.length)), cols: Math.max(18, ...rows.flat().map(l => l.length)),
    says: { wide: Math.max(s.any ? 9 : 4, ...all.map(q => q.wide)), high: Math.max(1.4, ...all.map(q => q.high)) },
    lamps: s.lang === 'git' || s.task.checks.some(c => !!c.call || givenNames(c, s.lang).size > 0),
  }
"""),
("import { fill, dialsOf } from '../dials'\n","import { fill, dialsOf } from '../dials'\nimport { givenNames } from '../given'\n"),
])
edit('src/stage/stage.ts',[
("""  expect(codes: string[], says?: Need['says']): void {
    const rows = codes.map(c => c.split('\\n'))
    this.need = { lines: Math.max(1, ...rows.map(r => r.length)), cols: Math.max(18, ...rows.flat().map(l => l.length)), says }
    this.fit()
  }
""","""  expect(need: Need): void {
    this.need = need
    this.fit()
  }
"""),
("    this.el.style.setProperty('--u', `${p.u}px`)\n","    this.el.style.setProperty('--u', `${p.u}px`)\n    this.el.style.setProperty('--words', `${p.words}px`)\n"),
("    return Math.max(14.5, this.plan.u * 2.35)\n","    return this.plan.words * 1.08\n"),
])
edit('src/game/door.ts',[("stage.expect(...needOf(spec))","stage.expect(needOf(spec))")])
edit('src/stage/floor.ts',[("stage.expect(...needOf(spec))","stage.expect(needOf(spec))")])
edit('src/stage/stage.css',[("padding: 1.35em 1.1em .95em 1.25em; font-size: calc(var(--u) * 2.12);","padding: 1.35em 1.1em .95em 1.25em; font-size: var(--words);")])
edit('src/stage/scene.ts',[
("""  /** Under the last line of code: the one place that never covers any of it. */
  below(): { x: number; y: number } {
    const e = this.stage.editor
    const { text, u } = this.stage.plan
""","""  /** Under the sign and the small letters: the one place that never covers any of it. */
  below(): { x: number; y: number } {
    const e = this.stage.editor
    const { text, u, under } = this.stage.plan
    if (!this.stage.whole) return { x: text.x0, y: under.y0 }
"""),
("    const { u, w, h, nights } = stage.plan\n    const at = this.mouth(where)","    const { u, w, h, under } = stage.plan\n    const at = this.mouth(where)"),
("    const within = { x0: nights.x1 + u, y0: where === 'up' ? u : low.y, x1: w - u, y1: h - u }\n","    const within = { x0: under.x0, y0: where === 'up' ? u : low.y, x1: w - u, y1: h - u }\n"),
("""    const { u, h, nights } = stage.plan
    stage.owner.show(text, this.host.owner(), { voice: 'owner', side: 'up', size: stage.talkSize(), width: u * 46, within: { x0: u, y0: stage.under + u, x1: nights.x0 - u * 0.5, y1: h - u } })
""","""    const { u, over } = stage.plan
    stage.owner.show(text, this.host.owner(), { voice: 'owner', side: 'up', size: stage.talkSize(), width: u * 50, within: { ...over, y0: Math.max(over.y0, stage.under + u) } })
"""),
])
edit('src/stage/stage.ts',[("  /** a whole program is being written, not one floor's */\n  private big = false\n","  /** a whole program is being written, not one floor's */\n  private big = false\n  get whole(): boolean {\n    return this.big\n  }\n")])
