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
  if (lang === 'git' || !all.length) return undefined
  // A program that nobody can read has nothing to compare but its letters.
  const alike = all.find(k => letters(k.code) === letters(code))
  if (alike) return `Your program ${alike.slip}.`
  if (report.error) return undefined
  const rooms = all.map(k => attempt(() => (lang === 'java' ? javaRoom(k.code, task) : pythonRoom(k.code, task, files))))
  const mine = attempt(() => form(lang === 'java' ? javaRoom(code, task) : pythonRoom(code, task, files), task))
  // A mistake that is only in a note for people, `# 10`, is the same one when the same number stands there.
  const same = mine ? rooms.findIndex((r, i) => r && attempt(() => form(r, task)) === mine && (!all[i]!.code.includes('#') || noted(all[i]!.code) === noted(code))) : -1
  if (same >= 0) return `Your program ${all[same]!.slip}.`
  if (!telling(report)) return undefined
  // The night that went wrong goes first, since most of the known ones part from the player's program there. One that goes on for ever is cut off soon.
  const nights = [...report.checks].sort((a, b) => Number(a.ok) - Number(b.ok)), steps = Math.min(STEPS, 3000 + 20 * report.work)
  const looks = rooms.findIndex(r => r && attempt(() => nights.every(c => agrees(r.run(c.index, steps), c, task))))
  return looks >= 0 ? `It comes out as if your program ${all[looks]!.slip}.` : undefined
}

/** What stands there, without the spaces between the words. How far a line is pushed in stays, and so does everything in quotes. */
const letters = (code: string): string => code.split('\n').filter(l => l.trim()).map(l => `${l.search(/\S/)} ${l.trim().replace(/("[^"]*"|'[^']*')|\s+/g, (_all, quoted: string | undefined) => quoted ?? '')}`).join('\n')

const noted = (code: string): string => (code.match(/#.*/g) ?? []).join(' ').replace(/[^\d ]/g, '').trim()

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
  const plain = (x: unknown, key = ''): unknown => {
    if (Array.isArray(x)) return x.map(v => plain(v, key))
    if (typeof x === 'string') return NAMES.has(key) ? made.get(x) ?? x : x
    if (!x || typeof x !== 'object') return x
    const s = x as Stmt | Expr
    if (s.k === 'aug') return plain({ k: 'set', targets: [s.target], x: { k: 'bin', op: s.op.replace(/=$/, ''), l: s.target, r: s.x } })
    if (s.k === 'str') return { k: 'str', v: s.v }
    // sorted, because the reader doesn't write the parts of every line down in the same order
    return Object.fromEntries(Object.entries(x).filter(([part]) => !PLACE.has(part)).sort(([l], [r]) => (l < r ? -1 : 1)).map(([part, v]) => [part, s.k === 'attr' && part === 'name' ? v : plain(v, part)]))
  }
  return JSON.stringify(plain(tree))
}
/** The parts of a tree that hold a name somebody may have made up. */
const NAMES = new Set(['id', 'name', 'names'])
/** Where a thing stands, and how a line was spelled. */
const PLACE = new Set(['line', 'col', 'endLine', 'end', 'at', 'elif'])
