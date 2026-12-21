/**
 * The light the code gives off. Under every line of the editor lies the same
 * line drawn three times fatter: a wide flat glow, a narrower one, and one ink
 * line, so the letters stay sharp over any wall, lit or dark. It follows the
 * text by itself and takes the colour of whatever is happening on that line.
 */
import { StateEffect } from '@codemirror/state'
import { type EditorView, ViewPlugin, type ViewUpdate } from '@codemirror/view'

/** line number -> class: 'l-now', 'l-yes', 'l-no', 'l-err', 'l-dim' */
export const setLight = StateEffect.define<ReadonlyMap<number, string>>()

const NS = 'http://www.w3.org/2000/svg'
const canvas = document.createElement('canvas').getContext('2d')!

/** How far below the top of a line its letters stand. */
function baseline(font: string, lineHeight: number): number {
  canvas.font = font
  const m = canvas.measureText('Hxg')
  return (lineHeight - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent
}

export const glow = ViewPlugin.fromClass(
  class {
    svg = document.createElementNS(NS, 'svg')
    light: ReadonlyMap<number, string> = new Map()
    drawn = ''

    constructor(readonly view: EditorView) {
      this.svg.setAttribute('class', 'glow')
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
          const style = getComputedStyle(view.contentDOM)
          const line = view.contentDOM.querySelector('.cm-line')
          const pad = line ? parseFloat(getComputedStyle(line).paddingLeft) : 0
          const size = parseFloat(style.fontSize)
          return { x: view.contentDOM.offsetLeft + parseFloat(style.paddingLeft) + pad, top: view.contentDOM.offsetTop + parseFloat(style.paddingTop), size, lh: view.defaultLineHeight, font: `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`, w: view.contentDOM.scrollWidth, h: view.contentDOM.scrollHeight }
        },
        write: (m, view) => {
          const rows: string[] = []
          const base = baseline(m.font, m.lh)
          for (const { from, to } of view.visibleRanges) {
            for (let pos = from; pos <= to; ) {
              const line = view.state.doc.lineAt(pos)
              const block = view.lineBlockAt(line.from)
              if (line.text.trim()) rows.push(`${this.light.get(line.number) ?? ''}|${(m.top + block.top + base).toFixed(1)}|${line.text}`)
              pos = line.to + 1
            }
          }
          const key = `${m.x}|${m.size}|${m.w}|${m.h}\n${rows.join('\n')}`
          if (key === this.drawn) return
          this.drawn = key
          this.svg.style.width = `${m.w + m.size * 2}px`
          this.svg.style.height = `${m.h + m.size}px`
          this.svg.replaceChildren(
            ...rows.map(r => {
              const [cls = '', y = '0', ...rest] = r.split('|')
              const text = rest.join('|')
              const g = document.createElementNS(NS, 'g')
              g.setAttribute('class', `glow-line ${cls}`)
              for (const k of ['g1', 'g2', 'g3']) {
                const t = document.createElementNS(NS, 'text')
                t.setAttribute('class', k)
                t.setAttribute('x', String(m.x))
                t.setAttribute('y', y)
                t.textContent = text
                g.append(t)
              }
              return g
            }),
          )
        },
      })
    }

    destroy(): void {
      this.svg.remove()
    }
  },
)
