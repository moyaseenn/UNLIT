/**
 * A name that nobody knows, and the line where that began.
 *
 * Python stops where a name is used. When the name was made further up under another spelling, or was never given a first value above the loop that
 * counts it up, the line to change is up there. It is only blamed when the program proves it: a value that was saved and that nobody ever uses.
 */
import { slips } from '../git/spelling'
import { LAST, looseEnd } from './loose'
import { endOf, firstValue, homeAt, isLoop, lostIn, moves, namesSet, readIn, seatIn, stillIn, treeOf, type Lost } from './place'
import { walk, type Stmt } from './mini/tree'
import type { Look, Told } from './python-errors'
import { rowsOf } from './say'

const noText = (row: string): string => row.replace(/(["'])(?:\\.|(?!\1).)*\1/g, '""').replace(/#.*/, '')
const says = (text: string, name: string): boolean => new RegExp(`(?<![\\w.])${name}(?!\\w)`).test(text)
/** two spellings of one word */
const alike = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase() || (Math.max(a.length, b.length) > 2 && slips(a, b) === 1) || (Math.min(a.length, b.length) > 4 && slips(a, b) === 2)
/** where a name stands on its line */
const spanOf = (row: string, name: string): { span: [number, number] | undefined } => { const at = new RegExp(`(?<![\\w.])${name}(?!\\w)`).exec(noText(row))?.index; return at === undefined ? { span: undefined } : { span: [at + 1, at + 1 + name.length] } }

/** how the line that made it is told */
const making = (l: Lost): string => (l.how === 'param' ? `What comes in on line ${l.line} is called \`${l.id}\`` : l.how === 'for' ? `Line ${l.line} calls each one \`${l.id}\`` : `Line ${l.line} makes \`${l.id}\``)

/** `total == 0`: a line that should save something asks, and so the name stays empty. */
export function askedOnly(k: Look): Told | undefined {
  const name = k.m[1]!, tree = k.line && !k.error.file ? treeOf('python', k.code) : undefined, home = tree && homeAt(tree, k.line)
  let at: Stmt | undefined
  if (tree) walk(home ? home.body : tree, { stmt: s => { if (!at && s.k === 'expr' && s.line <= k.line && s.x.k === 'cmp' && s.x.ops[0] === '==' && s.x.l.k === 'name' && s.x.l.id === name) at = s } })
  return at && { line: at.line, span: undefined, species: 'crossed-sign', say: `Line ${at.line} asks with \`==\`, and nobody hears the answer. So \`${name}\` is still a name with nothing in it.`, more: 'To save something under a name, use one `=`.', fix: 'count = 5' }
}

/** `ltae = []`, and further down `late.append(n)`: the name was made with other letters, or under another name, and what was made there is used by nobody. */
export function madeOtherwise(k: Look): Told | undefined {
  const name = k.m[1]!, tree = k.line && !k.error.file ? treeOf('python', k.code) : undefined
  if (!tree) return undefined
  const home = homeAt(tree, k.line), town = noText(k.answer), rows = k.rows.map(noText), at = (l: number) => ({ line: l })
  const saved = (l: Lost): boolean => rows.some((r, i) => i + 1 > l.line && i + 1 !== l.by && says(r, l.id))
  const lost = lostIn(tree, home).filter(l => l.line < k.line && l.id !== name && l.id !== '_' && l.how !== 'aug' && (l.by || !saved(l)))
  const asked = rows.filter((r, i) => i + 1 >= (home?.line ?? 1) && i + 1 <= (home ? endOf(home.body) : rows.length) && says(r, name)).length
  const near = lost.filter(l => alike(l.id, name)), one = near.length === 1 ? near[0]! : undefined
  // Which of the two spellings is the slip: the one that the town does not use, or else the one that stands there only once.
  if (one && (says(town, name) !== says(town, one.id) ? says(town, name) : asked > 1)) {
    return { ...at(one.line), ...spanOf(k.rows[one.line - 1]!, one.id), species: one.id.toLowerCase() === name.toLowerCase() ? 'tall-letter' : 'nearly',
      say: [`${making(one)}, and nobody uses that name. Line ${k.line} asks for \`${name}\`.`], more: one.id.toLowerCase() === name.toLowerCase() ? 'Small letters and capitals are different letters to me, in every name.' : 'Put the two side by side and compare them letter by letter.' }
  }
  if (near.length || (says(town, name) !== says(town, lost[0]?.id ?? name) && !says(town, name))) return undefined
  let made = false
  walk(home ? home.body : tree, { stmt: s => { made ||= s.k === 'set' && namesSet(s).has(name) } })
  // a second value under a name that had one already
  const again = (l: Lost): boolean => l.how === 'set' && rows.some((r, i) => i + 1 < l.line && new RegExp(`^\\s*${l.id}\\s*=(?!=)`).test(r))
  const loops: (Stmt & { k: 'for' })[] = []
  walk(home ? home.body : tree, { stmt: s => { if (s.k === 'for' && s.line < k.line) loops.push(s) } })
  // `for blue in range(len(blue))`: each one got the name of the whole row
  const whole = loops.find(s => s.target.k === 'name' && readIn(s.iter).has(s.target.id) && !lost.some(l => l.line === s.line))
  if (whole?.target.k === 'name') return { ...at(whole.line), ...spanOf(k.rows[whole.line - 1]!, whole.target.id), species: 'wrong-hook', say: `Line ${whole.line} calls each one \`${whole.target.id}\`, and \`${whole.target.id}\` is the whole row already. Line ${k.line} asks for \`${name}\`.`, more: 'The name behind `for` stands for the next one in every round. It needs a name of its own.' }
  // `for g in sieves`, and then `sieve(sand)`
  const many = loops.find(s => s.target.k === 'name' && s.iter.k === 'name' && asked > 1 && s.iter.id === `${name}s` && lost.some(l => l.line === s.line))
  const [first] = many ? lost.filter(l => l.line === many.line) : lost.length === 1 && (lost[0]!.by || again(lost[0]!) || (lost[0]!.how === 'param' && asked > 1 && !made)) && lost[0]!.how !== 'as' ? lost : []
  // `label = loads(label)`, and what comes in is called `text`: the line stays, and the other name helps
  const idle = made && lost.length === 1 && lost[0]!.how === 'param' && !lost[0]!.by ? lost[0]! : undefined
  if (idle) return { species: 'wrong-hook', say: `Line ${k.line} uses \`${name}\`, and it has no value yet. What comes in here is called \`${idle.id}\`, and nobody uses that.`, more: 'Follow each name from the line that makes it to the line that uses it.' }
  if (!first) return undefined
  const over = first.by && !many ? `Line ${first.by} writes over it` : ''
  // `def two_hands(sticks)`, then `sticks = []`, and nothing is called `know`: that second line took the wrong name, or else what comes in is called wrong.
  const comes = new RegExp(`\\bdef\\s+\\w+\\([^)]*(?<!\\w)${name}(?!\\w)`).test(town), taken = over && first.how === 'param' && !comes ? first.by! : 0
  if (taken) return { ...at(taken), ...spanOf(k.rows[taken - 1]!, first.id), species: 'wrong-hook', say: [`Line ${taken} writes over \`${first.id}\`, which came in on line ${first.line}. Nothing is called \`${name}\`.`, `Line ${taken} writes over \`${first.id}\`, and nothing is called \`${name}\`.`], more: 'Follow each name from the line that makes it to the line that uses it.' }
  return { ...at(first.line), ...spanOf(k.rows[first.line - 1]!, first.id), species: 'wrong-hook',
    say: over ? [`${making(first)}. ${over} before anybody uses it, and nothing is called \`${name}\`.`, `${making(first)}. ${over}, and nothing is called \`${name}\`.`] : `${making(first)}, and nobody uses that name. Line ${k.line} asks for \`${name}\`.`,
    more: ['Follow each name from the line that makes it to the line that uses it.'] }
}

/** The night calls `price`, and the only function here is called `prcie`. */
export function calledOtherwise(k: Look): Told | undefined {
  const name = k.m[1]!, tree = k.line ? undefined : treeOf('python', k.code)
  const defs = tree?.filter(s => s.k === 'def' || s.k === 'class') ?? [], read = new Set<string>()
  if (tree) walk(tree, { expr: e => { if (e.k === 'name') read.add(e.id) } })
  const near = defs.filter(d => alike(d.name, name)), idle = defs.filter(d => !read.has(d.name)), one = near.length === 1 ? near[0] : !near.length && idle.length === 1 && defs.length === 1 ? idle[0] : undefined
  if (!one || one.name === name) return undefined
  const tall = one.name.toLowerCase() === name.toLowerCase()
  return { line: one.line, ...spanOf(k.rows[one.line - 1]!, one.name), species: tall ? 'tall-letter' : 'nearly', say: `The night calls \`${name}\`, and nothing here has that name. Line ${one.line} makes \`${one.name}\`.`,
    more: tall ? 'Small letters and capitals are different letters to me, in every name.' : near.length ? 'The name behind `def` has to be the one that is called, letter by letter.' : 'The name behind `def` has to be the one that is called.' }
}

const LISTY = /^\s*\.(append|insert|extend)\b/, SETTY = /^\s*\.add\b/
/** `total += n` in a loop, and no `total` above it: the first value belongs above the line that begins the loop. */
export function aboveLoop(k: Look): Told | undefined {
  const name = k.m[1]!, tree = k.line && !k.error.file ? treeOf('python', k.code) : undefined, loop = tree && firstValue(tree, k.line, name)
  if (!tree || !loop || !isLoop(loop)) return undefined
  // `new = way + new` in `for s in springs`: nobody uses `s`, and nobody needs `new` after the loop. Then that line took the wrong name.
  const home = homeAt(tree, k.line), end = endOf(loop.body), after = k.rows.some((r, i) => i >= end && i < (home ? endOf(home.body) : k.rows.length) && says(noText(r), name))
  if (!after && lostIn(tree, home).some(l => l.how === 'for' && l.line < k.line && l.line >= loop.line && !/\brange\s*\(/.test(k.rows[l.line - 1]!))) return undefined
  // `total` is there above the loop, and `Total` in it: that is only another spelling.
  const above = new Set((home?.params ?? []).map(p => p.name)); walk(home ? home.body : tree, { stmt: s => { if (s.line < loop.line) for (const n of namesSet(s)) above.add(n) } })
  if ([...above].some(n => n !== name && alike(n, name))) return undefined
  const uses: string[] = [], plan = k.rows.findIndex(r => new RegExp(`^class\\s+${name[0]!.toUpperCase()}${name.slice(1)}\\b`).test(r)) + 1
  let counts = false
  walk(loop.body, { stmt: s => { if (moves(s, name)) { uses.push(noText(rowsOf(k.code)[s.line - 1] ?? '')); counts ||= s.k === 'aug' && (s.op === '+' || s.op === '-') && namesSet(s).has(name) } } })
  const behind = uses.map(r => r.slice(new RegExp(`(?<![\\w.])${name}(?!\\w)`).exec(r)!.index + name.length)), Plan = name[0]!.toUpperCase() + name.slice(1)
  const [more, fix] = plan && plan < loop.line ? [`Line ${plan} only says what a \`${Plan}\` is. One has to be made above the loop.`, 'lamp = Lamp()'] : behind.some(r => LISTY.test(r)) ? ['A list that starts empty is `[]`. It has to be there before something goes in.', 'cups = []'] : behind.some(r => SETTY.test(r)) ? ['A set that starts empty is `set()`. It has to be there before something goes in.', 'seen = set()']
    : counts ? [`Give \`${name}\` a value above that line. For a sum that starts with nothing, that is \`0\`.`, 'coins = 0'] : [`Give \`${name}\` its first value above that line, before the first round.`, undefined]
  return { line: loop.line, span: undefined, species: 'empty-jar', say: loop.line === k.line ? `Line ${loop.line} begins the loop with a question about \`${name}\`, and \`${name}\` has no value yet.` : `Line ${loop.line} begins the loop, and \`${name}\` has no value yet. Line ${k.line} already needs one.`, more: more!, ...(fix && { fix }) }
}

/** A `while` that never ends because a line is missing in it, or because a line in it asks where it should save. `line` is where the loop begins. */
export function stuckLoop(k: Look, line: number): Told | undefined {
  const tree = k.error.file ? undefined : treeOf('python', k.code), whiles: (Stmt & { k: 'while' })[] = []
  if (!tree) return undefined
  walk(tree, { stmt: s => { if (s.k === 'while') whiles.push(s) } })
  // A `for` over something of the player's own can hang in a loop that stands elsewhere.
  const own = whiles.find(w => w.line === line), all = own ? [own] : whiles.length === 1 ? whiles : []
  for (const loop of all) {
    let deaf: Stmt | undefined, name = ''
    walk(loop.body, { stmt: s => { if (!deaf && s.k === 'expr' && s.x.k === 'cmp' && s.x.ops[0] === '==' && s.x.l.k === 'name') { deaf = s; name = s.x.l.id } } })
    if (deaf) return { line: deaf.line, span: undefined, say: `Line ${deaf.line} asks with \`==\`, and nobody hears the answer. So \`${name}\` stays as it was, and the \`while\` on line ${loop.line} goes on for ever.`, more: 'To save something under a name, use one `=`.', fix: 'count = 5', species: 'crossed-sign' }
    const still = stillIn(loop), end = endOf(loop.body), seat = seatIn(loop), set = new Set<string>(), inTest = still?.filter(n => readIn(loop.test).has(n)) ?? [], sums = k.rows.slice(loop.line, end).some(r => /^\s*[A-Za-z_]\w*\s*(?:[-+*/%]|\/\/)\s*[\w.]+\s*$/.test(noText(r)))
    if (sums) return undefined
    walk(loop.body, { stmt: s => namesSet(s).forEach(n => set.add(n)) })
    const one = inTest.length === 1 ? inTest[0] : still?.length === 1 ? still[0] : undefined, same = one && !set.has(one)
    if (still) return { line: seat.line, span: undefined, say: [same && `${LAST(seat)} changes \`${one}\`. So the \`while\` on line ${loop.line} never ends.`, same && `${LAST(seat)} changes \`${one}\`.`, `Line ${seat.line} ${seat.out ? 'can already leave the loop' : 'is the last line of the loop'}. By then nothing has changed that the loop asks about, so it goes on for ever.`], more: 'The answer stays the same for ever. One line inside has to bring the loop closer to its end.', fix: 'while n > 0:\n    n = n - 1', species: 'round-rider' }
    // `if first in seen`, and nothing ever goes into `seen`
    const empty = looseEnd(tree, k.code, false, () => false)
    if (empty?.what === 'empty' && empty.end?.line === seat.line) return { line: seat.line, span: undefined, say: `${LAST(seat)} puts anything in \`${empty.id}\`. So the \`while\` on line ${loop.line} goes on for ever.`, more: `Line ${empty.line} makes \`${empty.id}\` empty, and it stays like that.`, species: 'round-rider' }
  }
  return undefined
}
