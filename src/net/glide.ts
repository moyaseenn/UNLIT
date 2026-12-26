/**
 * Smooth movement out of a few positions a second.
 *
 * Ten times a second is plenty to say where somebody is and far too seldom to draw
 * them. So they are drawn a little in the past, where the position before and the one
 * after are both known, and everything between is filled in.
 *
 *   const glide = new Glide([3])                       // value 3 is an angle
 *   link.on('~pos', ({ t, v }, from) => glide.add(t - link.offset(from), v))
 *   ...every frame: const at = glide.at(link.clock())  // [x, y, z, turn] or null
 *
 * It works the same for the other laptop and for a recorded ghost.
 */

interface Spot {
  readonly at: number
  readonly values: readonly number[]
}

/** How far in the past: one position may get lost before anybody notices. */
const BEHIND = 180
/** Without news they walk on for this long, and then they stand. */
const WALK_ON = 120
/** Longer between two positions means they stood still and nothing was sent. */
const PAUSE = 350
const KEPT = 40
/** Older than the newest by this much is not a straggler: somebody's clock was set back. */
const SET_BACK = 2_000

export class Glide {
  private spots: Spot[] = []

  /** angles: which of the values are angles in radians, so that they turn the short way round */
  constructor(private readonly angles: readonly number[] = [], private readonly behind = BEHIND) {}

  /** A position, and when it was true, on our clock. */
  add(at: number, values: readonly number[]): void {
    let last = this.spots.at(-1)
    if (last && at < last.at - SET_BACK) {
      this.spots = []
      last = undefined
    }
    if (last && at <= last.at) return
    // They stood where we last saw them, and set off just now.
    if (last && at - last.at > PAUSE) this.spots.push({ at: at - 100, values: last.values })
    this.spots.push({ at, values })
    if (this.spots.length > KEPT) this.spots = this.spots.slice(-KEPT)
  }

  /** Where to draw them now, or null when nothing is known yet. */
  at(now: number): number[] | null {
    const time = now - this.behind
    const { spots } = this
    const last = spots.at(-1)
    if (!last) return null
    let i = spots.length - 1
    while (i > 0 && spots[i]!.at > time) i--
    const from = spots[i]!
    const to = spots[i + 1]
    if (to) return time <= from.at ? [...from.values] : this.between(from, to, (time - from.at) / (to.at - from.at))
    const before = spots[i - 1]
    if (!before) return [...from.values]
    return this.between(before, from, 1 + Math.min(time - from.at, WALK_ON) / (from.at - before.at))
  }

  /** What had been told by then, for whatever never glides but only changes. Null when nothing was ever told. */
  told(now: number): readonly number[] | null {
    const time = now - this.behind
    return (this.spots.findLast(s => s.at <= time) ?? this.spots[0])?.values ?? null
  }

  private between(a: Spot, b: Spot, part: number): number[] {
    return b.values.map((value, i) => {
      const start = a.values[i] ?? value
      let way = value - start
      if (this.angles.includes(i)) way -= Math.round(way / (2 * Math.PI)) * 2 * Math.PI
      return start + way * part
    })
  }
}

/**
 * When to tell where we are: ten times a second while it changes, once more as soon as it doesn't, and then once a second.
 * That one more says "and here I stand". Without it the other laptop goes on for a moment the way we were going, and whoever lands is drawn through the floor over there.
 */
export class Telling {
  private sent = 0
  private last = ''
  private rests = false
  /** how: everything the other one has to know, in one line */
  due(dt: number, how: string): boolean {
    this.sent += dt; if (this.sent <= 0.09) return false
    const same = how === this.last; if (same && this.rests && this.sent <= 1) return false
    this.rests = same; this.last = how; this.sent = 0; return true
  }
}
