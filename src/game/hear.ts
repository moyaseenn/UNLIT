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

export class Hear {
  /** the highest she has been since she last stood on something */
  private top = 0
  private phase = 0
  private stood = [1, 1]
  /** the lantern: where it hung beside her, which way it swings, where it last turned round, and seconds since it was heard */
  private swing = { at: 0, way: 0, turned: 0, still: 9 }
  private lamps = new WeakMap<object, boolean>()
  private rides = new WeakMap<object, Ride>()
  private cast: unknown = null
  private staged = false
  private island: unknown = null

  constructor(private w: World) {
    sound.listen((x, y, z) => {
      const c = w.camera, me = w.kid.group.position, look = w.now.look, p = P.set(x, y, z).applyMatrix4(c.matrixWorldInverse)
      const half = Math.atan(Math.tan((c.fov * Math.PI) / 360) * c.aspect)
      return { side: Math.atan2(p.x, Math.max(0.1, Math.abs(p.z))) / half, metres: Math.min(S.set(x, y, z).distanceTo(me), S.distanceTo(look)) }
    })
  }

  /** @param busy somebody is writing: the street round them holds its breath */
  tick(motions: readonly Motion[], dt: number, busy: boolean): void {
    const w = this.w, fresh = this.island !== w.island; this.island = w.island
    this.feet(motions)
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
  private feet(motions: readonly Motion[]): void {
    const w = this.w, b = w.body, at = w.kid.group.position, speed = Math.abs(b.vx), on = b.on
    const girl = 'sweep' in w.kid ? (w.kid as unknown as { phase: number; boots?: { k: number }[] }) : null
    const step = (l: Ledge, gain = 1): void => noise('step', { at, ground: ground(l), speed, gain })
    for (const m of motions) {
      if (m.k === 'step') { if (!girl) step(m.ledge) }
      else if (m.k === 'jump') noise('jump', { at })
      else if (m.k === 'land') noise('land', { at, ground: ground(m.ledge), force: hard(this.top - topAt(m.ledge, b.x)) })
      else if (m.k === 'bounce') noise('bounce', { at })
      else if (m.k === 'through' || m.k === 'dropped') noise('fall', { at, gain: m.k === 'dropped' ? 1.3 : 0.7 })
      else if (m.k === 'rope' || m.k === 'line') { noise('swing', { at }); noise('grab', { at }) }
      else if (m.k === 'mantle') noise('grab', { at, force: 0.8 })
    }
    this.top = on || b.rope || b.line ? b.y : Math.max(this.top, b.y)
    if (girl) {
      // Her right heel comes down when her walk starts over, the left one half a walk later (world/life/player/gait.ts).
      const was = this.phase, now = girl.phase, landed = motions.some(m => m.k === 'land')
      if (on && !landed && speed > 0.12 && was !== now && ((was < 0.5 && now >= 0.5) || (now < was && was - now > 0.4))) step(on)
      // and standing, when a boot is set down somewhere else
      girl.boots?.forEach((q, i) => { if (on && speed <= 0.12 && q.k >= 1 && this.stood[i]! < 1) step(on, 0.55); this.stood[i] = q.k })
      this.phase = now
    }
    // the hook runs along a line, and a long way down the air gets loud
    if (b.line) sound.flow('whirr', { speed: Math.hypot(b.vx, b.vy) / 17 })
    else if (!on && !b.rope && b.vy < -13) sound.flow('rush', { speed: (-b.vy - 13) / 6 })
  }

  /** It hangs on a ring and swings. Where it turns round, the ring creaks in its hook, and a hard turn makes the panes tick. One hears a wide swing every time, and a small one now and then. */
  private lantern(dt: number): void {
    const { kid, body } = this.w, s = this.swing, a = kid.light, g = kid.group.position, f = this.w.island.strip.frame(body.x)
    const at = (a.x - g.x) * f.tx + (a.z - g.z) * f.tz, v = dt > 0 ? (at - s.at) / dt : 0; s.at = at; s.still += dt
    if (Math.abs(v) < 0.12) return
    const way = Math.sign(v); if (way === s.way) return
    const wide = Math.abs(at - s.turned); s.way = way; s.turned = at
    if (wide > 0.06 && s.still > 0.22 / wide) { s.still = 0; noise('lantern', { at: a, force: Math.min(1, wide / 0.55) }) } // a tenth of a metre: every 2 seconds, half a metre: every time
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
  private air(dt: number): void {
    if ((this.told += dt) < 0.1) return
    this.told = 0; sound.weather(gust(this.w.body.x, this.w.clock))
  }
}
