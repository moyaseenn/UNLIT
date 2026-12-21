/**
 * Point: a program with a hole in it. It runs and goes wrong in front of you,
 * and you send the flame to the line where the hole is. Mending it comes after.
 */
import type { Opener } from '../../content/town'
import { shapeOf } from '../../world/shape'
import { pickLine } from '../line'
import { readingTime } from '../say'
import type { Scene } from '../scene'
import { toMoments } from '../script'

export async function point(s: Scene, o: Extract<Opener, { kind: 'point' }>): Promise<boolean> {
  const { stage, host, perf, spec } = s
  if (spec.tell[0]) s.glim(spec.tell[0], 'down')
  const run = await s.until(host.engine.demo('stdout', o.code))
  host.board.want(shapeOf(o.want, true))
  perf.load(toMoments(run.trace))
  await perf.play({ first: 620, budget: 5600 })
  s.here()
  host.sound('fail')
  stage.flame.mood = 'wide'
  if (run.error) stage.machine(`${run.error.kind}: ${run.error.message}${run.error.line ? `   line ${run.error.line}` : ''}`)
  let misses = 0
  for (;;) {
    s.glim(misses ? 'That line does its work. Look again.' : o.ask, 'down')
    const line = await pickLine(s, misses ? o.line : perf.moments[perf.at]?.line)
    const ok = line === o.line
    host.sound(ok ? 'right' : 'wrong')
    if (ok || ++misses >= 3) break
  }
  stage.flame.mood = misses < 3 ? 'proud' : 'calm'
  stage.editor.mark([{ line: o.line, class: 'l-err' }])
  await perf.walk(o.line, 200)
  s.glim(o.why, 'down')
  await s.rest(readingTime(o.why) + 700)
  stage.machine(null)
  stage.glim.hide()
  stage.editor.mark([])
  host.board.got(null)
  stage.flame.mood = 'calm'
  return misses < 2
}
