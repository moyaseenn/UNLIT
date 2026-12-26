// The flame that lives in our lantern and reads the code: its body, and what it feels. How real fire moves, with films and numbers: docs/research/real/flame.md. How it is painted: flame-paint.ts.
// Nobody animates it. Its body hangs on where its foot was: hot gas leaves the foot, rises, and the wind and the foot's own way decide where it is by the time it gets to the tip.
// So it leans when it moves, trails like a comet when it flies, comes up again when it stands, and swings a little past. The rest is its beat, about three times a second for a flame as wide as this one, and no beat is like
// the one before: bulges and bends start at its shoulders and run up it with the gas, faster the higher they get, the top grows long, tears off and drops back. All that happens over its face: the part where its eyes are stays calm.
// (Measured next to a real fire of its size, picture by picture: docs/research/real/flame.md.) Two of its flames it has learned to use: they are its arms. They point at the word it reads and go over its head when a line is wrong.
import { Group, Vector3, type PerspectiveCamera, type Vector4 } from 'three'
import type { Ink } from '../../render/ink'
import { ARM, ARMS_AT, CAP, CAPS, card, FRONT_AT, LICKS, LICKS_AT, SPINE } from './flame-paint'

/** calm: nothing to do. work: it reads, or works something out. wide: a surprise. shut: it doesn't look. proud: it worked. flat: that can't be all. sad: it didn't work. wrong: this line is broken, it ducks. holds: its lantern is thrown about and it holds on to the glass with both hands. hello: it waves */
export type Mood = 'calm' | 'work' | 'wide' | 'shut' | 'proud' | 'flat' | 'sad' | 'wrong' | 'holds' | 'hello'

/** A feeling, as numbers. It is in the fire first and in the face second. */
interface Feel {
  /** how tall and wide it is, 1 at rest */ tall: number; wide: number
  /** how much its height swings, and how fast, 1 = as fast as a flame of its size */ beat: number; rate: number
  /** how far the flames lick out of it, and how much its tip curls over */ licks: number; curl: number
  /** blue, from the foot up */ cold: number; shine: number
  /** eyes: how far open, how big; or a closed line (1) that bends up (1, glad) or down (-1, asleep) */ eyes: number; big: number; arc: number; bend: number
  /** how big the dark middle of the eye is: small when it's frightened, big when it likes something */ pupil: number
  /** brows: more than 0 is down in the middle (it thinks), less than 0 up (it worries). lifted */ brow: number; lift: number
  open: number; smile: number; mouth: number; cheeks: number
  /** its arms, in radians: how far they are up (0 they hang, 1.57 straight out, 3.14 over its head) and how far they are bent at the elbow, more than 0 upwards. How long they are */ arms: number; elbow: number; reach: number
  /** 1: the arm on that side points at what it looks at, and the other hand goes to its chin */ point: number
  /** how far it leans towards what it looks at */ lean: number; shiver: number
  /** 1: one arm goes up and waves */ wave: number
}
const CALM: Feel = { tall: 1, wide: 1, beat: 0.075, rate: 1, licks: 0.95, curl: 0.8, cold: 0, shine: 1, eyes: 0.88, big: 1, arc: 0, bend: 0, pupil: 1, brow: -0.1, lift: 0, open: 0, smile: 0.9, mouth: 1, cheeks: 0.25, arms: 0.98, elbow: 0.55, reach: 1, point: 0, lean: 0.25, shiver: 0, wave: 0 }
export const FEEL: Record<Mood, Feel> = {
  calm: CALM,
  work: { ...CALM, tall: 1.08, wide: 0.95, beat: 0.09, rate: 1.15, licks: 1.05, curl: 0.2, eyes: 0.84, brow: 0.42, lift: -0.3, smile: 0.25, mouth: 0.75, cheeks: 0, arms: 0.75, elbow: 2.55, point: 1, lean: 0.85 },
  wide: { ...CALM, tall: 1.32, wide: 0.9, beat: 0.15, rate: 1.4, licks: 1.6, curl: 0, eyes: 1, big: 1.2, pupil: 0.62, lift: 0.9, brow: -0.15, open: 0.85, smile: 0, mouth: 0.6, cheeks: 0, arms: 1.7, elbow: 0.75, reach: 1.1, lean: -0.25 },
  shut: { ...CALM, tall: 0.93, wide: 1.03, beat: 0.045, rate: 0.7, licks: 0.55, curl: 1, eyes: 0, arc: 1, bend: -1, smile: 0.6, mouth: 0.75, arms: 0.8, elbow: 0.3, lean: 0 },
  proud: { ...CALM, tall: 1.22, wide: 1.07, beat: 0.13, rate: 1.2, licks: 1.45, curl: 0.45, shine: 1.02, eyes: 0, arc: 1, bend: 1, lift: 0.45, open: 0.65, smile: 1.3, mouth: 1.3, cheeks: 1, arms: 1.95, elbow: 0.5, reach: 1.15, lean: 0.1 },
  flat: { ...CALM, tall: 0.82, wide: 1.1, beat: 0.03, rate: 0.7, licks: 0.62, curl: 0.35, eyes: 0.5, brow: 0.16, lift: -0.55, smile: -0.15, mouth: 0.95, cheeks: 0, arms: 1.15, elbow: -2.1, reach: 0.95, lean: 0.1 },
  sad: { ...CALM, tall: 0.74, wide: 0.96, beat: 0.03, rate: 0.6, licks: 0.55, curl: 1.7, cold: 0.16, shine: 0.92, eyes: 0.72, pupil: 1.12, brow: -0.55, lift: 0.05, smile: -1, mouth: 0.8, cheeks: 0, arms: 0.5, elbow: 0.05, reach: 0.9, lean: 0.1 },
  wrong: { ...CALM, tall: 0.62, wide: 0.98, beat: 0.07, rate: 1.9, licks: 0.85, curl: 0.2, cold: 0.95, eyes: 1, big: 1.14, pupil: 0.66, brow: -0.5, lift: 0.5, open: 0.28, smile: -0.7, mouth: 0.62, cheeks: 0, arms: 2.15, elbow: 1.35, reach: 0.95, lean: 0.6, shiver: 1 },
  holds: { ...CALM, tall: 0.9, wide: 1.06, beat: 0.06, rate: 1.3, licks: 1.1, eyes: 0.95, big: 1.06, pupil: 0.86, brow: -0.25, lift: 0.4, smile: 0.35, mouth: 0.8, cheeks: 0, arms: 1.72, elbow: 0.25, reach: 1.2, lean: 0.15 },
  hello: { ...CALM, tall: 1.08, licks: 1.15, eyes: 0.95, lift: 0.5, open: 0.4, smile: 1.25, mouth: 1.1, cheeks: 0.8, arms: 0.95, elbow: 0.4, lean: 0, wave: 1 },
}
const PARTS = Object.keys(CALM) as (keyof Feel)[]
/** what springs a little past where it wants to go, like anything soft. Everything else gets there and stops */
const SOFT: ReadonlySet<keyof Feel> = new Set(['tall', 'wide', 'licks', 'curl', 'big', 'lift', 'arms', 'elbow'])

const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x)), mix = (a: number, b: number, t: number): number => a + (b - a) * t, TAU = Math.PI * 2
const soft = (a: number, b: number, x: number): number => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
const chance = (n: number): number => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x) }
/** a number between -1 and 1 that wanders and never goes the same way twice: at every whole t it is somewhere else, and it gets there softly. n: which one of them */
const wanders = (t: number, n: number): number => { const i = Math.floor(t), u = t - i, a = chance(i * 1.31 + n * 57.3), b = chance((i + 1) * 1.31 + n * 57.3); return (a + (b - a) * u * u * (3 - 2 * u)) * 2 - 1 }
/** where in a beat the top is highest and tears off, and how long it takes to drop back. Then it is low for a moment */
const TEARS = 0.7, DROPS = 0.22
/** how high its top gets in a beat, and how low it is before that, about -1 to 1. Different every time, and now and then a beat is hardly one */
const peak = (k: number): number => -0.15 + 1.35 * chance(k * 2.9 + 0.7), low = (k: number): number => -0.45 - 0.65 * chance(k * 1.9 + 0.3)
/** how high it is right now: it climbs, a high one faster and faster (the gas in it doesn't stop when it tears), and drops back much faster than it came */
const top = (beats: number): number => { const k = Math.floor(beats), t = beats - k, high = peak(k), u = Math.min(1, t / TEARS); return t < TEARS ? mix(low(k), high, mix(soft(0, 1, u), u ** 1.7, soft(0.1, 0.5, high))) : mix(high, low(k + 1), soft(TEARS, TEARS + DROPS, t)) }
/** It burns like a fire this high (metres), wherever it stands. On the board it is only 9 cm, but there we see it from close by, and a real flame that small beats six times a second: next to words somebody reads that only flickers */
const LIKE = 0.3
/** whoever told their computer that they want less motion gets a flame that hardly flickers */
const less = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
type P = [number, number]
const turned = (d: P, a: number): P => { const c = Math.cos(a), s = Math.sin(a); return [d[0] * c - d[1] * s, d[0] * s + d[1] * c] }
const unit = (x: number, y: number): P => { const l = Math.hypot(x, y) || 1; return [x / l, y / l] }

class Spring {
  v = 0
  /** w: how fast (radians a second), z: 1 stops dead, less swings past */
  constructor(public x: number, private w: number, private z: number) {}
  to(goal: number, dt: number): number { if (!Number.isFinite(goal)) goal = 0; if (!Number.isFinite(this.x + this.v)) { this.x = goal; this.v = 0 } for (let n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; n > 0; n--) { this.v += (-(this.x - goal) * this.w * this.w - 2 * this.z * this.w * this.v) * h; this.x += this.v * h } return this.x }
}

/** along its body, from the foot to the tip: where the points of its spine are, how thick it is there standing and flying. What is over TOP burns wild, what is under it is its face and stays where it is */
const TOP = 0.44, OVER = 1 - TOP, AT = [0, 0.1, 0.2, 0.32, TOP, 0.56, 0.68, 0.79, 0.9, 1], STANDS = [0.18, 0.40, 0.66, 0.91, 1, 0.84, 0.56, 0.34, 0.16, 0], FLIES = [0.9, 1.08, 1, 0.78, 0.57, 0.42, 0.3, 0.195, 0.1, 0], FACE = AT.indexOf(TOP)
/** the same for what is over TOP, 0 to 1 from there to the tip. And what tears off there: where the points of its spine are, from the neck to its own tip, and how thick it is: thin at both ends, because it is pulled out of the rest */
const UPPER = AT.slice(FACE + 1).map(s => (s - TOP) / OVER), PIECE = [0.22, 0.46, 0.74, 1], THICK = [0.15, 0.23, 0.16, 0]
/** a number of a row at any place between its points */
const along = (at: readonly number[], v: readonly number[], x: number): number => { let i = 1; while (i < at.length - 1 && at[i]! < x) i++; return mix(v[i - 1]!, v[i]!, clamp((x - at[i - 1]!) / (at[i]! - at[i - 1]!))) }
/** the flames that lick out of it: which side, where they start, how far out they go first, how long and wide they get, and how many of them there are in a beat. Each one is born low, runs up the edge, stretches, lets go and is gone, and the next one from there
 * is another one: other side, other place, other size, and now and then none. So there is never the same crown on it. Two of them (the ones from under a tenth) spread over the ground from its foot, so it is a fire down there as well and no egg */
const LICK = [{ side: -1, from: 0.24, out: 0.62, long: 0.44, wide: 0.088, every: 0.79, seed: 0.13 }, { side: 1, from: 0.3, out: 0.58, long: 0.41, wide: 0.08, every: 0.89, seed: 0.62 }, { side: 1, from: 0.14, out: 0.85, long: 0.36, wide: 0.07, every: 0.71, seed: 0.35 }, { side: -1, from: 0.46, out: 0.5, long: 0.4, wide: 0.06, every: 1.09, seed: 0.88 }, { side: 1, from: 0.52, out: 0.45, long: 0.36, wide: 0.052, every: 1.21, seed: 0.5 }, { side: -1, from: 0.02, out: 1.25, long: 0.4, wide: 0.07, every: 0.59, seed: 0.27 }, { side: 1, from: 0.03, out: 1.2, long: 0.35, wide: 0.064, every: 0.66, seed: 0.71 },
  { side: -1, from: 0.11, out: 0.8, long: 0.4, wide: 0.082, every: 0.74, seed: 0.76 }]
/** the small ones in front of its belly: how far beside the middle, how long and wide, how many beats they live. The one in the middle stays under its mouth */
const FRONT = [{ x: -0.62, long: 0.36, wide: 0.075, every: 0.49, seed: 0.4 }, { x: 0.66, long: 0.31, wide: 0.068, every: 0.57, seed: 0.05 }, { x: 0.12, long: 0.17, wide: 0.06, every: 0.66, seed: 0.77 }]
const FREE = LICKS - LICK.length - CAPS + 1

/** The top of it that tore off, just as it was in that moment: a chain of points from its foot, how thick it is there, how far up the flame that was. It rises with the gas, is pulled long, cools down from below and falls to shreds (flame-paint.ts) */
interface Piece { at: Vector3; pts: P[]; r: number[]; s: number[]; age: number; life: number; seed: number; /** the letters it may not reach, how high they are in the world */ top: number }
/** what stays behind in the air when it flies: a small bit that is gone at once */
interface Torn { at: Vector3; go: Vector3; way: P; age: number; life: number; long: number; wide: number; bend: number; /** the letters it may not reach, how high they are in the world */ top: number }

/** What it is told, once for every picture. */
export interface Tell {
  camera: PerspectiveCamera
  /** where its foot is, in the world */ at: Vector3
  /** how high it stands when it is calm, in metres */ high: number
  mood: Mood
  /** what it looks at, from its own eyes: right and up, -1 to 1 */ look?: P
  /** the wind that gets to it, metres a second */ wind?: Vector3
  /** in the glass of a lantern no wind gets to it and its air comes along with it. up: which way the lantern hangs */ up?: Vector3
  /** how big that glass is: from the wick up to the iron roof, half as wide as it is at its ends and in the middle, half as wide as the roof is, in metres. Without it nothing holds the flame in */ glass?: readonly [number, number, number, number]
  /** so many metres of glass or iron are between it and us: it shines through them */ behind?: number
  /** it squeezes out through the chimney of a lantern, or in: how that hangs, how big it looks from where the flame is (1 = just as far away), and how many metres nearer to us than the flame its glass is. In the glass we see it, under the iron roof we don't, and over it it comes out thin and gets wide again */ chimney?: { wick: Vector3; up: Vector3; scale: number; near: number }
  /** it walks and hops about on the board: then it stays upright and only leans. It flies: then it trails like a comet, a little more than a real one would */ goes?: 'walks' | 'flies'
  /** it is talking: 0 to 1, how far its mouth is open right now */ talk?: number
  /** it was put somewhere else, it didn't move there */ put?: boolean
  /** a fire without a face that flies and leaves sparks behind */ trail?: boolean
  /** so many metres are free over its foot, up to the letters it stands under: it burns no higher than that, like a flame under a pot */ head?: number
  /** so many metres are free on its right, there a word begins: that arm stays on its own side */ room?: number
}

/** a lantern's iron roof begins this high over its wick, and its chimney is this high (player/shape.ts) */
export const ROOF = 0.33, RING = 0.47

const RIGHT = new Vector3(), UP = new Vector3(), BACK = new Vector3(), V = new Vector3(), Q = new Vector3(), Q2 = new Vector3()

export class Fire {
  readonly group = new Group()
  /** the middle of its fire, in the world: this is where its light comes from */
  readonly light = new Vector3()
  /** how bright it burns, 1 = calm. It never changes by more than a twentieth, or your eyes get tired */
  bright = 1
  private card: ReturnType<typeof card>
  private feel: Record<keyof Feel, Spring>
  /** how fast its foot went, the newest first: right, up, seconds since then */
  private past: [number, number, number][] = []; private flew = 0; /** 1 in the air: then the gas burns hot all the way down and there is no blue at its foot */ private airs = 0; private wick = new Vector3(); private rode = false
  private last = new Vector3(); private fresh = true
  private beats: number; private clock = 0; private climbs = 0; private tore = 0; private press = 1; private crest = 0
  /** the beat in which its top tears off: which one that is, how far up its top half (0 to 1) the neck is, from which moment on it gets thin, and whether it has torn already */
  private cut: { beat: number; neck: number; from: number; torn: boolean } | null = null; private pieces: Piece[] = []
  private stretch = new Spring(0, 17, 0.3); private sway = new Spring(0, 15, 0.26); private tilt = new Spring(0, 16, 0.8)
  private eye: [Spring, Spring] = [new Spring(0, 24, 0.9), new Spring(0, 24, 0.9)]
  private lid = 0; private blinks = 1.4; private torn: Torn[] = []
  /** each arm: how far it is up, and how far it is bent. They get there a little late and a little too far, as anything on a string of gas would */
  private arms = [-1, 1].map(side => ({ side, up: new Spring(CALM.arms, 14, 0.4), bend: new Spring(CALM.elbow, 16, 0.5), points: new Spring(0, 18, 0.9) }))

  /** everything of it that is drawn, in metres right and up from its foot: left, bottom, right, top */
  readonly box: [number, number, number, number] = [0, 0, 0, 0]

  constructor(ink: Ink, private seed = 0.37, private face = true) {
    this.card = card(ink); this.group.add(this.card.solid, this.card.edge); this.beats = seed * 7
    this.feel = Object.fromEntries(PARTS.map(k => [k, new Spring(CALM[k], k === 'cold' ? 8 : SOFT.has(k) ? 15 : 18, SOFT.has(k) ? 0.42 : 1)])) as Record<keyof Feel, Spring>
  }

  /** It gets a push: more than 0 makes it tall and thin for a moment, less than 0 flat and wide. */
  kick(k: number): void { this.stretch.v += k * 9 }

  update(dt: number, o: Tell): void {
    // Once a place isn't a number, everything that swings would never be one again, and the card would stand there as a white block
    this.group.visible = Number.isFinite(o.at.x + o.at.y + o.at.z + o.high); if (!this.group.visible) { this.fresh = true; return }
    if (!Number.isFinite(this.last.x + this.last.y + this.last.z + this.beats + (this.past[0]?.[0] ?? 0) + (this.past[0]?.[1] ?? 0))) { this.fresh = true; if (!Number.isFinite(this.beats)) this.beats = 0 }
    if (!Number.isFinite(this.press + this.crest)) { this.press = 1; this.crest = 0 }
    dt = clamp(dt, 1e-3, 0.05); this.clock += dt
    const e = o.camera.matrixWorld.elements; RIGHT.set(e[0]!, e[1]!, e[2]!); UP.set(e[4]!, e[5]!, e[6]!); BACK.set(e[8]!, e[9]!, e[10]!)
    const f = {} as Feel; for (const k of PARTS) f[k] = this.feel[k].to(FEEL[o.mood][k], dt)
    const S = Math.max(0.01, o.high), glass = !!o.up // (nothing high burns endlessly fast, and is never seen again)

    // ---- how its foot moves. In the glass only a jolt counts, outside every metre
    if (this.fresh || o.put) { this.last.copy(o.at); this.past.length = 0; this.fresh = false; this.torn.length = this.pieces.length = 0 }
    V.copy(o.at).sub(this.last); this.last.copy(o.at)
    if (o.chimney) { const { wick, up } = o.chimney; if (this.rode) V.addScaledVector(Q.copy(wick).sub(this.wick), soft(RING + 0.3, RING, Q2.copy(o.at).sub(wick).dot(up)) * -1); this.wick.copy(wick) } this.rode = !!o.chimney // as long as it's in the lantern its air comes along with that
    V.divideScalar(dt); const old = this.past[0], vx = V.dot(RIGHT), vy = V.dot(UP), k = Math.min(1, dt * 40), held = o.goes === 'walks' ? Math.min(1, (0.72 * 1.25 * Math.sqrt(S / 0.3)) / Math.max(1e-3, Math.hypot(vx, vy))) : o.goes === 'flies' ? 1.5 : 1, nx = old ? old[0] + (vx * held - old[0]) * k : vx * held, ny = old ? old[1] + (vy * held - old[1]) * k : vy * held
    for (const p of this.past) p[2] += dt; this.past.unshift([nx, ny, 0]); while (this.past.length > 2 && this.past[this.past.length - 1]![2] > 0.6) this.past.pop()
    const jolt = old ? [clamp(nx - old[0], -3, 3), clamp(ny - old[1], -3, 3)] : [0, 0], size = Math.sqrt(S / 0.3)
    this.sway.v -= (jolt[0]! / size) * (glass ? 0.7 : 1.6); this.stretch.v -= (jolt[1]! / size) * (glass ? 1.1 : 2.6)
    const q = clamp(this.stretch.to(0, dt), -0.4, glass ? 0.16 : 0.5), sway = clamp(this.sway.to(0, dt), -0.5, 0.5)

    // ---- the gas: how fast it rises, and what it meets on the way
    const rises = 1.25 * size, takes = S / rises, then = (t: number): P => { const p = this.past; for (let i = 1; i < p.length; i++) if (p[i]![2] >= t) { const a = p[i - 1]!, b = p[i]!, u = clamp((t - a[2]) / Math.max(1e-4, b[2] - a[2])); return [mix(a[0], b[0], u), mix(a[1], b[1], u)] } const z = p[p.length - 1]!; return [z[0], z[1]] }
    // a lantern that leans towards us or away from us looks shorter, and the flame in it with it
    const long = glass ? Math.max(0.5, Math.hypot(o.up!.dot(RIGHT), o.up!.dot(UP))) : 1, leans = glass ? o.up!.dot(BACK) : 0
    const up: P = glass ? unit(o.up!.dot(RIGHT), o.up!.dot(UP)) : [0, 1], blown: P = o.wind && !glass ? [o.wind.dot(RIGHT) * 0.24, o.wind.dot(UP) * 0.24] : [0, 0]
    const look = o.look ?? [0, 0], lx = this.eye[0].to(clamp(look[0], -1, 1), dt), ly = this.eye[1].to(clamp(look[1], -1, 1), dt), ways: P[] = [], hard: number[] = []
    for (const s of AT) { const v = glass ? [0, 0] : then(s * takes * 1.15), x = up[0] * rises + blown[0] * (0.4 + s) - v[0]! + lx * f.lean * rises * 0.34 * s, y = up[1] * rises + blown[1] - v[1]!; hard.push(Math.hypot(x, y) / rises); const d = unit(x, y), b = ways[ways.length - 1]; ways.push(b ? unit(mix(b[0], d[0], 0.46), mix(b[1], d[1], 0.46)) : d) }
    const fast = (this.flew = glass ? this.flew * Math.exp(-dt * 13) : clamp((hard.reduce((a, b) => a + b, 0) / hard.length - 0.9) / 1.0, -0.12, 1.5)), fly = soft(0.25, 1.15, fast), longer = 1 + 0.5 * fast

    // ---- its beat. No two are just as long. how: how wild it is right now, 0.45 when it is calm. What moves it goes up with the gas: what is at the height s now left its shoulders `gas(s)` beats ago, and the higher the faster
    const like = this.face ? LIKE : S, now = Math.floor(this.beats), rate = (1.68 / Math.sqrt(0.6 * like)) * 0.78 * f.rate * (0.55 + 1.05 * chance(now * 1.7 + 0.9)) * (less?.matches ? 0.6 : 1); this.beats += dt * rate; this.climbs = (this.climbs + dt * rate * 3.4) % 1000
    const how = (1 - Math.exp(-8 * f.beat)) * (less?.matches ? 0.3 : 1) * (1 - 0.8 * fly), puff = top(this.beats), beat = Math.floor(this.beats), t = this.beats - beat, climbs = Math.sqrt(like * 0.3) / 1.25, lag = Math.min(1.1, climbs * rate * 0.95), gas = (s: number): number => this.beats - lag * s ** 0.7
    // its top half gets longer and shorter, its belly hardly. Under an iron roof it has less room to grow
    const grows = (p: number): number => glass ? 0.92 + how * p * 0.7 : 1.05 + (p < 0 ? 0.8 * (Math.exp(1.7 * how * p) - 1) : 1.25 * (1 - Math.exp(-2.3 * how * p)))
    // In most beats its top tears off. For a moment before that (at least four pictures, unless it is frightened) it gets a neck, thinner and thinner, and when that is nothing any more, all that is over it flies on by itself. What is left ends where the neck was
    let { cut } = this; if (cut && beat > cut.beat && cut.torn) cut = this.cut = null
    if (!cut && this.face && !o.chimney && fly < 0.2 && !less?.matches && peak(beat) > 0.62 - f.beat * 4) { const from = TEARS - clamp(0.09 * rate, 0.3, 0.52); if (t >= from && t < TEARS - 0.08) cut = this.cut = { beat, neck: 0.52 + 0.16 * chance(beat * 4.1), from: Math.max(from, t), torn: false } }
    if (cut && !cut.torn && fly > 0.45) cut = this.cut = null
    const tears = !!cut && !cut.torn && (beat > cut.beat || t >= TEARS), neck = cut && !cut.torn ? cut.neck : 1, thin = neck < 1 ? (tears ? 1 : clamp((t - cut!.from) / (TEARS - cut!.from)) ** 1.15) * soft(0.45, 0.2, fly) : 0
    const reach = !cut || (!cut.torn && !tears) ? grows(puff) : tears ? grows(peak(cut.beat)) : mix(cut.neck * grows(peak(cut.beat)), grows(low(cut.beat + 1)), soft(TEARS, TEARS + DROPS, t))
    const still = f.tall * (1 + q) * longer, high = S * Math.max(0.3, still) * long, grow = still * (TOP + OVER * grows(puff)), calm = (S * 0.27 * f.wide) / Math.max(0.5, (1 + q) * longer ** 0.3), belly = calm * (1 - 0.12 * how * puff), shake = f.shiver * Math.sin(this.clock * 61) * 0.012 * S

    // ---- the spine: from the foot along the gas. How far up a point is (chain) counts in its height at rest, so what moves up it doesn't care how long its top is right now: over 1 is higher than that
    const all = OVER * reach, chain = [...AT.slice(0, FACE + 1), ...UPPER.map(a => TOP + all * neck * a), ...(neck < 1 ? PIECE.map(a => TOP + all * (neck + (1 - neck) * a)) : [])], last = AT.length - 1
    // 1: it ducks, or stands under letters. Then its tongues are longer and further out and its middle doesn't swell much, or it would be a ball and no fire
    const ducks = clamp((1 - f.tall * this.press) / 0.35)
    // how thick its top half is so far up (0 to 1), if it is so long: at the end it is a point, a fire is never bald
    const form = (a: number, size: number): number => Math.min(belly * mix(along(AT, STANDS, TOP + OVER * a), along(AT, FLIES, TOP + OVER * a), fly), mix((1 - a) * size * high * 0.47, 1e3, fly))
    // bulges and necks run up it. Over its brows it never gets much thinner than its face, and nothing over that is much wider than what carries it, or it would look like a bottle
    const swells = (s: number): number => 1 + clamp(how * soft(0.3, 0.68, s) * (1.6 * wanders(gas(s) * 2.7 + this.seed * 31, 1) + 0.6 * wanders(gas(s) * 5.3, 2)), mix(-0.16, -0.6, soft(0.55, 0.85, s)), 0.8 - 0.6 * ducks)
    const shade: number[] = [], thick = chain.map((s, i) => {
      if (i <= FACE) { shade.push(s); return belly * mix(STANDS[i]!, FLIES[i]!, fly) * swells(s) }
      const body = i <= last, a = body ? UPPER[i - FACE - 1]! : PIECE[i - last - 1]!, whole = body ? a * neck : neck + (1 - neck) * a; shade.push(TOP + OVER * mix(whole, body ? a : 0.6 + 0.4 * a, thin))
      return mix(form(whole, all), body ? form(a, all * neck) : belly * THICK[i - last - 1]!, thin) * swells(s)
    }); for (let i = FACE + 1, least = thick[FACE]!; i <= last; i++) { thick[i] = Math.min(thick[i]!, least * 1.3); least = Math.min(least, thick[i]!) }
    // and bends run up it, and at rest its tip curls over like the point of a hood, to one side and then to the other
    const pts: P[] = [], bent: P[] = [], hood = f.curl * (1 - fly) * clamp(0.25 + 1.5 * wanders(this.beats * 0.31 + this.seed * 7, 3), -1, 1); let x = up[0] * thick[0]! * 0.92 + shake, y = up[1] * thick[0]! * 0.92
    chain.forEach((s, i) => {
      const d: P = i <= FACE ? ways[i]! : unit(along(AT, ways.map(w => w[0]), s), along(AT, ways.map(w => w[1]), s)), step = i ? (s - chain[i - 1]!) * (high - thick[0]! * 0.92) : 0; x += d[0] * step; y += d[1] * step
      const g = gas(s), wave = (0.62 * wanders(g * 1.9 + this.seed * 20, 4) + 0.38 * wanders(g * 4.3, 5)) * soft(0.3, 1, s) * how * 0.85, h = Math.max(0, (s - 0.55) / 0.45) ** 2, hook = h / (1 + 0.35 * h), side = (-0.04 * f.curl * (1 - fly) * Math.sin(Math.PI * Math.min(1, s)) + 0.15 * hood * hook + wave + sway * Math.min(1.1, s) ** 2 * 0.5) * S
      pts.push([x + d[1] * side, y - d[0] * side - Math.abs(hood) * hook * 0.05 * S])
    })
    // ---- through the chimney: only as wide as the glass, then as thin as the hole in the roof, and over that it swells again
    const hole = o.chimney, tube = hole && { at: [Q.copy(hole.wick).sub(o.camera.position).multiplyScalar(hole.scale).add(o.camera.position).sub(o.at).dot(RIGHT), Q.dot(UP)] as P, up: unit(hole.up.dot(RIGHT), hole.up.dot(UP)), long: Math.max(0.5, Math.hypot(hole.up.dot(RIGHT), hole.up.dot(UP))) }
    if (hole && tube) pts.forEach((p, i) => {
      const a = p[0] - tube.at[0], b = p[1] - tube.at[1], h = (a * tube.up[0] + b * tube.up[1]) / (hole.scale * tube.long), side = a * tube.up[1] - b * tube.up[0], free = (h < ROOF ? mix(0.115, 0.034, soft(ROOF - 0.12, ROOF, h)) : 0.034 + 0.42 * Math.max(0, h - RING)) * hole.scale, r = Math.min(thick[i]!, free), over = Math.abs(side) - (free - r)
      thick[i] = r; if (h < RING + 0.25 && over > 0) { const back = over * Math.sign(side) * (1 - soft(RING, RING + 0.25, h)); p[0] -= tube.up[1] * back; p[1] += tube.up[0] * back }
    })
    // under letters: its face goes only as high as it has to, and stays there, and what burns over it gets lower
    const sky = o.head === undefined ? 1e3 : Math.max(0.3 * o.head, o.head - 0.115 * S), most = o.room ?? 1e3, face = pts[FACE]![1]; if (face > sky * 0.56) for (const p of pts) p[1] *= (sky * 0.56) / face; const rest = Math.min(face, sky * 0.56), tall = Math.max(...pts.map(p => p[1])), room = Math.max(rest, sky - 0.07 * S), fits = tall > room ? (room - rest) / Math.max(1e-4, tall - rest) : 1 // (its tongues get a little higher than its middle, or it is a dome)
    this.press = Math.min(fits, this.press + (1 - this.press) * Math.min(1, dt * 9)); if (this.press < 0.999) for (const p of pts) if (p[1] > rest) p[1] = rest + (p[1] - rest) * this.press // (what is left when its top has torn off has room at once, and doesn't jump up into it)
    pts.forEach((p, i) => { if (i > FACE) p[0] = Math.min(p[0], most - thick[i]!) }) // (a word begins there)
    pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)]!, b = pts[Math.min(pts.length - 1, i + 1)]!; bent.push(unit(b[0] - a[0], b[1] - a[1])); void p })
    const on = (s: number): { p: P; d: P; r: number } => { let i = 1; while (i < last && chain[i]! < s) i++; const u = clamp((s - chain[i - 1]!) / (chain[i]! - chain[i - 1]!)), a = pts[i - 1]!, b = pts[i]!, c = bent[i - 1]!, g = bent[i]!; return { p: [mix(a[0], b[0], u), mix(a[1], b[1], u)], d: unit(mix(c[0], g[0], u), mix(c[1], g[1], u)), r: mix(thick[i - 1]!, thick[i]!, u) } }

    const u = this.card.u, AB = u.uAB!.value as Vector4[], RS = u.uRS!.value as Vector4[]; let n = 0; const { box } = this; box[0] = box[1] = 1e3; box[2] = box[3] = -1e3
    const put = (a: P, b: P, ra: number, rb: number, sa: number, sb: number): void => { AB[n]!.set(a[0], a[1], b[0], b[1]); RS[n++]!.set(ra, rb, sa, sb); if (ra + rb > 1e-4) for (const [p, r] of [[a, ra], [b, rb]] as const) { box[0] = Math.min(box[0], p[0] - r); box[1] = Math.min(box[1], p[1] - r); box[2] = Math.max(box[2], p[0] + r); box[3] = Math.max(box[3], p[1] + r) } }
    for (let i = 0; i < SPINE; i++) put(pts[i]!, pts[i + 1]!, thick[i]!, thick[i + 1]!, shade[i]!, shade[i + 1]!)
    // ---- its top. As long as its neck holds it is a part of the chain, and from then on it goes its own way: up with the gas, the tip a little faster than the rest, and the end below burns out first
    if (tears) { cut!.torn = true; const own = chain.map((_, i) => i).slice(last); this.pieces.push({ at: new Vector3().copy(o.at), pts: own.map(i => [...pts[i]!] as P), r: own.map((i, j) => (j ? thick[i]! : 0)), s: own.map(i => shade[i]!), age: 0, life: (0.17 + 0.09 * chance(cut!.beat * 6.7)) * (1 - 0.35 * f.cold), seed: cut!.beat * 1.7, top: o.at.dot(UP) + sky }); if (this.pieces.length >= CAPS) this.pieces.shift() }
    else if (neck < 1) for (let i = last; i < chain.length - 1; i++) put(pts[i]!, pts[i + 1]!, thick[i]!, thick[i + 1]!, shade[i]!, shade[i + 1]!)
    const tongues: [P, P, P, P, number, number][] = []; for (const piece of this.pieces) {
      const h = piece.age / piece.life, far = (S / climbs) * 0.95 * piece.age; Q.copy(piece.at).sub(o.at); const dx = Q.dot(RIGHT), dy = Q.dot(UP) + far, burnt = piece.pts.map((_, j) => clamp(j / CAP + 0.75 * h * (1 - j / CAP))), rows = [0, 1, 2, 3, 4].map(j => j / CAP)
      const at = burnt.map((b, j): P => { const px = along(rows, piece.pts.map(p => p[0]), b), py = along(rows, piece.pts.map(p => p[1]), b); return [Math.min(most, px + dx + S * 0.16 * h * wanders(piece.age * 7 + j * 0.45, piece.seed)), py + dy + S * 0.3 * h * b] }), over = Math.max(...at.map(p => p[1])), fades = (1 - h) ** 0.55 * soft(0, S * 0.15, piece.top - o.at.dot(UP) - over + S * 0.02)
      const r = burnt.map((b, j) => (j ? along(rows, piece.r, b) : 0) * fades)
      for (let j = 0; j < CAP; j++) put(at[j]!, at[j + 1]!, r[j]!, r[j + 1]!, piece.s[j]! + 1.1 * h, piece.s[j + 1]! + 1.1 * h)
      // and one tongue licks out of its side, so it is a rag of fire and no drop
      const side = chance(piece.seed) < 0.5 ? -1 : 1, root = at[1]!, d = unit(at[3]![0] - root[0], at[3]![1] - root[1]), long = Math.hypot(at[4]![0] - root[0], at[4]![1] - root[1]) * 0.8, w = r[2]! * 0.6, d0 = turned(d, -side * 1.05), d1 = turned(d, -side * 0.35), d2 = turned(d, side * 0.3), g0: P = [root[0] + d0[0] * long * 0.34, root[1] + d0[1] * long * 0.34], g1: P = [g0[0] + d1[0] * long * 0.36, g0[1] + d1[1] * long * 0.36]
      tongues.push([root, g0, g1, [g1[0] + d2[0] * long * 0.3, g1[1] + d2[1] * long * 0.3], w, 1 + 1.1 * h]); piece.age += dt
    }
    this.pieces = this.pieces.filter(p => p.age < p.life); u.uBones!.value = n; n = LICKS_AT

    // ---- the licks: each one is born at its side, runs up along it, faster and faster, bends in again, and at the end lets go and flies on for a moment
    // None of them stands far over its own tip, or a short one has two horns (when it ducks they may: without them it would be a ball). When that falls they come down after it, in a few pictures
    const tipped = Math.max(pts[last]![1], pts[chain.length - 1]![1]); this.crest = Math.max(tipped, this.crest + (tipped - this.crest) * Math.min(1, dt * 16)); const ceiling = Math.min(sky, this.crest + S * (0.09 + 0.16 * Math.max(0, f.licks - 1) + 0.25 * Math.max(0, 0.95 - f.tall) + 4 * fly))
    for (const [j, l] of LICK.entries()) {
      const turn = this.beats * l.every + l.seed, no = Math.floor(turn), t = turn - no, dice = chance(no * 3.1 + j * 17), luck = dice < 0.3 ? 0.2 : 0.35 + 0.95 * dice, side = chance(no * 1.7 + j * 5) < 0.3 ? -l.side : l.side
      const low = l.from < 0.1, born = l.from + (low ? 0 : 0.14 * (chance(no * 5.3 + j * 7) - 0.5)), a = on(Math.min(born + (low ? 0.05 : (0.9 - born) * 0.8) * t ** 1.3, chain[last]! - 0.13)), out = soft(0, 0.45, t), gone = soft(0.66, 1, t), long = S * l.long * luck * f.licks * out * (1 - 0.72 * gone) * (1 + 0.5 * fly) * (low ? 1 + 2.4 * Math.max(0, -q) : 1 + 0.35 * ducks), w = S * l.wide * (0.75 + 0.35 * luck) * Math.min(1, 0.55 + f.licks * 0.5) * (1 - gone * 0.96) * soft(0, 0.2, t) / longer ** 0.4, open = 1 - 0.65 * fly
      const free = S * 0.1 * gone * gone, out0 = 0.42 + 0.3 * t + (low ? 0 : 0.12 * ducks * (1 - t)), whip = low ? 0 : clamp(0.55 * how * wanders(turn * 2.6, 9 + j), -0.27, 0.27), p0: P = [a.p[0] - a.d[1] * -side * a.r * out0 + a.d[0] * free, a.p[1] + a.d[0] * -side * a.r * out0 + a.d[1] * free]
      const d0 = turned(a.d, -side * l.out * (low ? 1 : 1 - 0.55 * t) * open), d1 = turned(a.d, -side * (low ? 0.8 : 0.1 - 0.35 * t) * open + whip), d2 = turned(a.d, side * (0.5 + 0.35 * t) * open + whip * 2), p1: P = [p0[0] + d0[0] * long * 0.36, p0[1] + d0[1] * long * 0.36], p2: P = [p1[0] + d1[0] * long * 0.36, p1[1] + d1[1] * long * 0.36], p3: P = [p2[0] + d2[0] * long * 0.32, p2[1] + d2[1] * long * 0.32]
      const under = Math.min(ceiling, sky + 0.1 * S - w), highest = Math.max(p1[1], p2[1], p3[1]); p0[1] = Math.min(p0[1], sky + 0.1 * S - w); if (highest > under) { const k = clamp((under - p0[1]) / Math.max(1e-4, highest - p0[1])); for (const p of [p1, p2, p3]) { p[0] = p0[0] + (p[0] - p0[0]) * (0.4 + 0.6 * k); p[1] = p0[1] + (p[1] - p0[1]) * k } }
      for (const p of [p1, p2, p3]) p[0] = Math.min(p[0], most - w * 0.86)
      put(p0, p1, w * (1 - 0.5 * gone), w * 0.86, 0.4, 0.6); put(p1, p2, w * 0.86, w * 0.5, 0.6, 0.85); put(p2, p3, w * 0.5, 0, 0.85, 1.1)
    }

    // ---- in flight small bits of its tail stay behind where it was
    this.tore -= dt; if ((this.face || o.trail) && fly > 0.5 && this.tore <= 0 && this.torn.length < FREE) {
      const tip = on(0.93), from = on(0.93 - fly * 0.35 * chance(this.clock * 91)); this.tore = 0.035
      this.torn.push({ at: new Vector3().copy(o.at).addScaledVector(RIGHT, from.p[0]).addScaledVector(UP, from.p[1]), go: new Vector3().copy(UP).multiplyScalar(rises * 0.7).addScaledVector(RIGHT, blown[0]), way: tip.d, age: 0, life: 0.13, long: S * (0.16 + 0.14 * chance(this.clock * 37)) * (1 + fly * 0.6), wide: S * (0.034 + 0.03 * chance(this.clock * 53)), bend: (chance(this.clock * 71) - 0.5) * 1.6, top: o.at.dot(UP) + sky })
    }
    for (const [a, b, c, d, w, s] of tongues) { put(a, b, w * 0.6, w, s, s); put(b, c, w, w * 0.6, s, s); put(c, d, w * 0.6, 0, s, s + 0.1) }
    this.torn = this.torn.filter(t => (t.age += dt) < t.life)
    for (const t of this.torn) {
      t.at.addScaledVector(t.go, dt); Q.copy(t.at).sub(o.at); const a: P = [Q.dot(RIGHT), Q.dot(UP)], h = 1 - t.age / t.life, l = t.long * (0.5 + 0.5 * h), w = t.wide * Math.sqrt(h) * soft(0, S * 0.15, t.top - o.at.dot(UP) - a[1] - l), d1 = turned(t.way, t.bend * 0.4), d2 = turned(t.way, -t.bend * 0.7), p1: P = [a[0] + t.way[0] * l * 0.3, a[1] + t.way[1] * l * 0.3], p2: P = [p1[0] + d1[0] * l * 0.35, p1[1] + d1[1] * l * 0.35], p3: P = [p2[0] + d2[0] * l * 0.35, p2[1] + d2[1] * l * 0.35]; for (const p of [a, p1, p2, p3]) p[0] = Math.min(p[0], most - w)
      put(a, p1, 0, w, 0.9, 0.95); put(p1, p2, w, w * 0.6, 0.95, 1); put(p2, p3, w * 0.6, 0, 1, 1.15)
    }
    u.uLicks!.value = LICK.length + tongues.length + this.torn.length

    // ---- the small ones in front of its belly: they come out at its foot, climb up its side and go out
    if (this.face) {
      const root = on(0.06), across: P = [root.d[1], -root.d[0]]
      for (const [j, l] of FRONT.entries()) {
        const all = this.beats * l.every + l.seed, no = Math.floor(all), t = all - no, luck = 0.7 + 0.5 * chance(no * 2.7 + j * 11), life = Math.sin(Math.PI * Math.min(1, t * 1.02)) ** 0.7, long = S * l.long * luck * life * (0.6 + 0.4 * f.licks), w = S * l.wide * life, s = 0.04 + 0.1 * t, a = on(s), side = Math.sign(l.x)
        const p0: P = [a.p[0] + across[0] * l.x * a.r, a.p[1] + across[1] * l.x * a.r], d0 = turned(a.d, -side * 0.34), d1 = turned(a.d, side * 0.06), d2 = turned(a.d, side * (0.2 + 0.35 * t)), p1: P = [p0[0] + d0[0] * long * 0.38, p0[1] + d0[1] * long * 0.38], p2: P = [p1[0] + d1[0] * long * 0.34, p1[1] + d1[1] * long * 0.34], p3: P = [p2[0] + d2[0] * long * 0.32, p2[1] + d2[1] * long * 0.32]
        n = FRONT_AT + j * 3; put(p0, p1, w * 0.8, w, 0, 0.4); put(p1, p2, w, w * 0.58, 0.4, 0.75); put(p2, p3, w * 0.58, 0, 0.75, 1.1)
      }
      // ---- its arms: they hang on its sides at the height of its mouth. When it squashes they fly up, in the air they trail behind, and their tips always lick up, because they are fire
      const at = on(0.31), beside: P = [at.d[1], -at.d[0]], towards = Math.atan2(Math.abs(lx), -ly), right = lx < -0.12 ? -1 : 1
      for (const [i, arm] of this.arms.entries()) {
        const { side } = arm, to = arm.points.to(side === right ? f.point : 0, dt), flick = Math.sin(TAU * (this.beats * 0.5 + i * 0.37)), k = clamp(fly)
        const waves = side > 0 ? f.wave : 0, lift = Math.min(mix(9, 2.55, soft(0, 0.3, k)), arm.up.to(mix(mix(mix(f.arms, towards, to), 2.2, waves), 2.75, k), dt) + 0.08 * flick - clamp(q * 2.6, -0.5, 1.3)), bend = Math.min(mix(9, 0.25, soft(0, 0.3, k)), arm.bend.to(mix(mix(mix(f.elbow, 0.05, to), 0.45 + 0.62 * Math.sin(this.clock * 13), waves), 0.25, k), dt) + 0.12 * flick) // (in flight they trail beside it, and never cross over its brow)
        const dir = (g: number): P => { const c = -Math.cos(g), z = Math.sin(g) * side; return [at.d[0] * c + beside[0] * z, at.d[1] * c + beside[1] * z] }, go = (p: P, d: P, l: number): P => [p[0] + d[0] * l, p[1] + d[1] * l], L = S * f.reach * (side > 0 && o.room !== undefined ? clamp((o.room - at.p[0] - at.r * 0.8) / (S * f.reach * 0.4), 0.3, 1) : 1), r = S * Math.sqrt(f.wide)
        // It comes out of the bright middle, so nobody sees where it begins. Shoulder, elbow, wrist, then a hand like a mitten: one flame, wide in the palm, whose tip licks up, and a small one for the thumb
        const p0 = go(at.p, beside, side * at.r * 0.5), p1 = go(p0, dir(lift), L * 0.045 + at.r * 0.42), p2 = go(p1, dir(lift + bend), L * 0.078), h = lift + bend * 1.15
        const finger = (turn: number, up: number): P => { const d = dir(h + turn); return unit(mix(d[0], at.d[0], up), mix(d[1], at.d[1], up)) }, palm = go(p2, finger(0, mix(0.12, 0.02, to)), L * mix(0.05, 0.065, to)), curl = finger(0.25 + 0.2 * flick, mix(0.5, 0.05, to))
        if (o.glass) { const most = o.glass[2] * 0.88; for (const p of [p1, p2, palm]) { const out = p[0] * up[1] - p[1] * up[0], over = Math.abs(out) - most; if (over > 0) { p[0] -= up[1] * over * Math.sign(out); p[1] += up[0] * over * Math.sign(out) } } }
        n = ARMS_AT + i * ARM; put(p0, p1, r * 0.062, r * 0.036, 0, 0.42); put(p1, p2, r * 0.036, r * 0.034, 0.42, 0.62)
        put(p2, palm, r * 0.034, r * mix(0.05, 0.036, to), 0.62, 0.8); put(palm, go(palm, curl, L * mix(0.088, 0.12, to) * (1 + 0.12 * flick)), r * mix(0.05, 0.036, to), 0, 0.8, 1.1); put(p2, go(p2, finger(bend >= 0 ? 0.95 : -0.95, 0.35), L * mix(0.075, 0.045, to)), r * 0.027, 0, 0.62, 1.02)
      }
    }

    // ---- the face sits where its belly is widest and hardly tilts with the rest: the part of a fire that stays calm
    const seat = on(mix(0.385, 0.16, fly)), slant = this.tilt.to(clamp(-Math.atan2(seat.d[0], Math.max(0.2, seat.d[1])) * 0.4, -0.42, 0.42), dt), m = S * 0.1
    this.blinks -= dt; if (this.blinks < 0) { this.lid = 1; this.blinks = chance(this.clock * 17) < 0.2 ? 0.16 : 1.8 + chance(this.clock * 13) * 3.4 } this.lid = Math.max(0, this.lid - dt * 6.5)
    const shut = Math.sin(Math.min(1, this.lid) * Math.PI), eyes = f.eyes * (1 - shut)
    ;(u.uFoot!.value as Vector3).copy(o.at); u.uNear!.value = (o.behind ?? 0) / long; (u.uAxis!.value as Vector3).set(up[0], up[1], leans / long); { const g = o.glass, r = u.uRoom!.value as Vector4, w = u.uHole!.value as Vector4; w.set(0, 0, 0, 0); if (hole && tube) { const k = hole.scale, by = hole.up.dot(BACK) / (tube.long * k); u.uNear!.value = hole.near - (tube.at[0] * tube.up[0] + tube.at[1] * tube.up[1]) * by; (u.uAxis!.value as Vector3).set(tube.up[0], tube.up[1], by); w.set(tube.at[0], tube.at[1], 0.45 * k, RING * tube.long * k); r.set(-0.02 * k, (ROOF - 0.02) * tube.long * k, 0.126 * k, 0.158 * k) } else if (g) r.set(g[3] * 0.8 * Math.max(0, -leans) - 0.02, g[0] * long - g[3] * Math.max(0, leans), g[1], g[2]); else r.set(0, 0, 0, 0) } (u.uRight!.value as Vector3).copy(RIGHT); (u.uUp!.value as Vector3).copy(UP); (u.uBox!.value as Vector4).set(box[0] - m, box[1] - m, box[2] + m, box[3] + m)
    const flow = on(0.5), way = unit(flow.p[0] - seat.p[0] + seat.d[0] * S * 0.2, flow.p[1] - seat.p[1] + seat.d[1] * S * 0.2)
    ;(u.uBody!.value as Vector4).set(S, calm, this.seed, Math.floor(this.clock * 12) / 12); (u.uFlow!.value as Vector4).set(way[0], way[1], clamp(f.cold), f.shine)
    ;(u.uHead!.value as Vector4).set(seat.p[0], seat.p[1], Math.cos(slant), Math.sin(slant)); (u.uEyes!.value as Vector4).set(eyes, eyes, lx + fly * clamp(nx, -1, 1) * 0.5, ly)
    ;(u.uLids!.value as Vector4).set(soft(0.35, 0.65, f.arc), clamp(f.bend, -1, 1), f.brow, f.lift); (u.uMouth!.value as Vector4).set(Math.max(f.open, (o.talk ?? 0) * 0.85), f.smile, Math.max(0.3, f.mouth * (1 - 0.2 * (o.talk ?? 0))), f.big)
    ;(u.uMore!.value as Vector4).set(1, grow, clamp(f.cheeks), clamp(1 + q * 0.7, 0.76, 1.28)); (u.uBits!.value as Vector4).set(1 - Math.max(fly, (this.airs = o.goes === 'flies' ? Math.min(1, this.airs + dt * 12) : this.airs * Math.exp(-dt * 9))), this.face ? 1 : 0, f.pupil * (1 + 0.12 * clamp(fly)), this.climbs)
    this.bright = 1 + 0.031 * clamp(puff, -1, 1) * Math.min(1, how / 0.45)
    this.light.copy(o.at).addScaledVector(RIGHT, seat.p[0]).addScaledVector(UP, seat.p[1] + S * 0.12)
  }

  /** Where its mouth is, in the world. */
  mouth(out: Vector3): Vector3 { const h = this.card.u.uHead!.value as Vector4, b = this.card.u.uBody!.value as Vector4; return out.copy(this.last).addScaledVector(RIGHT, h.x).addScaledVector(UP, h.y - b.y * 0.33) }
  dispose(): void { this.card.dispose(); this.group.removeFromParent() }
}
