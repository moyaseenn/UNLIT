/**
 * Chalk on the sign. The letters are painted and stay as they are. What happens on a line right now (it's being read, it was right, here is the
 * mistake) is one stroke of coloured chalk under it, a little different on every line and always the same on the same one. A hand draws it from left
 * to right, and wipes it away the same way. When only one word of the line is meant, the stroke lies under that word.
 */
import { StateEffect } from '@codemirror/state'
import { type EditorView, ViewPlugin, type ViewUpdate } from '@codemirror/view'

/** line number -> class: 'l-now', 'l-yes', 'l-no', 'l-err', 'l-from', 'l-dim', and behind an @ the letters that are meant ('l-err@6-14'), counted from 0 */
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
          const size = parseFloat(getComputedStyle(view.contentDOM).fontSize), rows: string[] = []
          for (const [n, how] of this.light) {
            const [cls = '', word] = how.split('@')
            if (n < 1 || n > view.state.doc.lines || cls.startsWith('l-dim')) continue // (a dark line has no stroke, it's only dark)
            const l = view.state.doc.line(n), [c0 = 0, c1 = 0] = word?.split('-').map(Number) ?? [l.text.length - l.text.trimStart().length, l.text.length]
            const from = l.from + Math.min(c0, l.text.length), a = view.coordsAtPos(from, 1), b = view.coordsAtPos(Math.max(from, l.from + Math.min(c1, l.text.length)), -1)
            const at = view.domAtPos(from).node, row = (at instanceof HTMLElement ? at : at.parentElement)?.closest<HTMLElement>('.cm-line'), r = row?.getBoundingClientRect()
            if (!a || !b || !row || !r?.width || !l.text.trim()) continue
            // where the line lies on the flat page: the sign may be swinging right now, or the picture still on its way, and the stroke swings along with it anyway
            const kx = row.offsetWidth / r.width, ky = row.offsetHeight / r.height
            let x = 0, y = 0
            for (let e: HTMLElement | null = row; e && e !== view.scrollDOM; e = e.offsetParent as HTMLElement | null) { x += e.offsetLeft; y += e.offsetTop }
            // a stroke under a single letter, or behind the last one where something is missing, is still long enough to be seen
            const x0 = x + (a.left - r.left) * kx, x1 = x + (b.right - r.left) * kx, more = word ? Math.max(0, size * (c0 >= l.text.length ? 0.66 : 1) - (x1 - x0)) : 0, left = c0 >= l.text.length ? 0 : more / 2
            rows.push([word ? `${cls} word` : cls, ...[x0 - left, x1 + more - left, y + (a.bottom - r.top) * ky + size * 0.13].map(v => v.toFixed(1)), size, n].join('|'))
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
            path.setAttribute('d', stroke(Number(a) - Number(size) * 0.1, Number(b) + Number(size) * 0.12, Number(y), Number(size) * (cls.endsWith('word') ? 0.16 : 0.13), Number(n)))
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
