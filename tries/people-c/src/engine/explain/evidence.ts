/**
 * What the run itself proves, without any guessing: which line printed a piece
 * of the sign, which line gave the value back, which lines never ran, and what
 * the night handed over. It reads only the report and the code as text, so it
 * works the same for every language.
 */
import type { Check, TraceEvent } from '../types'
import { rowsOf, type Case } from './say'

/** The events of the night that went wrong, or none when another one was written down. */
const story = (c: Case): TraceEvent[] => (c.report.traceIndex === c.bad.index ? c.report.trace : [])

export interface Walk {
  /** for each row of the sign, the line that began it, and the lines that wrote each piece of it */
  rows: { line?: number; pieces: { from: number; to: number; line?: number }[] }[]
  /** how often each line of the main program ran */
  ran: Map<number, number>
  /** the line at which the call was left, and what it gave back */
  left?: { line: number; gave: string }
  /** the whole night is in it */
  whole: boolean
}

/** Follows the events of the night that went wrong. */
export function follow(c: Case): Walk {
  const rows: Walk['rows'] = [{ pieces: [] }], ran = new Map<number, number>(), at: (number | undefined)[] = []
  let depth = 0, col = 0, left: Walk['left']
  for (const e of story(c)) {
    if (e.k === 'line') {
      depth = e.d
      at[depth] = e.file ? undefined : e.l
      if (!e.file) ran.set(e.l, (ran.get(e.l) ?? 0) + 1)
    } else if (e.k === 'call') {
      depth = e.d
      at[depth] = undefined
    } else if (e.k === 'ret') {
      const line = at[e.d]
      left = e.d === 1 && line ? { line, gave: e.v.r } : left
      depth = e.d - 1
    } else if (e.k === 'out' || e.k === 'ask') {
      const line = at[depth]
      e.s.replace(/\r\n/g, '\n').split('\n').forEach((text, i) => {
        if (i) { rows.push({ pieces: [] }); col = 0 }
        const row = rows.at(-1)!
        if (!text && !i) return
        if (!row.pieces.length) row.line = line
        if (text) row.pieces.push({ from: col, to: col + text.length, line })
        col += text.length
      })
    }
  }
  const whole = story(c).length > 0 && !c.report.truncated
  return { rows, ran, whole, ...(left && whole && { left }) }
}

/** The line that wrote this place of the sign; a place past the end of a row belongs to whoever wrote last there. */
export function printedAt(w: Walk, row: number, col: number): number | undefined {
  const r = w.rows[row]
  return r && (r.pieces.find(p => col >= p.from && col < p.to) ?? r.pieces.at(-1))?.line
}

export interface Given {
  name: string
  /** the value as it is written in code */
  text: string
}

/** Splits `a, [b, c], "d, e"` at its outer commas. */
export function split(text: string): string[] {
  const out: string[] = []
  let depth = 0, quote = '', from = 0
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!
    if (quote) { if (ch === '\\') i++; else if (ch === quote) quote = '' }
    else if (ch === '"' || ch === "'") quote = ch
    else if ('([{'.includes(ch)) depth++
    else if (')]}'.includes(ch)) depth--
    else if (ch === ',' && !depth) { out.push(text.slice(from, i).trim()); from = i + 1 }
  }
  const last = text.slice(from).trim()
  return last ? [...out, last] : out
}

/** What stands between a bracket and its partner. */
function within(text: string, open: number): string | undefined {
  let depth = 0, quote = ''
  for (let i = open; i < text.length; i++) {
    const ch = text[i]!
    if (quote) { if (ch === '\\') i++; else if (ch === quote) quote = '' }
    else if (ch === '"' || ch === "'") quote = ch
    else if ('([{'.includes(ch)) depth++
    else if (')]}'.includes(ch) && !--depth) return text.slice(open + 1, i)
  }
  return undefined
}

/** The player's function that the night calls, when it calls exactly one. */
export function calledIn(c: Case, check: Check = c.check): { name: string; line: number; params: string[]; args: string[] } | undefined {
  const call = check.call ?? ''
  const found = [...call.matchAll(/(?<![\w.])([A-Za-z_]\w*)\s*\(/g)].flatMap(m => {
    const name = m[1]!, def = new RegExp(c.lang === 'java' ? `^\\s*(?:(?:public|private|protected|static|final)\\s+)*[\\w<>\\[\\], ?]+\\s${name}\\s*(\\()` : `^\\s*def\\s+${name}\\s*(\\()`, 'dm')
    const d = def.exec(c.code)
    return d ? [{ name, at: m.index + m[0].length - 1, open: d.indices![1]![0] }] : []
  })
  const one = found[0]
  if (!one || found.length > 1) return undefined
  const params = split(within(c.code, one.open) ?? '').map(p => (c.lang === 'java' ? /(\w+)\s*$/.exec(p)?.[1] : /^\*{0,2}(\w+)/.exec(p)?.[1]) ?? '')
  return { name: one.name, line: c.code.slice(0, one.open).split('\n').length, params, args: split(within(call, one.at) ?? '') }
}

/** The values set at the left edge before the program, whole even when one takes several rows. */
function settings(setup: string): Given[] {
  const out: Given[] = [], rows = rowsOf(setup)
  for (let i = 0; i < rows.length; i++) {
    const m = /^(?:[\w<>[\], ]+\s)?([A-Za-z_]\w*)\s*=\s*([^=].*?);?\s*$/.exec(rows[i]!)
    if (!m || /^\s/.test(rows[i]!)) continue
    let text = m[2]!
    while (/^[[({]/.test(text) && within(text, 0) === undefined && i + 1 < rows.length) text += ' ' + rows[++i]!.trim()
    out.push({ name: m[1]!, text })
  }
  return out
}
/** Can the reader see the value in it, or is it a name or a call that hides one? */
const open = (text: string): boolean => !/[A-Za-z_]\w*\s*[(.]|^(?!True$|False$|None$|true$|false$|null$)[A-Za-z_]\w*$/.test(text.replace(/(["'])(?:\\.|(?!\1).)*\1/g, '""').replace(/\b(List|Map|Set|new \w+(<\w*>)?)(\.of)?\(/g, '['))

/** What the night hands over, as it is written: the values set before the program, or the ones in the call. */
export function given(c: Case, check: Check = c.check): Given[] {
  const setup = check.setup ?? ''
  if (c.task.mode === 'java-file' || c.task.mode === 'git' || setup.startsWith('#')) return []
  const call = calledIn(c, check), set = settings(setup), named = (text: string) => set.find(g => g.name === text)?.text ?? text
  if (call && call.args.length <= call.params.length) return call.args.flatMap((text, i) => (/^\w+\s*=[^=]/.test(text) || !open(named(text)) ? [] : [{ name: call.params[i]!, text: named(text) }]))
  return set.filter(g => open(g.text))
}

/** What somebody typed in, in a night with input. */
export function typed(check: Check): string[] {
  const rows = rowsOf(check.setup ?? '')
  return rows[0] === '# Scripted input' ? rows.slice(1).filter(r => r.startsWith('"')).map(r => JSON.parse(r) as string) : []
}
