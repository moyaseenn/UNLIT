/** Radio Tower. Somebody's enormous old valve radio, put down on the quay and never picked up again: you walk on its handle, and its knob is the front door. */
import { arc, join, lampHouse, ledge, perch, type V2, type V3 } from '../blocks'
import type { Front } from '../front'
import type { Kit } from '../kit'
import { HIGH, LOW, PERCH, ROOF } from '../lot'
import { PAT } from '../palette'
import { inset, plump } from '../pen'
import { TAU } from '../strip'

/** The whole case leans a little to the right, as if it had been set down in a hurry. */
const lean = (x: number, y: number): number => x + 0.035 * (y - 5)
const CASE = plump(-5.3, 0.5, 5.3, 9.55, [2.35, 2.0, 0.8, 0.8], 0.16, 10)
const DIAL = { x: -3.42, y: 7.3, r: 1.72 }

export default {
  draw(k, name) {
    const p = k.p
    p.warp = ([x, y, z]) => [lean(x, y), y, z]
    // the case
    p.ink('wood', PAT.plankH); p.slab(CASE, -3.3, 0, { smooth: 0.8 })
    p.ink('mustard'); p.tube([...inset(CASE, 0.12), inset(CASE, 0.12)[0]!].map(([x, y]) => [x, y, 0.04] as V3), 0.24, 7)
    // the speaker
    const speak = plump(-3.3, 3.85, 3.3, 7.05, 1.1, 0.05, 8)
    p.ink('teal'); p.poly(speak, 0.03)
    p.ink('mustard'); p.tube([...speak, speak[0]!].map(([x, y]) => [x, y, 0.1] as V3), 0.17, 7)
    // the dial
    p.group(() => { p.move(DIAL.x, DIAL.y); p.ink('pane'); p.poly(arc(0, 0, DIAL.r, 0, Math.PI, 26), 0.1); p.ink('bone'); p.slab([...arc(0, 0, DIAL.r + 0.2, 0, Math.PI, 26), ...arc(0, 0, DIAL.r, 0, Math.PI, 26).reverse()], 0, 0.3) })
    // tuning knob
    p.group(() => { p.move(-4.45, 5.45, 0); p.rx(Math.PI / 2); p.ink('bone'); p.lathe([[1.0, 0], [1.0, 0.4], [0.86, 0.5], [0.5, 0.52], [0.42, 0.6], [0, 0.62]], 24) })
    // the back with its valves, open to the street
    p.ink('paneDark'); p.poly(plump(3.95, 4.15, 5.05, 6.75, 0.45), 0.04)
    p.ink('mustard'); { const h = plump(3.95, 4.15, 5.05, 6.75, 0.45); p.tube([...h, h[0]!].map(([x, y]) => [x, y, 0.08] as V3), 0.1, 6) }
    p.warp = null
    // the door is the biggest knob of all
    p.group(() => { p.move(3.45, 1.14, 0.05); const ring = arc(0, 0, 1.6, 0, TAU, 36).slice(0, -1).map(([x, y], i) => [x * (i % 2 ? 1 : 0.94), y * (i % 2 ? 1 : 0.94)] as V2); p.ink('bone'); p.slab(ring, 0, 0.36, { holes: [arc(0, 0, 1.2, 0, TAU, 28).slice(0, -1)], smooth: 0.9 }); p.ink('coral'); p.poly(arc(0, 0, 1.2, 0, TAU, 28).slice(0, -1), 0.1) })
    // feet
    for (const [x, r] of [[-4.2, 0.5], [0.4, 0.42], [4.6, 0.5]] as const) { p.ink('iron'); p.ball(x, 0.22, -0.5, r, { seg: 12, rings: 8 }) }
    // the handle
    ledge(k, { x0: -3.05, x1: 3.05, y: ROOF.y }, { mat: 'bone', edge: 'coral', under: 'none', t: 0.52, back: -1.1 })
    p.ink('coral'); for (const s of [-1, 1]) p.slab(join([[s * 3.0, 10.8]], arc(s * 3.0, 10.0, 0.8, Math.PI / 2, s > 0 ? 0 : Math.PI, 8), [[s * 3.85, 9.0], [s * 3.3, 9.0]], arc(s * 2.9, 9.95, 0.36, s > 0 ? 0 : Math.PI, Math.PI / 2, 6)), -0.7, 0.5, { smooth: 0.7, back: true })
    for (const s of [-1, 1]) { p.ink('iron'); p.group(() => { p.move(s * 3.55, 9.55, 0.5); p.rx(Math.PI / 2); p.lathe([[0.42, 0], [0.4, 0.1], [0.2, 0.2], [0, 0.22]], 14) }) }
    ledge(k, LOW, { mat: 'bone', edge: 'coral', under: 'none', t: 0.5 }); ledge(k, HIGH, { mat: 'bone', edge: 'coral', under: 'none', t: 0.42 })
    k.words(3.45, 3.18, 1.52, name, 0.36, { mat: 'plum', dark: 'cloth', fit: 3.3 })
    // the aerial, pulled out all the way and bent
    const A: V3 = [4.35, 9.0, -1.7], B: V3 = [0, 14.2, -0.8], at = (t: number): V3 => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - 0.25 * Math.sin(Math.PI * t), A[2] + (B[2] - A[2]) * t]
    p.ink('iron'); p.ball(A[0], A[1], A[2], 0.62, { seg: 14, rings: 9 })
    ;([[0, 0.36, 0.34], [0.34, 0.66, 0.26], [0.64, 0.9, 0.19], [0.88, 1, 0.13]] as const).forEach(([a, b, r]) => { p.ink('steel'); p.tube(Array.from({ length: 6 }, (_, i) => at(a + ((b - a) * i) / 5)), r, 9); p.ink('iron'); p.tube([at(b - 0.015), at(b + 0.012)], r * 1.35, 9) })
    perch(k, 'coral'); lampHouse(k, { z: -0.75, hood: 'cone', mat: 'coral' })
    // the horns
    horn(k, -4.5, 10.0, -1.1, -0.75, 1.0); horn(k, -5.0, 11.3, -1.3, -0.35, 0.72); horn(k, -4.35, 12.1, -1.2, -1.15, 0.5)
    p.ink('iron'); p.tube([[-4.1, 8.4, -1.5], [-4.2, 12.6, -1.5]], 0.11, 7)
    k.lamp(-3.4, 8.6, 1.5, 4.6, 0); k.lamp(3.45, 2.3, 1.4, 4.8, 0); k.lamp(-2.6, 2.6, 1.5, 4.8, 0); k.lamp(0, 5.6, 1.7, 4.8, 0); k.lamp(4.5, 5.5, 1.4, 4.4, 0); k.lamp(-4.5, 5.4, 1.5, 4.2, 0); k.lamp(2.4, 9.0, 1.4, 4.8, 0); k.lamp(-4.4, 10.8, 1.2, 4.4, 0)
    void HIGH; void PERCH
  },
  moves: [],
} satisfies Front

function horn(k: Kit, x: number, y: number, z: number, yaw: number, s: number): void {
  const p = k.p
  p.group(() => {
    p.move(x, y, z); p.ry(yaw); p.rx(Math.PI / 2 - 0.12); p.scale(s)
    const lobes = (a: number, r: number) => 1 + 0.05 * Math.max(0, r - 1.1) * Math.abs(Math.sin(a * 4))
    p.ink('mustard'); p.lathe([[0.1, -0.4], [0.13, 0.4], [0.26, 0.9], [0.55, 1.3], [0.95, 1.55], [1.08, 1.6], [1.1, 1.67], [1.02, 1.7]], 24, { mod: lobes })
    p.ink('coral'); p.lathe([[1.02, 1.7], [0.86, 1.56], [0.48, 1.3], [0.2, 0.9], [0.05, 0.6]], 24, { inside: true })
  })
}
