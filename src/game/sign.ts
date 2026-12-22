/**
 * Keeps the sign in the street (world/sign.ts) and the letters on the page (stage/) together while a program is open: it is built as big as the
 * code needs, built again when the code outgrows it, and when it moves the letters go along.
 */
import type { Climb } from '../world/lot'
import type { Face, Sheet } from '../world/sign'
import { yawAt } from '../world/strip'
import type { Game } from './game'

/** Hang a sign for the program on this floor. Gives back how to take it down. */
export function hangSign(g: Game, i: number, climb: Climb): () => void {
  const w = g.world, stage = g.stage, same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b)
  let face: Face | null = null, sheet: Sheet | null = null, up = 1
  const fit = (): void => {
    const b = stage.board(), dots = Math.round, wide = b.left + b.letter * (b.cols + 2)
    const f: Face = { wide: dots(wide), rows: b.rows, row: b.row, left: b.left, letter: b.letter, over: dots(b.y), right: dots(stage.plan.w - b.x - wide / 2) }
    if (!same(f, face)) { face = f; sheet = null; w.hang(f) }
    const p = b.paper, s = p && { x: dots(p.x - b.x), y: dots(p.y - b.y), wide: p.wide, high: p.high }
    if (!same(s, sheet)) { sheet = s; w.sign?.order(s) }
    // until words' close camera is here: the place in the old picture
    const glass = w.glass(i, climb, 2.2), c = glass.at(b.x + wide / 2, b.y + (b.rows * b.row) / 2)
    w.easel = { at: w.out(w.lot(i), c.x, c.y, 2.2), yaw: yawAt(w.lot(i).s), m: glass.metres, up }
  }
  fit(); stage.onBoard = fit
  const stop = g.each(dt => {
    up = Math.max(0, up - dt / 0.9)
    const go = w.easel && w.sign?.place({ ...w.easel, up: up * up }, dt); if (go) stage.el.style.setProperty('--sign', `${go.x.toFixed(2)}px ${go.y.toFixed(2)}px`)
  })
  return () => { stop(); stage.onBoard = undefined; w.hang(null); w.easel = null }
}
