def sub(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1, (p, s.count(a), a[:140])
        s=s.replace(a,b)
    open(p,'w').write(s)

sub('src/stage/scene.ts', [("import type { Mouth } from './say'\n", "import { speaking, type Mouth } from './say'\n")])

sub('src/stage/room.ts', [
 ("/** How steeply the tongue may come to the mouth:", "/** So many letters is the longest way from a mouth to its paper that anybody still sees as one thing. */\nexport const REACH = 7.5\n/** From the mouth to the nearest edge of the paper, in letters. */\nexport const farFrom = (b: Rect, m: Spot, letter: number): number => Math.hypot(m.x - clamp(m.x, b.x0, b.x1), m.y - clamp(m.y, b.y0, b.y1)) / letter\n/** How steeply the tongue may come to the mouth:"),
 ("  const dx = m.x - clamp(m.x, b.x0, b.x1), dy = m.y - clamp(m.y, b.y0, b.y1), far = Math.hypot(dx, dy) / letter\n", "  const far = farFrom(b, m, letter)\n"),
 ("  let cost = Math.max(0, 2.2 - far) * 45 + Math.max(0, far - 2.8) * 11 + ", "  let cost = Math.max(0, 2.2 - far) * 45 + Math.max(0, far - 2.8) * 11 + Math.max(0, far - REACH) * 90 + "),
])
sub('src/stage/say.ts', [
 ("/** Is a paper on its way or lying there? */\n", "/** Where a paper lies right now or is opening, for whatever has to give way to it. */\nexport const paperAt = (): Rect | null => (now && !now.shut ? now.by.lies : null)\n/** Is a paper on its way or lying there? */\n"),
 ("import { along, price, room, sideOf, tongue,", "import { along, farFrom, price, REACH, room, sideOf, tongue,"),
 ("    if (!want || now.by !== want || want.elsewhere(now)) now.shut = true\n", "    if (!want || now.by !== want || want.elsewhere(now) || want.lost(now)) now.shut = true\n"),
 ("  if (!now && want?.ready) now = want.open()\n", "  if (!now && want?.ready) now = want.open(dt)\n"),
 ("  open(): Sheet {\n    this.find(this.place === null || !this.blocks.length); const at = this.at()\n",
  "  /** In the street everything moves past. Whoever has gone too far for a short tongue isn't heard any more, because nobody follows one across half the picture. */\n  lost(s: Sheet): boolean { return !!this.o.along && farFrom({ x0: s.x, y0: s.y, x1: s.x + s.block.w, y1: s.y + s.block.h }, this.at(), this.em) > REACH * 1.3 }\n  /** seconds until it looks for a place near enough again */\n  private later = 0\n  open(dt: number): Sheet | null {\n    if ((this.later -= dt) > 0) return null\n    this.find(this.place === null || !this.blocks.length); const at = this.at()\n    if (this.o.along && farFrom(this.place!, at, this.em) > REACH) { this.later = 0.2; this.place = null; return null }\n"),
])

# our own head in front of their mouth
sub('src/game/mouth.ts', [
 ("/** Glim, out on the page. size:", "/**\n * We stand right in front of whoever talks, and our head is over their mouth. Then the tip comes to their cheek, on the side where there's more of it to see,\n * or to the top of their head when there's nothing else. Gives back how far it moves off the mouth, in dots, and null when the mouth is free.\n */\nexport function besideUs(w: World, m: Mouth): { x: number; y: number; looks: number } | null {\n  const k = w.kid.group.position, us = around(w, [k.x, k.y + 1.1, k.z], 0.27, 0.36, 0.22), h = m.head; if (!h || !w.kid.group.visible || m.x < us.x0 || m.x > us.x1 || m.y < us.y0 || m.y > us.y1) return null\n  const right = h.x + h.r - us.x1, left = us.x0 - (h.x - h.r), some = h.r * 0.12\n  if (Math.max(right, left) < some) return { x: h.x - m.x, y: h.y - h.r * 1.25 - m.y, looks: 0 }\n  return right > left ? { x: us.x1 - m.x, y: 0, looks: 1 } : { x: us.x0 - m.x, y: 0, looks: -1 }\n}\n/** Glim, out on the page. size:"),
])
s=open('src/game/talk.ts').read()
a=s.index("    for (const e of document.querySelectorAll('.hint.on'))"); b=s.index("    for (let j = Math.max(0, i - 1)", a)
s=s[:a]+s[b:]
def one(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:120]); s=s.replace(a,b)
one("import { OVER } from './hint'\n","")
one("import { around, faceOf, faces, lamps, mouthOf, names } from './mouth'","import { around, besideUs, faceOf, faces, lamps, mouthOf, names } from './mouth'")
one("  /** What nobody may talk over: every face, every lamp, the keys that hang in the air, and what the house beside them says. */","  /** What nobody may talk over: every face, every lamp, and what the house beside them says. (The key over our head gives way to the paper, see hint.ts.) */")
one("const w = this.g.world, b = w.body, k = w.kid.group.position, all = [...faces(w, who), ...lamps(w, i)];","const w = this.g.world, all = [...faces(w, who), ...lamps(w, i)];")
one("    const w = this.g.world, p = mouthOf(w, who), out = this.away(who); if (!out) return p\n",
    "    const w = this.g.world, p = mouthOf(w, who), out = this.away(who)\n    if (!out) { const o = this.off; return o.on ? { ...p, x: p.x + o.x, y: p.y + o.y, looks: o.looks, near: p.near! * 0.4, far: p.far! * 0.4 } : p }\n")
one("  constructor(private g: Game) {","  /** how far the tip is off their mouth, because our own head is in front of it. It slides there */\n  private off = { on: false, x: 0, y: 0, looks: 0 }\n  constructor(private g: Game) {")
one("    if (!this.who) return\n    this.left -= dt\n",
    "    if (!this.who) return\n    const o = this.off, to = besideUs(this.g.world, mouthOf(this.g.world, this.who)), q = Math.min(1, dt * 14)\n    o.x += ((to?.x ?? 0) - o.x) * q; o.y += ((to?.y ?? 0) - o.y) * q; if (to) o.looks = to.looks; o.on = !!to || Math.hypot(o.x, o.y) > 1.5\n    this.left -= dt\n")
open('src/game/talk.ts','w').write(s)
print('ok')
