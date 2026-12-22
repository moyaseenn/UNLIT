// What the tower's gull does. A plain function of time: ask it for any second and it says how he stands, so a film can be stepped through picture by picture.
// Nothing runs in a circle: every look, blink and shuffle has its own dice, thrown once for its moment. All of it is taken from films of real gulls (docs/research/real/gull.md):
// the head jumps to a new spot in a tenth of a second and then holds dead still, he blinks while it jumps, he walks one foot after the other, and he never hops.
import { add, clamp, mix, soft, type V3 } from './body'
import { EYE } from './gull-paint'
import { blend, REST, walk, type Perch, type Pose, type Way } from './gull-pose'

export interface Act { pose: Pose; /** which drawing of the eye */ eye: number; /** the wing is off the body: show the side without its shadow */ open: boolean }

/** the same number for the same question, always between 0 and 1 */
export const dice = (n: number, what: number): number => { const s = Math.sin(n * 127.1 + what * 311.7) * 43758.5453; return s - Math.floor(s) }
/** Moments that come every `every` seconds on average, but never evenly. Says which one we're in, when it began and when the next one comes. */
export function moment(t: number, every: number, what: number): { n: number; from: number; to: number } {
  const start = (n: number) => (n + dice(n, what) * 0.72) * every; let n = Math.floor(t / every); while (start(n) > t) n--; while (start(n + 1) <= t) n++; return { n, from: start(n), to: start(n + 1) }
}
/** how long a jump of the head takes, and a blink */
const JUMP = 0.1, BLINK = 0.1
const jump = (x: number): number => soft(0, JUMP, x)
/** The film slides over the eye and back. x: seconds since the blink began. -1: no blink */
export const blink = (x: number): number => (x < 0 || x > BLINK ? -1 : x < BLINK * 0.3 || x > BLINK * 0.7 ? EYE.film : EYE.filmed)

/** Where he likes to look: how often, turn (less than 0: to us), nod, tilt, and where the head goes for it. */
export interface Look { often: number; look: V3; head: V3 }
const LOOKS: Look[] = [
  { often: 0.32, look: [0, -2, -3], head: [-0.04, -0.03, 0] }, // the bulb
  { often: 0.2, look: [-40, -9, 5], head: [-0.07, -0.05, 0.03] }, // you
  { often: 0.16, look: [3, -11, 3], head: [-0.08, -0.08, 0] }, // enough for today
  { often: 0.14, look: [-14, -27, 0], head: [0, -0.08, 0.01] }, // what is glowing down there
  { often: 0.1, look: [-118, -7, 2], head: [-0.1, -0.03, 0.03] }, // behind him
  { often: 0.08, look: [-16, 8, -17], head: [-0.06, -0.01, 0.01] }, // the sky, with one eye
]
/** What the head does at second t, from a list of looks: which one it left, which one it went to, how far it is, and whether he blinks on the way (nearly always) */
export function glance(t: number, looks: Look[], every: number, seed: number): { look: V3; head: V3; eye: number } {
  const choose = (n: number): Look => { let x = dice(n, 3 + seed) * 0.999; for (const l of looks) { if (x < l.often) return l; x -= l.often } return looks[0]! }
  const l = moment(t, every, 1 + seed), a = choose(l.n - 1), b = choose(l.n), x = t - l.from, k = jump(x), far = Math.abs(a.look[0] - b.look[0]) + Math.abs(a.look[1] - b.look[1]) > 6
  const film = far && dice(l.n, 4 + seed) < 0.85 ? blink(x - 0.02) : -1, extra = blink(t - moment(t, 5.7, 2 + seed).from)
  return { look: a.look.map((q, i) => mix(q, b.look[i]!, k)) as V3, head: a.head.map((q, i) => mix(q, b.head[i]!, k)) as V3, eye: Math.max(film, extra) }
}

/** asleep: feathers up, belly on the bar, the head turned right round and the beak in the feathers of his back */
export const asleep = (t: number): Pose => { const breath = 0.5 + 0.5 * Math.sin(t * 1.9 + 0.4 * Math.sin(t * 0.31)); return { ...REST, high: -0.23 + 0.007 * breath, lean: 4, flat: 0.32, puff: 0.7 + 0.12 * breath, breath, head: [-0.43, -0.36 + 0.008 * breath, 0.05], look: [-176, -26, 6], feet: [{ ...REST.feet[0], along: 0.09 }, { ...REST.feet[1], along: -0.05 }] } }
/** how he shakes himself, r seconds after it began: feathers up, then a shiver from the head to the tail, and all smooth again */
export const SHAKE = 1.45
export function shake(p: Pose, r: number): Pose {
  if (r <= 0 || r >= SHAKE) return p
  const up = soft(0, 0.22, r) * soft(SHAKE, SHAKE - 0.22, r), part = (from: number, to: number): number => soft(from, from + 0.12, r) * soft(to, to - 0.18, r), wild = Math.sin(r * 74)
  return { ...p, puff: p.puff + up, high: p.high + 0.03 * up, loose: 0.1 * up + 0.05 * part(0.35, 1.05) * (0.5 + 0.5 * Math.sin(r * 58)), yaw: 4 * part(0.35, 1.05) * wild, roll: p.roll + 5 * part(0.35, 1.05) * Math.sin(r * 74 + 1), head: add(p.head, [-0.04 * up, 0.01 * up, 0]), look: [p.look[0] * (1 - up) + 9 * part(0.15, 0.7) * wild, mix(p.look[1], -16, up), mix(p.look[2], 15 * Math.sin(r * 66) * part(0.15, 0.7), up)], tail: p.tail + 11 * part(0.85, SHAKE) * Math.sin(r * 80), fan: 0.5 * part(0.85, SHAKE) }
}

/** Loud words. The first one: he freezes, long neck, and stares at the bulb. Another one soon after: that's enough, he walks away. */
const LOUD = 0.9, SLOW = 0.18, STARE = 1.35, SOON = 5
const AWAY = { off: 0.3, steps: 6, pace: 3.3, stride: 0.26, sulk: 3.4, home: 2.7 }, GONE = AWAY.off + AWAY.steps / AWAY.pace, BACK = GONE + AWAY.sulk, LEFT = BACK + AWAY.steps / AWAY.home
/** three small steps to turn round, three along the bar */
const leave: Way = u => (u < 3 ? [0, 0, 60 * u] : [-AWAY.stride * (u - 3), 0, 180]), comeBack: Way = u => (u < 3 ? [-AWAY.stride * 3, 0, 180 + 60 * u] : [-AWAY.stride * (6 - u), 0, 360])
/** what the words did to him: when he began to stare, and when he left */
function upset(t: number, words: [number, number][], from: number): { stare: number; left: number } {
  let stare = -99, left = -99; for (const [at, loud] of words) { if (at > t || at < from || loud < LOUD || at < left + LEFT) continue; if (at - stare < SOON && at - stare > 0.35) { left = at; stare = -99 } else stare = at } return { stare, left }
}

/** t: seconds. awake: for how many seconds the light has been on, less than 0 = dark. words: [when, how loud]. */
export function act(t: number, awake: number, words: [number, number][], bar: Perch): Act {
  void bar; if (awake < 0) return { pose: asleep(t), eye: EYE.shut, open: false }
  const { stare, left } = upset(t, words, t - awake + 1.2), g = glance(t, LOOKS, 2.6, 0), m = moment(t, 7.3, 5), way = (n: number): number => (dice(n, 6) - 0.5) * 2, lean = mix(way(m.n - 1), way(m.n), soft(0, 0.7, t - m.from)), breath = 0.5 + 0.5 * Math.sin(t * 2.6 + 0.8 * Math.sin(t * 0.37))
  let p: Pose = { ...REST, along: 0.03 * lean, high: -0.012 * Math.abs(lean), roll: 4 * lean, breath, head: g.head, look: g.look }, eye = g.eye < 0 ? EYE.open : g.eye
  // once in a while he shakes his feathers out, and always after waking up
  const r = t - (awake < 9 ? t - awake + 1.7 : moment(t, 31, 7).from); if (r > 0 && r < SHAKE) { p = shake(p, r); if (r > 0.2 && r < 1) eye = EYE.shut }

  const s = t - stare - SLOW, w = t - left - SLOW
  if (s > 0 && s < STARE + 2.2 && w > LEFT) {
    // Long neck, flat feathers, round eyes at the bulb. Then slowly down again, and a long look at you: did you hear that?
    const up = soft(0, 0.12, s) * soft(STARE + 0.5, STARE, s), us = jump(s - STARE - 0.35), hold = soft(STARE + 2.2, STARE + 2.05, s)
    p = { ...p, high: p.high + 0.035 * up, puff: 0, head: [mix(p.head[0], mix(0.02, -0.07, us), hold), mix(p.head[1], mix(0.07 * up - 0.03, -0.05, us), hold), mix(p.head[2], 0.03 * us, hold)], look: [mix(p.look[0], mix(-6, -42, us), hold), mix(p.look[1], mix(2, -9, us), hold), mix(p.look[2], 5 * us, hold)] }; eye = Math.max(blink(s - 0.02), blink(s - STARE - 0.37)); if (eye < 0) eye = s < STARE ? EYE.wide : s > STARE + 1.1 && s < STARE + 1.9 ? EYE.doze : EYE.open
  }
  if (w > 0 && w < LEFT) {
    // He turns his back on it, walks off, fluffs himself up and sulks. One look over his shoulder: still there? Then he comes home, because it's warm there
    const away = w < BACK, u = away ? (w - AWAY.off) * AWAY.pace : (w - BACK) * AWAY.home, sulk = soft(GONE, GONE + 0.4, w) * soft(BACK + 0.2, BACK - 0.2, w), peek = jump(w - GONE - 1.5) * (1 - jump(w - GONE - 2.5)), flinch = soft(0, 0.06, w) * soft(0.4, 0.15, w)
    p = walk({ ...p, along: 0, roll: 0, high: -0.06 * flinch - 0.03 * sulk, puff: 0.45 * sulk, flat: 0.25 * flinch, lean: 3 - 2 * sulk, head: [-0.03 - 0.05 * flinch - 0.07 * sulk, 0.01 - 0.1 * flinch - 0.07 * sulk, 0], look: [away ? (w < 0.12 ? 0 : 14 * soft(0.1, 0.2, w) * soft(GONE, GONE - 0.3, w)) + 142 * peek : -12, mix(-4, -9, sulk) + 3 * peek, 0] }, away ? leave : comeBack, AWAY.steps, u)
    eye = Math.max(blink(w - 0.02), blink(w - GONE - 1.52), blink(w - GONE - 2.52)); if (eye < 0) eye = w < 0.5 ? EYE.wide : sulk > 0.6 && peek < 0.5 ? EYE.doze : EYE.open
  }
  // waking up: the light is on. First the beak comes out of the feathers, then the head swings round, and he can't believe it
  if (awake < 1.6) {
    const z = asleep(t), out: Pose = { ...z, high: -0.15, puff: 0.5, head: [-0.3, 0.02, 0.06], look: [-158, -6, 4] }, squint: Pose = { ...p, look: [-14, -13, 4], head: [-0.09, -0.07, 0.02], puff: 0.25 * soft(1.6, 1.1, awake), high: -0.05 * soft(1.6, 0.8, awake) }
    p = blend(blend(z, out, soft(0.3, 0.55, awake)), blend(squint, p, soft(1.3, 1.6, awake)), soft(0.62, 0.86, awake)); eye = awake < 0.7 ? EYE.shut : awake < 1.35 ? EYE.doze : eye
  }
  return { pose: p, eye, open: p.loose > 0.13 || clamp(p.wings[0].open) > 0 }
}
