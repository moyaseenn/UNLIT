def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1, (p, s.count(a), a[:110])
        s=s.replace(a,b)
    open(p,'w').write(s)
edit('src/world/world.ts',[
("import { BEACON, CLIMBS, DOOR, H, HIGH, LOW, OWNER, PERCH, ROOF, spanOf, type Climb } from './lot'","import { BEACON, boardOf, CLIMBS, DOOR, H, HIGH, LOW, PERCH, ROOF, spanOf, type Climb } from './lot'"),
("import { easel as easelOf, shotOf, spots, type Frame, type ShotKind } from './shot'","import { easel as easelOf, shotOf, spots, type Frame, type Lens, type ShotKind } from './shot'"),
("""  project(p: V3): { x: number; y: number } {
""","""  /** The point so many metres in front of the camera that lies under this spot of the page. */
  before(x: number, y: number, metres: number): V3 {
    const c = this.camera, way = P1.set((x / this.ink.width) * 2 - 1, 1 - (y / this.ink.height) * 2, 0.5).unproject(c).sub(c.position), far = metres / way.dot(c.getWorldDirection(P0))
    return [c.position.x + way.x * far, c.position.y + way.y * far, c.position.z + way.z * far]
  }
  project(p: V3): { x: number; y: number } {
"""),
])
edit('src/stage/flame.ts',[
("""  show(on: boolean): void {
    this.want = on ? 1 : 0
  }
""","""  show(on: boolean): void {
    this.want = on ? 1 : 0
  }
  /** out of the lantern: there is only one Glim, so the lantern is empty then */
  get out(): boolean {
    return this.want > 0
  }
"""),
])
edit('src/game/door.ts',[
("    home: () => { w.haul(true); w.go({ k: 'stage', lot: i, climb, view: 'house' }, 1.25); return g.wait(1.3) },\n",
 "    home: () => { w.haul(true); w.go({ k: 'stage', lot: i, climb, view: 'house' }, 1.25); home = true; w.raise = 0.55; return g.wait(1.3) },\n"),
("  let last = ''\n  const host: Host = {","  let last = '', home = false\n  const mine = spots(climb, plan.flip).you[0], sign = boardOf(climb, plan.flip), side = (sign.x0 + sign.x1) / 2 < mine ? -1 : 1\n  const host: Host = {"),
("""    const up = stage.owner.up
    w.body.face = up && stage.listening ? -1 : 1 // you look at whoever speaks to you, and at the sign when it's your turn. The owner always stands on your left
""","""    const up = stage.owner.up, f = stage.flame
    // you look at whoever speaks to you (the owner always stands on your left), at the sign when it's your turn, and at the answer when it's there
    w.body.face = home ? side : up && stage.listening ? -1 : 1
    w.flame = f.out ? w.before(f.x, f.y, 3.45) : null
"""),
("import { BEACON, type Climb } from '../world/lot'","import { BEACON, boardOf, type Climb } from '../world/lot'"),
("    talk(); owner.voice = 0; stage.el.classList.add('away');","    talk(); owner.voice = 0; w.flame = null; w.raise = 0; stage.el.classList.add('away');"),
])
