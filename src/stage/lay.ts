/**
 * The letters of the page lie on a board that hangs in the street. When the board or the camera moves they have to go along, exactly, so they get the
 * same view of it: four corners on the page, the four places on the screen where they are now, and the one flat picture that takes the first to the second.
 */
export interface Spot { x: number; y: number }

/** A CSS matrix that takes the box to these corners (upper left, upper right, lower right, lower left), measured from the page's own corner. Null when it lies there already. */
export function lay(box: { x: number; y: number; wide: number; high: number }, to: readonly Spot[]): string | null {
  const { x: X, y: Y, wide: W, high: H } = box, [p, q, r, s] = to as [Spot, Spot, Spot, Spot]
  if (Math.max(...[[p, X, Y], [q, X + W, Y], [r, X + W, Y + H], [s, X, Y + H]].map(([c, x, y]) => Math.max(Math.abs((c as Spot).x - (x as number)), Math.abs((c as Spot).y - (y as number))))) < 0.8) return null
  // (Heckbert 1989: from a square to any four corners)
  const ax = q.x - r.x, ay = q.y - r.y, bx = s.x - r.x, by = s.y - r.y, sx = p.x - q.x + r.x - s.x, sy = p.y - q.y + r.y - s.y, den = ax * by - bx * ay
  const g = (sx * by - bx * sy) / den, h = (ax * sy - sx * ay) / den
  const row = (u: number, v: number, w: number): [number, number, number] => [u / W, v / H, w - (u * X) / W - (v * Y) / H]
  const m = [row(q.x - p.x + g * q.x, s.x - p.x + h * s.x, p.x), row(q.y - p.y + g * q.y, s.y - p.y + h * s.y, p.y), row(g, h, 1)]
  return `matrix3d(${[m[0]![0], m[1]![0], 0, m[2]![0], m[0]![1], m[1]![1], 0, m[2]![1], 0, 0, 1, 0, m[0]![2], m[1]![2], 0, m[2]![2]].map(v => v.toPrecision(9)).join()})`
}
