/**
 * What the town hands to a program: `crates = [3, 7, 2]`. The night board shows
 * these before anything runs, so the plain values in a check's setup are read
 * here. Anything that isn't a plain value (a helper function, an import) is
 * left for the engine and simply isn't shown.
 */
import type { Check, Lang, Val } from '../engine/types'

const WORD = /[A-Za-z_]\w*/y
const NUMBER = /-?(?:\d[\d_]*\.?\d*(?:[eE][-+]?\d+)?|\.\d+)/y

class Reader {
  at = 0
  readonly s: string
  /** names that may stand in for their value, and the ones that did */
  readonly names: ReadonlyMap<string, Val>
  readonly used: string[] = []
  constructor(s: string, names: ReadonlyMap<string, Val> = new Map()) {
    this.s = s
    this.names = names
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
    const held = word ? this.names.get(word) : undefined
    if (held) this.used.push(word!)
    return held ?? null
  }
}

const spell = (s: string): string => (s.includes("'") && !s.includes('"') ? `"${s}"` : `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`)
const tidy = (n: string): string => {
  const v = Number(n)
  return Number.isInteger(v) ? v.toFixed(1) : String(v)
}
const row = (t: 'list' | 'tuple' | 'set', xs: Val[], a: string, b: string): Val => ({ t, r: `${a}${xs.map(x => x.r).join(', ')}${b}`, xs: xs.slice(0, 16), n: xs.length })

/** One plain value, or null when it is anything more than that. */
export function literal(code: string): Val | null {
  const r = new Reader(code)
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
  for (let i = 0; i < lines.length; i++) {
    const m = /^([A-Za-z_]\w*)\s*=\s*(?!=)(.*)$/.exec(lines[i]!)
    if (!m) continue
    // A long list may be written over several lines.
    let text = m[2]!
    let v = literal(text.trim())
    for (let k = i + 1; !v && k < lines.length && k < i + 14 && /^[\s\])}]/.test(lines[k]!); k++) {
      text += `\n${lines[k]}`
      v = literal(text.trim())
      if (v) i = k
    }
    if (v) out.set(m[1]!, v)
  }
  return out
}

/** `fare(6, 3)` as a question: who is asked, and with which plain values. In Java the town prints what comes back. */
export function askedOf(call: string | undefined, lang: Lang = 'python', names?: ReadonlyMap<string, Val>): { fn: string; args: Val[] | null; text: string; used: string[] } | null {
  const text = (lang === 'java' ? call?.trim().replace(/^System\.out\.println\((.*)\);$/, '$1') : call?.trim()) ?? ''
  const m = /^([A-Za-z_]\w*)\(([\s\S]*)\)$/.exec(text)
  if (!m) return null
  const r = new Reader(`[${m[2]}]`, names)
  const inside = r.value()
  r.space()
  const all = r.at === r.s.length && inside?.xs && inside.n === inside.xs.length ? inside.xs : null
  return { fn: m[1]!, args: all, text, used: all ? r.used : [] }
}

/** The names a function gives to what it is asked with, from its first line. In Java each one has its kind in front. */
export function namesOf(code: string, fn: string): string[] {
  const m = new RegExp(`^def\\s+${fn}\\s*\\(([^)]*)\\)`, 'm').exec(code)
  const java = m ? null : new RegExp(`^\\s*(?:\\w+\\s+)*[\\w<>\\[\\]]+\\s+${fn}\\s*\\(([^)]*)\\)\\s*\\{`, 'm').exec(code)
  const each = java ? java[1]!.split(',').map(p => p.trim().split(/\s+/).pop()!) : m ? m[1]!.split(',').map(p => p.split(/[:=]/)[0]!.trim()) : []
  return each.filter(p => /^[A-Za-z_]\w*$/.test(p))
}
