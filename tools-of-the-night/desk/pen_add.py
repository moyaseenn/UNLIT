import re
f='/Users/yaseenmo/Developer/unlit-try/art-b/src/world/pen.ts'
s=open(f).read()
add='''
/** A box somebody has fed too well: round corners, and sides that bow outwards. Corners go left top, right top, right bottom, left bottom. */
export function plump(x0: number, y0: number, x1: number, y1: number, r: number | [number, number, number, number], bow = 0, n = 7): V2[] {
  const [tl, tr, br, bl] = typeof r === 'number' ? [r, r, r, r] : r
  const side = (a: V2, b: V2, nx: number, ny: number): V2[] => {
    const k = bow ? 6 : 1
    return Array.from({ length: k + 1 }, (_, i) => { const t = i / k, o = bow * 4 * t * (1 - t); return [a[0] + (b[0] - a[0]) * t + nx * o, a[1] + (b[1] - a[1]) * t + ny * o] as V2 })
  }
  return join(
    side([x0 + bl, y0], [x1 - br, y0], 0, -1), arc(x1 - br, y0 + br, br, -Math.PI / 2, 0, n),
    side([x1, y0 + br], [x1, y1 - tr], 1, 0), arc(x1 - tr, y1 - tr, tr, 0, Math.PI / 2, n),
    side([x1 - tr, y1], [x0 + tl, y1], 0, 1), arc(x0 + tl, y1 - tl, tl, Math.PI / 2, Math.PI, n),
    side([x0, y1 - tl], [x0, y0 + bl], -1, 0), arc(x0 + bl, y0 + bl, bl, Math.PI, Math.PI * 1.5, n))
}
/** The same outline, d metres further in. */
export function inset(pts: V2[], d: number): V2[] {
  const n = pts.length
  let area = 0
  for (let k = 0; k < n; k++) { const a = pts[k]!, b = pts[(k + 1) % n]!; area += a[0] * b[1] - b[0] * a[1] }
  const w = area > 0 ? 1 : -1
  return pts.map((p, k) => {
    const a = pts[(k + n - 1) % n]!, b = pts[(k + 1) % n]!
    const l0 = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, l1 = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1
    const n0 = [-(p[1] - a[1]) / l0, (p[0] - a[0]) / l0], n1 = [-(b[1] - p[1]) / l1, (b[0] - p[0]) / l1]
    const mx = n0[0]! + n1[0]!, my = n0[1]! + n1[1]!, m = Math.hypot(mx, my) || 1, c = Math.max(0.45, m / 2)
    return [p[0] + (w * d * mx) / m / c, p[1] + (w * d * my) / m / c] as V2
  })
}
'''
assert 'export function plump' not in s
s=s.replace("\nexport type ArchKind =", add+"\nexport type ArchKind =",1)
open(f,'w').write(s)
