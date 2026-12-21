/**
 * Set: the third night has its lanterns and an empty board. Before you write the
 * program, say what the board should show. If you can do it by hand you know
 * what you are about to ask for.
 */
import type { Opener } from '../../content/town'
import type { Json } from '../../engine/types'
import { shapeOf, type Shape } from '../../world/shape'
import { literal } from '../given'
import type { Scene } from '../scene'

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
      const said = await s.until(typed(stage, box))
      const ok = printed ? tidy(said) === tidy(String(want)) : same(said, want)
      host.sound(ok ? 'right' : 'wrong')
      if (ok || ++misses >= 2) break
      s.glim('Read the order once more. Then look at the lanterns.', 'down')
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

/** Enter goes down a row until the last one, where it says "this is it". */
function typed(stage: Scene['stage'], box: HTMLTextAreaElement): Promise<string> {
  return new Promise(done => {
    const end = (): void => {
      box.removeEventListener('keydown', enter)
      done(box.value)
    }
    const enter = (e: KeyboardEvent): void => {
      if (e.key !== 'Enter') return
      const row = box.value.slice(0, box.selectionStart).split('\n').length
      if (row < box.rows && !e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      end()
    }
    box.addEventListener('keydown', enter)
    stage.prompt([{ key: 'Enter', label: 'Say it', run: end }])
  })
}

const tidy = (s: string): string => s.split('\n').map(l => l.trimEnd()).join('\n').trim()

/** A plain value as JSON, from the way Python writes it. */
function plain(r: string): Json {
  try {
    return JSON.parse(r.replace(/'/g, '"').replace(/\bTrue\b/g, 'true').replace(/\bFalse\b/g, 'false').replace(/\bNone\b/g, 'null').replace(/\(/g, '[').replace(/,?\)/g, ']')) as Json
  } catch {
    return r
  }
}

function same(said: string, want: Json): boolean {
  const v = literal(said.trim())
  if (v) return JSON.stringify(plain(v.r)) === JSON.stringify(want)
  return typeof want === 'string' && said.trim() === want
}
