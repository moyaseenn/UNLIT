import { Body } from '../../src/move/body'
import { Follow } from '../../src/world/follow'
const none = { left: false, right: false, up: false, down: false, jump: false }, street = { id: 'street', x0: -500, x1: 500, y: 0, stone: true, lit: true }, g: any = { ledges: () => [street], ropes: () => [], lines: () => [], min: -490, max: 490 }
function play(seconds: number, keys: (t: number) => any, each: (t: number, b: Body, f: Follow) => void) {
  const b = new Body(), f = new Follow(() => 0), out: any[] = [], at = { s: 0, lift: 0, back: 0, near: 0 }; f.dist = 21
  b.put(0, 0.01); f.put(b); for (let i = 0; i < 60; i++) b.move(1 / 60, none, g, dt => f.tick(dt, b, g))
  for (let i = 0; i < seconds * 60; i++) { each(i / 60, b, f); b.move(1 / 60, { ...none, ...keys(i / 60) }, g, dt => f.tick(dt, b, g)); const d = b.drawn(); f.at(b.between, at); out.push({ t: i / 60, ...at, x: d.x }) }
  return out
}
for (const [name, side, keys] of [['runs 40 m away from somebody who waves', 40, () => ({ left: true })], ['12 m', 12, () => ({ left: true })], ['20 m', 20, () => ({ left: true })], ['away with jumps', 30, (t: number) => ({ left: true, jump: t % 1 < 0.4 })], ['stands, then he stops waving, 18 m', 18, (t: number) => ({ left: t < 2.7 })]] as const) {
  let gone = false
  const p = play(12, keys, (t, b, f) => { const far = Math.abs(b.x); if (far >= side || (name.startsWith('stands') && t > 4)) gone = true; f.also = far > 4 && !gone ? { s: 0, y: 0 } : null })
  let v = 0, a = 0, change = 0, kink = 0, when = 0, top = 0, off = 0, zoom = 0, zv = 0, za = 0
  p.forEach((q, i) => { off = Math.max(off, Math.abs(q.x - q.s) / (21 + q.back)); if (!i) return; const nv = (q.s - p[i - 1].s) * 60, na = (nv - v) * 60; if (i > 1 && Math.abs(na) > change) { change = Math.abs(na); when = q.t } if (i > 2) kink = Math.max(kink, Math.abs(na - a) * 60); v = nv; a = na; top = Math.max(top, Math.abs(nv)); const z = (q.back - p[i - 1].back) * 60; za = Math.max(za, Math.abs(z - zv) * 60); zv = z; zoom = Math.max(zoom, Math.abs(z)) })
  console.log(name.padEnd(42), `along: ${top.toFixed(1)} m/s, changes by ${change.toFixed(0)} m/s² at ${when.toFixed(2)} s, jerk ${kink.toFixed(0)} | back ${zoom.toFixed(1)} m/s, changes by ${za.toFixed(0)} | furthest from the middle ${(off * 100).toFixed(0)}% of how far the camera is`)
}
