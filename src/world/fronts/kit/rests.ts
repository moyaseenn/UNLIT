/**
 * What stands at the places without a house, made with the same kit as the houses, so it's the same town.
 * Everything keeps behind z .4, because people walk in front of it.
 */
import { FLOOR, FACE, House, ROOFS, WALLS, WOODS, Z, add, beam, chain, clamp, cut, lathe, mix, moved, ring, shift, slab, turnY, wood, DEG } from './house'
import type { Kit } from '../../kit'
import type { V2, V3 } from '../../pen'

/**
 * A bandstand: six turned posts on a stone step, a railing you can lean on, a bench at the back, a painted board with a wavy edge under the eaves
 * and a bell of shingles on top. Six sides, because that's how real ones are built: each side is one straight beam and the roof is six flat fields.
 */
export function* bandstand(k: Kit, seed: string, look: { roof: keyof typeof ROOFS; posts: string; board: string }): Generator<void> {
  const h = new House(seed, { wood: WOODS.brown, wood2: WOODS.dark, trim: look.board, roof: ROOFS[look.roof] }), r = h.r, z0 = -0.72, R = 1.95, S = 1.02, top = 2.62
  const at = (deg: number, k = 1): V2 => [Math.sin(deg * DEG) * R * k, z0 + Math.cos(deg * DEG) * S * k], six = [30, 90, 150, 210, 270, 330]
  const hex = (k: number): V2[] => six.map(a => { const [x, z] = at(a, k); return [x, -z] as V2 }).reverse()
  h.put(['#8f8465 stone', { ink: 1.8, wear: 0.6, lines: 0.5 }], slab(FLOOR, hex(1.16), -0.06, 0.1, 0.04), { name: 'step' })
  h.put([`${WOODS.gray} planks`, { ink: 1, wear: 0.4 }], slab(FLOOR, hex(1.02), 0.09, 0.14, 0.02), { name: 'floor' })
  // the posts, turned on a lathe: fat where the railing and the beams meet them, thin in between
  for (const a of six) { const [x, z] = at(a), lean = r.s(0.03); h.put([`${look.posts} plank`, { ink: 1.6, wear: 0.7, lines: 0.5 }], moved(lathe([[0.13, 0], [0.13, 0.2], [0.075, 0.27], [0.1, 0.36], [0.115, 0.52], [0.075, 0.7], [0.13, 0.76], [0.13, 0.9], [0.07, 0.98], [0.055, 1.25], [0.085, 1.62], [0.06, 1.95], [0.1, 2.06], [0.13, 2.12], [0.13, top - 0.1]], 10), chain((p): V3 => [p[0] + lean * p[1], p[1], p[2]], shift([x, 0.12, z]))), { crease: 34, name: 'post' }) }
  yield
  // railings on every side but the front: two rails, and between them thin boards with a hole you can't see from here
  for (const [i, a] of [90, 150, 210, 270].entries()) { const p = at(a - 60), q = at(a), V = (t: number, y: number): V3 => [mix(p[0], q[0], t), y, mix(p[1], q[1], t)], face: V3 = [Math.sin((a - 30) * DEG), 0, Math.cos((a - 30) * DEG)]; if (i > 3) break
    for (const [y, w, d] of [[0.92, 0.12, 0.17], [0.3, 0.09, 0.1]] as const) h.put([`${WOODS.dark} planks`, { ink: 1.4, wear: 0.3 }], beam(V(0.05, y), V(0.95, y + r.s(0.02)), w, d, Z, { bevel: 0.025 }), { crease: 38, name: 'rail' })
    const n = i === 1 ? 7 : 4; for (let j = 0; j < n; j++) h.put([`${look.board} board`, { ink: 1.1, wear: 0.8, lines: 0.4 }], beam(V(mix(0.14, 0.86, j / (n - 1)), 0.33), V(mix(0.14, 0.86, j / (n - 1)) + r.s(0.012), 0.88), 0.13, 0.04, face[2] < 0 ? [-face[0], 0, -face[2]] : face, { bevel: 0.012 }), { crease: 38, name: 'picket' })
  }
  // a bench along the back
  h.put([`${WOODS.honey} planks`, { ink: 1.6, wear: 0.4, holds: false }], wood([[-0.92, 0.56, z0 - 0.42], [0, 0.55, z0 - 0.42], [0.92, 0.565, z0 - 0.42]], 0.4, 0.09, [0, 1, 0], { seed: `${seed}bench`, m: 2, edge: 0.03, chip: 0.03, crooked: 0.01 }), { crease: 38, name: 'bench' })
  for (const x of [-0.72, 0.72]) h.put([`${WOODS.dark} planks`, { ink: 1.3 }], beam([x, 0.12, z0 - 0.42], [x + r.s(0.02), 0.53, z0 - 0.42], 0.12, 0.3, Z, { bevel: 0.025 }), { crease: 38, name: 'leg' })
  yield
  // the beams on the posts, a bent brace in each corner in front, and one beam across for the lantern
  for (const a of six) { const p = at(a - 60, 1.02), q = at(a, 1.02); h.put([`${WOODS.brown} planks`, { ink: 1.7, wear: 0.3 }], beam([p[0], top, p[1]], [q[0], top + r.s(0.02), q[1]], 0.2, 0.22, [Math.sin((a - 30) * DEG), 0, Math.max(0.2, Math.cos((a - 30) * DEG))], { bevel: 0.04 }), { crease: 38, name: 'beam' }) }
  h.put([`${WOODS.brown} planks`, { ink: 1.4 }], beam([-R + 0.1, top + 0.02, z0], [R - 0.1, top + 0.02, z0], 0.16, 0.16, Z, { bevel: 0.03 }), { crease: 38, name: 'beam' })
  for (const s of [-1, 1]) { const [x, z] = at(30); h.put([`${WOODS.brown} planks`, { ink: 1.5 }], wood([[s * x, 2.02, z + 0.02], [s * (x - 0.1), 2.26, z + 0.02], [s * (x - 0.4), 2.5, z + 0.02]], 0.13, 0.12, Z, { seed: `${seed}brace${s}`, m: 2, edge: 0.03, chip: 0.02 }), { crease: 38, name: 'brace' }) }
  // the wavy board under the eaves, on the three sides one sees
  for (const a of [330, 30, 90]) { const p = at(a - 60, 1.1), q = at(a, 1.1), L = Math.hypot(q[0] - p[0], (q[1] - p[1])), n = Math.max(3, Math.round(L / 0.34)), low: V2[] = []; for (let i = 0; i < n; i++) for (const [t, d] of [[0.02, 0], [0.18, 0.1], [0.5, 0.15], [0.82, 0.1], [0.98, 0]] as const) low.push([(-0.5 + (i + t) / n) * L, -d - (i % 2 ? 0 : 0.012)])
    h.put([`${look.board} board`, { ink: 1.3, wear: 0.8, lines: 0.5 }], moved(cut([...low, [L / 2, 0.15], [-L / 2, 0.15]], 0, 0.05, 0.012), chain(turnY(a - 30), shift([(p[0] + q[0]) / 2, top - 0.02, (p[1] + q[1]) / 2]))), { crease: 38, name: 'frill' }) }
  yield
  // the bell: every layer of shingles sticks out over the one below it, wide at the foot so the rain drips off away from the posts
  h.hat(0, z0, [[2.32, 2.76], [1.86, 3.05], [1.42, 3.34], [1.06, 3.68], [0.72, 4.08], [0.36, 4.5], [0.07, 4.86]], { n: 18, flare: 0.09, teeth: 0.045, deep: 0.56 })
  h.put([`${WOODS.dark} planks`, { ink: 1.2 }], moved(lathe([[2.2, 2.7], [2.36, 2.73], [2.3, 2.8], [2.0, 2.86]], 18), (p): V3 => [p[0], p[1], p[2] * 0.56 + z0]), { crease: 40, name: 'eaves' })
  h.put(['brass metal', { wear: 0.4, ink: 1.4 }], moved(lathe([[0.03, 4.78], [0.09, 4.86], [0.04, 4.95], [0.13, 5.08], [0.05, 5.22], [0.012, 5.56]], 9), shift([0, 0, z0])), { crease: 70, name: 'tip' })
  void FACE; void WALLS; void add; void clamp; void ring
  yield* h.draw(k)
  k.lantern(0, 2.1, z0, 0.78, 5, { from: top })
}
