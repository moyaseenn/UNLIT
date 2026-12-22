/**
 * Keeps the sign in the street (world/sign.ts) and the letters on the page (stage/) together while a program is open: it is built as big as the
 * page says, built again when the code outgrows it, and when it moves the letters go along. Where it hangs, and when it comes down or is hauled
 * up again, is the world's business (World.easel, World.haul).
 */
import type { Answer } from '../world/answers'
import type { Face, Sheet } from '../world/sign'
import type { Hung } from '../stage/wire'
import { ARM } from '../world/sign'
import { Shelf } from '../world/shelf'
import type { Game } from './game'

/** Hang a sign for the program that is open, and under it, small, what the program says. Gives back how to take it down: it goes as soon as it is out of the picture. */
export function hangSign(g: Game, answer: Answer): () => void {
  const w = g.world, stage = g.stage, same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b)
  let face: Face | null = null, sheet: Sheet | null = null, over = false, hung: readonly Hung[] = [], fresh = true
  // what the program works on hangs beside the sign, on the same arm
  const shelf = w.paint ? new Shelf(w) : null, picture = stage.picture
  // from the page's own corner to the middle of the sign's upper edge
  const from = (h: Hung): Hung => { const b = stage.board(), { x0, y0 } = stage.plan.wire; return { ...h, x: h.x + x0 - b.x - b.wide / 2, y: h.y + y0 - b.y } }
  const lanterns = (): void => w.sign?.values.show(hung.map(from))
  const fit = (): void => {
    if (over) return
    const b = stage.board(), dots = Math.round, { says, tell } = stage.plan
    stage.onPlan?.()
    const middle = b.x + b.wide / 2, f: Face = { wide: dots(b.wide), high: dots(b.high), top: b.top, rows: b.rows, row: b.row, left: b.left, letter: b.letter, size: b.size, over: dots(b.y), right: dots(stage.plan.w - middle), reach: dots(middle - stage.plan.wire.x0), wing: shelf && picture.has ? dots(middle - stage.plan.over.x0) : 0, values: stage.lit, says: dots(says.y1 - says.y0), tell }
    if (!same(f, face)) { face = f; sheet = null; shelf?.free(); w.hang(f, answer); if (shelf) { shelf.hang(w.sign, stage.plan.w); if (w.sign) w.sign.shelf = shelf } lanterns(); fresh = true }
    const p = b.paper, s = p && { x: dots(p.x - b.x), y: dots(p.y - b.y), wide: p.wide, high: p.high }
    if (!same(s, sheet)) { sheet = s; w.sign?.order(s) }
  }
  fit(); stage.onBoard = fit
  // the letters of the page are painted on the planks, anew whenever one of them is different
  const look = new MutationObserver(() => { fresh = true }), what = { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class'] }
  look.observe(stage.code, what); let folded: unknown = null
  const letters = (): void => {
    if (stage.fold.pieces !== folded || stage.fold.moves) { folded = stage.fold.pieces; fresh = true }
    if (fresh) { fresh = false; w.sign?.write(stage.written()) }
  }
  stage.painted(true); w.ink.sharpen(1) // (small letters have to be drawn finely, on a slow computer too)
  if (w.sign) stage.wire.built = { show: list => { hung = list; lanterns() }, touch: key => w.sign?.values.touch(key) }
  // the writing on a lantern swings with it, round the place where its cord is tied to the arm
  const swing = (): void => {
    for (const h of hung) {
      const o = w.sign?.values.off(h.key), s = h.el.style, board = h.el.classList.contains('room'); if (!o || !w.sign) continue
      const at = from(h), d = w.sign.before(at.x, at.y + h.em * 4, o.z)
      s.transformOrigin = `${board ? '50%' : '0'} ${ARM - stage.plan.wire.y0 - h.y - (board ? h.em : 0)}px`; s.translate = `${(o.x + d.x).toFixed(1)}px ${(o.y + d.y).toFixed(1)}px`; s.rotate = `${o.turn.toFixed(4)}rad`
    }
  }
  if (w.sign) picture.on(shelf)
  const stop = g.each(dt => {
    shelf?.step(dt)
    if (over && !w.easel) { stop(); look.disconnect(); stage.painted(false); w.ink.sharpen(0); if (w.sign === mine) { shelf?.free(); w.hang(null); stage.wire.built = null }; if (picture.by === shelf) picture.on(null); shelf?.dispose(); return }
    w.ink.shared.uHush!.value = w.easel ? Math.max(0, 1 - w.easel.up) : 0 // the light moves over to the sign, so the eye does too
    if (w.easel && w.sign) { stage.layOn(w.sign.corners); swing(); letters() }
  })
  let mine = w.sign
  return () => { over = true; mine = w.sign; if (stage.onBoard === fit) stage.onBoard = undefined }
}
