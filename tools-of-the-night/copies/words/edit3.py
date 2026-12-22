import re
p='src/stage/spec.ts'; s=open(p).read()
a=s.index("\n/** Everything that will stand on the sign on this floor"); s=s[:a]
if not s.endswith('\n'): s+='\n'
open(p,'w').write(s)
p='src/game/door.ts'; s=open(p).read()
s=s.replace("import { codesOf, specOf, type StepName } from '../stage/spec'\n","import { needOf } from '../stage/openers'\nimport { specOf, type StepName } from '../stage/spec'\n").replace("stage.expect(...codesOf(spec))","stage.expect(...needOf(spec))")
open(p,'w').write(s)
p='src/stage/openers/index.ts'; s=open(p).read()
s=s.replace("import { openFrame } from '../spec'\n","import { inLetters, shapeOf } from '../../world/shape'\nimport type { Need } from '../plan'\nimport { openFrame, type Spec } from '../spec'\n")
s=s.replace("/** False when it went badly enough","""/** Everything that will stand on the sign on this floor, and how big the biggest answer gets under it. The sizes are made for all of it at once. */
export function needOf(s: Spec): [codes: string[], says: Need['says']] {
  const o = s.opener, printed = s.task.mode === 'stdout' || s.lang !== 'python', all = s.task.checks.flatMap(c => (c.want === undefined ? [] : [inLetters(shapeOf(c.want, printed))]))
  // a dial can be turned to its longest word
  const first = !o ? [] : o.kind === 'toy' ? [fill(o.code, dialsOf(o.code).map(d => d.options.reduce((a, b) => (b.length > a.length ? b : a))))] : [codeOf(o, s.lang)]
  return [[...first, s.starter, s.answers[0] ?? ''], { wide: Math.max(s.any ? 9 : 4, ...all.map(q => q.wide)), high: Math.max(1.4, ...all.map(q => q.high)) }]
}

/** False when it went badly enough""")
open(p,'w').write(s)
p='src/world/shape.ts'; s=open(p).read()
s=s.replace("import type { Json } from '../engine/types'\n","import type { Json } from '../engine/types'\nimport { boardOf } from './lot'\n")
s=s.rstrip('\n')+"""

/** How big a letter of the code font is written on a block, and how wide one is then. */
export const sizeOn = (b: Block): number => Math.min((b.h * 0.94) / 0.95, ((b.w - 2 * Math.min(0.035, b.w * 0.04)) * 0.94) / (Math.max(1, [...b.cell.text].length) * 0.62))
/** The same blocks hung up close together, the way words stand on a page. All in the metres of their house: x from the left edge, y down from the top, and how wide one letter is. */
export interface Hung { at: Map<Block, { x: number; y: number }>; wide: number; high: number; letter: number }
export function hung(blocks: readonly Block[]): Hung {
  const at: Hung['at'] = new Map(), rows = [...new Set(blocks.map(b => b.row))].sort((a, b) => a - b), one = (b: Block): boolean => [...b.cell.text].length < 2 && b.cell.lift === undefined
  const text = blocks.length > 1 && blocks.every(one), line = rows.map(r => blocks.filter(b => b.row === r).sort((a, b) => a.col - b.col))
  let wide = 0, y = 0
  const width = (row: readonly Block[]): number => row.reduce((w, b) => w + b.w, 0) + (text ? 0 : 0.16 * (row.length - 1))
  for (const row of line) wide = Math.max(wide, width(row))
  for (const row of line) {
    const posts = row.some(b => b.cell.lift !== undefined), high = Math.max(...row.map(b => b.h)) + (posts ? 0.65 : 0)
    let x = text ? 0 : (wide - width(row)) / 2
    for (const b of row) { at.set(b, { x, y: y + (posts ? (1 - (b.cell.lift ?? 0)) * 0.65 : 0) }); x += b.w + (text ? 0 : 0.16) }
    y += high + Math.min(0.22, high * 0.16)
  }
  return { at, wide, high: Math.max(0, y), letter: text ? Math.max(...blocks.map(b => b.w)) : Math.min(...blocks.map(b => sizeOn(b) * 0.62)) }
}
/** How wide and how high a shape is then, counted in its own letters. */
export function inLetters(s: Shape): { wide: number; high: number } {
  if (s.kind === 'empty') return { wide: 4, high: 1.4 }
  const h = hung(layout(s, boardOf(0, 1)).filter(b => b.row >= 0))
  return { wide: h.wide / h.letter, high: h.high / h.letter }
}
"""
open(p,'w').write(s)
p='src/stage/floor.ts'; s=open(p).read()
s=s.replace("    stage.expect(codeOf(o))\n","").replace("    stage.expect(spec.starter, spec.answers[0] ?? '')\n","").replace("      stage.editor.setup({ lang: spec.lang, closing: false })\n","      stage.editor.setup({ lang: spec.lang, closing: false })\n      stage.expect(...needOf(spec))\n").replace("import { codeOf, play as playOpener } from './openers'","import { codeOf, needOf, play as playOpener } from './openers'")
open(p,'w').write(s)
p='src/world/world.ts'; s=open(p).read()
s=s.replace("const SIGN = 1\n","")
open(p,'w').write(s)
