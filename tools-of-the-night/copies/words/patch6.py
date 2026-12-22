import re
p='src/game/talk.ts'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)>=1,(p,a[:60]); s=s.replace(a,b,n)
sub("""  private off = { on: false, x: 0, y: 0, looks: 0 }
  constructor""","""  private off = { on: false, x: 0, y: 0, looks: 0 }
  /** how fast we run along the street right now, in metres a second, where we were, and how near we have come to whoever talks */
  private run = 0; private was = NaN; private near = Infinity
  constructor""")
sub("""    const off = this.off; this.who = who; this.left = readingTime(text) / 1000 + more
""","""    const off = this.off; this.who = who; this.left = readingTime(text) / 1000 + more; this.near = Infinity
""")
sub("""      clear: () => { const k = w.kid.group.position; return { keep: this.taken(who, i), spare: [...[i - 1, i, i + 1].flatMap(n => names(w, n)).map(box => ({ box, price: 1500 })), { box: around(w, [k.x, k.y + 0.6, k.z], 0.5, 0.8, 0.7), price: 160 }, { box: around(w, [k.x, k.y + OVER, k.z], 0.7, 0.9, 0), price: 40 }] } },
""","""      clear: () => { const k = w.kid.group.position; return { keep: this.taken(who, i), spare: [...[i - 1, i, i + 1].flatMap(n => names(w, n)).map(box => ({ box, price: 1500 })), { box: this.ahead(around(w, [k.x, k.y + 0.6, k.z], 0.5, 0.8, 0.7)), price: 160 + 240 * Math.min(3, Math.abs(this.run)) }, { box: around(w, [k.x, k.y + OVER, k.z], 0.7, 0.9, 0), price: 40 }] } },
""")
sub("""  hide(): void { if (!this.who)""","""  /** A box as wide as one metre round us, and as far as we get in the next second: nobody's paper opens right where we're about to run. */
  private ahead(b: Rect): Rect { const to = this.run * (b.x1 - b.x0); return { ...b, x0: b.x0 + Math.min(0, to), x1: b.x1 + Math.max(0, to) } }
  hide(): void { if (!this.who)""")
sub("""  private step(dt: number): void {
    if (!this.who) return
""","""  private step(dt: number): void {
    const x = this.g.world.body.x, fast = dt > 0 && Math.abs(x - this.was) < 2 ? Math.max(-7, Math.min(7, (x - this.was) / dt)) : 0
    this.was = x; this.run += (fast - this.run) * Math.min(1, dt * 9)
    if (!this.who) return
    // whoever has stood beside them and walks on has heard enough: their paper rolls shut and doesn't come along behind them
    const off = Math.abs(this.who.along - x), left = this.near < 3 && off > Math.max(4.5, this.near + 3); this.near = Math.min(this.near, off)
""")
sub("""    if (this.left <= 0 || this.g.busy ||""","""    if (left || this.left <= 0 || this.g.busy ||""")
open(p,'w').write(s)
p='src/stage/scene.ts'; s=open(p).read()
sub("""    if (who) keep.push(who.owner.face, who.you, who.lamp)
    return { keep, spare: [""","""    if (who) keep.push(who.owner.face, who.you, who.lamp)
    // her lantern swings over her head when she turns, and as long as no sign hangs there she turns to whoever talks
    const swings: { box: Rect; price: number }[] = []
    if (who && !this.hangs) { const { you, lamp } = who, x = (you.x0 + you.x1) / 2, y = (you.y0 + you.y1) / 2, r = Math.hypot((lamp.x0 + lamp.x1) / 2 - x, (lamp.y0 + lamp.y1) / 2 - y) + (lamp.x1 - lamp.x0) / 2; swings.push({ box: { x0: x - r, y0: y - r, x1: x + r, y1: y }, price: 500 }) }
    return { keep, spare: [...swings, """)
open(p,'w').write(s)
