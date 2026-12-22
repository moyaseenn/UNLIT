/**
 * What the street sounds like. Once a picture, after everything has moved, this file looks at what is different from the
 * picture before and plays it where it happened: a boot that came down, a lamp that came on, a lift that went past a tooth.
 * Nobody has to call anything for that, and nothing can be early, late or forgotten.
 * What moves by itself (a gull's wing, a cat, a moth) says so where it moves: noise() in audio/noise.ts.
 */
import { Vector3 } from 'three'
import { noise, sound, type Ground } from '../audio'
import { speech } from '../audio/speech'
import { topAt, type Ledge, type Motion } from '../move/body'
import { sea } from '../physics/sea'
import { gust } from '../physics/wind'
import type { World } from '../world/world'

function ground(l: Ledge): Ground {
  if (l.stone) return 'stone'
  if (l.bounce) return 'cloth'
  if (l.id.startsWith('lift')) return 'metal'
  if (l.id.startsWith('a')) return 'pane'
  return /^t\d+\.2/.test(l.id) ? 'tile' : 'plank'
}

/** How hard a fall of so many metres is: her own jump, 2.35 m, is about a third, three floors are all of it. */
const hard = (metres: number): number => Math.min(1, (Math.max(0, metres) / 12) ** 0.7)
/** Metres between two teeth of a lift's wheel, and of the small ones that carry a letter. */
const TOOTH = 0.42, SMALL = 0.3
const P = new Vector3(), S = new Vector3()

interface Ride { y: number; way: number; goes: boolean }

/** The steps of the other player, heard the same way: a boot that touches, a jump, a landing. */
export class Boots {
  private stood: readonly boolean[] = [true, true]
  private flies = false
  private top = 0
  constructor(private w: World) {}
  /** @param x metres along the street @param up how high they stand @param held they stand on something, or hang on it */
  tick(stands: readonly boolean[], at: Vector3, x: number, up: number, speed: number, held: boolean): void {
    const on = held ? this.w.ground.ledges(x, 1).find(l => (l.lit || l.stone) && x > l.x0 - 0.3 && x < l.x1 + 0.3 && Math.abs(topAt(l, x) - up) < 0.45) : undefined
    if (!held && !this.flies && up >= this.top) noise('jump', { at, gain: 0.8 })
    if (held && this.flies && on) noise('land', { at, ground: ground(on), force: hard(this.top - up), gain: 0.8 })
    else if (on) stands.forEach((q, i) => { if (q && !this.stood[i]) noise('step', { at, ground: ground(on), speed, gain: speed <= 0.12 ? 0.45 : 0.8 }) })
    this.top = held ? up : Math.max(this.top, up); this.flies = !held; this.stood = stands
  }
}

export class Hear {
  /** the highest she has been since she last stood on something, and seconds since she came down */
  private top = 0
  private down = 9
  private stood: readonly boolean[] = [true, true]
  private hoist = 0
  /** the lantern: how far it leans (radians), which way it swings, where it last turned round, and seconds since it was heard */
  private swing = { at: 0, way: 0, turned: 0, still: 9 }
  /** the water at some places of the wall, 8 m apart: how high it was, and whether it climbs */
  private water = new Map<number, { h: number; climbs: boolean }>()
  private lamps = new WeakMap<object, boolean>()
  private rides = new WeakMap<object, Ride>()
  private calm = 1
  private cast: unknown = null
  private staged = false
  private island: unknown = null

  constructor(private w: World) {
    sound.listen((x, y, z) => {
      if (w.every === Infinity) return { side: 0, metres: Infinity } // the map lies on the table, and the street is far away
      const c = w.camera, me = w.kid.group.position, look = w.now.look, p = P.set(x, y, z).applyMatrix4(c.matrixWorldInverse)
      const half = Math.atan(Math.tan((c.fov * Math.PI) / 360) * c.aspect)
      return { side: Math.atan2(p.x, Math.max(0.1, Math.abs(p.z))) / half, metres: Math.min(w.shot.k === 'pose' ? Infinity : S.set(x, y, z).distanceTo(me), S.set(x, y, z).distanceTo(look)) } // seen from far out over the water, she is far away too
    })
  }

  /** @param busy somebody is writing: the street round them holds its breath */
  tick(motions: readonly Motion[], dt: number, busy: boolean): void {
    const w = this.w, fresh = this.island !== w.island; this.island = w.island
    // Somebody who thinks hard is disturbed by every sound that isn't their own (docs/research/real/sound.md), so at the sign all of this is only just there.
    this.calm = w.shot.k === 'stage' ? 0.4 : 1
    this.feet(motions, dt)
    if (!fresh) this.lantern(dt)
    this.lights(fresh)
    this.wheels()
    this.spark()
    this.air(dt)
    const staged = w.shot.k === 'stage'; if (staged && !this.staged && busy) noise('fade', { gain: 0.6 }); this.staged = staged
    speech.step(dt, (who, n, of, side) => {
      const owner = who === 'owner' && w.shot.k === 'stage' ? w.places[w.shot.lot]?.owner : null
      noise('talk', { n, of, pan: side * 0.6, size: who === 'glim' ? 0 : who === 'moth' ? 1 : owner ? Math.max(0, Math.min(1, (owner.tall - 0.95) / 0.85)) : 0.5, gain: who === 'glim' ? 0.75 : 1 })
    })
  }

  // ---------------------------------------------------------------- her
  private feet(motions: readonly Motion[], dt: number): void {
    const w = this.w, b = w.body, kid = w.kid, at = kid.group.position, speed = Math.abs(b.vx), on = b.on
    let landed = false; this.down += dt
    for (const m of motions) {
      if (m.k === 'jump') noise('jump', { at })
      else if (m.k === 'land') { landed = true; noise('land', { at, ground: ground(m.ledge), force: hard(this.top - topAt(m.ledge, b.x)) }) }
      else if (m.k === 'bounce') noise('bounce', { at })
      else if (m.k === 'through' || m.k === 'dropped') noise('fall', { at, gain: m.k === 'dropped' ? 1.3 : 0.7 })
      else if (m.k === 'rope' || m.k === 'line') { noise('swing', { at }); noise('grab', { at }) }
      else if (m.k === 'mantle') { landed = true; noise('grab', { at, force: 0.8 }) }
    }
    if (landed) this.down = 0
    this.top = on || b.rope || b.line ? b.y : Math.max(this.top, b.y)
    // Each boot, in the picture in which it touches: walking and running, when she plants it to turn round, and when she shifts it standing.
    const now = kid.stands
    if (on && !landed) now.forEach((q, i) => { if (q && !this.stood[i]) noise('step', { at, ground: ground(on), speed, gain: speed <= 0.12 ? (this.down < 0.5 ? 0.35 : 0.55) : kid.sweep > 0 && speed > 2 ? 1.25 : 1 }) })
    this.stood = now
    // The stick is heavy. Every few seconds she hoists it into a better grip.
    if (kid.hoist > 0.5 && this.hoist <= 0.5) noise('stick', { at: kid.light, force: 0.4, gain: this.calm }); this.hoist = kid.hoist
    // the hook runs along a line, and a long way down the air gets loud
    if (b.line) sound.flow('whirr', { speed: Math.hypot(b.vx, b.vy) / 17 })
    else if (!on && !b.rope && b.vy < -13) sound.flow('rush', { speed: (-b.vy - 13) / 6 })
  }

  /** It hangs on a ring and swings. Where it turns round, the ring creaks in its hook, and a hard turn makes the panes tick. One hears a wide swing every time, and a small one now and then. */
  private lantern(dt: number): void {
    const { kid, body } = this.w, s = this.swing, up = kid.lamp, f = this.w.island.strip.frame(body.x)
    const at = Math.asin(Math.max(-1, Math.min(1, up[1] * f.tx + up[9] * f.tz))), v = dt > 0 ? (at - s.at) / dt : 0; s.at = at; s.still += dt
    if (Math.abs(v) < 0.25) return
    const way = Math.sign(v); if (way === s.way) return
    const wide = Math.abs(at - s.turned); s.way = way; s.turned = at
    if (wide > 0.12 && s.still > 0.45 / wide) { s.still = 0; noise('lantern', { at: kid.light, force: Math.min(1, wide / 1.7), gain: this.calm }) }
  }

  // ---------------------------------------------------------------- light
  /** Every lamp is heard when it comes on, from where it is. A row of them climbs. */
  private lights(fresh: boolean): void {
    const w = this.w, i = w.island.strip.lotAt(w.body.x).i, on: { p: readonly [number, number, number]; far: number }[] = [], me = w.kid.group.position
    const look = (l: object, p: readonly [number, number, number], lit: boolean): void => { const was = this.lamps.get(l); this.lamps.set(l, lit); if (lit && was === false && !fresh) on.push({ p, far: S.set(...p).distanceToSquared(me) }) }
    for (let j = Math.max(0, i - 3); j <= Math.min(w.places.length - 1, i + 3); j++) for (const l of w.places[j]?.notes.lamps ?? []) look(l, l.p, w.past(l.zone, l.p) > 0)
    if (!on.length) return
    // When a whole street comes back at once, that is one thing and not thirty.
    on.sort((a, b) => a.far - b.far)
    const many = on.length > 4; for (const l of on.slice(0, 2)) noise('lamp', { at: l.p, gain: many ? 0.5 : 1 })
  }

  /** The pole goes up and a spark flies: World.kindle. */
  private spark(): void {
    const now = (this.w as unknown as { cast: object | null }).cast
    if (now && now !== this.cast) noise('kindle', { at: this.w.kid.light })
    this.cast = now
  }

  // ---------------------------------------------------------------- what turns and carries
  private wheels(): void {
    const w = this.w, on = w.body.on, turn = (key: object, y: number, v: number | null, tooth: number, at: readonly [number, number, number]): void => {
      const r = this.rides.get(key); if (!r) { this.rides.set(key, { y, way: 0, goes: false }); return }
      const far = Math.abs(y - r.y), goes = v === null ? far > 1e-4 : Math.abs(v) > 0.04; r.y = y; r.way += far
      if (r.way >= tooth || (goes && !r.goes)) { r.way = goes && !r.goes ? 0 : r.way % tooth; noise('tooth', { at, gain: tooth === TOOTH ? 1 : 0.7 }) }
      if (r.goes && !goes) { noise('dock', { at, gain: tooth === TOOTH ? 1 : 0.6 }); r.way = 0 }
      r.goes = goes
    }
    for (const p of w.places) if (p?.lift && p.group.visible) { const g = p.lift.group.position; turn(p.lift, p.lift.y, p.lift.v, TOOTH, [g.x, g.y, g.z]) }
    // a letter that carries you up
    if (on && on.id.startsWith('a')) { const g = w.kid.group.position; turn(on, on.y, null, SMALL, [g.x, g.y, g.z]) }
  }

  // ---------------------------------------------------------------- wind and water
  private told = 0
  /** The wind that lifts the washing, and the water at the quay wall under her: how high it stands is how loud it hisses, and where a wave is at its highest it slaps on the stones. */
  private air(dt: number): void {
    const w = this.w, strip = w.island.strip, [inner, outer] = w.island.shore, R = strip.side < 0 ? inner : outer, writes = w.shot.k === 'stage', here = this.where(); let high: number | undefined
    if (w.every === Infinity) return
    if (R) for (let n = Math.round(here / 8), k = -1; k <= 1; k++) {
      const f = strip.frame((n + k) * 8), r = Math.hypot(f.x, f.z) || 1, x = (f.x / r) * R, z = (f.z / r) * R, h = sea.height(x, z), q = this.water.get(n + k) ?? { h, climbs: false }, top = q.h; this.water.set(n + k, q)
      if (h < top && q.climbs && top > (writes ? 0.3 : 0.13)) noise('slap', { at: [x, top, z], force: (top - 0.08) / 0.34, gain: this.calm })
      if (h !== top) q.climbs = h > top
      q.h = h; if (!k) high = Math.max(0, Math.min(1, (h + 0.32) / 0.75))
    }
    if ((this.told += dt) < 0.1) return
    this.told = 0; sound.weather(gust(here, w.clock), high)
  }
  /** Where along the street we listen: at her, or, when the camera is far out over the water, at what it looks at. */
  private where(): number {
    const w = this.w; if (w.shot.k !== 'pose') return w.body.x
    const p = w.now.look; let best = w.body.x, near = Infinity
    for (let i = 0; i < w.island.lots.length; i++) { const l = w.lot(i), dx = p.x - l.x, dz = p.z - l.z, d = dx * dx + dz * dz; if (d < near) { near = d; best = l.s + dx * l.tx + dz * l.tz } }
    return best
  }
}
