/**
 * A line is missing in a loop, and here it is found out where.
 *
 * A name gets its first value above a loop, and no line changes it after that. Then a small line of the usual kind is tried in every place inside the loop:
 * one more, the next thing in the row, the next value. When every night comes out right with it, that place is where the player has to look.
 */
import { finding, type Look, type Rule } from './look'
import { as, isNum, method, num, pass, splice } from './mini/graft'
import type { Rehearsal } from './mini/slips'
import { walk, type Expr, type Stmt } from './mini/tree'
import { endOf, isLoop, moves } from './place'

export interface Gap {
  id: string
  /** the line that gives it its first value */
  from: number
  first: Expr
  /** the line under which one is missing */
  under: number
}

type Def = Stmt & { k: 'def' }
interface Spot { block: Stmt[]; at: number; under: number }

const known = new WeakMap<Rehearsal, { gap: Gap | undefined }>()
export function gapIn(k: Pick<Look, 'c' | 'r'>): Gap | undefined {
  const { r } = k; if (!r) return undefined
  const found = known.get(r) ?? { gap: search(r, k.c.lang === 'java') }
  known.set(r, found)
  return found.gap
}

function search(r: Rehearsal, java: boolean): Gap | undefined {
  const tree = r.room.trees.get(''); if (!tree) return undefined
  const homes: (Def | undefined)[] = [undefined]
  walk(tree, { stmt: s => { if (s.k === 'def') homes.push(s) } })
  for (const home of homes) {
    const block = home ? home.body : tree, own: { s: Stmt; inLoops: Stmt[] }[] = [], all: Stmt[] = []
    walk(block, { stmt: s => all.push(s) })
    walk(block, { stmt: (s, _b, _i, around) => { if (!around.some(a => a.k === 'def' || a.k === 'class') && s.k !== 'def' && s.k !== 'class') own.push({ s, inLoops: around.filter(isLoop) }) } })
    for (const { s, inLoops } of own) {
      const t = s.k === 'set' && s.targets.length === 1 ? s.targets[0] : undefined
      if (s.k !== 'set' || t?.k !== 'name') continue
      const lines = growing(s.x, t, java); if (!lines) continue
      if (all.some(o => o !== s && moves(o, t.id))) continue
      const loops = own.filter(o => isLoop(o.s) && o.s.line > s.line && o.inLoops.length === inLoops.length && inLoops.every((l, i) => o.inLoops[i] === l)).map(o => o.s)
      // `seen` is made in here, and a function further in that calls itself asks what is in it: that goes round and round as well.
      loops.push(...all.filter(d => d.k === 'def' && !inLoops.length && again(d, t.id)))
      for (const loop of loops) {
        const spots = spotsIn(loop)
        for (const line of lines(partsOf(loop, home))) {
          const good = spots.filter(p => r.mends(() => splice(p.block, p.at, 0, line(p.block[Math.max(0, p.at - 1)] ?? loop))))
          if (good.length) return { id: t.id, from: s.line, first: s.x, under: good.at(-1)!.under }
        }
      }
    }
  }
  return undefined
}

/** Does this function call itself, and read this name? */
function again(d: Stmt, id: string): boolean {
  let calls = false, reads = false
  if (d.k === 'def') walk(d.body, { expr: e => { if (e.k === 'call' && e.fn.k === 'name' && e.fn.id === d.name) calls = true; if (e.k === 'name' && e.id === id) reads = true } })
  return calls && reads
}

/** every place inside this loop where one more line could stand */
function spotsIn(loop: Stmt): Spot[] {
  const blocks = new Map<Stmt[], number>()
  walk([loop], { stmt: (s, block, _i, around) => {
    if (s !== loop && !blocks.has(block)) blocks.set(block, around.at(-1)!.line)
    if (isLoop(s) && !s.body.length) blocks.set(s.body, s.line)
  } })
  return [...blocks].flatMap(([block, head]) => block.flatMap((s, i): Spot[] => [{ block, at: i, under: i ? endOf(block.slice(0, i)) : Math.max(head, s.line - 1) }]).concat({ block, at: block.length, under: block.length ? endOf(block) : head }))
}

/** what could go into the name there: the names of this function first, then the pieces written in the loop */
function partsOf(loop: Stmt, home: Def | undefined): Expr[] {
  const seen = new Set<string>(), names: Expr[] = [], pieces: Expr[] = [], tools = new Set<Expr>()
  walk([loop], { expr: e => {
    if (e.k === 'call') tools.add(e.fn)
    if (tools.has(e) || !(e.k === 'name' || e.k === 'sub' || e.k === 'bin' || e.k === 'attr' || e.k === 'call')) return
    const key = JSON.stringify(e, (name, v: unknown) => (['line', 'col', 'end', 'endLine'].includes(name) ? undefined : v))
    if (seen.has(key)) return
    seen.add(key);
    (e.k === 'name' ? names : pieces).push(e)
  } })
  const own = home?.params.map(p => p.name) ?? []
  return [...names.sort((a, b) => Number(own.includes((a as { id: string }).id)) - Number(own.includes((b as { id: string }).id))), ...pieces].slice(0, 14)
}

type Line = (at: Stmt) => Stmt
/** The lines that usually change a name with this first value, the likeliest first. */
function growing(x: Expr, name: Expr, java: boolean): ((parts: Expr[]) => Line[]) | undefined {
  const more = (by: Expr, op = '+'): Line => at => ({ ...pass(at), k: 'aug', target: as(at, { ...name }), op, x: by })
  const put = (tool: string) => (parts: Expr[]): Line[] => parts.filter(p => !(p.k === 'name' && name.k === 'name' && p.id === name.id)).map(p => at => ({ ...pass(at), k: 'expr', x: method(as(at, { ...name }), tool, as(at, { ...p })) }))
  if (isNum(x)) return parts => [more(num(x, 1)), more(num(x, 1), '-'), ...parts.map(p => more(p))]
  if (x.k === 'str' && !x.v) return parts => parts.map(p => more(p))
  if (x.k === 'lit' && x.v === null) return parts => parts.map(p => at => ({ ...pass(at), k: 'set', targets: [as(at, { ...name })], x: as(at, { ...p }) }))
  if (x.k === 'items') return put(x.shape === 'set' ? 'add' : 'append')
  if (x.k === 'call' && !x.args.length && x.fn.k === 'name' && /^(set|list|deque)$/.test(x.fn.id)) return put(x.fn.id === 'set' ? 'add' : 'append')
  if (java && x.k === 'new' && !x.args.length && !x.body && !/Map/.test(x.type)) return put(x.type === 'StringBuilder' ? 'append' : 'add')
  return undefined
}

/** The moth sits on the line under which one is missing. What was missing stays the player's to find. */
export const gap: Rule = k => {
  const g = gapIn(k); if (!g) return undefined
  const { id, from, first, under: line } = g, here = `A line is missing under line ${line}.`
  if (isNum(first)) return finding(k, 'round-rider', `${here} No line in there changes \`${id}\`, so it is still \`${first.v}\`.`, `Line ${from} gives it its first value. What grows in a loop gets a new one in there, round by round.`, { line, fix: id === 'coins' ? 'cups = cups + 1' : 'coins = coins + 1' })
  if (first.k === 'lit') return finding(k, 'stale-loaf', `${here} No line gives \`${id}\` another value, so it stays \`${k.c.lang === 'java' ? 'null' : 'None'}\`.`, `From line ${from} on it is that. A name keeps its first value until a line with \`=\` gives it a new one.`, { line })
  return finding(k, 'stale-loaf', `${here} No line puts anything in \`${id}\`, so it stays empty.`, 'What a loop looks at is gone in the next round, unless a line puts it somewhere.', { line })
}
