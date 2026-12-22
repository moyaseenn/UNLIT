/**
 * What the small boards under the sign hang on: a rope ladder with a rung for every line. It comes rolled up behind the lower beam and is let down, a
 * new line lets the next rung down, and what nobody needs any more is rolled up again. So nothing is ever just there from one moment to the next.
 */
import { Group } from 'three'
import { OUT, RULES } from './rack'
import { clear, prop, type Put } from './prop'
import type { World } from './world'

/** how far a rung is turned when it's rolled up behind the one above it (radians), and how long that takes (seconds) */
const CURL = 2.5, AWAY = 0.3
/** rolled up, the whole ladder is so far behind the sign, or the curl of its lower rungs would come out in front of the code */
const BACK = 1.7

/** One line: it hangs from the rung above it and swings around that. What hangs on it has the same metres as the whole. */
class Rung {
  readonly group = new Group(); readonly inner = new Group(); readonly frame = new Group()
  angle = 0; speed = 0; wait = 0; up = false
  /** first: this one hangs on the sign itself */
  constructor(y: number, readonly first: boolean) { this.group.position.set(0, y, OUT); this.inner.position.set(0, -y, -OUT); this.group.add(this.inner); this.inner.add(this.frame) }
  step(dt: number): void {
    this.group.visible = (this.wait -= dt) <= 0; if (this.wait > 0) return
    if (this.up) this.angle = Math.min(CURL, this.angle + (dt * CURL) / AWAY)
    else if (this.angle || this.speed) {
      // let go, it falls round, goes a little too far and hangs still
      for (let rest = Math.min(dt, 0.1); rest > 0; rest -= 1 / 120) { const h = Math.min(rest, 1 / 120); this.speed -= (70 * Math.sin(this.angle) + 8 * this.speed) * h; this.angle += this.speed * h }
      if (Math.abs(this.angle) < 0.004 && Math.abs(this.speed) < 0.03) this.angle = this.speed = 0
    }
    this.group.rotation.x = this.angle; if (this.first) this.group.position.z = OUT - BACK * Math.min(1, Math.abs(this.angle) / CURL)
  }
}

export class Roll {
  readonly group = new Group()
  private rungs: Rung[] = []; private leaving: Rung[][] = []
  private kind = ''; private look = ''
  constructor(private w: World) {}

  /** The rung a line hangs on. (Where everything hangs on one, it's that one.) */
  rung(row: number): Group | null { return (this.rungs[row] ?? this.rungs[this.rungs.length - 1])?.inner ?? null }

  /**
   * A rung for each of these heights, where it hangs from. 0 is the sign itself, so another ladder begins there, beside the last one. kind: another kind of thing gets a new ladder. look: when that changes only the ropes are made
   * anew. still: the sign hangs there already, so they have to be let down; else they come along with it.
   */
  hang(tops: readonly number[], kind: string, look: string, draw: (put: Put, n: number) => void, still: boolean): void {
    if (kind !== this.kind) this.away(0, still)
    this.away(tops.length, still)
    const ropes = (n: number): void => { const { frame } = this.rungs[n]!; clear(frame); prop(this.w, frame, 41 + n, RULES, put => draw(put, n)) }
    if (look !== this.look) this.rungs.forEach((_, n) => ropes(n))
    this.kind = kind; this.look = look
    for (let n = this.rungs.length, k = 0; n < tops.length; n++, k++) {
      const first = !n || !tops[n], r = new Rung(tops[n]!, first); (first ? this.group : this.rungs[n - 1]!.inner).add(r.group); this.rungs.push(r); ropes(n)
      if (still) { r.angle = CURL; r.wait = (this.leaving.length ? AWAY : 0) + k * 0.08 }
      r.step(0)
    }
  }
  /** Roll everything up from this rung on. */
  private away(from: number, still: boolean): void {
    if (from >= this.rungs.length) return
    const all = this.rungs.splice(from); if (still) { for (const r of all) r.up = true; this.leaving.push(all) } else this.end(all)
  }
  private end(all: Rung[]): void { for (const r of all) if (r.first || r === all[0]) { clear(r.group); r.group.removeFromParent() } }
  /** Something came to this line that nobody can see: an empty one. */
  nudge(row: number): void { const r = this.rungs[row]; if (r) r.speed += 2.4 }

  step(dt: number): void {
    for (const r of [...this.rungs, ...this.leaving.flat()]) r.step(dt)
    this.leaving = this.leaving.filter(all => { if (all[0]!.angle < CURL) return true; this.end(all); return false })
  }
  dispose(): void { clear(this.group); this.group.removeFromParent() }
}
