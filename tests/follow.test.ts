import { describe, expect, it } from 'vitest'
import { Body, type Ground, type Keys, type Ledge, type Line } from '../src/move/body'
import { Follow, Glide, view, type Spot, type View } from '../src/world/follow'

// The camera from picture to picture, with her real body and real keys. The numbers it has to keep are in docs/research/real/camera.md.
const none: Keys = { left: false, right: false, up: false, down: false, jump: false }
const street: Ledge = { id: 'street', x0: -500, x1: 500, y: 0, stone: true, lit: true }
const land = (ledges: Ledge[], lines: Line[] = []): Ground => ({ ledges: () => ledges, ropes: () => [], lines: () => lines, min: -490, max: 490 })
interface Pic { t: number; s: number; lift: number; back: number; near: number; x: number; y: number }

function play(ground: Ground, seconds: number, keys: (t: number) => Partial<Keys>, o: { fps?: number; x?: number; y?: number; each?: (t: number, b: Body, f: Follow) => void } = {}): Pic[] {
  const fps = o.fps ?? 60, b = new Body(), f = new Follow(() => 0), out: Pic[] = [], at: Spot = { s: 0, lift: 0, back: 0, near: 0 }
  b.put(o.x ?? 0, (o.y ?? 0) + 0.01); f.put(b); for (let i = 0; i < 60; i++) b.move(1 / 60, none, ground, dt => f.tick(dt, b, ground))
  for (let i = 0; i < Math.round(seconds * fps); i++) { o.each?.(i / fps, b, f); b.move(1 / fps, { ...none, ...keys(i / fps) }, ground, dt => f.tick(dt, b, ground)); const d = b.drawn(); f.at(b.between, at); out.push({ t: (i + 1) / fps, ...at, x: d.x, y: d.y }) }
  return out
}
/** how hard the camera's speed changes (m/s²), and how suddenly that changes */
function hard(p: Pic[], of: 's' | 'lift'): { change: number; kink: number } {
  let change = 0, kink = 0, v = 0, a = 0
  for (let i = 1; i < p.length; i++) { const dt = p[i]!.t - p[i - 1]!.t, nv = (p[i]![of] - p[i - 1]![of]) / dt, na = (nv - v) / dt; if (i > 1) change = Math.max(change, Math.abs(na)); if (i > 2) kink = Math.max(kink, Math.abs(na - a) / dt); v = nv; a = na }
  return { change, kink }
}
const turns = (t: number): Partial<Keys> => (t < 1.2 ? { right: true } : Math.floor((t - 1.2) / 0.38) % 2 ? { right: true } : { left: true })

describe('the camera in the street', () => {
  it('starts and turns without a kink', () => {
    const run = hard(play(land([street]), 4, t => (t < 1.5 ? { right: true } : t < 2.2 ? {} : { left: true })), 's'), turn = hard(play(land([street]), 5, turns), 's')
    expect(run.change).toBeLessThan(40); expect(run.kink).toBeLessThan(500) // it was 484 and 29,000
    expect(turn.change).toBeLessThan(60); expect(turn.kink).toBeLessThan(700) // it was 492 and 29,000
  })
  it("doesn't swing along when she goes a step back and forth, and doesn't nod when she jumps on the spot", () => {
    const steps = play(land([street]), 6, t => ({ right: t % 0.6 < 0.1, left: t % 0.6 > 0.29 && t % 0.6 < 0.4 })), wide = (of: 'x' | 's'): number => Math.max(...steps.map(p => p[of])) - Math.min(...steps.map(p => p[of]))
    expect(wide('x')).toBeGreaterThan(0.5); expect(wide('x')).toBeLessThan(1.6); expect(wide('s')).toBeLessThan(wide('x')) // it was 5 m
    const hop = play(land([street]), 3, t => ({ jump: t % 0.9 < 0.5 }))
    expect(Math.max(...hop.map(p => p.y))).toBeGreaterThan(2.5); expect(Math.max(...hop.map(p => Math.abs(p.lift)))).toBeLessThan(0.001)
  })
  it('is the same camera on a slow and on a quick screen', () => {
    const roof: Ledge = { id: 'roof', x0: -20, x1: 3, y: 11, lit: true }, keys = (t: number): Partial<Keys> => ({ right: t > 0.199 && t < 1.699, left: t > 1.999, jump: t > 2.499 && t < 2.799 }) // times that every one of these screens has a picture for
    const [slow, usual, quick] = [30, 60, 120].map(fps => play(land([street, roof]), 4, keys, { fps, y: 11 })) as [Pic[], Pic[], Pic[]]
    for (let i = 0; i < slow.length; i++) for (const q of [usual[i * 2 + 1]!, quick[i * 4 + 3]!]) { expect(Math.abs(slow[i]!.s - q.s)).toBeLessThan(0.02); expect(Math.abs(slow[i]!.lift - q.lift)).toBeLessThan(0.02) }
  })
  it('never loses her in a fall, and brakes before the ground', () => {
    for (const high of [3, 7, 11, 30]) {
      const roof: Ledge = { id: 'roof', x0: -20, x1: 1, y: high, lit: true }, p = play(land([street, roof]), 5, t => ({ right: t < 1 }), { y: high }), h = hard(p, 'lift')
      expect(Math.max(...p.map(q => q.lift - q.y)), `${high} m`).toBeLessThan(1.6); expect(h.kink, `${high} m`).toBeLessThan(2500) // the picture shows 2.1 m below the line she stands on
      const down = p.findIndex(q => q.y === 0); expect(Math.abs((p[down + 1]!.lift - p[down]!.lift) * 60), `${high} m`).toBeLessThan(high > 5 ? 12 : 8) // slower than she was
    }
  })
  it('goes up with her before she lands on something higher, and stays with her on a lift', () => {
    const shelf: Ledge = { id: 'shelf', x0: -3, x1: 3, y: 1.8, lit: true }, up = play(land([street, shelf]), 2, t => ({ jump: t > 0.2 && t < 0.7 }))
    const landed = up.findIndex((q, i) => i > 30 && q.y === 1.8); expect(up[landed]!.lift).toBeGreaterThan(0.25); expect(hard(up, 'lift').change).toBeLessThan(45)
    const lift: Ledge = { id: 'lift', x0: -2, x1: 2, y: 0, lit: true }; let v = 0
    const ride = play(land([lift]), 4, () => ({}), { each: () => { v = lift.y > 8.2 ? Math.max(0, v - 3.2 / 60) : Math.min(3.7, v + 5 / 60); lift.y += v / 60 } })
    for (const q of ride.slice(60)) expect(Math.abs(Math.max(0, q.y - 0.6) * 0.96 - q.lift)).toBeLessThan(0.45)
  })
  it('keeps her in the picture whatever anybody presses', () => {
    let seed = 7; const dice = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647
    const ledges: Ledge[] = [street, ...Array.from({ length: 60 }, (_, i): Ledge => { const x = (dice() - 0.5) * 80, y = 0.4 + dice() * 28; return { id: `l${i}`, x0: x, x1: x + 1 + dice() * 5, y, lit: true, bounce: i % 9 === 0 ? 5.2 : undefined } })]
    const lines: Line[] = [{ id: 'z', x0: -20, y0: 14, x1: 34, y1: 2, lit: true }]
    let now: Partial<Keys> = {}
    // every eight seconds she stands somewhere else, high up more often than not
    const start = (t: number, b: Body, f: Follow): void => { if (t % 8 < 1 / 61) { const l = ledges[1 + Math.floor(dice() * 60)]!; b.put((l.x0 + l.x1) / 2, l.y + 0.01); f.put(b) } }
    const p = play(land(ledges, lines), 120, () => { if (dice() < 0.06) { const d = dice(); now = { right: d > 0.55, left: d < 0.45, jump: dice() > 0.4, down: dice() > 0.93 } } return now }, { each: start })
    expect(Math.max(...p.map(q => q.y))).toBeGreaterThan(20)
    for (const q of p) { expect(Math.abs(q.x - q.s)).toBeLessThan(6); expect(q.lift - q.y).toBeLessThan(1.95); expect(q.y - q.lift).toBeLessThan(6.9) }
  }, 60_000)
  it('leans over to somebody else without a jerk', () => {
    const p = play(land([street]), 5, t => ({ right: t > 0.5 && t < 1.5 }), { each: (t, b, f) => { f.also = t > 1 && t < 3 ? { s: b.x + 9, y: 9 } : null } }), a = hard(p, 's'), b = hard(p, 'lift')
    expect(a.change).toBeLessThan(45); expect(b.change).toBeLessThan(30)
  })
  it("keeps the closer look at a door while she jumps on the spot, although the door's sign goes away for that long", () => {
    const from: number[] = [], sign = (b: Body): number => (b.on ? 1 : 0)
    const p = play(land([street]), 5, t => ({ jump: t > 2 && t < 2.3 }), { each: (_t, b, f) => { f.closer = sign(b); from.push(b.y) } })
    const near = p.slice(110).map(q => q.near), back = p.slice(110).map(q => q.back)
    expect(Math.max(...from)).toBeGreaterThan(2); expect(Math.min(...near)).toBeGreaterThan(0.97); expect(Math.max(...back)).toBeLessThan(0.05)
  })
  it('comes back to her without a jerk when she runs away from somebody who waves', () => {
    for (const [far, jump] of [[40, false], [30, true], [20, false], [12, false]] as const) {
      let gone = false; const p = play(land([street]), 12, t => ({ left: true, jump: jump && t % 1 < 0.4 }), { each: (_, b, f) => { const d = Math.abs(b.x); if (d >= far) gone = true; f.also = d > 4 && !gone ? { s: 0, y: 0 } : null } }), h = hard(p, 's')
      expect(h.change, `${far} m`).toBeLessThan(60); expect(h.kink, `${far} m`).toBeLessThan(3000) // it was 567 and 35,000
      for (const q of p) expect(Math.abs(q.x - q.s)).toBeLessThan(8.51 * (1 + q.back / 21))
    }
  })
})

describe('from one view to the next', () => {
  // the camera runs along, a new view is asked for, and half way there another one
  it('goes on with the place, the speed and the change of speed it had', () => {
    const dt = 1 / 60, run = (t: number): number => 3 * t + 1.5 * t * t, g = new Glide(), rest: [View, View, View] = [view(), view(), view()], all: number[] = []
    let goal = (t: number): number => run(t), t = 0; const now = view()
    const to = (next: (t: number) => number, seconds: number): void => { rest.forEach((r, k) => { r.fill(0); r[0] = all[all.length - 1 - k]! - next(t - k * dt) }); g.start(rest, [dt, dt], seconds); goal = next }
    for (let i = 0; i < 240; i++) { t = i * dt; now.fill(0); now[0] = goal(t); g.add(dt, now); all.push(now[0]!); if (i === 60) to(() => 20, 1.05); if (i === 90) to(run, 1.15) }
    let v = 0, a = 0, kink = 0, change = 0
    for (let i = 1; i < all.length; i++) { const nv = (all[i]! - all[i - 1]!) / dt, na = (nv - v) / dt; if (i > 3) { kink = Math.max(kink, Math.abs(na - a) / dt); change = Math.max(change, Math.abs(na)) } v = nv; a = na }
    expect(change).toBeLessThan(140); expect(kink).toBeLessThan(2600) // with a start from standing still it's 300 and 30,000
    expect(all[all.length - 1]).toBeCloseTo(run(239 * dt), 6); expect(g.on).toBe(false)
  })
})
