/** Radio Tower. A round studio with a mast on its shoulders and a stack of old horns shouting out to sea. */
import { arc, body, deck, join, lampHouse, ledge, nameplate, perch, type V2, type V3 } from '../blocks'
import type { Front } from '../front'
import type { Kit } from '../kit'
import { H, HIGH, LOW, PERCH, ROOF } from '../lot'
import { PAT } from '../palette'
import { TAU } from '../strip'

/** the mast leans in: its feet are at the back of the terrace, its head under the beacon */
const mid = (y: number): number => -1.38 + (0.63 * (y - HIGH.y)) / (PERCH.y - HIGH.y)
/** half the width of the mast at a height */
const wide = (y: number): number => (y < ROOF.y ? 0.95 + 1.25 * Math.exp(-(y - 2 * H) / 1.5) : 0.95 - 0.66 * ((y - ROOF.y) / (PERCH.y - ROOF.y)))

function horn(k: Kit, x: number, y: number, z: number, yaw: number, s: number): void {
  const p = k.p
  p.group(() => {
    p.move(x, y, z); p.ry(yaw); p.rx(Math.PI / 2 + 0.05); p.scale(s)
    p.ink('mustard'); p.lathe([[0.07, 0], [0.09, 0.5], [0.17, 0.95], [0.34, 1.3], [0.68, 1.55], [0.82, 1.62], [0.84, 1.68], [0.78, 1.7]], 18)
    p.ink('coral'); p.lathe([[0.78, 1.7], [0.6, 1.56], [0.3, 1.3], [0.05, 1.0]], 18, { inside: true })
    p.ink('iron'); p.ball(0, 0, 0, 0.17, { seg: 8, rings: 6 })
  })
}

export default {
  draw(k, name) {
    const p = k.p
    // the studio, long and round at both ends, with a calm wall for the first answer
    body(k, 0, -5.1, 5.1, { mat: 'cream', mat2: 'coral', round: true, deep: 3, band: 'mint', base: null })
    p.ink('stone', PAT.ashlar, 'rose'); p.box(-3.7, -0.6, -2.9, 3.7, 0.42, 0.1); for (const [cx, a] of [[-3.6, -Math.PI / 2], [3.6, 0]] as const) p.group(() => { p.move(cx, 0, -1.5); p.lathe([[1.6, -0.6], [1.6, 0.42], [1.5, 0.42]], 10, { a0: a, a1: a + Math.PI / 2 }) })
    p.ink('coral'); p.box(-3.6, 3.12, 0, 1.5, 3.26, 0.05, { skip: 'b' })
    k.door(3.45, 0.02, 1.2, 2.1, { frame: 'mint', leaf: 'brick', steps: 1, fan: true })
    nameplate(k, name, { back: 'plum', frame: 'mustard', y: 2.62, z: 0.14 })
    k.lamp(2.2, 2.3, 0.7, 4.8, 0); k.lamp(4.7, 2.3, 0.7, 4.4, 0); k.lamp(-2.2, 3.4, 1.4, 4.6, 0)
    k.spill(3.45, 1.1, 3.4, { z: 0.5 })
    // the control room, one floor up and set back, a drum with a ring of windows
    p.group(() => {
      p.move(-1.6, H, -2.42)
      p.ink('rose', PAT.brick, 'coral'); p.lathe([[2.75, 0], [2.6, 2.7]], 28)
      p.ink('coral'); p.lathe([[2.68, 0.16], [2.76, 0.2], [2.74, 0.42], [2.66, 0.46]], 28)
      p.ink('mint'); p.lathe([[2.6, 2.7], [2.95, 2.95], [2.98, 3.2], [2.7, 3.3], [0, 3.5]], 28)
      for (const a of [-1.24, -0.86]) p.group(() => { p.ry(a); p.move(0, 0.95, 2.68); k.window(0, 0, 0.74, 1.2, { kind: 'round', bars: 'grid', frame: 'mint' }) })
    })
    ledge(k, LOW, { mat: 'mint', edge: 'coral', under: 'console', round: true })
    ledge(k, HIGH, { mat: 'mint', edge: 'coral', under: 'strut', round: true, back: -2 })
    k.pot(4.8, 0.1, 0.62, 'bloom', H); k.lamp(4.2, H + 1.5, 1.6, 4.2, 0); k.lamp(-3.4, 2 * H - 0.6, 1.8, 4.4, 0)
    // the mast sweeps out like a skirt at its foot
    const bars = [7.2, 8.15, 9.05, 9.95, 10.7, 11.7, 12.65, 13.5, 14.25]
    for (const sx of [-1, 1]) for (const sz of [1, -1]) { p.ink(sz > 0 ? 'mint' : 'teal'); p.tube(Array.from({ length: 14 }, (_, i) => { const y = 7.2 + (7.05 * i) / 13; return [sx * wide(y), y, mid(y) + sz * wide(y) * 0.72] as V3 }), t => 0.1 - 0.045 * t, 5) }
    bars.forEach((y, i) => {
      const w = wide(y), d = w * 0.72, z = mid(y)
      p.ink('coral'); for (const s of [1, -1]) p.box(-w - 0.08, y - 0.05, z + s * d - 0.05, w + 0.08, y + 0.06, z + s * d + 0.05, { skip: '' })
      for (const s of [1, -1]) p.box(s * w - 0.05, y - 0.05, z - d, s * w + 0.05, y + 0.06, z + d, { skip: 'fb' })
      const n = bars[i + 1]; if (n === undefined) return
      const v = wide(n), e = v * 0.72, zn = mid(n)
      p.ink('mint'); for (const s of [-1, 1]) p.tube([[s * w, y, z + d], [-s * v, n, zn + e]], 0.032, 4)
      p.ink('teal'); for (const s of [-1, 1]) p.tube([[s * w, y, z - d], [-s * v, n, zn - e]], 0.028, 4)
    })
    // the voice of the town: three horns, none of them the same age
    p.ink('iron'); p.tube([[-2.3, 7.2, -0.85], [-2.1, 10.5, -0.5]], 0.07, 6)
    horn(k, -2.15, 9.82, -0.55, -0.98, 1); horn(k, -2.25, 8.55, -0.8, -1.42, 0.72); horn(k, -2.3, 7.85, -0.8, -1.3, 0.5)
    // the deck, with the chair that faces the sea, and the wire that runs off to the pier
    deck(k, { mat: 'bone', edge: 'mint', under: 'none', posts: 'iron' })
    k.lamp(0.4, ROOF.y - 0.9, 1.7, 4.8, 0)
    p.group(() => { p.move(-2.35, ROOF.y, -0.9); p.ry(0.5); p.ink('coral', PAT.stripe, 'bone'); p.quad([-0.34, 0.36, 0.42], [0.34, 0.36, 0.42], [0.34, 0.3, -0.12], [-0.34, 0.3, -0.12], [[0, 0], [5, 0], [5, 1], [0, 1]]); p.quad([-0.34, 0.3, -0.12], [0.34, 0.3, -0.12], [0.34, 1.02, -0.5], [-0.34, 1.02, -0.5], [[0, 0], [5, 0], [5, 1], [0, 1]]); p.ink('wood'); for (const s of [-0.37, 0.37]) { p.tube([[s, 0, 0.5], [s, 1.06, -0.54]], 0.028, 5); p.tube([[s, 0, -0.44], [s, 0.42, 0.44]], 0.026, 5) } })
    // rings on the way up, where the signal climbs
    for (const [y, r] of [[11.9, 1.02], [12.8, 0.84], [13.6, 0.66]] as const) p.group(() => { p.move(0, y, mid(y)); p.ink('mustard'); p.ring(r, 0.04, 26, 6); p.ink('iron'); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4; p.tube([[0, 0, 0], [Math.cos(a) * r, 0, Math.sin(a) * r]], 0.014, 4) } })
    perch(k, 'coral'); lampHouse(k, { z: -0.75, hood: 'cone', mat: 'coral' })
    for (const [x, y, z] of [[-5.0, 7.2, -0.8], [4.9, 3.6, -0.9]] as V3[]) { p.ink('iron'); p.tube([[0, 14.1, -0.9], [x, y, z]], 0.016, 4) }
  },
  moves: [
    // rings of light run up the mast
    ...[0, 1, 2].map(i => ({
      at: [0, 11.2, mid(12.6)] as V3,
      draw: p => { p.ink('glow', PAT.flat); p.ring(1, 0.055, 26, 5) },
      move: (g, t) => { const u = (t * 0.42 + i / 3) % 1; g.visible = t > 0; g.position.y = u * 3.2; g.scale.setScalar(1.12 - 0.7 * u) },
    } satisfies NonNullable<Front['moves']>[number])),
    // what the horns say, drawn the way a comic draws it
    ...[0, 1, 2].map(i => ({
      at: [-3.7, 9.85, 0.55] as V3,
      draw: p => { const a = Math.PI - 0.1, w = 0.5 - i * 0.03; p.ink('glow', PAT.flat); p.stroke(arc(0, 0, 0.7 + i * 0.42, a - w, a + w, 18) as V2[], 0.13 - i * 0.02, 0) },
      move: (g, t) => { g.visible = t > 1.2 && Math.floor(t * 3.2) % 5 > i },
    } satisfies NonNullable<Front['moves']>[number])),
  ],
} satisfies Front
void join
