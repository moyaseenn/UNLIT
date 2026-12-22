// What the sleeping cat does: she breathes, once in just under three seconds, all of it in her flank. An ear turns to a sound before she even wakes up, the tip of the tail twitches, and if it gets loud twice she looks at you.
// A plain function of time, like the gull's, so any moment can be looked at.
import { add, chain, grow, shift, soft, turn, type Bone, type V3 } from '../flesh'
import { dice, moment } from '../gull/acts'
import { EYES } from './paper'
import { B, BONES, EAR, HEAD, LIES, rows, TAIL } from './shape'

/** one breath, seconds: in, out, and a short rest */
const BREATH = 2.9
const about = (at: V3, ...how: Bone[]): Bone => chain(shift(at), ...how, shift([-at[0], -at[1], -at[2]]))
const bump = (from: number, to: number, x: number): number => (x <= from || x >= to ? 0 : Math.sin(((x - from) / (to - from)) * Math.PI))
/** a quick flick: there in two or three pictures, back a little slower */
const flick = (x: number): number => (x < 0 ? 0 : soft(0, 0.05, x) * soft(0.24, 0.08, x))

/** t: seconds. words: when it got loud. Gives every bone from the resting shape into her own metres on the shelf, and which face she makes */
export function sleeping(t: number, words: number[]): { bones: Bone[]; face: number } {
  const u = (t / BREATH) % 1, breath = u < 0.4 ? soft(0, 0.4, u) : soft(0.86, 0.4, u), out: Bone[] = Array.from({ length: BONES })
  const last = words.filter(w => w <= t).pop() ?? -99, before = words.filter(w => w < last - 0.4).pop() ?? -99, x = t - last, cross = last - before < 7, m = moment(t, 6.2, 41), dream = moment(t, 17, 42)
  // the noise: the ear is there after two pictures, eyes and head a quarter of a second later
  const wake = cross ? soft(0.25, 0.5, x) * soft(4.4, 3.4, x) : 0, slit = x > 0.3 && x < 2 ? 1 : 0, ears = [flick(x - 0.05) + flick(x - 0.42) + (dice(m.n, 43) < 0.5 ? flick(t - m.from) + 0.7 * flick(t - m.from - 0.3) : 0), flick(x - 0.09) + (dice(m.n, 43) < 0.5 ? 0 : flick(t - m.from))]
  rows.forEach((q, i) => { const k = Math.exp(-(((q[0]! - 0.2) / 0.3) ** 2)); out[B.body + i] = about([q[0]!, 0, 0], grow(1, 1 + 0.03 * breath * k, 1 + 0.055 * breath * k)) })
  const head = chain(shift(add(HEAD, [0.02 * wake, 0.055 * wake + 0.004 * breath, 0])), turn('y', LIES[0] + 16 * wake), turn('z', LIES[1] + 12 * wake), turn('x', LIES[2] * (1 - wake))); out[B.head] = head
  for (const s of [0, 1] as const) { const side = s ? -1 : 1, e = Math.min(1, ears[s]!); out[B.ears[s]] = chain(head, shift([EAR[0], EAR[1], EAR[2] * side]), turn('x', side * (20 + 16 * e + 10 * wake)), turn('y', side * (-14 - 52 * e - 22 * wake)), turn('z', 8 - 14 * e)) }
  // she runs in her dream: the paws twitch a little
  const d = t - dream.from, run = d > 0 && d < 1.6 ? Math.sin(d * 21) * bump(0, 1.6, d) : 0
  B.legs.forEach((b, i) => { const at: V3 = i === 2 ? [0.3, 0.05, 0.2] : [-0.3, 0.05, i ? 0 : 0.17]; out[b] = about(at, turn('z', (i === 2 ? -0.8 : 0.9) * Math.abs(run) * (i === 1 ? 0 : 1)), turn('y', 2.5 * run * (i === 1 ? 0.5 : 1))) })
  // the tail lies on the shelf up to its edge and hangs from there: it hardly swings, but the tip has a will of its own
  let hang: Bone = shift([0, 0, 0]); const n = moment(t, 5.3, 44), slap = bump(0.4, 0.75, x) + 0.8 * bump(0.95, 1.3, x) + (cross ? bump(1.6, 1.95, x) : 0)
  TAIL.forEach((q, i) => { if (i > 2) { const tip = Math.max(0, i - 5), k = 0.45 * Math.sin((t / 1.5) * Math.PI * 2 * 0.5 + 0.4 * Math.sin(t * 0.43) - i * 0.35) + 9 * tip * bump(0, 0.7, t - n.from) + 8 * slap * (i > 3 ? 1 : 0); hang = chain(hang, about(TAIL[i - 1] as unknown as V3, turn('z', k), turn('x', 0.4 * Math.sin(t * 1.3 - i * 0.4)))) } out[B.tail + i] = hang; void q })
  return { bones: out, face: cross && wake > 0.3 ? EYES.cross : slit ? EYES.slit : EYES.shut }
}
