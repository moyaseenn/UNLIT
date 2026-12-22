def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1, (p, s.count(a), a[:110])
        s=s.replace(a,b)
    open(p,'w').write(s)
edit('src/world/world.ts',[
("""/** On the stage there are two pictures: close to the two people while a program is written, and the whole answer once it's right (shot.ts). */
export type Shot = { k: 'walk' } | { k: 'stage'; lot: number; climb: Climb; view?: ShotKind } | { k: 'pose'; pose: Pose }
""","""/** On the stage there are two pictures: close to the two people while a program is written, and the whole answer once it's right (shot.ts). Something bigger than a floor (a building site) brings a camera of its own. */
export type Shot = { k: 'walk' } | { k: 'stage'; lot: number; climb: Climb; view?: ShotKind; lens?: (f: Frame) => Lens } | { k: 'pose'; pose: Pose }
"""),
("this.stage(this.shot.lot, this.shot.climb, this.shot.view ?? 'close', p)","this.stage(this.shot.lot, this.lensOf(this.shot), p)"),
("""  /** One of the two pictures of a program, as the numbers of the page want it. */
  private stage(i: number, n: Climb, kind: ShotKind, out: Pose): void {
    const l = this.lot(i), v = shotOf(kind, n, this.island.lots[i]!.flip, this.frame).view
""","""  /** One of the two pictures of a program, as the numbers of the page want it. */
  private lensOf(s: Shot & { k: 'stage' }): Lens { return s.lens ? s.lens(this.frame) : shotOf(s.view ?? 'close', s.climb, this.island.lots[s.lot]!.flip, this.frame) }
  private stage(i: number, lens: Lens, out: Pose): void {
    const l = this.lot(i), v = lens.view
"""),
("""    if (s.k === 'stage') { const l = this.lot(s.lot), e = easelOf(s.climb, this.island.lots[s.lot]!.flip, this.frame); this.easel =""","""    if (s.k === 'stage' && s.view !== 'house') { const l = this.lot(s.lot), e = easelOf(this.lensOf(s), this.frame); this.easel ="""),
("""      if (p.owner) this.keeper(p, lit.level, at)
""","""      if (p.owner) this.keeper(p, lit.level, dt)
"""),
("  private show(at: number, dt: number): void {","  private show(dt: number): void {"),
("    this.show(i, dt)\n","    this.show(dt)\n"),
("""  private keeper(p: Place, level: number, at: number): void {
    if ((this.alarms.get(p.i) ?? 0) > this.clock) { p.owner!.pose = 'startle'; return }
    const o = p.owner!, l = this.lot(p.i), flip = this.island.lots[p.i]!.flip, near = Math.abs(l.s - this.body.x) < 9, s = this.shot
    // while you write they stand where the picture wants them: on your left, turned a little towards the sign, or towards you when they speak
    const q = OWNER[Math.min(3, level === 5 ? 0 : level) as Climb], here = s.k === 'stage' && s.lot === p.i, [x, y, z] = here ? spots(s.climb, flip).owner : [q.x * flip, q.y, q.y ? 0.72 : 0.95]
    this.stand(o, l, x, y, z); o.yaw = yawAt(l.s) + (here ? (o.pose === 'talk' ? 0.62 : 0.4) : 0.3 * flip)
    if (o.pose !== 'talk') o.pose = level === 5 ? (near ? 'wave' : 'work') : near ? (this.shot.k === 'stage' ? 'point' : 'beckon') : 'cold'
    o.look = near ? this.kid.light : null
    void at
  }
""","""  private keeper(p: Place, level: number, dt: number): void {
    if ((this.alarms.get(p.i) ?? 0) > this.clock) { p.owner!.pose = 'startle'; return }
    const o = p.owner!, l = this.lot(p.i), flip = this.island.lots[p.i]!.flip, near = Math.abs(l.s - this.body.x) < 9, s = this.shot, here = s.k === 'stage' && s.lot === p.i && !s.lens
    // they wait where the picture of the next program wants them (shot.ts), so nobody has to jump when it opens
    const climb = here ? s.climb : (Math.min(3, level === 5 ? 0 : level) as Climb), [x, y, z] = spots(climb, flip).owner, b = boardOf(climb, flip), shown = here && s.view === 'house'
    // turned a little towards you and the sign. Once it's right, everybody looks at the answer, and so do you
    const left = (b.x0 + b.x1) / 2 < x, turn = shown ? (left ? -0.95 : 0.95) : here ? (o.pose === 'talk' ? 0.62 : 0.4) : 0.3 * flip, yaw = yawAt(l.s) + turn
    this.stand(o, l, x, y, z); o.yaw += Math.atan2(Math.sin(yaw - o.yaw), Math.cos(yaw - o.yaw)) * Math.min(1, dt * 7)
    if (o.pose !== 'talk') o.pose = level === 5 ? (near ? 'wave' : 'work') : near ? (this.shot.k === 'stage' ? 'point' : 'beckon') : 'cold'
    o.look = shown ? SHOWN.set(...this.out(l, (b.x0 + b.x1) / 2, (b.from.y + b.to.y) / 2, 1)) : near ? (this.flame ? FLAME.set(...this.flame) : this.kid.light) : null
  }
  /** Where Glim is while the lantern is empty: on the sign with the code, in the world. Its light is there then. */
  flame: V3 | null = null
  private outside = 0
  private glimmer(dt: number): void {
    if (this.flame) { FLAME.set(...this.flame); if (this.outside === 0) GLOW.copy(FLAME); GLOW.lerp(FLAME, Math.min(1, dt * 12)) }
    this.outside = Math.max(0, Math.min(1, this.outside + (this.flame ? dt : -dt) / 0.3))
    const k = this.kid.light, t = ease(this.outside), reach = 4.1 + 3 * t
    this.ink.carry(k.x + (GLOW.x - k.x) * t, k.y + (GLOW.y - k.y) * t, k.z + (GLOW.z - k.z) * t, reach)
  }
  /** Moths circle the lantern. While somebody reads they stay behind her, close to the wall, or they'd fly right through the code. */
  private around(dt: number): void {
    const s = this.shot, k = this.kid.light
    if (s.k === 'stage' && !s.lens) { const [x, y] = spots(s.climb, this.island.lots[s.lot]!.flip).you; P1.set(...this.out(this.lot(s.lot), x - 0.95, y + 2.05, 0.3)) } else P1.copy(k)
    for (const m of this.lampMoths) if (m.home.distanceToSquared(P1) > 400) m.home.copy(P1); else m.home.lerp(P1, s.k === 'stage' ? Math.min(1, dt * 2.5) : 1)
  }
"""),
("    for (const m of this.lampMoths) m.home.copy(k.light)\n","    this.around(dt)\n"),
("if (this.paint) { ink.carry(k.light.x, k.light.y, k.light.z, 4.1); ink.brush","if (this.paint) { this.glimmer(dt); ink.brush"),
("const LEFT = new Vector3(), TOP = new Vector3(), BACK = new Vector3(), FEET = new Vector3()\n","const LEFT = new Vector3(), TOP = new Vector3(), BACK = new Vector3(), FEET = new Vector3(), SHOWN = new Vector3(), FLAME = new Vector3(), GLOW = new Vector3()\n"),
])
edit('src/world/shot.ts',[
("""export function easel(climb: Climb, flip: number, f: Frame): { at: V3; turn: number; m: number } {
  const lens = close(climb, flip, f), t = f.text
  return { at: lens.at((t.x0 + t.x1) / 2, (t.y0 + t.y1) / 2, NEAR), turn: TURN.close, m: NEAR / lens.f }
}
""","""export function easel(lens: Lens, f: Frame): { at: V3; turn: number; m: number } {
  const t = f.text
  return { at: lens.at((t.x0 + t.x1) / 2, (t.y0 + t.y1) / 2, NEAR), turn: lens.turn, m: NEAR / lens.f }
}
"""),
])
