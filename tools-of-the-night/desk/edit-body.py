import re,sys
p='/Users/yaseenmo/Developer/unlit-try/live/smooth/src/move/body.ts'
s=open(p).read()
def sub(a,b,n=1):
    global s
    if s.count(a)<1: sys.exit('not found: '+a[:80])
    if n and s.count(a)!=n: sys.exit(f'{s.count(a)} times: '+a[:80])
    s=s.replace(a,b)

sub("""  /** upward speed this ledge throws you with */
  bounce?: number""","""  /** how high this ledge throws you, in metres, with the jump key down */
  bounce?: number""")
sub("""  /** held */
  jump: boolean
}""","""  /** held */
  jump: boolean
  /** pressed anew since the last picture, also when it was let go of in between */
  anew?: boolean
}""")
sub("""export const FEEL: Feel = { speed: 6.5, jump: 2.35 }

const RISE = 30
const FALL = 44
const TERMINAL = 19
const RUN_UP = 62
const RUN_DOWN = 74
const AIR = 40
""","""// Where these numbers come from and what the best games use is in docs/research/real/smooth-to-play.md. A girl of 1.25 m really gets her feet 0.3 m off the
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
const RUN_DOWN = 74
const AIR = 40
/** the first push off the street: she's this fast in the very first picture after the key, not a few pictures later */
const KICK = 2.2
""")
sub("""const towards = (v: number, goal: number, by: number): number => (v < goal ? Math.min(goal, v + by) : Math.max(goal, v - by))
""","""const towards = (v: number, goal: number, by: number): number => (v < goal ? Math.min(goal, v + by) : Math.max(goal, v - by))
/** how fast somebody has to leave the ground to get this high */
const thrust = (high: number): number => { const top = (SOFT * SOFT) / RISE; return high < top ? Math.sqrt(high * RISE) : Math.sqrt(SOFT * SOFT + 2 * RISE * (high - top)) }
""")
sub("""  private left = 0
  private coyote = 0
  private early = 0
  private wasJump = false
""","""  private left = 0
  private coyote = 0
  private early = 0
  private wasJump = false
  /** where the keys said to go in the last tick */
  private wish = 0
  /** what she stood on after the last picture and how high it was, so we know how fast it carries her */
  private floor: Ledge | null = null
  private floorAt = 0
  private carried = 0
""")
sub("""  private wasAt = { x: 0, y: 0 }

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
""","""  private wasAt = { x: 0, y: 0 }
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
  }
""")
sub("""    const seen: Motion[] = []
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
""","""    const seen: Motion[] = []
    if ((keys.anew || (keys.jump && !this.wasJump)) && !this.held) this.early = EARLY
    this.wasJump = keys.jump
    // A lift goes on between two pictures. Whoever jumps off it takes its speed along.
    if (dt > 0) this.carried = this.on && this.on === this.floor ? Math.max(-6, Math.min(6, (topAt(this.on, this.x) - this.floorAt) / dt)) : 0
    this.left = Math.min(0.1, this.left + dt)
    while (this.left >= STEP) {
      this.left -= STEP
      this.tick(STEP, keys, ground, seen)
    }
    this.floor = this.on
    if (this.on) this.floorAt = topAt(this.on, this.x)
    return seen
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
""")
sub("""    this.vx = towards(this.vx, goal, grip * dt)

    if (this.on) this.walk""","""    this.vx = towards(this.vx, goal, grip * dt)
    if (first && this.on && this.vx * dir >= 0 && this.vx * dir < KICK) this.vx = dir * KICK

    if (this.on) this.walk""")
sub("""    this.vy = Math.sqrt(2 * RISE * this.feel.jump)
    this.on = null
""","""    this.vy = thrust(this.feel.jump) + Math.max(0, this.carried)
    this.on = null
""")
sub("""      this.on = next
    }
    // Up a kerb, a sill, the floor of a lift: anything this low is simply stepped on to.
    const floor = topAt(this.on!, this.x)
    const kerb = ground.ledges(this.x, 1).find(l => l !== this.on && l !== this.skip && l.lit && !l.bounce && this.x >= l.x0 && this.x <= l.x1 && topAt(l, this.x) > floor + 0.02 && topAt(l, this.x) < floor + KERB)
    if (kerb) this.on = kerb
    this.y = topAt(this.on!, this.x)
""","""      this.on = next
    }
    // Up a kerb, a sill, the floor of a lift: anything this low is simply stepped on to.
    const floor = topAt(this.on!, this.x)
    const kerb = ground.ledges(this.x, 1).find(l => l !== this.on && l !== this.skip && l.lit && !l.bounce && this.x >= l.x0 && this.x <= l.x1 && topAt(l, this.x) > floor + 0.02 && topAt(l, this.x) < floor + KERB)
    if (kerb) this.on = kerb
    this.y = topAt(this.on!, this.x)
    const up = this.y - topAt(on, this.x)
    if (this.on !== on && Math.abs(up) > 0.01) this.ease(0, up, 0, 0, 60)
""")
sub("""    if (this.early > 0 && this.coyote > 0) this.jump(seen)
    // Letting go early cuts the jump short.
    const pull = this.vy > 0 ? (keys.jump || this.held ? RISE : RISE * 2.4) : FALL
    this.vy = Math.max(-TERMINAL, this.vy - pull * dt)
    const from = this.y
    this.x += this.vx * dt
    this.y += this.vy * dt
""","""    if (this.early > 0 && this.coyote > 0) this.jump(seen)
    // Letting go early cuts the jump short.
    const kept = keys.jump || this.held || (this.vy > 0 && this.airTime < LEAST), was = this.vy
    const pull = (was > 0 ? (kept ? RISE : RISE * CUT) : FALL) * (kept && Math.abs(was) < SOFT ? 0.5 : 1)
    this.vy = Math.max(-TERMINAL, was - pull * dt)
    const from = this.y
    this.x += this.vx * dt
    this.y += ((was + this.vy) / 2) * dt // the middle of both, or every jump would end a few centimetres too low
""")
sub("""      const speed = -this.vy
      const hauled = this.y < bestTop - 0.12 && from < bestTop - 0.05
      this.y = bestTop
      this.airTime = 0
      this.passed.clear()
      if (best.bounce && !keys.down) {
        this.vy = best.bounce
""","""      const speed = -this.vy
      const hauled = this.y < bestTop - 0.12 && from < bestTop - 0.05
      if (from < bestTop - 0.02) this.ease(0, bestTop - this.y, 0, this.vy, 40) // from below: the hands pull her up
      this.y = bestTop
      this.airTime = 0
      this.passed.clear()
      if (best.bounce && !keys.down) {
        this.vy = thrust(best.bounce)
""")
sub("""  hook(line: Line, seen: Motion[] = []): void {
    this.line = line
""","""  hook(line: Line, seen: Motion[] = []): void {
    this.ease(line.x0 - this.x, line.y0 - 1.8 - this.y, this.vx, this.vy, 25)
    this.line = line
""")
sub("""      this.vy = let_go ? 7 : 2
""","""      this.vy = let_go ? thrust(0.8) : 2
""")
open(p,'w').write(s)
print('ok')
