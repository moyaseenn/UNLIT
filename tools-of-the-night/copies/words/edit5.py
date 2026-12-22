def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1, (p, s.count(a), a[:100])
        s=s.replace(a,b)
    open(p,'w').write(s)
s=open('src/world/world.ts').read()
a=s.index("  /** Which spot of the picture is where on the plane z metres before the wall"); b=s.index("  /** Answers changed shape: the feet have to be told. */")
s=s[:a]+s[b:]
open('src/world/world.ts','w').write(s)
edit('src/world/world.ts',[
("""/** Where the sign with the code hangs: the middle of its face in the world, how it is turned, metres under one dot of the page there, metres of the face, and how far it is hauled up (0 it hangs there, 1 it's out of the picture). */
export interface Easel { at: V3; yaw: number; m: number; wide: number; high: number; up: number }
""",""),
("""  /** Null while no program is open. The page's letters lie on it to the dot. */
  easel: Easel | null = null
  private rigging(dt: number): void {""","""  private rigging(dt: number): void {"""),
("""    if (s.k !== 'stage') { if (h.now >= 1) this.easel = null; return }
    const l = this.lot(s.lot), e = easelOf(s.climb, this.island.lots[s.lot]!.flip, this.frame)
    this.easel = { at: this.out(l, ...e.at), yaw: yawAt(l.s) + e.turn, m: e.m, wide: e.wide, high: e.high, up: h.to ? h.now * h.now : 1 - ease(1 - h.now) }
""","""    if (s.k === 'stage') { const l = this.lot(s.lot), e = easelOf(s.climb, this.island.lots[s.lot]!.flip, this.frame); this.easel = { at: this.out(l, ...e.at), yaw: yawAt(l.s) + e.turn, m: e.m, up: 1 } }
    if (this.easel) this.easel.up = h.to ? h.now * h.now : 1 - ease(1 - h.now)
    if (s.k !== 'stage' && h.now >= 1) this.easel = null
"""),
])
edit('src/world/shot.ts',[
("""/** Where the sign hangs: a plane exactly parallel to the picture, so a painted letter and a typed one lie on each other. */
export interface Easel {
  /** the middle of its face, in the building's own metres */
  at: V3
  /** its turn about the upright, against the house's */
  turn: number
  /** metres under one CSS pixel there */
  m: number
  /** metres of the face */
  wide: number
  high: number
}
export function easel(climb: Climb, flip: number, f: Frame): Easel {
  const lens = close(climb, flip, f), t = f.text, m = NEAR / lens.f
  return { at: lens.at((t.x0 + t.x1) / 2, (t.y0 + t.y1) / 2, NEAR), turn: TURN.close, m, wide: (t.x1 - t.x0) * m, high: (t.y1 - t.y0) * m }
}
""","""/** Where the sign hangs: a plane exactly parallel to the picture, so a painted letter and a typed one lie on each other. The middle of its face in the building's own metres, its turn against the house's, and the metres under one CSS pixel there. */
export function easel(climb: Climb, flip: number, f: Frame): { at: V3; turn: number; m: number } {
  const lens = close(climb, flip, f), t = f.text
  return { at: lens.at((t.x0 + t.x1) / 2, (t.y0 + t.y1) / 2, NEAR), turn: TURN.close, m: NEAR / lens.f }
}
"""),
])
edit('src/game/sign.ts',[
("    const go = w.easel && w.sign?.place(w.easel, dt); if (go)","    if (w.sign) w.sign.group.visible = !!w.easel && w.easel.up < 1\n    const go = w.easel && w.sign?.place(w.easel, dt); if (go)"),
])
