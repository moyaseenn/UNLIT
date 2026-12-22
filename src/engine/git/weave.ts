/**
 * Puts two edited versions of a text together, line by line, the way Git does.
 * Where both sides changed the same place, both versions go in, between marks.
 */

import { diffArrays } from 'diff'

interface Edit {
  /** lines [from, to) of the shared text were replaced by `lines` */
  from: number
  to: number
  lines: string[]
}

type Piece = { same: boolean; lines: string[] } | { ours: string[]; theirs: string[] }

const cut = (text: string): string[] => text.match(/[^\n]*\n|[^\n]+$/g) ?? []

function edits(base: string[], side: string[]): Edit[] {
  const out: Edit[] = []
  let at = 0
  let open: Edit | undefined
  for (const part of diffArrays(base, side)) {
    if (!part.added && !part.removed) {
      at += part.count
      open = undefined
      continue
    }
    if (!open) out.push((open = { from: at, to: at, lines: [] }))
    if (part.added) open.lines.push(...part.value)
    else open.to = at += part.count
  }
  return out
}

/** One side's text for lines [from, to) of the shared text. */
function version(base: string[], list: readonly Edit[], from: number, to: number): string[] {
  const out: string[] = []
  let at = from
  for (const edit of list) {
    out.push(...base.slice(at, edit.from), ...edit.lines)
    at = edit.to
  }
  return [...out, ...base.slice(at, to)]
}

export function weave(baseText: string, oursText: string, theirsText: string, name: string): { text: string; clean: boolean } {
  const base = cut(baseText)
  const ours = edits(base, cut(oursText))
  const theirs = edits(base, cut(theirsText))
  const pieces: Piece[] = []
  let at = 0
  while (ours.length || theirs.length) {
    const from = Math.min(ours[0]?.from ?? Infinity, theirs[0]?.from ?? Infinity)
    let to = from
    const mine: Edit[] = []
    const other: Edit[] = []
    // Changes that touch belong together, even when no line is in both.
    for (;;) {
      const [list, picked] = ours[0] && ours[0].from <= to ? [ours, mine] : theirs[0] && theirs[0].from <= to ? [theirs, other] : []
      if (!list) break
      const edit = list.shift()!
      picked!.push(edit)
      to = Math.max(to, edit.to)
    }
    pieces.push({ same: true, lines: base.slice(at, from) })
    const [a, b] = [version(base, mine, from, to), version(base, other, from, to)]
    if (!other.length) pieces.push({ same: false, lines: a })
    else if (!mine.length) pieces.push({ same: false, lines: b })
    else pieces.push(...clash(a, b))
    at = to
  }
  pieces.push({ same: true, lines: base.slice(at) })

  const joined = join(pieces.filter(piece => 'ours' in piece || piece.lines.length > 0))
  const whole = (lines: string[]): string => lines.map(line => (line.endsWith('\n') ? line : line + '\n')).join('')
  const text = joined
    .map(piece =>
      'ours' in piece ? `<<<<<<< HEAD\n${whole(piece.ours)}=======\n${whole(piece.theirs)}>>>>>>> ${name}\n` : piece.lines.join(''),
    )
    .join('')
  return { text, clean: !joined.some(piece => 'ours' in piece) }
}

/** Lines both sides wrote the same way are no quarrel. */
function clash(ours: string[], theirs: string[]): Piece[] {
  const out: Piece[] = []
  for (const part of diffArrays(ours, theirs)) {
    const last = out.at(-1)
    if (!part.added && !part.removed) out.push({ same: true, lines: part.value })
    else if (last && 'ours' in last) last[part.added ? 'theirs' : 'ours'].push(...part.value)
    else out.push({ ours: part.added ? [] : [...part.value], theirs: part.added ? [...part.value] : [] })
  }
  return out
}

/** Two quarrels with three shared lines or fewer between them are shown as one. */
function join(pieces: readonly Piece[]): Piece[] {
  const out: Piece[] = []
  for (const piece of pieces) {
    const [before, between] = [out.at(-2), out.at(-1)]
    if ('ours' in piece && before && 'ours' in before && between && 'same' in between && between.same && between.lines.length <= 3) {
      out.pop()
      before.ours.push(...between.lines, ...piece.ours)
      before.theirs.push(...between.lines, ...piece.theirs)
    } else out.push(piece)
  }
  return out
}
