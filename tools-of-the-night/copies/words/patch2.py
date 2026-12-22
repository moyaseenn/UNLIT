def sub(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1, (p, s.count(a), a[:140])
        s=s.replace(a,b)
    open(p,'w').write(s)
sub('src/game/talk.ts', [
 ("  /** how fast we go by, metres a second, and where we were */\n  private run = 0; private last = 0\n", ""),
 ("    const x = this.g.world.body.x; if (dt > 0) this.run += (Math.max(-7, Math.min(7, (x - this.last) / dt)) - this.run) * Math.min(1, dt * 9); this.last = x\n", ""),
 ("{ box: around(w, [k.x, k.y + 0.6, k.z], 0.5, 0.8, 0.7), price: 160 }", "{ box: around(w, [k.x, k.y + 0.6, k.z], 0.5, 0.8, 0.7), price: 160 }, { box: around(w, [k.x, k.y + OVER, k.z], 0.7, 0.9, 0), price: 40 }"),
 ("import { around, besideUs,", "import { OVER } from './hint'\nimport { around, besideUs,"),
])
sub('src/game/hint.ts', [
 ("/** Keys and a word or two that hang over something in the town. */\nimport type { V3 } from '../world/pen'\n",
  "/** Keys and a word or two that hang over something in the town. They give way: to the paper somebody's words are on, to a name over a door, to a face. */\nimport type { Rect } from '../stage/plan'\nimport type { V3 } from '../world/pen'\n"),
 ("interface Hint { el: HTMLElement; at: () => V3 | null; on: boolean }\n",
  "/** gone: how far it hangs from its own place right now, because something else needs that one. to: where it's going */\ninterface Hint { el: HTMLElement; at: () => V3 | null; on: boolean; up: boolean; gone: { x: number; y: number }; to: { x: number; y: number } }\n\n/**\n * The shortest way out of everybody's way: sideways or up, so that this box lies on none of the others and stays in the picture. It stays where it has gone\n * (`was`) as long as that's nearly as short, because a key that jumps to and fro is worse than one that hangs a bit further away. Nothing free: it doesn't move.\n */\nexport function aside(b: Rect, taken: readonly Rect[], was: { x: number; y: number }, size: { w: number; h: number }, air = 8): { x: number; y: number } {\n  const X = [0, was.x], Y = [0, was.y]\n  for (const r of taken) { X.push(r.x0 - air - b.x1, r.x1 + air - b.x0); Y.push(r.y0 - air - b.y1) }\n  let best = { x: 0, y: 0 }, least = Infinity\n  for (const x of X) for (const y of Y) {\n    if (y > 0 || b.x0 + x < 8 || b.x1 + x > size.w - 8 || b.y0 + y < 8) continue\n    const cost = Math.hypot(x, y * 1.4) + Math.hypot(x - was.x, y - was.y) * 0.3; if (cost >= least) continue\n    if (taken.some(r => b.x0 + x < r.x1 + air - 1 && b.x1 + x > r.x0 - air + 1 && b.y0 + y < r.y1 + air - 1 && b.y1 + y > r.y0 - air + 1)) continue\n    best = { x, y }; least = cost\n  }\n  return best\n}\n"),
 ("  press: (code: string) => void = () => undefined\n", "  press: (code: string) => void = () => undefined\n  /** what no key may hang on, in dots of the page. The game knows (game.ts) */\n  taken: () => readonly Rect[] = () => []\n"),
 ("(h = { el, at, on: false })", "(h = { el, at, on: false, up: false, gone: { x: 0, y: 0 }, to: { x: 0, y: 0 } })"),
 ("""  update(): void {
    for (const h of this.list.values()) {
      const p = h.on ? h.at() : null
      h.el.classList.toggle('on', !!p)
      if (!p) continue
      const q = this.project(p), w = h.el.offsetWidth, x = Math.max(8, Math.min(innerWidth - w - 8, q.x - w / 2))
      h.el.style.transform = `translate(${x.toFixed(1)}px, ${Math.max(8, q.y - h.el.offsetHeight).toFixed(1)}px)`
    }
  }
""","""  update(dt = 1 / 60): void {
    let taken: readonly Rect[] | null = null
    for (const h of this.list.values()) {
      const p = h.on ? h.at() : null
      h.el.classList.toggle('on', !!p)
      if (!p) { h.up = false; continue }
      const q = this.project(p), w = h.el.offsetWidth, high = h.el.offsetHeight, x = Math.max(8, Math.min(innerWidth - w - 8, q.x - w / 2)), y = Math.max(8, q.y - high)
      h.to = aside({ x0: x, y0: y, x1: x + w, y1: y + high }, (taken ??= this.taken()), h.to, { w: innerWidth, h: innerHeight })
      // it comes up where there's room, and later it slides
      const k = h.up ? 1 - Math.exp(-dt * 11) : 1; h.up = true
      h.gone.x += (h.to.x - h.gone.x) * k; h.gone.y += (h.to.y - h.gone.y) * k
      h.el.style.transform = `translate(${(x + h.gone.x).toFixed(1)}px, ${(y + h.gone.y).toFixed(1)}px)`
    }
  }
"""),
])
sub('src/game/game.ts', [
 ("    this.hints = new Hints(document.body, p => this.world.project(p))\n", "    this.hints = new Hints(document.body, p => this.world.project(p)); this.hints.taken = () => this.overhead()\n"),
 ("    this.hints.update()\n", "    this.hints.update(dt)\n"),
 ("  /** A door without a program behind it says so. */\n", "  /** What a key in the air gives way to: somebody's words, the names over the doors, and every face but ours (it hangs over that one). */\n  private overhead(): Rect[] {\n    const w = this.world, i = w.island.strip.lotAt(w.body.x).i, paper = paperAt()\n    return [...(paper ? [paper] : []), ...[i - 1, i, i + 1].flatMap(n => names(w, n)), ...w.folk.filter(f => f.mesh.visible && Math.abs(f.along - w.body.x) < 9).map(f => faceOf(w, f))]\n  }\n  /** A door without a program behind it says so. */\n"),
])
print('ok')
