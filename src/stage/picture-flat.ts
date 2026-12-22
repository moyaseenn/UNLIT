/**
 * The picture drawn flat, as SVG, where there is no street to build it in: on the workshop page (dev/floor.html). The same things stand in the same
 * places and move the same way as the painted ones (world/shelf.ts).
 */
import { flat, tag, type Bit } from './bits'
import { INK } from './lantern'
import type { Pose, Show } from './picture'
import type { Line, Pt, View } from './views'

const NS = 'http://www.w3.org/2000/svg'
const f = (n: number): string => String(+n.toFixed(1))
const KIND: Record<Line['is'], string> = { rope: 'rope', lit: 'rope lit', back: 'rope back', beam: 'beam', road: 'road', way: 'road way', head: 'head', headway: 'head way' }
const g = (of?: SVGElement): SVGGElement => { const e = document.createElementNS(NS, 'g'); of?.append(e); return e }

export class Flat implements Show {
  readonly el = document.createElementNS(NS, 'svg')
  private back = g(this.el); private all = g(this.el); private ties = g(this.all); private stand = g(this.all); private over = g(this.all)
  private things = new Map<string, { el: SVGGElement; cord: SVGPathElement; in: SVGGElement; z: number }>()
  private lines = new Map<string, SVGGElement>()
  private sparks = new Map<string, SVGGElement>()
  constructor(parent: HTMLElement) { this.el.setAttribute('class', 'picture'); this.el.setAttribute('role', 'img'); this.el.style.display = 'none'; parent.append(this.el) }

  board(at: { x0: number; y0: number; x1: number; y1: number } | null, tags: View['tags']): void {
    this.el.style.display = at ? '' : 'none'; if (!at) return
    const w = at.x1 - at.x0, h = at.y1 - at.y0; let x = 24
    const names = tags.map(t => { const b = tag(t.name, t.look); x += (b.w * 1.4) / 2; const s = `<g transform="translate(${f(at.x0 + x)} ${f(at.y0 + 27)}) scale(1.4)">${flat(b)}</g>`; x += (b.w * 1.4) / 2 + 8; return s }).join('')
    this.back.innerHTML = `<path d="M${f(at.x0 + w * 0.12)} ${f(at.y0)}V0M${f(at.x0 + w * 0.88)} ${f(at.y0)}V0" stroke="#f6e7c6" stroke-width="2.4"/><path d="M${f(at.x0)} ${f(at.y0)}h${f(w)}v${f(h)}h${f(-w)}z" fill="#262f3c" stroke="${INK}" stroke-width="3"/><path d="M${f(at.x0 + 6.5)} ${f(at.y0 + 6.5)}h${f(w - 13)}v${f(h - 13)}h${f(13 - w)}z" fill="none" stroke="#a8622f" stroke-width="11"/>${names}`
  }
  aim(k: number, x: number, y: number): void { this.all.setAttribute('transform', `translate(${f(x)} ${f(y)}) scale(${k.toFixed(4)})`) }
  thing(k: string, bits: readonly Bit[] | null): void {
    let t = this.things.get(k); if (!bits) { t?.el.remove(); this.things.delete(k); return }
    if (!t) { const el = g(this.stand), cord = document.createElementNS(NS, 'path'); cord.setAttribute('stroke', '#f6e7c6'); cord.setAttribute('stroke-width', '1.6'); el.append(cord); t = { el, cord, in: g(el), z: 0 }; this.things.set(k, t) }
    t.in.innerHTML = bits.map(flat).join('')
  }
  pose(k: string, p: Pose): void {
    const t = this.things.get(k); if (!t) return
    t.el.setAttribute('transform', `translate(${f(p.x)} ${f(p.y)})`); t.in.setAttribute('transform', `rotate(${f((p.lean * 180) / Math.PI)} 0 -26) scale(${Math.max(0.03, Math.abs(Math.cos((p.turn * Math.PI) / 180))).toFixed(3)} 1)`)
    t.cord.setAttribute('d', p.cord > 0 ? `M0 -700V${f(-10 - (1 - p.cord) * 300)}` : '')
    if (t.z !== p.z || !t.el.nextSibling) { t.z = p.z; const after = [...this.things.values()].filter(o => o !== t && o.z > p.z).sort((a, b) => a.z - b.z)[0]; this.stand.insertBefore(t.el, after?.el ?? null) }
  }
  line(k: string, is: Line['is'], runs: Pt[][] | null): void {
    let e = this.lines.get(k); if (!runs) { e?.remove(); this.lines.delete(k); return }
    if (!e) { e = g(this.ties); e.append(document.createElementNS(NS, 'path'), document.createElementNS(NS, 'path')); this.lines.set(k, e) }
    e.setAttribute('class', KIND[is]); const d = runs.map(r => r.map((p, i) => `${i ? 'L' : 'M'}${f(p.x)} ${f(p.y)}`).join('') + (is.startsWith('head') ? 'z' : '')).join(''); for (const p of e.children) p.setAttribute('d', d)
  }
  spark(k: string, at: Pt | null): void {
    let e = this.sparks.get(k); if (!at) { e?.remove(); this.sparks.delete(k); return }
    if (!e) { e = g(this.over); e.innerHTML = `<circle r="11" fill="#ffce52" opacity=".3"/><circle r="5.5" fill="#fff0c4" stroke="${INK}" stroke-width="1.6"/>`; this.sparks.set(k, e) }
    e.setAttribute('transform', `translate(${f(at.x)} ${f(at.y)})`)
  }
  look(at: Pt): void {
    const e = document.createElementNS(NS, 'circle'); e.setAttribute('cx', f(at.x)); e.setAttribute('cy', f(at.y)); e.setAttribute('fill', 'none'); e.setAttribute('stroke', '#fff0c4'); this.over.append(e)
    e.animate([{ r: '12px', opacity: 0.95, strokeWidth: '4px' }, { r: '26px', opacity: 0, strokeWidth: '1px' }], { duration: 420, easing: 'ease-out' }).finished.finally(() => e.remove())
  }
}
