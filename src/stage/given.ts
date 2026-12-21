/**
 * What the town hands to a program: `crates = [3, 7, 2]`. The night board shows
 * these before anything runs, so the plain values in a check's setup are read
 * here. Anything that isn't a plain value (a helper function, an import) is
 * left for the engine and simply isn't shown.
 */
import type { Check, Val } from '../engine/types'

const WORD = /[A-Za-z_]\w*/y
const NUMBER = /-?(?:\d[\d_]*\.?\d*(?:[eE][-+]?\d+)?|\.\d+)/y

class Reader {
  at = 0
  constructor(readonly s: string) {}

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
    return null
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

/** Names given before the program runs, in order. Values that share one line (`a = b = 3`) are rare enough to skip. */
export function givenNames(check: Check | undefined): Map<string, Val> {
  const out = new Map<string, Val>()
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

/** `fare(6, 3)` as a question: who is asked, and with which plain values. */
export function askedOf(call: string | undefined): { fn: string; args: Val[] | null } | null {
  const m = /^([A-Za-z_]\w*)\(([\s\S]*)\)$/.exec(call?.trim() ?? '')
  if (!m) return null
  const inside = literal(`[${m[2]}]`)
  return { fn: m[1]!, args: inside?.xs && inside.n === inside.xs.length ? inside.xs : null }
}

/** The names a function gives to what it is asked with, from its first line. */
export function namesOf(code: string, fn: string): string[] {
  const m = new RegExp(`^def\\s+${fn}\\s*\\(([^)]*)\\)`, 'm').exec(code)
  return m ? m[1]!.split(',').map(p => p.split(/[:=]/)[0]!.trim()).filter(p => /^[A-Za-z_]\w*$/.test(p)) : []
}
