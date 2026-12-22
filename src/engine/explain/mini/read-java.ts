/**
 * Reads the part of Java that beginners write into the small tree.
 *
 * The letters are read by the parser that colours the editor. This file only
 * turns its tree into ours: the same shapes Python programs have, so that one
 * machine can run both and one set of small changes can be tried on both. It
 * only ever sees programs javac has accepted. Anything it does not know is Beyond.
 */
import type { SyntaxNode } from '@lezer/common'
import { parser } from '@lezer/java'
import { Beyond, type Arm, type At, type Catch, type Expr, type ExprKind, type Param, type Stmt, type StmtKind } from './tree'

/** Where the lines come from: a whole Main.java, the inside of a class, or the inside of a method. */
export type Place = 'file' | 'members' | 'body'
const inClass = parser.configure({ top: 'ClassContent' })

const ESCAPE: Record<string, string> = { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', s: ' ', 0: '\0', '\\': '\\', "'": "'", '"': '"' }
const letters = (quoted: string): string => quoted.slice(1, -1).replace(/\\(?:u+([\da-fA-F]{4})|(.))/g, (_, hex: string | undefined, c: string) => (hex ? String.fromCharCode(parseInt(hex, 16)) : ESCAPE[c] ?? c))
const TYPE = /^(PrimitiveType|TypeName|ScopedTypeName|GenericType|ArrayType|void|var)$/
const EXPRESSION = /Expression$|Literal$|^(Identifier|this|super|null|MethodInvocation|FieldAccess|ArrayAccess|MethodReference|TextBlock)$/
const KEPT = /\b(to|with|uses|opens|exports|provides|requires|transitive)\b/g
const COMPARES = new Set(['==', '!=', '<', '>', '<=', '>='])

class Reader {
  private readonly starts = [0]
  constructor(private readonly code: string) {
    for (let i = code.indexOf('\n'); i >= 0; i = code.indexOf('\n', i + 1)) this.starts.push(i + 1)
  }

  // ---- the parser's tree

  private text(n: SyntaxNode | null | undefined): string { return n ? this.code.slice(n.from, n.to) : '' }
  private spot(at: number): [line: number, col: number] {
    let line = this.starts.findIndex(s => s > at)
    if (line < 0) line = this.starts.length
    return [line, at - this.starts[line - 1]! + 1]
  }
  private at(n: { from: number; to: number }): At {
    const [line, col] = this.spot(n.from), [endLine, end] = this.spot(n.to)
    return { line, col, endLine, end }
  }
  private kids(n: SyntaxNode): SyntaxNode[] {
    const out: SyntaxNode[] = []
    for (let c = n.firstChild; c; c = c.nextSibling) {
      if (c.type.isError) throw new Beyond('grammar')
      if (!/Comment$/.test(c.name)) out.push(c)
    }
    return out
  }
  private inner(n: SyntaxNode): SyntaxNode { return this.kids(n).find(c => EXPRESSION.test(c.name)) ?? this.no(n) }
  private no(n: SyntaxNode): never { throw new Beyond(n.name) }
  /** `List<String>` is List here. What a list may keep, javac has already looked after. */
  private type(n: SyntaxNode | undefined): string { return this.text(n).replace(/<[^]*>/g, '').replace(/\s+/g, '').replace(/^(?:\w+\.)+(?=[A-Z])/, '') }
  private typeIn(n: SyntaxNode): string { return this.type(this.kids(n).find(c => TYPE.test(c.name))) }
  private definition(n: SyntaxNode): string { return this.text(n.getChild('Definition')) }
  private has(n: SyntaxNode, word: string): boolean { return Boolean(n.getChild('Modifiers')?.getChild(word)) }

  // ---- expressions

  expr(n: SyntaxNode): Expr {
    const make = (kind: ExprKind): Expr => ({ ...this.at(n), ...kind }), t = this.text(n), all = this.kids(n)
    switch (n.name) {
      case 'ParenthesizedExpression': return this.expr(this.inner(n))
      case 'IntegerLiteral': {
        const long = /[lL]$/.test(t), v = Number(t.replace(/[_lL]/g, '').replace(/^0(?=[0-7])/, '0o'))
        return make({ k: 'num', v: !long && v > 0x7fffffff ? v | 0 : v, type: long ? 'long' : 'int' })
      }
      case 'FloatingPointLiteral': if (/[fF]$/.test(t)) return this.no(n); return make({ k: 'num', v: Number(t.replace(/[_dD]/g, '')), type: 'real' })
      case 'BooleanLiteral': return make({ k: 'lit', v: t === 'true' })
      case 'null': return make({ k: 'lit', v: null })
      case 'StringLiteral': return make({ k: 'str', v: letters(t) })
      case 'CharacterLiteral': return make({ k: 'char', v: letters(t) })
      case 'Identifier': case 'this': case 'super': return make({ k: 'name', id: t })
      case 'BinaryExpression': {
        const l = this.expr(all[0]!), r = this.expr(all.at(-1)!), op = this.code.slice(all[1]!.from, all.at(-2)!.to)
        if (COMPARES.has(op)) return make({ k: 'cmp', l, ops: [op], rs: [r] })
        if (op !== '&&' && op !== '||') return make({ k: 'bin', op, l, r })
        const word = op === '&&' ? 'and' : 'or'
        return make({ k: 'bool', op: word, xs: [...(l.k === 'bool' && l.op === word ? l.xs : [l]), r] })
      }
      case 'UnaryExpression': {
        const op = this.text(all[0]), x = this.expr(all[1]!)
        return make({ k: 'un', op: op === '!' ? 'not' : op, x })
      }
      case 'UpdateExpression': {
        const old = all[0]!.name !== 'UpdateOp', sign = all[old ? 1 : 0]!
        return make({ k: 'assign', target: this.expr(all[old ? 0 : 1]!), op: this.text(sign)[0]!, x: { ...this.at(sign), k: 'num', v: 1, type: 'int' }, old })
      }
      case 'AssignmentExpression': return make({ k: 'assign', target: this.expr(all[0]!), op: this.text(all[1]).slice(0, -1), x: this.expr(all[2]!), old: false })
      case 'TernaryExpression': { const [test, a, b] = all.filter(c => EXPRESSION.test(c.name)).map(c => this.expr(c)); return make({ k: 'cond', test: test!, a: a!, b: b! }) }
      case 'CastExpression': return make({ k: 'cast', type: this.typeIn(n), x: this.expr(all.at(-1)!) })
      case 'InstanceofExpression': {
        const x = this.expr(all[0]!), what = all.at(-1)!
        if (what.name !== 'TypePattern') return make({ k: 'is', x, type: this.type(what) })
        return make({ k: 'is', x, type: this.typeIn(what), name: this.definition(what) })
      }
      case 'LambdaExpression': {
        const body = all.at(-1)!, head = all[0]!
        const params = head.name === 'Definition' ? [{ name: this.text(head) }] : head.name === 'FormalParameters' ? this.params(head) : head.getChildren('Definition').map(d => ({ name: this.text(d) }))
        return make({ k: 'lambda', params, body: body.name === 'Block' ? this.block(body) : this.expr(body) })
      }
      case 'MethodInvocation': {
        const name = n.getChild('MethodName')!, owner = all[0]!, args = this.args(n)
        const fn: Expr = owner.name === 'MethodName' ? { ...this.at(name), k: 'name', id: this.text(name) } : { ...this.at({ from: n.from, to: name.to }), k: 'attr', x: this.expr(owner), name: this.text(name) }
        return make({ k: 'call', fn, args, kw: [] })
      }
      case 'FieldAccess': return make({ k: 'attr', x: this.expr(all[0]!), name: this.text(all.at(-1)) })
      case 'ArrayAccess': return make({ k: 'sub', x: this.expr(all[0]!), i: this.expr(all[2]!) })
      case 'ObjectCreationExpression': {
        const body = n.getChild('ClassBody')
        if (all[0]!.name !== 'new') return this.no(n)
        return make({ k: 'new', type: this.typeIn(n), args: this.args(n), ...(body && { body: this.members(body) }) })
      }
      case 'ArrayCreationExpression': {
        const filled = n.getChild('ArrayInitializer'), type = this.typeIn(n) + '[]'.repeat(n.getChildren('Dimension').length)
        if (filled) return { ...this.row(filled, type), ...this.at(n) }
        return make({ k: 'block', type, sizes: n.getChildren('Dimension').flatMap(d => this.kids(d).filter(c => EXPRESSION.test(c.name)).map(c => this.expr(c))) })
      }
      case 'MethodReference': return make({ k: 'ref', x: TYPE.test(all[0]!.name) ? { ...this.at(all[0]!), k: 'name', id: this.type(all[0]) } : this.expr(all[0]!), name: this.text(all.at(-1)) })
      case 'SwitchExpression': return make({ k: 'choose', on: this.expr(this.inner(n)), arms: this.arms(n.getChild('SwitchBlock')!) })
      default: return this.no(n)
    }
  }
  private args(n: SyntaxNode): Expr[] { return this.kids(n.getChild('ArgumentList')!).filter(c => EXPRESSION.test(c.name)).map(c => this.expr(c)) }
  /** { 3, 5 } */
  private row(n: SyntaxNode, type: string): Expr {
    const each = type.replace(/\[\]$/, '')
    return { ...this.at(n), k: 'items', shape: 'array', type, xs: this.kids(n).filter(c => c.name === 'ArrayInitializer' || EXPRESSION.test(c.name)).map(c => (c.name === 'ArrayInitializer' ? this.row(c, each) : this.expr(c))) }
  }

  // ---- lines

  block(n: SyntaxNode): Stmt[] { return this.kids(n).flatMap(c => this.stmt(c)) }

  /** The lines under an if or a loop, with or without braces. */
  private under(n: SyntaxNode): Stmt[] { return n.name === 'Block' ? this.block(n) : this.stmt(n) }

  stmt(n: SyntaxNode): Stmt[] {
    const make = (kind: StmtKind): Stmt => ({ ...this.at(n), ...kind }), all = this.kids(n), test = () => this.expr(all.find(c => c.name === 'ParenthesizedExpression')!)
    switch (n.name) {
      case '{': case '}': case ';': case 'ImportDeclaration': return []
      case 'LocalVariableDeclaration': return this.names(n, false)
      case 'ExpressionStatement': return [make(this.act(this.expr(all[0]!)))]
      case 'Block': return [make({ k: 'group', body: this.block(n) })]
      case 'IfStatement': {
        const [body, other] = all.slice(all.findIndex(c => c.name === 'ParenthesizedExpression') + 1).filter(c => c.name !== 'else')
        const rest = other ? this.under(other) : []
        if (other?.name === 'IfStatement' && rest[0]?.k === 'if') rest[0].elif = true
        return [make({ k: 'if', test: test(), body: this.under(body!), other: rest, elif: false })]
      }
      case 'WhileStatement': return [make({ k: 'while', test: test(), body: this.under(all.at(-1)!), other: [] })]
      case 'DoStatement': return [make({ k: 'again', body: this.under(all[1]!), test: test() })]
      case 'ForStatement': {
        const parts: SyntaxNode[][] = [[], [], []]
        let at = 0
        for (const c of this.kids(n.getChild('ForSpec')!).slice(1, -1)) {
          if (c.name === ';') at++
          else if (c.name !== ',') parts[at]!.push(c)
          // A declaration brings its own semicolon.
          if (c.name === 'LocalVariableDeclaration') at++
        }
        const lines = (part: SyntaxNode[]) => part.flatMap(c => (c.name === 'LocalVariableDeclaration' ? this.names(c, false) : [{ ...this.at(c), ...this.act(this.expr(c)) } as Stmt]))
        const [init, question, step] = parts
        return [make({ k: 'loop', init: lines(init!), ...(question![0] && { test: this.expr(question![0]) }), step: lines(step!), body: this.under(all.at(-1)!) })]
      }
      case 'EnhancedForStatement': {
        const spec = n.getChild('ForSpec')!, name = spec.getChild('Definition')!
        return [make({ k: 'for', type: this.typeIn(spec) || 'var', target: { ...this.at(name), k: 'name', id: this.text(name) }, iter: this.expr(this.kids(spec).findLast(c => EXPRESSION.test(c.name))!), body: this.under(all.at(-1)!), other: [] })]
      }
      case 'ReturnStatement': { const x = all.find(c => EXPRESSION.test(c.name)); return [make({ k: 'return', ...(x && { x: this.expr(x) }) })] }
      case 'BreakStatement': case 'ContinueStatement': if (n.getChild('Label')) return this.no(n); return [make({ k: n.name === 'BreakStatement' ? 'break' : 'continue' })]
      case 'ThrowStatement': return [make({ k: 'raise', x: this.expr(this.inner(n)) })]
      case 'YieldStatement': return [make({ k: 'give', x: this.expr(this.inner(n)) })]
      case 'AssertStatement': return []
      case 'SwitchStatement': return [make({ k: 'choice', on: test(), arms: this.arms(n.getChild('SwitchBlock')!) })]
      case 'TryStatement': case 'TryWithResourcesStatement': {
        const catches = n.getChildren('CatchClause').map((c): Catch => {
          const head = c.getChild('CatchFormalParameter')!, types = this.kids(head.getChild('CatchType')!).filter(t => TYPE.test(t.name))
          return { types: types.map(t => ({ ...this.at(t), k: 'name', id: this.type(t) })), name: this.definition(head), body: this.block(c.getChild('Block')!), at: this.at(c) }
        })
        const open = n.getChild('ResourceSpecification')?.getChildren('Resource').map((r): Stmt => {
          const x = this.kids(r).at(-1)!
          return r.getChild('Definition') ? { ...this.at(r), k: 'set', targets: [this.nameAt(r)], x: this.expr(x), type: this.typeIn(r) } : { ...this.at(r), k: 'expr', x: this.expr(x) }
        })
        const last = n.getChild('FinallyClause')?.getChild('Block')
        return [make({ k: 'try', body: this.block(n.getChild('Block')!), catches, other: [], last: last ? this.block(last) : [], ...(open && { open }) })]
      }
      default: return this.member(n)
    }
  }
  private nameAt(n: SyntaxNode): Expr { const name = n.getChild('Definition')!; return { ...this.at(name), k: 'name', id: this.text(name) } }

  /** x = 5 and x++ alone on a line are the same two shapes that Python lines have. */
  private act(x: Expr): StmtKind {
    if (x.k !== 'assign') return { k: 'expr', x }
    return x.op ? { k: 'aug', target: x.target, op: x.op, x: x.x } : { k: 'set', targets: [x.target], x: x.x }
  }

  /** int a = 3, b; */
  private names(n: SyntaxNode, field: boolean): Stmt[] {
    const type = this.typeIn(n) || 'var', fixed = field && (this.has(n, 'static') || n.name === 'ConstantDeclaration')
    return n.getChildren('VariableDeclarator').map((v): Stmt => {
      const x = this.kids(v).at(-1)!, own = type + '[]'.repeat(v.getChildren('Dimension').length), target = this.nameAt(v), at = this.at(field || n.getChildren('VariableDeclarator').length > 1 ? v : n)
      if (!v.getChild('=') && !v.getChild('AssignOp')) return { ...at, k: 'local', type: own, name: this.definition(v), ...(fixed && { fixed }) }
      return { ...at, k: 'set', targets: [target], x: x.name === 'ArrayInitializer' ? this.row(x, own) : this.expr(x), type: own, ...(fixed && { fixed }) }
    })
  }

  private arms(n: SyntaxNode): Arm[] {
    const out: Arm[] = [], labels = (l: SyntaxNode) => this.kids(l).filter(c => EXPRESSION.test(c.name)).map(c => this.expr(c))
    for (const c of this.kids(n)) {
      if (c.name === 'SwitchRule') {
        const label = c.getChild('SwitchLabel')!, what = this.kids(c).at(-1)!
        if (this.kids(label).some(p => /Pattern$/.test(p.name))) this.no(label)
        out.push({ labels: labels(label), arrow: true, body: this.under(what), ...(what.name === 'ExpressionStatement' && { value: this.expr(this.kids(what)[0]!) }) })
      } else if (c.name === 'SwitchLabel') {
        if (this.kids(c).some(p => /Pattern$/.test(p.name))) this.no(c)
        out.push({ labels: labels(c), arrow: false, body: [] })
      } else if (!/^[{}:]$/.test(c.name)) out.at(-1)!.body.push(...this.stmt(c))
    }
    return out
  }

  // ---- classes

  private params(n: SyntaxNode): Param[] {
    return this.kids(n).filter(c => /Parameter$|^RecordComponent$/.test(c.name)).map((p): Param => {
      const own = p.getChild('VariableDeclarator') ?? p, rest = p.name === 'SpreadParameter'
      return { name: this.definition(own), type: this.typeIn(p) + '[]'.repeat(own.getChildren('Dimension').length + (rest ? 1 : 0)), ...(rest && { rest }) }
    })
  }
  members(body: SyntaxNode): Stmt[] { return this.kids(body).flatMap(c => this.member(c)) }

  private member(n: SyntaxNode): Stmt[] {
    const make = (kind: StmtKind): Stmt => ({ ...this.at(n), ...kind }), params = () => this.params(n.getChild('FormalParameters')!)
    switch (n.name) {
      case '{': case '}': case ';': return []
      case 'FieldDeclaration': case 'ConstantDeclaration': return this.names(n, true)
      case 'MethodDeclaration': {
        const body = n.getChild('Block')
        return [make({ k: 'def', name: this.definition(n), params: params(), body: body ? this.block(body) : [], type: this.typeIn(n), ...(this.has(n, 'static') && { fixed: true }), ...(!body && { empty: true }) })]
      }
      case 'ConstructorDeclaration': return [make({ k: 'def', name: '<init>', params: params(), body: this.kids(n.getChild('ConstructorBody')!).flatMap(c => (c.name === 'ExplicitConstructorInvocation' ? [this.handOn(c)] : this.stmt(c))) })]
      case 'CompactConstructorDeclaration': return [make({ k: 'def', name: '<compact>', params: [], body: this.block(n.getChild('Block')!) })]
      case 'ClassDeclaration': case 'InterfaceDeclaration': case 'RecordDeclaration': case 'EnumDeclaration': {
        const shape = n.name.slice(0, -11).toLowerCase() as 'class' | 'interface' | 'record' | 'enum', body = n.getChild('ClassBody') ?? n.getChild('InterfaceBody') ?? n.getChild('RecordBody') ?? n.getChild('EnumBody')!
        const over = [n.getChild('Superclass'), ...['SuperInterfaces', 'ExtendsInterfaces'].map(name => n.getChild(name)?.getChild('InterfaceTypeList'))]
        const bases = over.flatMap(o => (o ? this.kids(o).filter(c => TYPE.test(c.name)).map((c): Expr => ({ ...this.at(c), k: 'name', id: this.type(c) })) : []))
        const names = body.getChildren('EnumConstant').map(c => { if (c.getChild('ClassBody')) this.no(c); return { name: this.definition(c), args: c.getChild('ArgumentList') ? this.args(c) : [] } })
        const inside = shape === 'enum' ? body.getChildren('EnumBodyDeclarations').flatMap(b => this.members(b)) : this.members(body)
        return [make({ k: 'class', name: this.definition(n), bases, body: inside, shape, ...(shape === 'record' && { params: this.params(n.getChild('RecordHeader')!) }), ...(shape === 'enum' && { names }) })]
      }
      default: return this.no(n)
    }
  }
  /** this(...) or super(...) in the first line of a constructor */
  private handOn(n: SyntaxNode): Stmt {
    const word = this.kids(n)[0]!
    if (word.name !== 'this' && word.name !== 'super') this.no(n)
    return { ...this.at(n), k: 'expr', x: { ...this.at(n), k: 'call', fn: { ...this.at(word), k: 'name', id: word.name }, args: this.args(n), kw: [] } }
  }
}

export function readJava(code: string, place: Place): Stmt[] {
  const text = code.replace(/\r\n?/g, '\n'), reader = new Reader(text)
  // The parser keeps a few words for itself that Java lets anybody use as a name. It gets to see others of the same length.
  const top = (place === 'members' ? inClass : parser).parse(text.replace(KEPT, w => '$' + w.slice(1))).topNode
  return place === 'members' ? reader.members(top) : reader.block(top)
}
