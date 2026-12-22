def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1, (p, s.count(a), a[:120])
        s=s.replace(a,b)
    open(p,'w').write(s)

s=open('src/stage/scene.ts').read()
a=s.index("  // ---- talking ----"); b=s.index("  /** The flame leaves the lamp and comes to the code. */")
s=s[:a]+'''  // ---- talking ----
  // One voice at a time: whoever starts to talk, everybody else stops.

  /** Where Glim's words come from. */
  private mouth = (): Spot => {
    const f = this.stage.flame
    return { x: f.x, y: f.y - f.size * 0.5 }
  }

  /** Under the sign and the small letters: the one place that never covers any of it. */
  below(): Spot {
    const e = this.stage.editor
    const { text, u, under } = this.stage.plan
    if (!this.stage.whole) return { x: text.x0, y: under.y0 }
    const doc = e.code.split('\\n').length
    const last = e.box(doc)
    // A program that goes on below the edge leaves the very bottom of the screen, beside the keys.
    if (!last || last.y1 > text.y1 - u) return { x: text.x0 + u * 6, y: text.y1 - u }
    return { x: last?.x0 ?? text.x0 + u * 6, y: (last?.y1 ?? text.y0 + u * 8) + u * 1.6 + this.stage.machineRoom }
  }

  /** What words never lie on (the sign, its letters, the paper, faces, the lantern, the keys), and what they'd better not. */
  private free(): Pick<SayOptions, 'keep' | 'spare'> {
    const { stage, host } = this, p = stage.plan, who = host.people?.(), keep = stage.taken()
    if (stage.whole) {
      const e = stage.editor, rows = e.code.split('\\n').map((t, i) => (t.trim() ? e.box(i + 1) : null))
      for (const b of rows) if (b && b.y0 < p.text.y1) keep.push(b)
    } else if (this.hangs) keep.push(p.sign, p.says)
    if (who) keep.push(who.owner.face, who.you, who.lamp)
    return { keep, spare: (who?.bodies ?? []).map(box => ({ box, price: 160 })) }
  }

  /** Glim talks: under the sign, or where there's room. `leave`: so many pixels stay free under its words. */
  glim(text: string, leave = 0): void {
    const { stage } = this, { u, w, front, under, keys } = stage.plan, size = stage.flame.size, low = this.below(), edge = u * 1.2, end = keys.y0 - u * 0.8
    this.saying = { text, leave }
    stage.owner.hide()
    stage.glim.show(text, this.mouth, {
      voice: 'glim', size: stage.talkSize(), width: u * 50, reach: 2.6, ...this.free(),
      face: { x0: -size * 0.5, y0: -size * 0.8, x1: size * 0.5, y1: size * 0.5 },
      within: [{ x0: Math.min(under.x0, low.x), y0: low.y, x1: w - edge, y1: end - leave }, { x0: front.x0, y0: edge, x1: w - edge, y1: stage.plan.h - edge }],
    })
  }

  /** The code grew or moved: the same words, in the right place again. */
  glimAgain(): void {
    if (this.stage.glim.up && this.saying) this.glim(this.saying.text, this.saying.leave)
  }
  private saying: { text: string; leave: number } | null = null

  /** The owner talks, close above their own head. */
  owner(text: string): void {
    const { stage } = this, { u, w, h, front } = stage.plan, face = this.host.people?.().owner, at = this.host.owner()
    stage.glim.hide()
    stage.owner.show(text, () => this.host.owner(), {
      voice: 'owner', size: stage.talkSize(), width: u * 46, ...this.free(),
      face: face && { x0: face.face.x0 - at.x, y0: face.face.y0 - at.y, x1: face.face.x1 - at.x, y1: face.face.y1 - at.y },
      within: [{ x0: front.x0, y0: u * 2, x1: this.hangs ? front.x1 : w - u * 2, y1: h - u * 2 }, { x0: u * 2, y0: u * 2, x1: w - u * 2, y1: h - u * 2 }],
    })
  }

  /** Somebody in the queue says something. The tail points at the board with their name. */
  guest(i: number, text: string): void {
    const { stage } = this, { u, h, nights } = stage.plan, at = stage.nights.spot(i)
    stage.glim.hide()
    if (at) stage.owner.show(text, at, { voice: 'owner', size: stage.talkSize(), width: u * 34, ...this.free(), within: { x0: u * 2, y0: u * 2, x1: nights.x0 - u * 0.5, y1: h - u * 2 } })
  }

  /** the sign with the code hangs there, or is on its way */
  hangs = false
  /** The sign comes down with its first program on it. After that it hangs there. */
  async hang(): Promise<void> {
    if (this.hangs) return
    this.hangs = true
    await this.until(this.host.sign?.(true) ?? Promise.resolve())
  }
  /** It's hauled up, and the picture opens. */
  async home(): Promise<void> {
    this.hangs = false
    await this.until(this.host.home!())
  }

'''+s[b:]
s=s.replace("""    stage.owner.move(this.host.owner())
    this.album?.place()""","""    stage.owner.again()
    this.album?.place()""")
s=s.replace("""import type { Board } from './board'
import type { SayOptions } from './say'
""","""import type { Board } from './board'
import type { Rect } from './plan'
import type { Spot } from './room'
import type { SayOptions } from './say'
""")
s=s.replace("""  /** where the owner's mouth and the player's lamp are on the screen right now */
  owner(): { x: number; y: number }
""","""  /** where the owner's mouth and the player's lamp are on the screen right now */
  owner(): { x: number; y: number }
  /** where everybody is on the screen right now: faces, the lantern, and the rest of them */
  people?(): { owner: { face: Rect }; you: Rect; lamp: Rect; bodies: Rect[] }
""")
open('src/stage/scene.ts','w').write(s)

edit('src/stage/floor.ts',[
("""  private hung = false
  /** The sign comes down with its first program on it. After that it hangs there. */
  private async hang(): Promise<void> {
    if (this.hung) return
    this.hung = true
    await this.s.until(this.s.host.sign?.(true) ?? Promise.resolve())
  }

""",""),
("""    stage.code.classList.add('fixed')
    await this.hang()
    await this.unfold(spec.folder)""","""    stage.code.classList.add('fixed')
    await s.hang()
    await this.unfold(spec.folder)"""),
("""    if (spec.tell[1]) s.glim(spec.tell[1], 'down')
    if (spec.tell[1] || !('why' in o)) await s.stay()""","""    if (spec.tell[1]) s.glim(spec.tell[1])
    if (spec.tell[1] || !('why' in o)) await s.stay()"""),
("""      await this.s.until(host.home())""","""      await this.s.home()"""),
])
import re
for p in ['src/stage/floor.ts','src/stage/desk.ts','src/stage/site.ts','src/stage/openers/argue.ts','src/stage/openers/ask.ts','src/stage/openers/carry.ts','src/stage/openers/leap.ts','src/stage/openers/point.ts','src/stage/openers/set.ts','src/stage/openers/tickets.ts','src/stage/openers/toy.ts']:
    s=open(p).read(); n=s.count(", 'down')")
    s=s.replace(", 'down')",")"); open(p,'w').write(s); print(p,n)
