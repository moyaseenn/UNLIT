/**
 * Every small change worth trying on a program that gives a wrong answer,
 * the likeliest slip first.
 */
import type { Dialect } from './dialect'
import { onJavaClass, onJavaExpr, onJavaStmt } from './edits-java'
import { onClass, onDef, onEntry, onStmt } from './edits-lines'
import { markHandles, onExpr, onNames, onTraded } from './edits-values'
import { onWords, wordsIn } from './edits-words'
import { both, isPrint, type Add, type Edit, type Setting, type SlipName } from './graft'
import { walk, type Expr, type Stmt } from './tree'

/** Slips that are often made twice on one line. Then both places have to change at once. */
const TWICE = new Set<SlipName>(['edge', 'flip', 'test', 'sign', 'cut', 'swap', 'off', 'place', 'frozen', 'name', 'case', 'tool', 'needless', 'item', 'paper', 'format', 'word'])
/** Slips that are made all over a program, because the idea behind them was wrong from the start. */
const EVERYWHERE = new Set<SlipName>(['needless', 'case', 'name', 'frozen'])

export function editsFor(tree: Stmt[], d: Dialect, given: Map<string, string>, gives: boolean, words: string[] = []): Edit[] {
  const out: Edit[] = [], all = new Map<string, Edit[]>(), set = about(tree, d, given, gives, words)
  let line: Edit[] = []
  const add: Add = (slip, rank, watch, apply, more) => {
    const { line: l, col, endLine, end } = watch, e = { slip, rank, watch, at: { line: l, col, endLine, end }, apply, ...more }
    out.push(e)
    line.push(e)
  }
  const together = (es: Edit[], later: number) => { if (es.length > 1 && es.length < 6) out.push({ ...es[0]!, rank: es[0]!.rank + later, apply: () => both(...es.map(e => e.apply())) }) }
  const gather = (kinds: Map<string, Edit[]>, key: string, e: Edit) => kinds.set(key, [...(kinds.get(key) ?? []), e])
  const close = () => {
    const kinds = new Map<string, Edit[]>()
    for (const e of line) {
      const key = e.slip === 'edge' ? 'edge' : `${e.slip} ${e.was} ${e.now}`
      if (TWICE.has(e.slip)) gather(kinds, key, e)
      if (EVERYWHERE.has(e.slip)) gather(all, key, e)
    }
    for (const es of kinds.values()) together(es, 0.4)
    line = []
  }
  const outside = [...new Set([...given.keys(), ...assigned(tree)])]
  // In Java a method sees the fields around it by their bare names.
  const fields = (around: Stmt[]): string[] => { const c = around.findLast(a => a.k === 'class'); return !d.java ? [] : c?.k === 'class' ? assigned(c.body) : outside }
  if (tree[0]) for (const id of given.keys()) onEntry(id, tree, tree[0], d, add)
  if (given.size && given.size < 5) onTraded(expressions(tree), tree[0]!, [...given.keys()], add, 4.6)
  walk(tree, {
    expr: e => { onExpr(e, set, add); onWords(e, set.words, add); if (d.java) onJavaExpr(e, add) },
    stmt: (s, block, i, around) => {
      close()
      const home = around.findLast(a => a.k === 'def'), own = home?.k === 'def' ? assigned(home.body) : []
      const names = home?.k === 'def' ? [...new Set([...home.params.map(p => p.name), ...own, ...fields(around)])] : outside
      onStmt(s, block, i, around, names, set, add)
      onNames(s, names, set, add)
      if (s.k === 'def') onDef(s, assigned(s.body), d, add)
      if (d.java) onJavaStmt(s, block, i, around, add)
      if (s.k === 'class') (d.java ? onJavaClass : onClass)(s, add)
    },
  })
  close()
  for (const es of all.values()) if (new Set(es.map(e => e.at.line)).size > 1) together(es, 0.6)
  return out.sort((a, b) => a.rank - b.rank)
}

/** What the whole program tells before any edit is made. */
function about(tree: Stmt[], d: Dialect, given: Map<string, string>, gives: boolean, words: string[]): Setting {
  const numbers = new Set<number>(), parts = new Set<string>(), loud: string[] = [], said = new Set(words)
  walk(tree, { expr: e => { if (e.k === 'str') wordsIn(e.v).forEach(w => said.add(w)) } })
  walk(tree, { expr: e => { if (e.k === 'num' && Number.isInteger(e.v) && e.v > 0) numbers.add(e.v); if (e.k === 'call') markHandles(e) } })
  walk(tree, { expr: e => { if (e.k === 'attr' && !markHandles(e)) parts.add(e.name) } })
  walk(tree, { stmt: (s, _b, _i, around) => { const home = isPrint(s) && around.findLast(a => a.k === 'def'); if (home && home.k === 'def') loud.push(home.name) } })
  return { d, given, gives, loud, words: [...said], numbers: [...numbers].slice(0, 6), parts: [...parts].slice(0, 6), own: tree.flatMap(s => (s.k === 'def' ? [s.name] : [])) }
}

/** every value in the program, wherever it stands */
function expressions(tree: Stmt[]): Expr[] {
  const out: Expr[] = []
  walk(tree, { expr: e => { if (e.k === 'name') out.push(e) } })
  return out
}

/** Names a block sets, one level of function deep. */
function assigned(block: Stmt[]): string[] {
  const out: string[] = []
  const target = (e: Expr): void => { if (e.k === 'name') out.push(e.id); else if (e.k === 'items') e.xs.forEach(target) }
  walk(block, { stmt: (s, _b, _i, around) => {
    if (around.some(a => a.k === 'def' || a.k === 'class')) return
    if (s.k === 'set') s.targets.forEach(target)
    else if (s.k === 'for') target(s.target)
    else if (s.k === 'local') out.push(s.name)
  } })
  return out
}
