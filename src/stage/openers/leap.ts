/**
 * Leap: three planks hang in the dark and only one says what the program says.
 * In the world you jump. Without one, you choose from tickets. The one you take
 * waits there while the program shows what happens. Then it shines, or it is
 * crossed out and stays, and Glim says why it wasn't yours, and why it is this one.
 */
import type { Opener } from '../../content/town'
import { shapeOf } from '../../world/shape'
import type { Scene } from '../scene'
import { toMoments } from '../script'
import { choices, type Chosen } from './tickets'

export async function leap(s: Scene, o: Extract<Opener, { kind: 'leap' }>): Promise<boolean> {
  const { stage, spec, host, perf } = s
  let ok: boolean, card: Chosen | undefined
  if (host.leap) {
    if (spec.tell[0]) s.glim(spec.tell[0])
    ok = (await s.until(host.leap(o.planks.map(p => shapeOf(p, true)), s.signal))) === o.right
    host.sound(ok ? 'right' : 'wrong')
    stage.glim.hide()
  } else {
    // First what it's about, until it has been read, and then the question with its cards. Cards without a question are only cards.
    // Where the sentence ends in a question of its own, that's the one.
    const tell = spec.tell[0] ?? '', cut = tell.search(/[^.!?]*\?\s*$/), about = (cut < 0 ? tell : tell.slice(0, cut)).trim()
    if (about) { s.glim(about); await s.stay() }
    card = await choices(s, cut < 0 ? (s.album ? 'What will Git say?' : 'Which one will be on the sign?') : tell.slice(cut).trim(), [...o.planks], o.right, o.code.length)
    ok = card.ok
  }
  try {
    const demo = await s.until(s.demo(o.code))
    // One thing after the other: the guess makes room and waits, he reads, and only when everybody has seen it happen it's right or crossed out. Nothing hangs under the sign before that, or it would know the end from the start.
    if (!s.album) await card?.room(o.planks[o.right]!.split('\n').length)
    perf.load(toMoments(demo.trace))
    await perf.play({ first: 520, budget: 4200 })
    s.here()
    if (demo.error && !s.album) { host.board.got(shapeOf(o.planks[o.right]!, true)); await s.rest(900, false) } // a program that stops says no word of its own, so the sign does, and only when it's all there somebody talks about it
    await s.back()
    host.board.solid(true)
    await card?.verdict()
    const but = ok || !card ? undefined : o.but?.[card.i > o.right ? card.i - 1 : card.i]
    if (but) { s.glim(but, [card!.paper]); await s.stay() }
    stage.flame.mood = ok ? 'proud' : 'calm'
    s.glim(o.why, ok || !card ? [] : [card.paper])
    await s.stay()
  } finally {
    card?.away()
  }
  host.board.solid(false)
  host.board.want(null)
  stage.flame.mood = 'calm'
  return ok
}
