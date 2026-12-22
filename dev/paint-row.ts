import { PAINT } from '../src/render/paint/names'
import { Make } from '../src/world/make'
import type { Pen, V3 } from '../src/world/pen'

/** One row of our own things: lamp on a bracket, market stall, stack of planks, barrel, crooked post with rope, a piece of quay, a house corner with tiles, a brass horn. Returns the lamps (place, reach) and the thin layer of darks and glows. */
export function row(p: Pen): { lamps: [number, number, number, number][]; veils: Make['veils'] } {
  const m = new Make(p, 7), lamps: [number, number, number, number][] = []
  const lantern = (x: number, y: number, z: number, reach: number) => { // hangs from its ring at y
    p.group(() => { p.move(x, y, z); m.turned([[0.02, 0], [0.05, -0.03], [0.17, -0.1], [0.185, -0.13]], 8, { seed: 4 }); p.ink('glass'); p.lathe([[0.1, -0.44], [0.13, -0.3], [0.125, -0.13]], 8); m.turned([[0.02, -0.52], [0.13, -0.47], [0.14, -0.43], [0.1, -0.43]], 8, { seed: 8 }); for (let i = 0; i < 4; i++) p.group(() => { p.ry((i * Math.PI) / 2 + 0.4); m.plank([0, -0.45, 0.125], [0, -0.11, 0.15], 0.024, 0.02, { mat: 'iron', paint: 'plank' }) }) })
    lamps.push([x, y - 0.28, z, reach]); m.glow(x, y - 0.28, z, 0.62)
  }
  // ---- the quay: cobbles, big edge stones, the wall down to the water
  m.ground(-13, 13, -3.2, 2.75, { seed: 3, near: [[-8.3, 0.7, 1.8], [-6, 1, 1.6], [-3.1, 1, 1.6], [0.2, 0.6, 1.7], [2.1, 0.9, 1.6], [3.45, 2.3, 1.6], [6.2, 0.2, 2.2], ...[-11, -7, -1, 5, 9].map((x): [number, number, number] => [x, 2.8, 1.7])] })
  let old = 0; for (let x = -13.2; x < 13;) { let l = m.r.range(0.6, 1) * m.r.range(0.9, 2.1); if (Math.abs(l - old) < 0.35) l += l > 1.2 ? -0.5 : 0.6; old = l; // never two alike
    m.stone(x + 0.008, -0.3, 2.72, x + l - 0.008, 0.07 + m.r.range(-0.012, 0.02), 3.3, { mat: 'sand', skip: 'ub' }); x += l }
  p.ink('stone', PAINT.blocks); p.seed = 11; p.quad([-13, -3.2, 3.2], [13, -3.2, 3.2], [13, -0.26, 3.2], [-13, -0.26, 3.2]); p.seed = 0
  m.foot('grass', [-1.2, 0.0, 2.7], [1.4, 0.0, 2.7], { high: 0.7 }); m.foot('moss', [-9, 0.0, 2.7], [-6.4, 0.0, 2.7], { high: 0.45 })
  // ---- a crooked post with a lamp on a bracket
  m.post([-8.35, 0, 0.5], [-8.2, 3.5, 0.45], 0.13, { crooked: 0.06 }); m.coil([-8.33, 0.95, 0.5], 0.13, 0.028, 4)
  m.plank([-8.3, 3.02, 0.47], [-7.15, 3.14, 0.55], 0.11, 0.09, { n: 2, sag: -0.03 }); m.plank([-8.24, 2.35, 0.5], [-7.62, 3.02, 0.53], 0.08, 0.07)
  p.ink('iron', PAINT.metal); p.tube([[-7.25, 3.1, 0.55], [-7.25, 2.9, 0.55]], 0.016, 5); lantern(-7.25, 2.92, 0.55, 4.4)
  m.under(-8.35, 0, 0.55, 0.7, 0.6)
  // ---- the stall
  const X0 = -6.1, X1 = -3.0
  m.under(-4.55, 0, 0.35, 3.9, 2.3); m.below([X0 + 0.2, 1.0, 0.76], [X1 - 0.2, 1.0, 0.76], 0.34); for (const x of [X0 + 0.12, X1 - 0.12]) m.under(x, 0, 1.0, 0.42, 0.34)
  for (const x of [X0 + 0.12, X1 - 0.12]) { m.post([x, 0, -0.9], [x + 0.03, 2.75, -0.92], 0.07, { mat: 'mint', paint: 'board', crooked: 0.02 }); m.post([x, 0, 0.95], [x - 0.02, 2.02, 0.98], 0.075, { mat: 'mint', paint: 'board', crooked: 0.03 }) }
  for (let i = 0; i < 4; i++) m.plank([X0 + 0.16, 0.18 + i * 0.235, 0.72 + m.r.range(-0.01, 0.01)], [X1 - 0.16, 0.18 + i * 0.235 + m.r.range(-0.012, 0.012), 0.72], 0.225, 0.045, { mat: i % 2 ? 'coral' : 'mint', paint: 'board' })
  for (let i = 0; i < 3; i++) m.plank([X0 - 0.06, 1.06, 0.98 - i * 0.3], [X1 + 0.06, 1.055 + m.r.range(-0.01, 0.01), 0.98 - i * 0.3], 0.29, 0.06, { face: [0, 1, 0], n: 2, sag: 0.012 })
  m.plank([X0 - 0.08, 1.05, 1.15], [X1 + 0.08, 1.05, 1.15], 0.09, 0.05, { holds: 'lit' })
  for (const [x, h, r, mat] of [[-5.6, 0.3, 0.12, 'coral'], [-5.28, 0.22, 0.14, 'mint'], [-3.5, 0.34, 0.1, 'mustard']] as const) p.group(() => { p.move(x, 1.09, 0.72); m.turned([[r * 0.6, 0], [r, h * 0.35], [r * 0.85, h * 0.75], [r * 0.45, h * 0.86], [r * 0.58, h], [r * 0.42, h]], 14, { mat, paint: 'metal' }) })
  m.cloth((x, y) => [X0 - 0.18 + x * (X1 - X0 + 0.36), 2.9 - y * 0.8 - 0.07 * Math.sin(Math.PI * y) - 0.035 * Math.sin(x * 9.4) * y, -1.0 + y * 2.45 + 0.05 * Math.sin(x * 20)], { mat: 'coral', mat2: 'cloth', stripes: 7, long: 2.6, wide: 3.46, nx: 2, ny: 5, sway: 0.25 })
  m.cloth((x, y) => [X0 - 0.18 + x * (X1 - X0 + 0.36), 2.1 - 0.035 * Math.sin(x * 9.4) - y * 0.3 * (0.72 + 0.28 * Math.abs(Math.sin(x * 7 * Math.PI))), 1.45 + 0.05 * Math.sin(x * 20) + y * 0.05], { mat: 'coral', mat2: 'cloth', stripes: 7, long: 0.3, wide: 3.46, nx: 6, ny: 2, sway: 0.4 })
  m.plank([X0 + 0.05, 1.93, 1.0], [X1 - 0.05, 1.93, 1.0], 0.1, 0.07, { mat: 'mint', paint: 'board' }); p.ink('iron', PAINT.metal); p.tube([[-4.4, 1.93, 1.04], [-4.4, 1.9, 1.1], [-4.4, 1.82, 1.1]], 0.012, 5); lantern(-4.4, 1.84, 1.1, 3.9)
  // ---- a stack of planks
  m.under(-1.75, 0, 0.35, 3.0, 1.9)
  for (const [i, [x, y, z, yaw, w]] of ([[-1.75, 0.09, 0.4, 0, 0.3], [-1.75, 0.09, -0.3, 0.05, 0.3], [-1.7, 0.2, 0.55, 0.03, 0.28], [-1.8, 0.2, 0.2, -0.02, 0.3], [-1.72, 0.2, -0.18, 0.04, 0.27], [-1.62, 0.275, 0.45, -0.05, 0.29], [-1.9, 0.275, 0.05, 0.06, 0.3], [-1.75, 0.35, 0.34, 0.09, 0.28], [-1.6, 0.42, 0.2, -0.07, 0.26]] as const).entries()) { const l = i < 2 ? 0.55 : 1.05 + m.r.range(-0.18, 0.2), c = Math.cos(yaw) * l, s = Math.sin(yaw) * l; if (i < 2) m.plank([x, y - 0.02, z - 0.6], [x, y - 0.02, z + 0.35], 0.14, 0.12, { face: [0, 1, 0] }); else m.plank([x - c, y, z + s], [x + c, y + m.r.range(-0.01, 0.01), z - s], w, 0.065, { face: [0, 1, 0], mat: i === 5 ? 'mint' : 'wood', paint: i === 5 ? 'board' : 'plank' }) }
  m.plank([-2.55, 0.1, 0.95], [-0.95, 1.55, -0.3], 0.27, 0.05, { face: [-0.4, 0.5, 0.8], n: 3, bend: 0.03 })
  // ---- a barrel, a small one, a crate
  m.barrel(0.15, 0, 0.35, 0.4, 1.02); m.barrel(0.95, 0, 0.75, 0.27, 0.64, { mat: 'coral' })
  // ---- the crooked post with rope, tied over to the bollard
  m.under(2.1, 0, 0.78, 0.8, 0.6); m.under(3.45, 0, 2.38, 0.9, 0.66)
  m.post([2.1, 0, 0.7], [2.32, 2.9, 0.6], 0.14, { crooked: 0.1, r1: 0.11 }); m.coil([2.17, 0.85, 0.7], 0.145, 0.034, 6); m.coil([2.26, 2.3, 0.62], 0.13, 0.03, 3)
  const sagging = (a: V3, b: V3, d: number, n = 14): V3[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - d * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t] })
  p.group(() => { p.move(3.45, 0, 2.35); m.turned([[0.24, 0], [0.19, 0.1], [0.14, 0.42], [0.24, 0.5], [0.25, 0.58], [0.02, 0.64]], 14, { seed: 20 }) }); m.coil([3.45, 0.14, 2.35], 0.17, 0.034, 3)
  m.rope(sagging([2.3, 2.38, 0.62], [4.5, 2.66, 0.13], 0.35), 0.03); m.plank([4.5, 2.62, 0.02], [4.5, 2.7, 0.17], 0.05, 0.05, { mat: 'iron' }); m.coil([4.5, 2.61, 0.13], 0.03, 0.026, 2)
  // ---- the corner of a house: plaster with bricks, a door frame of painted wood, a roof with tiles, a brass horn under it
  const H0 = 4.35, H1 = 8.4, TOP = 3.15
  m.below([H0, TOP - 0.2, 0.012], [H1, TOP - 0.2, 0.012], 0.52); m.below([H0 - 0.012, TOP - 0.2, -3], [H0 - 0.012, TOP - 0.2, 0], 0.5); m.under((H0 + H1) / 2, 0, 0.1, H1 - H0 + 0.7, 0.62)
  p.ink('cream', PAINT.plaster); p.seed = 21; p.quad([H0, 0, 0], [H1, 0, 0], [H1, TOP, 0], [H0, TOP, 0]); p.quad([H0, 0, -3], [H0, 0, 0], [H0, TOP, 0], [H0, TOP, -3]); p.seed = 0
  // what a house gets by hand: a dozen marks
  m.mark('flake', [7.62, 2.35, 0], { size: 1.25 }); m.mark('bricks', [5.12, 1.55, 0], { size: 0.8, k: 0.8 }); m.mark('bricks', [7.35, 0.5, 0], { size: 0.85, flip: true, k: 0.8 }); m.mark('crack', [5.25, 2.95, 0], { size: 0.8 }); m.mark('crack2', [7.05, 1.62, 0], { flip: true })
  m.mark('sill', [6.15, 2.98, 0], { size: 1.3, k: 0.8 }); m.mark('sill', [7.75, 2.98, 0], { size: 1.2, k: 0.8, flip: true }); m.mark('corner', [6.86, 0, 0], { size: 1.1 }); m.mark('corner', [5.45, 0, 0], { flip: true, size: 0.9 }); m.mark('stain', [4.98, 0.62, 0], { size: 0.8, k: 0.7 }); m.mark('drip', [7.75, 0.98, 0], { size: 0.8 })
  m.foot('dirt', [H0, 0, 0.0], [H1, 0, 0.0], { high: 1.2 }); m.foot('moss', [4.95, 0, 0.01], [5.46, 0, 0.01], { high: 0.8 }); m.foot('grass', [6.95, 0, 0.12], [8.3, 0, 0.12], { high: 0.9 }); m.foot('moss', [H0, 0, -2.6], [H0, 0, -0.35], { on: [-1, 0, 0] })
  m.mark('rust2', [5.86, 1.64, 0.062], { size: 0.5 }); m.mark('rust', [6.45, 0.54, 0.062], { size: 0.42 }); m.mark('chip', [4.62, 0.9, 0.062], { size: 0.8 }); m.mark('crack2', [4.72, 2.02, 0.062], { size: 0.6 })
  for (let i = 0; i < 6; i++) { const y = i * 0.52, l = i % 2 ? 0.34 : 0.52; m.stone(H0 - 0.05, y + 0.01, -0.3, H0 + l, y + 0.51, 0.06, { mat: 'sand', skip: 'b' }) }
  m.plank([5.55, 0, 0.05], [5.55, 2.2, 0.05], 0.17, 0.1, { mat: 'mint', paint: 'board' }); m.plank([6.75, 0, 0.05], [6.75, 2.2, 0.05], 0.17, 0.1, { mat: 'mint', paint: 'board' }); m.plank([5.4, 2.28, 0.07], [6.9, 2.3, 0.07], 0.2, 0.13, { mat: 'mint', paint: 'board' })
  for (let i = 0; i < 4; i++) m.plank([5.77 + i * 0.255, 0.03, -0.02], [5.77 + i * 0.255, 2.18, -0.02], 0.245, 0.05, { mat: 'coral', paint: 'board' })
  m.plank([5.68, 0.55, 0.03], [6.62, 0.55, 0.03], 0.09, 0.03, { mat: 'iron' }); m.plank([5.68, 1.65, 0.03], [6.62, 1.65, 0.03], 0.09, 0.03, { mat: 'iron' })
  m.tiles([H0 - 0.45, TOP - 0.18, 0.62], [H1 + 0.3, TOP - 0.18, 0.62], [H1 + 0.3, TOP + 1.62, -1.5], [H0 + 0.75, TOP + 1.62, -1.5]); m.tiles([H0 - 0.45, TOP - 0.18, -3], [H0 - 0.45, TOP - 0.18, 0.62], [H0 + 0.75, TOP + 1.62, -1.5], [H0 + 0.75, TOP + 1.62, -3])
  m.plank([H0 - 0.42, TOP - 0.24, 0.52], [H1 + 0.3, TOP - 0.24, 0.52], 0.16, 0.12, { mat: 'mint', paint: 'board', holds: 'lit' }); m.plank([H0 - 0.38, TOP - 0.24, 0.55], [H0 - 0.38, TOP - 0.24, -3], 0.13, 0.1, { mat: 'mint', paint: 'board', face: [-1, 0, 0] })
  for (let x = H0 + 0.2; x < H1; x += 0.72) m.plank([x, TOP - 0.17, 0.03], [x, TOP - 0.17, 0.5], 0.1, 0.12, { face: [0, 1, 0] })
  p.group(() => { p.move(7.75, 1.3, 0.12); p.ry(-0.75); p.rx(Math.PI / 2 - 0.1); m.turned([[0.05, 0], [0.058, 0.15], [0.07, 0.29], [0.095, 0.42], [0.14, 0.55], [0.21, 0.68], [0.3, 0.77], [0.4, 0.83], [0.46, 0.86], [0.475, 0.885], [0.46, 0.91], [0.44, 0.91]], 26, { mat: 'mustard' }); m.turned([[0.44, 0.91], [0.39, 0.86], [0.29, 0.79], [0.2, 0.7], [0.13, 0.57], [0.06, 0.4], [0.005, 0.38]], 26, { mat: 'mustard', inside: true }) })
  m.plank([7.55, 1.07, 0.05], [7.95, 1.07, 0.05], 0.09, 0.08, { mat: 'iron' }); m.plank([7.75, 1.1, 0.09], [7.75, 1.45, 0.09], 0.05, 0.05, { mat: 'iron' })
  // the lamp over the door, on a bracket of iron
  p.ink('iron', PAINT.metal); p.tube([[7.05, 2.55, 0.02], [7.1, 2.86, 0.3], [7.1, 2.8, 0.75]], 0.026, 6); p.tube([[7.05, 2.35, 0.02], [7.08, 2.5, 0.3], [7.1, 2.8, 0.6]], 0.018, 5); lantern(7.1, 2.8, 0.72, 4.2)
  return { lamps, veils: m.veils }
}

/** Only a few planks and a post, to look at closely. */
export function planks(p: Pen): { lamps: [number, number, number, number][]; veils: Make['veils'] } {
  const m = new Make(p, 5)
  p.ink('cream', PAINT.plaster); p.quad([-3, -0.5, -0.12], [3, -0.5, -0.12], [3, 2.6, -0.12], [-3, 2.6, -0.12])
  for (let i = 0; i < 5; i++) m.plank([-1.5 + m.r.range(-0.05, 0.05), 0.2 + i * 0.36, m.r.range(-0.01, 0.02)], [1.1 + m.r.range(-0.08, 0.08), 0.2 + i * 0.36 + m.r.range(-0.03, 0.03), 0], i === 3 ? 0.2 : 0.3, 0.1, { mat: i === 1 ? 'mint' : i === 4 ? 'coral' : 'wood', paint: i === 1 || i === 4 ? 'board' : 'plank', n: 2, sag: 0.01 })
  m.post([1.5, -0.5, 0.1], [1.56, 2.3, 0.08], 0.13, { crooked: 0.03 }); m.post([-2.2, 0.3, 0.2], [-1.62, 2.1, 0.1], 0.09, { crooked: 0.03 }); m.rope([[1.36, 1.5, 0.12], [0.6, 1.32, 0.3], [-0.4, 1.28, 0.32], [-1.8, 1.5, 0.2]], 0.032)
  return { lamps: [[-0.3, 2.35, 1.5, 4.2]], veils: m.veils }
}
