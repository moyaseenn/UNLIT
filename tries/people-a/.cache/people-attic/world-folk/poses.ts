/**
 * What people do with themselves. A pose only says where hands, hips, head and face would like to
 * be right now; springs in moves.ts take them there. Hands are given from their own shoulder in
 * arm lengths: outwards, up, to the front. Directions are for the left arm, the right one mirrors them.
 *
 * Two rules from every good drawing: the weight is on one leg, so hips and shoulders tilt against
 * each other, and the whole body does the gesture, not just the hand. And nobody in this town stands
 * there with empty arms hanging down, so every thing has a place where it is carried, something to
 * do with it, and an idea of what the free hand does meanwhile.
 */
import type { Actor } from './moves'
import type { V3 } from './skin'

/** How the fingers close: thumb, three fingers, how far apart. */
export const GRIP = {
  rest: [0.25, 0.32, 0.38, 0.45, 0.25], open: [0, 0.04, 0.04, 0.10, 0.85], offer: [0.05, 0.16, 0.20, 0.26, 0.5], flat: [0.15, 0.06, 0.06, 0.08, 0.12],
  fist: [0.75, 0.92, 0.96, 1.0, 0], point: [0.65, 0.0, 0.92, 1.0, 0], pinch: [0.55, 0.52, 0.86, 0.95, 0], stick: [0.72, 0.84, 0.90, 0.95, 0.03], hug: [0.2, 0.30, 0.34, 0.40, 0.3], curl: [0.2, 0.85, 0.9, 0.95, 0.1], box: [0.40, 0.58, 0.60, 0.64, 0.10],
} as const
export type Grip = keyof typeof GRIP

/** How something is carried and what is done with it. */
export interface Thing {
  /** out, up, front; fingers; palm; elbow; fingers' shape */
  at: V3; fingers: V3; palm: V3; elbow: V3; grip: Grip
  /** where its middle is (metres up through the fist, out of the palm) and how big it is, so it stays off faces */
  big: V3
  /** it has to stay level, so nobody waves or points with it */
  level?: boolean
  /** busy with it */
  work?: (a: Actor, i: 0 | 1, t: number) => void
}
const UPRIGHT = { fingers: [-0.1, 0.10, 0.95] as V3, palm: [-1, 0.05, 0.1] as V3, elbow: [0.9, -0.9, -0.2] as V3, grip: 'stick' as Grip, big: [0.08, 0, 0.09] as V3 }
const TRAY = { fingers: [-0.90, 0.05, 0.25] as V3, palm: [0, 1, -0.05] as V3, elbow: [0.9, -0.8, -0.1] as V3, grip: 'offer' as Grip, level: true }
export const THINGS: Record<string, Thing> = {
  radio: { ...UPRIGHT, at: [0.20, -0.14, 0.72], fingers: [-0.45, 0.10, 0.85], palm: [-0.90, 0.05, -0.35], grip: 'box', big: [0.04, 0.01, 0.12], work: (a, i, t) => { a.hand(i, -0.06, 0.14 + 0.02 * Math.sin(t * 2.1), 0.68, 'box', [-0.62, 0.22, 0.55], [-0.70, 0.1, -0.70]); a.head(0.04, 0, 0.16); a.jut(0, 0, 0.12); a.lids(0.7) } },
  book: { at: [-0.12, -0.47, 0.50], fingers: [-0.30, 0.30, 0.90], palm: [-0.25, 0.75, -0.65], elbow: [0.35, -1, -0.3], grip: 'offer', level: true, big: [0, 0.04, 0.10] },
  pencil: { at: [-0.20, -0.38, 0.52], fingers: [-0.65, -0.25, 0.55], palm: [0.2, -0.75, -0.6], elbow: [0.35, -1, -0.3], grip: 'pinch', big: [0.02, 0, 0.06], work: (a, i, t) => { const s = Math.floor(t * 0.8) % 4, w = s === 3 ? 0 : 1; a.hand(i, -0.24 + 0.05 * ((t * 0.8) % 1) * w, -0.40 + 0.012 * Math.sin(t * 23) * w, 0.52, 'pinch', [-0.65, -0.25, 0.55], [0.2, -0.75, -0.6], [0.35, -1, -0.3]) } },
  bowl: { ...TRAY, at: [-0.02, -0.36, 0.74], big: [0, 0.09, 0.14] },
  spoon: { ...UPRIGHT, at: [-0.10, 0.05, 0.66], fingers: [-0.85, -0.10, 0.25], palm: [-0.15, -0.35, -0.8], elbow: [1, -0.15, -0.1], big: [-0.05, 0, 0.05] },
  ladle: { ...UPRIGHT, at: [0.34, -0.10, 0.62], big: [0.16, 0, 0.09] },
  wrench: { ...UPRIGHT, at: [0.34, -0.26, 0.60], big: [0.20, 0, 0.12], work: (a, i, t) => { const s = Math.sin(t * 3.1), k = s > 0 ? s : s * 0.35; a.hand(i, 0.04 + 0.12 * k, -0.42 + 0.18 * k, 0.74, 'stick', [-0.75, 0.05, 0.6], [-0.4, 0.25, -0.8]); a.chest(0.02 + 0.03 * k, 0.05 * k, 0) } },
  hammer: { ...UPRIGHT, at: [0.30, -0.24, 0.60], big: [0.16, 0, 0.09], work: (a, i, t) => { const p = (t * 1.5) % 1, k = p < 0.62 ? Math.sin((p / 0.62) * Math.PI * 0.5) : Math.cos(((p - 0.62) / 0.12) * Math.PI * 0.5) * (p < 0.74 ? 1 : 0); a.hand(i, 0.10, -0.46 + 0.50 * k, 0.72 - 0.10 * k, 'stick', [-0.15, 0.2 + 0.7 * k, 0.95], [-1, 0, 0.1]); a.chest(0.06 - 0.10 * k, 0, 0); a.weight((i ? 1 : -1) * 0.3 * k) } },
  watch: { at: [0.02, 0.06, 0.74], fingers: [-0.62, -0.10, 0.62], palm: [-0.55, -0.55, -0.55], elbow: [0.9, -0.5, -0.1], grip: 'pinch', big: [-0.10, 0.02, 0.07], work: (a, i, t) => { a.hand(i, -0.06, 0.20, 0.72 + 0.01 * Math.sin(t * 6.3), 'pinch', [-0.62, -0.10, 0.62], [-0.55, -0.55, -0.55], [0.9, -0.5, -0.1]); a.gaze(0.35 * (i ? -1 : 1), -0.6); a.brows(0.6, 0) } },
  pinwheel: { ...UPRIGHT, at: [0.52, -0.36, 0.62], big: [0.17, 0.02, 0.13], work: (a, i) => { a.hand(i, 0.20, -0.10, 0.80, 'stick', [-0.3, 0.1, 0.9], [-1, 0.1, -0.2]); a.say(0.07, 1); a.cheeks(0.3); a.jut(0, 0, 0.14); a.head(0.08, 0, 0) } },
  lamp: { at: [0.42, -0.42, 0.66], fingers: [0.05, -0.15, 1], palm: [-0.35, -1, 0], elbow: [0.9, -0.9, -0.3], grip: 'stick', big: [-0.17, 0, 0.16] },
  cane: { at: [0.30, -0.70, 0.42], fingers: [-0.15, -0.35, 0.9], palm: [-0.15, -0.95, -0.35], elbow: [0.9, -0.5, -0.6], grip: 'hug', big: [0, 0, 0.06] },
  basket: { ...TRAY, at: [0.02, -0.40, 0.66], grip: 'hug', big: [0, 0.10, 0.18] },
  mug: { ...UPRIGHT, at: [0.12, -0.22, 0.66], level: true, big: [0.02, 0.03, 0.07], work: (a, i, t) => { const k = Math.max(0, Math.sin(t * 0.9)) ** 0.5; a.hand(i, 0.12 - 0.22 * k, -0.22 + 0.32 * k, 0.66 - 0.02 * k, 'stick', [-0.4, 0.05, 0.9], [-0.9, 0.0, -0.3]); a.head(-0.06 * k, 0, 0); a.lids(1 - 0.5 * k) } },
  brush: { ...UPRIGHT, at: [0.24, -0.12, 0.66], grip: 'pinch', big: [0.10, 0, 0.06], work: (a, i, t) => { a.hand(i, 0.34 + 0.16 * Math.sin(t * 1.9), 0.02 + 0.20 * Math.cos(t * 2.7), 0.80, 'pinch', [-0.2, 0.35, 0.9], [-0.8, -0.4, 0.1]); a.head(0, 0, 0.10 * Math.sin(t * 0.7)) } },
  broom: { ...UPRIGHT, at: [0.12, -0.18, 0.62], big: [-0.3, 0, 0.1], work: (a, i, t) => { const s = Math.sin(t * 2.6); a.hand(i, 0.02 + 0.20 * s, -0.20, 0.60, 'stick', [-0.6, 0.0, 0.7], [-0.7, -0.1, -0.7]); a.twist(0.16 * s); a.weight(0.5 * s) } },
  flower: { ...UPRIGHT, at: [0.10, -0.24, 0.68], grip: 'pinch', big: [0.10, 0, 0.07] },
  letter: { at: [0.02, -0.20, 0.68], fingers: [-0.30, 0.80, 0.50], palm: [-0.30, 0.35, -0.90], elbow: [0.7, -1, -0.2], grip: 'pinch', big: [0, 0.02, 0.08], work: a => { a.head(0.10, 0, 0.08); a.gaze(0, -0.5) } },
  key: { at: [0.14, -0.20, 0.70], fingers: [-0.25, 0.10, 0.9], palm: [-0.7, -0.6, 0], elbow: [0.8, -0.9, -0.2], grip: 'pinch', big: [-0.06, 0, 0.07] },
  bell: { ...UPRIGHT, at: [0.36, 0.02, 0.62], big: [0.05, 0, 0.08], work: (a, i, t) => { const r = Math.max(0, Math.sin(t * 1.1)); a.hand(i, 0.40, 0.10 + 0.04 * Math.sin(t * 17) * r, 0.62 + 0.10 * Math.sin(t * 17) * r, 'stick', [-0.1, 0.10, 0.95], [-1, 0.05, 0.1]) } },
  umbrella: { ...UPRIGHT, at: [0.34, -0.30, 0.46], big: [0, 0, 0.08] },
  lens: { ...UPRIGHT, at: [0.10, -0.02, 0.66], big: [0.10, 0, 0.07], work: (a, i, t) => { a.hand(i, 0.10 + 0.06 * Math.sin(t * 0.9), 0.02, 0.72, 'pinch', [-0.45, 0.3, 0.7], [-0.7, 0.1, -0.5]); a.chest(0.12, 0.10 * Math.sin(t * 0.9), 0); a.jut(0, 0, 0.2) } },
  tape: { at: [0.10, -0.30, 0.72], fingers: [-0.5, 0.05, 0.8], palm: [-0.6, -0.5, -0.5], elbow: [0.9, -0.8, -0.2], grip: 'fist', big: [0, 0.02, 0.06] },
  plates: { ...TRAY, at: [0, -0.34, 0.72], big: [0, 0.10, 0.14] },
  jar: { at: [0.02, -0.26, 0.70], fingers: [-0.8, 0.1, 0.5], palm: [-0.35, 0.25, -0.9], elbow: [0.9, -0.8, -0.1], grip: 'hug', level: true, big: [0, 0.06, 0.09] },
  scissors: { ...UPRIGHT, at: [0.20, -0.16, 0.68], grip: 'pinch', big: [0.08, 0, 0.07] },
  fan: { ...UPRIGHT, at: [0.16, -0.10, 0.62], grip: 'pinch', big: [0.10, 0, 0.10], work: (a, i, t) => a.hand(i, 0.14, -0.04 + 0.03 * Math.sin(t * 7), 0.60, 'pinch', [-0.55, 0.45 + 0.2 * Math.sin(t * 7), 0.55], [-0.5, 0.1, -0.85]) },
}

/** Where a hand goes when it has nothing to hold. */
export type Rest = 'hip' | 'belly' | 'lapel' | 'pocket'

/** A hand at rest: carrying what it carries, or somewhere on the body. */
function hold(a: Actor, i: 0 | 1): void {
  const name = a.things[i], T = name ? THINGS[name] : undefined
  if (name === 'spoon' && a.things[1 - i] === 'bowl') { stir(a, i, 0.3); return }
  if (T) { a.hand(i, ...T.at, T.grip, T.fingers, T.palm, T.elbow); return }
  switch (a.rests[i]) {
    case 'hip': a.lay(i, 1.32, a.belt, [-0.55, -0.60, 0.35], 'flat', [1, 0, -0.35]); break
    case 'belly': a.lay(i, 0.55, a.belt + a.armLong * 0.16, [-1, 0.05, 0.1], 'flat', [1, -0.35, -0.2]); break
    case 'lapel': a.lay(i, 0.42, a.belt + a.armLong * 0.62, [-0.55, 0.85, 0], 'hug', [0.8, -0.9, -0.2]); break
    case 'pocket': a.lay(i, 0.85, a.belt - a.armLong * 0.12, [-0.25, -1, 0.1], 'rest', [0.9, -0.3, -0.6]); break
  }
}
const both = (a: Actor): void => { for (const i of [0, 1] as const) hold(a, i) }
/** The spoon goes round in the bowl, wherever the bowl is. */
function stir(a: Actor, i: 0 | 1, busy: number): void {
  const b = a.fist((1 - i) as 0 | 1), w = a.t * 5.2 + 0.7 * Math.sin(a.t * 1.3), k = a.d.hand, q = i ? -1 : 1, r = 0.045 * busy, y: V3 = [-0.92 * q, -0.16, 0.36], z: V3 = [-0.36 * q, -0.10, -0.92]
  a.put(i, [b.o[0] + q * 0.01 + r * Math.cos(w) - y[0] * 0.062 * k - z[0] * 0.034 * k, b.o[1] + 0.262, b.o[2] + r * Math.sin(w) - y[2] * 0.062 * k - z[2] * 0.034 * k], 'stick', y, z, [1, -0.05, -0.1])
}
/** The hand people wave and point with: the one with nothing in it, or whatever isn't level. */
const free = (a: Actor, towards = 0): 0 | 1 => {
  const ok = (i: 0 | 1): boolean => !(a.things[i] && THINGS[a.things[i]!]?.level), want: 0 | 1 = towards > 0.1 ? 0 : towards < -0.1 ? 1 : a.things[1] && !a.things[0] ? 0 : 1
  return ok(want) ? want : ((1 - want) as 0 | 1)
}
/** Up and gone again: 0 at the start, 1 in the middle. */
const arc = (u: number, k = 1): number => Math.sin(Math.PI * Math.min(1, u * k))

/** One gesture while talking. Each lasts as long as a thought. b is how much of it there is just now. */
const SAYING: ((a: Actor, i: 0 | 1, b: number, q: number) => void)[] = [
  (a, i, b, q) => { a.hand(i, 0.34, -0.34 + 0.08 * b, 0.70, 'offer', [0.25, 0.15, 0.95], [-0.25, 1, -0.2]); a.weight(q * 0.7); a.head(0.02, 0, -0.10 * q) }, // here you are
  (a, i, b, q) => { a.hand(i, 0.22, -0.02 + 0.10 * b, 0.68, 'point', [-0.10, 0.95, 0.35], [-0.6, 0.1, 0.8]); a.weight(-q * 0.6); a.brows(0.8 * b, 0); a.head(-0.04, 0.10 * q, 0.10 * q); a.jut(0, 0, 0.14 * b) }, // one thing, mind you
  (a, i, b, q) => { a.hand(i, 0.62, -0.12 + 0.05 * b, 0.62, 'open', [0.45, 0.35, 0.8], [-0.55, 0.55, 0.45]); a.weight(-q * 0.8); a.chest(-0.07 * b, 0, 0); a.brows(0.7, -0.06); a.head(-0.05, 0, 0.08 * q) }, // this big
  (a, i, _, q) => { a.hand(i, -0.30, -0.30, 0.46, 'flat', [-0.9, 0.25, 0.1], [-0.1, 0.1, -1], [0.8, -0.8, -0.1]); a.weight(q * 0.8); a.head(0.06, 0.08 * q, -0.14 * q) }, // me? me
  (a, i, b, q) => { a.hand(i, 0.22 + 0.16 * b, -0.30, 0.78, 'flat', [-0.15, 0.10, 1], [-1, 0.15, 0]); a.weight(-q * 0.5); a.chest(0.05, 0.14 * q * b, 0); a.head(0.06 * b, 0, 0.06 * q) }, // first this, then that
  (a, i, _, q) => { hold(a, i); a.weight(q); a.head(-0.05, 0.16 * q, 0.14 * q); a.brows(-0.2, 0.10); a.jut(0, 0, -0.06); a.gaze(0.3 * q, 0.4) }, // hm
]

/** Small things that happen while nobody is looking. u runs from 0 to 1. */
const MOMENTS: ((a: Actor, u: number) => void)[] = [
  (a, u) => { for (const i of [0, 1] as const) if (a.use(i, a.t)) a.head(0.04 * arc(u), 0, 0) }, // busy with what they hold
  (a, u) => { a.gaze(0.9, 0.05); a.head(0, 0.5 * arc(u, 1.2), 0.06); a.chest(0, 0.12 * arc(u), 0) },
  (a, u) => { a.gaze(-0.9, 0.0); a.head(0, -0.5 * arc(u, 1.2), -0.06); a.chest(0, -0.12 * arc(u), 0) },
  (a, u) => { for (const i of [0, 1] as const) if (a.use(i, a.t)) a.jut(0, 0, 0.05 * arc(u)) },
  (a, u) => { const k = arc(u); a.shrug(0.16 * k); a.chest(-0.08 * k, 0, 0); a.lids(u > 0.5 ? 0.35 : 0.8) }, // a deep breath
  (a, u) => { a.head(0.12 * arc(u), 0, 0); a.gaze(0, -0.7) }, // is that shoe untied
  (a, u) => { const s = Math.max(0, Math.sin(u * Math.PI * 3)); a.hips(0, 0.02 * s, 0); a.plant({ heel: 0.5 * s }); a.head(-0.04 * s, 0, 0) }, // up on the toes and down
]

export type Pose = 'idle' | 'talk' | 'point' | 'wave' | 'cheer' | 'work' | 'asleep' | 'sit' | 'walk' | 'cold' | 'think' | 'dance' | 'startle' | 'carry' | 'lean' | 'beckon'

/** Every pose, called once a frame. t is the person's own time, u the seconds since the pose began. */
export const POSES: Record<Pose, (a: Actor, t: number, u: number) => void> = {
  idle: (a, t) => { both(a); a.weight(a.shift); a.head(0, 0, 0.03 * Math.sin(t * 0.6)); const m = a.moment; if (m) MOMENTS[m.k % MOMENTS.length]!(a, m.u) },
  walk: a => both(a),
  talk: (a, t) => {
    both(a); const i = free(a), g = a.gesture, q = i ? -1 : 1, b = arc(g.u, 1.5)
    a.chest(0.09, 0.05 * Math.sin(t * 0.9), 0); a.jut(0, 0, 0.10); a.plant({ wide: 1.12, ahead: 0.3 * q }); a.head(0.055 * Math.sin(t * 4.3) * (0.4 + a.voice), 0, 0.04 * Math.sin(t * 1.7)); a.cheeks(0.10); a.smile(0.4)
    SAYING[g.k % SAYING.length]!(a, i, b, q)
  },
  point: (a, t) => { // a line from the far foot through the body into the finger
    both(a); const way = a.aim, i = free(a, way[0]), q = i ? -1 : 1, to = way[0] < 0 ? -1 : 1, k = 0.97 + 0.03 * Math.sin(t * 5)
    a.weight(-to * 0.85); a.plant({ wide: 1.35, heel: 0.35 }); a.chest(0, q === to ? -0.22 * to : 0.55 * to, -0.10 * to); a.head(-0.03, 0.10 * to, -0.08 * to); a.jut(0.12 * to, 0, 0.08); a.brows(0.7, -0.06); a.cheeks(0.25); a.smile(0.8)
    if (a.things[i]) a.hand(i, way[0] * q * k, way[1] * k, way[2] * k, 'stick', [0, 0, 1], [0, 0, 1]); else a.put(i, [q * a.d.shoulder[0] + way[0] * a.armLong * k, a.d.shoulder[1] + way[1] * a.armLong * k, a.d.shoulder[2] + way[2] * a.armLong * k], 'point', way, [-0.35 * q, -0.85, 0.1], [0.8, -0.7, -0.3])
    if (Math.sin(t * 0.9) > 0.1) { a.gaze(to * 0.8, way[1] * 0.5); a.head(0, to * 0.32, 0) } else a.say(0.14, 0) // there, look. And you?
  },
  beckon: (a, t) => { // come, come: the whole body bows and calls
    both(a); const i = free(a), q = i ? -1 : 1, c = (t * 1.35) % 1, k = c < 0.45 ? c / 0.45 : 1 - (c - 0.45) / 0.55, e = k * k * (3 - 2 * k)
    a.hand(i, 0.36 - 0.10 * e, -0.02 + 0.28 * e, 0.80 - 0.26 * e, e > 0.5 ? 'hug' : 'open', [-0.10, 0.35 + 0.65 * e, 0.95 - 1.15 * e], [-0.15, 0.95 - 0.75 * e, -0.10 - 0.9 * e], [0.7, -1, -0.1])
    a.weight(q * 0.7); a.plant({ wide: 1.1, ahead: 0.8 * q, heel: 0.3 }); a.hips(0, 0, -0.03); a.chest(0.17 - 0.07 * e, 0.16 * q, 0); a.head(-0.10 + 0.06 * e, 0, -0.16 * q); a.jut(0, 0, 0.16); a.brows(0.9, -0.1); a.cheeks(0.35); a.smile(1); a.say(0.16 * e, 0)
  },
  wave: (a, t) => { // the whole side goes up with the arm
    both(a); const i = free(a), w = Math.sin(t * 8.6), v = Math.sin(t * 8.6 - 0.9), q = i ? -1 : 1
    a.hand(i, 0.50 + 0.15 * w, 0.80 + 0.03 * Math.cos(t * 17), 0.26, 'open', [0.42 * v, 1, 0.05], [-0.10, 0.1, 1], [1, -0.6, 0.1])
    a.weight(-q, 1.15); a.plant({ wide: 1.15, heel: 0.45 }); a.hips(0, 0.006 * w, 0); a.chest(-0.03, 0.10 * q, 0.03 * w); a.head(-0.04, 0, -0.10 * q + 0.03 * w); a.jut(0, 0.05, 0.05); a.brows(1, -0.1); a.cheeks(0.45); a.smile(1); a.say(0.18 + 0.08 * Math.max(0, Math.sin(t * 2.1)), 0)
  },
  cheer: (a, t) => { // down, up, and everything flies
    const c = (t * 1.12) % 1, n = Math.floor(t * 1.12) % 2 ? 1 : -1, fly = c > 0.30 && c < 0.74, k = fly ? arc((c - 0.30) / 0.44) : 0, dip = c <= 0.30 ? arc(c / 0.30) : c >= 0.74 ? arc((c - 0.74) / 0.26) * 0.7 : 0, up = fly ? 1 : 0.62 - 0.50 * dip
    both(a); for (const i of [0, 1] as const) { if (a.things[i] && THINGS[a.things[i]!]?.level) a.hand(i, 0.30, 0.16 + 0.16 * k - 0.1 * dip, 0.66, 'open', [0, 1, 0], [0, 0, 1]); else a.hand(i, 0.52 + 0.06 * Math.sin(t * 9 + i), 0.86 * up, 0.12 + 0.26 * (1 - up), fly ? 'open' : 'fist', [0.25, 1, 0.05], [-0.2, 0, 1], [1, -0.3, 0]) }
    a.jumpTo(a.legLong * 0.44 * k); a.hips(0, -a.legLong * 0.24 * dip, -0.03 * dip); a.plant({ wide: 1.25, toes: 0.15 }); a.chest(-0.12 * k + 0.20 * dip, 0, 0.12 * n * k); a.head(-0.14 * k + 0.02, 0, 0.12 * n * (0.4 + k)); a.jut(0, 0.10 * k, 0); a.brows(1.3, -0.1); a.cheeks(0.85); a.smile(1); a.say(0.46, 0)
  },
  work: (a, t) => {
    both(a); let busy = false, q = 1
    for (const i of [0, 1] as const) if (a.things[i] === 'spoon' && a.things[1 - i] === 'bowl') { stir(a, i, 1); busy = true; q = i ? 1 : -1 } else if (a.use(i, t)) { busy = true; q = i ? 1 : -1 }
    if (!busy) { const w = t * 2.8; for (const i of [0, 1] as const) if (!a.things[i]) a.hand(i, -0.16 + 0.07 * Math.sin(w + i * 2.2), -0.42 + 0.05 * Math.cos(w * 1.3 + i), 0.72, 'pinch', [-0.65, -0.15, 0.7], [-0.3, -0.7, -0.5]) }
    a.weight(q * (0.75 + 0.2 * Math.sin(t * 0.4))); a.plant({ wide: 1.15, ahead: -0.4 * q }); a.hips(0, 0, -0.02); a.chest(0.13 + 0.015 * Math.sin(t * 2.8), 0, 0); a.jut(0, -0.02, 0.18); a.head(0.10, 0.05 * Math.sin(t * 0.8), 0.10 * q + 0.05 * Math.sin(t * 0.6)); a.brows(-0.2, 0.08)
    if (a.moment && a.moment.k % 3 === 0) { a.head(-0.12, 0, 0); a.jut(0, 0, -0.1) } else a.gaze(0.1 * Math.sin(t * 1.1), -0.55) // looks up now and then
  },
  cold: (a, t) => { // small, shoulders up to the ears, knees together, from one foot to the other
    const sh = Math.sin(t * 34) * (0.6 + 0.4 * Math.sin(t * 2.3)), rub = Math.sin(t * 7.3), hop = Math.sin(t * 2.7)
    for (const i of [0, 1] as const) {
      const T = a.things[i] ? THINGS[a.things[i]!] : undefined
      if (T) a.hand(i, T.at[0] * 0.62, T.at[1] * 0.9 - 0.06, T.at[2] * 0.82, T.grip, T.fingers, T.palm, T.elbow); else a.lay(i, i ? 0.62 : 0.52, a.belt + a.armLong * (i ? 0.52 : 0.40) + 0.022 * rub * (i ? 1 : -1), [-1, 0.30, 0], 'hug', [0.75, -1, 0.1], 0.03) // hugging themselves
    }
    a.weight(0.55 * Math.sign(hop) * Math.min(1, Math.abs(hop) * 3)); a.plant({ wide: 0.72, toes: -0.42, heel: 0.5 }); a.shrug(0.26 + 0.016 * sh); a.hips(0.004 * sh, -a.legLong * 0.06, -0.02); a.chest(0.20 + 0.010 * sh, 0.012 * sh, 0); a.head(-0.04, 0, 0.016 * sh); a.jut(0, -0.16, 0.06); a.brows(0.9, -0.42); a.lids(0.66); a.smile(-1); a.say(0.03 + 0.05 * Math.max(0, sh), 0)
  },
  think: (a, t) => {
    both(a); const i = free(a), o = (1 - i) as 0 | 1, q = i ? -1 : 1, tap = Math.sin(t * 6) > 0.55 && Math.sin(t * 0.8) > 0 ? 0.35 : 0
    if (a.things[i]) a.hand(i, 0.10, 0.06, 0.62, 'curl', [-0.4, 0.8, 0.1], [-0.4, 0.1, -0.9]); else a.chin(i)
    if (!a.things[o]) a.lay(o, 0.30, a.belt + a.armLong * 0.30, [-1, 0.05, 0.1], 'hug', [1, -0.5, -0.1], 0.05)
    a.weight(-q, 1.1); a.plant({ wide: 1.1, heel: tap }); a.chest(-0.07, 0.10 * q, 0); a.head(-0.05 + 0.03 * Math.sin(t * 0.7), 0.14 * q, -0.16 * q); a.jut(0, 0, -0.05); a.gaze(0.55 * Math.sin(t * 0.5), 0.8); a.brows(0.7, 0.12); a.smile(-0.45, 0.12)
  },
  dance: (a, t) => {
    const w = t * 4.6, g = Math.sin(w), b = Math.abs(Math.cos(w)), l = Math.sin(w - 0.7)
    both(a); for (const i of [0, 1] as const) { const T = a.things[i] ? THINGS[a.things[i]!] : undefined, s = i ? -l : l; if (T?.level) a.hand(i, T.at[0] + 0.14 * g, T.at[1] + 0.10 * b, T.at[2], T.grip, T.fingers, T.palm, T.elbow); else a.hand(i, 0.54 - 0.08 * s, 0.24 + 0.48 * s, 0.32, 'open', [0.30 - 0.2 * s, 0.75 + 0.5 * s, 0.35], [-0.2, 0.1, 1], [1, -0.4, 0]) }
    a.weight(g * 0.95, 1.2); a.hips(0, a.legLong * (-0.10 + 0.12 * b), 0); a.chest(-0.03, 0.20 * l, 0); a.head(-0.05, 0, 0.12 * l); a.jut(0.12 * l, 0, 0); a.steps(g); a.cheeks(0.9); a.smile(1); a.brows(0.7, -0.1); a.say(0.18 + 0.14 * b, 0)
  },
  startle: (a, t, u) => { // back on one leg, everything else away from it
    const k = Math.exp(-u * 1.6), sh = Math.sin(t * 38) * 0.010 * (0.4 + k); both(a)
    for (const i of [0, 1] as const) { const level = a.things[i] && THINGS[a.things[i]!]?.level; a.hand(i, 0.48, (level ? 0.0 : 0.22) + 0.16 * k + sh, 0.48, 'open', [0.25, 0.95, 0.15], [-0.15, 0.1, 1], [1, -0.7, -0.2]) }
    a.jumpTo(a.legLong * 0.4 * Math.max(0, Math.sin(Math.min(1, u / 0.34) * Math.PI))); a.weight(-0.7); a.hips(0, -a.legLong * 0.08, -0.06 - 0.04 * k); a.shrug(0.26); a.chest(-0.16 - 0.10 * k, 0, sh * 2); a.head(0.05, 0, sh * 2); a.jut(0, 0.05, -0.18); a.plant({ wide: 1.25, ahead: 0.7, heel: 0.7 }); a.brows(1.9, -0.22); a.lids(1.14); a.smile(-0.2); a.say(0.36 + 0.16 * k, 0.8)
  },
  carry: (a, t) => { both(a); a.weight(0.5 * a.shift); a.chest(-0.12, 0, 0); a.hips(0, -a.legLong * 0.03, 0.03); a.head(0.06, 0, 0.05 * Math.sin(t)); a.plant({ wide: 1.25, toes: 0.12 }) },
  lean: (a, t) => { // all the weight on one leg, the other foot crossed over
    both(a); const i = free(a), q = i ? -1 : 1; if (!a.things[i]) a.lay(i, 1.32, a.belt, [-0.55, -0.60, 0.35], 'flat', [1, 0, -0.35])
    a.weight(q, 1.1); a.chest(-0.05, 0, 0); a.head(0, 0, 0.04 * q); a.cross(i); a.lids(0.72); a.gaze(0.4 * Math.sin(t * 0.31), 0); a.smile(0.7, 0.08)
  },
  sit: (a, t) => { a.seat(); both(a); for (const i of [0, 1] as const) if (!a.things[i]) rest(a, i); a.weight(0.4 * a.shift); a.chest(0.05, 0, 0.02 * Math.sin(t * 0.8)); a.jut(0, 0, 0.08); const m = a.moment; if (m) MOMENTS[1 + (m.k % 4)]!(a, m.u) },
  asleep: (a, t) => { // sitting, the head fallen to one side
    const b = Math.sin(t * 1.15), nod = Math.max(0, Math.sin(t * 0.19)) ** 8
    a.seat(); both(a); for (const i of [0, 1] as const) if (!a.things[i]) rest(a, i)
    a.chest(0.05 + 0.03 * b, 0, -0.08); a.shrug(0.04 * b); a.head(0.10 + 0.04 * b - 0.10 * nod, 0, -0.34 + 0.12 * nod); a.jut(0.10, -0.05, 0); a.lids(0); a.smile(0.3); a.brows(0.2, -0.10); a.say(0.05 + 0.06 * Math.max(0, b), 0.9)
  },
}
/** An empty hand of somebody who sits: on the knee, or folded on a belly that hides the knees. */
function rest(a: Actor, i: 0 | 1): void { if (a.d.shape[2]!.f < 0.22) a.knee(i); else a.lay(i, i ? 0.34 : 0.46, a.belt + a.armLong * (i ? 0.22 : 0.10), [-1, 0, 0], 'hug', [0.9, -0.7, 0], 0.035) }
