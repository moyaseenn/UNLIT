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

const OUT = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] } as const
/** A paper that hangs there, and how to lay it with its tongue at any spot of this side. Gives back its outline and the spots of the tongue's root that lie on it. */
function paper(w: number, h: number, side: Side, seed: number): (share: number, foot: number) => { shape: P[]; root: P[] } {
  const world = { paint: { solid: new MeshBasicMaterial() }, scene: new Group(), ink: { before: new Set() } }, s = new Scrap(world as never), x = 500, y = 300, out = OUT[side], flat = side === 'left' || side === 'right'
  s.cut(w, h, side, seed)
  const { mesh, flat: sheet } = s as unknown as { mesh: { geometry: { attributes: { position: { array: Float32Array } } } }; flat: { nz: number }[] }, at = mesh.geometry.attributes.position.array
  const dot = (i: number): P => ({ x: at[i * 3]! * DOTS + PAGE.w / 2, y: PAGE.h / 2 - at[i * 3 + 1]! * DOTS }), front = sheet.findIndex(v => v.nz < 0), TN = 17, TM = 4, from = sheet.length + 2 * TN * (TM + 1)
  // the front of the sheet: rows from the side with the tongue to the other one, each with the same number of corners
  const cols = Math.max(5, Math.min(16, Math.round((flat ? h : w) / DOTS / 0.34))) + 1, rows = front / cols
  return (share, foot) => {
    const root = flat ? { x: side === 'left' ? x : x + w, y: y + h * share } : { x: x + w * share, y: side === 'up' ? y : y + h }
    s.lay({ x, y, t: { side, root, tip: { x: root.x + out[0] * 40, y: root.y + out[1] * 40 }, way: { x: -out[0], y: -out[1] } }, grow: 1, open: 1, foot })
    const one = Array.from({ length: rows }, (_, i) => dot(i * cols)), two = Array.from({ length: rows }, (_, i) => dot(i * cols + cols - 1)).reverse()
    // of the tongue: its front, all of it (nothing hides it here), the three rows from the edge onto the sheet
    return { shape: [...one, ...two], root: [TN - 3, TN - 2, TN - 1].flatMap(i => Array.from({ length: TM + 1 }, (_, j) => dot(from + i * (TM + 1) + j))) }
  }
}

test('no square piece of the tongue sticks out beside a corner of the paper, wherever it leaves it', () => {
  let worst = 0, where = '', looked = 0
  for (const side of ['left', 'right', 'up', 'down'] as const) for (const [w, h] of [[150, 46], [230, 50], [230, 105], [300, 80], [310, 145], [440, 60]] as const) for (let seed = 1; seed < 5; seed++) {
    const lay = paper(w, h, side, seed), long = side === 'left' || side === 'right' ? h : w
    for (const letter of [15, 21, 26]) for (let share = 0; share <= 1.001; share += 0.1) {
      // right at the end of a side there's no straight piece to grow out of. The paper never lies like that (stage/room.ts)
      if (Math.min(share, 1 - share) * long < 20) continue
      const { shape, root } = lay(share, letter * 0.6); looked++
      for (const p of root) { const o = outside(p, shape); if (o > worst) { worst = o; where = `${side} ${w}x${h}, sheet ${seed}, letters of ${letter}, at ${share.toFixed(2)}` } }
    }
  }
  expect(looked).toBeGreaterThan(500)
  expect(worst, where).toBeLessThan(2.5) // (its edge is cut by hand and runs so much crooked)
}, 60000)
