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
  /** upward speed this ledge throws you with */
  bounce?: number
  /** how far down it goes from its top, in metres (.36 if nobody says): whoever comes past there steps out in front of it */
  thick?: number
}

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

export const FEEL: Feel = { speed: 6.5, jump: 2.35 }

const RISE = 30
const FALL = 44
const TERMINAL = 19
const RUN_UP = 62
const RUN_DOWN = 74
const AIR = 40
/** still allowed to jump this long after walking off an edge */
const COYOTE = 0.1
/** a jump pressed this early before landing still counts */
const EARLY = 0.13
/** toes this far below an edge still make it */
const MANTLE = 0.62
const HALF = 0.32
const STEP = 1 / 120
/** the highest thing you walk up without noticing */
const KERB = 0.32

export const topAt = (l: Ledge, x: number): number => {
  if (l.y1 === undefined || l.y1 === l.y) return l.y
  const t = Math.min(1, Math.max(0, (x - l.x0) / (l.x1 - l.x0)))
  return l.y + (l.y1 - l.y) * t
}

const towards = (v: number, goal: number, by: number): number => (v < goal ? Math.min(goal, v + by) : Math.max(goal, v - by))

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
  /** when true the keys do nothing and nothing pulls: a cutscene or the code has you */
  held = false
  feel: Feel = { ...FEEL }

  private left = 0
  private coyote = 0
  private early = 0
  private wasJump = false
  /** 0..1 how far the next step is. Steps get longer with the speed, and whoever draws the legs says where they are (world.ts), so a step is heard when it is seen */
  stride = 0
  /** metres along the ground since they last stood still */
  ran = 0
  private skip: Ledge | null = null
  private passed = new Set<string>()
  private wasAt = { x: 0, y: 0 }

  put(x: number, y: number): void {
    this.x = x
    this.y = y
    this.vx = this.vy = 0
    this.on = null
    this.rope = null
    this.line = null
    this.coyote = this.early = 0
    this.safe = { x, y }
  }

  /** Run dt seconds. Returns what happened, in order. */
  move(dt: number, keys: Keys, ground: Ground): Motion[] {
    const seen: Motion[] = []
    if (keys.jump && !this.wasJump && !this.held) this.early = EARLY
    this.wasJump = keys.jump
    this.left = Math.min(0.1, this.left + dt)
    while (this.left >= STEP) {
      this.left -= STEP
      this.tick(STEP, keys, ground, seen)
    }
    return seen
  }

  /** Where to draw it: between two ticks, so slow and fast screens both look smooth. */
  drawn(): { x: number; y: number } {
    const t = this.left / STEP
    return { x: this.wasAt.x + (this.x - this.wasAt.x) * t, y: this.wasAt.y + (this.y - this.wasAt.y) * t }
  }

  private tick(dt: number, keys: Keys, ground: Ground, seen: Motion[]): void {
    this.wasAt = { x: this.x, y: this.y }
    const dir = this.held ? 0 : (keys.right ? 1 : 0) - (keys.left ? 1 : 0)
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
        this.on = null
        this.vx = this.vy = 0
        seen.push({ k: 'rope', rope })
        return
      }
    }

    const goal = dir * this.feel.speed
    const grip = this.on ? (dir && Math.sign(goal) === Math.sign(this.vx || goal) ? RUN_UP : RUN_DOWN) : dir ? AIR : AIR * 0.45
    this.vx = towards(this.vx, goal, grip * dt)

    if (this.on) this.walk(dt, keys, ground, seen)
    if (!this.on) this.fly(dt, keys, ground, seen)

    if (this.x < ground.min || this.x > ground.max) {
      this.x = Math.min(ground.max, Math.max(ground.min, this.x))
      this.vx = 0
    }
  }

  private jump(seen: Motion[]): void {
    this.vy = Math.sqrt(2 * RISE * this.feel.jump)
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
    if (this.x < on.x0 - HALF || this.x > on.x1 + HALF) {
      // Straight on to whatever meets it at the same height: stairs into street, letter into letter.
      const next = ground.ledges(this.x, 1).find(l => l !== on && (l.lit || l.stone) && this.x >= l.x0 - HALF && this.x <= l.x1 + HALF && Math.abs(topAt(l, this.x) - topAt(on, this.x)) < 0.36)
      if (!next) {
        this.on = null
        this.vy = 0
        this.coyote = COYOTE
        this.airTime = 0
        this.passed.clear()
        return
      }
      this.on = next
    }
    // Up a kerb, a sill, the floor of a lift: anything this low is simply stepped on to.
    const floor = topAt(this.on!, this.x)
    const kerb = ground.ledges(this.x, 1).find(l => l !== this.on && l !== this.skip && l.lit && !l.bounce && this.x >= l.x0 && this.x <= l.x1 && topAt(l, this.x) > floor + 0.02 && topAt(l, this.x) < floor + KERB)
    if (kerb) this.on = kerb
    this.y = topAt(this.on!, this.x)
    this.vy = 0
    if (this.on!.stone || this.on!.lit) this.safe = { x: this.x, y: this.y }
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
    const pull = this.vy > 0 ? (keys.jump || this.held ? RISE : RISE * 2.4) : FALL
    this.vy = Math.max(-TERMINAL, this.vy - pull * dt)
    const from = this.y
    this.x += this.vx * dt
    this.y += this.vy * dt

    const near = ground.ledges(this.x, 1.5)
    if (this.skip && this.y < topAt(this.skip, this.x) - 0.5) this.skip = null

    let best: Ledge | null = null
    let bestTop = -Infinity
    for (const l of near) {
      if (l === this.skip || this.x < l.x0 - HALF || this.x > l.x1 + HALF) continue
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
      if ((landed || nearly) && top > bestTop) {
        best = l
        bestTop = top
      }
    }
    if (best) {
      const speed = -this.vy
      const hauled = this.y < bestTop - 0.12 && from < bestTop - 0.05
      this.y = bestTop
      this.airTime = 0
      this.passed.clear()
      if (best.bounce && !keys.down) {
        this.vy = best.bounce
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
    this.y += go * (go > 0 ? 6.2 : 8.5) * dt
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
    this.line = line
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
    const let_go = this.early > 0 && this.along > 0.08 && !this.held
    if (t >= 1 || let_go) {
      this.line = null
      this.vy = let_go ? 7 : 2
      this.vx = Math.min(Math.abs(this.vx), 9) * this.face
      this.early = 0
      this.airTime = 0
      this.passed.clear()
      seen.push({ k: 'off' })
      void keys
    }
  }
}
