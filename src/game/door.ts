/** From the street into a program and back out: camera, music, who talks, and what is alight afterwards. */
import { sound } from '../audio'
import { speech } from '../audio/speech'
import { places } from '../content/town/all'
import type { Engine } from '../engine/types'
import { Floor, type Host, type Outcome } from '../stage/floor'
import { needOf } from '../stage/openers'
import type { Rect } from '../stage/plan'
import { specOf, type StepName } from '../stage/spec'
import type { Answer } from '../world/answers'
import { BEACON, boardOf, type Climb } from '../world/lot'
import type { V3 } from '../world/pen'
import type { Folk } from '../world/people'
import { shapeOf } from '../world/shape'
import { spots } from '../world/shot'
import type { World } from '../world/world'
import { both, sig } from './both'
import type { Game } from './game'
import { hangSign } from './sign'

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
  // the page says how much room the sign needs, and the camera takes the rest (stage/plan.ts, world/shot.ts)
  const frame = (): void => { const p = stage.plan, b = stage.board(); w.frame = { w: p.w, h: p.h, x0: p.front.x0, x1: p.front.x1, floor: p.floor, text: { x0: b.x, y0: b.y, x1: b.x + b.wide, y1: b.y + b.rows * b.row } } }
  stage.onPlan = frame; stage.expect(needOf(spec))
  const board = w.answer(i, climb), down = hangSign(g, board)
  w.quiet(i); w.go({ k: 'stage', lot: i, climb }, 1.05)
  sound.music('code', { lit: g.lit(), voices: g.voices() })
  const spot = l.s + spots(climb, plan.flip).you[0]
  // nobody speaks before the picture stands still, or the bubbles hang in the wrong place
  await Promise.all([g.walkTo(spot), g.wait(1.08)])
  stage.el.classList.remove('away')
  const owner = w.places[i]!.owner!, before = back ? board.shown : null; w.settle()
  let last = '', home = false, bright = false
  // (the other player may be further up already)
  const shine = (): void => { if (!bright) { bright = true; w.light(i, Math.max(w.level(i), climb + 1)); sound.play('floor') } }
  // which way you turn: to whoever speaks to you, to the answer when it's there, and else to the sign on your right
  const where = spots(climb, plan.flip), mine = where.you[0], sign = boardOf(climb, plan.flip), side = (sign.x0 + sign.x1) / 2 < mine ? -1 : 1, theirs = where.owner[0] < mine ? -1 : 1
  const facing = (): 1 | -1 => (home ? side : stage.owner.up && stage.listening ? theirs : 1)
  const host: Host = {
    board, engine, notes: sound.notes,
    sound: (name, n) => sound.stage(name, n),
    owner: () => { const R = owner.shape.head, a = owner.yaw + turnTo(owner); return w.project([owner.at.x + Math.sin(a) * R * 0.95, owner.at.y + owner.tall - R * 1.42, owner.at.z + Math.cos(a) * R * 0.95]) },
    answer: () => board.front,
    people: () => {
      const o = owner.at, R = owner.shape.head, y = o.y + owner.tall - R, k = w.kid.group.position, [, up, out] = where.you
      const lamp = w.out(l, mine + 0.97 * facing(), up + 1.25 + w.raise, out) // where it hangs when she has turned, not where it swings right now
      return {
        owner: { face: around(w, [o.x, y, o.z], R * 1.2, R * 1.35, R * 1.05) }, you: around(w, [k.x, k.y + 1.1, k.z], 0.25, 0.34, 0.2), lamp: around(w, lamp, 0.2, 0.08, 0.68),
        bodies: [around(w, [o.x, y, o.z], 0.36, 0, y - o.y), around(w, [k.x, k.y + 1.1, k.z], 0.36, 0, 1.1)],
      }
    },
    names: () => (w.places[i]?.notes.words ?? []).filter(q => !q.up).map(q => {
      const [x, y, z] = q.at, wide = Math.min(q.fit ?? 99, (w.ink.glyphs.width(q.text, q.face) * q.size) / 0.65), a = w.project(q.at), b = w.project([x + (q.tx * wide) / 2, y, z + (q.tz * wide) / 2]), half = Math.abs(b.x - a.x)
      return { x0: a.x - half, y0: w.project([x, y + q.size, z]).y, x1: a.x + half, y1: a.y }
    }),
    lamp: () => { const p = w.kid.light; return w.project([p.x, p.y, p.z]) },
    draft: id => g.book.draft(id),
    once: what => { const first = !g.book.seen(what); g.book.see(what); return first },
    keep: (id, code) => { last = code; g.book.keep(id, code) },
    sign: down => { w.haul(!down); return g.wait(0.72) },
    home: () => {
      w.haul(true); w.go({ k: 'stage', lot: i, climb, view: 'house' }, 1.25); board.fly(); home = true; w.raise = 0.55
      if (!back && climb < 3) void g.wait(0.5).then(shine) // it's the letters that light the house
      return g.wait(1.3)
    },
    // written down in the moment it is right, so nobody loses a light by shutting the laptop while the owner is still talking
    lit: () => {
      if (back) return g.book.helped(plan.id, step, last)
      // when the other one of us has written something else on this floor, both hang there afterwards
      steps(board, String(Object.values(spec.ride?.ends[0] ?? {})[0] ?? climb + 1)); g.book.win(plan.id, climb, both(board.shown, g.book.answers(plan.id)[climb] ?? null, g.together.coat), last)
    },
  }
  stage.picture.words = () => host.names?.() ?? [] // a picture beside the sign never cuts the name of the house in two
  // whoever is speaking moves their mouth and looks at you
  const talk = g.each(() => {
    const up = stage.owner.up
    w.body.face = facing()
    owner.voice = speech.open('owner')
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
    talk(); owner.voice = 0; w.raise = 0; stage.el.classList.add('away'); stage.onPlan = undefined; w.haul(true); down(); removeEventListener('mousedown', hold, true)
    w.quiet(-1); g.input.let(); g.input.free = true; g.busy = false
  }
  if (back) {
    if (how === 'lit') { sound.play('gold'); w.kindle(w.out(l, BEACON.x, BEACON.y, -0.4), () => {}) }
    if (before) board.keep(before); else board.want(null)
  } else if (how === 'lit') {
    const sign = g.book.answers(plan.id)[climb]; if (sign && sig(sign) !== sig(board.shown)) board.keep(sign)
    if (climb < 3) shine(); else {
      const from = w.out(l, BEACON.x, BEACON.y, -0.4)
      const along = g.along(i)
      w.kindle(from, () => { w.beacon(i, along); sound.play('beacon') })
    }
  } else board.want(null)
  w.settle(); w.go({ k: 'walk' }, 1.15); g.mood()
  return how
}

/** A box on the page round a place in the world: so far to both sides, up and down, in metres. */
function around(w: World, [x, y, z]: V3, side: number, up: number, down: number): Rect {
  const at = w.project([x, y, z]), m = at.y - w.project([x, y + 1, z]).y
  return { x0: at.x - side * m, y0: at.y - up * m, x1: at.x + side * m, y1: at.y + down * m }
}
/** How far they have turned their head towards what they look at (people.ts turns it the same way). */
function turnTo(o: Folk): number {
  if (!o.look) return 0
  const a = Math.atan2(o.look.x - o.at.x, o.look.z - o.at.z) - o.yaw
  return Math.max(-1, Math.min(1, Math.atan2(Math.sin(a), Math.cos(a)))) * 0.72
}
