/**
 * What anyone could spot in a program that went wrong, without knowing what it
 * is for: a name that nobody uses, a list that nothing goes into, a pair of
 * braces with nothing between them.
 *
 * None of this proves the cause. So each sentence is only the fact itself, and
 * what came out stands beside it.
 */
import { finding, needs, type Look, type Rule } from './look'
import { called } from './mini/graft'
import { walk, type Expr, type Stmt } from './mini/tree'
import { endOf, roundsFor, seatIn, type Seat } from './place'
import { printed, rowsOf, short, tick, type Finding } from './say'

type Node = Expr | Stmt
/** a name that lives in one function, or in the program itself */
interface Local { id: string; sets: (Stmt & { k: 'set' })[]; changes: Stmt[]; reads: Expr[] }

/** what every piece of the tree stands in */
function holders(tree: Stmt[]): Map<object, Node> {
  const up = new Map<object, Node>()
  const link = (node: Node) => {
    const on = (v: unknown): void => { if (Array.isArray(v)) v.forEach(on); else if (v && typeof v === 'object') { if ('k' in v) up.set(v, node); else Object.values(v).forEach(on) } }
    Object.values(node).forEach(on)
  }
  walk(tree, { expr: link, stmt: link })
  return up
}

/** The names a function makes for itself, and what happens to each of them, in functions inside it as well. */
function locals(tree: Stmt[], up: Map<object, Node>): Local[] {
  const all = new Map<Stmt | undefined, Map<string, Local>>(), taken = new Set<string>(), seen: { e: Expr & { k: 'name' }; homes: (Stmt | undefined)[] }[] = []
  let homes: (Stmt | undefined)[] = [], trying = false
  const setter = (e: Expr): Stmt | undefined => {
    let at: Node | undefined = up.get(e), last: object = e
    while (at?.k === 'items') { last = at; at = up.get(at) }
    return (at?.k === 'set' && at.targets.includes(last as Expr)) || ((at?.k === 'aug' || at?.k === 'for') && at.target === last) ? (at as Stmt) : undefined
  }
  walk(tree, {
    stmt: (s, _b, _i, around) => {
      homes = [...around.filter(a => a.k === 'def').reverse(), undefined]
      trying = around.some(a => a.k === 'try')
      // A field belongs to the object, and the night may ask for it.
      if (around.at(-1)?.k === 'class') { if (s.k === 'set') s.targets.forEach(t => t.k === 'name' && taken.add(t.id)); if (s.k === 'local') taken.add(s.name) }
      if (s.k === 'outer') s.names.forEach(n => taken.add(n))
    },
    expr: e => {
      if (e.k !== 'name') return
      seen.push({ e, homes })
      const s = setter(e), of = all.get(homes[0]) ?? new Map<string, Local>()
      if (!s) return
      const one = of.get(e.id) ?? { id: e.id, sets: [], changes: [], reads: [] }
      // Inside a `try`, working something out can be all that was wanted.
      if (s.k === 'set' && s.targets.includes(e) && !trying) one.sets.push(s); else one.changes.push(s)
      all.set(homes[0], of.set(e.id, one))
    },
  })
  for (const { e, homes } of seen) if (!setter(e)) all.get(homes.find(h => (h?.k === 'def' && h.params.some(p => p.name === e.id)) || all.get(h)?.has(e.id)))?.get(e.id)?.reads.push(e)
  const names = [...all.values()].flatMap(of => [...of.values()])
  return names.filter(l => !taken.has(l.id) && !l.id.startsWith('_') && names.filter(o => o.id === l.id).length === 1)
}

const EMPTY = (x: Expr): boolean => (x.k === 'items' && !x.xs.length) || (x.k === 'dict' && !x.keys.length) || (x.k === 'new' && !x.args.length && !x.body && /^(ArrayList|LinkedList|HashMap|LinkedHashMap|TreeMap|HashSet|LinkedHashSet|TreeSet|ArrayDeque|StringBuilder)$/.test(x.type)) || (x.k === 'call' && !x.args.length && /^(list|dict|set|deque)$/.test(called(x)))
/** tools that only look at what is there */
const LOOKS = /^(print|len|str|sorted|list|sum|max|min|any|all|\.(println|print|get|contains|containsKey|containsValue|size|isEmpty|keys|values|items|keySet|entrySet|join|equals|getOrDefault|toString|count|index|indexOf|getFirst|getLast|valueOf|length|reverse|sort))$/
/** Does this place only read the list, and never fill it or hand it on? */
function onlyLooks(e: Expr, up: Map<object, Node>): boolean {
  const by = up.get(e)
  if (!by) return false
  if (by.k === 'attr') { const call = up.get(by); return call?.k === 'call' && call.fn === by ? LOOKS.test(called(call)) : by.name === 'length' }
  if (by.k === 'call') return LOOKS.test(called(by))
  if (by.k === 'sub') { const s = up.get(by); return !((s?.k === 'set' && s.targets.includes(by)) || (s?.k === 'aug' && s.target === by) || (s?.k === 'attr' || s?.k === 'sub')) }
  return ['return', 'cmp', 'bool', 'un', 'if', 'while', 'loop', 'for', 'cond', 'format', 'bin'].includes(by.k)
}

/** Is this only handed out: given back, printed, or put into a list as it is? */
function goesOut(e: Expr, up: Map<object, Node>): boolean {
  const by = up.get(e)
  return by?.k === 'return' || (by?.k === 'items' && goesOut(by, up)) || (by?.k === 'call' && by.fn !== e && /^(print|str|\.append|\.println)$/.test(called(by)))
}
/** the lines among which this one stands */
function blockOf(tree: Stmt[], s: Stmt): Stmt[] | undefined { let found: Stmt[] | undefined; walk(tree, { stmt: (x, block) => { if (x === s) found = block } }); return found }

export interface LooseEnd { what: 'unused' | 'empty' | 'still' | 'count' | 'hollow'; line: number; id: string; word?: string; /** where in the loop the line belongs in which that was meant to change */ end?: Seat; /** the last line that changes it, for a value nobody uses */ last?: number }

/** The first loose end in the program, likeliest cause first. */
export function looseEnd(tree: Stmt[], code: string, java: boolean, came: (name: string) => boolean): LooseEnd | undefined {
  const up = holders(tree), names = locals(tree, up), rows = rowsOf(code)
  let hollow: LooseEnd | undefined
  walk(tree, { stmt: (s, block, i) => {
    if (hollow) return
    if (java && (s.k === 'if' || s.k === 'loop' || s.k === 'for') && !s.body.length && /\)\s*;/.test(rows[s.line - 1] ?? '') && block[i + 1]?.k === 'group') hollow = { what: 'hollow', line: s.line, id: '', word: s.k === 'if' ? 'if' : 'for' }
    if (java && s.k === 'def' && !s.body.length && !s.empty && s.name !== '<init>' && came(s.name)) hollow = { what: 'hollow', line: s.line, id: s.name }
  } })
  if (hollow) return hollow
  for (const { id, sets, changes, reads } of names) {
    const [first] = sets
    if (sets.length !== 1 || changes.length || !reads.length || !first || !reads.every(e => onlyLooks(e, up))) continue
    const loop = roundsFor(tree, first.line, id), end = loop && { end: seatIn(loop) }
    // `been = {0}`, and then only `if new not in been`
    const asked = first.x.k === 'items' && first.x.xs.length === 1 && loop && reads.every(e => { const by = up.get(e); return by?.k === 'cmp' && by.rs.includes(e) && /in$/.test(by.ops[0]!) })
    if (EMPTY(first.x) || asked) return { what: 'empty', line: first.line, id, ...end }
    if (first.x.k === 'lit' && first.x.v === null) return { what: 'still', line: first.line, id, word: java ? 'null' : 'None', ...end }
  }
  // `count = 0`, a loop, `return count`: a number that only ever goes out
  for (const { id, sets, changes, reads } of names) {
    const [first] = sets, loop = first && sets.length === 1 && !changes.length && reads.length && first.x.k === 'num' && first.x.v < 2 && reads.every(e => goesOut(e, up)) ? roundsFor(tree, first.line, id) : undefined
    if (loop && first?.x.k === 'num') return { what: 'count', line: first.line, id, word: String(first.x.v), end: seatIn(loop) }
  }
  const idle = names.find(l => l.sets.length && !l.reads.length)
  // It is worked out over several lines, and after the last of them somebody had to take it.
  const block = idle?.changes.length ? blockOf(tree, idle.sets[0]!) : undefined, by = block?.findLast(s => idle!.changes.some(c => c.line >= s.line && c.line <= Math.max(s.endLine, endOf([s]))))
  return idle && { what: 'unused', line: idle.sets[0]!.line, id: idle.id, ...(by && { last: endOf([by]) }) }
}

export const loose: Rule = k => {
  const tree = k.r?.room.trees.get(''), { c } = k
  const end = tree && looseEnd(tree, c.code, c.lang === 'java', name => c.report.trace.some(e => e.k === 'call' && (e.fn === name || e.fn.endsWith('.' + name))))
  return end && told(k, end)
}

/** the end of a loop, where a line is missing */
export const LAST = ({ line, out }: Seat): string => (out ? `Line ${line} can already leave the loop, and no line in there` : `Line ${line} is the last line of the loop, and no line in there`)

function told(k: Look, { what, line, id, word, end, last }: LooseEnd): Finding {
  const row = Math.max(0, k.c.value ? 0 : k.g.findIndex((r, i) => r !== k.w[i])), { bad, value } = k.c
  const out = `${k.came(row)} ${value ? tick(short(bad.gotText)) : printed(k.g[row] ?? '')}. ${needs(k, value ? tick(short(bad.wantText)) : printed(k.w[row] ?? k.w[0]!))}`
  const say = (fact: string): string[] => [`${fact} ${out}`, fact]
  // The line that is missing belongs in the loop, so the moth sits at its end.
  if (end && what === 'empty') return finding(k, 'stale-loaf', say(`${LAST(end)} puts anything in \`${id}\`.`), [`Line ${line} makes \`${id}\` empty. What a loop looks at is gone in the next round, unless a line puts it somewhere.`, 'What a loop looks at is gone in the next round, unless a line puts it somewhere.'], { line: end.line })
  if (end && what === 'still') return finding(k, 'stale-loaf', say(`${LAST(end)} gives \`${id}\` another value.`), [`From line ${line} on it is \`${word}\`. A name keeps its first value until a line with \`=\` gives it a new one.`, 'A name keeps its first value until a line with `=` gives it a new one.'], { line: end.line })
  if (end && what === 'count') return finding(k, 'round-rider', [`${LAST(end)} changes \`${id}\`. It is still \`${word}\` from line ${line}.`, `${LAST(end)} changes \`${id}\`.`], 'What grows in a loop gets its new value there, once in every round.', { line: end.line, fix: 'coins = coins + 1' })
  if (last && what === 'unused') return finding(k, 'dropped-result', say(`\`${id}\` is ready on line ${last}, and no line ever uses it.`), 'A value that nobody uses changes nothing. Say in words what this one is for.', { line: last })
  if (what === 'empty') return finding(k, 'stale-loaf', say(`Line ${line} makes \`${id}\` empty, and no line puts anything in it.`), 'What a loop looks at is gone in the next round, unless a line puts it somewhere.', { line })
  if (what === 'still') return finding(k, 'stale-loaf', say(`Line ${line} starts \`${id}\` at \`${word}\`, and no line gives it another value.`), 'A name keeps its first value until a line with `=` gives it a new one.', { line })
  if (what === 'unused') return finding(k, 'dropped-result', say(`\`${id}\` is saved on line ${line}, and no line ever uses it.`), 'A value that nobody uses changes nothing. Say in words what this one is for.', { line })
  if (word) return finding(k, 'loose-end', say(`The \`${word}\` on line ${line} ends with a \`;\`. So the lines in braces below it run ${word === 'if' ? 'every time' : 'only once'}.`), `After the parentheses comes a \`{\`, never a \`;\`.`, { line, fix: word === 'if' ? 'if (n > 3) {' : 'for (int i = 0; i < 3; i++) {' })
  return finding(k, 'dead-end', say(`\`${id}\` on line ${line} has nothing between its braces. I came there and did nothing.`), 'A method does only what stands between its `{` and its `}`.', { line })
}
