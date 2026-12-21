/**
 * Argue: the owner is sure of something that isn't true. You can't talk them out
 * of it. You type the one night where it goes wrong, and the machine shows them.
 */
import type { Opener } from '../../content/town'
import { shapeOf } from '../../world/shape'
import { literal } from '../given'
import { readingTime } from '../say'
import type { Scene } from '../scene'
import { toMoments } from '../script'
import { openFrame } from '../spec'

type Argue = Extract<Opener, { kind: 'argue' }>

/** What an owner says when the night you chose proves nothing. */
const TOLD_YOU = ['See? Like always.', 'And there it is. Told you.', 'Another good night. Go on, find a bad one.']

/** `tide = « »` stands above the program. `last(« »)` is asked below it. */
const asks = (o: Argue): boolean => !/^\s*\w+\s*=[^=]/.test(o.night)
export const wall = (o: Argue): string => (asks(o) ? `${o.code}\nprint(${o.night})` : `${o.night}\n${o.code}`)

export async function argue(s: Scene, o: Argue): Promise<boolean> {
  const { stage, host, perf, spec } = s
  const e = stage.editor
  const { code, holes } = openFrame(wall(o))
  stage.code.classList.remove('fixed')
  s.owner(o.claim)
  if (spec.tell[0]) s.glim(spec.tell[0], 'down')
  let misses = 0
  for (;;) {
    e.write(code, holes)
    const said = await s.until(gap(s))
    const night = o.night.replace(/«[^»]*»/, said)
    if (!literal(`[${said}]`)) {
      s.glim('I can read numbers there, and words in quotes, and lists of them.', 'down')
      continue
    }
    const wrong = await proves(s, o, night)
    const program = asks(o) ? `${o.code}\nprint(${night})` : `${night}\n${o.code}`
    const run = await s.until(host.engine.demo('stdout', program))
    e.lock(true)
    stage.owner.hide()
    stage.glim.hide()
    perf.load(toMoments(run.trace))
    await perf.play({ first: 420, budget: 4200 })
    s.here()
    if (run.out.trim()) host.board.got(shapeOf(run.out.trimEnd(), true))
    host.sound(wrong ? 'right' : 'wrong')
    if (wrong) break
    s.owner(TOLD_YOU[misses % TOLD_YOU.length]!)
    if (++misses === 3) s.glim(`Try \`${o.proofs[0]}\`.`, 'down')
    await s.rest(1500)
    e.lock(false)
  }
  stage.flame.mood = 'proud'
  s.owner(o.why)
  await s.rest(readingTime(o.why) + 700)
  e.lock(false)
  stage.owner.hide()
  host.board.got(null)
  stage.flame.mood = 'calm'
  return misses < 3
}

/** What is typed into the gap, once Enter is pressed. */
function gap(s: Scene): Promise<string> {
  const e = s.stage.editor
  return new Promise(done => {
    const end = (): void => {
      if (e.gap) return
      s.typing = false
      s.stage.prompt([])
      done(e.filled[0]!.trim())
    }
    e.setup({ fixed: false, onRun: end, onLeave: () => s.leave(), onChange: undefined })
    s.stage.prompt([{ key: 'Enter', label: 'Try that night', run: end }])
    s.typing = true
    e.focus()
  })
}

/** Does the claim break on this night? Stopping with an error breaks every promise. */
async function proves(s: Scene, o: Argue, night: string): Promise<boolean> {
  const { engine } = s.host
  const test = `print(bool(${o.holds}))`
  if (asks(o)) return (await s.until(engine.demo('stdout', `${o.code}\ngot = ${night}\n${test}`))).out.trim() !== 'True'
  const run = await s.until(engine.demo('stdout', `${night}\n${o.code}`))
  if (run.error) return true
  return (await s.until(engine.demo('stdout', `${night}\ngot = ${JSON.stringify(run.out.trimEnd())}\n${test}`))).out.trim() !== 'True'
}
