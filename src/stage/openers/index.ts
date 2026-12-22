/** The small games that come before writing. Each one meets the new idea with the hands. */
import type { Opener } from '../../content/town'
import type { Check, Lang, Val } from '../../engine/types'
import { fill, dialsOf } from '../dials'
import { askedOf, givenNames, tonight } from '../given'
import { lantern } from '../lantern'
import type { Scene } from '../scene'
import { inLetters, ROW, shapeOf } from '../../world/shape'
import { SIDE } from '../editor'
import type { Need } from '../plan'
import { openFrame, type Spec } from '../spec'
import { argue, wall } from './argue'
import { carry } from './carry'
import { leap } from './leap'
import { point } from './point'
import { set } from './set'
import { toy } from './toy'

/** The program on the wall while the game is played. */
export function codeOf(o: Opener, lang: Lang = 'python'): string {
  if (o.kind === 'toy') return fill(o.code, dialsOf(o.code).map(d => d.start))
  if (o.kind === 'argue') return openFrame(wall(o, lang)).code
  return 'code' in o ? o.code : ''
}

/** Everything that will stand on the sign on this floor, and how big the biggest answer gets under it. The sizes are made for all of it at once. */
export function needOf(s: Spec): Need {
  const o = s.opener, printed = s.task.mode === 'stdout' || s.lang !== 'python', all = s.task.checks.flatMap(c => (c.want === undefined ? [] : [inLetters(shapeOf(c.want, printed))]))
  // a dial can be turned to its longest word, and one that starts a new line makes the answer higher
  const dials = o?.kind === 'toy' ? dialsOf(o.code) : [], longest = dials.map(d => d.options.reduce((a, b) => (b.length > a.length ? b : a)))
  const first = !o ? [] : o.kind === 'toy' ? [o.code.replace(DIAL, m => `${m}  `)].map(c => fill(c, longest)) : [codeOf(o, s.lang)]
  if (o && 'goal' in o) { const q = inLetters(shapeOf(o.goal, true)); all.push({ ...q, high: q.high + ROW * dials.filter(d => d.options.includes('\\n')).length }) }
  if (o && 'code' in o) all.push(said(first[0]!)) // what the program of the small game says hangs there too
  if (s.any || s.task.checks.every(c => c.want === undefined)) all.push(said(s.answers[0] ?? s.starter))
  const rows = [...first, s.answers[0] ?? ''].map(c => c.split('\n')), gaps = s.starter.split('\n').map((text, i) => (s.holes ?? []).filter(h => h.line === i + 1).reduce((n, h) => n + 2 * SIDE + Math.max(0, (h.wide ?? 3) - (h.c1 - h.c0)), text.length))
  return {
    lines: Math.max(1, ...rows.map(r => r.length), gaps.length), cols: Math.max(18, ...rows.flat().map(l => l.length), ...gaps),
    says: { wide: Math.max(s.any ? 9 : 4, ...all.map(q => q.wide)), high: Math.max(ROW, ...all.map(q => q.high)) },
    lamps: Math.max(+(s.lang === 'git' || s.task.checks.some(c => !!c.call) || [...first, s.starter, s.answers[0] ?? ''].some(c => TIES.test(c))), ...s.task.checks.map(c => across(s, c))),
    order: s.job.length,
    ...(s.like && { like: { wide: Math.max(...s.task.checks.flatMap(c => tonight(s.like!, givenNames(c, s.lang)).split('\n').map(l => l.length))), high: s.like.split('\n').length } }),
    nights: s.task.checks.length < 2 ? 0 : Math.max(7, ...(s.lang === 'git' ? s.task.checks.map(c => c.label?.length ?? 0) : (s.queue?.who ?? []).map(n => n.length))),
  }
}
/** How wide the values of this night are when they hang side by side, in sizes of their letters. */
function across(s: Spec, c: Check): number {
  const asked = askedOf(c.call, s.lang, s.answers[0] ?? s.starter, c.setup), args = (asked?.args ?? []).map((v, k): [string, Val] => [asked!.names[k] ?? '', v])
  const hung = [...givenNames(c, s.lang)].filter(([n]) => !args.length || !asked!.used.includes(n)), question = c.call ? Math.min(30, c.call.length) * 0.6 + 3 : 0
  return [...hung, ...args].reduce((sum, [n, v]) => { const note = s.given[n]; return sum + 1.1 + lantern([n], v, { given: true, ...(typeof note === 'string' && note && { note }) }).w / 10 }, question)
}
const DIAL = /\{\{.+?\}\}/g
/** A line that hangs a value under a name: `cat = "Pickles"`, `int n = 3;`, `a, b = b, a`, `for x in bag:` */
const TIES = /^\s*(?:for\b|(?:[A-Za-z_][\w.<>[\]]*\s+)?[A-Za-z_][\w.]*(?:\[[^=]*\])?(?:\s*,\s*[A-Za-z_][\w.]*)*\s*(?:[-+*/%]|\/\/)?=(?!=))/m
/** About how much a program says: a line for every print, as long as what is in it. */
function said(code: string): { wide: number; high: number } {
  const prints = [...code.matchAll(/\bprint\((.*)\)/g)].map(m => m[1]!.replace(/["'\\]/g, '').length)
  return { wide: Math.max(1, ...prints), high: Math.max(1, prints.length) * ROW }
}

/** False when it went badly enough that a hint should come without being asked for. */
export async function play(s: Scene, o: Opener): Promise<boolean> {
  switch (o.kind) {
    case 'carry':
      return carry(s, o)
    case 'leap':
      return leap(s, o)
    case 'argue':
      return argue(s, o)
    case 'point':
      return point(s, o)
    case 'toy':
      return toy(s, o)
    case 'set':
      return set(s, o)
    case 'none':
      return true
  }
}
