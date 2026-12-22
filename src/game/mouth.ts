/** Where a mouth is on the page, which way its face looks there, and everything in the street that nobody's words may cover. For the paper people's words are on (stage/say.ts). */
import { Vector3 } from 'three'
import type { Mouth } from '../stage/say'
import type { Rect } from '../stage/plan'
import type { V3 } from '../world/pen'
import type { Folk } from '../world/people'
import { wickOf, type Lamp } from '../world/life/flame-glim'
import { at as along, FACADE } from '../world/strip'
import type { World } from '../world/world'

const A = new Vector3()

/** how many dots one metre is, so far away */
function metre(w: World, p: { x: number; y: number; z: number }): number {
  const c = w.camera, e = c.matrixWorld.elements, deep = Math.max(0.5, (e[12]! - p.x) * e[8]! + (e[13]! - p.y) * e[9]! + (e[14]! - p.z) * e[10]!)
  return w.ink.height / (2 * Math.tan((c.fov * Math.PI) / 360) * deep)
}
/** Somebody in town. The tip of the tongue ends a finger's width from their lips, at the edge of the face if that's closer than three. */
export function mouthOf(w: World, who: Folk): Mouth {
  const lips = who.mouth(A), m = w.project([lips.x, lips.y, lips.z]), skull = who.middle(A), c = w.project([skull.x, skull.y, skull.z]), k = metre(w, skull), r = who.round * k
  return { x: m.x, y: m.y, looks: Math.max(-1, Math.min(1, (m.x - c.x) / (r * 0.8))), near: 0.035 * k, far: 0.075 * k, head: { x: c.x, y: c.y, r } }
}
/**
 * We stand right in front of whoever talks, and our head is over their mouth. Then the tip comes to their cheek, on the side where there's more of it to see,
 * or to the top of their head when there's nothing else. Gives back how far it moves off the mouth, in dots, and null when the mouth is free.
 */
export function besideUs(w: World, m: Mouth): { x: number; y: number; looks: number } | null {
  const k = w.kid.group.position, us = around(w, [k.x, k.y + 1.1, k.z], 0.27, 0.36, 0.22), h = m.head; if (!h || !w.kid.group.visible || m.x < us.x0 || m.x > us.x1 || m.y < us.y0 || m.y > us.y1) return null
  const right = h.x + h.r - us.x1, left = us.x0 - (h.x - h.r), some = h.r * 0.12
  if (Math.max(right, left) < some) return { x: h.x - m.x, y: h.y - h.r * 1.25 - m.y, looks: 0 }
  return right > left ? { x: us.x1 - m.x, y: 0, looks: 1 } : { x: us.x0 - m.x, y: 0, looks: -1 }
}
/** Glim, out on the page. size: of its body, as the page wants it (stage/flame.ts). */
export function mouthOfGlim(w: World, size: number): Mouth {
  const v = w.glim.mouth(w.kid.group.position.clone()), m = w.project([v.x, v.y, v.z])
  return { x: m.x, y: m.y, near: size * 0.3, far: size * 0.46, head: { x: m.x, y: m.y - size * 0.1, r: size * 0.4 } }
}

/** A box on the page round a place in the world: so far to both sides, up and down, in metres. */
export function around(w: World, [x, y, z]: V3, side: number, up: number, down: number): Rect {
  const at = w.project([x, y, z]), m = metre(w, { x, y, z })
  return { x0: at.x - side * m, y0: at.y - up * m, x1: at.x + side * m, y1: at.y + down * m }
}
const seen = (r: Rect): boolean => r.x1 > 0 && r.y1 > 0 && r.x0 < innerWidth && r.y0 < innerHeight
/** Somebody's whole face, with what they wear on their head. */
export const faceOf = (w: World, who: Folk): Rect => { const p = who.middle(A); return around(w, [p.x, p.y, p.z], who.round * 1.15, who.round * 1.4, who.round * 1.15) }
/** Every face in the picture but one: ours, the other player's, and everybody's in the street. And the small paper that says when the other one comes or goes. */
export function faces(w: World, but?: Folk): Rect[] {
  const k = w.kid.group.position, all = w.folk.filter(f => f !== but && f.mesh.visible).map(f => faceOf(w, f))
  if (w.kid.group.visible) all.push(around(w, [k.x, k.y + 1.1, k.z], 0.25, 0.34, 0.2))
  // the other one of us. For somebody who only runs by nobody's paper is hung somewhere else
  if (w.guest && !w.guest.runs) { const [x, y, z] = w.guest.feet; all.push(around(w, [x, y + 1.1, z], 0.36, 0.44, 0.3), around(w, w.guest.lamp, 0.2, 0.28, 0.24)) }
  if (w.slip) all.push(w.slip)
  return all.filter(seen)
}
/** Everybody who stands somewhere, from their shoes to their shoulders. A key doesn't hang in front of them either, because whoever waits up there has to be seen. Whoever walks by only walks by. */
export function bodies(w: World): Rect[] {
  const all = w.folk.filter(f => f.mesh.visible && !f.pace).map(f => around(w, [f.at.x, f.at.y, f.at.z], f.lamp || w.led.has(f) ? 0.64 : 0.36, f.tall * 0.8, 0.04)) // (whoever waits for us has a lantern in their hand, or beside them)
  if (w.guest && !w.guest.runs) all.push(around(w, w.guest.feet, 0.36, 1, 0.04))
  return all.filter(seen)
}
/** Where we come down with the next jump, with the edge we land on: as big as we are when we stand there. */
export function landing(w: World, to: { x: number; y: number }): Rect {
  const k = w.kid.group.position, here = along(w.body.x, 0, 0), p = along(to.x, 0, to.y)
  return around(w, [p.x + k.x - here.x, p.y, p.z + k.z - here.z], 0.45, 1.35, 0.3)
}
const LAMP: Lamp = { wick: new Vector3(), up: new Vector3() }
/** Every lamp in the picture that is alight or could be: over doors, on posts, the ones of the sign, and the lantern in our hand. And what a house itself wants to keep free. */
export function lamps(w: World, at: number): Rect[] {
  const out: Rect[] = []
  for (let i = at - 1; i <= at + 1; i++) {
    const n = w.places[i]?.notes; if (!n) continue
    for (const q of n.halos) { const b = Math.min(1.1, q.size); out.push(around(w, q.p, 0.2 * b, 0.3 * b, 0.26 * b)) } // (a glow can be as big as a door, the lamp in it never is)
    for (const c of n.clear) { const p = c.map(q => w.project(q)), x = p.map(q => q.x), y = p.map(q => q.y); out.push({ x0: Math.min(...x), y0: Math.min(...y), x1: Math.max(...x), y1: Math.max(...y) }) }
  }
  for (const q of w.sign?.lamps ?? []) out.push(around(w, q.p, 0.1, 0.12, 0.05))
  // (her lantern itself, not kid.light: while the flame is out on the sign, that light shines from the edge of the sign, and nothing hangs there that anybody could cover)
  if (w.kid.group.visible) { const { wick } = wickOf(w.kid.lamp, LAMP); out.push(around(w, [wick.x, wick.y, wick.z], 0.2, 0.43, 0.14)) }
  if (w.fleet?.talks) { const f = w.fleet.lamp, q = w.project([f.x, f.y, f.z]), r = innerHeight * 0.045; out.push({ x0: q.x - r, y0: q.y - r, x1: q.x + r, y1: q.y + r * 2.4 }) } // the light that answers from far out, and the road under it
  return out.filter(seen)
}
/** Both ends of what is written over the door where we stand, in the building's own metres (Frame.names in world/shot.ts). mine: where I stand along the front */
export function ends(w: World, i: number, mine: number): [V3, V3][] {
  const l = w.lot(i), n = w.places[i]?.notes; if (!n) return []
  const into = ([x, y, z]: V3): V3 => { const a = x - l.x, b = z - l.z; return [a * l.tx + b * l.tz, y - l.y, FACADE - a * l.tz + b * l.tx] }
  const words = n.words.filter(q => !q.up).map(q => { const [x, y, z] = into(q.at), wide = Math.min(q.fit ?? 99, (w.ink.glyphs.width(q.text, q.face) * q.size) / 0.62); return { x, y, ends: [[x - wide / 2, y, z], [x + wide / 2, y, z]] as [V3, V3] } })
  const built = n.clear.map(c => { const p = c.map(into), x = p.map(q => q[0]), first = p[x.indexOf(Math.min(...x))]!, last = p[x.indexOf(Math.max(...x))]!; return { x: (first[0] + last[0]) / 2, y: last[1], ends: [first, last] as [V3, V3] } })
  return [...words, ...built].filter(q => q.y > 1.6 && q.y < 5 && q.x < mine + 0.9).map(q => q.ends)
}
/** The names painted on a house. */
export function names(w: World, i: number): Rect[] {
  return (w.places[i]?.notes.words ?? []).filter(q => !q.up).map(q => {
    const [x, y, z] = q.at, wide = Math.min(q.fit ?? 99, (w.ink.glyphs.width(q.text, q.face) * q.size) / 0.65), a = w.project(q.at), b = w.project([x + (q.tx * wide) / 2, y, z + (q.tz * wide) / 2]), half = Math.abs(b.x - a.x)
    return { x0: a.x - half, y0: w.project([x, y + q.size, z]).y, x1: a.x + half, y1: a.y }
  }).filter(seen)
}
