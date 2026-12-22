/**
 * Point: a program with a hole in it. It runs and goes wrong in front of you,
 * and you send the flame to the line where the hole is. Mending it comes after.
 */
import type { Opener } from '../../content/town'
import { shapeOf } from '../../world/shape'
import { ownWords, tongueOf } from '../desk'
import { pickLine } from '../line'
import type { Scene } from '../scene'
import { toMoments } from '../script'

export async function point(s: Scene, o: Extract<Opener, { kind: 'point' }>): Promise<boolean> {
  const { stage, host, perf, spec } = s
  if (spec.tell[0]) s.glim(spec.tell[0])
  const [run] = await Promise.all([s.until(s.demo(o.code)), spec.tell[0] ? s.stay() : null])
  await s.hush() // first it talks, then it reads
  host.board.want(shapeOf(o.want, true))
  perf.load(toMoments(run.trace))
  await perf.play({ first: 620, budget: 5600 })
  s.here()
  host.sound('fail')
  stage.flame.mood = 'wide'
  await s.back()
  if (run.error) {
    // what the language says itself, for as long as somebody needs to read it. Then the question
    s.glim(`I had to stop${run.error.line ? ` on line ${run.error.line}` : ''}. ${tongueOf(spec.lang)} calls it this:\n\`${ownWords(run.error)}\``)
    await s.stay()
  }
  let misses = 0
  for (;;) {
    s.glim(misses ? 'That line does its work. Look again.' : o.ask)
    const line = await pickLine(s, misses ? o.line : perf.moments[perf.at]?.line)
    const ok = line === o.line
    host.sound(ok ? 'right' : 'wrong')
    if (ok || ++misses >= 3) break
  }
  stage.flame.mood = misses < 3 ? 'proud' : 'calm'
  stage.editor.mark([{ line: o.line, class: 'l-err' }])
  await perf.walk(o.line, 200)
  s.glim(o.why)
  await s.stay()
  stage.glim.hide()
  stage.editor.mark([])
  host.board.got(null)
  stage.flame.mood = 'calm'
  return misses < 2
}
