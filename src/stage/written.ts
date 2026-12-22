/**
 * What stands on the sign, read from the page: every word of the program with its place and its colour, every pale strip a missing word or a
 * value lies on, and every dial. The page keeps the real text, for typing and for the cursor, but it doesn't show it: the world paints it on the planks (world/writing.ts).
 */
import type { Dial } from '../world/dial'
import type { Run, Strip, Typing, Written } from '../world/writing'
import { type Editor, SIDE } from './editor'
import type { Fold, Piece } from './fold'
import { FACE, LETTER, NUMBERS } from './plan'

/** what is painted on a pale strip, and the numbers of the lines */
const DARK = 0x24123f, NUMBER = 0xc79a68
/** the line where one types: on the dark planks and on a pale strip */
const MUSTARD = 0xf2b632, RED = 0xc4283f
interface Cell { ch: string; ink: number; hot: boolean }
const inkOf = (el: Element): number => { const c = getComputedStyle(el).color.match(/[\d.]+/g) ?? []; return (Number(c[0]) << 16) | (Number(c[1]) << 8) | Number(c[2]) }

/** Every letter of a line with its colour. */
function cells(line: HTMLElement): Cell[] {
  const out: Cell[] = [], walk = document.createTreeWalker(line, NodeFilter.SHOW_TEXT)
  for (let t; (t = walk.nextNode() as Text | null); ) {
    const by = t.parentElement!, ink = inkOf(by), hot = !!by.closest('.l-hot')
    for (const ch of t.data) out.push({ ch, ink, hot })
  }
  return out
}

/** fold: the line that is being worked out right now stands there folded */
export function written(editor: Editor, fold: Fold): Written {
  const runs: Run[] = [], strips: Strip[] = [], dials: Dial[] = [], typing: Typing[] = [], { top, page } = editor, { state, hasFocus } = editor.view, head = state.selection.main.head, writes = hasFocus && !state.readOnly
  for (const line of editor.view.contentDOM.querySelectorAll<HTMLElement>('.cm-line')) {
    // a whole program can be longer than its board: a line above or below it isn't painted
    const no = editor.view.state.doc.lineAt(editor.view.posAtDOM(line)).number, row = no - top + 1; if (page.rows && (row < 1 || row > page.rows)) continue
    const dim = Number(getComputedStyle(line).opacity), all = cells(line), gaps = editor.gaps(no), here = writes && state.doc.lineAt(head).number === no ? head - state.doc.line(no).from : -1
    const typed = (c: number, x: number): void => { if (c === here && fold.row !== no) typing.push({ row, at: x, ink: gaps.length ? RED : MUSTARD, now: true }) }
    if (page.rows) { const text = String(no); runs.push({ row, at: -(FACE.left + NUMBERS.gap) / LETTER - text.length * NUMBERS.size, text, ink: NUMBER, on: false, dim: 0.8, size: NUMBERS.size }) }
    let at = 0
    const code = (a: number, b: number, end: boolean): void => {
      let run: Run | null = null, from = gaps.some(g => g.c0 < a && g.c1 > a) ? at : -1
      const close = (): void => { strips.push({ row, from, to: at }); from = -1; run = null }
      for (let c = a; c <= b; c++) {
        const d = gaps.find(g => g.dial && g.c0 === c)
        if (d) { const to = at + d.before + d.c1 - d.c0 + d.after; dials.push({ row, from: at, to, text: all.slice(c, d.c1).map(x => x.ch).join(''), ...d.dial! }); at = to; run = null; c = d.c1 - 1; continue }
        for (const g of gaps) if (!g.dial) {
          if (from >= 0 && g.c1 === c && g.c0 < c) { typed(c, at + 0.1); at += g.after; close() } // (beside the word, never on its first or last letter)
          if (g.c0 === c && (c < b || end)) {
            from = at; at += g.before; run = null
            if (g.c1 === c) { if (c !== here) typing.push({ row, at, ink: RED, now: false }); else typed(c, at); at += g.after; close() }
          }
        }
        if (from >= 0 || !gaps.length) typed(c, gaps.some(g => g.c0 === c) ? at - 0.16 : at)
        const cell = all[c]
        if (c === b || !cell) continue
        const ink = from >= 0 ? DARK : cell.ink, glow = cell.hot ? 2 : dim, last: Run | null = run
        if (last && (last as Run).ink === ink && (last as Run).dim === glow) (last as Run).text += cell.ch
        else runs.push((run = { row, at, text: cell.ch, ink, on: from >= 0, dim: glow }))
        at++
      }
      if (from >= 0) close()
    }
    const pieces: Piece[] = fold.row === no ? fold.pieces : [{ c0: 0, c1: all.length, text: '', value: false, was: 0, since: 0 }]
    pieces.forEach((p, i) => {
      if (!p.value) return code(p.c0, p.c1, i === pieces.length - 1)
      const wide = fold.wide(p)
      strips.push({ row, from: at, to: at + wide })
      runs.push({ row, at: at + SIDE, text: p.text.slice(0, Math.max(0, Math.floor(wide - 2 * SIDE + 0.05))), ink: DARK, on: true, dim: 1 })
      at += wide
    })
  }
  return { runs, strips, dials, typing, other: editor.rewritten() }
}
