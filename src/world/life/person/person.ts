// Somebody who is alive, whoever they are: a child, a broad fisherman, the old lady with the bun. A few numbers say how they are built (frame.ts), and from them come their joints, their steps, their weight.
// They stand with the weight on one leg and shift it now and then, breathe, look about, take steps as soon as their place moves, reach for things with real arms and lean where they look. No pose snaps: everything with weight is on a spring, heavier and older people on slower ones.
// How to use it:
//   const who = new Person({ tall: 1.5, age: 74, weight: 0.6, stoop: 22 }, seed)
//   who.move(dt, { at, yaw, hands: [{ at: [0.3, 1, 0.1] }, null], look })      then who.bones go into a Body (render/paint/body.ts), one for each name in BONE
//   who.reacts.startle(place), .cheer(place), .listen(place)                  they do it with the whole body, on top of whatever they are doing. who.feels is what the face does then
// The resting body stands straight with its arms down: x to where they look, y up from the street, z to their right, in metres. The first of two is always their right side. The bones take a point of it straight into the world.
import { aim, chain, clamp, dot, grow, mix, mix3, put, shift, soft, sub, turn, unit, type Bone, type V3 } from '../flesh'
import type { Mood } from '../face'
import { dice, moment } from '../gull/acts'
import { Boot, Spring } from './boots'
import { fit, frameOf, type Build, type Frame } from './frame'
import { Gait, softMin } from './gait'
import { aimBack, armOf, legOf } from './limbs'
import { lifted, Reacts } from './react'

/** how many panels a skirt has round it, and how many below one another */
export const SKIRT = { round: 12, down: 2 }
/** Where every bone is in the list. skirt: panel k of the upper row (k = 0 in front, going round over their right side), the lower row comes after it. Hang your own ones behind `all` */
export const BONE = { hips: 0, waist: 1, chest: 2, neck: 3, head: 4, thigh: [5, 6], knee: [7, 8], shin: [9, 10], foot: [11, 12], upper: [13, 14], elbow: [15, 16], fore: [17, 18], hand: [19, 20], skirt: 21, all: 21 + SKIRT.round * SKIRT.down } as const

export interface Reach {
  /** where the wrist goes */
  at: V3
  /** 'chest': a point of the resting body, it moves along with the chest (this is meant when nothing is said). 'street': a place in the world, like the handle of a cane */
  on?: 'chest' | 'street'
  /** which way the elbow points, as the resting body sees it */
  elbow?: V3
  /** it has hold of something: once it got there it stays exactly there, whatever the body does */
  firm?: boolean
}
export interface Doing {
  /** the street between their boots, in the world. The walk comes from it by itself: when it moves, they take steps */
  at: V3
  /** which way they look, in radians: 0 along the world's x, more = further to their right */
  yaw: number
  /** right, left. null: it hangs, and swings when they walk */
  hands?: readonly [Reach | null, Reach | null]
  /** where the boots stand if not right under them: points of the resting body, for sitting, jumping, climbing */
  feet?: readonly [V3, V3] | null
  /** the boots stand on something that's told: once they got there they stay exactly there, whatever the body does */
  firm?: boolean
  /** somebody or something to look at, in the world */
  look?: V3 | null
  /** the upper body: bent forward, leaning to their right, turned to their right, in degrees */
  lean?: number; aside?: number; twist?: number
  /** what they sit on hangs so far to their right, in degrees, and all of them with it. Only the head stays a bit more upright */
  tips?: number
  /** the head: nose up, turned to their right, tilted to their right, in degrees */
  nod?: number; turn?: number; tilt?: number
  /** what has to stay so that we see their face: how far the head turns at most, from here to there (degrees to their right), and how far it goes down */
  seen?: { from: number; to: number; down: number }
  /** the hips so much lower than when they stand, in metres */
  low?: number
  /** 0..1 how still they stand: 1 for somebody asleep */
  still?: number
}

const LEVEL = (b: Bone): Bone => { const x = unit([b[0], 0, b[8]]); return [x[0], 0, -x[2], b[3], 0, 1, 0, b[7], x[2], 0, x[0], b[11]] }
export class Person {
  readonly frame: Frame
  /** from the resting body into the world */
  readonly bones: Bone[]
  /** from their own space (x ahead, y up from the street, z to their right) into the world */
  place: Bone = shift([0, 0, 0])
  /** what the eyes still have to do because the head doesn't turn that far, -1 (to their left) .. 1 */
  eyes = 0
  /** where in a cycle of two steps the legs are: at 0 the right heel comes down, at .5 the left one */
  phase = 0.3
  /** metres a second right now */
  speed = 0
  /** a skirt or a wide coat: hanging hands stay at least this far out from the middle, in metres */
  wide = 0
  /** they flinch, jump for joy, listen */
  readonly reacts: Reacts
  /** for the face (faceAt in ../face.ts): eyes squeezed shut 0..1, and the mood it's in because of something. null: whatever mood it's in anyway */
  feels: { flinch: number; mood: Mood | null } = { flinch: 0, mood: null }
  private gait: Gait; private boots: [Boot, Boot]; private toes: [number, number] = [0, 0]; private t: number; private last: V3 | null = null; private way: V3 = [1, 0, 0]
  private going = 0; private running = 0; private room: number; private rests = 1
  private round: Spring; private bend: Spring; private over: Spring; private twist: Spring; private low: Spring; private gaze: Spring; private nod: Spring; private tilt: Spring
  /** both wrists as the chest carries them, how fast they move, and how far each has settled where it belongs */
  private wrists: [V3, V3]; private fast: [V3, V3] = [[0, 0, 0], [0, 0, 0]]
  private fits: (p: V3) => V3
  /** how exactly each hand and both boots are where they hold on, 0..1 */
  private held: [number, number] = [0, 0]; private stands = 0
  private panels = Array.from({ length: SKIRT.round * SKIRT.down }, () => new Spring(190, 13))

  constructor(build: Build | Frame, readonly seed = 0) {
    const f = this.frame = 'size' in build ? build : frameOf(build), slow = 1 / (1 + 0.55 * f.old + 0.5 * Math.max(0, f.weight - 0.3)), spring = (k: number, d: number): Spring => new Spring(k * slow * slow, d * slow) // heavy and old people get everywhere a little later
    this.gait = new Gait(f); this.boots = [new Boot(this.gait, f.ankle, f.ball), new Boot(this.gait, f.ankle, f.ball)]; this.room = f.hip[0]; this.t = seed * 7.31
    this.round = spring(90, 17); this.bend = spring(90, 15); this.over = spring(80, 14); this.twist = spring(90, 15); this.low = spring(130, 19); this.gaze = spring(85, 16); this.nod = spring(100, 17); this.tilt = spring(70, 14)
    this.reacts = new Reacts(f, seed); this.fits = fit(f); this.wrists = [this.hang(0), this.hang(1)]; this.bones = Array.from({ length: BONE.all }, () => shift([0, 0, 0]))
  }
  /** where a wrist hangs when it does nothing, on the resting body: a little ahead, and out past a round belly */
  private hang(s: 0 | 1): V3 { const f = this.frame, z = s ? -1 : 1; return [0.035, f.wrist + 0.012, z * Math.max(this.wide, f.shoulder[1] + 0.012 + 0.1 * Math.max(0, f.weight - 0.35))] }

  move(dt: number, o: Doing): void {
    dt = clamp(dt, 1e-3, 0.1); const f = this.frame, gait = this.gait, t = (this.t += dt), [H, side] = f.hip, k = gait.k, body = o.at, far = this.last ? Math.hypot(body[0] - this.last[0], body[2] - this.last[2]) : 9, jumped = far > 1.2, still = o.still ?? 0
    if (jumped) { this.round.x = o.yaw; this.round.v = 0; this.speed = this.going = this.running = 0; this.phase = 0.3 }
    // ---- where they go, and how fast. Nobody has to say it: it's how far their place moved
    const went: V3 = jumped ? [0, 0, 0] : [body[0] - this.last![0], 0, body[2] - this.last![2]]; this.last = [...body]; const now = far / dt * (jumped ? 0 : 1); this.speed = Math.abs(now - this.speed) < 0.6 ? mix(this.speed, now, Math.min(1, dt * 14)) : now
    const v = this.speed, moves = v > 0.1 && !o.feet, ease = (a: number, b: number, q: number): number => a + (b - a) * Math.min(1, dt * q); if (far > 1e-4 && !jumped) this.way = unit(mix3(this.way, unit(went), Math.min(1, dt * 16)))
    this.going = ease(this.going, moves ? soft(0.06, 0.55, v) : 0, 12); this.running = ease(this.running, gait.runs(v), 8); if (moves) this.phase = (this.phase + (v * dt) / (2 * gait.step(v))) % 1
    let off = o.yaw - this.round.x; off -= Math.round(off / (Math.PI * 2)) * Math.PI * 2; const yaw = this.round.to(this.round.x + off, dt), cos = Math.cos(yaw), sin = Math.sin(yaw), place = (this.place = [cos, 0, -sin, body[0], 0, 1, 0, body[1], sin, 0, cos, body[2]])
    const street = (p: V3): V3 => [body[0] + p[0] * cos - p[2] * sin, p[1], body[2] + p[0] * sin + p[2] * cos], own = (p: V3): V3 => { const x = p[0] - body[0], z = p[2] - body[2]; return [x * cos + z * sin, p[1], -x * sin + z * cos] }
    const e = this.reacts.now(dt, own), hop = e.hop * k * (1 - this.going); this.feels = { flinch: e.flinch, mood: e.mood }
    const go = this.going, run = this.running, rest = 1 - go, breath = Math.sin(t * mix(1.7, 2.1, f.old)), step = this.phase * Math.PI * 2, calm = rest * (1 - still)
    // ---- standing: the weight is on one leg. Every few seconds it goes over to the other one, the free knee bends and its boot stands a little ahead
    const idea = moment(t, 6.5, 71 + this.seed), onto = o.feet ? 0 : (dice(idea.n, 72 + this.seed) < 0.5 ? -1 : 1) * (0.55 + 0.45 * dice(idea.n, 73)); this.rests = ease(this.rests, onto * (1 - still * 0.7), 2.6)
    const wide = side * 0.86 + 0.012 + 0.02 * f.old
    this.stands = o.feet && o.firm ? Math.min(1, this.stands + dt * 5) : 0
    for (const s of [0, 1] as const) {
      const z = s ? -1 : 1, b = this.boots[s], free = clamp(-this.rests * z) * calm, out = z * (9 + 13 * free + 5 * f.weight), want = yaw * 57.3 + (moves ? z * 6 : out); let twisted = want - this.toes[s]; twisted -= Math.round(twisted / 360) * 360
      if (o.feet) { const p = street(o.feet[s]); b.lift(mix3(b.at, p, jumped ? 1 : Math.min(1, Math.max(dt * 11, this.stands ** 2)))) }
      else if (moves) b.go((this.phase + (s ? 0.5 : 0)) % 1, v, body, this.way, (s ? -1 : 1) * mix(0.8 * side + 0.012 * f.weight, 0.6 * side, run), dt)
      else b.step(street([(-0.012 + 0.085 * free) * k, f.ankle, z * (wide + 0.035 * k * free)]), dt, this.boots[1 - s]!.k >= 0.8, 1 / (1 + 0.5 * f.old), Math.abs(twisted) > 24)
      if (jumped) b.lift(street([0, f.ankle, z * wide])); if (o.feet || b.k < 1 || b.at[1] > f.ankle * 1.25 || jumped) this.toes[s] += twisted * (jumped ? 1 : Math.min(1, dt * 14)) // a boot turns only while it's in the air
    }
    // ---- the hips: as high as the standing legs let them, over the leg that carries
    const feet = this.boots.map(b => own(b.at)), aside = calm * this.rests * side * 0.42 + side * 0.24 * Math.cos(step - 0.3 * Math.PI * 2) * go * (1 - run) * (1 + 0.9 * Math.max(0, f.weight - 0.3)), sway = Math.cos(step - 0.3 * Math.PI * 2) * go * (1 - run)
    const lift = this.low.to(o.low ?? 0, dt) + e.low * k * (1 - 0.5 * go) - hop, under = feet.map(p => gait.under(Math.hypot(p[0], (Math.abs(p[2] - aside) - side) * 0.7), p[1])), stand = Math.min(H - 0.01 * k, softMin(under[0]!, under[1]!)); this.room = ease(this.room, stand, 22)
    const walk = gait.vault(this.phase, Math.min(v, 1.7 * Math.sqrt(k))), fast = H - 0.03 * k + gait.bounce(this.phase, Math.max(v, 1)) * 0.022 * k, high = o.feet ? H : mix(Math.min(H - 0.01 * k, this.room), mix(walk, fast, run), go)
    const lean = this.bend.to((o.lean ?? 0) + go * mix(2.5, 8, run), dt) + e.lean, over = this.over.to(o.aside ?? 0, dt) + e.aside, turned = this.twist.to(o.twist ?? 0, dt) + e.twist, swing = Math.cos(step) * go
    // the hip goes ahead with its leg, the shoulders go the other way. The free hip sinks, the shoulders lean back over the leg that stands
    const roll = -3.2 * sway - 4.2 * calm * this.rests, hips = chain(shift([0.014 * k * calm - 0.0012 * lean * k, high - lift, aside]), turn('y', swing * mix(5.5, 8, run)), turn('x', roll + over * 0.25 + (o.tips ?? 0)), turn('z', -lean * 0.3 - f.stoop * 0.12 + (o.feet ? 6 : 0)), shift([0, -H, 0]))
    const waist0: V3 = [0, f.waist, 0], chest = chain(shift(put(hips, waist0)), turn('y', -turned - swing * mix(4, 10, run)), turn('x', over + (o.tips ?? 0) + sway * 1.6 + calm * this.rests * 3.4), turn('z', -lean - f.stoop * 0.72), grow(1 + 0.012 * breath * rest, 1 + 0.004 * breath, 1 + 0.01 * breath * rest), shift([0, -f.waist, 0]))
    const waist = hips.map((x, i) => (x + chest[i]!) / 2) as Bone, b = this.bones, set = (i: number, m: Bone): void => { b[i] = chain(place, m) }
    // ---- the head goes where they look, the eyes were there first. An old back is bent, but the face still looks ahead
    const neck = put(chest, [0, f.neck - e.shrug * k * 0.5, 0]), look = e.look ?? o.look, told = e.look && o.turn !== undefined; let wantTurn = told ? 0 : o.turn ?? 0, wantNod = told ? 0 : o.nod ?? 0 // what catches their eye counts more than where they were told to look
    if (look) { const it = own(look), h: V3 = [neck[0], neck[1] + f.head[1] - f.neck, neck[2]], d = sub([it[0], look[1] - body[1], it[2]], h); wantTurn += Math.atan2(d[2], d[0]) * 57.3; wantNod += clamp(Math.atan2(d[1], Math.hypot(d[0], d[2])) * 57.3, -32, 38) }
    else if (o.turn === undefined) { const glance = moment(t, 4.2, 81 + this.seed); wantTurn += (1 - still) * mix(1, 0.4, go) * (dice(glance.n, 82) - 0.5) * 64 * (dice(glance.n, 83) < 0.62 ? 1 : 0.15); wantNod += (1 - still) * (dice(glance.n, 84) - 0.6) * 13 }
    const most = 62 - 14 * f.old, to = clamp(o.seen?.to ?? most, -most, most), gaze = this.gaze.to(clamp(wantTurn, clamp(o.seen?.from ?? -most, -most, to), to), dt), nod = this.nod.to(Math.max(wantNod, o.seen?.down ?? -99), dt) + e.nod, tilt = this.tilt.to((o.tilt ?? 0) + calm * this.rests * 2.5, dt) + e.tilt; this.eyes = clamp((wantTurn - gaze) / 30, -1, 1)
    const facing = LEVEL(chest), up = chain(shift(neck), facing.map((x, i) => (i % 4 === 3 ? 0 : x)) as Bone), head = chain(up, turn('y', -gaze - e.turn + turned * 0.3), turn('z', nod - lean * 0.25 - f.stoop * 0.22 + 1.1 * breath * calm), turn('x', tilt + (o.tips ?? 0) * 0.55), shift([0, -f.neck, 0]))
    const mid = [chest, head].reduce<number[]>((sum, m) => m.map((x, i) => (sum[i] ?? 0) + x / 2), []) as Bone
    set(BONE.hips, hips); set(BONE.waist, waist); set(BONE.chest, chest); set(BONE.neck, mid); set(BONE.head, head)

    // ---- the legs: from where each boot stands to the knee that fits
    const knees: V3[] = [], ankles: V3[] = []
    for (const s of [0, 1] as const) {
      const z = s ? -1 : 1, hip = put(hips, [0, H, side * z]), toe = this.toes[s] - yaw * 57.3, w = clamp(toe, -60, 60) / 57.3, at = feet[s]!, l = legOf(f, z, hips, hip, [at[0], at[1] + hop, at[2]], this.boots[s].tip - Math.min(24, (hop * 420) / k), [Math.cos(w * 0.8), 0.1, Math.sin(w * 0.8) + z * (0.1 + 0.2 * f.weight)], [Math.cos(w * 0.6), 0, Math.sin(w * 0.6)], -toe)
      set(BONE.thigh[s], l.thigh); set(BONE.knee[s], l.knee); set(BONE.shin[s], l.shin); set(BONE.foot[s], l.foot); knees.push(l.at[0]); ankles.push(l.at[1])
    }
    // ---- the arms. What hangs swings against the legs and comes a little later than the body, what reaches gets there without a jerk
    for (const s of [0, 1] as const) {
      const z = s ? -1 : 1, reach = o.hands?.[s] ?? null, more = e.hands[s], much = more.much * (!reach ? 1 : reach.on === 'street' ? 0 : 0.5), sh = put(chest, [0, f.shoulder[0] + e.shrug * k, f.shoulder[1] * z]), arm = f.shoulder[0] - f.wrist, level = chain(shift(sh), facing.map((x, i) => (i % 4 === 3 ? 0 : x)) as Bone)
      let want: V3
      if (reach) want = reach.on === 'street' ? own([reach.at[0], reach.at[1] - body[1], reach.at[2]]) : put(chest, reach.at)
      else { const h = this.hang(s), beat = -Math.cos((this.phase + (s ? 0.5 : 0)) * Math.PI * 2) * go, forth = beat * mix(21, 38, run) * Math.min(1, v / 1.1) * (1 - 0.45 * f.old), bent = mix(0.02 + 0.05 * Math.max(0, beat), 0.24, run) + 0.05 * f.old, a = (forth + 3 * f.old + 3) / 57.3; want = put(level, [Math.sin(a) * arm * (1 - bent), -Math.cos(a) * arm * (1 - bent), h[2] - f.shoulder[1] * z]) }
      if (much > 0.001) want = mix3(want, put(chest, lifted(f, more, this.fits(more.at), z)), much) // what goes through them, on top of it
      want = this.clear(want, chest, z)
      const w = this.wrists[s], q = this.fast[s], firm = reach?.on === 'street' ? 300 : mix(150, 520, much), damp = 2 * Math.sqrt(firm) * 0.86, h = dt / 2 // a hand has weight: quick at first, soft at the end
      if (jumped) { w.splice(0, 3, ...want); q.fill(0) } else for (let n = 0; n < 2; n++) for (let i = 0; i < 3; i++) { q[i]! += ((want[i]! - w[i]!) * firm - q[i]! * damp) * h; w[i]! += q[i]! * h }
      const k2 = (this.held[s] = reach?.firm ? Math.min(1, this.held[s] + dt * 5) : 0) ** 2; if (k2 > 0) for (let i = 0; i < 3; i++) { w[i]! += (want[i]! - w[i]!) * k2; q[i]! *= 1 - k2 }
      const out = aim(chest, mix3(reach?.elbow ?? [-0.75, -0.55, z * (0.34 + 0.5 * Math.max(0, f.weight - 0.3))], more.elbow, much)), a = armOf(f, z, sh, w, out)
      set(BONE.upper[s], a.upper); set(BONE.elbow[s], a.elbow); set(BONE.fore[s], a.fore); set(BONE.hand[s], a.hanging)
    }
    this.skirt(dt, hips, knees, ankles, place)
  }
  /** no wrist goes through the belly: it slides round it, on its own side */
  private clear(p: V3, chest: Bone, z: 1 | -1): V3 {
    const f = this.frame, d = sub(p, [chest[3], chest[7], chest[11]]), q = aimBack(chest, d), round = Math.max(0, f.weight - 0.3), thick = f.size.thick, x = 0.1 * thick * (1 + round * 1.2) + 0.045, w = 0.125 * (f.shoulder[1] / 0.118) * (1 + round * 0.9) + 0.03; if (q[1] > f.shoulder[0] + 0.02 || q[1] < f.hip[0] - 0.12) return p
    const deep = Math.hypot(q[0] / x, q[2] / w); if (deep >= 1) return p; const side = deep < 0.2 ? ([x, q[1], z * 0.3 * w] as V3) : ([q[0] / deep, q[1], q[2] / deep] as V3); return put(chest, side)
  }
  /** The panels of a skirt or a long coat hang from the hips. A thigh or a shin that comes against one pushes it out, and it falls back by its own weight */
  private skirt(dt: number, hips: Bone, knees: V3[], ankles: V3[], place: Bone): void {
    const f = this.frame, n = SKIRT.round, H = f.hip[0], long1 = H - f.knee, long2 = f.knee - f.ankle, ground = LEVEL(hips), back = (p: V3): V3 => aimBack(ground, sub(p, put(hips, [0, H, 0]))), kn = knees.map(back), an = ankles.map(back)
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2, d: V3 = [Math.cos(a), 0, Math.sin(a)], r = 0.11 * f.size.thick + 0.02, at = (p: V3): number => dot([p[0], 0, p[2]], d) * (Math.abs(dot([p[0], 0, p[2]], [-d[2], 0, d[0]])) < 0.13 * f.size.thick + 0.05 ? 1 : 0.35), ring = f.hip[1] + 0.07 * f.size.thick
      const one = Math.max(0, ...kn.map(at)) + r - ring, two = Math.max(0, ...an.map(at)) + r - ring, knee = at(kn[0]!) > at(kn[1]!) ? kn[0]! : kn[1]!, up = this.panels[k]!.to(clamp((Math.atan2(Math.max(0, one), mix(long1, clamp(-knee[1], 0.02 * long1, long1), soft(0.35, 0.75, one / long1))) * 57.3) || 0, 0, 92), dt), low = this.panels[n + k]!.to(clamp((Math.atan2(Math.max(0, two - Math.max(0, one)), long2) * 57.3) || 0, -20, 80), dt)
      const hinge = (h: number, deg: number): Bone => chain(shift([d[0] * ring, h, d[2] * ring]), turn('y', -a * 57.3), turn('z', deg), turn('y', a * 57.3), shift([-d[0] * ring, -h, -d[2] * ring]))
      const upper = chain(hips, hinge(H, up)); this.bones[BONE.skirt + k] = chain(place, upper); this.bones[BONE.skirt + n + k] = chain(place, upper, hinge(f.knee, low - up * 0.5 - 0.45 * Math.max(0, up - 42)))
    }
  }
}
