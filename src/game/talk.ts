/**
 * Somebody talks to you in the street, while your hands stay on the keys. One balloon at a time, close to whoever is talking, with its tail on
 * their mouth, also while they are still outside the picture. It never lies on a face, a lantern, a key or anything that is written somewhere
 * (stage/room.ts finds the place). While the picture moves it moves with them in one piece. When its place isn't good any more it closes and
 * opens again in a better one, so it never goes over anybody. It stays until it can be read twice slowly.
 */
import { speech } from '../audio/speech'
import type { Rect } from '../stage/plan'
import type { Spot } from '../stage/room'
import { readingTime, Say } from '../stage/say'
import type { V3 } from '../world/pen'
import type { Folk } from '../world/people'
import type { Game } from './game'
import { OVER } from './hint'

/** seconds a balloon may lie badly before it looks for another place, how long it stays there at least, and how long it takes to close */
const BAD = 0.12, STAY = 0.7, SHUT = 0.14
/** nobody farther away than this is in the way of anything */
const NEAR = 13

export class Talk {
  private box = document.createElement('div')
  private say: Say
  private who: Folk | null = null
  private text = ''
  private left = 0
  /** where their mouth was in the picture when the balloon found its place */
  private held: Spot = { x: 0, y: 0 }
  /** seconds until it has closed, to open again somewhere else. Negative: it's opening */
  private shuts = 0
  private bad = 0; private since = 0
  /** how fast we go by, metres a second, and where we were */
  private run = 0; private last = 0
  constructor(private g: Game) {
    this.box.className = 'stage talk'; document.body.append(this.box); this.say = new Say(this.box)
    g.each(dt => this.step(dt))
  }
  /** Who is talking right now? */
  get on(): Folk | null { return this.who }
  /** more: how many seconds longer than it takes to read */
  show(who: Folk, text: string, more = 1.5): void {
    if (this.who && this.who !== who) this.who.voice = 0
    this.who = who; this.text = text; this.left = readingTime(text) / 1000 + more; this.shuts = 0; this.box.style.opacity = ''
    this.place()
  }
  hide(): void { if (!this.who) return; this.who.voice = 0; this.who = null; this.say.hide() }

  private place(): void {
    const who = this.who!, size = Math.max(16, Math.min(34, innerHeight * 0.03)), at = (this.held = this.mouth(who)), here = at.x > 0 && at.x < innerWidth
    this.bad = this.since = 0; this.box.style.transform = ''
    this.say.show(this.text, at, {
      size, width: size * 15, within: { x0: 12, y0: 12, x1: innerWidth - 12, y1: innerHeight - 12 }, keep: [...this.faces(), ...this.words()], reach: here ? 4 : 5,
    })
  }
  /** Beside their mouth, on the side the words come out: a tail from above would end on top of their head. */
  private mouth(who: Folk): Spot {
    const p = this.lips(who), b = this.g.world.body; if (p.x < 0 || p.x > innerWidth) return p
    const f = this.head(who), side = Math.abs(b.x - who.along) < 2.6 ? -Math.sign(b.x - who.along) || 1 : Math.sign(innerWidth / 2 - p.x) || 1
    return { x: side > 0 ? f.x1 : f.x0, y: p.y }
  }
  /** Their mouth in the picture. Somebody outside of it calls from its edge, at the height of our own head: the street bends away there, and their real place would be far too low. */
  private lips(who: Folk): Spot {
    const w = this.g.world, R = who.shape.head, a = who.yaw, p = w.project([who.at.x + Math.sin(a) * R * 0.95, who.at.y + who.tall - R * 1.42, who.at.z + Math.cos(a) * R * 0.95]), out = Math.max(-p.x, p.x - innerWidth, 0); if (!out) return p
    const b = w.kid.group.position, own = w.project([b.x, b.y + 1.1 + who.at.y - w.island.strip.ground(who.along), b.z]), k = Math.min(1, out / (innerWidth * 0.25))
    return { x: p.x < 0 ? -40 : innerWidth + 40, y: Math.max(innerHeight * 0.2, Math.min(innerHeight * 0.7, p.y + (own.y - p.y) * k)) }
  }
  private head(who: Folk): Rect { const R = who.shape.head; return this.round([who.at.x, who.at.y + who.tall - R, who.at.z], R * 1.25, R * 1.45, R * 1.15) }
  private round([x, y, z]: V3, side: number, up: number, down: number): Rect {
    const w = this.g.world, at = w.project([x, y, z]), m = at.y - w.project([x, y + 1, z]).y
    return { x0: at.x - side * m, y0: at.y - up * m, x1: at.x + side * m, y1: at.y + down * m }
  }
  /** Every face near us, our own lantern, and the key that hangs over us. */
  private faces(): Rect[] {
    const { g } = this, w = g.world, b = w.body, k = w.kid.group.position, l = w.kid.light, all: Rect[] = []
    for (const f of w.folk) if (Math.abs(f.along - b.x) < NEAR && f.mesh.visible) all.push(this.head(f))
    all.push(this.round([k.x, k.y + 1.1, k.z], 0.26, 0.36, 0.24), this.round([l.x, l.y, l.z], 0.2, 0.24, 0.26))
    // the place over our heads belongs to the key, also before it's there, so nobody has to move over for it
    if (Math.abs(this.who!.along - b.x) < 7) { const m = w.project([k.x, k.y + OVER, k.z]), half = Math.min(74, innerHeight * 0.095), on = this.run * 0.4 * (innerHeight / 13); all.push({ x0: m.x - half + Math.min(0, on), y0: m.y - innerHeight * 0.095, x1: m.x + half + Math.max(0, on), y1: m.y }) }
    for (const id of ['door', 'way']) { const r = g.hints.box(id); if (r?.width) all.push({ x0: r.left, y0: r.top, x1: r.right, y1: r.bottom }) }
    return all
  }
  /** Whatever is written near them: the names of the houses, and what the programs have said so far. */
  private words(): Rect[] {
    const { g } = this, w = g.world, here = w.island.strip.lotAt(this.who!.along).i, all: Rect[] = []
    for (let i = here - 1; i <= here + 1; i++) {
      const p = w.places[i]; if (!p) continue
      for (let n = 0; n < Math.min(4, w.level(i)); n++) { const f = w.answer(i, n as 0 | 1 | 2 | 3).front; if (f) all.push(f) }
      for (const q of p.notes.words) {
        const [x, y, z] = q.at, wide = Math.min(q.fit ?? 99, (w.ink.glyphs.width(q.text, q.face) * q.size) / 0.65), at = w.project(q.at), end = w.project([x + (q.tx * wide) / 2, y, z + (q.tz * wide) / 2]), half = Math.abs(end.x - at.x)
        if (!q.up && at.x + half > 0 && at.x - half < innerWidth) all.push({ x0: at.x - half, y0: w.project([x, y + q.size, z]).y, x1: at.x + half, y1: at.y })
      }
    }
    return all
  }
  /** While two of them talk her lantern stays out of the way, or it would hang in front of a face, and she looks at whoever is talking. */
  private listens(): void {
    const w = this.g.world, k = w.kid as { aside?: number; reacts?: { listen?(place: V3 | null): void } }, who = this.who, by = who && Math.abs(who.along - w.body.x) < 3.2 && Math.abs(who.at.y - w.body.y) < 2.5
    k.aside = by || w.shot.k === 'stage' ? 1 : 0
    k.reacts?.listen?.(who ? [who.at.x, who.at.y + who.tall - 0.12, who.at.z] : null)
  }
  private step(dt: number): void {
    const x = this.g.world.body.x; if (dt > 0) this.run += (Math.max(-7, Math.min(7, (x - this.last) / dt)) - this.run) * Math.min(1, dt * 9); this.last = x
    this.listens(); if (!this.who) return
    this.left -= dt; this.since += dt
    if (this.left <= 0 || this.g.busy || !this.g.world.folk.includes(this.who)) { this.hide(); return }
    this.who.voice = speech.open('owner')
    const m = this.mouth(this.who), was = this.say.box; if (!was) return
    if (this.shuts) {
      const left = this.shuts - dt; this.box.style.opacity = left > 0 ? String(left / SHUT) : left > -SHUT ? String(-left / SHUT) : ''
      if (this.shuts > 0 && left <= 0) { this.shuts = -1e-3; this.place(); return }
      this.shuts = left > -SHUT ? left : 0
    }
    const dx = m.x - this.held.x, dy = m.y - this.held.y
    const lies = { x0: was.x0 + dx, y0: was.y0 + dy, x1: was.x1 + dx, y1: was.y1 + dy }, off = lies.x0 < 4 || lies.y0 < 4 || lies.x1 > innerWidth - 4 || lies.y1 > innerHeight - 4
    this.bad = off || this.faces().some(k => k.x0 < lies.x1 && k.x1 > lies.x0 && k.y0 < lies.y1 && k.y1 > lies.y0) ? this.bad + dt : 0
    if (!this.shuts && this.bad > (off ? 0.03 : BAD) && this.since > (off ? 0.25 : STAY)) this.shuts = SHUT
    this.box.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`
  }
}
