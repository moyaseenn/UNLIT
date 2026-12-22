// One of our two players, alive: the skin (shape.ts), the steps (../person/gait.ts and boots.ts), the cloth (cloth.ts), the hands (../hand.ts) and a head that looks where it matters. It stands in for the old lamplighter, so the game asks it the same things.
// Everything is worked out as if they looked along x (x ahead, y up, z to their right), then turned to where they really look, then put into the street. What we learned from films of real people: docs/research/real/runner.md
import { Group, Vector3, type PerspectiveCamera } from 'three'
import type { Ink } from '../../../render/ink'
import { Body } from '../../../render/paint/body'
import { add, aim, bone, chain, clamp, cross, grow, knee, mix, mix3, put, shift, soft, sub, turn, unit, type Bone, type V3 } from '../flesh'
import { pose as fingers, seize } from '../hand'
import { BLACK } from '../ink'
import { sheetOf } from '../paper'
import { dice, moment } from '../gull/acts'
import { from, Hanging, lie, type Solid } from './cloth'
import { Boot, Spring } from '../person/boots'
import { CHILD } from '../person/frame'
import { Gait, softMin } from '../person/gait'
import { startStep } from '../../../physics/steps'
import { armOf, legOf, swing } from '../person/limbs'
import { lifted as armUp, Reacts, type Lift } from '../person/react'
import { faceAt, show, type Mood } from '../face'
import { AGAIN, handPaper, playerPaper } from './paper'
import { ANKLE, B, BALL, BEHIND, BEND, bonesFor, bow, CAPE, COLUMNS, ELBOW, ENDS, HANDS, HEAD, HIP, KNEE, LINKS, NECK, playerShape, POLE, SHOULDER, THICK, TIP, WRIST, type Who } from './shape'

export interface Move { /** metres a second along the street, and up */ v: number; vy: number; air: boolean; /** how high what they stand on is. In the air: what they'll come down on within a fifth of a second, if there is something */ floor?: number; /** 1 looks to the right */ dir: number; /** 0..1 holds the lamp up */ raise?: number; /** 0..1 stands with bent knees, because the floor falls away or brakes */ brace?: number; /** on a rope, riding a line */ rope?: boolean; line?: boolean; /** how the street is turned here */ yaw?: number; /** the wind along the street, metres a second */ wind?: number; /** metres of free street ahead: with a gate or a wall in the way the stick is pulled in */ room?: number; /** how high the street is so many metres further along, on stairs the step one would stand on. Left out: they stand on something level */ ground?: (ahead: number) => number }

const UPPER = SHOULDER[0] - ELBOW, FORE = ELBOW - WRIST, FAST = 6.5
/** they stand and run a little turned towards us, so we see their face */
const TOWARDS_US = 0.52
/** how hard the street brakes them (RUN_DOWN in move/body.ts), metres a second, every second */
const BRAKE = 74
/** Turning round in a run: after so many seconds the outer boot stands out ahead, and after so many it has pushed the body off the other way */
const LANDS = 0.06, LEAVES = 0.13
/** the three directions of a bone */
const axes = (b: Bone): [V3, V3, V3] => [[b[0], b[4], b[8]], [b[1], b[5], b[9]], [b[2], b[6], b[10]]]
/** over an edge the first boot goes up so high at most: just below the hip, higher no child steps */
const STEPS = 0.34
/** from the end of the pole to the middle of the lantern */
const HANG = 0.43
/** the first of the numbers that keep the parts apart for the pen */
const NUMBER: Record<Who, number> = { match: 218, drop: 204 }

export class Player {
  readonly group = new Group()
  /** where the light is, in the world */
  readonly light = new Vector3()
  /** the lantern in the world, as a bone (flesh.ts): its ring is at 0, y goes up from the glass to the ring */
  lamp: Bone = shift([0, 1, 0])
  /** which of its four glasses the lantern shows: 0 the flame is in, 1 and 2 on its way, 3 dark. The flame itself is alive (../flame-glim.ts) and stands in it by itself */
  pane = 0
  /** 0..1: the lantern swings past in front of the body right now */
  sweep = 0
  /** where in a whole cycle of two steps the legs are: at 0 the right heel comes down, at .5 the left one */
  phase = 0
  /** 0..1: the heavy stick gets hoisted into a better grip right now */
  hoist = 0
  /** somebody stands in front of them. The stick swings round behind them and lies on the shoulder, so the lantern covers nobody's face */
  aside = false
  /** people on both sides: they hold it straight up with a long arm, and the lantern hangs over all the heads */
  upright = false
  /** how far it may be lifted right now (0..1), so that it doesn't rise in front of somebody's face */
  most = 1
  /** may they throw it up when they're happy? Not with somebody's face right there */
  cheers = true
  /** .startle(place), .cheer(place), .listen(place): they flinch, jump for joy, look at whoever talks */
  readonly reacts: Reacts
  /** which way along the street they look: 1 or -1 */
  get faces(): number { return this.dir }
  /** which boots touch the ground, the right one and the left one */
  get stands(): boolean[] { return this.boots.map(b => b.stands) }
  private body: Body; private clock = 0; private last = { v: 0, vy: 0, air: false, x: 0, y: 0, grip: 0, rise: 0 }
  // how much of everything they are doing right now, 0..1
  private going = 0; private running = 0; private flying = 0; private up = 0; private climb = 0; private ride = 0; private loose = 0; private tuck = 0; private scared = 0
  private way = 0; private gait = new Gait(CHILD); private boots = [new Boot(this.gait, ANKLE, BALL), new Boot(this.gait, ANKLE, BALL)]; private room = HIP[0]; private lead = 0; private airTime = 0; /** how much the legs are in the air (0..1), where each boot was under them when they jumped off, how high the ground was there, and how far along the street that is by now */ private aired = 0; private off: [V3, V3] = [[0, 0, 0], [0, 0, 0]]; private offAt = 0; private gone = 0; /** 0..1: the legs already reach for the place where they'll come down */ private reaches = 0; private dir = 1; private turning = 9; private corner: { x: number; dir: number; outer: number } | null = null; private look = 0; /** which way the body turns, which comes a moment after dir when the stick has to go up first */ private sees = 1; /** the stick goes up and over to the other side right now */ private under = false; /** it lies on the shoulder */ private over = false; /** which way it points in the street, and the fist that carries it */ private stick: { way: V3; fist: V3 } = { way: [1, 0, 0], fist: [0, 0, 0] }; /** which hand carries the stick: 1 the left one, -1 the right one */ private hand = 1; /** how far the stick points past the way the body looks */ private beside = 0.4; private stuck = 0.12
  private round = new Spring(420, 37); private swung = new Spring(72, 9.2); private ran = 9; private lean = new Spring(170, 18); private low = new Spring(210, 17); private nod = new Spring(120, 12); private load = new Spring(150, 6.5); /** 0..1: the stick is held straight up beside the head, so the lantern hangs over it */ private aloft = new Spring(300, 31); /** 0..1: the arm with the stick is stretched up, and the lantern hangs over everybody's heads. It's heavy, so it takes them half a second */ private risen = new Spring(90, 19)
  private gaze = new Spring(95, 17); private pitch = new Spring(95, 17); private seeing = 0; private glad = 0; private proud = 0; /** how much higher than the slope of the stairs they are, on their own steps */ private stair = 0; /** how high the hips can be, so that no leg on a step below is torn off it */ private held = 1; /** which way each boot points in the street */ private toes: [number, number] = [0, 0]; /** the body sinks over the boot that stops it */ private sunk = 0; /** how much higher the street is where the lantern hangs */ private uphill = 0; private behind = false
  private tip: Hanging; private ends: Hanging[]; private cape: Hanging; private rope: Hanging; private capeRest: V3[]; private capeLies: [V3, V3, V3][]; private first = true

  /** Their paint is there. Until then all of them is one red */
  get there(): boolean { return (sheetOf(this.who).image as { width: number }).width > 1 }

  constructor(ink: Ink, readonly who: Who = 'match') {
    this.reacts = new Reacts(CHILD, who === 'match' ? 1 : 2)
    const { flesh, cape, hands } = playerShape(who, playerPaper, handPaper), n = bonesFor(who), joints: V3[] = Array.from({ length: n }, () => [0, 0.7, 0])
    joints[B.head] = joints[B.face] = HEAD; joints[B.neck] = [0, NECK, 0]; for (let i = 0; i < 4; i++) joints[B.skirt + i] = [0, 0.5, i < 2 ? 0.07 : -0.07]; for (let i = 0; i < 4; i++) joints[B.tip + i] = [TIP[who][i]![0][0], TIP[who][i]![0][1], 0]; for (const s of [0, 1] as const) { const z = s ? -1 : 1; joints[B.thigh[s]] = [0, 0.45, HIP[1] * z]; joints[B.knee[s]] = [0, KNEE, HIP[1] * z]; joints[B.shin[s]] = [0, 0.2, HIP[1] * z]; joints[B.foot[s]] = [0.04, 0.06, HIP[1] * z]; joints[B.upper[s]] = [0, 0.73, SHOULDER[1] * z]; joints[B.elbow[s]] = [0, ELBOW, SHOULDER[1] * z]; joints[B.fore[s]] = [0, 0.57, SHOULDER[1] * z]; hands[s]!.forEach((j, i) => { joints[B.hand[s] + i] = j }) }
    joints[B.pole] = [0, 0.1, 0]; joints[B.rod] = [0, 0.7, 0]; joints[B.lamp] = [0, -0.35, 0.3]; ENDS[who].forEach((e, i) => { for (let j = 0; j < LINKS; j++) joints[B.end + i * LINKS + j] = add(e.from, [0, -j * e.link, 0]) })
    this.capeRest = cape.flat(); this.capeRest.forEach((p, i) => { joints[B.cape + i] = [p[0] * 0.8, p[1], p[2] * 0.8] }); this.capeLies = this.net(this.capeRest); this.round.x = TOWARDS_US; this.swung.x = 0.12
    this.body = new Body(ink, flesh.geometry(), { bones: n, number: NUMBER[who], sheet: sheetOf(who, [148, 48, 38]), again: AGAIN, black: BLACK, joints, faces: [B.face], dial: 0.2 }); this.group.add(this.body.mesh)
    // the point of the hood is stiff felt, the scarf is loose wool, the cape is heavy cloth, and the lantern hangs on its ring
    this.tip = new Hanging(TIP[who].map(([c]) => [c[0], c[1], 0]), who === 'match' ? [1, 0.26, 0.17, 0.12] : [1, 0.16, 0.07, 0.035], 1.1); for (let i = 0; i < 3; i++) this.tip.tie(i, i + 1)
    this.ends = ENDS[who].map(e => { const h = new Hanging(Array.from({ length: LINKS }, (_, j) => add(e.from, [0, -j * e.link, 0])), Array.from({ length: LINKS }, (_, j) => (j ? 0 : 1)), 5.5, 1.6); h.flag = e.link * (LINKS - 1); for (let j = 1; j < LINKS; j++) { h.tie(j - 1, j); if (j > 1) h.tie(j - 2, j, 0.75) } return h })
    const rows = CAPE[who].rows.length, stiff = who === 'match' ? [1, 0.55, 0.13, 0.055, 0.032, 0.022, 0.016] : [1, 0.5, 0.1, 0.035, 0.018, 0.011, 0.008, 0.007]
    this.cape = new Hanging(this.capeRest, this.capeRest.map((_, i) => stiff[Math.floor(i / COLUMNS)]!), who === 'match' ? 2.5 : 2.0, 0.55)
    for (let j = 0; j < rows; j++) for (let k = 0; k < COLUMNS; k++) { const i = j * COLUMNS + k; if (j) this.cape.tie(i - COLUMNS, i, 0.9); if (k && j) this.cape.tie(i - 1, i, 0.3); if (j > 1) this.cape.tie(i - 2 * COLUMNS, i, 0.72) }
    this.rope = new Hanging([[0, 0, 0], [0, -HANG, 0]], [1, 0.012], 0.35); this.rope.tie(0, 1)
  }
  /** Which way the stick points. It's heavy, so it comes after the body, goes a little too far and comes back. Further than 70 degrees the arms don't let it stay behind, unless it's on its way over the shoulder */
  private follow(goal: number, body: number, dt: number, shoulder: boolean): number { this.behind = shoulder || (this.behind && Math.abs(this.stuck - body) > 1.22); const s = this.swung, x = s.to(goal, dt), most = this.behind ? 3.1 : 1.22, held = clamp(x, body - most, body + most); if (held !== x) { s.v = (held - this.stuck) / dt; s.x = held } this.stuck = held; return held }
  /** how every point of the cape lies: across, down, out */
  private net(p: V3[]): [V3, V3, V3][] { const rows = p.length / COLUMNS; return p.map((_, i) => { const j = Math.floor(i / COLUMNS), k = i % COLUMNS, at = (a: number, b: number): V3 => p[Math.min(rows - 1, Math.max(0, a)) * COLUMNS + Math.min(COLUMNS - 1, Math.max(0, b))]!; return lie(sub(at(j, k + 1), at(j, k - 1)), sub(at(j + 1, k), at(j - 1, k))) }) }

  update(dt: number, t: number, o: Move): void {
    this.clock = t; dt = Math.min(dt, 0.05) || 1e-3; const l = this.last, gait = this.gait, v = Math.abs(o.v), sp = clamp(v / FAST), match = this.who === 'match', ease = (a: number, b: number, k: number): number => a + (b - a) * Math.min(1, dt * k), hangs = !!(o.rope || o.line), air = o.air && !hangs, gain = clamp((o.v - l.v) / dt, -90, 90)
    // ---- what the body does as a whole
    // on stairs each boot stands on its own step. The body goes with the lower of the two: up, it rises once the leg on the upper step has the weight, down, it sinks while the other boot reaches for the next step. In a run it glides along over the steps. Everywhere else they are as high as the world says
    const level = this.group.position.y, ground = o.ground && !air && !hangs ? (x: number): number => o.ground!(x - this.way) : null
    const under = air || hangs ? level : o.floor ?? level, rises = under - level > 0.02 // over an edge the first boot is on top already while the body still comes after it, and the other one hangs below it for so long
    const placed = this.first || Math.hypot(this.group.position.x - l.x, level - l.y) > 2.5 // somebody has just set them down here: the boots stand on this ground already, they don't come up from where they were
    for (const [s, b] of this.boots.entries()) { b.ground = ground; b.way = Math.sign(o.dir || 1); if (!ground || l.air || placed) b.lands(rises ? (s === this.lead ? Math.min(under, level + STEPS) : level) : ground ? ground(b.at[0] + BALL * b.way) : under) }
    const stones = this.boots.map(b => b.stone - level), uneven = stones.some(q => Math.abs(q) > 0.01); const glides = ground ? (ground(this.way - 0.3) + ground(this.way) + ground(this.way + 0.3)) / 3 : under; this.stair = ease(this.stair, ground ? mix(Math.min(...this.boots.map(b => b.bears)), glides, this.running) - under : 0, 16); const base = this.group.position.y = level + this.stair
    this.uphill = ease(this.uphill, ground ? clamp(Math.max(ground(this.way + 0.6 * this.dir), ground(this.way + this.dir)) - base, 0, 0.6) : 0, 7)
    this.way += o.v * dt; this.going = ease(this.going, air || hangs ? 0 : soft(0.1, 0.7, v), 18); this.running = ease(this.running, gait.runs(v), l.v ? 9 : 60); this.flying = ease(this.flying, air ? 1 : 0, air ? 14 : 24); this.climb = ease(this.climb, o.rope ? 1 : 0, 12); this.ride = ease(this.ride, o.line ? 1 : 0, 12); const raised = Math.min(o.raise ?? 0, this.most); this.up = ease(this.up, raised, 10)
    if (Math.sign(o.dir || 1) !== this.dir) { // turning round in a run: the outer boot gets planted out ahead, the body sinks over it and is pushed back the other way
      this.dir = Math.sign(o.dir || 1); this.turning = 0; const was = Math.sign(l.v); if (Math.abs(l.v) > 2 && !air && !hangs && was !== this.dir) { this.corner = { x: this.way + (was * l.v * l.v) / (2 * BRAKE), dir: was, outer: was > 0 ? 1 : 0 }; for (const b of this.boots) b.frees(); this.ran = 0.3 } else this.under = true
    }
    this.turning += dt; if (this.corner && (this.turning > LEAVES || air)) { if (!air) this.phase = (gait.planted(Math.max(v, 3.5)) * 0.95 + (this.corner.outer ? 0.5 : 0)) % 1; this.corner = null }
    this.sunk = ease(this.sunk, this.corner ? 1 : 0, 20)
    const moves = v > 0.12 && !air && !hangs && !this.corner; if (moves && l.v === 0) { this.ran = 0; if (Math.abs(gain) > 20) { this.phase = 0.05; this.lean.v += Math.sign(o.v) * 150 } } // off into a run: the boot under the body pushes first
    if (!this.corner) this.ran += v * dt; gait.short = startStep(this.ran, v); const start = (1 - gait.short) / 0.42 // the first steps are short and quick, and the whole body leans into them
    if (moves) this.phase = (this.phase + (v * dt) / (2 * gait.step(v))) % 1; else if (v <= 0.12 && !air) this.phase = 0.3
    if (air && !l.air) { this.lead = 1 - Math.floor(((this.phase + 0.08) % 1) * 2); this.off = this.boots.map(b => [b.at[0] - this.way, b.at[1], b.at[2]]) as [V3, V3]; this.offAt = l.y; this.gone = 0 } this.airTime = air ? this.airTime + dt : 0; this.gone += o.v * dt // the boot that stands, or is about to, pushes off, and the other knee goes up
    // the ground comes: in how many seconds are they there? In an eighth of a second the legs stretch out for it, and they're on it in the same picture as the body
    const deep = o.floor === undefined ? 9 : level - o.floor, falls = Math.max(0, -o.vy), there = deep < 0 ? 0.37 * clamp(-deep - 0.62) : Math.max((Math.sqrt(falls * falls + 148 * deep) - falls) / 74, deep / 16.5)
    if (air) { this.reaches = o.floor === undefined || o.vy > 6 ? 0 : soft(0.13, 0.015, there); this.aired = 1 } else { if (l.air) this.aired *= 1 - this.reaches; this.reaches = 0; this.aired = ease(this.aired, 0, 24) }
    if (!air && l.air) { this.phase = this.lead ? 0.5 : 0; if (l.vy < -1.5) { const hard = Math.min(1.15, -l.vy / 14.3); this.low.v += hard * (v > 2 ? 7.5 : 11); this.nod.v -= Math.min(1, hard) * 150 } } // whoever comes down bends the knees, and the head follows a moment later
    if (air && !l.air && o.vy > 2) this.low.v -= 4
    const go = this.going, run = this.running, low = clamp(this.low.to(o.brace ?? 0, dt), -0.25, 1), crouch = Math.max(0, low), nod = this.nod.to(0, dt), breath = Math.sin(t * 1.75), still = (1 - go) * (1 - this.flying), wave = gait.bounce(this.phase, Math.max(v, 1))
    // along the street: forward in a run, far forward for a moment at the start, back when they brake
    const lean = this.lean.to(Math.sign(o.v) * mix(1.5, 7.5, run) * go + (air || hangs ? 0 : clamp(gain * 0.34, -25, 25) + 15 * start * this.dir) + this.flying * sp * Math.sign(o.v) * (o.vy > 0 ? 9 : 3), dt)
    const shoulder = this.aside && !air && !hangs && raised < 0.6 // (lifted a little towards an answer it still stays there, only the flame needs it in front)
    // the stick has to get to the other side (they turn round where they stand, or take it over the shoulder because somebody is in front of them): right across the face is no way for a lantern. So first it goes up, then the body turns under it, and it comes down on the other side
    if (shoulder !== this.over) { this.over = shoulder; this.under = true } if (air || hangs) this.under = false
    const atTop = this.aloft.x > 0.7; if (!this.under || v > 3 || atTop) this.sees = this.dir
    const goal = this.sees > 0 ? TOWARDS_US : Math.PI - TOWARDS_US, yaw = this.round.to(goal, dt), cos = Math.cos(yaw), sin = Math.sin(yaw), side = clamp(cos * 1.6, -1, 1); if (this.under && atTop && Math.abs(yaw - goal) < 0.4) this.under = false
    const aims = yaw + side * (shoulder ? 2.82 : -this.beside), points = this.under ? this.stuck : aims, up1 = this.aloft.x > 0.5, swung = this.follow(points, yaw, up1 ? dt * 3 : dt, shoulder || this.under || up1), aloft = clamp(this.aloft.to(this.under || (up1 && Math.abs(points - swung) > 0.7) ? 1 : this.glad * (shoulder || !this.cheers ? 0 : 1), dt)), staff = (this.hand = ease(this.hand, aloft > 0.05 ? (this.under && !atTop ? this.hand : clamp(Math.cos(aims) * 1.6, -1, 1)) : clamp(Math.cos(swung) * 1.6, -1, 1), aloft > 0.05 ? 20 : 999)), tilt = (k: number): Bone => chain(turn('z', -lean * k * cos), turn('x', -lean * k * sin))
    // what goes through them because something happens (person/react.ts). The street under them, seen from their own body
    const turned = o.yaw ?? 0, here = this.group.position, own = (p: V3): V3 => { const dx = p[0] - here.x, dz = p[2] - here.z, x = dx * Math.cos(turned) - dz * Math.sin(turned), z = dx * Math.sin(turned) + dz * Math.cos(turned); return [x * cos + z * sin, p[1] - here.y, -x * sin + z * cos] }
    const r = this.reacts.now(dt, own), hop = air || hangs ? 0 : r.hop * (1 - go), back = soft(1.5, 2.6, Math.abs(swung - yaw)) * (1 - aloft), tall = clamp(this.risen.to(this.upright && !air && !hangs ? 1 : 0, dt)), slide = 0.17 * back + 0.18 * tall * (1 - back)
    // two hands for the heavy stick. In a run and in the air the near one lets go and swings
    this.loose = ease(this.loose, air ? 1 : hangs ? 0 : soft(2.2, 3.6, v), 11); const lets = Math.max(r.hands[0].much, r.hands[1].much), loose = Math.max(this.loose * (1 - this.up), this.tuck, tall, lets, back, aloft) * soft(0.35, 1, Math.abs(staff)), heavy = 1 - loose

    // ---- the boots, first those on the ground: in the street, so nothing slides
    const inStreetXZ = (p: V3): V3 => [this.way + p[0] * cos - p[2] * sin, p[1], p[0] * sin + p[2] * cos], inBody = (p: V3): V3 => { const x = p[0] - this.way; return [x * cos + p[2] * sin, p[1], -x * sin + p[2] * cos] }
    // the body is turned towards us, but legs and boots go along the street
    const astray = go * (this.dir > 0 ? yaw : yaw - Math.PI), deg = astray * 57.3 * soft(1.4, 0.7, Math.abs(astray)), cosG = Math.cos(goal), sinG = Math.sin(goal), faces = Math.sign(cosG), first = faces > 0 ? 1 : 0 // turning where they stand, the boot on the side they turn to goes first
    const spot = (x: number, z: number): V3 => [this.way + x * cosG - z * sinG, ANKLE, x * sinG + z * cosG], strays: [number, number] = [0, 0] // how far each boot points past where it should, in radians
    for (const s of [first, 1 - first] as (0 | 1)[]) {
      const b = this.boots[s]!, z = s ? -1 : 1, c = this.corner, toes = moves || c ? yaw - (deg * 0.85 - z * mix(16, 4, go)) / 57.3 : goal + (z * 16) / 57.3
      const turns = (k: number): void => { let far = toes - this.toes[s]; far -= Math.round(far / (2 * Math.PI)) * 2 * Math.PI; this.toes[s] += far * k; strays[s] = -far * (1 - k) }; turns(this.first || air || hangs ? 1 : b.flies || c ? Math.min(1, dt * 24) : 0)
      if (moves) b.go((this.phase + (s ? 0.5 : 0)) % 1, v, [this.way, base, 0], [Math.sign(o.v), 0, 0], z * mix(0.062, 0.045, run), dt)
      else if (air || hangs) { // they'll come down on both boots, or in a run on the one in front, and run on from there. Under an edge the first boot goes up onto it
        const k = hangs ? 0 : soft(1, 2.6, v), way = Math.sign(o.v || 1), run1 = gait.leg(this.lead === s ? 0 : 0.5, Math.max(v, 1)), p = mix3(hangs ? inStreetXZ([s ? -0.075 : 0.065, ANKLE, z * 0.092]) : spot(faces * z < 0 ? 0.075 : -0.07, z * 0.092), [this.way + run1[0] * way, run1[1], way * z * 0.045], k); if (this.lead === s && deep < 0) p[1] += Math.min(-deep, STEPS)
        b.lift(p, run1[2] * k)
      }
      else if (c && c.outer !== s) { const fast = Math.max(v, 3.5); b.go(mix(0.5, 0.5 + gait.planted(fast) * 0.95, clamp(this.turning / LEAVES)), fast, [this.way, base, 0], [-c.dir, 0, 0], z * 0.045, dt) } // the inner boot swings through below the body, for the first step the other way
      else if (c && b.k < 1 || c && this.turning < LANDS) b.step([c.x + c.dir * 0.11, ANKLE, (s ? -1 : 1) * c.dir * 0.1], dt, true, 0.24 / LANDS)
      else if (c) b.pivot([Math.cos(this.toes[s]!), 0, Math.sin(this.toes[s]!)], -40 * soft(0.35, 1, (this.turning - LANDS) / (LEAVES - LANDS)), dt)
      else b.step(spot(faces * z < 0 ? 0.075 : -0.07, z * 0.092), dt, this.boots[1 - s]!.k >= 0.75, 1, Math.abs(strays[s]!) > 0.42) // the far boot stands a little ahead, under the weight of the lantern
    }
    // ---- the hips: as high as the standing legs let them
    const stands = (b: Boot): V3 => { const p = inBody(b.at); return [p[0], p[1] + b.stone - base, p[2]] }, away = this.boots.map(b => { const [x, y, z] = stands(b); return gait.under(Math.hypot(x, z * 0.6), y) }); this.room = ease(this.room, Math.min(HIP[0], softMin(away[0]!, away[1]!)), 26)
    const stand = Math.min(HIP[0] - 0.014 + 0.003 * breath, this.room), walk = gait.vault(this.phase, Math.min(v, 1.7)), fast = HIP[0] - 0.012 + mix(-0.012, -0.04, sp) + wave * mix(-0.008, 0.026, sp), wants = mix(stand, mix(walk, fast, run), go) - crouch * 0.23 + this.flying * 0.01 - this.ride * 0.16 - r.low * (1 - 0.5 * go) - 0.035 * this.sunk + hop
    const legs = uneven || this.corner ? Math.min(...this.boots.map((b, i) => (b.nailed ? away[i]! : 1))) : 1; this.held = Math.min(legs, this.held + dt * 1.1); const high = uneven || this.held < 0.6 ? softMin(wants, this.held) : wants
    // the hip goes ahead with its leg, the shoulders go the other way. In a walk the free hip sinks, and the body goes over to the leg that stands
    const step = this.phase * Math.PI * 2, twist = Math.cos(step) * go * mix(1, 0.6, crouch), over = Math.cos(step - 0.3 * Math.PI * 2) * go * (1 - run), aside = still * 0.012 * Math.sin(t * 0.35) + 0.016 * over
    const hipsAt: V3 = [0.012 * still * heavy, high, aside], hips = chain(shift(hipsAt), tilt(0.35), turn('y', deg * 0.6 + twist * mix(6, 8, run)), turn('x', -4 * over), turn('z', -crouch * 12 - 2.5 * still * heavy - r.lean * 0.3), shift([0, -HIP[0], 0]))
    const chest = chain(shift(hipsAt), tilt(1), turn('y', -twist * mix(4, 10, run) - r.twist), turn('z', -crouch * 26 + nod * 0.05 + heavy * (1 - this.flying) * mix(5.5, 1, run) - r.lean), turn('x', 2 * over + still * 1.4 * Math.sin(t * 0.35) + r.aside), shift([0, -HIP[0], 0]), shift([0, 0.7, 0]), grow(1 + 0.012 * breath * still, 1 + 0.006 * breath * still, 1 + 0.012 * breath * still), shift([0, -0.7, 0])), waist: Bone = hips.map((x, i) => (x + chest[i]!) / 2) as Bone
    // the eyes go first: standing they look about, every few seconds somewhere else, and running they look ahead
    const idea = moment(t, 3.6, 61), glance = still * (dice(idea.n, 62) - 0.5) * 38 * (dice(idea.n, 63) < 0.6 ? 1 : 0), nodding = still * (dice(idea.n, 64) - 0.5) * 14; this.look = ease(this.look, glance, 7); this.scared = ease(this.scared, air && o.vy < -10 ? 1 : 0, 10)
    // somebody talks, a light goes on: the eyes jump there, the head comes after them, but it never turns so far that we lose the face
    const neck = put(chest, [0.004, NECK - r.shrug * 0.5, 0]), usual = side * (30 + (match ? 0 : 4)); this.seeing = ease(this.seeing, r.look ? 1 : 0, 9); let wantTurn = usual, wantUp = 0
    if (r.look) { const q = own(r.look), d = sub(q, add(neck, [0, HEAD[1] - NECK, 0])), a = Math.atan2(d[2], d[0]) * 57.3; wantTurn = side > 0 ? clamp(a, 22, 62) : clamp(a, -62, -22); wantUp = clamp(Math.atan2(d[1], Math.hypot(d[0], d[2])) * 57.3, -26, 24) * 0.75 }
    const facing = this.gaze.to(wantTurn, dt), up = this.pitch.to(wantUp, dt), quiet = 1 - this.seeing
    const head = chain(shift(neck), tilt(0.25), turn('y', -mix(usual, facing, this.seeing) + this.look * quiet - r.turn), turn('z', nod * 0.09 + nodding * quiet + 1.2 * breath * still + go * run * wave * -1.6 + this.up * 9 + up + r.nod), turn('x', side * (match ? 3 : -2) + still * 2 * Math.sin(t * 0.7) + r.tilt), shift([-0.004, -NECK, 0]))
    const bones: Bone[] = Array.from({ length: bonesFor(this.who) }, () => chest); bones[B.hips] = hips; bones[B.waist] = waist; bones[B.neck] = chain(shift(neck), tilt(0.55), shift([-0.004, -NECK, 0])); bones[B.head] = bones[B.face] = head

    // ---- the legs: from where each boot is to the knee that fits
    const solids: Solid[] = [], lifted = [0, 0], fall = soft(3, -7, o.vy)
    for (const s of [0, 1] as const) {
      const z = s ? -1 : 1, hip = put(hips, [0, HIP[0], HIP[1] * z]), first = this.lead === s, b = stands(this.boots[s]!); let foot: V3 = [b[0], b[1] + hop, this.boots[s]!.tip - Math.min(24, hop * 420)], out = b[2]
      if (match && still > 0.9 && s === 1 && this.boots[0]!.k >= 1 && this.boots[1]!.k >= 1) { const m = moment(t, 8.5, 65), x = t - m.from - 1, k = soft(0, 0.35, x) * soft(1.9, 1.5, x); if (k > 0) { foot = mix3(foot, [-0.1, 0.2 + 0.035 * Math.sin(x * 19), -38], k); out = mix(out, 0.05, k) } } // the Match scratches one calf with the other boot
      if (this.aired > 0.01) { let a: V3 = match ? (first ? mix3([0.25, high - 0.25, 6], [0.13, high - 0.42, 8], fall) : mix3([-0.31, high - 0.33, -62], [-0.07, high - 0.4, -14], fall)) : first ? mix3([0.1, high - 0.33, -8], [0.12, high - 0.43, 12], fall) : mix3([-0.12, high - 0.32, -40], [-0.02, high - 0.42, -4], fall); 
        // off they go: the leg that stood stays long and points at the place it pushed off from, over the tips of the toes, and only then it comes along. Whoever jumps from standing pushes with both
        const knee = first && v > 1.5, stays = 1 - soft(first ? 0.02 : 0.05, first ? 0.1 : 0.16, this.airTime), [x, y, side0] = this.off[s], q = inBody([this.way + x - (knee ? 0 : this.gone), y, side0]), stood: V3 = knee ? [q[0], q[1], -20] : [q[0], this.offAt - base + 0.12, -52]
        if (stays > 0.01 && air) { const d = sub([stood[0], stood[1], hip[2]], hip), far = Math.hypot(d[0], d[1]), k = Math.min(1, 0.464 / far); a = mix3(a, [hip[0] + d[0] * k, hip[1] + d[1] * k, stood[2]], stays) }
        const w = this.aired * (1 - this.reaches); if (air) foot = [foot[0], foot[1] + 0.03 * this.reaches, foot[2]]; foot = mix3(foot, a, w); out = mix(out, z * 0.075, w) }
      if (this.climb > 0.01) { const k = Math.sin(this.last.y * 5 + (s ? Math.PI : 0)); foot = mix3(foot, [0.1, high - 0.27 + 0.07 * k, -25], this.climb); out = mix(out, z * 0.035, this.climb) }
      if (this.ride > 0.01) { foot = mix3(foot, [-0.16 - 0.05 * s + 0.03 * Math.sin(t * 5 + s), high - 0.41, -28], this.ride); out = mix(out, z * 0.05, this.ride) }
      const past = clamp(strays[s]!, -1.05, 1.05), way = deg / 57.3 - past * 0.7, l = legOf(CHILD, z, hips, hip, [foot[0], foot[1], out], foot[2], [Math.cos(way), 0.12, z * (match ? 0.1 : 0.22) - Math.sin(way)], [Math.cos(way), 0, -Math.sin(way)], (yaw - this.toes[s]!) * 57.3)
      bones[B.thigh[s]] = l.thigh; bones[B.knee[s]] = l.knee; bones[B.shin[s]] = l.shin; bones[B.foot[s]] = l.foot; lifted[s] = l.swung; solids.push({ a: hip, b: l.at[0], r: 0.088 }, { a: l.at[0], b: l.at[1], r: 0.078 })
    }
    for (const s of [0, 1]) { const own = lifted[s]!, other = lifted[1 - s]!; [Math.max(0, own * 0.55, other * 0.4), Math.min(0, own * 0.75, other * 0.4)].forEach((by, i) => { bones[B.skirt + s * 2 + i] = chain(hips, shift([0, HIP[0], 0]), turn('z', by), shift([0, -HIP[0], 0])) }) } // the skirt of the coat lies over the thighs

    // ---- the stick. It's heavy: it is carried low and close, its end sinks whenever the body goes up, and every few seconds it gets hoisted again. In a turn the body goes first and the stick comes after it, low over the street, swings a little too far and comes back
    const rest = moment(t, 6.5, 69), tired = (t - rest.from) / 6.5, sag = still * heavy * (-3.5 * tired + 9 * soft(0, 0.03, tired) * soft(0.11, 0.04, tired)), dip = (this.sweep = soft(0.3, 0.9, Math.sin(swung)) * (1 - aloft)), bend = clamp(this.load.to(0, dt), -24, 16)
    this.hoist = still * heavy * soft(0, 0.03, tired) * soft(0.11, 0.04, tired)
    // something in the way: the stick goes up beside the far shoulder in time, before the lantern can touch it
    this.tuck = ease(this.tuck, clamp((Math.acos(clamp(((o.room ?? 9) - v * 0.13 - 0.44) / POLE[1], 0.05, 1)) * 57.3 - 30) / 42), 15)
    let angle = mix(mix(mix(42, 34, run * go) + this.flying * 5 + 1.2 * breath * still + sag - crouch * 10, 70, this.up), 17, dip * (1 - this.up)) + bend, grip = put(chest, mix3(mix3([0.225 - 0.05 * dip, 0.672, -0.085 * staff], [0.22 - 0.05 * dip, 0.655, -0.115 * staff], run * go), [0.24, 0.86, -0.075 * staff], this.up)), plan = (yaw - swung) * 57.3; this.beside = mix(0.4, 0.14, Math.max(this.up, run * go * 0.7))
    const straight = Math.max(this.tuck, tall); if (straight > 0.005) { angle = mix(angle, 88, straight); grip = mix3(grip, put(chest, [0.1 - 0.02 * tall, 0.75 + 0.36 * tall, -0.265 * staff]), straight); plan = mix(plan, 0, straight) }
    if (back > 0.005) { angle = mix(angle, 33 + bend, back); grip = mix3(grip, put(chest, [0.15, 0.77, -0.2 * staff]), back) } // on the shoulder, held further down, so that the lantern hangs free behind their back
    if (aloft > 0.005) { // beside the head, on the side away from us. While the body turns under it the stick stays where it is, behind the head, and goes from one hand into the other. Happy, they hold it out in front of the hood, so one sees the whole hand and the lantern hangs beside them
      const change = 1 - staff * staff, shown = this.proud = ease(this.proud, this.under ? 0 : clamp(this.glad), 9), fist = mix3([-0.03 - 0.2 * change, 1.05 - 0.1 * change, -0.26 * staff], [0.165, 0.95, -0.25 * staff], shown)
      angle = mix(angle, mix(88, 78, shown), aloft); grip = mix3(grip, put(chest, fist), aloft); plan = mix(plan, 0, soft(0.65, 0.95, aloft))
    }
    if (r.fear > 0.005) { angle += 13 * r.fear; grip = add(grip, aim(chest, [-0.045, 0.02, 0]), r.fear) }
    if (this.climb > 0.01) angle = mix(angle, 56, this.climb); if (this.ride > 0.01) { grip = mix3(grip, [0.25, high + 0.46, -0.02], this.ride); angle = mix(angle, 80, this.ride); plan = mix(plan, staff * 5, this.ride) } // riding, the end of the pole is hooked over the line, 1.8 m above the boots (move/body.ts), and we hang from it
    if (!air && !hangs) { const least = Math.asin(clamp((0.72 + this.uphill - grip[1]) / POLE[1], -0.4, 0.9)) * 57.3; angle = least + Math.log(1 + Math.exp((angle - least) * 0.35)) / 0.35 } // its end never comes so low that the lantern would touch the street
    { // nobody whips a heavy stick round. On its way over the head it goes in one line, never faster than an arm can turn it, whatever was wanted in between
      const s = this.stick, a = angle / 57.3, c = yaw - plan / 57.3, want: V3 = [Math.cos(a) * Math.cos(c), Math.sin(a), Math.cos(a) * Math.sin(c)], far = Math.acos(clamp(s.way[0] * want[0] + s.way[1] * want[1] + s.way[2] * want[2], -1, 1)), most = dt * (aloft > 0.005 ? 9 : 17), part = this.first || far < most ? 1 : most / far
      if (part < 1) { const now = unit(mix3(s.way, want, part)), flat = Math.hypot(now[0], now[2]); angle = Math.atan2(now[1], flat) * 57.3; if (flat > 0.12) plan = (yaw - Math.atan2(now[2], now[0])) * 57.3; s.way = now } else s.way = want
      const step = Math.hypot(...sub(grip, s.fist)), reach = dt * 4.5; if (!this.first && aloft > 0.005 && step > reach) grip = mix3(s.fist, grip, reach / step); s.fist = grip
    }
    const pole = chain(shift(grip), turn('y', plan), turn('z', angle - 90), shift([0, slide, 0])), rod = chain(pole, shift([bow(BEND), BEND, 0]), turn('z', clamp(bend * 0.3, -5, 5)), shift([-bow(BEND), -BEND, 0])), along: V3 = [pole[1], pole[5], pole[9]]; bones[B.pole] = pole; bones[B.rod] = rod
    { const rise = (grip[1] - l.grip) / dt, jolt = clamp(rise - l.rise, -0.8, 0.8) * 0.5 + clamp(o.vy - l.vy, -14, 14) * (air || l.air ? 0.26 : 0); if (!this.first) this.load.v -= (jolt / POLE[1]) * 57.3; l.grip = grip[1]; l.rise = rise }

    // ---- the arms and the hands that hold it. The far hand carries, the near one holds down the end
    for (const s of [0, 1] as const) {
      const z = s ? -1 : 1, h = HANDS[s], front = 0.5 + 0.5 * (s ? staff : -staff), free = loose * soft(1, 0.4, front), fist = back * r.hands[s].up, more = fist > 0.005 ? pumped(r.hands[s], fist, z) : r.hands[s], sh = put(chest, [0, SHOULDER[0] + r.shrug, SHOULDER[1] * z]), out = aim(chest, mix3([-0.7, -0.55, z * mix(0.55, 0.35, free)], more.elbow, more.much * free))
      const on = put(pole, [0, -BEHIND * (1 - front) - slide, 0]); let e = knee(sh, on, UPPER, FORE, out), held = seize(h, THICK, on, along, e); e = knee(sh, held.wrist, UPPER, FORE, out); held = seize(h, THICK, on, along, e)
      let wrist = held.wrist; const beat = -Math.cos((this.phase + (s ? 0.5 : 0)) * Math.PI * 2)
      if (free > 0.01) wrist = mix3(wrist, mix3(put(chest, [0.03 + 0.2 * beat, 0.605 + 0.075 * beat * beat + 0.03 * beat, 0.15 * z]), put(chest, mix3([0.24, 0.73, 0.26 * z], [0.15, 0.755, 0.35 * z], fall)), this.flying), free)
      if (more.much * free > 0.01) wrist = mix3(wrist, put(chest, armUp(CHILD, more, more.at, z)), more.much * free)
      let climbing = 0; if (front < 0.5 && this.climb > 0.01) { climbing = this.climb; wrist = mix3(wrist, [0.07, high + 0.5 + 0.1 * Math.sin(this.last.y * 5), 0.02], this.climb) }
      const arm = armOf(CHILD, z, sh, wrist, out), w = arm.at[1]; e = arm.at[0]; bones[B.upper[s]] = arm.upper; bones[B.elbow[s]] = arm.elbow; bones[B.fore[s]] = arm.fore
      const let0 = Math.max(free, climbing), hand = swing(chain(shift(sub(w, wrist)), held.hand), arm.hanging, soft(0.05, 0.6, let0)); fingers(h, { closed: mix(mix(1, 0.45, soft(0, 0.35, let0)), 0.12, more.much * free * (1 - fist)), r: mix(THICK, 0.016, let0), flat: Math.max(this.flying * free * 0.5, more.much * free * 0.8 * (1 - fist)) }).forEach((q, i) => { bones[B.hand[s] + i] = chain(hand, q) })
      solids.push({ a: sh, b: e, r: 0.082 }, { a: e, b: w, r: 0.08 }, { a: w, b: put(hand, [0.01, WRIST - 0.075, SHOULDER[1] * z]), r: 0.064 })
    }
    solids.push({ a: put(pole, [0, POLE[0], 0]), b: put(pole, [0, 0.12, 0]), r: 0.045 }, { a: put(hips, [0, 0.46, 0]), b: put(chest, [0, 0.72, 0]), r: match ? 0.128 : 0.142 }, { a: put(chest, [0, 0.72, 0.05]), b: put(chest, [0, 0.8, 0.02]), r: 0.12 }, { a: put(chest, [0, 0.72, -0.05]), b: put(chest, [0, 0.8, -0.02]), r: 0.12 }, { a: put(head, [-0.02, 1.09, 0]), b: put(head, [-0.1, 1.11, 0]), r: 0.225 })

    // ---- everything that hangs. It lives in the street, not on the body: when we turn round, it comes after us
    const face = turn('y', (-yaw * 180) / Math.PI), far = Math.hypot(this.group.position.x - l.x, this.group.position.y - l.y) > 2.5, blow = clamp((o.wind ?? 0) - o.v, -7.5, 7.5), airs = { wind: [blow, clamp(-o.vy, -3, 4.3), 0] as V3, push: [clamp((o.v - l.v) * 0.45, -3.4, 3.4), clamp((air || l.air ? o.vy - l.vy : 0) * 0.3, -2.4, 2.4), 0] as V3, floor: air || hangs ? undefined : 0.015, time: t }
    const inStreet = (b: Bone, p: V3): V3 => put(face, put(b, p)), firm = solids.map(q => ({ a: put(face, q.a), b: put(face, q.b), r: q.r })), tipRest = TIP[this.who].map(([c]): V3 => [c[0], c[1], 0]), calm = this.first || far; this.first = false
    const home = { tip: tipRest.map(p => inStreet(head, p)), cape: this.capeRest.map(p => inStreet(chest, p)), ends: ENDS[this.who].map(e => Array.from({ length: LINKS }, (_, j) => (j ? add(inStreet(bones[B.neck]!, e.from), [0, -j * e.link, 0]) : inStreet(bones[B.neck]!, e.from)))), lamp: inStreet(rod, [bow(POLE[1] - 0.03), POLE[1] - 0.03, 0]) }
    if (calm) { this.tip.calm(home.tip); this.cape.calm(home.cape); this.ends.forEach((e, i) => e.calm(home.ends[i]!)); this.rope.calm([home.lamp, add(home.lamp, [0, -HANG, 0])]) }
    // in a fall the air blows the end of the scarf up, and it goes behind the hood: never across the face
    const turnedHead = axes(chain(face, head)), drop = air ? clamp(-o.vy / 7) : 0, wool = drop ? { ...airs, wind: [mix(blow, -4.5 * turnedHead[0][0], drop), airs.wind[1] * (1 - 0.3 * drop), -4.5 * turnedHead[0][2] * drop] as V3 } : airs
    this.tip.move(dt, home.tip, airs, []); this.cape.move(dt, home.cape, airs, firm); this.ends.forEach((e, i) => e.move(dt, home.ends[i]!, wool, firm.slice(-4))); this.rope.move(dt, [home.lamp, add(home.lamp, [0, -HANG, 0])], { ...airs, wind: [blow * 0.6, 0, 0], floor: air || hangs ? undefined : 0.235 + this.uphill }, [])

    // ---- from here to the street: one matrix for each bone
    this.group.rotation.set(0, o.yaw ?? 0, 0); this.group.updateMatrixWorld(true); const e = this.group.matrixWorld.elements, place: Bone = [e[0]!, e[4]!, e[8]!, e[12]!, e[1]!, e[5]!, e[9]!, e[13]!, e[2]!, e[6]!, e[10]!, e[14]!], body = chain(place, face), all: Bone[] = bones.map((b, i) => (i < B.lamp || (i >= B.face && i < B.end) ? chain(body, b) : b))
    const q = this.tip.p
    TIP[this.who].forEach(([c], i) => { const was = unit(sub(i < 3 ? tipRest[i + 1]! : tipRest[i]!, i < 3 ? tipRest[i]! : tipRest[i - 1]!)), is = unit(sub(i < 3 ? q[i + 1]! : q[i]!, i < 3 ? q[i]! : q[i - 1]!)), z: V3 = [0, 0, 1], zNow = turnedHead[2], r = lie(z, was), n = lie(zNow, is); all[B.tip + i] = chain(place, from(r, [c[0], c[1], 0], n, q[i]!)) })
    this.ends.forEach((h, n) => { // the end of the scarf. The wave that runs down it turns the wool a little on the way, so one sees its other side
      const link = ENDS[this.who][n]!, r = lie([0, 0, 1], [0, -1, 0]), across = turnedHead[2]
      h.p.forEach((p, j) => {
        const d = unit(sub(h.p[Math.min(LINKS - 1, j + 1)]!, h.p[Math.max(0, j - 1)]!)), flies = Math.abs(d[0]), flat = unit(add([across[0] * 0.5, 1.3 * flies, 0.35], across, 1 - flies * 0.8)), twist = 0.85 * flies * Math.sin(h.beat - (j / (LINKS - 1)) * Hanging.BEHIND + 1.2)
        all[B.end + n * LINKS + j] = chain(place, from(r, add(link.from, [0, -j * link.link, 0]), lie(add(mix3([0, 0, 0], flat, Math.cos(twist)), cross(d, flat), Math.sin(twist)), d), p))
      })
    })
    const lies = this.net(this.cape.p); this.cape.p.forEach((p, i) => { all[B.cape + i] = chain(place, from(this.capeLies[i]!, this.capeRest[i]!, lies[i]!, p)) })
    // ---- the lantern hangs from the end of the pole and swings like the heavy thing it is
    const [ring, weight] = this.rope.p as [V3, V3], off = sub(weight, ring), d = unit([-clamp(off[0], -0.25, 0.25), Math.max(-off[1], 0.3), -clamp(off[2], -0.07, 0.07)]), wide = unit([d[1], -d[0], 0]); this.lamp = all[B.lamp] = chain(place, bone(wide, d, unit(cross(wide, d)), ring)); this.light.set(...put(place, add(ring, d, -0.38))); this.body.pose(all)
    // ---- the face
    this.glad = r.joy * (air || hangs ? 0 : 1); const mood: Mood = r.mood ? r.mood : this.scared > 0.5 ? 'scared' : this.up > 0.6 ? 'busy' : air && o.vy > 1 && this.airTime > 0.05 ? 'glad' : 'calm'
    const shown = faceAt(t, { mood, flinch: r.flinch, aside: mix((glance - this.look) / -14, (wantTurn - facing) / 26, this.seeing), seed: match ? 1 : 2 }), grin = moment(t, 12, 68) // the eyes are there first, the head comes after them
    if (mood === 'calm' && shown.mouth === 'rest' && still > 0.6 && !(t - grin.from < 2.4)) shown.mouth = 'm' // standing around, their lips are closed. The big grin comes in a run, now and then, and when there's a reason
    show(this.body, shown)
    this.body.pick(3, this.pane)
    l.v = o.v; l.vy = o.vy; l.air = air; l.x = this.group.position.x; l.y = this.group.position.y
  }
  /** Works out its light. After the lamps of this picture are known. */
  lit(w: { zone: number; camera: PerspectiveCamera; s?: number; z?: number; ground?: number }): void { const p = this.group.position; this.body.light({ at: MIDDLE.set(p.x, p.y + 0.75, p.z), time: this.clock, ...w }) }
  dispose(): void { this.body.dispose(); this.group.removeFromParent() }
}
const MIDDLE = new Vector3()
/** With the stick on the shoulder only the far arm is free, and thrown up it would vanish behind the head. So it cheers in front, with a fist */
const pumped = (l: Lift, k: number, z: 1 | -1): Lift => ({ at: mix3(l.at, [0.25, l.at[1] - 0.02, 0.11 * z], k), elbow: mix3(l.elbow, [-0.4, -0.8, 0.5 * z], k), much: l.much, up: l.up * (1 - k) })
