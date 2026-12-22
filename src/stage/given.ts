/**
 * What the town hands to a program: `crates = [3, 7, 2]`. The night board shows
 * these before anything runs, so the plain values in a check's setup are read
 * here. Things made on the spot (`Half("B", 12)`) and small functions the night
 * brings along can be read too, once `knownIn` has looked at the program they
 * come from. Whatever else there is (an import, a sum) is left for the engine
 * and simply isn't shown.
 */
import type { Check, Lang, Val } from '../engine/types'

const WORD = /[A-Za-z_]\w*/y
const NUMBER = /-?(?:\d[\d_]*\.?\d*(?:[eE][-+]?\d+)?|\.\d+)/y

/** A class: what its parentheses take, and which of its fields holds what. */
interface Made { takes: string[]; usual: Map<string, Val>; fields: [name: string, from: string | Val][] }

/** What a program and its night have words for, beside plain values. */
export interface Known { values: Map<string, Val>; classes: Map<string, Made> }

class Reader {
  at = 0
  readonly s: string
  readonly known: Known | undefined
  constructor(s: string, known?: Known) {
    this.s = s
    this.known = known
  }

  /** `Half("B", 12)`, after the name: a thing with its fields filled in. */
  made(cls: string, how: Made): Val | null {
    const args = this.many(')')
    if (!args || args.length > how.takes.length) return null
    const got = new Map<string, Val>(how.usual)
    args.forEach((v, i) => got.set(how.takes[i]!, v))
    if (how.takes.some(t => !got.has(t))) return null
    const kv = how.fields.flatMap(([n, from]): [string, Val][] => {
      const v = typeof from === 'string' ? got.get(from) : from
      return v ? [[n, v]] : []
    })
    return { t: 'obj', r: `<${cls} object>`, cls, kv }
  }

  space(): void {
    while (/\s/.test(this.s[this.at] ?? '')) this.at++
  }

  eat(c: string): boolean {
    this.space()
    if (!this.s.startsWith(c, this.at)) return false
    this.at += c.length
    return true
  }

  match(r: RegExp): string | null {
    this.space()
    r.lastIndex = this.at
    const m = r.exec(this.s)
    if (!m) return null
    this.at += m[0].length
    return m[0]
  }

  text(): Val | null {
    this.space()
    const q = this.s[this.at]
    if (q !== '"' && q !== "'") return null
    let out = ''
    for (let i = this.at + 1; i < this.s.length; i++) {
      const c = this.s[i]!
      if (c === q) {
        this.at = i + 1
        return { t: 'str', r: spell(out) }
      }
      if (c === '\\') {
        const n = this.s[++i] ?? ''
        out += n === 'n' ? '\n' : n === 't' ? '\t' : n
      } else out += c
    }
    return null
  }

  many(close: string): Val[] | null {
    const xs: Val[] = []
    while (!this.eat(close)) {
      const v = this.value()
      if (!v) return null
      xs.push(v)
      if (!this.eat(',')) {
        if (!this.eat(close)) return null
        break
      }
    }
    return xs
  }

  value(): Val | null {
    const text = this.text()
    if (text) return text
    const number = this.match(NUMBER)
    if (number) {
      const float = /[.eE]/.test(number)
      return { t: float ? 'float' : 'int', r: float ? tidy(number) : number.replace(/_/g, '') }
    }
    if (this.eat('[')) {
      const xs = this.many(']')
      return xs && row('list', xs, '[', ']')
    }
    if (this.eat('(')) {
      const xs = this.many(')')
      return xs && row('tuple', xs, '(', xs.length === 1 ? ',)' : ')')
    }
    if (this.eat('{')) {
      const start = this.at
      const kv: [string, Val][] = []
      while (!this.eat('}')) {
        const k = this.value()
        if (!k || !this.eat(':')) {
          this.at = start
          const xs = this.many('}')
          return xs && row('set', xs, '{', '}')
        }
        const v = this.value()
        if (!v) return null
        kv.push([k.r, v])
        if (!this.eat(',')) {
          if (!this.eat('}')) return null
          break
        }
      }
      return { t: 'dict', r: `{${kv.map(([k, v]) => `${k}: ${v.r}`).join(', ')}}`, kv: kv.slice(0, 12), n: kv.length }
    }
    const word = this.match(WORD)
    if (word === 'True' || word === 'False') return { t: 'bool', r: word }
    if (word === 'None') return { t: 'none', r: 'None' }
    if (word === 'set' && this.eat('()')) return { t: 'set', r: 'set()', xs: [], n: 0 }
    const how = word ? this.known?.classes.get(word) : undefined
    if (how && this.eat('(')) return this.made(word!, how)
    return (word && this.known?.values.get(word)) || null
  }
}

const spell = (s: string): string => (s.includes("'") && !s.includes('"') ? `"${s}"` : `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`)
const tidy = (n: string): string => {
  const v = Number(n)
  return Number.isInteger(v) ? v.toFixed(1) : String(v)
}
const row = (t: 'list' | 'tuple' | 'set', xs: Val[], a: string, b: string): Val => ({ t, r: `${a}${xs.map(x => x.r).join(', ')}${b}`, xs: xs.slice(0, 16), n: xs.length })

/** One plain value, or null when it is anything more than that. */
export function literal(code: string, known?: Known): Val | null {
  const r = new Reader(code, known)
  const v = r.value()
  r.space()
  return v && r.at === code.length ? v : null
}

/** `int[] loads = {3, 7};` and its like: the kind, the name and the value. */
const DECLARED = /^\s*(?:final\s+)?([A-Za-z_][\w.]*(?:<[\w<>, ]*>)?(?:\[\])*)\s+([A-Za-z_]\w*)\s*=\s*(.+?);\s*$/

/** One plain value the way Java writes it. A row stands in braces there, and what a Scanner is given is a line of text. */
function javaValue(kind: string, text: string): Val | null {
  const inside = /^new (?:String|Scanner)\(("(?:[^"\\]|\\.)*")\)$/.exec(text)?.[1] ?? text
  if (inside === 'true' || inside === 'false') return { t: 'bool', r: inside }
  if (inside === 'null') return { t: 'none', r: 'null' }
  if (/^'(?:[^'\\]|\\.)'$/.test(inside)) return { t: 'str', r: inside }
  if (kind.endsWith('[]')) return literal(inside.replace(/^new \w+(?:\[\])+\s*/, '').replace(/"(?:[^"\\]|\\.)*"|[{}]/g, m => (m === '{' ? '[' : m === '}' ? ']' : m)))
  const v = literal(inside.replace(/^(-?[\d_]+)L$/, '$1'))
  if (v?.t === 'str') return { ...v, r: JSON.stringify(plainText(inside)) }
  return v && kind === 'double' && v.t === 'int' ? { t: 'float', r: `${v.r}.0` } : v
}
const plainText = (quoted: string): string => {
  try {
    return JSON.parse(quoted) as string
  } catch {
    return quoted.slice(1, -1)
  }
}

const DEF = /^( *)def (\w+)\(([^)]*)\):\s*$/
/** The names between the parentheses, and the usual values some of them have. */
function takenBy(inside: string): { names: string[]; usual: Map<string, Val> } {
  const usual = new Map<string, Val>()
  const names = inside.split(',').map(p => {
    const [n = '', v] = p.split('=')
    const plain = v === undefined ? null : literal(v.trim())
    if (plain) usual.set(n.trim(), plain)
    return n.replace(/:.*$/, '').trim()
  })
  return { names: names.filter(n => /^[A-Za-z_]\w*$/.test(n)), usual }
}

/** Reads the classes and the functions of a program, so that a night made of them can be hung up. */
export function knownIn(code: string): Known {
  const known: Known = { values: new Map(), classes: new Map() }
  const lines = code.split('\n')
  let cls = ''
  lines.forEach((line, i) => {
    const top = /^class (\w+)/.exec(line)
    if (top) known.classes.set((cls = top[1]!), { takes: [], usual: new Map(), fields: [] })
    else if (/^\S/.test(line)) cls = ''
    const def = DEF.exec(line)
    if (!def) return
    const { names, usual } = takenBy(def[3]!)
    const body: string[] = []
    for (let k = i + 1; k < lines.length && (!lines[k]!.trim() || /^ */.exec(lines[k]!)![0].length > def[1]!.length); k++) if (lines[k]!.trim()) body.push(lines[k]!.trim())
    if (!cls) {
      const does = body.length === 1 ? /^return (.+)$/.exec(body[0]!)?.[1] : undefined
      known.values.set(def[2]!, { t: 'fn', r: `<function ${def[2]}>`, ...(does ? { does } : {}) })
    } else if (def[2] === '__init__') {
      const takes = names.slice(1)
      const fields = body.flatMap((l): Made['fields'] => {
        const m = /^self\.(\w+) = (.+)$/.exec(l)
        const from = m && (takes.includes(m[2]!) ? m[2]! : literal(m[2]!))
        return from ? [[m![1]!, from]] : []
      })
      // What it does more with than putting it away hangs there as it was handed over.
      for (const t of takes) if (!fields.some(([, from]) => from === t)) fields.push([t, t])
      known.classes.set(cls, { takes, usual, fields })
    }
  })
  return known
}

/** Names given before the program runs, in order. Values that share one line (`a = b = 3`) are rare enough to skip. */
export function givenNames(check: Check | undefined, lang: Lang = 'python'): Map<string, Val> {
  const out = new Map<string, Val>()
  if (lang === 'java') {
    for (const line of (check?.setup ?? '').split('\n')) {
      const m = DECLARED.exec(line)
      const v = m && javaValue(m[1]!, m[3]!)
      if (v) out.set(m![2]!, v)
    }
    return out
  }
  const lines = (check?.setup ?? '').split('\n')
  const own = knownIn(check?.setup ?? '')
  for (let i = 0; i < lines.length; i++) {
    const m = /^([A-Za-z_]\w*)\s*=\s*(?!=)(.*)$/.exec(lines[i]!)
    if (!m) continue
    // A long list may be written over several lines.
    let text = m[2]!
    let v = literal(text.trim(), own)
    for (let k = i + 1; !v && k < lines.length && k < i + 14 && /^[\s\])}]/.test(lines[k]!); k++) {
      text += `\n${lines[k]}`
      v = literal(text.trim(), own)
      if (v) i = k
    }
    if (v) out.set(m[1]!, v)
  }
  return out
}

/** A text with `{name}` in it, as it looks tonight. */
export const tonight = (text: string, held: Map<string, Val>): string =>
  text.replace(/\{(\w+)\}/g, (all, n: string) => { const v = held.get(n); return !v ? all : v.t === 'str' ? v.r.slice(1, -1).replace(/\\(.)/g, (_, c: string) => (c === 'n' ? '\n' : c)) : v.r })

/** A question to the program: who is asked, the names it uses for what it gets, and the values. */
export interface Asked {
  fn: string
  /** null when one of the values can't be read off the page */
  args: Val[] | null
  /** the names from the first line of `fn`, as far as they are known */
  names: string[]
  /** for the board, `fare(6, 3)` or `self == other` */
  text: string
  /** names of the night that were handed over, and hang under the program's own names now */
  used: string[]
}

/** What the machine really calls when somebody writes `a == b`, `len(a)` or `x in a`, and in which order the two sides go in. */
const SIGNS: [RegExp, fn: string, turned?: true][] = [
  [/^([\s\S]+?) == ([\s\S]+)$/, '__eq__'],
  [/^([\s\S]+?) < ([\s\S]+)$/, '__lt__'],
  [/^([\s\S]+?) \+ ([\s\S]+)$/, '__add__'],
  [/^([\s\S]+?) in ([\s\S]+)$/, '__contains__', true],
  [/^len\(([\s\S]+)\)$/, '__len__'],
  [/^str\(([\s\S]+)\)$/, '__str__'],
  [/^repr\(([\s\S]+)\)$/, '__repr__'],
]

const CALL = /^([A-Za-z_]\w*)\(([\s\S]*)\)$/
const defines = (code: string, fn: string): boolean => new RegExp(`^def ${fn}\\(`, 'm').test(code)

/**
 * What the town asks of a program, with its values. `code` is the program that
 * answers and `setup` what the night brings along, so that things made on the
 * spot and functions that are handed over can be hung up as well. In Java the
 * town prints what comes back.
 */
export function askedOf(call: string | undefined, lang: Lang = 'python', code = '', setup = ''): Asked | null {
  const text = (lang === 'java' ? call?.trim().replace(/^System\.out\.println\((.*)\);$/, '$1') : call?.trim()) ?? ''
  const known = lang === 'java' ? undefined : knownIn(`${setup}\n${code}`)
  for (const [n, v] of known ? givenNames({ setup }) : []) known!.values.set(n, v)
  if (known) {
    for (const [sign, fn, turned] of SIGNS) {
      const m = sign.exec(text)
      const names = m ? namesOf(code, fn) : []
      if (!m || !names.length) continue
      const sides = m.slice(1).map(x => literal(x, known))
      if (sides.some(v => !v) || !sides.some(v => v!.t === 'obj')) continue
      const args = (turned ? sides.reverse() : sides) as Val[]
      const [a = '', b = ''] = names
      const told = fn === '__contains__' ? `${b} in ${a}` : args.length === 2 ? text.replace(m[1]!, a).replace(m[2]!, b) : text.replace(m[1]!, a)
      return { fn, args, names, text: told, used: [] }
    }
  }
  let m = CALL.exec(text)
  // The night reads the answer with a helper of its own: `cars(couple(...))`. What it asks is the inner one.
  for (let inner = m && CALL.exec(m[2]!); m && inner && !defines(code, m[1]!) && defines(setup, m[1]!) && defines(code, inner[1]!); inner = CALL.exec(m[2]!)) m = inner
  if (!m) return null
  const inside = literal(`[${m[2]}]`, known)
  const own = namesOf(code, m[1]!)
  const used = [...givenNames({ setup }, lang).keys()].filter(n => m[2]!.split(',').some(p => p.trim() === n))
  return { fn: m[1]!, args: inside?.xs && inside.n === inside.xs.length ? inside.xs : null, names: own.length ? own : namesOf(setup, m[1]!), text: m[0], used }
}

/** The names a function gives to what it is asked with, from its first line. In Java each one has its kind in front. */
export function namesOf(code: string, fn: string): string[] {
  const m = new RegExp(`^${fn.startsWith('__') ? ' +' : ''}def\\s+${fn}\\s*\\(([^)]*)\\)`, 'm').exec(code)
  const java = m ? null : new RegExp(`^\\s*(?:\\w+\\s+)*[\\w<>\\[\\]]+\\s+${fn}\\s*\\(([^)]*)\\)\\s*\\{`, 'm').exec(code)
  const each = java ? java[1]!.split(',').map(p => p.trim().split(/\s+/).pop()!) : m ? m[1]!.split(',').map(p => p.split(/[:=]/)[0]!.trim()) : []
  return each.filter(p => /^[A-Za-z_]\w*$/.test(p))
}
