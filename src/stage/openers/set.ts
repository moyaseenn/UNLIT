/**
 * Set: the third night has its lanterns and an empty board. Before you write the
 * program, say what the board should show. If you can do it by hand you know
 * what you are about to ask for. Every line that means the right thing counts.
 */
import type { Opener } from '../../content/town'
import type { Json } from '../../engine/types'
import { shapeOf, type Shape } from '../../world/shape'
import { plain, read, type Read, sameLines, sameValue } from '../alike'
import { literal } from '../given'
import type { Scene } from '../scene'
import { typed } from './ask'

/** Line by line. The first one that is only written differently says how. */
function held(said: string, want: string): Read {
  if (sameLines(said, want)) return 'same'
  const a = said.trim().split('\n'), b = want.trim().split('\n'), all = b.map((line, i) => read(a[i] ?? '', line, { up: true }))
  return a.length !== b.length || all.includes(null) ? null : all.find(r => r !== 'same') ?? 'same'
}

export async function set(s: Scene, o: Extract<Opener, { kind: 'set' }>): Promise<boolean> {
  const { stage, spec, host } = s
  const night = Math.min(2, spec.task.checks.length - 1)
  const want = spec.task.checks[night]!.want as Json
  const printed = s.printed
  s.order()
  s.lanterns(night)
  host.board.want(null)
  s.glim(spec.tell[0] ?? o.ask)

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
  const now = (): Shape | null => {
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
    else host.board.want(now() ?? shapeOf(`${box.value}_`, true))
    host.board.got(now())
  }
  box.addEventListener('input', up)
  box.addEventListener('keyup', up)
  up()
  box.focus()

  let misses = 0, near: Read = 'same'
  try {
    for (;;) {
      const said = await s.until(typed(s, box))
      near = printed ? held(said, String(want)) : sameValue(said, want) ? 'same' : null
      const ok = near !== null
      host.sound(ok ? 'right' : 'wrong')
      if (ok || ++misses >= 2) break
      s.glim('Read the paper once more. Then look at the lanterns.')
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
  if (near && near !== 'same' && (host.once?.(`looks.${near.look}`) ?? true)) { s.glim(near.says); await s.stay() }
  else if (!near && o.how) { s.glim(o.how); await s.stay() } // it was wrong twice: how one gets there, step by step
  else await s.rest(700)
  host.board.solid(false)
  return misses < 2
}
