/**
 * How a lamplighter moves. Everything happens on one plane: x runs along the
 * street, y is height, both in metres. The world gives this file ledges, ropes
 * and lines; it never knows what they look like.
 *
 * The rule of the game lives in one place, holds(): a ledge that is dark is an
 * outline and lets you through.
 */

import { startStep, stepLength } from '../physics/steps'

export interface Ledge {
  id: string
  x0: number
  x1: number
  /** height of the top at x0 */
  y: number
  /** height of the top at x1, for stairs and slopes */
  y1?: number
  /** the stone street: can't be dropped through */
  stone?: boolean
  /** lit things hold you, dark things don't */
  lit: boolean
  /** how high this ledge throws you, in metres, with the jump key down */
  bounce?: number
  /** how far down it goes from its top, in metres (.36 if nobody says): whoever comes past there steps out in front of it */
  thick?: number
  /** how deep in the picture its top lies, in metres from the middle of the street (world/footing.ts). The way up along the houses if nobody says */
  r?: number
  /** and how much deeper the second player stands there. World/footing.ts BESIDE if nobody says */
  beside?: number
  /** a ledge up on a roof: a wall behind it doesn't send her out in front of it */
  clear?: boolean
}
/** How deep in the picture somebody walks who stands on it: out in the street, or close to the houses. */
export const depthOf = (l: Ledge): number => (l.stone ? 0.9 : l.r ?? 1.6)

export interface Rope {
  id: string
  x: number
  /** bottom and top */
  y0: number
  y1: number
  lit: boolean
}

/** A line you ride with your lamp hooked over it. It may go up or down. */
export interface Line {
  id: string
  x0: number
  y0: number
  x1: number
  y1: number
  lit: boolean
}

export interface Ground {
  /** everything within reach of x, in any order */
  ledges(x: number, reach: number): readonly Ledge[]
  ropes(x: number, reach: number): readonly Rope[]
  lines(x: number, reach: number): readonly Line[]
  /** the street can end */
  min: number
  max: number
}

export interface Keys {
  left: boolean
  right: boolean
  up: boolean
  down: boolean
  /** held */
  jump: boolean
  /** pressed anew since the last picture, also when it was let go of in between */
  anew?: boolean
}

export interface Feel {
  /** metres a second */
  speed: number
  /** metres high */
  jump: number
}

export type Motion =
  | { k: 'jump' }
  | { k: 'land'; speed: number; ledge: Ledge }
  | { k: 'step'; ledge: Ledge }
  | { k: 'bounce'; ledge: Ledge }
  /** came down on something dark and went straight through it */
  | { k: 'through'; ledge: Ledge }
  /** it went dark while you stood on it */
  | { k: 'dropped'; ledge: Ledge }
  | { k: 'mantle'; ledge: Ledge }
  | { k: 'rope'; rope: Rope }
  | { k: 'line'; line: Line }
  | { k: 'off' }
  /** fell further than there is world */
  | { k: 'lost' }

// Where these numbers come from and what the best games use is in docs/research/real/smooth-to-play.md. A girl of 1.25 m really gets her feet 0.3 m off the
// ground, for half a second. Ours jumps twice her own height on purpose, and then the Earth's pull would keep her up there for a second and a half.
export const FEEL: Feel = { speed: 6.5, jump: 2.6 }

/** what pulls her down on the way up and on the way down, in m/s² */
const RISE = 58
const FALL = 74
/** Slower than this at the top of a jump only half of it pulls, as long as the key is down: a moment to aim. */
const SOFT = 4
/** let go of the key on the way up, and it pulls this many times as hard: a short jump */
const CUT = 2.4
/** but a tap counts as held for this long. Somebody new taps, and has to get on to the next letter too */
const LEAST = 0.08
/** nobody falls faster than this, or there's no time to see where they'll land */
const TERMINAL = 16.5
const RUN_UP = 62
export const RUN_DOWN = 74
const AIR = 40
/** the first push off the street: she's this fast in the very first picture after the key, not a few pictures later */
const KICK = 2.2
/** still allowed to jump this long after walking off an edge */
const COYOTE = 0.1
/** a jump pressed this early before landing still counts */
const EARLY = 0.13
/** toes this far below an edge still make it */
const MANTLE = 0.62
const HALF = 0.32
/** She stands with her middle this far beyond an edge at most: then one boot is still on it. From further out (up to HALF) it catches her and she's pulled on to it, so nobody ever rests in the air */
export const TOES = 0.12
const outside = (l: Ledge, x: number): number => (x > l.x1 + TOES ? x - l.x1 - TOES : x < l.x0 - TOES ? x - l.x0 + TOES : 0)
/** So often a second she's worked out, whatever the screen does. What we see is one of these behind, 4 thousandths of a second. */
const STEP = 1 / 240
/** the highest thing you walk up without noticing */
export const KERB = 0.32

export const topAt = (l: Ledge, x: number): number => {
  if (l.y1 === undefined || l.y1 === l.y) return l.y
  const t = Math.min(1, Math.max(0, (x - l.x0) / (l.x1 - l.x0)))
  return l.y + (l.y1 - l.y) * t
}

const towards = (v: number, goal: number, by: number): number => (v < goal ? Math.min(goal, v + by) : Math.max(goal, v - by))
/** what pulls at this speed. kept: the jump key is still down */
const pull = (v: number, kept: boolean): number => (v > 0 ? (kept ? RISE : RISE * CUT) : FALL) * (kept && Math.abs(v) < SOFT ? 0.5 : 1)
/** how fast somebody has to leave the ground to get this high */
const thrust = (high: number): number => { const top = (SOFT * SOFT) / RISE; return high < top ? Math.sqrt(high * RISE) : Math.sqrt(SOFT * SOFT + 2 * RISE * (high - top)) }

export class Body {
  x = 0
  y = 0
  vx = 0
  vy = 0
  face: 1 | -1 = 1
  on: Ledge | null = null
  rope: Rope | null = null
  line: Line | null = null
  /** 0..1 along the line being ridden */
  along = 0
  /** seconds since the feet left the ground */
  airTime = 0
  /** the last solid place, for coming back after a long fall */
  safe = { x: 0, y: 0 }
  /** Where something last held them from below, also when it was only for a moment: letters, stone, or a cloth that threw them up. on: false after a rope or a line. The other laptop has to know it (game/below.ts) */
  readonly foot = { x: 0, y: 0, on: false }
  /** when true the keys do nothing and nothing pulls: a cutscene or the code has you */
  held = false
  feel: Feel = { ...FEEL }

  private left = 0
  private coyote = 0
  private early = 0
  private wasJump = false
  /** where the keys said to go in the last tick */
  private wish = 0
  /** what she stood on after the last picture and how high it was, so we know how fast it carries her */
  private floor: Ledge | null = null
  private floorAt = 0
  /** how fast what she stands on goes up right now, in m/s */
  carried = 0
  private kept = false
  private ahead = { x: 0, y: 0, vy: 0, on: null as Ledge | null }
  /** 0..1 how far the next step is. Steps get longer with the speed, and whoever draws the legs says where they are (world.ts), so a step is heard when it is seen */
  stride = 0
  /** metres along the ground since they last stood still */
  ran = 0
  private skip: Ledge | null = null
  /** What she has let go of: whatever lies at that height, or the next letter in the row would catch her in the same moment. It ends when she's out of reach of it, or lands. */
  private skips(l: Ledge, x: number): boolean { return !!this.skip && (l === this.skip || (!l.stone && Math.abs(topAt(l, x) - topAt(this.skip, x)) < 0.1)) }
  private passed = new Set<string>()
  private wasAt = { x: 0, y: 0 }
  private wasOn: Ledge | null = null
  /** How far away from her real place she's drawn. Her feet are up on an edge or a kerb at once, so the keys always count, but the eye sees her go up there. */
  private off = { x: 0, y: 0, vx: 0, vy: 0, w: 1 }
  private wasOff = { x: 0, y: 0 }

  put(x: number, y: number): void {
    this.x = this.wasAt.x = x
    this.y = this.wasAt.y = y
    this.vx = this.vy = 0
    this.on = this.wasOn = this.floor = null
    this.rope = null
    this.line = null
    this.coyote = this.early = this.carried = this.wish = 0
    this.off.x = this.off.y = this.off.vx = this.off.vy = this.wasOff.x = this.wasOff.y = 0
    this.safe = { x, y }
    this.foot.on = false
  }

  /** Run dt seconds. Returns what happened, in order. each: something that has to go in the same steps, like the camera (world/follow.ts) */
  move(dt: number, keys: Keys, ground: Ground, each?: (dt: number) => void): Motion[] {
    const seen: Motion[] = []
    if ((keys.anew || (keys.jump && !this.wasJump)) && !this.held) this.early = EARLY
    this.wasJump = keys.jump
    // A lift goes on between two pictures. Whoever jumps off it takes its speed along.
    if (!this.on) { if (!this.coyote) this.carried = 0 } else if (dt > 0) this.carried = this.on === this.floor ? Math.max(-6, Math.min(6, (topAt(this.on, this.x) - this.floorAt) / dt)) : 0
    this.left = Math.min(0.1, this.left + dt)
    while (this.left >= STEP) {
      this.left -= STEP
      this.tick(STEP, keys, ground, seen)
      each?.(STEP)
    }
    this.floor = this.on
    if (this.on) this.floorAt = topAt(this.on, this.x)
    return seen
  }

  /** 0 to 1: how far this picture is from the last step to the next */
  get between(): number { return this.left / STEP }
  /** Where her feet will be in so many seconds, if no other key gets pressed, and what they'll have landed on by then. */
  soon(seconds: number, ground: Ground): { readonly x: number; readonly y: number; readonly vy: number; readonly on: Ledge | null } {
    const q = this.ahead, d = 1 / 60
    let x = this.x, y = this.y, v = this.vy, on: Ledge | null = null
    for (let t = 0; t < seconds && !on; t += d) {
      const was = v, from = y
      v = Math.max(-TERMINAL, v - pull(v, this.kept) * d); x = Math.min(ground.max, Math.max(ground.min, x + this.vx * d)); y += ((was + v) / 2) * d
      if (v > 1.5) continue
      let top = -Infinity
      for (const l of ground.ledges(x, 1.5)) {
        if ((!l.lit && !l.stone) || this.skips(l, x) || x < l.x0 - HALF || x > l.x1 + HALF) continue
        const at = topAt(l, x)
        if (at > top && y <= at && (v <= 0 && from >= at - 0.02 ? true : from <= at && y >= at - MANTLE && (v <= 0 || !l.stone))) { top = at; on = l }
      }
      if (on) y = top
    }
    q.x = x; q.y = y; q.vy = v; q.on = on
    return q
  }

  /** Where to draw it: between two ticks, so slow and fast screens both look smooth. On something that moves she's always exactly on top of it. */
  drawn(): { x: number; y: number } {
    const t = this.left / STEP, x = this.wasAt.x + (this.x - this.wasAt.x) * t
    const y = this.on && this.on === this.wasOn ? topAt(this.on, x) : this.wasAt.y + (this.y - this.wasAt.y) * t
    return { x: x + this.wasOff.x + (this.off.x - this.wasOff.x) * t, y: y + this.wasOff.y + (this.off.y - this.wasOff.y) * t }
  }
  /** Her place just changed by this much at once: the picture comes after it, starting as fast as she was, and is there after about 4.5 / w seconds. */
  private ease(x: number, y: number, vx: number, vy: number, w: number): void {
    const o = this.off
    o.x -= x; o.y -= y; o.vx += vx; o.vy += vy; o.w = w
  }

  private tick(dt: number, keys: Keys, ground: Ground, seen: Motion[]): void {
    this.wasAt.x = this.x; this.wasAt.y = this.y; this.wasOn = this.on
    const o = this.off
    this.wasOff.x = o.x; this.wasOff.y = o.y
    if (o.x || o.y || o.vx || o.vy) {
      const e = Math.exp(-o.w * dt), jx = o.vx + o.w * o.x, jy = o.vy + o.w * o.y
      o.x = (o.x + jx * dt) * e; o.y = (o.y + jy * dt) * e; o.vx = (o.vx - o.w * jx * dt) * e; o.vy = (o.vy - o.w * jy * dt) * e
      if (Math.abs(o.x) + Math.abs(o.y) < 1e-4 && Math.abs(o.vx) + Math.abs(o.vy) < 1e-2) o.x = o.y = o.vx = o.vy = 0
    }
    const dir = this.held ? 0 : (keys.right ? 1 : 0) - (keys.left ? 1 : 0), first = dir !== 0 && dir !== this.wish
    this.wish = dir
    if (dir) this.face = dir as 1 | -1
    this.early = Math.max(0, this.early - dt)
    this.coyote = Math.max(0, this.coyote - dt)

    if (this.line) return this.ride(dt, keys, seen)
    if (this.rope) return this.climb(dt, dir, keys, ground, seen)

    // Take hold of a rope.
    if (!this.held && (keys.up || (keys.down && !this.on))) {
      const rope = ground.ropes(this.x, 1).find(r => r.lit && Math.abs(r.x - this.x) < 0.5 && this.y < r.y1 - 0.2 && this.y > r.y0 - 0.6)
      if (rope) {
        this.rope = rope
        this.foot.on = false
        this.on = null
        this.vx = this.vy = 0
        seen.push({ k: 'rope', rope })
        return
      }
    }

    const goal = dir * this.feel.speed
    const grip = this.on ? (dir && Math.sign(goal) === Math.sign(this.vx || goal) ? RUN_UP : RUN_DOWN) : dir ? AIR : AIR * 0.45
    this.vx = towards(this.vx, goal, grip * dt)
    if (first && this.on && this.vx * dir >= 0 && this.vx * dir < KICK) this.vx = dir * KICK

    if (this.on) this.walk(dt, keys, ground, seen)
    if (!this.on) this.fly(dt, keys, ground, seen)

    if (this.x < ground.min || this.x > ground.max) {
      this.x = Math.min(ground.max, Math.max(ground.min, this.x))
      this.vx = 0
    }
  }

  private stands(y: number): void { this.foot.x = this.x; this.foot.y = y; this.foot.on = true }

  private jump(seen: Motion[]): void {
    this.vy = thrust(this.feel.jump) + Math.max(0, this.carried)
    this.on = null
    this.coyote = this.early = 0
    this.airTime = 0
    this.passed.clear()
    seen.push({ k: 'jump' })
  }

  private walk(dt: number, keys: Keys, ground: Ground, seen: Motion[]): void {
    const on = this.on!
    if (!on.lit && !on.stone) {
      this.on = null
      this.vy = 0
      this.airTime = 0
      this.passed.add(on.id)
      seen.push({ k: 'dropped', ledge: on })
      return
    }
    if (this.early > 0) {
      if (keys.down && !on.stone) {
        this.skip = on
        this.on = null
        this.vy = -2
        this.early = 0
        return
      }
      this.jump(seen)
      return
    }
    this.x += this.vx * dt
    const out = outside(on, this.x), side = Math.sign(out)
    if (out) {
      // Straight on to whatever meets it at the same height: stairs into street, letter into letter, also over a gap she can step across.
      const x = this.x + side * (HALF - TOES), next = this.wish === side || this.vx * side > 0.5 ? ground.ledges(this.x, 1).find(l => l !== on && (l.lit || l.stone) && x >= l.x0 - HALF && x <= l.x1 + HALF && Math.abs(topAt(l, this.x) - topAt(on, this.x)) < 0.36) : undefined
      if (next) this.on = next
      else if (this.wish !== side) { this.ease(-out, 0, this.vx, 0, 30); this.x -= out; this.vx = 0 } // nobody pushes her over it: she stops with her toes at the edge, and in the gap between two letters she steps back on to this one
      else if (Math.abs(out) > HALF - TOES) {
        this.x -= this.vx * dt // (she goes on in the air from here, in this same moment)
        this.on = null
        this.vy = 0
        this.coyote = COYOTE
        this.airTime = 0
        this.passed.clear()
        return
      }
    }
    // Up a kerb, a sill, the floor of a lift: anything this low is simply stepped on to.
    const floor = topAt(this.on!, this.x)
    const kerb = ground.ledges(this.x, 1).find(l => l !== this.on && !this.skips(l, this.x) && l.lit && !l.bounce && this.x >= l.x0 && this.x <= l.x1 && topAt(l, this.x) > floor + 0.02 && topAt(l, this.x) < floor + KERB)
    if (kerb) this.on = kerb
    this.y = topAt(this.on!, this.x)
    const up = this.y - topAt(on, this.x)
    if (this.on !== on && Math.abs(up) > 0.01) this.ease(0, up, 0, 0, 60)
    this.vy = 0
    if (this.on!.stone || this.on!.lit) this.safe = { x: this.x, y: this.y }
    this.stands(this.y)
    const pace = Math.abs(this.vx)
    this.ran = pace < 0.1 ? 0 : this.ran + pace * dt; this.stride = pace < 0.1 ? 0.1 : this.stride + (pace * dt) / stepLength(pace) / startStep(this.ran, pace)
    if (this.stride > 1) {
      this.stride -= 1
      seen.push({ k: 'step', ledge: this.on! })
    }
  }

  private fly(dt: number, keys: Keys, ground: Ground, seen: Motion[]): void {
    this.airTime += dt
    if (this.early > 0 && this.coyote > 0) this.jump(seen)
    // Letting go early cuts the jump short.
    const kept = (this.kept = keys.jump || this.held || (this.vy > 0 && this.airTime < LEAST)), was = this.vy
    this.vy = Math.max(-TERMINAL, was - pull(was, kept) * dt)
    const from = this.y
    this.x += this.vx * dt
    this.y += ((was + this.vy) / 2) * dt // the middle of both, or every jump would end a few centimetres too low

    const near = ground.ledges(this.x, 1.5)
    if (this.skip && this.y < topAt(this.skip, this.x) - (MANTLE + 0.05)) this.skip = null // out of reach of her hands, or they'd catch the edge she just let go

    let best: Ledge | null = null
    let bestTop = -Infinity, beside = 0
    for (const l of near) {
      if (this.skips(l, this.x) || this.x < l.x0 - HALF || this.x > l.x1 + HALF) continue
      const top = topAt(l, this.x)
      if (!l.lit && !l.stone) {
        if (this.vy < 0 && from >= top - 0.02 && this.y < top && !this.passed.has(l.id)) {
          this.passed.add(l.id)
          seen.push({ k: 'through', ledge: l })
        }
        continue
      }
      const landed = this.vy <= 0 && from >= top - 0.02 && this.y <= top
      // Toes just under the edge, still travelling: haul yourself up.
      const nearly = this.vy <= 1.5 && this.y < top && this.y >= top - MANTLE && from <= top && (l.stone ? this.vy <= 0 : true)
      const out = outside(l, this.x)
      if ((landed || nearly) && (top > bestTop + 1e-6 || (top > bestTop - 1e-6 && Math.abs(out) < Math.abs(beside)))) {
        best = l
        bestTop = top
        beside = out
      }
    }
    if (best) {
      const speed = -this.vy
      const hauled = this.y < bestTop - 0.12 && from < bestTop - 0.05
      if (from < bestTop - 0.02) this.ease(0, bestTop - this.y, 0, this.vy, 40) // from below: the hands pull her up
      this.y = bestTop
      this.stands(bestTop)
      if (beside && this.wish !== Math.sign(beside) && !best.bounce) { this.ease(-beside, 0, 0, 0, 40); this.x -= beside } // caught by its edge: on to it
      this.airTime = 0
      this.skip = null
      this.passed.clear()
      if (best.bounce && !keys.down) {
        this.vy = thrust(best.bounce)
        seen.push({ k: 'bounce', ledge: best })
        return
      }
      this.on = best
      this.vy = 0
      this.stride = 0
      seen.push(hauled ? { k: 'mantle', ledge: best } : { k: 'land', speed, ledge: best })
      return
    }

    if (!this.held && this.early > 0) {
      const line = ground.lines(this.x, 2).find(l => l.lit && Math.hypot(l.x0 - this.x, l.y0 - (this.y + 1.8)) < 1.5)
      if (line) this.hook(line, seen)
    }
    if (this.y < this.safe.y - 40) {
      seen.push({ k: 'lost' })
      this.put(this.safe.x, this.safe.y + 0.5)
    }
  }

  private climb(dt: number, dir: number, keys: Keys, ground: Ground, seen: Motion[]): void {
    const rope = this.rope!
    if (!rope.lit) {
      this.rope = null
      return
    }
    this.x = towards(this.x, rope.x, 6 * dt)
    const go = this.held ? 0 : (keys.up ? 1 : 0) - (keys.down ? 1 : 0)
    this.vy = go * (go > 0 ? 6.2 : 8.5)
    this.y += this.vy * dt
    if (this.early > 0) {
      this.rope = null
      this.vx = dir * this.feel.speed
      this.jump(seen)
      return
    }
    if (this.y >= rope.y1) {
      this.y = rope.y1
      this.rope = null
      this.vy = 0
      const top = ground.ledges(this.x, 1.5).find(l => (l.lit || l.stone) && Math.abs(topAt(l, this.x) - this.y) < 0.4 && this.x >= l.x0 - HALF && this.x <= l.x1 + HALF)
      if (top) {
        this.on = top
        seen.push({ k: 'mantle', ledge: top })
      }
    } else if (this.y <= rope.y0) {
      this.rope = null
      this.vy = 0
      seen.push({ k: 'off' })
    }
  }

  /** Put the lamp over a line and go. */
  hook(line: Line, seen: Motion[] = []): void {
    const far = Math.hypot(line.x1 - line.x0, line.y1 - line.y0)
    this.ease(line.x0 - this.x, line.y0 - 1.8 - this.y, this.vx - (4 * (line.x1 - line.x0)) / far, this.vy - (4 * (line.y1 - line.y0)) / far, 25)
    this.line = line
    this.foot.on = false
    this.along = 0
    this.on = null
    this.rope = null
    this.vx = 4
    seen.push({ k: 'line', line })
  }

  private ride(dt: number, keys: Keys, seen: Motion[]): void {
    const l = this.line!
    const far = Math.hypot(l.x1 - l.x0, l.y1 - l.y0)
    const pace = Math.min(17, Math.abs(this.vx) + 13 * dt)
    this.along += (pace * dt) / far
    const t = Math.min(1, this.along)
    // The line sags under your weight.
    const sag = Math.sin(Math.PI * t) * far * 0.045
    this.x = l.x0 + (l.x1 - l.x0) * t
    this.y = l.y0 + (l.y1 - l.y0) * t - sag - 1.8
    this.face = l.x1 >= l.x0 ? 1 : -1
    this.vx = pace * this.face
    this.vy = pace * ((l.y1 - l.y0) / far - Math.PI * Math.cos(Math.PI * t) * 0.045)
    const let_go = this.early > 0 && this.along > 0.08 && !this.held
    if (t >= 1 || let_go) {
      this.line = null
      this.vy = let_go ? thrust(0.8) : 2
      this.vx = Math.min(Math.abs(this.vx), 9) * this.face
      this.early = 0
      this.airTime = 0
      this.passed.clear()
      seen.push({ k: 'off' })
      void keys
    }
  }
}
