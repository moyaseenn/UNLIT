/**
 * Where a small moth sits down. Real ones that have reached a lamp tire themselves out and then sit on the wall next to it for hours, each on a spot of its own. So while somebody writes ours do that
 * too: on the front of the house behind her, over everybody's heads and over what they say, half a metre from each other and never on a word. The house itself is asked what is there. Its triangles are laid on a small
 * grid, seen from the front, and the one nearest to us counts, so nobody ever sits in the air or inside a beam. That's asked once for each floor, a bit in every picture, so nobody feels it.
 */
import type { P3 } from './fly'

/** p: where its feet are. out: straight out of the wall. right: along it. lean: how it's turned there, 0 with its nose up, in radians to the right */
export interface Seat { p: P3; out: P3; right: P3; lean: number }
export interface Wall {
  solid: readonly { p: ArrayLike<number>; i: ArrayLike<number> }[]
  /** a place at the front of the house, the way along the street to the right, and level out of the front towards us */
  at: P3; right: P3; out: P3
  /** the piece that's asked, in metres from there: to the right, up, and out */
  x0: number; x1: number; y0: number; y1: number; z0: number; z1: number
  free: (x: number, y: number) => boolean
  /** from here on up nothing that somebody says hangs in front of it, so these seats are taken first */
  best: number
}

/** one square of the grid, how many triangles are looked at in one picture, and how even the wall has to be round a seat: so far to every side, and so many metres in or out */
const CELL = 0.08, SHARE = 24000, ROUND = 1, EVEN = 0.05
/** They sit so far apart if there's room, and never closer than this */
export const APART = 0.62, LEAST = 0.42

/** Up to so many seats, the first one free. dice: 0..1, always the same for the same floor */
export function* seek(w: Wall, many: number, dice: (n: number) => number): Generator<void, Seat[]> {
  const nx = Math.ceil((w.x1 - w.x0) / CELL), ny = Math.ceil((w.y1 - w.y0) / CELL), deep = new Float32Array(nx * ny).fill(-99), flat = new Uint8Array(nx * ny), { right: R, out: O, at: A } = w
  let share = SHARE
  for (const { p: P, i: I } of w.solid) for (let f = 0; f < I.length; f += 3) {
    if (--share < 0) { share = SHARE; yield }
    const a = I[f]! * 3, b = I[f + 1]! * 3, c = I[f + 2]! * 3
    const ay = P[a + 1]! - A.y - w.y0, by = P[b + 1]! - A.y - w.y0, cy = P[c + 1]! - A.y - w.y0, high = w.y1 - w.y0; if ((ay < 0 && by < 0 && cy < 0) || (ay > high && by > high && cy > high)) continue
    const adx = P[a]! - A.x, adz = P[a + 2]! - A.z, bdx = P[b]! - A.x, bdz = P[b + 2]! - A.z, cdx = P[c]! - A.x, cdz = P[c + 2]! - A.z
    const ax = adx * R.x + adz * R.z - w.x0, bx = bdx * R.x + bdz * R.z - w.x0, cx = cdx * R.x + cdz * R.z - w.x0, wide = w.x1 - w.x0; if ((ax < 0 && bx < 0 && cx < 0) || (ax > wide && bx > wide && cx > wide)) continue
    const all = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (Math.abs(all) < 1e-7) continue
    const az = adx * O.x + adz * O.z, bz = bdx * O.x + bdz * O.z, cz = cdx * O.x + cdz * O.z
    // how much of it looks at us: the flat share of its real size
    const ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az, level = Math.abs(all) / Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, all)
    const i0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) / CELL - 0.5)), i1 = Math.min(nx - 1, Math.floor(Math.max(ax, bx, cx) / CELL - 0.5)), j0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) / CELL - 0.5)), j1 = Math.min(ny - 1, Math.floor(Math.max(ay, by, cy) / CELL - 0.5))
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = (i + 0.5) * CELL, y = (j + 0.5) * CELL, u = ((bx - x) * (cy - y) - (cx - x) * (by - y)) / all, v = ((cx - x) * (ay - y) - (ax - x) * (cy - y)) / all; if (u < -1e-4 || v < -1e-4 || u + v > 1.0001) continue
      const z = u * az + v * bz + (1 - u - v) * cz, k = j * nx + i; if (z > deep[k]!) { deep[k] = z; flat[k] = level > 0.86 ? 1 : 0 }
    }
  }
  yield
  const good: [number, number, number][] = []
  for (let j = ROUND; j < ny - ROUND; j++) for (let i = ROUND; i < nx - ROUND; i++) {
    const z = deep[j * nx + i]!; if (z < w.z0 || z > w.z1) continue
    let ok = true; for (let q = -ROUND; ok && q <= ROUND; q++) for (let n = -ROUND; ok && n <= ROUND; n++) { const k = (j + q) * nx + i + n; ok = flat[k] === 1 && Math.abs(deep[k]! - z) < EVEN }
    const x = w.x0 + (i + 0.5) * CELL, y = w.y0 + (j + 0.5) * CELL; if (ok && w.free(x, y)) good.push([x, y, z])
  }
  const taken: [number, number, number][] = [], room = (g: readonly [number, number, number]): number => Math.min(99, ...taken.map(t => Math.hypot(t[0] - g[0], t[1] - g[1])))
  for (let n = 0; n < many; n++) {
    let best: [number, number, number] | null = null, most = -1
    good.forEach((g, i) => { const d = room(g); if (d < LEAST) return; const how = Math.min(d, APART) * 4 + dice(i * 7 + n) + (g[1] > w.best ? 1.5 : 0); if (how > most) { most = how; best = g } })
    if (!best) break; taken.push(best)
  }
  return taken.map(([x, y, z], n) => ({ p: { x: A.x + R.x * x + O.x * z, y: A.y + y, z: A.z + R.z * x + O.z * z }, out: O, right: R, lean: (dice(900 + n) - 0.5) * 2.4 }))
}
