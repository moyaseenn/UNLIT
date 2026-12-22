/**
 * Somebody guessed what a line makes, and it makes something else. Where one can see how a person gets to that guess, Glim says it: the name instead of
 * what is in it, the sum instead of what comes out, the value from before. A reason is only given when it leads to exactly what was typed, so it is
 * never a guess about anybody. Everything else shows by itself when the line runs.
 */
import { read } from './alike'
import { literal } from './given'
import { shown } from './shown'

export interface Line {
  /** the line itself */
  code: string
  /** what it really makes, the way the machine writes it */
  truth: string
  /** does it go up on the sign? */
  up: boolean
  /** what is in the lanterns while it runs, the way the machine writes it */
  held: ReadonlyMap<string, string>
  /** what the name on its left had in it before */
  was?: string
}

type V = number | string
/** a line that asks something */
const ASKS = /[=!<>]=|<|>|\b(?:in|or|and|not)\b/
/** What stands between brackets or quotes is one piece. */
function parts(code: string): string[] {
  const out = ['']
  let depth = 0, quote = ''
  for (const c of code) {
    if (quote) { if (c === quote) quote = '' } else if (c === '"' || c === "'") quote = c
    else if ('([{'.includes(c)) depth++
    else if (')]}'.includes(c)) depth--
    else if (c === ',' && !depth) { out.push(''); continue }
    out[out.length - 1] += c
  }
  return out.map(p => p.trim()).filter(p => p && !/^[a-z]+\s*=(?!=)/.test(p))
}
const text = (code: string): string | undefined => /^f?(["'])((?:\\.|(?!\1).)*)\1$/.exec(code)?.[2]
const value = (r: string | undefined): V | undefined => { const v = r === undefined ? null : literal(r); return v?.t === 'int' || v?.t === 'float' ? Number(v.r) : text(v?.r ?? '') }

/** A sum in small: names, numbers, writing, and the signs. `flat` takes the signs from left to right, the way one reads. Anything else is nothing. */
export function work(code: string, held: ReadonlyMap<string, string>, flat = false): V | undefined {
  const all = code.match(/\d+(?:\.\d+)?|"[^"]*"|'[^']*'|[A-Za-z_]\w*|\/\/|[-+*/%()]|\S/g) ?? []
  let i = 0
  const one = (): V | undefined => {
    const t = all[i++]
    if (t === undefined) return undefined
    if (t === '(') { const v = sum(0); return all[i++] === ')' ? v : undefined }
    if (t === '-') { const v = one(); return typeof v === 'number' ? -v : undefined }
    return /^\d/.test(t) ? Number(t) : /^["']/.test(t) ? t.slice(1, -1) : /^\w/.test(t) && all[i] !== '(' ? value(held.get(t)) : undefined
  }
  const weigh = (t: string | undefined): number => (t === '+' || t === '-' ? 1 : t !== undefined && /^(?:\*|\/|\/\/|%)$/.test(t) ? (flat ? 1 : 2) : 0)
  const sum = (least: number): V | undefined => {
    let a = one()
    for (let w = weigh(all[i]); w > least; w = weigh(all[i])) {
      const sign = all[i++]!, b = sum(w)
      if (a === undefined || b === undefined) return undefined
      if (typeof a === 'string' || typeof b === 'string') { if (sign !== '+' || typeof a !== typeof b) return undefined; a = `${a}${b}`; continue }
      a = sign === '+' ? a + b : sign === '-' ? a - b : sign === '*' ? a * b : sign === '/' ? a / b : sign === '//' ? Math.floor(a / b) : ((a % b) + b) % b
    }
    return a
  }
  const v = sum(0)
  return i === all.length ? v : undefined
}

export function whyNot(typed: string, l: Line): string | undefined {
  const is = (v: V | undefined): boolean => v !== undefined && String(v) !== '' && read(typed, String(v), { up: true }) !== null
  const inside = /^\s*print\s*\((.*)\)\s*$/.exec(l.code)?.[1], right = inside ?? /^\s*return\s+(.+)$/.exec(l.code)?.[1] ?? /^\s*[\w.]+\s*(?:[-+*/%]|\/\/)?=(?!=)\s*(.+)$/.exec(l.code)?.[1]
  const goes = l.up ? 'goes up' : /^\s*return\b/.test(l.code) ? 'comes back' : 'goes in'
  if (right) {
    const list = inside === undefined ? [right] : parts(inside), raw = list.map(p => text(p) ?? p), quoted = list.length === 1 ? text(list[0]!) : undefined
    if (quoted !== undefined && l.held.has(quoted) && is(value(l.held.get(quoted)))) return `It says \`"${quoted}"\`, with quotes. So I say the word, not what hangs there.`
    for (const r of new Set([raw.join(' '), ...raw.filter((_, i) => text(list[i]!) === undefined)])) {
      if (!is(r) || read(r, l.truth, { up: true })) continue
      const name = raw.find((p, i) => text(list[i]!) === undefined && /^[A-Za-z_][\w.]*$/.test(p) && (r === p || r.includes(' ')))
      if (list.some(p => text(p) === undefined && ASKS.test(p))) return `That is the question. Its answer ${goes}, \`True\` or \`False\`.`
      return list.some(p => text(p) === undefined && /[-+*/%([]/.test(p)) ? `I work that out first. What comes out ${goes}.` : name ? `\`${name}\` is only the name. What hangs there ${goes}.` : undefined
    }
    // a text with names between braces
    for (const [n, r] of l.held) if (l.truth.includes(String(value(r) ?? '\n')) && is(l.truth.replace(String(value(r)), n))) return `\`${n}\` is only the name. What hangs there ${goes}.`
    for (const p of list) {
      // `len(bugs)`: under the last of three things there is a 2
      const many = /^len\(/.test(p) && list.length === 1 ? Number(l.truth) : 0
      if (many > 0 && is(many - 1)) return many === 1 ? 'There is 1. It hangs at number 0, because the places start at 0.' : `There are ${many}. The last one is number ${many - 1}, because the places start at 0.`
      const [, a = '', sign = '', b = ''] = /^([\w."']+)\s*(\/\/|[-+*/%]|==)\s*([\w."']+)$/.exec(p) ?? [], x = work(a, l.held), y = work(b, l.held)
      const alone = (v: V | undefined): boolean => is(v) || (list.length > 1 && v !== undefined && is([...raw.slice(0, list.indexOf(p)), v].join(' ')))
      if (sign === '+' && typeof x === 'string' && typeof y === 'string' && /^-?\d+$/.test(x) && /^-?\d+$/.test(y) && alone(Number(x) + Number(y))) return 'Both are writing, with quotes. So I put one behind the other.'
      if (sign === '+' && typeof x === 'number' && typeof y === 'number' && alone(`${x}${y}`)) return 'Both are numbers. So I add them up.'
      if (typeof x === 'number' && typeof y === 'number' && y) {
        if (sign === '//' && alone(((x % y) + y) % y)) return 'That is what is left over. `//` says how many times it fits in.'
        if (sign === '%' && alone(Math.floor(x / y))) return 'That is how many times it fits in. `%` says what is left over.'
        if (sign === '/' && !Number.isInteger(x / y) && (alone(Math.floor(x / y)) || alone(Math.round(x / y)))) return '`/` keeps the part behind the point as well.'
      }
      if (sign === '==' && typeof x === 'string' && typeof y === 'string' && x !== y && x.toLowerCase() === y.toLowerCase() && is('True')) return 'A big letter and a small one are not the same to me.'
      if (/\bor\b/.test(p) && l.truth === 'True' && is('False')) return 'One of them is a yes. For `or` that is enough.'
      if (/\band\b/.test(p) && l.truth === 'False' && is('True')) return 'One of them is a no. `and` wants two times yes.'
      if (/ in /.test(p) && !/\bnot\b/.test(p) && /^(?:True|False)$/.test(l.truth) && is(l.truth === 'True' ? 'False' : 'True')) return l.truth === 'True' ? 'I look at every one of them, and it is there.' : 'I look at every one of them, and it is not there.'
      if (/!=/.test(p) && /^(?:True|False)$/.test(l.truth) && is(l.truth === 'True' ? 'False' : 'True')) return `\`!=\` asks if they are different, and they are${l.truth === 'True' ? '' : ' not'}.`
      // only one half of it: the whole thing with the numbers in it
      if (sign && sign !== '==' && x !== undefined && y !== undefined && [a, b].some(t => /^["'\d]/.test(t) && alone(work(t, l.held)))) {
        const own = (t: string): string => shown(l.held.get(t) ?? t), name = [a, b].find(t => l.held.has(t))
        return typeof x === 'string' ? `I put both together, \`${own(a)}\` and \`${own(b)}\`.` : `The whole sum is \`${own(a)} ${sign} ${own(b)}\`${name ? `, because \`${name}\` is \`${own(name)}\`` : ''}.`
      }
      const flat = work(p, l.held, true)
      if (flat !== undefined && flat !== work(p, l.held) && alone(flat)) return '`*` and `/` go first, and then `+` and `-`.'
      const [, row = '', place = ''] = /^(\w+)\[(\d+)\]$/.exec(p) ?? [], all = literal(l.held.get(row) ?? ''), letters = value(l.held.get(row))
      if (Number(place) > 0 && is(all?.xs ? value(all.xs[Number(place) - 1]?.r) : typeof letters === 'string' ? letters[Number(place) - 1] : undefined) || /\.(?:index|find)\(/.test(p) && /^\d+$/.test(l.truth.trim()) && is(Number(l.truth) + 1)) return 'I count the places from 0. So the first one is 0.'
    }
  }
  if (l.was !== undefined && read(typed, l.was)) return 'That was in there before this line.'
  const row = /^\s*[[({]/.test(l.truth) && !l.up ? literal(l.truth) : null
  if (row?.xs && row.xs.length > 1 && row.xs.some(v => read(typed, v.r))) return 'That one goes in. What was in there stays in there.'
  if (l.up && ` ${shown(l.truth)} `.toLowerCase().includes(` ${typed.trim().replace(/["']/g, '').toLowerCase()} `)) return 'That is one part of it. The rest of the line goes up as well.'
  // the value of one name in the line, before the line did anything with it
  const names = ((right ?? '').match(/"[^"]*"|'[^']*'|[A-Za-z_]\w*/g) ?? []).filter(n => /^\w/.test(n) && l.held.has(n))
  const name = names.find(n => is(value(l.held.get(n))) || read(typed, l.held.get(n)!) !== null)
  if (name && right?.trim() !== name) return `That is what is in \`${name}\`. The line does something with it first.`
  // a name instead of what comes out
  const said = typed.trim()
  if (!l.up && said === /^\s*([\w.]+)\s*(?:[-+*/%]|\/\/)?=(?!=)/.exec(l.code)?.[1]) return `\`${said}\` is the name. I am asking what is in it.`
  if (/^len\(/.test(right ?? '') && !names.includes(said) && !/^-?\d/.test(said)) return `\`len\` only says how many there are. So a number ${goes}.`
  if (names.includes(said)) return ASKS.test(right!) && /^(?:True|False)$/.test(l.truth) ? `\`${said}\` is only one part of the question. Its answer ${goes}, \`True\` or \`False\`.` : `\`${said}\` is only a name in this line. The line does something with it.`
  return undefined
}
