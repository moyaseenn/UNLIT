// The plants alone: a wall, two stones, a post with a beam, two pots. window.prices says what each one costs in triangles.
import { Make } from '../src/world/make'
import type { Pen } from '../src/world/pen'
export function plants(p: Pen, q: URLSearchParams): { lamps: [number, number, number, number][]; veils: Make['veils'] } {
  const m = new Make(p, 5), prices: Record<string, number> = {}, bare = q.has('bare'), price = (name: string, f: () => void) => { if (bare) return; const k = p.paint ?? p.sink, l = p.marks ?? k, a = k.tris, b = l.tris; f(); prices[name] = k.tris - a + (l === k ? 0 : l.tris - b) }
  m.ground(-16, 16, -6, 4, { seed: 3 })
  for (let i = 0; i < 6; i++) m.plank([-7.4 + i * 0.42, 0, -0.2], [-7.4 + i * 0.42, 2.3 + 0.1 * (i % 3), -0.2], 0.41, 0.12, { mat: 'sea', paint: 'board' })
  m.plank([-7.8, 0.28, 0], [-5, 0.3, 0], 0.4, 0.26)
  m.stone(-3.9, 0, -0.5, -2.75, 0.62, 0.5); m.stone(-2.68, 0, -0.5, -1.5, 0.56, 0.5); m.stone(-3.4, 0.64, -0.5, -2, 1.2, 0.36)
  m.post([1.3, 0, 0], [1.4, 4.1, 0], 0.3, { crooked: 0.05 }); m.plank([0, 4.25, 0.1], [3.6, 4.2, 0.1], 0.42, 0.6)
  if (!bare) { price('moss', () => m.mark('moss', [-2.7, 1.18], { size: 1 })); price('moss2', () => m.mark('moss2', [-6.4, 0.46], { size: 1.1 })); price('cushion', () => m.mark('cushion', [-1.75, 0.3], { size: 0.8 })) }
  price('tuft', () => m.tuft([-6.6, 0, 0.3], { high: 1.25, lean: -0.3, ear: true, seed: 3 })); price('tuft low', () => m.tuft([-4.6, 0, 0.3], { high: 0.62, lean: 0.2, blades: 7, seed: 8 }))
  price('crack', () => m.crack([-2.71, 0.5, 0.5], { size: 1, over: 0.09, seed: 3 })); price('crack ground', () => m.crack([-0.7, 0, 0.3], { size: 0.85, coins: 4, blades: 0, seed: 5 }))
  price('vine', () => m.vine([[1.12, 0.02], [1.2, 0.8], [1.45, 1.6], [1.32, 2.5], [1.22, 3.3], [1.45, 3.8], [1.8, 4.25], [2.6, 4.32]], { hang: [{ at: 1, long: 1.3, to: 1 }], seed: 4 }))
  price('bush', () => m.bush([4.9, 0, 0.2], { high: 1.7, pot: 0.42, seed: 2 })); price('bush small', () => m.bush([6.9, 0, 0.3], { high: 0.56, pot: 0.18, mat: 'cream', seed: 6 }))
  Object.assign(window, { prices })
  return { lamps: [[-5.4, 3.4, 3, 8], [0, 3.6, 3.4, 9], [5.6, 3, 3, 8]], veils: m.veils }
}
