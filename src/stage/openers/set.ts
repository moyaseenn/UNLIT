/**
 * Set: the third night has its lanterns and an empty board. Before you write the
 * program, say what the board should show. If you can do it by hand you know
 * what you are about to ask for. You write on a paper, as in every other round,
 * and the letters go up on the building while you do. Every line that means the
 * right thing counts, and a wrong one hears where it comes from.
 */
import type { Opener } from '../../content/town'
import type { Json } from '../../engine/types'
import { shapeOf } from '../../world/shape'
import { plain, read, type Read, sameLines, sameValue } from '../alike'
import { literal } from '../given'
import type { Scene } from '../scene'
import { written } from '../shown'
import { paper, typed } from './ask'

/** Line by line. The first one that is only written differently says how. */
function held(said: string, want: string): Read {
  if (sameLines(said, want)) return 'same'
  const a = said.trim().split('\n'), b = want.trim().split('\n'), all = b.map((line, i) => read(a[i] ?? '', line, { up: true }))
  return a.length !== b.length || all.includes(null) ? null : all.find(r => r !== 'same') ?? 'same'
}

/** The numbers are there and the words around them aren't. That's no mistake in counting, so nobody has to count once more. */
function wordless(said: string, want: string): string | undefined {
  const numbers = (t: string): string[] => t.match(/-?\d+(?:\.\d+)?/g) ?? [], got = numbers(said)
  return got.length && got.join() === numbers(want).join() ? `${got.length > 1 ? 'The numbers are' : 'The number is'} right. The whole line is \`${want}\`.` : undefined
}

export async function set(s: Scene, o: Extract<Opener, { kind: 'set' }>): Promise<boolean> {
  const { stage, spec, host } = s
  const night = Math.min(2, spec.task.checks.length - 1)
  const want = spec.task.checks[night]!.want as Json
  const printed = s.printed, lines = printed ? String(want).trimEnd().split('\n') : []
  s.order()
  s.lanterns(night)
  host.board.want(null)
  const real = printed ? lines.join('\n') : written(want), note = paper(s, spec.tell[0] ?? o.ask, Math.max(1, lines.length), real), { box } = note
  box.maxLength = 34 * box.rows + (printed ? String(want) : written(want)).length // room for a wrong guess that is longer than the right one
  box.classList.add('guess') // the scripts that play every house know this round by it
  const slip = box.closest('.answer')
  /** What stands on the paper goes up on the building at once, as far as it can be read. */
  const up = (): void => {
    const v = printed ? null : literal(box.value.trim())
    host.board.got(!box.value.trim() ? null : printed ? shapeOf(box.value, true) : v ? shapeOf(plain(v.r), false) : null)
  }
  box.addEventListener('input', up)

  /** The lines that aren't right yet, from the top. */
  const off = (said: string): number[] => lines.flatMap((line, i) => (read(said.split('\n')[i] ?? '', line, { up: true }) === null ? [i] : []))
  let misses = 0, near: Read = 'same', said = ''
  try {
    for (;;) {
      said = await s.until(typed(s, box))
      near = printed ? held(said, String(want)) : sameValue(said, want) ? 'same' : null
      const ok = near !== null
      host.sound(ok ? 'right' : 'wrong')
      stage.flame.mood = ok ? 'proud' : 'flat'
      if (ok || ++misses >= 2) break
      const bad = off(said), all = said.split('\n'), first = bad[0] ?? 0, there = first === 1 ? 'Line 1 is right.' : first ? `The first ${first} lines are right.` : ''
      slip?.classList.add('again') // the paper goes along and hangs under what he says now, or its pegs would hold on to nothing
      s.glim(wordless(all[first] ?? '', lines[first] ?? '') ?? o.hint?.[first] ?? (there ? `${there} Read the paper once more for line ${first + 1}.` : 'Read the paper once more. Then look at the lanterns.'), [note.room()])
      box.readOnly = false
      box.focus()
      // What was right stays, the other lines are empty again, and one types in the first of them. Otherwise the new words stand glued to the old ones.
      if (printed) { const kept = lines.map((_, i) => (bad.includes(i) ? '' : all[i] ?? '')), at = kept.slice(0, first + 1).join('\n').length; box.value = kept.join('\n'); box.setSelectionRange(at, at) }
      else box.select()
      box.dispatchEvent(new Event('input'))
    }
    const wrong = near === null, other = near && near !== 'same' ? near : null
    const marked = note.mark(wrong ? 'wrong' : 'right', wrong || other ? real : undefined, wrong ? off(said) : [])
    box.blur()
    await marked
    await s.rest(360) // one thing after the other: what it is, then the sign says it, then why
    host.board.want(s.goal(night))
    host.board.got(s.goal(night))
    host.board.solid(true)
    // Twice wrong: how one gets there, line by line, with the numbers of tonight. Before that nobody can write it for every night.
    const whys = wrong ? (o.why ?? []).filter((_, i) => !printed || off(said).includes(i)) : other && (host.once?.(`looks.${other.look}`) ?? true) ? [other.says] : []
    if (whys.length) await s.rest(500)
    for (const why of whys) { s.glim(why, [note.room()]); await s.stay() }
    if (!whys.length) await (wrong ? s.stay() : s.rest(1200))
    host.board.solid(false)
  } finally {
    note.gone()
  }
  return misses < 2
}
