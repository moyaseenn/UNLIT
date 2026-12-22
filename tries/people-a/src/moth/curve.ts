/** Small helpers for drawing with curves. A point is [x, y]. */
export type P2 = [number, number]

export const TAU = Math.PI * 2
export const clamp = (x: number, lo = 0, hi = 1): number => Math.max(lo, Math.min(hi, x))
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t
export const smooth = (a: number, b: number, x: number): number => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export const mix2 = (a: P2, b: P2, t: number): P2 => [mix(a[0], b[0], t), mix(a[1], b[1], t)]

/** Numbers from 0 to 1 that are the same for the same seed. */
export function dice(seed: number): () => number {
  let a = (seed * 2654435761) >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A slow wobble along a line, about -1 to 1. */
export function wobble(seed: number): (x: number) => number {
  const r = dice(seed), a = r() * TAU, b = r() * TAU, c = r() * TAU
  return x => Math.sin(x * 2.1 + a) * 0.5 + Math.sin(x * 4.7 + b) * 0.32 + Math.sin(x * 9.3 + c) * 0.18
}

/** A soft curve through all the points, as n + 1 points the same distance apart. */
export function through(pts: P2[], n: number): P2[] {
  if (pts.length < 3) return evenly(pts, n)
  const fine: P2[] = []
  for (let i = 0; i + 1 < pts.length; i++) {
    const p1 = pts[i]!, p2 = pts[i + 1]!
    const p0 = pts[i - 1] ?? ([2 * p1[0] - p2[0], 2 * p1[1] - p2[1]] as P2), p3 = pts[i + 2] ?? ([2 * p2[0] - p1[0], 2 * p2[1] - p1[1]] as P2)
    // the pull at each point is measured against its neighbours, so close points don't make loops
    const d = (a: P2, b: P2): number => Math.sqrt(Math.hypot(a[0] - b[0], a[1] - b[1])) + 1e-6, t1 = d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3)
    for (let k = i ? 1 : 0; k <= 12; k++) {
      const t = t1 + ((t2 - t1) * k) / 12
      const at = (a: P2, b: P2, ta: number, tb: number): P2 => mix2(a, b, (t - ta) / (tb - ta))
      const a1 = at(p0, p1, 0, t1), a2 = at(p1, p2, t1, t2), a3 = at(p2, p3, t2, t3)
      fine.push(at(at(a1, a2, 0, t2), at(a2, a3, t1, t3), t1, t2))
    }
  }
  return evenly(fine, n)
}

/** The same line again as n + 1 points the same distance apart. */
export function evenly(line: P2[], n: number): P2[] {
  const long = [0]
  for (let i = 1; i < line.length; i++) long.push(long[i - 1]! + Math.hypot(line[i]![0] - line[i - 1]![0], line[i]![1] - line[i - 1]![1]))
  const all = long[long.length - 1]!, out: P2[] = []
  let k = 0
  for (let i = 0; i <= n; i++) {
    const want = (all * i) / n
    while (k + 2 < line.length && long[k + 1]! < want) k++
    out.push(mix2(line[k]!, line[k + 1]!, clamp((want - long[k]!) / (long[k + 1]! - long[k]! + 1e-9))))
  }
  return out
}

/** A place on a line, 0 at its start, 1 at its end. */
export function along(line: P2[], t: number): P2 {
  const k = clamp(t) * (line.length - 1), i = Math.min(line.length - 2, Math.floor(k))
  return mix2(line[i]!, line[i + 1]!, k - i)
}

/** To the left of the way a line runs, one long. */
export function beside(line: P2[], i: number): P2 {
  const a = line[Math.max(0, i - 1)]!, b = line[Math.min(line.length - 1, i + 1)]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
  return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]
}
