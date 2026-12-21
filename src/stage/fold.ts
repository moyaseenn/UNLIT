/**
 * A line of code while it is being worked out. The line folds where it stands:
 * `2 + 4 * 6`, then `2 + 24`, then `26`. It is drawn over the real line, which
 * waits underneath, and it only ever shows what the program really did.
 */
import type { Val } from '../engine/types'

interface Piece {
  /** the columns of the original line this piece stands for */
  c0: number
  c1: number
  text: string
  /** plain code, a value fetched from a lantern, or a value just made */
  kind: 'code' | 'read' | 'made'
  el: HTMLElement
}

export const short = (r: string, max = 26): string => (r.length > max ? `${r.slice(0, max - 1)}…` : r)

export class Fold {
  readonly el = document.createElement('div')
  private pieces: Piece[] = []

  constructor(parent: HTMLElement) {
    this.el.className = 'fold'
    this.el.setAttribute('aria-hidden', 'true')
    parent.append(this.el)
  }

  /** Lift a line off the wall. */
  lift(text: string, x: number, y: number, fontSize: number): void {
    this.el.replaceChildren()
    this.pieces = []
    const start = text.length - text.trimStart().length
    const el = this.piece(text.slice(start), 'code')
    this.pieces.push({ c0: start, c1: text.length, text: text.slice(start), kind: 'code', el })
    this.el.style.cssText = `left:${x}px;top:${y}px;font-size:${fontSize}px`
    this.el.classList.add('on')
  }

  private piece(text: string, kind: Piece['kind']): HTMLElement {
    const el = document.createElement('span')
    el.className = `fold-${kind}`
    el.textContent = text
    this.el.append(el)
    return el
  }

  /** Columns c0..c1 have become a value. Returns where it stands on the screen. */
  become(c0: number, c1: number, v: Val, kind: 'read' | 'made'): DOMRect | null {
    const first = this.pieces.findIndex(p => p.c1 > c0)
    if (first < 0) return null
    let last = first
    while (last + 1 < this.pieces.length && this.pieces[last + 1]!.c0 < c1) last++
    const a = this.pieces[first]!
    const b = this.pieces[last]!
    const fresh: Piece[] = []
    const make = (text: string, k: Piece['kind'], from: number, to: number) => {
      const el = document.createElement('span')
      el.className = `fold-${k}`
      el.textContent = text
      fresh.push({ c0: from, c1: to, text, kind: k, el })
    }
    // Only plain code can be cut in the middle; a value is one thing.
    if (a.kind === 'code' && a.c0 < c0) make(a.text.slice(0, c0 - a.c0), 'code', a.c0, c0)
    const old = this.pieces.slice(first, last + 1).reduce((w, p) => w + p.el.getBoundingClientRect().width, 0)
    make(short(v.r), kind, c0, c1)
    const hot = fresh[fresh.length - 1]!
    if (b.kind === 'code' && b.c1 > c1) make(b.text.slice(c1 - b.c0), 'code', c1, b.c1)
    b.el.after(...fresh.map(p => p.el))
    for (const p of this.pieces.slice(first, last + 1)) p.el.remove()
    this.pieces.splice(first, last - first + 1, ...fresh)
    const now = hot.el.getBoundingClientRect()
    const rest = fresh.filter(p => p !== hot).reduce((w, p) => w + p.el.getBoundingClientRect().width, 0)
    // The rest of the line slides in to meet it.
    const was = Math.max(now.width, old - rest)
    if (was - now.width > 2) hot.el.animate([{ paddingInline: `${(was - now.width) / 2}px` }, { paddingInline: '0px' }], { duration: 190, easing: 'cubic-bezier(.3,.9,.3,1)' })
    hot.el.animate([{ filter: 'brightness(2.4)', transform: 'translateY(-.12em) scale(1.14)' }, { filter: 'brightness(1)', transform: 'none' }], { duration: 260, easing: 'ease-out' })
    return now
  }

  /** The last value the line came down to, if it did. */
  get value(): HTMLElement | null {
    const made = this.pieces.filter(p => p.kind !== 'code')
    return made[made.length - 1]?.el ?? null
  }

  drop(): void {
    this.el.classList.remove('on')
  }
}
