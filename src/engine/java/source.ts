/**
 * Everything that is known from the Java text alone: how a piece of the player's
 * code becomes a file javac accepts, which line in that file is which line of
 * theirs, and which methods and conditions stand where.
 *
 * The text is read with the same parser the editor colours it with.
 */
import { parser } from '@lezer/java'
import type { SyntaxNode } from '@lezer/common'
import type { Check, Mode } from '../types.ts'

/** Turns a position in a text into a line. The first line is 1. */
export function liner(text: string): (at: number) => number {
  const starts = [0]
  for (let i = text.indexOf('\n'); i >= 0; i = text.indexOf('\n', i + 1)) starts.push(i + 1)
  return at => {
    let lo = 0
    let hi = starts.length - 1
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1
      if ((starts[mid] ?? 0) <= at) lo = mid
      else hi = mid - 1
    }
    return lo + 1
  }
}

// ---- wrapping

export interface Program {
  /** 'Solution.java' or 'Main.java' */
  path: string
  text: string
  /** the player's line for a line of `text`, 0 when that line is not theirs */
  line: (n: number) => number
  /** one static method for every check */
  starts: { owner: string; name: string; desc: '()V' | '([Ljava/lang/String;)V' }[]
}

export const IMPORTS = 'import java.util.*;\nimport java.util.function.*;\nimport java.util.stream.*;\n'

/** Line breaks as Java itself counts them, whatever the laptop uses. */
export const tidy = (text: string): string => text.replace(/\r\n?/g, '\n')

const count = (text: string): number => text.split('\n').length

/**
 * An import line copied from elsewhere cannot stand inside a class. Those above the first
 * line of real code move to the top of the file, where they mean what the player meant.
 */
function liftImports(code: string): { code: string; imports: { text: string; line: number }[] } {
  const rows = code.split('\n')
  const imports: { text: string; line: number }[] = []
  for (const [i, row] of rows.entries()) {
    if (/^\s*import\s[^;]*;\s*(\/\/.*)?$/.test(row)) {
      imports.push({ text: row, line: i + 1 })
      rows[i] = ''
    } else if (!/^\s*(\/\/.*)?$/.test(row)) break
  }
  return { code: rows.join('\n'), imports }
}

/**
 * 'members' is the inside of a class, 'body' the inside of a method, 'java-file' a whole
 * Main.java. All checks go into one file, each in a method of its own, so one compile
 * serves them all. Every check still runs in a fresh copy of the program.
 */
export function wrap(mode: Mode, source: string, checks: readonly Check[]): Program {
  const whole = tidy(source)
  const lines = count(whole)
  const main = { desc: '([Ljava/lang/String;)V' } as const
  if (mode === 'java-file') {
    return { path: 'Main.java', text: whole, line: n => (n >= 1 && n <= lines ? n : 0), starts: [{ owner: 'Main', name: 'main', ...main }] }
  }
  const { code, imports } = liftImports(whole)
  const first = count(IMPORTS)
  let text = IMPORTS + imports.map(i => i.text + '\n').join('') + 'public class Solution {\n'
  /** how many lines stand above each copy of the player's code */
  const above: number[] = []
  const add = () => {
    above.push(count(text) - 1)
    text += code + '\n'
  }
  if (mode === 'members') add()
  checks.forEach((c, i) => {
    text += `static void unlit$${i}(String[] args) throws Exception {\n${tidy(c.setup ?? '')}\n`
    if (mode === 'body') add()
    text += `${tidy(c.call ?? '')}\n}\n`
  })
  text += '}\n'
  return {
    path: 'Solution.java',
    text,
    line: n => {
      const from = above.findLast(a => a < n)
      if (from !== undefined) return n - from <= lines ? n - from : 0
      return imports[n - first]?.line ?? 0
    },
    starts: checks.map((_, i) => ({ owner: 'Solution', name: `unlit$${i}`, ...main })),
  }
}

/** The first `}` that closes nothing, or else the last `{` that is never closed. Braces in texts and comments are neither. */
export function loose(source: string): { closes: boolean; line: number; col: number } | null {
  const code = tidy(source)
  const parts = /"""[^]*?"""|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|\/\/.*|\/\*[^]*?\*\/|[{}]/g
  const open: number[] = []
  const place = (closes: boolean, at: number) => ({ closes, line: liner(code)(at), col: at - code.lastIndexOf('\n', at - 1) })
  for (const m of code.matchAll(parts)) {
    if (m[0] === '{') open.push(m.index)
    else if (m[0] === '}' && open.pop() === undefined) return place(true, m.index)
  }
  const last = open.pop()
  return last === undefined ? null : place(false, last)
}

// ---- shape

/** The condition of an if, while, for or do. */
export interface Test {
  from: number
  to: number
  /**
   * javac makes one jump for every part of `a && b || c`, in the order they are written.
   * For each: what is known about the whole condition when that jump is taken, null for
   * nothing yet. The last one settles it either way.
   */
  takes: (boolean | null)[]
}

/** Something with code of its own. All numbers are lines of the compiled file. */
export interface Body {
  kind: 'method' | 'new' | 'lambda' | 'static'
  name: string
  /** how many parameters it is written with */
  args: number
  /** where its name stands */
  line: number
  from: number
  to: number
  tests: Test[]
}

const EXPRESSION = /Expression$|^(Identifier|MethodInvocation|FieldAccess|ArrayAccess|BooleanLiteral)$/

export function children(n: SyntaxNode): SyntaxNode[] {
  const out: SyntaxNode[] = []
  for (let c = n.firstChild; c; c = c.nextSibling) out.push(c)
  return out
}

/** The expression that decides, or null for `while (true)`-like loops with none. */
function condition(n: SyntaxNode): SyntaxNode | null {
  if (n.name !== 'ForStatement') return n.getChild('ParenthesizedExpression')
  const spec = n.getChild('ForSpec')
  if (!spec) return null
  let past = false
  for (const c of children(spec)) {
    if (past) return EXPRESSION.test(c.name) ? c : null
    if (c.name === ';' || c.name === 'LocalVariableDeclaration') past = true
  }
  return null
}

/** Lists the jumps of a condition, or returns false when it has a part this cannot foretell. */
function jumps(n: SyntaxNode, text: string, yes: boolean | null, no: boolean | null, when: boolean, out: (boolean | null)[]): boolean {
  if (n.name === 'ParenthesizedExpression') {
    const inside = children(n).find(c => EXPRESSION.test(c.name))
    return !!inside && jumps(inside, text, yes, no, when, out)
  }
  if (n.name === 'UnaryExpression') {
    const [op, of] = [n.firstChild, n.lastChild]
    if (op && of && text.slice(op.from, op.to) === '!') return jumps(of, text, no, yes, !when, out)
  }
  if (n.name === 'BinaryExpression') {
    const [left, op, right] = children(n)
    const sign = op ? text.slice(op.from, op.to) : ''
    if (left && right && sign === '&&') return jumps(left, text, null, no, false, out) && jumps(right, text, yes, no, when, out)
    if (left && right && sign === '||') return jumps(left, text, yes, null, true, out) && jumps(right, text, yes, no, when, out)
  }
  if (n.name === 'TernaryExpression' || n.name === 'SwitchExpression' || n.name === 'BooleanLiteral') return false
  out.push(when ? yes : no)
  return true
}

const DECLARES: Record<string, Body['kind']> = {
  MethodDeclaration: 'method',
  ConstructorDeclaration: 'new',
  CompactConstructorDeclaration: 'new',
  LambdaExpression: 'lambda',
  StaticInitializer: 'static',
}
const DECIDES = new Set(['IfStatement', 'WhileStatement', 'DoStatement', 'ForStatement'])

/** A loop of the player's. The lines are theirs. */
export interface Loop {
  word: string
  from: number
  to: number
}

const LOOPS: Record<string, string> = { WhileStatement: 'while', DoStatement: 'do', ForStatement: 'for', EnhancedForStatement: 'for' }

export function loopsOf(program: Program): Loop[] {
  const line = liner(program.text)
  const loops: Loop[] = []
  const walk = (n: SyntaxNode) => {
    const word = LOOPS[n.name]
    const [from, to] = [program.line(line(n.from)), program.line(line(n.to))]
    if (word && from && to) loops.push({ word, from, to })
    children(n).forEach(walk)
  }
  walk(parse(program.text))
  return loops
}

/** The top of the tree. The parser never fails: what it cannot read it marks and skips. */
export const parse = (text: string): SyntaxNode => parser.parse(text).topNode

/** Every method, constructor, lambda and static block, with the conditions that are its own. */
export function shapeOf(text: string): Body[] {
  const line = liner(text)
  const bodies: Body[] = []
  const walk = (n: SyntaxNode, owner: Body | null) => {
    const kind = DECLARES[n.name]
    if (kind) {
      const name = kind === 'method' || kind === 'new' ? n.getChild('Definition') : null
      const params = n.getChild('FormalParameters')
      const header = n.name === 'CompactConstructorDeclaration' ? n.parent?.parent?.getChild('RecordHeader') : null
      owner = {
        kind,
        name: name ? text.slice(name.from, name.to) : kind,
        args: header ? header.getChildren('RecordComponent').length : params ? params.getChildren('FormalParameter').length + params.getChildren('SpreadParameter').length : 0,
        line: line((name ?? n).from),
        from: line(n.from),
        to: line(n.to),
        tests: [],
      }
      bodies.push(owner)
    }
    if (owner && DECIDES.has(n.name)) {
      const c = condition(n)
      const takes: (boolean | null)[] = []
      if (c && jumps(c, text, true, false, n.name === 'DoStatement', takes)) owner.tests.push({ from: line(c.from), to: line(c.to), takes })
    }
    for (const c of children(n)) walk(c, owner)
  }
  walk(parse(text), null)
  return bodies
}
