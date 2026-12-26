/** From the street into a program and back out: camera, music, who talks, and what is alight afterwards. */
import { sound } from '../audio'
import { speech } from '../audio/speech'
import { places } from '../content/town/all'
import type { Engine } from '../engine/types'
import { Finished, type Done } from '../stage/finished'
import { Floor, type Host, type Outcome } from '../stage/floor'
import { needOf } from '../stage/openers'
import { specOf, type StepName } from '../stage/spec'
import type { Answer } from '../world/answers'
import { BEACON, boardOf, type Climb } from '../world/lot'
import { shapeOf } from '../world/shape'
import { held, spots } from '../world/shot'
import { both, sig } from './both'
import type { Game } from './game'
import { around, ends, faceOf, faces, lamps, mouthOf, mouthOfGlim, names } from './mouth'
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

/** the ring her lantern hangs on once she stands, from her boots: ahead of her, and up. In front of her it comes closer and goes up as far as she lifts it, anywhere else it stays */
const LANTERN = { front: [0.96, 1.26], back: [-0.89, 1.32], up: [0.28, 2.21] } as const

/** What this player wrote for the lights of a house that are on, the newest one first. A save from the very first days may not have it for all of them. */
export function written(g: Game, id: string, upTo = 4): Done[] {
  const all: Done[] = []; for (let c = Math.min(upTo, g.book.mine(id), 4) - 1; c >= 0; c--) { const code = g.book.draft(`${id}/${STEPS[c]}`); if (code?.trim()) all.push({ n: c + 1, code }) }
  return all
}

/** step is the light the first time, or an old problem in a new dress a few days later, which plays on the ground floor's wall and leaves that as it was. old: the light is on already, and this player only looks at what they wrote. */
export async function enter(g: Game, i: number, climb: Climb, step: StepName = STEPS[climb]!, old: Done | null = null): Promise<Outcome> {
  const w = g.world, stage = g.stage, plan = w.island.lots[i]!, l = w.lot(i), place = places.get(plan.id)!, back = step.startsWith('return')
  g.busy = true; g.input.free = false; g.input.let(); g.hints.clear()
  const [spec, engine] = await Promise.all([specOf(place, step), engineFor(plan.id)])
  stage.fit()
  // the page says how much room the sign needs, and the camera takes the rest (stage/plan.ts, world/shot.ts)
  const above = climb ? [] : ends(w, i, spots(climb, plan.flip).you[0])
  const frame = (): void => { const p = stage.plan, b = stage.board(); w.frame = { names: above, w: p.w, h: p.h, x0: p.front.x0, x1: p.front.x1, floor: p.floor, text: { x0: b.x, y0: b.y, x1: b.x + b.wide, y1: b.y + b.high } } }
  stage.onPlan = frame; stage.expect(needOf(spec))
  const board = w.answer(i, climb), down = hangSign(g, board, i)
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
    owner: () => mouthOf(w, owner), there: () => owner.there, glim: () => mouthOfGlim(w, stage.flame.size), lamps: () => lamps(w, i), others: () => faces(w, owner),
    answer: () => board.front,
    see: (now, pace) => w.sign?.harbor?.show(now, pace) ?? Promise.resolve(),
    people: () => {
      const o = owner.at, R = owner.shape.head, y = o.y + owner.tall - R, k = w.kid.group.position, [, up, out] = where.you
      // where her lantern hangs once she has turned, not where it swings right now: in front of her, over the shoulder when somebody's face is there, or up over all the heads (feel.ts decides, and while she still looks the other way this is what it will say)
      const kid = w.kid, hangs = kid.faces === facing() ? (kid.upright ? 'up' : kid.aside ? 'back' : 'front') : home ? held(climb, plan.flip) : facing() === theirs && Math.abs(where.owner[0] - mine) < 2.3 ? 'back' : 'front', [ahead, high] = LANTERN[hangs], lift = hangs === 'front' ? Math.min(w.raise, kid.most) : 0, lamp = w.out(l, mine + (ahead - 0.4 * lift) * facing(), up + high + 0.5 * lift, out)
      return {
        owner: { face: faceOf(w, owner) }, you: around(w, [k.x, k.y + 1.1, k.z], 0.25, 0.34, 0.2), lamp: around(w, lamp, 0.2, 0.08, 0.68),
        bodies: [around(w, [o.x, y, o.z], 0.36, 0, y - o.y), around(w, [k.x, k.y + 1.1, k.z], 0.36, 0, 1.1)],
      }
    },
    names: () => [i - 1, i, i + 1].flatMap(n => names(w, n)),
    lamp: () => { const p = w.kid.light; return w.project([p.x, p.y, p.z]) },
    draft: id => g.book.draft(id),
    done: back || old ? [] : written(g, plan.id, climb),
    once: what => { const first = !g.book.seen(what); g.book.see(what); return first },
    keep: (id, code) => { last = code; g.book.keep(id, code) },
    // it hangs when it hangs: on a busy laptop its wood isn't painted yet, and then it comes down later than anybody would guess
    sign: down => { w.haul(!down); return down ? Promise.race([g.until(() => !w.moving), g.wait(8)]) : g.wait(0.72) },
    home: () => {
      const { third } = g.together; if (third !== null) w.frame = { ...w.frame, third: third - w.lot(i).s }
      w.haul(true); w.go({ k: 'stage', lot: i, climb, view: 'house' }, 1.25); board.fly(); home = true
      w.raise = side === theirs && Math.abs(where.owner[0] - mine) < 1.3 ? 0 : 0.55 // (up on the roof the two stand so close that a lantern held up would hang right in front of that face)
      if (!back) void g.wait(0.5).then(shine) // it's the letters that light the house
      if (climb === 3 && !back && place.far) void g.wait(1.6).then(() => w.fleet?.say(place.far!)) // somebody far out has read it, and answers
      return g.wait(1.3)
    },
    // written down in the moment it is right, so nobody loses a light by shutting the laptop while the owner is still talking
    then: back ? 'Go on' : climb < 3 ? 'Climb it' : 'Light the big lamp',
    lit: () => {
      if (back) return g.book.helped(plan.id, step, last)
      // when the other one of us has written something else on this floor, both hang there afterwards
      // A program that only hangs something up says nothing on the sign, so the house says what hangs there now.
      if (!board.ledges.length) { const s = shapeOf(String(Object.values(spec.ride?.ends[0] ?? {})[0] ?? climb + 1), true); board.got(s, s); board.solid(true) }
      g.book.win(plan.id, climb, both(board.shown, g.book.answers(plan.id)[climb] ?? null, g.together.coat), last)
    },
  }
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
    e.preventDefault(); if (!/\b(fixed|resting)\b/.test(stage.code.className) && !stage.editor.view.hasFocus) stage.editor.focus()
  }
  addEventListener('mousedown', hold, true)
  let how: Outcome = 'left'
  try { how = await (old ? new Finished(stage, host, spec, old.code) : new Floor(stage, host, spec)).play() } finally {
    talk(); owner.voice = 0; w.raise = 0; stage.el.classList.add('away'); stage.onPlan = undefined; w.haul(true); down(); removeEventListener('mousedown', hold, true)
    w.quiet(-1); g.input.let(); g.input.free = true; g.busy = false; if (how !== 'lit') w.fleet?.say(null)
  }
  if (old) { /* the house goes on saying what it said */ } else if (back) {
    if (how === 'lit') { sound.play('gold'); w.kindle(w.out(l, BEACON.x, BEACON.y, -0.4), () => {}) }
    if (before) board.keep(before); else board.want(null)
  } else if (how === 'lit') {
    const sign = g.book.answers(plan.id)[climb]; if (sign && sig(sign) !== sig(board.shown)) board.keep(sign)
    shine(); if (climb === 3) {
      const from = w.out(l, BEACON.x, BEACON.y, -0.4)
      const along = g.along(i)
      w.kindle(from, () => { w.beacon(i, along); sound.play('beacon') })
    }
  } else board.want(null)
  w.settle(); w.go({ k: 'walk' }, 1.15); g.mood()
  return how
}
