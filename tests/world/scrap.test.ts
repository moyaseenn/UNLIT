/** The paper people's words are written on: wherever its tongue leaves it, no piece of the tongue's root sticks out beside a round corner. Everything in dots of the page. */
import { Group, MeshBasicMaterial } from 'three'
import { beforeAll, expect, test, vi } from 'vitest'
import type { Side } from '../../src/stage/room'
import { Scrap } from '../../src/world/scrap'

const DOTS = 62, PAGE = { w: 1366, h: 768 }
beforeAll(() => { vi.stubGlobal('innerWidth', PAGE.w); vi.stubGlobal('innerHeight', PAGE.h) })

interface P { x: number; y: number }
/** how far a spot lies outside of a shape, 0 inside */
function outside(p: P, shape: P[]): number {
  let inside = false, near = Infinity
  for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
    const a = shape[i]!, b = shape[j]!, dx = b.x - a.x, dy = b.y - a.y, q = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)))
    near = Math.min(near, Math.hypot(p.x - a.x - dx * q, p.y - a.y - dy * q))
    if (a.y > p.y !== b.y > p.y && p.x < (dx * (p.y - a.y)) / dy + a.x) inside = !inside
  }
  return inside ? 0 : near
}

/** Lay a paper, and give back its outline and the spots of the tongue's root that lie on it. */
function laid(w: number, h: number, side: Side, seed: number, share: number, foot: number): { shape: P[]; root: P[] } {
  const world = { paint: { solid: new MeshBasicMaterial() }, scene: new Group(), ink: { before: new Set() } }, s = new Scrap(world as never), x = 500, y = 300
  s.cut(w, h, side, seed)
  const flat = side === 'left' || side === 'right', root = flat ? { x: side === 'left' ? x : x + w, y: y + h * share } : { x: x + w * share, y: side === 'up' ? y : y + h }
  const out = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[side]!, tip = { x: root.x + out[0]! * 40, y: root.y + out[1]! * 40 }
  s.lay({ x, y, t: { side, root, tip, way: { x: -out[0]!, y: -out[1]! } }, grow: 1, open: 1, foot })
  const mesh = (s as unknown as { mesh: { geometry: { attributes: { position: { array: Float32Array } } } } }).mesh, at = mesh.geometry.attributes.position.array, sheet = (s as unknown as { flat: { s: number; off: number; nz: number }[] }).flat
  const dot = (i: number): P => ({ x: at[i * 3]! * DOTS + PAGE.w / 2, y: PAGE.h / 2 - at[i * 3 + 1]! * DOTS })
  // the front of the sheet: rows from the side with the tongue to the other one, each with the same number of corners
  const front = sheet.findIndex(v => v.nz < 0); let cols = 1; const near = (a: P, b: P): number => Math.hypot(a.x - b.x, a.y - b.y)
  while (cols < front - 1 && near(dot(cols), dot(cols - 1)) < near(dot(cols), dot(0)) + 1e-6 && near(dot(cols), dot(0)) > near(dot(cols - 1), dot(0))) cols++
  const rows = front / cols, one = Array.from({ length: rows }, (_, i) => dot(i * cols)), two = Array.from({ length: rows }, (_, i) => dot(i * cols + cols - 1)).reverse()
  // of the tongue: the second part (all of it when nothing hides it), its front, and the three rows from the edge onto the sheet
  const TN = 17, TM = 4, from = sheet.length + 2 * TN * (TM + 1)
  return { shape: [...one, ...two], root: [TN - 3, TN - 2, TN - 1].flatMap(i => Array.from({ length: TM + 1 }, (_, j) => dot(from + i * (TM + 1) + j))) }
}

test('no square piece of the tongue sticks out beside a corner of the paper, wherever it leaves it', () => {
  let worst = 0, where = ''
  for (const side of ['left', 'right', 'up', 'down'] as const) for (const [w, h] of [[150, 46], [230, 50], [230, 105], [300, 80], [310, 145], [440, 60]] as const) for (let seed = 1; seed < 9; seed++) for (const letter of [15, 21, 26]) for (let share = 0; share <= 1.001; share += 0.05) {
    const { shape, root } = laid(w, h, side, seed, share, letter * 0.6)
    // right at the end of a side there's no straight piece to grow out of. The paper never lies like that (stage/room.ts), and then the tongue is a thread
    const long = side === 'left' || side === 'right' ? h : w; if (Math.min(share, 1 - share) * long < 20) continue
    for (const p of root) { const o = outside(p, shape); if (o > worst) { worst = o; where = `${side} ${w}x${h}, sheet ${seed}, letters of ${letter}, at ${share.toFixed(2)}` } }
  }
  expect(worst, where).toBeLessThan(2.5) // (its edge is cut by hand and runs so much crooked)
})
