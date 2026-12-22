import re
p='src/stage/plan.ts'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a)
    s=s.replace(a,b)
s=re.sub(r'[ \t]+\n','\n',s)
sub("""/** The longest program that will stand on the sign, and the biggest answer that will hang under it: lines, and the letters of the widest one. */
export interface Need {
  lines: number
  cols: number
  says?: { rows: number; cols: number }
}
""","""/** The longest program that will stand on the sign (lines, and the letters of its widest one), and the biggest answer that will hang under it, as wide and as high as so many of its own letters. */
export interface Need {
  lines: number
  cols: number
  says?: { wide: number; high: number }
}
""")
sub("""  /** where the small letters hang: what the program says */
  says: Rect
  /** free for Glim's words, tickets and whatever is asked: from the small letters down to the keys */
  under: Rect
  keys: Rect
}""","""  /** where the small letters hang, on hooks under the sign: what the program says */
  says: Rect
  /** free for Glim's words, tickets and whatever is asked: from the small letters down to the keys */
  under: Rect
  /** over the heads of the two: their words while they talk, and a drawing of a list, a map or a tree while a program works on it */
  over: Rect
  keys: Rect
}""")
a=s.index("/** The small letters under the sign: how wide one is"); b=s.index("export function plan(")
s=s[:a]+"""/** The small letters under the sign: how high they hang down, with the hooks. In CSS pixels. */
function small(size: number, across: number, u: number, says: Need['says']): number {
  if (!says) return 0
  const one = Math.min(size * 1.15, across / says.wide, (u * 17) / says.high)
  return one * says.high + size * HOOK
}
/** the hooks the small letters hang on, in sizes of a letter */
export const HOOK = 0.45

"""+s[b:]
sub("for (let i = 0; i < 4; i++) size = Math.min(size, Math.max(0, low - top - under - small(size, across * size, u, says).high) / down)","for (let i = 0; i < 4; i++) size = Math.min(size, Math.max(0, low - top - under - small(size, across * size, u, says)) / down)")
sub("""  const hang = small(size, text.x1 - text.x0, u, says)
  const letters = { x0: text.x0, y0: sign.y1, x1: text.x1, y1: sign.y1 + hang.high }
""","""  const letters = { x0: text.x0, y0: sign.y1, x1: text.x1, y1: sign.y1 + small(size, text.x1 - text.x0, u, says) }
""")
sub("""  const paper = Math.min(rope0 + room - u * 2, Math.max(sign.x0, rope0))
""","""  const words = Math.min(room - u * 6, u * 62), paper = Math.max(rope0 + u * 3, Math.min(rope0 + room - words - u * 3, middle - words / 2))
""")
sub("slip: { x0: paper, y0: h * 0.09, x1: rope0 + room, y1: top },\n    text,\n    sign,","slip: { x0: paper, y0: h * 0.09, x1: paper + words, y1: top },\n    text,\n    sign,")
sub("""    under: { x0: Math.min(sign.x0, right - u * 60), y0: letters.y1 + u, x1: right, y1: h * 0.9 },
""","""    under: { x0: Math.min(sign.x0, right - u * 60), y0: letters.y1 + u, x1: right, y1: h * 0.9 },
    over: { x0: edge, y0: h * 0.05, x1: Math.min(sign.x0, rope0) - u * 1.5, y1: h * 0.4 },
""")
sub("""    under: { ...text, y0: text.y1 - u * 12 },
""","""    under: { ...text, y0: text.y1 - u * 12 },
    over: { x0: w * 0.03, y0: top, x1: w * 0.415, y1: h * 0.4 },
""")
open(p,'w').write(s)
p='src/stage/stage.ts'; s=open(p).read()
a=s.index("export interface Rect {"); b=s.index("export interface Prompt {")
s=s[:a]+"export { plan, type Plan, type Rect } from './plan'\n\n"+s[b:]
sub("import { seedOf, sheet, words } from './paper'\n","import { seedOf, sheet, words } from './paper'\nimport { letters, plan, type Need, type Plan, type Rect } from './plan'\n")
sub("  plan: Plan = plan(innerWidth, innerHeight)\n","  /** what this floor needs: sizes are settled once for all of it, so nothing on the stage ever jumps */\n  private need: Need = { lines: 3, cols: 24 }\n  plan: Plan = plan(innerWidth, innerHeight)\n")
sub("const p = (this.plan = plan(w, h, this.big))","const p = (this.plan = plan(w, h, this.need, this.big))")
a=s.index("  /** How much code to expect here, so the letters can be big and never change size under the hand. */"); b=s.index("  /** The code has more or longer lines than before. */")
s=s[:a]+"""  /** All the code this floor will show, and the biggest answer: the sign, the letters and the camera are made for that, and never change size under the hand. */
  expect(codes: string[], says?: Need['says']): void {
    const rows = codes.map(c => c.split('\\n'))
    this.need = { lines: Math.max(1, ...rows.map(r => r.length)), cols: Math.max(18, ...rows.flat().map(l => l.length)), says }
    this.fit()
  }

  /** Whoever writes more than anybody expected gets smaller letters, so it all stays on the sign. */
  private codeSize(): number {
    if (this.big) return this.plan.code
    const mine = this.editor?.code.split('\\n') ?? ['']
    return letters(this.plan, mine.length, Math.max(1, ...mine.map(l => l.length)))
  }

"""+s[b:]
open(p,'w').write(s)
