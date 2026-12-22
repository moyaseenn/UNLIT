/**
 * The mistakes a house knows by heart.
 *
 * Every job in the town comes with a few programs that people really write by
 * mistake, and a sentence for each about what slipped, told in the house's own
 * story: "counts after looking, so the last knock is free". Whoever makes the
 * same mistake gets to hear that sentence, because no rule can say it better.
 * (Words a person wrote for one mistake beat every other kind of message:
 * docs/research/novices.md, N15.)
 *
 * It is the same mistake when both programs do the same thing on every night.
 * So the known ones are run here on the player's own nights, and one is only
 * believed when it is right where the player is right, and wrong in exactly the
 * same way everywhere else. When the two are also written alike, that is what
 * the program does. When they are not, it is only what it looks like from
 * outside, and that is how it is said.
 */
import type { Lang, RunReport, Task } from '../types'
import { javaRoom, pythonRoom, type Room } from './mini/rehearse'
import { agrees, STEPS } from './mini/slips'
import { Beyond, walk, type Expr, type Stmt } from './mini/tree'

export interface Known {
  code: string
  /** what it does wrong, from a verb on: 'finds the door and goes on knocking' */
  slip: string
}

/** The house's own sentence about this mistake, if the mistake is one it knows. */
export function known(lang: Lang, code: string, task: Task, report: RunReport, files: Record<string, string>, all: readonly Known[]): string | undefined {
  if (lang === 'git' || report.error || !all.length) return undefined
  const roomOf = (text: string): Room => (lang === 'java' ? javaRoom(text, task) : pythonRoom(text, task, files))
  const mine = attempt(() => form(roomOf(code), task)), steps = Math.min(STEPS, 3000 + 20 * report.work)
  // The night that went wrong goes first, since most of the known ones part from the player's program there.
  const nights = [...report.checks].sort((a, b) => Number(a.ok) - Number(b.ok))
  let looks: string | undefined
  for (const k of all) {
    const room = attempt(() => roomOf(k.code))
    if (!room) continue
    if (mine && mine === attempt(() => form(room, task))) return `Your program ${k.slip}.`
    if (!looks && telling(report) && attempt(() => nights.every(c => agrees(room.run(c.index, steps), c, task)))) looks = `It comes out as if your program ${k.slip}.`
  }
  return looks
}

/** Programs that stop with an error, or say the same thing every night, are alike for a hundred reasons. */
const telling = (r: RunReport): boolean => r.checks.every(c => !c.error && c.got !== undefined) && new Set(r.checks.map(c => c.gotText)).size > 1

function attempt<T>(look: () => T): T | undefined {
  try { return look() } catch (e) { if (e instanceof Beyond) return undefined; throw e }
}

/**
 * The program without everything that makes no difference: where things stand on
 * the page, `n += 1` for `n = n + 1`, and what somebody calls the names they
 * made up. Names that the nights use too keep their own.
 */
function form(room: Room, task: Task): string {
  const tree = room.trees.get('') ?? []
  const theirs = new Set(task.checks.flatMap(c => `${c.setup ?? ''}\n${c.call ?? ''}`.match(/[A-Za-z_]\w*/g) ?? []))
  const made = new Map<string, string>()
  const make = (id: string | undefined): void => { if (id && !theirs.has(id) && !made.has(id)) made.set(id, `name ${made.size}`) }
  const target = (t: Expr | undefined): void => { if (t?.k === 'name') make(t.id); else if (t?.k === 'items') t.xs.forEach(target); else if (t?.k === 'star') target(t.x) }
  walk(tree, {
    expr: e => { if (e.k === 'comp') e.gens.forEach(g => target(g.target)); if (e.k === 'lambda') e.params.forEach(p => make(p.name)) },
    stmt: s => {
      if (s.k === 'def') { make(s.name); s.params.forEach(p => make(p.name)) }
      if (s.k === 'set') s.targets.forEach(target)
      if (s.k === 'aug' || s.k === 'for') target(s.target)
      if (s.k === 'with') target(s.as)
      if (s.k === 'local') make(s.name)
      if (s.k === 'try') s.catches.forEach(c => make(c.name))
    },
  })
  const plain = (x: unknown): unknown => {
    if (Array.isArray(x)) return x.map(plain)
    if (typeof x === 'string') return made.get(x) ?? x
    if (!x || typeof x !== 'object') return x
    const s = x as Stmt
    if (s.k === 'aug') return plain({ k: 'set', targets: [s.target], x: { k: 'bin', op: s.op.replace(/=$/, ''), l: s.target, r: s.x } })
    if ((x as Expr).k === 'str') return { k: 'str', v: (x as { v: string }).v }
    return Object.fromEntries(Object.entries(x).filter(([key]) => !PLACE.has(key)).map(([key, v]) => [key, plain(v)]))
  }
  return JSON.stringify(plain(tree))
}
/** Where a thing stands, and how a line was spelled. */
const PLACE = new Set(['line', 'col', 'endLine', 'end', 'at', 'elif'])
