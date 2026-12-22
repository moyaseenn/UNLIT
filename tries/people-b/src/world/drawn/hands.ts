/**
 * Hands, drawn once each and then turned, the way an animator keeps a page of them.
 * Every one lies with the wrist at 0,0, the fingers towards +x and the thumb up (+y),
 * and is as long as 1. Whatever is held goes through the hand at `hold`.
 */
import type { Paper } from './paper'
import { way } from './paper'

export type HandShape = 'rest' | 'open' | 'splay' | 'fist' | 'point' | 'two' | 'three' | 'flat' | 'pinch' | 'press'
interface Hand {
  /** the hand without its thumb, going round */
  body: number[]
  thumb?: number[]
  /** the thumb lies on top of the fingers, not under them */
  over?: boolean
  /** lines between fingers, for when we are close */
  lines: number[][]
  hold: [number, number]
}
const HANDS: Record<HandShape, Hand> = {
  rest: {
    body: [-0.1, 0.15, 0.1, 0.18, 0.32, 0.225, 0.52, 0.19, 0.72, 0.09, 0.88, -0.07, 0.93, -0.19, 0.86, -0.26, 0.76, -0.215, 0.68, -0.27, 0.58, -0.22, 0.42, -0.23, 0.2, -0.17, -0.1, -0.14],
    thumb: [0.1, 0.1, 0.3, 0.11, 0.48, 0.01, 0.62, -0.12, 0.6, -0.21, 0.5, -0.2, 0.36, -0.09, 0.2, -0.06, 0.08, -0.04], over: true,
    lines: [[0.86, -0.17, 0.72, -0.05, 0.6, 0.02], [0.74, -0.2, 0.66, -0.1]], hold: [0.62, -0.12],
  },
  open: {
    body: [-0.1, 0.15, 0.14, 0.18, 0.4, 0.21, 0.62, 0.235, 0.86, 0.27, 0.95, 0.21, 0.9, 0.14, 0.7, 0.105, 0.96, 0.1, 1.04, 0.03, 0.97, -0.035, 0.7, -0.025, 0.93, -0.075, 0.98, -0.145, 0.89, -0.185, 0.64, -0.135, 0.79, -0.215, 0.81, -0.29, 0.7, -0.3, 0.44, -0.235, 0.18, -0.2, -0.1, -0.15],
    thumb: [0.04, 0.08, 0.16, 0.24, 0.32, 0.44, 0.44, 0.53, 0.52, 0.47, 0.46, 0.33, 0.38, 0.14, 0.2, 0.02],
    lines: [[0.7, 0.105, 0.52, 0.09], [0.7, -0.025, 0.5, -0.02], [0.64, -0.135, 0.48, -0.115]], hold: [0.5, 0],
  },
  splay: {
    body: [-0.1, 0.15, 0.14, 0.18, 0.38, 0.23, 0.58, 0.36, 0.78, 0.51, 0.88, 0.49, 0.86, 0.39, 0.62, 0.16, 0.86, 0.22, 1.02, 0.23, 1.05, 0.14, 0.96, 0.09, 0.64, 0.02, 0.88, -0.05, 1.0, -0.12, 0.96, -0.2, 0.86, -0.18, 0.58, -0.12, 0.74, -0.26, 0.82, -0.38, 0.75, -0.44, 0.64, -0.38, 0.4, -0.24, 0.18, -0.2, -0.1, -0.15],
    thumb: [0.02, 0.08, 0.1, 0.26, 0.2, 0.5, 0.3, 0.6, 0.39, 0.56, 0.37, 0.42, 0.36, 0.18, 0.2, 0.02],
    lines: [[0.3, 0.02, 0.42, -0.06, 0.44, -0.16]], hold: [0.5, 0],
  },
  fist: {
    body: [-0.1, 0.15, 0.1, 0.2, 0.3, 0.29, 0.48, 0.28, 0.6, 0.21, 0.63, 0.1, 0.61, 0.01, 0.64, -0.08, 0.61, -0.17, 0.58, -0.27, 0.44, -0.33, 0.26, -0.28, 0.12, -0.18, -0.1, -0.14],
    thumb: [0.06, 0.12, 0.2, 0.2, 0.38, 0.17, 0.52, 0.09, 0.53, 0.0, 0.42, -0.02, 0.28, 0.04, 0.14, 0.0], over: true,
    lines: [[0.6, 0.13, 0.46, 0.14], [0.62, 0.005, 0.44, -0.01], [0.62, -0.13, 0.42, -0.13]], hold: [0.34, 0],
  },
  point: {
    body: [-0.1, 0.15, 0.1, 0.19, 0.3, 0.26, 0.52, 0.24, 0.8, 0.225, 1.04, 0.215, 1.11, 0.15, 1.04, 0.095, 0.8, 0.08, 0.58, 0.06, 0.63, -0.02, 0.61, -0.1, 0.62, -0.18, 0.55, -0.28, 0.4, -0.31, 0.22, -0.25, 0.1, -0.17, -0.1, -0.14],
    thumb: [0.06, 0.1, 0.2, 0.17, 0.36, 0.12, 0.5, 0.02, 0.5, -0.07, 0.4, -0.08, 0.27, 0.0, 0.14, -0.02], over: true,
    lines: [[0.6, 0.05, 0.46, 0.06], [0.61, -0.06, 0.46, -0.07], [0.6, -0.17, 0.42, -0.17]], hold: [0.36, 0],
  },
  two: {
    body: [-0.1, 0.15, 0.1, 0.19, 0.3, 0.27, 0.5, 0.33, 0.78, 0.45, 0.98, 0.52, 1.05, 0.46, 1.0, 0.38, 0.8, 0.28, 0.64, 0.17, 0.84, 0.15, 1.04, 0.13, 1.09, 0.05, 1.02, 0.0, 0.8, 0.0, 0.6, 0.0, 0.62, -0.1, 0.62, -0.19, 0.54, -0.28, 0.4, -0.31, 0.22, -0.25, 0.1, -0.17, -0.1, -0.14],
    thumb: [0.06, 0.08, 0.2, 0.14, 0.36, 0.08, 0.52, -0.03, 0.52, -0.12, 0.42, -0.12, 0.27, -0.03, 0.14, -0.04], over: true,
    lines: [[0.64, 0.17, 0.52, 0.14], [0.6, -0.08, 0.48, -0.08], [0.6, -0.18, 0.44, -0.18]], hold: [0.36, 0],
  },
  three: {
    body: [-0.1, 0.15, 0.1, 0.19, 0.3, 0.28, 0.48, 0.37, 0.72, 0.53, 0.88, 0.62, 0.96, 0.56, 0.92, 0.47, 0.76, 0.35, 0.62, 0.22, 0.84, 0.27, 1.04, 0.3, 1.1, 0.22, 1.03, 0.16, 0.84, 0.11, 0.64, 0.06, 0.86, 0.01, 1.02, -0.04, 1.03, -0.13, 0.95, -0.16, 0.78, -0.12, 0.6, -0.1, 0.6, -0.2, 0.52, -0.28, 0.38, -0.3, 0.22, -0.24, 0.1, -0.17, -0.1, -0.14],
    thumb: [0.06, 0.06, 0.2, 0.1, 0.36, 0.02, 0.5, -0.1, 0.49, -0.19, 0.4, -0.18, 0.27, -0.08, 0.14, -0.06], over: true,
    lines: [[0.62, 0.22, 0.5, 0.18], [0.64, 0.06, 0.5, 0.04], [0.6, -0.16, 0.46, -0.16]], hold: [0.36, 0],
  },
  flat: {
    body: [-0.1, 0.12, 0.14, 0.11, 0.36, 0.075, 0.62, 0.05, 0.84, 0.065, 1.0, 0.09, 1.04, 0.03, 0.96, -0.03, 0.74, -0.075, 0.5, -0.12, 0.28, -0.17, 0.08, -0.17, -0.1, -0.14],
    thumb: [0.12, 0.03, 0.26, 0.15, 0.44, 0.24, 0.56, 0.24, 0.57, 0.16, 0.44, 0.08, 0.3, -0.01], over: true,
    lines: [[0.96, 0.03, 0.66, 0.0]], hold: [0.6, 0.07],
  },
  pinch: {
    body: [-0.1, 0.15, 0.1, 0.19, 0.32, 0.25, 0.52, 0.27, 0.7, 0.22, 0.83, 0.12, 0.82, 0.05, 0.72, 0.06, 0.6, 0.1, 0.68, 0.0, 0.7, -0.1, 0.62, -0.13, 0.64, -0.21, 0.55, -0.27, 0.4, -0.29, 0.22, -0.23, 0.1, -0.16, -0.1, -0.14],
    thumb: [0.08, 0.06, 0.24, 0.1, 0.46, 0.08, 0.68, 0.09, 0.79, 0.08, 0.78, 0.01, 0.64, -0.02, 0.44, -0.04, 0.2, -0.04], over: true,
    lines: [[0.66, -0.02, 0.5, -0.05], [0.62, -0.14, 0.46, -0.15]], hold: [0.8, 0.07],
  },
  press: {
    body: [-0.1, 0.15, 0.12, 0.18, 0.36, 0.215, 0.58, 0.2, 0.82, 0.13, 0.95, 0.05, 0.94, -0.03, 0.97, -0.09, 0.91, -0.16, 0.86, -0.21, 0.72, -0.24, 0.62, -0.28, 0.42, -0.245, 0.18, -0.19, -0.1, -0.14],
    thumb: [0.06, 0.08, 0.18, 0.24, 0.32, 0.36, 0.45, 0.37, 0.49, 0.29, 0.4, 0.18, 0.28, 0.06],
    lines: [[0.94, 0.0, 0.76, 0.05, 0.54, 0.065], [0.94, -0.1, 0.74, -0.06, 0.52, -0.04], [0.84, -0.19, 0.68, -0.16, 0.5, -0.135]], hold: [0.5, 0],
  },
}

/**
 * Put a hand on the paper. `flip` -1 has the thumb on the other side. The hand is outlined in the group that is
 * open right now, so a bare arm in the same group runs into it without a line. `fore` is where the forearm points:
 * the wrist bends between the two. Somebody who holds a thing has the thing between fingers and thumb: draw the
 * hand, then the thing, then `thumb`.
 */
export function hand(P: Paper, shape: HandShape, x: number, y: number, angle: number, size: number, flip: number, skin: string, fore = angle): void {
  const h = HANDS[shape], per = P.fine > 1 ? 4 : P.fine ? 3 : 2, ink = P.fine ? 0.85 : 0.72, bend = (fore - angle) * flip
  const put = (p: number[], closed: boolean) => { const w = way().all(p); for (let i = 0; i < w.n; i++) if (w.x[i]! < 0) { const u = w.x[i]! * 2.4, v = w.y[i]! * 0.94, c = Math.cos(bend), s = Math.sin(bend); w.x[i] = u * c - v * s; w.y[i] = u * s + v * c } return P.curve(w.place(x, y, size, size * flip, angle), closed, per) }
  P.dip(skin).bulge(0.75)
  if (h.thumb && !h.over) { const t = put(h.thumb, true); P.outline(t, true, 0, ink).cut(t, shape + 't') }
  const body = put(h.body, true)
  P.outline(body, true, 0, ink).cut(body, shape)
  if (P.fine) for (const l of h.lines) P.stroke(put(l, false), 0.42, 0.5)
  if (h.over) thumb(P, shape, x, y, angle, size, flip, skin)
}
/** The thumb on top of the fingers, or on top of what they hold. A line only where it leaves the hand. */
export function thumb(P: Paper, shape: HandShape, x: number, y: number, angle: number, size: number, flip: number, skin: string): void {
  const h = HANDS[shape]; if (!h.thumb || !h.over) return
  const t = P.curve(way().all(h.thumb).place(x, y, size, size * flip, angle), true, P.fine > 1 ? 4 : P.fine ? 3 : 2), n = t.n, e = way()
  P.dip(skin).bulge(0.75).cut(t, shape + 't')
  for (let i = Math.floor(n * 0.2); i < Math.floor(n * 0.9); i++) e.to(t.x[i]!, t.y[i]!)
  P.stroke(e, P.fine ? 0.5 : 0.42, 1)
}
/** Where a thing goes through the hand, on the paper. */
export function grip(shape: HandShape, x: number, y: number, angle: number, size: number, flip: number): [number, number] {
  const [a, b] = HANDS[shape].hold, c = Math.cos(angle), s = Math.sin(angle), u = a * size, v = b * size * flip
  return [x + u * c - v * s, y + u * s + v * c]
}
