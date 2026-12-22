/** From the street into a program and back out: camera, music, who talks, and what is alight afterwards. */
import { sound } from '../audio'
import { places } from '../content/town/all'
import type { Engine } from '../engine/types'
import { Floor, type Host, type Outcome } from '../stage/floor'
import { specOf, type StepName } from '../stage/spec'
import type { Answer } from '../world/answers'
import { BEACON, STAND, type Climb } from '../world/lot'
import { shapeOf } from '../world/shape'
import { both, sig } from './both'
import type { Game } from './game'

const STEPS: readonly StepName[] = ['floor0', 'floor1', 'floor2', 'beacon']

/** Which program a building is waiting for: the first light that is still out. */
export function nextClimb(level: number): Climb | null { return level >= 4 ? null : (level as Climb) }

/** There has to be something to climb after every light, also where the answer is a hook that moved and not a word: the number it ended on goes up, and a single tile is a lift. */
export function steps(answer: Answer, say: string): void { if (!answer.ledges.length) answer.keep(shapeOf(say, true)) }

export async function engineFor(id: string): Promise<Engine> {
  if (id.startsWith('67-')) return (await import('../engine/java')).java
  if (id.startsWith('git-')) return (await import('../engine/git')).git
  return (await import('../engine/python')).python
}

/** step is the light the first time, or an old problem in a new dress a few days later, which plays on the ground floor's wall and leaves that as it was. */
export async function enter(g: Game, i: number, climb: Climb, step: StepName = STEPS[climb]!): Promise<Outcome> {
  const w = g.world, stage = g.stage, plan = w.island.lots[i]!, l = w.lot(i), place = places.get(plan.id)!, back = step.startsWith('return')
  g.busy = true; g.input.free = false; g.input.let(); g.hints.clear()
  const [spec, engine] = await Promise.all([specOf(place, step), engineFor(plan.id)])
  stage.fit()
  const frame = (): void => { const p = stage.plan; w.frame = { ...p.front, w: p.w, h: p.h } }
  frame(); addEventListener('resize', frame)
  w.quiet(i); w.go({ k: 'stage', lot: i, climb }, 1.05)
  sound.music('code', { lit: g.lit(), voices: g.voices() })
  const spot = l.s + STAND[climb].x * plan.flip
  // nobody speaks before the picture stands still, or the bubbles hang in the wrong place
  await Promise.all([g.walkTo(spot), g.wait(1.08)])
  stage.el.classList.remove('away')
  w.body.face = -plan.flip as 1 | -1
  const owner = w.places[i]!.owner!, board = w.answer(i, climb), before = back ? board.shown : null; w.settle()
  let last = ''
  const host: Host = {
    board, engine, notes: sound.notes,
    sound: (name, n) => sound.stage(name, n),
    owner: () => w.project([owner.at.x, owner.at.y + owner.tall + 0.1, owner.at.z]),
    lamp: () => { const p = w.kid.light; return w.project([p.x, p.y, p.z]) },
    draft: id => g.book.draft(id),
    keep: (id, code) => { last = code; g.book.keep(id, code) },
    // written down in the moment it is right, so nobody loses a light by shutting the laptop while the owner is still talking
    lit: () => {
      if (back) return g.book.helped(plan.id, step, last)
      // when the other one of us has written something else on this floor, both hang there afterwards
      steps(board, String(Object.values(spec.ride?.ends[0] ?? {})[0] ?? climb + 1)); g.book.win(plan.id, climb, both(board.shown, g.book.answers(plan.id)[climb] ?? null, g.together.coat), last)
    },
  }
  // whoever is speaking moves their mouth and looks at you
  const talk = g.each(() => {
    const up = stage.owner.up
    owner.voice = up ? 0.5 + 0.5 * Math.sin(g.clock * 19) * Math.sin(g.clock * 7.3) : 0
    if (up) owner.pose = 'talk'; else if (owner.pose === 'talk') owner.pose = 'idle'
  })
  // a click beside the code must not take the keyboard away from it
  const hold = (e: MouseEvent): void => {
    if ((e.target as Element).closest?.('.cm-editor, input')) return
    e.preventDefault(); if (!stage.code.classList.contains('fixed') && !stage.editor.view.hasFocus) stage.editor.focus()
  }
  addEventListener('mousedown', hold, true)
  let how: Outcome = 'left'
  try { how = await new Floor(stage, host, spec).play() } finally {
    talk(); owner.voice = 0; stage.el.classList.add('away'); removeEventListener('resize', frame); removeEventListener('mousedown', hold, true)
    w.quiet(-1); g.input.let(); g.input.free = true; g.busy = false
  }
  if (back) {
    if (how === 'lit') { sound.play('gold'); w.kindle(w.out(l, BEACON.x, BEACON.y, -0.4), () => {}) }
    if (before) board.keep(before); else board.want(null)
  } else if (how === 'lit') {
    const sign = g.book.answers(plan.id)[climb]; if (sign && sig(sign) !== sig(board.shown)) board.keep(sign)
    // the other player may be further up already
    if (climb < 3) { w.light(i, Math.max(w.level(i), climb + 1)); sound.play('floor') } else {
      const from = w.out(l, BEACON.x, BEACON.y, -0.4)
      const along = g.along(i)
      w.kindle(from, () => { w.beacon(i, along); sound.play('beacon') })
    }
  } else board.want(null)
  w.settle(); w.go({ k: 'walk' }, 1.15); g.mood()
  return how
}
