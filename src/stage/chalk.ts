/**
 * Chalk on the sign. The letters are painted and stay as they are. What happens on a line right now (it's being read, it was right, here is the
 * mistake) is one stroke of coloured chalk under it, a little different on every line and always the same on the same one. A hand draws it from left
 * to right, and wipes it away the same way. A word that's wrong has a wavy one of its own, and then the rest of its line has none.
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

/** A wavy one, under a word that's wrong. */
function wave(x0: number, x1: number, y: number, thick: number): string {
  const long = x1 - x0, n = Math.max(2, Math.round(long / (thick * 4.4))), steps = n * 6, up: string[] = [], down: string[] = []
  for (let i = 0; i <= steps; i++) { const t = i / steps, at = y + Math.sin(t * n * Math.PI * 2) * thick * 0.72, half = thick * (0.3 + 0.24 * Math.min(1, 6 * t, 6 * (1 - t))); up.push(`${(x0 + long * t).toFixed(1)} ${(at - half).toFixed(1)}`); down.unshift(`${(x0 + long * t).toFixed(1)} ${(at + half).toFixed(1)}`) }
  return `M${[...up, ...down].join('L')}Z`
}

export const chalk = ViewPlugin.fromClass(
  class {
    svg = document.createElementNS(NS, 'svg')
    light: ReadonlyMap<number, string> = new Map()
    /** what is there now: line number -> how it is drawn, and its stroke */
    drawn = new Map<string, { how: string; path: SVGPathElement }>()

    constructor(readonly view: EditorView) {
      this.svg.setAttribute('class', 'chalk')
      this.svg.setAttribute('aria-hidden', 'true')
      this.svg.innerHTML = DRY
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
          const box = view.scrollDOM.getBoundingClientRect(), size = parseFloat(getComputedStyle(view.contentDOM).fontSize), rows: string[] = [], waved = new Set<number>()
          const words: { n: number; pale: boolean; x0: number; x1: number; y: number }[] = []
          for (const word of view.contentDOM.querySelectorAll('.c-wrong')) { // (a word of several colours comes in several pieces, and gets one stroke all the same. On a pale strip there's less room under its feet)
            const q = word.getBoundingClientRect(), n = view.state.doc.lineAt(view.posAtDOM(word)).number, last = words.at(-1); if (last?.n === n && q.left - last.x1 < 3) { last.x1 = q.right; continue }
            const gap = [...view.contentDOM.querySelectorAll<HTMLElement>('.c-room')].filter(r => r.compareDocumentPosition(word) & Node.DOCUMENT_POSITION_FOLLOWING).at(-1), pale = !!gap && gap.dataset.end !== 'yes'
            words.push({ n, pale, x0: q.left, x1: q.right, y: q.bottom + size * (pale ? -0.15 : 0.06) }); waved.add(n)
          }
          for (const [i, q] of words.entries()) rows.push([`l-err wave${q.pale ? ' pale' : ''}`, q.x0 - box.left + view.scrollDOM.scrollLeft, q.x1 - box.left + view.scrollDOM.scrollLeft, q.y - box.top + view.scrollDOM.scrollTop, size, `${q.n} ${i}`].join('|'))
          for (const [n, cls] of this.light) {
            if (n < 1 || n > view.state.doc.lines || (waved.has(n) && cls.includes('l-err'))) continue
            const l = view.state.doc.line(n), from = l.from + (l.text.length - l.text.trimStart().length), a = view.coordsAtPos(from, 1), b = view.coordsAtPos(l.to, -1)
            if (a && b && l.text.trim()) rows.push([cls, a.left - box.left + view.scrollDOM.scrollLeft, b.right - box.left + view.scrollDOM.scrollLeft, a.bottom - box.top + view.scrollDOM.scrollTop + size * 0.13, size, n].join('|'))
          }
          return rows
        },
        write: rows => {
          const now = new Map(rows.map(r => [r.slice(r.lastIndexOf('|') + 1), r]))
          for (const [n, was] of this.drawn) if (!now.has(n)) { this.drawn.delete(n); was.path.classList.add('wiped'); setTimeout(() => was.path.remove(), 320) }
          for (const [n, how] of now) {
            const was = this.drawn.get(n)
            if (was?.how === how) continue
            const [cls = '', a, b, y, size] = how.split('|'), path = was?.path ?? document.createElementNS(NS, 'path')
            path.setAttribute('class', cls)
            path.setAttribute('d', cls.includes('wave') ? wave(Number(a), Number(b), Number(y), Number(size) * (cls.includes('pale') ? 0.09 : 0.13)) : stroke(Number(a) - Number(size) * 0.1, Number(b) + Number(size) * 0.12, Number(y), Number(size) * 0.13, Number(n)))
            path.setAttribute('filter', 'url(#dry-chalk)')
            if (!was) this.svg.append(path)
            this.drawn.set(n, { how, path })
          }
        },
      })
    }

    destroy(): void {
      this.svg.remove()
    }
  },
)
