/**
 * Chalk on the sign. The letters are painted and stay as they are. What happens on a line right now (it's being read, it was right, here is the
 * mistake) is one stroke of coloured chalk under it, drawn by hand, a little different on every line and always the same on the same one.
 */
import { StateEffect } from '@codemirror/state'
import { type EditorView, ViewPlugin, type ViewUpdate } from '@codemirror/view'

/** line number -> class: 'l-now', 'l-yes', 'l-no', 'l-err', 'l-from', 'l-dim' */
export const setLight = StateEffect.define<ReadonlyMap<number, string>>()

const NS = 'http://www.w3.org/2000/svg'
/** dry chalk skips over the grain of the wood */
const DRY = '<filter id="dry-chalk" x="-2%" y="-60%" width="104%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".09 .55" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -7 4.6"/><feComposite in="SourceGraphic" operator="in"/></filter>'

/** One stroke from left to right: it starts with a small hook, sags in the middle and runs out thin. */
function stroke(x0: number, x1: number, y: number, thick: number, n: number): string {
  const r = (k: number): number => { const v = Math.sin(n * 91.7 + k * 47.3) * 9973; return (v - Math.floor(v) - 0.5) * thick }
  const at = (t: number, d: number): string => `${(x0 + (x1 - x0) * t).toFixed(1)} ${(y + d).toFixed(1)}`, up = [0.4, 1, 1.15, 0.9, 1.05, 0.5].map(k => k * thick * 0.5), line = [0, 0.02, 0.3, 0.6, 0.9, 1].map((t, i) => [t, r(i) * 0.7 + (i === 0 ? -thick * 0.6 : 0)] as const)
  return `M${line.map(([t, d], i) => at(t, d - up[i]!)).join('L')}L${[...line].reverse().map(([t, d], i) => at(t, d + up[5 - i]!)).join('L')}Z`
}

export const chalk = ViewPlugin.fromClass(
  class {
    svg = document.createElementNS(NS, 'svg')
    light: ReadonlyMap<number, string> = new Map()
    drawn = ''

    constructor(readonly view: EditorView) {
      this.svg.setAttribute('class', 'chalk')
      this.svg.setAttribute('aria-hidden', 'true')
      view.scrollDOM.prepend(this.svg)
      this.later()
    }

    update(u: ViewUpdate): void {
      let again = u.docChanged || u.geometryChanged || u.viewportChanged
      for (const tr of u.transactions) for (const e of tr.effects) if (e.is(setLight)) {
        this.light = e.value
        again = true
      }
      if (again) this.later()
    }

    later(): void {
      this.view.requestMeasure({
        key: this,
        read: view => {
          const box = view.scrollDOM.getBoundingClientRect(), size = parseFloat(getComputedStyle(view.contentDOM).fontSize), rows: string[] = []
          for (const [n, cls] of this.light) {
            if (n < 1 || n > view.state.doc.lines) continue
            const l = view.state.doc.line(n), from = l.from + (l.text.length - l.text.trimStart().length), a = view.coordsAtPos(from, 1), b = view.coordsAtPos(l.to, -1)
            if (a && b && l.text.trim()) rows.push([cls, a.left - box.left + view.scrollDOM.scrollLeft, b.right - box.left + view.scrollDOM.scrollLeft, a.bottom - box.top + view.scrollDOM.scrollTop + size * 0.04, size, n].join('|'))
          }
          return rows
        },
        write: rows => {
          const key = rows.join('\n')
          if (key === this.drawn) return
          this.drawn = key
          this.svg.innerHTML = rows.length ? DRY + rows.map(r => { const [cls = '', a, b, y, size, n] = r.split('|'); return `<path class="${cls}" d="${stroke(Number(a) - Number(size) * 0.1, Number(b) + Number(size) * 0.12, Number(y), Number(size) * 0.13, Number(n))}" filter="url(#dry-chalk)"/>` }).join('') : ''
        },
      })
    }

    destroy(): void {
      this.svg.remove()
    }
  },
)
