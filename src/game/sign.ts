/**
 * Keeps the sign in the street (world/sign.ts) and the letters on the page (stage/) together while a program is open: it is built as big as the
 * page says, built again when the code outgrows it, and when it moves the letters go along. Where it hangs, and when it comes down or is hauled
 * up again, is the world's business (World.easel, World.haul).
 */
import type { Answer } from '../world/answers'
import type { Face, Sheet } from '../world/sign'
import type { Hung } from '../stage/wire'
import { ARM } from '../world/sign'
import type { Game } from './game'

/** Hang a sign for the program that is open, and under it, small, what the program says. lot: the house it hangs on. Gives back how to take it down: it goes as soon as it is out of the picture. */
export function hangSign(g: Game, answer: Answer | null, lot = -1): () => void {
  const w = g.world, stage = g.stage, same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b)
  let face: Face | null = null, sheet: Sheet | null = null, over = false, hung: readonly Hung[] = [], fresh = true, still = false
  // from the page's own corner to the middle of the sign's upper edge
  const from = (h: Hung): Hung => { const b = stage.board(), { x0, y0 } = stage.plan.wire; return { ...h, x: h.x + x0 - b.x - b.wide / 2, y: h.y + y0 - b.y } }
  const lanterns = (): void => w.sign?.values.show(hung.map(from), still)
  const fit = (): void => {
    if (over) return
    const b = stage.board(), dots = Math.round, { says, tell, most } = stage.plan
    stage.onPlan?.()
    const middle = b.x + b.wide / 2, f: Face = { wide: dots(b.wide), high: dots(b.high), top: b.top, rows: b.rows, row: b.row, left: b.left, letter: b.letter, size: b.size, over: dots(b.y), right: dots(stage.plan.w - middle), reach: dots(middle - stage.plan.wire.x0), values: stage.lit, says: dots(says.y1 - says.y0), tell, most }
    if (!same(f, face)) { still = !!face; face = f; sheet = null; w.hang(f, answer); lanterns(); stage.wire.tidy(); stage.nights.again(); fresh = true; still = false } // another sign in the same place: what hangs there just hangs there
    const p = b.paper, s = p && { x: dots(p.x - b.x), y: dots(p.y - b.y), wide: p.wide, high: p.high }
    if (!same(s, sheet)) { sheet = s; w.sign?.order(s) }
  }
  fit(); stage.onBoard = fit
  // the letters of the page are painted on the planks, anew whenever one of them is different
  const look = new MutationObserver(() => { fresh = true }), what = { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class'] }
  look.observe(stage.code, what); let folded: unknown = null, top = 1, typing = -1
  const letters = (): void => {
    if (stage.fold.pieces !== folded || stage.fold.moves) { folded = stage.fold.pieces; fresh = true }
    if (stage.editor.top !== top) { top = stage.editor.top; fresh = true } // a whole program was scrolled
    const { state, hasFocus } = stage.editor.view, here = hasFocus && !state.readOnly ? state.selection.main.head : -1; if (here !== typing) { typing = here; fresh = true }
    if (fresh) { fresh = false; w.sign?.write(stage.written()) }
  }
  stage.painted(true); w.ink.sharpen(1) // (small letters have to be drawn finely, on a slow computer too)
  if (w.sign) stage.wire.built = { show: list => { hung = list; lanterns() }, touch: key => w.sign?.values.touch(key), uses: e => w.sign?.values.uses(e) ?? false }
  // the nights and the wishes hang from the sign's left post
  stage.nights.built = list => { const b = stage.board(), { x0, y0 } = stage.plan.nights; w.sign?.nights.show(list.map(n => ({ ...n, x: n.x + x0 - b.x - b.wide / 2, y: n.y + y0 - b.y })), w.sign.left, w.sign.low, still || !w.easel || w.easel.up > 0.5) }
  stage.nights.again()
  // the writing on a lantern swings and turns with it, round the place where its cord is tied to the arm
  const swing = (): void => {
    const { y } = stage.board(); stage.wire.tidy()
    w.sign?.values.each(({ el, x: at, y: top, em }, o) => {
      const s = el.style, board = el.classList.contains('room'), d = w.sign!.before(at, top + em * 4, o.z)
      s.transformOrigin = `${board ? '50%' : '0'} ${ARM - top - y - (board ? em : 0)}px`; s.translate = `${(o.x + d.x).toFixed(1)}px ${(o.y + d.y).toFixed(1)}px`; s.rotate = `${o.turn.toFixed(4)}rad`; s.scale = o.wide > 0.999 ? '' : `${o.wide.toFixed(3)} 1`
    })
  }
  // whoever stands more than half behind the sign isn't seen while it hangs there, or two legs without anybody would stand under it
  const behind = (): void => {
    const [a, , c] = w.sign && w.easel && w.easel.up < 0.4 ? w.sign.corners : []
    for (const f of w.folk) {
      const { at, tall } = f, feet = w.project([at.x, at.y, at.z]), head = w.project([at.x, at.y + tall, at.z])
      f.behind = !!a && feet.x > a.x && feet.x < c!.x && Math.min(feet.y, c!.y) - Math.max(head.y, a.y) > (feet.y - head.y) * 0.4
    }
  }
  // our flame burns out here on the board now, and whoever talks with us still has to have a face
  const shines = (): void => {
    const from = w.sign?.post, { x, z } = w.kid.group.position; if (!from) return
    const near = w.folk.filter(f => !f.behind && Math.hypot(f.at.x - x, f.at.z - z) < 4), far = near.map(({ at, tall }) => Math.hypot(at.x - from[0], at.y + tall / 2 - from[1], at.z - from[2]))
    w.glim.reach = Math.max(1.8, Math.min(3.2, (Math.max(0, ...far) + 1.4) / 4.1))
  }
  const stop = g.each(() => {
    behind(); shines()
    if (over && !w.easel) { stop(); look.disconnect(); stage.painted(false); w.ink.sharpen(0); if (w.sign === mine) { w.hang(null); stage.wire.built = null; stage.nights.built = null }; return }
    w.ink.shared.uMine!.value = lot; w.ink.shared.uHush!.value = w.easel ? Math.max(0, 1 - w.easel.up) : 0 // the light moves over to the sign, so the eye does too
    if (w.easel && w.sign) { stage.layOn(w.sign.corners); swing(); letters(); stage.hoist(w.sign.lifted, ARM, w.sign.rolled) }
  })
  let mine = w.sign
  return () => { over = true; mine = w.sign; if (stage.onBoard === fit) stage.onBoard = undefined }
}
