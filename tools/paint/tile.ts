// Roof tiles and slates. docs/ART.md, 5, "Roof tiles".
import { Field, PX, smoke, type Family } from './hand.ts'
import { Paper, dice, grit, mix, step } from './paper.ts'

export const CLAY: Family = ['#8d1c34', '#f0503f', '#ffa070', '#f2b05a', '#1a080d', '#c06a9a']

/** Roof tiles, twenty in a row. On each: the shadow of the row above and an arch of bare clay under it, a calm glaze with a round shoulder, and all the drama in the lowest third, where pale licks run up between black claws. Then the lip, then black. */
export function tile(p: Paper, _row: number, seed: string): void {
  const F = new Field(p), r = dice('ti' + seed), n = 20, w = p.long / n, L = p.long, H = p.wide, N = grit('tn' + seed, 100), M = grit('tm' + seed, 300), wob = (u: number, v: number) => 0.7 * N((u / L) * 100, v * 22) + 0.35 * M((u / L) * 300, v * 60)
  F.add('g', () => 1) // black first: what no tile covers stays a joint
  const clouds = smoke(p, seed + 'c', 0.5, 0.2, -0.05, 0.16)
  for (let k = 0; k < n; k++) {
    const a = k * w + r.s(0.012) + r.f(1, 2.4) * PX, b = (k + 1) * w + r.s(0.012) - r.f(1.2, 3.4) * PX, low = H - r.f(3.5, 11) * PX, lean = r.s(0.012), c = r.f(0.02, 0.045), tone_ = r.pick([-0.16, -0.08, 0, 0.05, 0.11]), clay = r() < 0.35 ? r.f(0.16, 0.4) : r.f(0.02, 0.13), flank = r() < 0.3 ? (r() < 0.5 ? 1 : -1) : 0, cold = r() < 0.12 ? 0.5 : 0
    const In = Paper.inside([[a, -0.05], [b, -0.05], [b + lean, low - c * 0.9], [b + lean - c * 0.5, low - c * 0.22], [mix(a, b, 0.68) + lean, low + r.f(0, 2) * PX], [mix(a, b, 0.3) + lean, low + r.f(-1, 2) * PX], [a + lean + c * 0.5, low - c * 0.22], [a + lean, low - c * 0.9]])
    const claws = Array.from({ length: r.pick([0, 2, 3, 4]) }, (_, i) => ({ x: r.f(a + 0.02, b - 0.02), l: i ? r.f(0.018, 0.045) : r.f(0.04, 0.075), w: r.f(4, 9), s: r.s(0.3) }))
    const x0 = Math.floor((a - 0.03) * p.k), x1 = Math.ceil((b + 0.03) * p.k)
    for (let j = 0; j < p.h; j++) for (let i = x0; i <= x1; i++) {
      const u = (i + 0.5) / p.k, v = (j + 0.5) / p.k, z = j * p.w + ((i % p.w) + p.w) % p.w, d = In(u, v) / PX, q = (u - a) / (b - a), m = step(-0.6, 0.6, d + 0.5 * wob(u, v)); if (m <= 0) continue
      const s = (low - v) / PX, side = Math.min(d, 99), shoulder = v - 0.055 - clay * H * (1 - Math.pow(Math.abs(q * 2 - 1), 2.4) * 0.5) - (flank ? 0.1 * step(-0.05, 0.05, (flank > 0 ? q - 0.72 : 0.28 - q) + 0.09 * wob(u, v * 2)) : 0) + 0.012 * wob(u * 1.4, v), bare = step(1.4 * PX, -1.4 * PX, shoulder)
      let t = 0.5 + tone_ + 0.09 * clouds(u, v) + 0.1 * step(0.05, 0.3, q) * step(0.55, 0.32, q) - 0.12 * step(0.66, 1, q) + 0.05 * wob(u * 3, v * 0.3) // round: lighter left of the middle, darker to the right
      t += 0.16 * step(0, 2, shoulder / PX) * step(7, 3, shoulder / PX) // where the glaze begins it's thick and pale
      t += 0.3 * step(1.4, 2.6, s) * step(7.5, 5, s + 1.4 * wob(u * 2, 1)) * step(-0.2, 0.25, wob(u * 0.6, 7) + 0.25) - 0.22 * step(9, 13, s) * step(34, 15, s) * 0.6 // the lip, and dusk above it
      let g = 1 - m; g = Math.max(g, step(2.2, 0.8, side) * 0.3)
      for (const C of claws) { const h = s * PX, y = h / C.l; if (y < 1.05 && s > -2) { const half = (C.w / 2) * Math.pow(Math.max(0, 1 - y), 0.8) * (1 + 0.4 * wob(u * 2, v * 2)), e = Math.abs(u - C.x - C.s * h) / PX; g = Math.max(g, step(half + 0.6, half - 0.5, e)); t += 0.14 * step(half + 4.5, half + 1, e) * (1 - y) } }
      const under = v / PX; g = Math.max(g, step(5.5, 3.6, under + 1.6 * wob(u, 3))); t -= 0.42 * step(24, 5, under + 3 * wob(u, 9)) // the row above throws its shadow
      F.t[z] = t - 0.16 * bare; F.b[z] = bare * step(4, 7, under) * 0.96; F.g[z] = g; F.a[z] = cold
    }
  }
  F.lay(CLAY)
}
