/**
 * Reads the part of Python that beginners write into the small tree.
 *
 * It only ever sees programs the real Python has already accepted, so it does
 * not explain mistakes in grammar. Anything it does not know is Beyond.
 */
import { Beyond, type At, type Expr, type FormatPart, type Gen, type Param, type Stmt } from './tree'

type Kind = 'name' | 'num' | 'str' | 'op' | 'line' | 'in' | 'out' | 'end'
interface Tok extends At {
  t: Kind
  s: string
  /** for text: its letters before the quote, and what is between the quotes */
  how?: string
  inside?: string
}

const NAME = /[\p{L}_][\p{L}\p{N}_]*/uy
const NUM = /(?:0[xX][\da-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(?:\d[\d_]*\.?[\d_]*|\.\d[\d_]*)(?:[eE][+-]?\d+)?)/y
const TEXT = /([rRbBfFuU]{0,2})("""|'''|"|')/y
const OP = /\*\*=|\/\/=|>>=|<<=|\.\.\.|\*\*|\/\/|>>|<<|<=|>=|==|!=|->|\+=|-=|\*=|\/=|%=|&=|\|=|\^=|:=|[-+*/%@&|^~<>()[\]{},:.;=]/y
const ESC: Record<string, string> = { n: '\n', t: '\t', r: '\r', '\\': '\\', "'": "'", '"': '"', '0': '\0', a: '\x07', b: '\b', f: '\f', v: '\v', '\n': '' }

function at(re: RegExp, text: string, i: number): RegExpExecArray | null {
  re.lastIndex = i
  return re.exec(text)
}

/** `line` and `col` say where the text begins, for a value that stands inside an f-string */
function tokens(text: string, line = 1, col = 1): Tok[] {
  const out: Tok[] = []
  const margins = [0]
  let i = 0, start = 1 - col, depth = 0, fresh = true
  const add = (t: Kind, s: string, from: number, more?: Partial<Tok>) =>
    out.push({ t, s, line, col: from - start + 1, endLine: line, end: from - start + 1 + s.length, ...more })
  while (i < text.length) {
    if (fresh && !depth) {
      const pad = at(/[ \t\f]*/y, text, i)![0]
      const next = text[i + pad.length]
      if (next === undefined) { i += pad.length; break }
      if (next !== '\n' && next !== '#' && next !== '\r') {
        const width = pad.replace(/\t/g, '        ').length
        i += pad.length
        if (width > margins.at(-1)!) { margins.push(width); add('in', '', i) }
        while (width < margins.at(-1)!) { margins.pop(); add('out', '', i) }
        if (width !== margins.at(-1)) throw new Beyond('indentation')
      } else i += pad.length
      fresh = false
      continue
    }
    const c = text[i]!
    if (c === '\n') {
      if (!depth) {
        if (out.length && !['line', 'in', 'out'].includes(out.at(-1)!.t)) add('line', '', i)
        fresh = true
      }
      i++; line++; start = i
      continue
    }
    if (c === ' ' || c === '\t' || c === '\r' || c === '\f') { i++; continue }
    if (c === '#') { while (i < text.length && text[i] !== '\n') i++; continue }
    if (c === '\\' && text[i + 1] === '\n') { i += 2; line++; start = i; continue }
    let m = at(TEXT, text, i)
    if (m) {
      const from = i, first = line, firstStart = start, mark = m[2]!
      i += m[0].length
      const body = i
      while (i < text.length && !text.startsWith(mark, i)) {
        if (text[i] === '\\') i++
        if (text[i] === '\n') { line++; start = i + 1 }
        i++
      }
      if (i >= text.length) throw new Beyond('open text')
      const inside = text.slice(body, i)
      i += mark.length
      out.push({ t: 'str', s: text.slice(from, i), how: m[1]!.toLowerCase(), inside, line: first, col: from - firstStart + 1, endLine: line, end: i - start + 1 })
      continue
    }
    m = at(NUM, text, i)
    if (m) { add('num', m[0], i); i += m[0].length; continue }
    m = at(NAME, text, i)
    if (m) { add('name', m[0], i); i += m[0].length; continue }
    m = at(OP, text, i)
    if (!m) throw new Beyond('a mark: ' + c)
    if ('([{'.includes(m[0])) depth++
    if (')]}'.includes(m[0])) depth--
    add('op', m[0], i)
    i += m[0].length
  }
  if (out.length && out.at(-1)!.t !== 'line') add('line', '', i)
  while (margins.pop()! > 0) add('out', '', i)
  add('end', '', i)
  return out
}

function unescape(text: string): string {
  return text.replace(/\\(?:x([\da-fA-F]{2})|u([\da-fA-F]{4})|U([\da-fA-F]{8})|([\s\S]))/g, (all, x, u, big, one: string) =>
    x || u || big ? String.fromCodePoint(parseInt(x || u || big, 16)) : ESC[one] ?? all)
}

const WORDS = new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '))
const LEVELS: string[][] = [['|'], ['^'], ['&'], ['<<', '>>'], ['+', '-'], ['*', '/', '//', '%', '@']]
const TESTS = new Set(['<', '>', '==', '>=', '<=', '!=', 'in', 'is'])

class Reader {
  private i = 0
  constructor(private readonly toks: Tok[]) {}

  private get tok(): Tok { return this.toks[this.i]! }
  /** a method, because the type checker would otherwise remember the last answer */
  private at(t: Kind): boolean { return this.tok.t === t }
  private is(s: string): boolean { return this.tok.s === s && (this.tok.t === 'op' || this.tok.t === 'name') }
  private take(s: string): boolean { return this.is(s) ? (this.i++, true) : false }
  private need(s: string): Tok {
    if (!this.is(s)) throw new Beyond(`expected ${s}, saw ${this.tok.s || this.tok.t}`)
    return this.toks[this.i++]!
  }
  private word(): string {
    const t = this.tok
    if (t.t !== 'name' || WORDS.has(t.s)) throw new Beyond('a name')
    this.i++
    return t.s
  }
  /** from a place to the end of the last thing read */
  private to(a: At): At {
    const z = this.toks[this.i - 1]!
    return { line: a.line, col: a.col, endLine: z.endLine, end: z.end }
  }

  program(): Stmt[] {
    const out: Stmt[] = []
    while (!this.at('end')) out.push(...this.statement())
    return out
  }

  private body(): Stmt[] {
    this.need(':')
    if (!this.at('line')) return this.simpleLine()
    if (this.toks[this.i + 1]?.t !== 'in') throw new Beyond('a block')
    this.i += 2
    const out: Stmt[] = []
    while (!this.at('out')) out.push(...this.statement())
    this.i++
    return out
  }

  private simpleLine(): Stmt[] {
    const out = [this.simple()]
    while (this.take(';')) if (!this.at('line')) out.push(this.simple())
    if (!this.at('line')) throw new Beyond('the end of a line')
    this.i++
    return out
  }

  private statement(): Stmt[] {
    const a = this.tok
    if (a.t !== 'name') return this.simpleLine()
    switch (a.s) {
      case 'if': this.i++; return [this.ifs(a, false)]
      case 'while': {
        this.i++
        const test = this.expr(), body = this.body()
        return [{ ...this.head(a), k: 'while', test, body, other: this.take('else') ? this.body() : [] }]
      }
      case 'for': {
        this.i++
        const target = this.targets()
        this.need('in')
        const iter = this.exprs(), body = this.body()
        return [{ ...this.head(a), k: 'for', target, iter, body, other: this.take('else') ? this.body() : [] }]
      }
      case 'def': {
        this.i++
        const name = this.word()
        this.need('(')
        const params = this.params(')', true)
        this.need(')')
        if (this.take('->')) this.expr()
        return [{ ...this.head(a), k: 'def', name, params, body: this.body() }]
      }
      case 'class': {
        this.i++
        const name = this.word(), bases: Expr[] = []
        if (this.take('(')) while (!this.take(')')) { bases.push(this.expr()); if (!this.is(')')) this.need(',') }
        return [{ ...this.head(a), k: 'class', name, bases, body: this.body() }]
      }
      case 'try': return [this.tries(a)]
      case 'with': {
        this.i++
        const x = this.expr(), as = this.take('as') ? this.atom() : undefined
        return [{ ...this.head(a), k: 'with', x, ...(as && { as }), body: this.body() }]
      }
      default:
        if (a.s === 'async') throw new Beyond(a.s)
        return this.simpleLine()
    }
  }

  /** the first line of a block, up to its colon */
  private head(a: At): At { return { line: a.line, col: a.col, endLine: a.line, end: this.toks.find(t => t.line === a.line && t.t === 'line')?.end ?? a.end } }

  private ifs(a: Tok, elif: boolean): Stmt {
    const test = this.expr(), body = this.body(), b = this.tok
    const other = this.take('elif') ? [this.ifs(b, true)] : this.take('else') ? this.body() : []
    return { ...this.head(a), k: 'if', test, body, other, elif }
  }

  private tries(a: Tok): Stmt {
    this.i++
    const body = this.body(), catches = []
    while (this.is('except')) {
      const c = this.tok
      this.i++
      if (this.is('*')) throw new Beyond('except*')
      const x = this.is(':') ? undefined : this.exprs()
      const name = this.take('as') ? this.word() : undefined
      catches.push({ types: x ? x.k === 'items' ? x.xs : [x] : [], ...(name && { name }), body: this.body(), at: this.head(c) })
    }
    const other = this.take('else') ? this.body() : []
    return { ...this.head(a), k: 'try', body, catches, other, last: this.take('finally') ? this.body() : [] }
  }

  private simple(): Stmt {
    const a = this.tok
    const done = (s: object) => ({ ...this.to(a), ...s }) as Stmt
    const over = () => this.at('line') || this.is(';')
    if (a.t === 'name') switch (a.s) {
      case 'pass': case 'break': case 'continue': this.i++; return done({ k: a.s })
      case 'return': case 'raise': {
        this.i++
        const x = over() ? undefined : this.exprs()
        if (this.take('from')) this.expr()
        return done({ k: a.s, ...(x && { x }) })
      }
      case 'global': case 'nonlocal': {
        this.i++
        const names = [this.word()]
        while (this.take(',')) names.push(this.word())
        return done({ k: 'outer', how: a.s, names })
      }
      case 'del': this.i++; { const x = this.targets(); return done({ k: 'del', xs: x.k === 'items' ? x.xs : [x] }) }
      case 'assert': {
        this.i++
        const test = this.expr(), x = this.take(',') ? this.expr() : undefined
        return done({ k: 'assert', test, ...(x && { x }) })
      }
      case 'import': case 'from': {
        this.i++
        const dotted = () => { let s = this.word(); while (this.take('.')) s += '.' + this.word(); return s }
        const from = a.s === 'from' ? dotted() : undefined
        if (from) this.need('import')
        const round = this.take('('), names: [string, string][] = []
        do {
          const name = from ? this.word() : dotted()
          names.push([name, this.take('as') ? this.word() : name])
        } while (this.take(',') && !this.is(')'))
        if (round) this.need(')')
        return done({ k: 'import', ...(from && { from }), names })
      }
      case 'yield': {
        this.i++
        if (this.is('from')) throw new Beyond('yield from')
        const x = over() ? undefined : this.exprs()
        return done({ k: 'give', ...(x && { x }) })
      }
      default:
    }
    const first = this.exprs()
    if (this.take(':')) { // a type note, which Python reads and ignores
      this.expr()
      if (over()) return done({ k: 'pass' })
    }
    if (this.is('=')) {
      const targets = [first]
      let x = first
      while (this.take('=')) { x = this.exprs(); targets.push(x) }
      targets.pop()
      return done({ k: 'set', targets, x })
    }
    const op = /^(\/\/|\*\*|<<|>>|[-+*/%&|^])=$/.exec(this.tok.t === 'op' ? this.tok.s : '')
    if (op) { this.i++; return done({ k: 'aug', target: first, op: op[1], x: this.exprs() }) }
    return done({ k: 'expr', x: first })
  }

  /** names on the left of `in` or `=` */
  private targets(): Expr {
    const a = this.tok, xs = [this.unary()]
    let many = false
    while (this.take(',')) { many = true; if (this.is('in') || this.is('=') || this.at('line')) break; xs.push(this.unary()) }
    return many ? { ...this.to(a), k: 'items', shape: 'tuple', xs } : xs[0]!
  }

  /** one value, or several with commas, which make a tuple */
  private exprs(): Expr {
    const a = this.tok, first = this.starred()
    if (!this.is(',')) return first
    const xs = [first]
    while (this.take(',')) {
      if (this.at('line') || (this.tok.t === 'op' && /^[=)\]}:]$/.test(this.tok.s))) break
      xs.push(this.starred())
    }
    return { ...this.to(a), k: 'items', shape: 'tuple', xs }
  }

  private starred(): Expr {
    const a = this.tok
    return this.take('*') ? { ...this.spread(a) } : this.expr()
  }
  private spread(a: Tok): Expr { const x = this.unary(); return { ...this.to(a), k: 'star', x } }

  private params(close: string, notes: boolean): Param[] {
    const out: Param[] = []
    while (!this.is(close)) {
      if (this.is('**') || this.is('/')) throw new Beyond('a parameter')
      const rest = this.take('*'), name = this.word()
      if (notes && this.take(':')) this.expr()
      const value = this.take('=') ? this.expr() : undefined
      out.push({ name, ...(rest && { rest }), ...(value && { value }) })
      if (!this.is(close)) this.need(',')
    }
    return out
  }

  expr(): Expr {
    const a = this.tok
    if (this.take('lambda')) {
      const params = this.params(':', false)
      this.need(':')
      const body = this.expr()
      return { ...this.to(a), k: 'lambda', params, body }
    }
    const x = this.or()
    if (this.is(':=')) throw new Beyond(':=')
    if (!this.take('if')) return x
    const test = this.or()
    this.need('else')
    const b = this.expr()
    return { ...this.to(a), k: 'cond', test, a: x, b }
  }

  private or(): Expr { return this.joined('or', () => this.joined('and', () => this.not())) }

  private joined(op: 'and' | 'or', next: () => Expr): Expr {
    const a = this.tok, xs = [next()]
    while (this.take(op)) xs.push(next())
    return xs.length === 1 ? xs[0]! : { ...this.to(a), k: 'bool', op, xs }
  }

  private not(): Expr {
    const a = this.tok
    if (!this.take('not')) return this.test()
    const x = this.not()
    return { ...this.to(a), k: 'un', op: 'not', x }
  }

  private test(): Expr {
    const a = this.tok, l = this.level(0), ops: string[] = [], rs: Expr[] = []
    for (;;) {
      let op = this.tok.s
      if (this.tok.t !== 'op' && this.tok.t !== 'name') break
      if (op === 'not' && this.toks[this.i + 1]?.s === 'in') { this.i++; op = 'not in' } else if (!TESTS.has(op)) break
      this.i++
      if (op === 'is' && this.take('not')) op = 'is not'
      ops.push(op)
      rs.push(this.level(0))
    }
    return ops.length ? { ...this.to(a), k: 'cmp', l, ops, rs } : l
  }

  private level(n: number): Expr {
    const ops = LEVELS[n]
    if (!ops) return this.unary()
    const a = this.tok
    let l = this.level(n + 1)
    while (this.tok.t === 'op' && ops.includes(this.tok.s)) {
      const op = this.tok.s
      this.i++
      const r = this.level(n + 1)
      l = { ...this.to(a), k: 'bin', op, l, r }
    }
    return l
  }

  private unary(): Expr {
    const a = this.tok
    if (a.t === 'op' && ['-', '+', '~'].includes(a.s)) {
      this.i++
      const x = this.unary()
      return { ...this.to(a), k: 'un', op: a.s, x }
    }
    const l = this.trailed()
    if (!this.take('**')) return l
    const r = this.unary()
    return { ...this.to(a), k: 'bin', op: '**', l, r }
  }

  private trailed(): Expr {
    const a = this.tok
    let x = this.atom()
    for (;;) {
      if (this.take('.')) { const name = this.word(); x = { ...this.to(a), k: 'attr', x, name } }
      else if (this.take('(')) {
        const args: Expr[] = [], kw: [string, Expr][] = []
        while (!this.is(')')) {
          const b = this.tok
          if (b.t === 'name' && this.toks[this.i + 1]?.s === '=') { this.i += 2; kw.push([b.s, this.expr()]) }
          else if (this.is('**')) throw new Beyond('**')
          else {
            const x = this.starred()
            args.push(this.is('for') ? this.comp(b, 'gen', x) : x)
          }
          if (!this.is(')')) this.need(',')
        }
        this.need(')')
        x = { ...this.to(a), k: 'call', fn: x, args, kw }
      } else if (this.take('[')) {
        const i = this.index()
        this.need(']')
        x = { ...this.to(a), k: 'sub', x, i }
      } else return x
    }
  }

  private index(): Expr {
    const a = this.tok
    const one = (): Expr => {
      const b = this.tok, piece = () => (this.is(':') || this.is(']') || this.is(',') ? undefined : this.expr())
      const from = piece()
      if (!this.take(':')) return from ?? (() => { throw new Beyond('an empty index') })()
      const to = piece(), step = this.take(':') ? piece() : undefined
      return { ...this.to(b), k: 'slice', ...(from && { a: from }), ...(to && { b: to }), ...(step && { c: step }) }
    }
    const xs = [one()]
    if (!this.is(',')) return xs[0]!
    while (this.take(',')) if (!this.is(']')) xs.push(one())
    return { ...this.to(a), k: 'items', shape: 'tuple', xs }
  }

  private comp(a: Tok, shape: 'list' | 'set' | 'dict' | 'gen', x: Expr, val?: Expr): Expr {
    const gens: Gen[] = []
    while (this.take('for')) {
      const target = this.targets()
      this.need('in')
      const iter = this.or(), tests: Expr[] = []
      while (this.take('if')) tests.push(this.or())
      gens.push({ target, iter, tests })
    }
    return { ...this.to(a), k: 'comp', shape, x, ...(val && { val }), gens }
  }

  private atom(): Expr {
    const a = this.tok
    if (a.t === 'num') {
      this.i++
      const s = a.s.replace(/_/g, ''), real = !/^0[xbo]/i.test(s) && /[.eE]/.test(s)
      return { ...this.to(a), k: 'num', v: Number(s), type: real ? 'real' : 'int' }
    }
    if (a.t === 'str') return this.text(a)
    if (a.t === 'name') {
      if (a.s === 'True' || a.s === 'False' || a.s === 'None') {
        this.i++
        return { ...this.to(a), k: 'lit', v: a.s === 'None' ? null : a.s === 'True' }
      }
      const id = this.word()
      return { ...this.to(a), k: 'name', id }
    }
    if (this.take('(')) {
      if (this.take(')')) return { ...this.to(a), k: 'items', shape: 'tuple', xs: [] }
      const x = this.exprs(), out = this.is('for') ? this.comp(a, 'gen', x) : x
      this.need(')')
      // Brackets widen the place without changing the value.
      return { ...out, ...this.to(a) }
    }
    if (this.take('[')) {
      const xs: Expr[] = []
      while (!this.is(']')) {
        xs.push(this.starred())
        if (this.is('for')) { const out = this.comp(a, 'list', xs[0]!); this.need(']'); return { ...out, ...this.to(a) } }
        if (!this.is(']')) this.need(',')
      }
      this.need(']')
      return { ...this.to(a), k: 'items', shape: 'list', xs }
    }
    if (this.take('{')) return this.braces(a)
    throw new Beyond(`a value at ${a.s || a.t}`)
  }

  private braces(a: Tok): Expr {
    const keys: Expr[] = [], vals: Expr[] = []
    let pairs = this.is('}')
    while (!this.is('}')) {
      if (this.is('**')) throw new Beyond('**')
      keys.push(this.starred())
      if (this.take(':')) { pairs = true; vals.push(this.expr()) }
      if (this.is('for')) {
        const out = this.comp(a, pairs ? 'dict' : 'set', keys[0]!, vals[0])
        this.need('}')
        return { ...out, ...this.to(a) }
      }
      if (!this.is('}')) this.need(',')
    }
    this.need('}')
    return pairs ? { ...this.to(a), k: 'dict', keys, vals } : { ...this.to(a), k: 'items', shape: 'set', xs: keys }
  }

  /** neighbouring texts join into one */
  private text(a: Tok): Expr {
    const parts: (string | FormatPart)[] = []
    let formatted = false
    while (this.at('str')) {
      const t = this.toks[this.i++]!
      if (t.how!.includes('b')) throw new Beyond('bytes')
      const fix = t.how!.includes('r') ? (s: string) => s : unescape
      if (t.how!.includes('f')) { formatted = true; parts.push(...holes(t.inside!, fix, inText(t))) }
      else parts.push(fix(t.inside!))
    }
    const where = this.to(a)
    if (!formatted) return { ...where, k: 'str', v: parts.join('') }
    return { ...where, k: 'format', parts }
  }
}

/** Where a letter of a text stands in the program. */
type Place = (i: number) => { line: number; col: number }
function inText(t: Tok): Place {
  const inside = t.inside!, front = t.how!.length + (t.s.length - t.how!.length - inside.length) / 2
  return i => {
    const before = inside.slice(0, i), breaks = before.split('\n').length - 1
    return breaks ? { line: t.line + breaks, col: i - before.lastIndexOf('\n') } : { line: t.line, col: t.col + front + i }
  }
}

/** The pieces of an f-string: plain text and the values in { }. */
function holes(text: string, fix: (s: string) => string, place: Place): (string | FormatPart)[] {
  const out: (string | FormatPart)[] = []
  let plain = '', i = 0
  while (i < text.length) {
    const c = text[i]!
    if ((c === '{' || c === '}') && text[i + 1] === c) { plain += c; i += 2; continue }
    if (c !== '{') { plain += c; i++; continue }
    if (plain) { out.push(fix(plain)); plain = '' }
    // The value ends at the first : or ! or } that is not inside brackets or text.
    let depth = 0, j = i + 1, quote = ''
    for (; j < text.length; j++) {
      const d = text[j]!
      if (quote) { if (d === quote) quote = ''; continue }
      if (d === '"' || d === "'") quote = d
      else if ('([{'.includes(d)) depth++
      else if (depth && ')]}'.includes(d)) depth--
      else if (!depth && (d === ':' || d === '}' || (d === '!' && text[j + 1] !== '='))) break
    }
    let source = text.slice(i + 1, j)
    if (/=\s*$/.test(source) && !/[=!<>]=\s*$/.test(source)) { out.push(source); source = source.replace(/=\s*$/, '') }
    const { line, col } = place(i + 1 + source.search(/\S/)), x = new Reader(tokens(source.trim(), line, col)).expr()
    let how = ''
    if (text[j] === '!') { how = text[j + 1]!; j += 2 }
    let spec: (string | FormatPart)[] = []
    if (text[j] === ':') {
      const from = ++j
      for (depth = 0; j < text.length && (depth || text[j] !== '}'); j++) depth += text[j] === '{' ? 1 : text[j] === '}' ? -1 : 0
      spec = holes(text.slice(from, j), fix, k => place(from + k))
    }
    out.push({ x, how, spec })
    i = j + 1
  }
  if (plain) out.push(fix(plain))
  return out
}

export function readPython(code: string): Stmt[] {
  return new Reader(tokens(code.replace(/\r\n?/g, '\n'))).program()
}

/** One value, for the call a check makes. */
export function readPythonValue(code: string): Expr {
  return new Reader(tokens(code.trim())).expr()
}
