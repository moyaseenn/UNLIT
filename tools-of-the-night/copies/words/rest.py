def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1, (p, s.count(a), a[:120])
        s=s.replace(a,b)
    open(p,'w').write(s)

s=open('src/stage/scene.ts').read(); assert s.count("  async hang(): Promise<void> {")==1
s=s.replace("  async hang(): Promise<void> {","  async lower(): Promise<void> {"); open('src/stage/scene.ts','w').write(s)
s=open('src/stage/floor.ts').read(); assert s.count('await s.hang()')==2; s=s.replace('await s.hang()','await s.lower()'); open('src/stage/floor.ts','w').write(s)

edit('src/stage/balloon.ts',[
("""const PAINT: Record<'owner' | 'glim' | 'moth', { base: string; strokes: string[]; shade: string }> = {""",
 """const PAINT: Record<'owner' | 'glim' | 'moth' | 'wood' | 'dark', { base: string; strokes: string[]; shade: string }> = {"""),
("""  moth: { base: '#d6cefc', strokes: ['#ece8ff', '#bfb2f2', '#ded7ff', '#a99be6'], shade: '#4b3c9a' },
""","""  moth: { base: '#d6cefc', strokes: ['#ece8ff', '#bfb2f2', '#ded7ff', '#a99be6'], shade: '#4b3c9a' },
  wood: { base: '#a8693a', strokes: ['#c08048', '#8b5230', '#b3733f', '#7a4527'], shade: '#4a2716' },
  dark: { base: '#4a3b4c', strokes: ['#574658', '#3b2f42', '#514053', '#332839'], shade: '#1d1430' },
"""),
("""export function paintOf(voice: Voice): string {""","""export function paintOf(voice: Voice | 'wood' | 'dark'): string {"""),
])
edit('src/stage/plan.ts',[
("""  /** values hang on the rope beside the paper */
  lamps?: boolean
}
""","""  /** values hang on the rope beside the paper */
  lamps?: boolean
  /** boards beside the sign: the longest words on them, in letters. None when there's only one night */
  nights?: number
}
"""),
("""  const front = { x0: edge, y0: h * 0.04, x1: Math.max(w * 0.33, sign.x0 - Math.max(u * 1.5, w * 0.01)), y1: h * 0.985 }
""","""  // The boards of the nights hang on an arm of the sign's frame, on its left.
  const arm = Math.max(14.5, u * 1.95), boards = need.nights ? Math.min(w * 0.13, Math.min(need.nights, 14) * arm * 0.56 + arm * 1.3) : 0
  const front = { x0: edge, y0: h * 0.04, x1: Math.max(w * 0.33, sign.x0 - Math.max(u * 1.5, w * 0.01) - (boards ? boards + u : 0)), y1: h * 0.985 }
"""),
("""    nights: { x0: sign.x0 - u * 6.4, y0: sign.y0, x1: sign.x0 - u * 0.8, y1: low },
""","""    nights: { x0: sign.x0 - boards - u * 1.1, y0: sign.y0 + u * 0.4, x1: sign.x0 - u * 1.1, y1: low },
"""),
])
edit('src/stage/openers/index.ts',[
("""    lamps: s.lang === 'git' || s.task.checks.some(c => !!c.call || givenNames(c, s.lang).size > 0),
""","""    lamps: s.lang === 'git' || s.task.checks.some(c => !!c.call || givenNames(c, s.lang).size > 0),
    nights: s.task.checks.length < 2 ? 0 : Math.max(7, ...(s.lang === 'git' ? s.task.checks.map(c => c.label?.length ?? 0) : (s.queue?.who ?? []).map(n => n.length))),
"""),
])
edit('src/stage/stage.ts',[
("""    this.nights.el.style.left = `${p.nights.x0}px`
    this.nights.el.style.width = `${p.nights.x1 - p.nights.x0}px`
    this.nights.el.style.gap = `${p.u * 1.1}px`
    this.nights.el.style.top = `${p.nights.y0}px`
""","""    this.nights.el.style.left = `${p.nights.x0}px`
    this.nights.el.style.top = `${p.nights.y0}px`
    this.nights.size(p.nights.x1 - p.nights.x0, Math.max(14.5, p.u * 1.95))
"""),
("""  talkSize(): number {
    return this.plan.words * 1.08
  }
""","""  talkSize(): number {
    return this.plan.words * 1.08
  }

  /** What hangs or lies on the page right now, apart from the sign: nobody's words may cover it. */
  taken(): Rect[] {
    const all: Rect[] = [], add = (x: number, y: number, w: number, h: number): void => void (w > 2 && h > 2 && all.push({ x0: x, y0: y, x1: x + w, y1: y + h }))
    // where it ends up, not where it is while it's still swinging in
    const lies = (el: HTMLElement | null): void => { if (el && !el.hidden) add(el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight) }
    if (!this.slip.classList.contains('away')) lies(this.slip)
    for (const el of [this.keys, this.machineEl, this.scrapEl]) lies(el)
    if (this.nights.count > 1) lies(this.nights.el)
    for (const el of this.el.querySelectorAll('.wire:not(.behind) .lantern .body, .wire:not(.behind) .room, .answer, .album')) { const r = el.getBoundingClientRect(); add(r.left, r.top, r.width, r.height) }
    if (this.picture.up) add(this.plan.over.x0, this.plan.over.y0, this.plan.over.x1 - this.plan.over.x0, this.picture.bottom - this.plan.over.y0)
    return all
  }
"""),
])
s=open('src/stage/stage.css').read()
a=s.index("/* ---- nights ---- */"); b=s.index("/* ---- keys and the cord ---- */")
s=s[:a]+"""/* ---- nights: boards on an arm of the sign's frame ---- */
.nights[hidden] { display: none; }
.nights { position: absolute; z-index: 3; pointer-events: auto; translate: var(--sign, 0 0); transition: opacity .2s; }
.nights .arm { position: absolute; left: 0; top: 0; overflow: visible; }
.night { all: unset; box-sizing: border-box; display: block; position: relative; padding: .42em .5em .46em; font: 640 1em/1.14 "Unlit Voice", sans-serif; text-align: center; color: #b7a6b4; cursor: default; transform-origin: 20% 0; transition: transform .2s; }
.night > svg:first-child { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.night span { position: relative; text-wrap: balance; }
.night .sitter { position: absolute; right: -.5em; top: -.7em; width: 2em; height: 1.7em; overflow: visible; }
.night.open { color: #fdf0d2; cursor: pointer; }
.night.now { transform: scale(1.1); color: #fffbe9; z-index: 1; }
.night.now .wood { filter: brightness(1.3) saturate(1.1); }
.night.pass { color: #3a1c08; }
.night.fail { color: #ffd9c4; rotate: 7deg; }
.nights.goals { font-size: .92em; }

"""+s[b:]
a=s.index("/* somebody in the queue: a tag beside their window */"); s=s[:a].rstrip()+"\n"
for old in [""".nights.goals .who { font-size: calc(var(--u) * 1.85); }
.nights.goals .night.open .who { opacity: 1; }
"""]:
    assert s.count(old)==1; s=s.replace(old,"")
open('src/stage/stage.css','w').write(s)

edit('src/game/door.ts',[
("""    owner: () => w.project([owner.at.x, owner.at.y + owner.tall + 0.1, owner.at.z]),
""","""    owner: () => { const R = owner.shape.head, a = owner.yaw + turnTo(owner); return w.project([owner.at.x + Math.sin(a) * R * 0.95, owner.at.y + owner.tall - R * 1.42, owner.at.z + Math.cos(a) * R * 0.95]) },
    people: () => {
      const o = owner.at, R = owner.shape.head, y = o.y + owner.tall - R, k = w.kid.group.position, b = w.kid.lamp
      return {
        owner: { face: around(w, [o.x, y, o.z], R * 1.2, R * 1.35, R * 1.05) }, you: around(w, [k.x, k.y + 1.1, k.z], 0.25, 0.34, 0.2), lamp: around(w, [b[3], b[7], b[11]], 0.2, 0.06, 0.64),
        bodies: [around(w, [o.x, y, o.z], 0.36, 0, y - o.y), around(w, [k.x, k.y + 1.1, k.z], 0.36, 0, 1.1)],
      }
    },
"""),
])
s=open('src/game/door.ts').read().rstrip()+"""

/** A box on the page round a place in the world: so far to both sides, up and down, in metres. */
function around(w: World, [x, y, z]: V3, side: number, up: number, down: number): Rect {
  const at = w.project([x, y, z]), m = at.y - w.project([x, y + 1, z]).y
  return { x0: at.x - side * m, y0: at.y - up * m, x1: at.x + side * m, y1: at.y + down * m }
}
/** How far they have turned their head towards what they look at (people.ts turns it the same way). */
function turnTo(o: Folk): number {
  if (!o.look) return 0
  const a = Math.atan2(o.look.x - o.at.x, o.look.z - o.at.z) - o.yaw
  return Math.max(-1, Math.min(1, Math.atan2(Math.sin(a), Math.cos(a)))) * 0.72
}
"""
open('src/game/door.ts','w').write(s)
