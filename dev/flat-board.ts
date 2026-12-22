/** A building front drawn flat, for working on the stage without the world. */
import type { Board, Cell } from '../src/stage/board'
import { layout, type Block, type Shape } from '../src/world/shape'

export class FlatBoard implements Board {
  readonly el = document.createElement('div')
  private goal: Shape | null = null
  private said: Shape | null = null
  private lit = false
  private at_: Cell | null = null
  private rope = document.createElement('div')

  constructor(parent: HTMLElement, private rect: () => { x0: number; y0: number; x1: number; y1: number }) {
    this.el.className = 'flat'
    parent.append(this.el)
    this.rope.className = 'ropes'
    parent.append(this.rope)
  }

  /** Hooks from -3 to 12, as ropes in front of the building. */
  hooks(now: Record<string, number | null>, goal: Record<string, number>): void {
    const r = this.rect()
    const y = (n: number): number => r.y1 - ((n + 3) / 15) * (r.y1 - r.y0)
    const all = [...new Set([...Object.keys(now), ...Object.keys(goal)])]
    this.rope.innerHTML = all
      .map((n, i) => {
        const x = r.x0 + ((i + 1) / (all.length + 1)) * (r.x1 - r.x0)
        const at = now[n]
        const line = `position:absolute;left:${x}px;width:4px;margin-left:-2px;background:#160c2c;top:${r.y0}px;height:${(at ?? 12) === null ? 0 : y(at ?? 12) - r.y0}px`
        const want = goal[n] === undefined ? '' : `<div style="position:absolute;left:${x - 46}px;top:${y(goal[n]!)}px;width:92px;height:12px;border:3px dashed #b9b2ff;border-radius:4px"></div>`
        return `${want}<div style="${line}"></div><div style="position:absolute;left:${x - 40}px;top:${y(at ?? 12)}px;width:80px;height:16px;background:${at === null ? '#554' : '#ffb340'};border:3px solid #160c2c;border-radius:4px;transition:top .3s;font:700 13px 'Unlit Code';text-align:center;line-height:12px">${n} ${at ?? '?'}</div>`
      })
      .join('')
  }

  want(s: Shape | null): void {
    this.goal = s
    this.draw()
  }
  got(s: Shape | null): void {
    this.said = s
    this.draw()
  }
  solid(on: boolean): void {
    this.lit = on
    this.draw()
  }
  moth(at: Cell | null): void {
    this.at_ = at
    this.draw()
  }
  touch(): void {}
  at(): Cell | null {
    return null
  }

  /** Longer than the sign was measured for: its own words get all of it (as in src/world/answers.ts). */
  private over(): boolean {
    const g = this.goal, t = this.said
    if (!g || !t || g.kind !== 'text' || t.kind !== 'text') return false
    const goal = this.stand(g)
    return t.rows.some((row, r) => { const here = goal.filter(b => b.row === r), last = here[here.length - 1]; return !!last && last.x + last.w * (row.length - here.length + 1) > 10.15 })
  }
  private stand(s: Shape): Block[] {
    // The front is 10 metres wide; a floor is 4.2 high.
    return layout(s, { from: { x0: 0, x1: 2, y: 0 }, to: { x0: 8, x1: 10, y: 4.2 }, x0: 0, x1: 10 })
  }
  private px(x: number, y: number): { x: number; y: number } {
    const r = this.rect()
    const k = (r.x1 - r.x0) / 10
    const mid = (r.y0 + r.y1) / 2
    return { x: r.x0 + x * k, y: mid + (2.1 - y) * k }
  }

  spot(row: number, col: number): { x: number; y: number } {
    const has = (s: Shape | null) => s?.rows[row]?.[col] !== undefined
    const s = has(this.goal) && !this.over() ? this.goal : has(this.said) ? this.said : null
    const b = s && this.stand(s).find(b => b.row === row && b.col === col)
    if (!b) {
      const last = (this.goal ? this.stand(this.goal) : []).filter(b => b.row === row).pop()
      return last ? this.px(Math.min(10, last.x + last.w * (1.5 + col - last.col)), last.y - last.h / 2) : this.px(5, 2.1)
    }
    return this.px(b.x + b.w / 2, b.y - b.h / 2)
  }

  private draw(): void {
    this.el.replaceChildren()
    const r = this.rect()
    const k = (r.x1 - r.x0) / 10
    const put = (b: Block, cls: string, text: string) => {
      const p = this.px(b.x, b.y)
      const d = document.createElement('div')
      d.className = `block ${cls}`
      d.style.cssText = `left:${p.x}px;top:${p.y}px;width:${b.w * k}px;height:${b.h * k}px;font-size:${Math.min(b.h * k * 0.82, (b.w * k) / Math.max(1, text.length) / 0.6)}px;line-height:${b.h * k}px`
      d.textContent = text
      this.el.append(d)
    }
    const goal = this.goal && !this.over() ? this.stand(this.goal) : []
    for (const b of goal) put(b, 'goal', b.cell.tag ? `${b.cell.tag} ${b.cell.text}` : b.cell.text)
    const base = this.goal && this.said && this.goal.kind === this.said.kind ? this.goal : this.said
    if (this.said && base) {
      const own = this.stand(this.said)
      for (const b of own) {
        const g = goal.find(x => x.row === b.row && x.col === b.col)
        const same = g && g.cell.text === b.cell.text
        const row = goal.filter(x => x.row === b.row)
        const spare = row.length ? { ...row[row.length - 1]!, x: row[row.length - 1]!.x + row[row.length - 1]!.w * (b.col - row.length + 1) } : b
        put({ ...(g ?? (goal.length && this.goal!.kind === 'text' ? spare : b)), cell: b.cell }, this.lit ? 'got solid' : same || !this.goal ? 'got' : 'got other', b.cell.tag ? `${b.cell.tag} ${b.cell.text}` : b.cell.text)
      }
    }
    if (this.at_) {
      const p = this.spot(this.at_.row, this.at_.col)
      const d = document.createElement('div')
      d.className = 'mothspot'
      d.style.cssText = `left:${p.x}px;top:${p.y}px`
      this.el.append(d)
    }
  }
}
