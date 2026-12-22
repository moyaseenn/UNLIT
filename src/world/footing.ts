/**
 * Whatever holds her is drawn right under her boots.
 *
 * Her feet live on a flat drawing, along the street and up, and don't know how deep in the picture a ledge lies. Two new players stood in the air in front of the
 * walls between the houses that way. So when a place is built, this looks at every thing that says it holds: at which depth is there a drawn top at that height, along most of it?
 * There she'll walk, and the second player a step behind her. What isn't drawn at the ends doesn't hold there either, and what isn't drawn at all within reach doesn't hold.
 * tools/watch/feet.mjs goes over all of it in the finished town.
 */
import type { Platform } from './kit'
import type { Strip } from './strip'

/**
 * how deep she can walk up there, in metres from the middle of the street: the usual place first. The fronts of the houses are at 2.5. But an upper floor
 * can hang out over the street (the Ferry Office, with its ledge at 0.8), and a tower can stand further back (Customs House, the Bell Tower, 2.6 to 2.8).
 */
const LANES = [1.6, 1.7, 1.5, 1.8, 1.4, 1.9, 1.3, 2, 1.2, 2.1, 1.1, 2.2, 1, 2.3, 0.9, 2.4, 0.8, 2.5, 0.7, 2.6, 0.6, 2.7, 2.8, 2.9]
/** the second player stands this much deeper */
export const BESIDE = 0.3
/** and where that's behind the ledge: closer, or in front of the first one */
const ELSE = [BESIDE, 0.2, -0.2, -0.3, 0.1, 0]
const FROM = 0.5, ROW = 0.1, ROWS = 27, COLUMN = 0.15, NEAR = 0.2, FLAT = 0.06

/** p and at: the corners and the triangles of everything that's drawn there */
export function footing(strip: Strip, p: ArrayLike<number>, at: ArrayLike<number>, list: readonly Platform[]): Platform[] {
  const looks = list.map(q => {
    const f = strip.frame((q.s0 + q.s1) / 2), half = (q.s1 - q.s0) / 2, n = Math.max(2, Math.ceil((q.s1 - q.s0) / COLUMN) + 1)
    return { q, x: f.x, z: f.z, tx: f.tx, tz: f.tz, half, n, gap: (half * 2) / (n - 1), high: new Float32Array(n * ROWS).fill(99) }
  }), lo = Math.min(...list.map(q => q.y)) - NEAR, hi = Math.max(...list.map(q => q.y)) + NEAR
  for (let t = 0; t + 2 < at.length; t += 3) {
    const a = at[t]! * 3, b = at[t + 1]! * 3, c = at[t + 2]! * 3, ay = p[a + 1]!, by = p[b + 1]!, cy = p[c + 1]!, min = Math.min(ay, by, cy), max = Math.max(ay, by, cy)
    if (max < lo || min > hi) continue
    for (const o of looks) {
      const y = o.q.y; if (max < y - NEAR || min > y + NEAR) continue
      const ax = p[a]! - o.x, az = p[a + 2]! - o.z, bx = p[b]! - o.x, bz = p[b + 2]! - o.z, cx = p[c]! - o.x, cz = p[c + 2]! - o.z
      // along the thing, and how deep
      const au = ax * o.tx + az * o.tz, bu = bx * o.tx + bz * o.tz, cu = cx * o.tx + cz * o.tz; if (Math.max(au, bu, cu) < -o.half || Math.min(au, bu, cu) > o.half) continue
      const ar = ax * o.tz - az * o.tx, br = bx * o.tz - bz * o.tx, cr = cx * o.tz - cz * o.tx; if (Math.max(ar, br, cr) < FROM || Math.min(ar, br, cr) > FROM + ROW * ROWS) continue
      const flat = Math.abs((bu - au) * (cr - ar) - (br - ar) * (cu - au)), up = Math.hypot((br - ar) * (cy - ay) - (by - ay) * (cr - ar), (by - ay) * (cu - au) - (bu - au) * (cy - ay)); if (flat < 1e-7 || up > flat * 1.5) continue // too steep to stand on
      const D = (br - cr) * (au - cu) + (cu - bu) * (ar - cr), i0 = Math.max(0, Math.ceil((Math.min(au, bu, cu) + o.half) / o.gap - 1e-3)), i1 = Math.min(o.n - 1, Math.floor((Math.max(au, bu, cu) + o.half) / o.gap + 1e-3)), j0 = Math.max(0, Math.ceil((Math.min(ar, br, cr) - FROM) / ROW)), j1 = Math.min(ROWS - 1, Math.floor((Math.max(ar, br, cr) - FROM) / ROW))
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const u = i * o.gap - o.half, r = FROM + j * ROW, k = ((br - cr) * (u - cu) + (cu - bu) * (r - cr)) / D, m = ((cr - ar) * (u - cu) + (au - cu) * (r - cr)) / D; if (k < -0.02 || m < -0.02 || k + m > 1.02) continue
        const h = k * ay + m * by + (1 - k - m) * cy, was = o.high[i * ROWS + j]!; if (Math.abs(h - y) < NEAR && Math.abs(h - y) < Math.abs(was - y)) o.high[i * ROWS + j] = h
      }
    }
  }
  return looks.flatMap(({ q, n, gap, high }) => {
    if (q.kind === 'awning') return [q] // cloth hangs where it says, and throws her up again
    let best: { r: number; y: number; good: boolean[] } | null = null, most = 0; const row = (r: number): number[] => { const j = Math.round((r - FROM) / ROW); return Array.from({ length: n }, (_, i) => (j < 0 || j >= ROWS ? 99 : high[i * ROWS + j]!)) }
    const two = (good: boolean[], y: number, r: number, d: number): number => row(r + d).filter((h, i) => good[i] && Math.abs(h - y) < FLAT).length
    for (const r of LANES) {
      const tops = row(r), there = tops.filter(h => h < 90).sort((a, b) => a - b); if (!there.length) continue
      const y = there[there.length >> 1]!, good = tops.map(h => Math.abs(h - y) < FLAT), worth = good.filter(Boolean).length / n + (0.4 * two(good, y, r, BESIDE)) / n - Math.abs(r - 1.6) * 0.05; if (worth > most + 1e-6) { most = worth; best = { r, y, good } }
    }
    if (!best || best.good.filter(Boolean).length < n * 0.5) return []
    const { r, y, good } = best, a = good.indexOf(true), b = good.lastIndexOf(true), all = good.filter(Boolean).length, beside = ELSE.find(d => two(good, y, r, d) > all * 0.9) ?? 0
    return [{ ...q, r, y, s0: q.s0 + a * gap, s1: q.s0 + b * gap, ...(beside !== BESIDE && { beside }) }]
  })
}
