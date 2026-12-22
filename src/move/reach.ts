/**
 * How high and how far she gets with one jump, measured with the body itself. Whoever changes how she jumps (body.ts) changes this with it,
 * so the letters always hang where she can get to them (shape.ts) and the keys never send anybody into a hole (ahead.ts).
 *
 * Measured from standing still, with the arrow and the space bar pressed at the same moment: that's how somebody new does it. A run-up gets further.
 */
import { Body, type Ground, type Keys, type Ledge } from './body'

let high = 0, down: { x: number; y: number }[] = []
function measure(): void {
  const floor: Ledge = { id: 'here', x0: -9, x1: 0.05, y: 0, stone: true, lit: true }, ground: Ground = { ledges: () => [floor], ropes: () => [], lines: () => [], min: -99, max: 99 }
  const none: Keys = { left: false, right: false, up: false, down: false, jump: false }, b = new Body(), dt = 1 / 120
  b.put(0, 0); for (let i = 0; i < 12; i++) b.move(dt, none, ground)
  const all: { x: number; y: number }[] = []
  for (let i = 0; i < 400 && b.y > -8; i++) { b.move(dt, { ...none, right: true, jump: true }, ground); all.push({ x: b.x, y: b.y }) }
  high = Math.max(...all.map(p => p.y)); down = all.slice(all.findIndex(p => p.y === high))
}
/** the highest her feet get, in metres */
export const highest = (): number => { if (!high) measure(); return high }
/** How far over she is when she comes down to something this much higher (or lower, below 0). 0: she never gets up there. */
export function farthest(up: number): number {
  if (!high) measure()
  if (up > high) return 0
  // whoever looks for a way asks this thousands of times, so every centimetre is only looked up once
  const cm = Math.min(Math.round(up * 100), Math.floor(high * 100)), known = far.get(cm); if (known !== undefined) return known
  const x = (down.find(p => p.y <= cm / 100) ?? down[down.length - 1]!).x; far.set(cm, x); return x
}
const far = new Map<number, number>()
