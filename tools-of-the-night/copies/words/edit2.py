p='src/game/door.ts'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a)
    s=s.replace(a,b)
sub("import { BEACON, STAND, type Climb } from '../world/lot'\nimport { shapeOf } from '../world/shape'\n","import { BEACON, type Climb } from '../world/lot'\nimport { shapeOf } from '../world/shape'\nimport { spots } from '../world/shot'\n")
sub("  const frame = (): void => { const p = stage.plan; w.frame = { ...p.front, w: p.w, h: p.h } }\n  frame(); addEventListener('resize', frame)\n","""  // the page says how much room the sign needs, and the camera takes the rest (stage/plan.ts, world/shot.ts)
  const frame = (): void => { const p = stage.plan; w.frame = { w: p.w, h: p.h, x0: p.front.x0, x1: p.front.x1, floor: p.floor, text: p.text } }
  stage.onPlan = frame; stage.expect(...codesOf(spec))
""")
sub("  const spot = l.s + STAND[climb].x * plan.flip\n","  const spot = l.s + spots(climb, plan.flip).you[0]\n")
sub("  w.body.face = -plan.flip as 1 | -1\n","")
sub("""  const talk = g.each(() => {
    const up = stage.owner.up
""","""  const talk = g.each(() => {
    const up = stage.owner.up
    w.body.face = up && stage.listening ? -1 : 1 // you look at whoever speaks to you, and at the sign when it's your turn. The owner always stands on your left
""")
sub("stage.el.classList.add('away'); removeEventListener('resize', frame);","stage.el.classList.add('away'); stage.onPlan = undefined; w.haul(true);")
sub("import { specOf, type StepName } from '../stage/spec'\n","import { codesOf, specOf, type StepName } from '../stage/spec'\n")
open(p,'w').write(s)
p='src/stage/stage.ts'; s=open(p).read()
sub("  onScrap?: () => void\n","  onScrap?: () => void\n  /** the sizes are different now: the camera has to know */\n  onPlan?: () => void\n  /** somebody speaks and there is nothing to write yet, so you look at them */\n  listening = false\n")
sub("    this.sheets()\n  }\n\n  /** Make room for a whole program","    this.sheets()\n    this.onPlan?.()\n  }\n\n  /** Make room for a whole program")
open(p,'w').write(s)
p='src/stage/spec.ts'; s=open(p).read()
s=s.rstrip('\n')+"""

/** Everything that will stand on the sign on this floor, and how big the biggest answer gets under it: sizes are made for all of it at once. */
export function codesOf(s: Spec): [codes: string[], says?: { wide: number; high: number }] {
  const printed = s.task.mode === 'stdout' || s.lang !== 'python'
  const all = s.task.checks.flatMap(c => (c.want === undefined ? [] : [small(shapeOf(c.want, printed))]))
  return [[...(s.opener ? [codeOf(s.opener, s.lang)] : []), s.starter, s.answers[0] ?? ''], s.any || !all.length ? { wide: 8, high: 1.5 } : { wide: Math.max(...all.map(q => q.wide)), high: Math.max(...all.map(q => q.high)) }]
}
"""
open(p,'w').write(s)
