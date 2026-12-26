/**
 * Every number that makes the light is looked at once more, right before a picture is drawn, and one that isn't a number never gets to the graphics card.
 *
 * One such number is enough: the shader adds all lamps up, so with one broken lamp the sum is broken, the planks and the paper with the wish get black, and
 * every letter on them gets pure red, for as long as that number stays (Mo and Meyar, December 25: "it just becomes all black with red text on it").
 * Wherever such a number comes from, from now on nobody sees it: whatever got it keeps the last good one it had, and a lamp that never had one is out.
 */
import type { IUniform } from 'three'

/** what never comes near: a lamp far under the street that reaches a hand's breadth */
const OUT = [0, -999, 0, 0.01] as const, NONE = [0, 0, 0, 0] as const
const LAMPS = new Set(['uLamp', 'uLantern', 'uOther', 'uHost'])
type Many = { [i: number]: number; length: number }
/** the numbers of a vector, by their names */
const AXES = ['x', 'y', 'z', 'w'] as const
type Vec = { x: number; y: number; z?: number; w?: number }

/** The graphics card counts with half as many digits as we do, and the light multiplies every way with itself: what is still a number here, like 1e20, is already infinite there. Nothing in the town is anywhere near this big */
const fine = (n: number): boolean => Math.abs(n) < 1e12

export class Sane {
  /** the last good numbers of everything, by the thing itself */
  private good = new WeakMap<object, number[]>()
  /** what was broken since the game began, and how often: for whoever looks for where it came from */
  readonly found: Record<string, number> = {}

  /** all: everything a shader is told. Puts right what's broken, and gives back whether something was. */
  look(all: Record<string, IUniform>): boolean {
    let bad = false
    for (const name in all) {
      const u = all[name]!, v: unknown = u.value
      if (typeof v === 'number') { if (fine(v)) this.kept(u)[0] = v; else { u.value = this.kept(u)[0] ?? 0; bad = this.note(name) } }
      else if (Array.isArray(v)) { for (const one of v) if (this.one(name, one)) bad = true }
      else if (this.one(name, v)) bad = true
    }
    return bad
  }
  private one(name: string, v: unknown): boolean {
    if (!v || typeof v !== 'object') return false
    if ('elements' in v) return this.many(name, v.elements as Many)
    if (ArrayBuffer.isView(v)) return this.many(name, v as unknown as Many)
    if (!('x' in v)) return false // (a picture)
    const p = v as Vec, good = this.kept(p)
    if (fine(p.x) && fine(p.y) && fine(p.z ?? 0) && fine(p.w ?? 0)) { good[0] = p.x; good[1] = p.y; good[2] = p.z ?? 0; good[3] = p.w ?? 0; return false }
    const last = good.length ? good : LAMPS.has(name) ? OUT : NONE; AXES.forEach((a, k) => { if (p[a] !== undefined) p[a] = last[k]! })
    return this.note(name)
  }
  private many(name: string, v: Many): boolean {
    const good = this.kept(v); let ok = true; for (let k = 0; k < v.length; k++) ok &&= fine(v[k]!)
    if (ok) { for (let k = 0; k < v.length; k++) good[k] = v[k]!; return false }
    for (let k = 0; k < v.length; k++) v[k] = good[k] ?? 0
    return this.note(name)
  }
  private kept(o: object): number[] { let g = this.good.get(o); if (!g) this.good.set(o, (g = [])); return g }
  private note(name: string): true {
    if (!this.found[name]) console.warn(`the light got something that isn't a number (${name}), and does without it`)
    this.found[name] = (this.found[name] ?? 0) + 1; return true
  }
}
