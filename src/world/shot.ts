/**
 * The two pictures of a program, and where everybody stands in them.
 *
 * close  While somebody talks or writes. The camera stands a little to the left
 *        and as high as a child's eyes, so both faces show and both look to the
 *        right, where the sign with the code hangs.
 * house  When the program is right. The sign has gone up, the camera has gone
 *        back, and the whole answer hangs there with the two beside it.
 *
 * On the left always the owner, then you with your lantern towards the code, and
 * nobody ever stands in front of a letter or behind one. That is why the spots
 * of a mirrored house are not simply the mirrored spots.
 *
 * Everything is in a building's own metres (see lot.ts) and in CSS pixels, with
 * nothing of three.js in it, so a test can try every house on every screen.
 */
import { boardOf, H, type Climb } from './lot'
import type { V3 } from './pen'

export interface Box { x0: number; y0: number; x1: number; y1: number }
/** What the stage leaves for the picture (stage/plan.ts). */
export interface Frame {
  w: number
  h: number
  /** the part without the sign */
  x0: number
  x1: number
  /** their feet stand this high on the screen */
  floor: number
  /** both ends of the words over the door, in the building's own metres: neither the sign nor the edge of the picture may cut one of them */
  names?: readonly (readonly [V3, V3])[]
  /** where the other one of us stands beside them, along the front in the building's own metres */
  third?: number
  /** the face of the sign */
  text: Box
}
export type ShotKind = 'close' | 'house'
export interface View { eye: V3; look: V3; fov: number }

const FOV = 35, RAD = Math.PI / 180
/** how far the camera stands to the left of straight on */
const TURN = { close: -18 * RAD, house: -6 * RAD }
/** one metre in the plane of the two, in parts of the picture's height: she is 1.3 m tall with her hood */
const TALL = { close: 0.232, house: 0.2 }
/** the sign hangs this far in front of the camera, before anything that stands on the street */
const NEAR = 3.7
/** from the middle of her body to the far side of her lantern, and from the middle of an owner to his back */
const LANTERN = 1.16, BACK = 0.36
/** the posts the big letters hang between stand this far outside of them */
const RACK = 0.45

/** Along the front, already mirrored where the house is. */
const SPOTS: Record<'1' | '-1', readonly { owner: number; you: number }[]> = {
  '1': [{ owner: 1.8, you: 3.3 }, { owner: 3.6, you: 4.95 }, { owner: -3.85, you: -2.35 }, { owner: 1.84, you: 2.66 }],
  '-1': [{ owner: -3.95, you: -2.35 }, { owner: -4.95, you: -3.95 }, { owner: 1.95, you: 3.45 }, { owner: -2.72, you: -1.92 }],
}
export interface Spots {
  /** along the front, up, and out from the wall */
  owner: V3
  you: V3
}
/** On the pavement there is room to step out. On a terrace there isn't. */
export function spots(climb: Climb, flip: number): Spots {
  const s = SPOTS[flip < 0 ? '-1' : '1'][climb]!, y = climb * H, up = climb > 0
  return { owner: [s.owner, y, up ? 0.72 : 0.95], you: [s.you, y, up ? 0.9 : 1.6] }
}

/** from the middle of her body to where her lantern hangs */
const HANGS = 0.97
/**
 * Where her lantern belongs while the whole answer is looked at, so it covers no face and no letter. In front of her, lifted up to the letters.
 * Over her shoulder when the owner stands between her and them. And straight up when the letters begin right in front of her and the owner stands behind her.
 */
export function held(climb: Climb, flip: number): 'front' | 'back' | 'up' {
  const { owner, you } = spots(climb, flip), b = boardOf(climb, flip), way = (b.x0 + b.x1) / 2 < you[0] ? -1 : 1, him = (owner[0] - you[0]) * way
  if (him > 0) return him < 2.3 ? 'back' : 'front'
  return (way < 0 ? you[0] - b.x1 : b.x0 - you[0]) > HANGS + 0.2 ? 'front' : 'up'
}

/** An eye that looks level: where things land on the screen, and the other way round. */
export class Lens {
  readonly f: number
  readonly out: readonly [number, number]
  readonly right: readonly [number, number]
  constructor(readonly eye: V3, readonly turn: number, readonly w: number, readonly h: number) {
    this.f = h / 2 / Math.tan((FOV * RAD) / 2)
    this.out = [-Math.sin(turn), -Math.cos(turn)]
    this.right = [Math.cos(turn), -Math.sin(turn)]
  }
  depth(p: V3): number { return (p[0] - this.eye[0]) * this.out[0] + (p[2] - this.eye[2]) * this.out[1] }
  see(p: V3): { x: number; y: number } {
    const d = this.depth(p), s = this.f / d, side = (p[0] - this.eye[0]) * this.right[0] + (p[2] - this.eye[2]) * this.right[1]
    return { x: this.w / 2 + side * s, y: this.h / 2 - (p[1] - this.eye[1]) * s }
  }
  /** the point `d` metres in front of the eye that lies under this pixel */
  at(x: number, y: number, d: number): V3 {
    const side = ((x - this.w / 2) / this.f) * d, up = ((this.h / 2 - y) / this.f) * d
    return [this.eye[0] + this.out[0] * d + this.right[0] * side, this.eye[1] + up, this.eye[2] + this.out[1] * d + this.right[1] * side]
  }
  get view(): View { return { eye: this.eye, look: this.at(this.w / 2, this.h / 2, 5), fov: FOV } }
}

/** An eye that sees `p` at this pixel, with one metre there as `s` pixels. */
function eyeFor(p: V3, x: number, y: number, s: number, turn: number, w: number, h: number): Lens {
  const flat = new Lens([0, 0, 0], turn, w, h), d = flat.f / s, side = (x - w / 2) / s
  return new Lens([p[0] - flat.out[0] * d - flat.right[0] * side, p[1] + (y - h / 2) / s, p[2] - flat.out[1] * d - flat.right[1] * side], turn, w, h)
}

/** The two of them and the lantern fill the part of the picture that the sign leaves. */
export function close(climb: Climb, flip: number, f: Frame): Lens {
  if (last?.f !== f || last.climb !== climb || last.flip !== flip) last = { f, climb, flip, lens: closest(climb, flip, f) } // (the same picture is asked for sixty times a second)
  return last.lens
}
let last: { f: Frame; climb: Climb; flip: number; lens: Lens } | null = null
function closest(climb: Climb, flip: number, f: Frame): Lens {
  const { owner, you } = spots(climb, flip), turn = TURN.close
  // from his back to the far side of her lantern, as wide as it looks from here
  const wide = (you[0] - owner[0]) * Math.cos(turn) - (you[2] - owner[2]) * Math.sin(turn) + BACK + LANTERN + 0.1
  const s = Math.min(f.h * TALL.close, (f.x1 - f.x0) / wide)
  // what is left over stays mostly behind them, so she and the sign belong together. Where a name wouldn't be in the picture from its first letter to its last they move a little to the side, and only then a little further away.
  // A name that's too long for all of that keeps its end: people see from its beginning that it goes on
  const at = (size: number, part: number): Lens => eyeFor(you, f.x1 - (f.x1 - f.x0 - wide * size) * part - LANTERN * Math.cos(turn) * size, f.floor, size, turn, f.w, f.h)
  const names = (f.names ?? []).filter(([, b]) => at(s, 0.42).see(b).x > f.x0) // (what hangs at the other end of the house isn't in this picture at all)
  for (const all of [true, false]) for (let size = s; size > s * 0.7; size *= 0.98) for (const part of [0.42, 0.5, 0.34, 0.6, 0.25, 0.7, 0.15, 0.82, 0.06, 0.95, 0]) {
    const lens = at(size, part); if (names.every(([a, b]) => lens.see(b).x <= f.x1 && (!all || lens.see(a).x >= f.x0))) return lens
  }
  return at(s, 0.42)
}

/** The whole answer, and the two of them beside it, with the same air on both sides. */
export function house(climb: Climb, flip: number, f: Frame): Lens {
  const { owner, you } = spots(climb, flip), b = boardOf(climb, flip), y = climb * H, air = f.w * 0.03
  // what has to be in it: the letters with the posts they hang between, both of them, and on the ground floor the whole front with its name
  const all: V3[] = [...(f.names ?? []).flat(), [b.x0 - RACK, y, 1.2], [b.x1 + RACK, y, 1.2], [you[0] - 0.4, y, you[2]], [you[0] + LANTERN, y, you[2]]]
  all.push([owner[0] - BACK, y, owner[2]])
  if (f.third !== undefined) all.push([f.third - 0.45, y, you[2]], [f.third + 0.45, y, you[2]])
  if (!climb) all.push([-5.3, y, 0.3], [5.3, y, 0.3])
  let s = f.h * TALL.house, x = f.w / 2, lens = eyeFor([0, y, 1], x, f.h * 0.8, s, TURN.house, f.w, f.h)
  for (let i = 0; i < 5; i++) { // what stands closer looks wider, so it's tried and put right a few times
    const at = all.map(p => lens.see(p).x), lo = Math.min(...at), hi = Math.max(...at)
    s *= Math.min(1, (f.w - 2 * air) / (hi - lo)); x += f.w / 2 - (lo + hi) / 2
    lens = eyeFor([0, y, 1], x, f.h * 0.8, s, TURN.house, f.w, f.h)
  }
  return lens
}

export const shotOf = (kind: ShotKind, climb: Climb, flip: number, f: Frame): Lens => (kind === 'house' ? house : close)(climb, flip, f)

/** Where the sign hangs: a plane exactly parallel to the picture, so a painted letter and a typed one lie on each other. The middle of its face in the building's own metres, its turn against the house's, and the metres under one CSS pixel there. */
export function easel(lens: Lens, f: Frame): { at: V3; turn: number; m: number } {
  const t = f.text
  return { at: lens.at((t.x0 + t.x1) / 2, (t.y0 + t.y1) / 2, NEAR), turn: lens.turn, m: NEAR / lens.f }
}
