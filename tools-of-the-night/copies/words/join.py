import re
def pick(p, choose):
    s=open(p).read(); n=[0]
    def f(m):
        r=choose(n[0], m.group(1), m.group(2)); n[0]+=1; return r
    s=re.sub(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> live/street\n', f, s, flags=re.S)
    open(p,'w').write(s); print(p, n[0])
pick('src/game/door.ts', lambda i,a,b: [a, """  // the page says how much room the sign needs, and the camera takes the rest (stage/plan.ts, world/shot.ts)
  const frame = (): void => { const p = stage.plan, b = stage.board(); w.frame = { w: p.w, h: p.h, x0: p.front.x0, x1: p.front.x1, floor: p.floor, text: { x0: b.x, y0: b.y, x1: b.x + b.wide, y1: b.y + b.rows * b.row } } }
  stage.onPlan = frame; stage.expect(needOf(spec))
  const down = hangSign(g)
""", "    talk(); owner.voice = 0; stage.el.classList.add('away'); stage.onPlan = undefined; w.haul(true); down(); removeEventListener('mousedown', hold, true)\n"][i])
pick('src/stage/stage.css', lambda i,a,b: b.replace("font-size: calc(var(--u) * 2.12);","font-size: var(--words);"))
def st(i,a,b):
    if i==0: return a
    return """  /** The board the letters are painted on and the paper with the order, in dots of the page. The sign in the street is built to this (game/sign.ts). */
  board(): Boarding {
    const size = this.codeSize(), { text } = this.plan, s = this.slip, row = size * LINE
    return {
      x: text.x0, y: text.y0, wide: text.x1 - text.x0, size, row, left: size * FACE.left, letter: size * LETTER, rows: Math.max(1, Math.floor((text.y1 - text.y0) / row + 0.02)),
      paper: s.hidden || s.classList.contains('away') ? null : { x: s.offsetLeft, y: s.offsetTop, wide: s.offsetWidth, high: s.offsetHeight },
    }
  }
  /** something about the board or the paper is different now */
  onBoard?: () => void

  /** Whoever writes more than anybody expected gets smaller letters, so it all stays on the sign. */
"""
pick('src/stage/stage.ts', st)
def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1, (p, s.count(a), a[:100])
        s=s.replace(a,b)
    open(p,'w').write(s)
edit('src/stage/stage.ts',[
("how high a line is, how far in the first letter is, how wide one is, and how many lines and letters have room. */\nexport interface Boarding {\n  x: number\n  y: number\n","how wide it is, how high a line is, how far in the first letter is, how wide one is, and how many lines have room. */\nexport interface Boarding {\n  x: number\n  y: number\n  wide: number\n"),
("  rows: number\n  cols: number\n  paper:","  rows: number\n  paper:"),
("import { letters, plan, type Need, type Plan, type Rect } from './plan'\n","import { FACE, LETTER, letters, LINE, plan, type Need, type Plan, type Rect } from './plan'\n"),
])
open('src/game/sign.ts','w').write('''/**
 * Keeps the sign in the street (world/sign.ts) and the letters on the page (stage/) together while a program is open: it is built as big as the
 * page says, built again when the code outgrows it, and when it moves the letters go along. Where it hangs, and when it comes down or is hauled
 * up again, is the world's business (World.easel, World.haul).
 */
import type { Face, Sheet } from '../world/sign'
import type { Game } from './game'

/** Hang a sign for the program that is open. Gives back how to take it down: it goes as soon as it is out of the picture. */
export function hangSign(g: Game): () => void {
  const w = g.world, stage = g.stage, same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b)
  let face: Face | null = null, sheet: Sheet | null = null, over = false
  const fit = (): void => {
    if (over) return
    const b = stage.board(), dots = Math.round
    stage.onPlan?.()
    const f: Face = { wide: dots(b.wide), rows: b.rows, row: b.row, left: b.left, letter: b.letter, over: dots(b.y), right: dots(stage.plan.w - b.x - b.wide / 2) }
    if (!same(f, face)) { face = f; sheet = null; w.hang(f) }
    const p = b.paper, s = p && { x: dots(p.x - b.x), y: dots(p.y - b.y), wide: p.wide, high: p.high }
    if (!same(s, sheet)) { sheet = s; w.sign?.order(s) }
  }
  fit(); stage.onBoard = fit
  const stop = g.each(dt => {
    if (over && !w.easel) { stop(); if (w.sign === mine) w.hang(null); return }
    const go = w.easel && w.sign?.place(w.easel, dt); if (go) stage.el.style.setProperty('--sign', `${go.x.toFixed(2)}px ${go.y.toFixed(2)}px`)
  })
  let mine = w.sign
  return () => { over = true; mine = w.sign; if (stage.onBoard === fit) stage.onBoard = undefined }
}
''')
