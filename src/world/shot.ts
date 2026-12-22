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
const LANTERN = 0.88, BACK = 0.36

/** Along the front, already mirrored where the house is. */
const SPOTS: Record<'1' | '-1', readonly { owner: number; you: number }[]> = {
  '1': [{ owner: 1.95, you: 3.15 }, { owner: 3.85, you: 4.9 }, { owner: -3.8, you: -2.6 }, { owner: 3.6, you: 2.3 }],
  '-1': [{ owner: -3.75, you: -2.5 }, { owner: -4.95, you: -4.05 }, { owner: 2.1, you: 3.3 }, { owner: -3.6, you: -2.75 }],
}
export interface Spots {
  /** along the front, up, and out from the wall */
  owner: V3
  you: V3
}
/** On the pavement there is room to step out. On a terrace there isn't. The last light you do alone: the owner watches from the first terrace. */
export function spots(climb: Climb, flip: number): Spots {
  const s = SPOTS[flip < 0 ? '-1' : '1'][climb]!, y = climb * H, up = climb > 0
  return { owner: [s.owner, climb === 3 ? H : y, up ? 0.72 : 0.95], you: [s.you, y, up ? 0.9 : 1.6] }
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
  const { owner, you } = spots(climb, flip), alone = climb === 3, turn = TURN.close
  // from his back to the far side of her lantern, as wide as it looks from here
  const wide = (alone ? 0.75 : (you[0] - owner[0]) * Math.cos(turn) - (you[2] - owner[2]) * Math.sin(turn) + BACK) + LANTERN + 0.1
  const s = Math.min(f.h * TALL.close, (f.x1 - f.x0) / wide), spare = f.x1 - f.x0 - wide * s
  // what is left over stays mostly behind them, so she and the sign belong together
  return eyeFor(you, f.x1 - spare * 0.42 - LANTERN * Math.cos(turn) * s, f.floor, s, turn, f.w, f.h)
}

/** The whole answer, and the two of them beside it. */
export function house(climb: Climb, flip: number, f: Frame): Lens {
  const { owner, you } = spots(climb, flip), b = boardOf(climb, flip), alone = climb === 3
  const x0 = Math.min(b.x0 - 0.15, you[0] - 0.4, alone ? 9 : owner[0] - BACK), x1 = Math.max(b.x1 + 0.15, you[0] + LANTERN)
  const s = Math.min(f.h * TALL.house, (f.w * 0.95) / (x1 - x0)), y = climb * H
  return eyeFor([(x0 + x1) / 2, y, 1], f.w / 2, f.h * 0.8, s, TURN.house, f.w, f.h)
}

export const shotOf = (kind: ShotKind, climb: Climb, flip: number, f: Frame): Lens => (kind === 'house' ? house : close)(climb, flip, f)

/** Where the sign hangs: a plane exactly parallel to the picture, so a painted letter and a typed one lie on each other. */
export interface Easel {
  /** the middle of its face, in the building's own metres */
  at: V3
  /** its turn about the upright, against the house's */
  turn: number
  /** metres under one CSS pixel there */
  m: number
  /** metres of the face */
  wide: number
  high: number
}
export function easel(climb: Climb, flip: number, f: Frame): Easel {
  const lens = close(climb, flip, f), t = f.text, m = NEAR / lens.f
  return { at: lens.at((t.x0 + t.x1) / 2, (t.y0 + t.y1) / 2, NEAR), turn: TURN.close, m, wide: (t.x1 - t.x0) * m, high: (t.y1 - t.y0) * m }
}
