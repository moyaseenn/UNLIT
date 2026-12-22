/**
 * Leap: three planks hang in the dark and only one says what the program says.
 * In the world you jump. Without one, you choose from tickets.
 */
import type { Opener } from '../../content/town'
import { shapeOf } from '../../world/shape'
import type { Scene } from '../scene'
import { toMoments } from '../script'
import { choices } from './tickets'

export async function leap(s: Scene, o: Extract<Opener, { kind: 'leap' }>): Promise<boolean> {
  const { stage, spec, host, perf } = s
  let ok: boolean
  if (host.leap) {
    if (spec.tell[0]) s.glim(spec.tell[0])
    ok = (await s.until(host.leap(o.planks.map(p => shapeOf(p, true)), s.signal))) === o.right
    host.sound(ok ? 'right' : 'wrong')
    stage.glim.hide()
  } else {
    // First what it's about, until it has been read, and then the question with its cards. Cards without a question are only cards.
    const tell = spec.tell[0] ?? '', ask = tell.includes('?') ? tell : s.album ? 'What will Git say?' : 'What will the sign say?'
    if (tell && tell !== ask) { s.glim(tell); await s.stay() }
    ok = await choices(s, ask, [...o.planks], o.right, o.code.length)
  }
  const demo = await s.until(s.demo(o.code))
  // Git says more than fits on a plank, so its own answer comes without an outline.
  if (!s.album) host.board.want(shapeOf(o.planks[o.right]!, true))
  perf.load(toMoments(demo.trace))
  await perf.play({ first: 520, budget: 4200 })
  s.here()
  host.board.solid(true)
  stage.flame.mood = ok ? 'proud' : 'calm'
  s.glim(o.why)
  await s.stay()
  host.board.solid(false)
  host.board.want(null)
  stage.flame.mood = 'calm'
  return ok
}
