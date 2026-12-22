/**
 * The mistakes a real beginner makes, made on purpose in a right answer: quotes, colon, brackets,
 * capital letters, one = for two, pushed in or not, one too many, one line forgotten.
 */

/** What a line is made of, with where each piece begins. Texts and notes stay whole. */
const PIECES = /("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(#[^\n]*)|([A-Za-z_]\w*)|(\d+(?:\.\d+)?)|(==|!=|<=|>=|\+=|-=|\/\/|\*\*|[^\s\w])/g
interface Piece { at: number; text: string; kind: 'text' | 'note' | 'word' | 'number' | 'sign' }
const pieces = (code: string): Piece[] => [...code.matchAll(PIECES)].map(m => ({ at: m.index, text: m[0], kind: m[1] ? 'text' : m[2] ? 'note' : m[3] ? 'word' : m[4] ? 'number' : 'sign' }))
const RESERVED = new Set('False None True and as break class continue def del elif else except finally for from global if import in is lambda not or pass raise return try while with print len range int str float input type list dict set open sum max min sorted round abs'.split(' '))

export interface Mistake { name: string; code: string }

export function mistakes(code: string): Mistake[] {
  const out: Mistake[] = [], rows = code.split('\n'), all = pieces(code)
  const put = (name: string, at: number, old: string, now: string): void => void out.push({ name, code: code.slice(0, at) + now + code.slice(at + old.length) })
  const first = (test: (p: Piece, i: number) => boolean): [Piece, number] | undefined => { const i = all.findIndex(test); return i < 0 ? undefined : [all[i]!, i] }
  const depth = (r: string): number => r.length - r.trimStart().length

  // quotes
  const texts = all.filter(p => p.kind === 'text')
  for (const [k, t] of [texts[0], texts.at(-1)].entries()) if (t && (!k || t !== texts[0])) {
    put(k ? 'no quotes around the last text' : 'no quotes', t.at, t.text, t.text.slice(1, -1))
    if (!k) put('the second quote forgotten', t.at, t.text, t.text.slice(0, -1))
  }
  // a name in quotes
  const shown = first((p, i) => p.kind === 'word' && !RESERVED.has(p.text) && all[i - 1]?.text === '(' && all[i - 2]?.text === 'print'); if (shown) put('a name in quotes', shown[0].at, shown[0].text, `"${shown[0].text}"`)
  // the colon
  const colon = rows.findIndex(r => /^\s*(if|elif|else|for|while|def|class|try|with)\b.*:\s*$/.test(r)); if (colon >= 0) out.push({ name: 'no colon', code: rows.map((r, i) => (i === colon ? r.replace(/:\s*$/, '') : r)).join('\n') })
  // brackets
  const close = code.search(/\)(?=[^)\n]*(\n|$))/); if (close >= 0) put('the last parenthesis forgotten', close, ')', '')
  const square = all.find(p => p.text === ']'); if (square) put('the square bracket forgotten', square.at, ']', '')
  const call = first((p, i) => p.text === '[' && all[i - 1]?.kind === 'word' && !RESERVED.has(all[i - 1]!.text)); if (call) { const end = code.indexOf(']', call[0].at); if (end > 0) out.push({ name: 'parentheses for square brackets', code: `${code.slice(0, call[0].at)}(${code.slice(call[0].at + 1, end)})${code.slice(end + 1)}` }) }
  // capital letters
  const print = all.find(p => p.text === 'print'); if (print) put('a capital P', print.at, 'print', 'Print')
  const truth = all.find(p => p.text === 'True' || p.text === 'False'); if (truth) put('true with a small letter', truth.at, truth.text, truth.text.toLowerCase())
  const own = all.filter(p => p.kind === 'word' && !RESERVED.has(p.text) && code[p.at - 1] !== '.'), name = own.at(-1)
  if (name) { put('a capital letter in a name', name.at, name.text, name.text[0]!.toUpperCase() + name.text.slice(1)); if (name.text.length > 3) put('a letter forgotten in a name', name.at, name.text, name.text.slice(0, -1)) }
  // one = for two, and the other way round
  const same = all.find(p => p.text === '=='); if (same) put('one = for two', same.at, '==', '=')
  const store = all.find(p => p.text === '='); if (store) put('two = for one', store.at, '=', '==')
  // more, less, as much
  for (const [a, b] of [['<', '<='], ['<=', '<'], ['>', '>='], ['>=', '>'], ['==', '!='], ['and', 'or'], ['or', 'and'], ['+', '-'], ['-', '+'], ['*', '+'], ['//', '/'], ['/', '//']] as const) { const p = all.find(q => q.text === a); if (p) put(`${b} for ${a}`, p.at, a, b) }
  // one too many, one too few
  const numbers = all.filter(p => p.kind === 'number').slice(0, 3)
  for (const n of numbers) { put(`${Number(n.text) + 1} for ${n.text}`, n.at, n.text, String(Number(n.text) + 1)); if (Number(n.text) > 0) put(`${Number(n.text) - 1} for ${n.text}`, n.at, n.text, String(Number(n.text) - 1)) }
  const range = /range\(1, (\w+) \+ 1\)/.exec(code); if (range) { put('range to the last one', range.index, range[0], `range(1, ${range[1]})`); put('range from 0', range.index, range[0], `range(${range[1]})`) }
  const plus = /(\w+) \+ (?!1\b)/.exec(code); if (plus) put('a comma for +', plus.index, plus[0], `${plus[1]}, `)
  const comma = /print\((\w+|"[^"]*"), /.exec(code); if (comma) put('+ for a comma', comma.index, comma[0], `print(${comma[1]} + `)
  // pushed in
  const body = rows.findIndex((r, i) => i > 0 && r.trim() && /:\s*$/.test(rows[i - 1]!) && depth(r) > depth(rows[i - 1]!)); if (body > 0) out.push({ name: 'not pushed in', code: rows.map((r, i) => (i === body ? ' '.repeat(depth(rows[i - 1]!)) + r.trimStart() : r)).join('\n') })
  const after = rows.findIndex((r, i) => i > 1 && r.trim() && depth(r) < depth(rows[i - 1]!) && !/^\s*(elif|else|except|finally)\b/.test(r)); if (after > 0) out.push({ name: 'the line after it pushed in too', code: rows.map((r, i) => (i === after ? ' '.repeat(depth(rows[i - 1]!)) + r.trimStart() : r)).join('\n') })
  // print forgotten, return for print
  const says = /print\((.*)\)$/m.exec(code); if (says) out.push({ name: 'print forgotten', code: code.replace(says[0], says[1]!) })
  if (/\breturn\b/.test(code)) { const r = /return (.+)$/m.exec(code); if (r) out.push({ name: 'print for return', code: code.replace(r[0], `print(${r[1]})`) }) }
  // the whole row for one of them
  const loop = /for (\w+) in (\w+):/.exec(code); if (loop) { const rest = code.slice(loop.index + loop[0].length), use = new RegExp(`\\b${loop[1]}\\b`).exec(rest); if (use) { const at = loop.index + loop[0].length + use.index; put('the whole row for one of them', at, loop[1]!, loop[2]!) } }
  // one line forgotten
  if (rows.length > 1) for (const [i, r] of rows.entries()) if (r.trim() && !/:\s*$/.test(r)) out.push({ name: `line ${i + 1} forgotten`, code: rows.filter((_, k) => k !== i).join('\n') })
  const seen = new Set([code]); return out.filter(m => m.code.trim() && !seen.has(m.code) && seen.add(m.code))
}
