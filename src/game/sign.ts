/**
 * Keeps the sign in the street (world/sign.ts) and the letters on the page (stage/) together while a program is open: it is built as big as the
 * page says, built again when the code outgrows it, and when it moves the letters go along. Where it hangs, and when it comes down or is hauled
 * up again, is the world's business (World.easel, World.haul).
 */
import type { Answer } from '../world/answers'
import type { Face, Sheet } from '../world/sign'
import type { Game } from './game'

/** Hang a sign for the program that is open, and under it, small, what the program says. Gives back how to take it down: it goes as soon as it is out of the picture. */
export function hangSign(g: Game, answer: Answer | null): () => void {
  const w = g.world, stage = g.stage, same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b)
  let face: Face | null = null, sheet: Sheet | null = null, over = false
  const fit = (): void => {
    if (over) return
    const b = stage.board(), dots = Math.round, { says, tell } = stage.plan
    stage.onPlan?.()
    const f: Face = { wide: dots(b.wide), rows: b.rows, row: b.row, left: b.left, letter: b.letter, over: dots(b.y), right: dots(stage.plan.w - b.x - b.wide / 2), says: dots(says.y1 - says.y0), tell }
    if (!same(f, face)) { face = f; sheet = null; w.hang(f, answer) }
    const p = b.paper, s = p && { x: dots(p.x - b.x), y: dots(p.y - b.y), wide: p.wide, high: p.high }
    if (!same(s, sheet)) { sheet = s; w.sign?.order(s) }
  }
  fit(); stage.onBoard = fit
  const stop = g.each(() => {
    if (over && !w.easel) { stop(); if (w.sign === mine) w.hang(null); return }
    w.ink.shared.uHush!.value = w.easel ? Math.max(0, 1 - w.easel.up) : 0 // the light moves over to the sign, so the eye does too
    if (w.easel && w.sign) stage.layOn(w.sign.corners)
  })
  let mine = w.sign
  return () => { over = true; mine = w.sign; if (stage.onBoard === fit) stage.onBoard = undefined }
}
