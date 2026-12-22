/** A question of Glim's with a few answers on paper, always under the code and never over it. */
import { pick, type Ticket } from '../pick'
import type { Rect } from '../plan'
import type { Scene } from '../scene'
import type { Stage } from '../stage'

export const ticketSize = (stage: Stage): number => Math.max(15, stage.plan.u * 2.6)

export interface Chosen {
  ok: boolean
  /** which of the options */
  i: number
  /** A wrong one stays there, crossed out, until everybody has seen what is right. Here it hangs. */
  paper: Rect
  /** The boards of the sign are about to come down under the code, so many lines of them. Is it in their way, it slides down first. */
  room(lines: number): Promise<void>
  /** Everybody has seen what happens: a right one shines and goes, a wrong one is crossed out and stays. */
  verdict(): Promise<void>
  /** and now it goes */
  away(): void
}

/** Is `options[right]` chosen? The order on the screen is mixed, the same way every time. */
export async function choices(s: Scene, question: string, options: string[], right: number, seed: number): Promise<Chosen> {
  const { stage } = s
  const order = shuffled(options.map((_, i) => i), seed)
  const size = ticketSize(stage)
  const low = s.below()
  const gap = size * 0.9
  const wide = (text: string): number => (Math.max(...text.split('\n').map(l => l.length)) * 0.6 + 2.9) * size
  const tall = (text: string): number => (text.split('\n').length * 1.24 + 0.7) * size
  const end = stage.plan.text.x1
  // In a row when it fits under the sign, else one under the other, and in a longer row when that would reach down to the keys.
  const long = order.reduce((w, i) => w + wide(options[i]!) + gap, -gap), heights = options.map(tall), row = long <= end - low.x || low.y + heights.reduce((h, t) => h + t + size * 0.45, 0) > stage.plan.keys.y0
  let { x, y } = row ? s.asks(question, Math.max(...heights), long) : s.asks(question, heights.reduce((h, t) => h + t + size * 0.45, -size * 0.45), Math.max(...options.map(wide)))
  if (row && x + long > end) x = Math.max(stage.plan.u * 2, end - long)
  const tickets: Ticket[] = order.map(i => {
    const text = options[i]!
    const t: Ticket = { text, x, y, hold: 'corner' }
    if (row) x += wide(text) + gap
    else y += tall(text) + size * 0.45
    return t
  })
  const said = await pick(stage.el, tickets, { size, signal: s.signal, keys: stage.prompt.bind(stage), right: end })
  const i = order[said.i]!, ok = i === right, at = tickets[said.i]!
  s.host.sound('paper')
  stage.glim.hide()
  await said.waits()
  const card: Chosen = {
    ok, i, away: said.away,
    async verdict() {
      s.host.sound(ok ? 'right' : 'wrong')
      stage.flame.mood = ok ? 'proud' : 'flat'
      await said.settle(order.indexOf(right), true)
    },
    paper: { x0: at.x, y0: at.y, x1: at.x + wide(options[i]!), y1: at.y + tall(options[i]!) },
    async room(lines) {
      const y = s.below(lines).y, by = y - this.paper.y0
      if (by < 1) return
      this.paper = { ...this.paper, y0: y, y1: this.paper.y1 + by }
      await said.down(y)
    },
  }
  return card
}

export function shuffled<T>(xs: readonly T[], seed: number): T[] {
  const out = [...xs]
  let a = seed * 9301 + 49297
  for (let i = out.length - 1; i > 0; i--) {
    a = (a * 9301 + 49297) % 233280
    const j = Math.floor((a / 233280) * (i + 1))
    ;[out[i], out[j]] = [out[j]!, out[i]!]
  }
  return out
}
