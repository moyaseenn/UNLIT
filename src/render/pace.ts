// How finely to draw is found out by trying: a slow laptop starts coarse and stays smooth, a fast one climbs.
import type { Ink } from './ink'

export class Pace {
  private seen: number[] = []
  private sum = 0
  private wait = 0
  private calm = 0
  private cap: number
  private beat = 16.7 // milliseconds between two pictures when nothing is in the way
  private from: { level: number; ms: number } | null = null

  constructor(private ink: Ink, private top: number) { this.cap = top }

  /** A frame or three, timed to the last pixel, before anybody is watching. */
  probe(frame: () => void) {
    const gl = this.ink.gl.getContext(), px = new Uint8Array(4)
    const timed = () => { const t = performance.now(); frame(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t }
    this.ink.setLevel(3); timed() // the first one also builds the shaders
    let ms = timed()
    if (ms < 60) ms = Math.min(ms, timed(), timed())
    this.go(ms > 60 ? 0 : ms > 26 ? 1 : ms > 14 ? 2 : ms > 6 ? 3 : ms > 4 ? 4 : 5)
  }

  /** Call every frame with the seconds since the last one. */
  tick(dt: number) {
    if (dt > 1.5 || this.wait-- > 0) return // the page was hidden, or the new setting has only just begun
    this.seen.push(dt); this.sum += dt
    if (this.sum < 0.7 || this.seen.length < 3) return
    const kept = this.seen.sort((a, b) => a - b).slice(0, Math.ceil(this.seen.length * 0.9)) // a hiccup is not a slow machine
    const ms = (kept.reduce((a, b) => a + b, 0) / kept.length) * 1000, at = this.ink.level
    this.seen = []; this.sum = 0
    if (ms > this.beat * 1.26) {
      this.calm = 0; this.from ??= { level: at, ms }
      if (this.from.level - at >= 2 && ms > this.from.ms * 0.95 && ms < 40) {
        // much coarser and not a bit faster: the browser is holding the rate down, as on battery, and the drawing is fine
        this.beat = ms; this.cap = this.top; this.go(this.from.level); this.from = null
      } else if (at > 0) { this.cap = ms > 120 ? 0 : Math.max(0, at - (ms > 45 ? 2 : 1)); this.go(this.cap) }
      return
    }
    this.from = null
    if (ms > this.beat * 1.07) { this.calm = 0; return }
    if (at < this.cap) this.go(at + 1)
    else if (++this.calm > 25 && this.cap < this.top) { this.cap++; this.calm = 0 } // it has been smooth for a while, so try again
  }

  private go(level: number) { this.ink.setLevel(Math.max(0, Math.min(this.cap, level))); this.seen = []; this.sum = 0; this.wait = 3 }
}
