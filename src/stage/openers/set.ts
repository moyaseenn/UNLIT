/**
 * Set: the third night has its lanterns and an empty board. Before you write the
 * program, say what the board should show. If you can do it by hand you know
 * what you are about to ask for.
 */
import type { Opener } from '../../content/town'
import type { Json } from '../../engine/types'
import { shapeOf, type Shape } from '../../world/shape'
import { plain, sameLines, sameValue } from '../alike'
import { literal } from '../given'
import type { Scene } from '../scene'
import { typed } from './ask'

export async function set(s: Scene, o: Extract<Opener, { kind: 'set' }>): Promise<boolean> {
  const { stage, spec, host } = s
  const night = Math.min(2, spec.task.checks.length - 1)
  const want = spec.task.checks[night]!.want as Json
  const printed = s.printed
  stage.order(spec.job)
  s.owner(spec.ask)
  s.lanterns(night)
  host.board.want(null)
  s.glim(spec.tell[0] ?? o.ask, 'down')

  // The letters go straight up onto the building. What they are typed into cannot be seen.
  const box = document.createElement('textarea')
  box.className = 'guess'
  box.rows = printed ? Math.max(1, String(want).split('\n').length) : 1
  box.spellcheck = false
  box.autocapitalize = 'off'
  box.setAttribute('aria-label', o.ask)
  const { front } = stage.plan
  box.style.cssText = `left:${front.x0}px;width:${front.x1 - front.x0}px;top:${host.board.spot(0, 0).y - 40}px`
  stage.el.append(box)
  const read = (): Shape | null => {
    if (!box.value.trim()) return null
    if (printed) return shapeOf(box.value, true)
    const v = literal(box.value.trim())
    return v ? shapeOf(plain(v.r), false) : null
  }
  /** A question mark for every line that is still missing, and a dash where the next letter goes. */
  const up = (): void => {
    if (printed) {
      const typedRows = box.value.split('\n')
      const at = box.value.slice(0, box.selectionStart).split('\n').length - 1
      const rows = Array.from({ length: Math.max(box.rows, typedRows.length) }, (_, i) => (typedRows[i] ?? '') + (i === at ? '_' : typedRows[i] ? '' : '?'))
      host.board.want(shapeOf(rows.join('\n'), true))
    } else if (!box.value) host.board.want(shapeOf('?', true))
    else host.board.want(read() ?? shapeOf(`${box.value}_`, true))
    host.board.got(read())
  }
  box.addEventListener('input', up)
  box.addEventListener('keyup', up)
  up()
  box.focus()

  let misses = 0
  try {
    for (;;) {
      const said = await s.until(typed(s, box))
      const ok = printed ? sameLines(said, String(want)) : sameValue(said, want)
      host.sound(ok ? 'right' : 'wrong')
      if (ok || ++misses >= 2) break
      s.glim('Read the order once more. Then look at the lanterns.', 'down')
      box.readOnly = false
      box.focus()
    }
  } finally {
    box.remove()
    stage.prompt([])
  }
  host.board.want(s.goal(night))
  host.board.got(s.goal(night))
  host.board.solid(true)
  await s.rest(1300)
  host.board.solid(false)
  host.board.got(null)
  return misses < 2
}
