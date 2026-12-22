// How a moth flies. It has weight (9.8 m/s² down), its wings push it forward and away from its belly, and the air holds it back.
// Why it circles a lamp: it doesn't want the lamp, it keeps its back to the brightest thing, and that's normally the sky. Next to a lamp it leans over, so its own wings pull it round.
// Out of that one rule come all three things films show: it circles, it climbs until it hangs in the air, or it flies over the lamp, lies on its back and falls
// (Fabian and others 2024, numbers in docs/research/real/moth.md). Nothing here is a path that somebody drew, and no two seconds are the same.
import { clamp, soft } from '../flesh'
import { beats } from './kinds'
import type { Moth } from './flock'

export interface P3 { x: number; y: number; z: number }
/** Nobody flies between this and us: a face, a word (half: so far to both sides of its middle), or a flame in its glass */
export interface Clear extends P3 { r: number; half?: number; glass?: boolean }
/** what a moth knows about the place it's in */
export interface Air {
  /** the middle of the lamp, how thick its glass is, and how fast it is carried along */
  lamp: P3; glass: number; carried: P3
  /** the street: a place on the front of the houses, and level out of it towards us. Moths stay in front of it, and over the ground */
  wall?: P3; out: P3; ground: number
  /** our own face, for the rule about reading */
  face?: P3; clear?: Clear[]
  /** 0..1: somebody is reading or writing here. Then they keep closer to the lamp and are slower */
  calm?: number
}

const G = 9.81, STEP = 1 / 120
/** how hard the air holds it: it falls and flies at two metres a second at most */
const DRAG = 1.15

export class Flyer implements Moth {
  x = 0; y = 0; z = 0; size: number; turn: Moth['turn'] = [0, 0, 0, 1]
  beat: number; open = 1.1; middle = 0.12; folded = 0; sits = 0; awake = 1; deep = 0
  vx = 0; vy = 0; vz = 0
  /** the way its nose and its back point */
  private n = [1, 0, 0]; private b = [0, 1, 0]; private wob = [0, 0]; private next = 0; private mood = [1, 1, 0, 0]; private until = 0; private lame = 0; private left = 0
  /** how high over the lamp it wants to be right now, metres */
  private high = 0.3
  /** every one is a little different: how much it minds the lamp, how strong it is */
  private minds: number; private strong: number; private lifts: number; private own: number; private s: number
  /** seconds until it has had enough and flies off into the dark */
  bumped = 0; heard = 0
  constructor(readonly kind: number, span: number, readonly seed: number) {
    this.s = Math.floor(seed * 2147483646) + 1; const r = () => this.dice(); this.size = span; this.beat = r(); this.minds = 5 + 9 * r(); this.strong = 3.8 + 2 * r(); this.lifts = 13.4 + 2.6 * r(); this.own = 0.92 + 0.2 * r()
  }
  private dice(): number { this.s = (this.s * 48271) % 2147483647; return this.s / 2147483647 }
  /** puts it somewhere, flying towards there */
  from(at: P3, to: P3, fast = 1.6): void { const d = Math.hypot(to.x - at.x, to.y - at.y, to.z - at.z) || 1; this.x = at.x; this.y = at.y; this.z = at.z; this.n = [(to.x - at.x) / d, (to.y - at.y) / d, (to.z - at.z) / d]; this.b = [0, 1, 0]; this.square(); this.vx = this.n[0]! * fast; this.vy = this.n[1]! * fast; this.vz = this.n[2]! * fast; this.left = 0 }
  far(p: P3): number { return Math.hypot(this.x - p.x, this.y - p.y, this.z - p.z) }
  get speed(): number { return Math.hypot(this.vx, this.vy, this.vz) }

  fly(dt: number, air: Air): void {
    this.left = Math.min(this.left + dt, 0.08); let effort = 1
    while (this.left >= STEP) { this.left -= STEP; effort = this.step(STEP, air) }
    this.beat = (this.beat + dt * beats(this.size) * this.own * (0.78 + 0.34 * effort)) % 1; this.open += (0.86 + 0.3 * effort - this.open) * Math.min(1, dt * 8); this.pose()
  }

  private step(h: number, air: Air): number {
    const n = this.n, b = this.b, L = air.lamp, lx = L.x - this.x, ly = L.y - this.y, lz = L.z - this.z, d = Math.hypot(lx, ly, lz) || 1e-3, ux = lx / d, uy = ly / d, uz = lz / d, calm = air.calm ?? 0
    // ---- which way it wants to be: its back to the light. Far from a lamp the sky is the brightest, near one it is the lamp. Its nose goes where it flies
    this.next -= h; if (this.next < 0) { this.next = 0.1 + 0.4 * this.dice(); this.wob = [(this.dice() - 0.5) * 9, (this.dice() - 0.5) * 4] }
    // and every second or two it changes its mind: stronger or weaker, a little up or down, a sharp turn (films show circles, climbs that stop in the air and falls, hardly ever the same one twice in a row)
    this.until -= h; if (this.until < 0) { this.until = 0.5 + 2.2 * this.dice() ** 2; this.mood = [0.3 + 1.3 * this.dice(), 0.72 + 0.62 * this.dice(), 0.09 + 0.16 * this.dice(), (this.dice() - 0.5) * 26]; this.high = -0.35 + 1.05 * this.dice() } const sharp = this.mood[2]! > 0 ? this.mood[3]! : 0; this.mood[2]! -= h
    const high = this.y - air.ground, low = soft(0.75, 0.2, high), lamp = this.minds / (1 + (d / 1.5) ** 2) * (1 - low), sky = 6.5 + 6 * low, fast = this.speed, vx = this.vx / (fast + 0.05), vy = this.vy / (fast + 0.05), vz = this.vz / (fast + 0.05)
    let wx = (b[1]! * uz - b[2]! * uy) * lamp - b[2]! * sky + (n[1]! * vz - n[2]! * vy) * 12 + b[0]! * (this.wob[0]! + sharp), wy = (b[2]! * ux - b[0]! * uz) * lamp + (n[2]! * vx - n[0]! * vz) * 12 + b[1]! * (this.wob[0]! + sharp), wz = (b[0]! * uy - b[1]! * ux) * lamp + b[0]! * sky + (n[0]! * vy - n[1]! * vx) * 12 + b[2]! * (this.wob[0]! + sharp)
    // a cross product with straight up is (-z, 0, x): the second term of each line
    const turnUp = this.wob[1]! + Math.abs(sharp) * 0.3, rx = b[1]! * n[2]! - b[2]! * n[1]!, ry = b[2]! * n[0]! - b[0]! * n[2]!, rz = b[0]! * n[1]! - b[1]! * n[0]!; wx -= rx * turnUp; wy -= ry * turnUp; wz -= rz * turnUp
    const w = Math.hypot(wx, wy, wz), most = 15, k = (w > most ? most / w : 1) * h; wx *= k; wy *= k; wz *= k
    for (const a of [n, b]) { const x = a[0]!, y = a[1]!, z = a[2]!; a[0] = x + wy * z - wz * y; a[1] = y + wz * x - wx * z; a[2] = z + wx * y - wy * x } this.square()

    // ---- what pushes and pulls it
    this.lame = Math.max(0, this.lame - h); const power = this.lame > 0 ? 0.35 : 1, lift = (this.lifts * this.mood[1]! - 1.2 * calm + 5 * low) * power, push = this.strong * this.mood[0]! * power * (1 - 0.35 * calm)
    const c = Math.hypot(air.carried.x, air.carried.y, air.carried.z), along = 0.92 * soft(0.4, 2.5, c), ax0 = this.vx - air.carried.x * along, ay0 = this.vy - air.carried.y * along, az0 = this.vz - air.carried.z * along, slow = DRAG * Math.hypot(ax0, ay0, az0) // it keeps up with a lamp that runs
    let ax = n[0]! * push + b[0]! * lift - ax0 * slow, ay = n[1]! * push + b[1]! * lift - G - ay0 * slow, az = n[2]! * push + b[2]! * lift - az0 * slow
    // it wants the light: whoever is too far off comes back
    ay += clamp((L.y + this.high * (1 - 0.6 * calm) - this.y) * 7 - this.vy * 1.4, -7, 8) * power
    const ring = 0.95 - 0.35 * calm, will = 9 * clamp((d - ring) / 1.1, 0, 1.6 + c * 0.5); ax += ux * will; ay += uy * will; az += uz * will
    // while somebody reads or writes it stays behind her, deeper in the picture than every face, and never past the lantern to where the board hangs
    if (calm > 0 && air.face) {
      const o = air.out, deep = (this.x - air.face.x) * o.x + (this.z - air.face.z) * o.z + 0.42, gx = L.x - air.face.x, gz = L.z - air.face.z, inOut = gx * o.x + gz * o.z, ex = gx - o.x * inOut, ez = gz - o.z * inOut, e = Math.hypot(ex, ez) || 1, past = ((this.x - L.x) * ex + (this.z - L.z) * ez) / e - 0.12
      if (deep > 0) { const f = calm * (38 * Math.min(deep, 0.8) + 3 * Math.max(0, this.vx * o.x + this.vz * o.z)); ax -= o.x * f; az -= o.z * f }
      if (past > 0) { const f = (calm * (34 * Math.min(past, 0.8) + 3 * Math.max(0, (this.vx * ex + this.vz * ez) / e))) / e; ax -= ex * f; az -= ez * f }
    }
    // the front of the houses: it turns away early
    if (air.wall) { const q = (this.x - air.wall.x) * air.out.x + (this.z - air.wall.z) * air.out.z, f = 26 * soft(0.42, 0.12, q); ax += air.out.x * f; az += air.out.z * f }
    // and whatever we want to see. In front of it the air pushes it to the side: softly from far away, firmly when a wing would touch it. Behind a glass it may fly, so it still circles the lamp
    for (const q of air.clear ?? []) {
      const o = air.out, fx = this.x - q.x, fz = this.z - q.z, before = fx * o.x + fz * o.z, soon = q.glass ? 0.3 : 0.42; if (before < (q.glass ? -0.05 : -0.35)) continue
      const along = fx * o.z - fz * o.x, side = along - clamp(along, -(q.half ?? 0), q.half ?? 0), over = this.y - q.y + 0.01, r = Math.hypot(side, over), size = q.r + this.size * 0.4; if (r > size + soon) continue
      const near = soft(size + soon, size, r), f = (22 * near + 46 * soft(size + 0.12, size - 0.04, r)) / r, comes = (this.vx * o.z - this.vz * o.x) * side + this.vy * over < 0 ? 1.35 : 1, back = q.glass ? 14 * near : 0
      ax += o.z * side * f * comes - o.x * back; az -= o.x * side * f * comes + o.z * back; ay += over * f * comes
    }
    if (high < 0.12) { this.y = air.ground + 0.12; this.vy = Math.abs(this.vy) * 0.3 }
    this.vx += ax * h; this.vy += ay * h; this.vz += az * h; this.x += this.vx * h; this.y += this.vy * h; this.z += this.vz * h

    // ---- the glass: it bumps, loses its rhythm for a moment, drops a hand and tries again
    const near = air.glass + this.size * 0.16; if (d < near) { const inwards = (this.vx - air.carried.x) * ux + (this.vy - air.carried.y) * uy + (this.vz - air.carried.z) * uz; if (inwards > 0) { this.vx -= ux * inwards * 1.3; this.vy -= uy * inwards * 1.3; this.vz -= uz * inwards * 1.3; if (inwards > 0.5) { this.lame = 0.1 + 0.12 * this.dice(); this.bumped++ } } this.x = L.x - ux * near; this.y = L.y - uy * near; this.z = L.z - uz * near }
    return clamp((lift + will) / 18)
  }
  /** nose and back stay at right angles */
  private square(): void { const n = this.n, b = this.b, l = Math.hypot(n[0]!, n[1]!, n[2]!) || 1; for (let i = 0; i < 3; i++) n[i]! /= l; const k = n[0]! * b[0]! + n[1]! * b[1]! + n[2]! * b[2]!; for (let i = 0; i < 3; i++) b[i]! -= n[i]! * k; const m = Math.hypot(b[0]!, b[1]!, b[2]!); if (m < 1e-3) { b[0] = -n[1]!; b[1] = n[0]!; b[2] = 0 } const q = Math.hypot(b[0]!, b[1]!, b[2]!) || 1; for (let i = 0; i < 3; i++) b[i]! /= q }
  /** nose and back as the four numbers the chip wants. In flight the body hangs a little, its nose fifteen degrees over the way it goes */
  private pose(): void { this.turn = facing(this.n, this.b, 0.27) }
}

/** How far back a moth counts as being, in metres, so that it goes behind everybody who stands near it, and behind a lantern: just behind the one who stands furthest away from us, but never into the front of the houses. half: how far its wings reach */
export function behind(m: P3, air: Pick<Air, 'clear' | 'out' | 'wall'>, half = 0.15): number {
  const o = air.out, at = (q: P3): [number, number] => { const x = m.x - q.x, z = m.z - q.z; return [x * o.x + z * o.z, Math.abs(x * o.z - z * o.x)] }; let deep = 0
  for (const q of air.clear ?? []) if (!q.half) { const [before, beside] = at(q); deep = Math.max(deep, (before + (q.glass ? 0.2 : 0.35)) * soft(1.35 + half, 0.65 + half, beside)) }
  return Math.max(0, air.wall ? Math.min(deep, at(air.wall)[0] - 0.1) : deep)
}

/** The turn that brings x to the nose and y to the back. up: the nose lifted by so much, in radians */
export function facing(n: number[], b: number[], up = 0): Moth['turn'] {
  const c = Math.cos(up), s = Math.sin(up), x = [0, 1, 2].map(i => n[i]! * c + b[i]! * s), y = [0, 1, 2].map(i => b[i]! * c - n[i]! * s), z = [x[1]! * y[2]! - x[2]! * y[1]!, x[2]! * y[0]! - x[0]! * y[2]!, x[0]! * y[1]! - x[1]! * y[0]!], t = x[0]! + y[1]! + z[2]!
  if (t > 0) { const q = Math.sqrt(t + 1) * 2; return [(y[2]! - z[1]!) / q, (z[0]! - x[2]!) / q, (x[1]! - y[0]!) / q, q / 4] }
  if (x[0]! > y[1]! && x[0]! > z[2]!) { const q = Math.sqrt(1 + x[0]! - y[1]! - z[2]!) * 2; return [q / 4, (y[0]! + x[1]!) / q, (z[0]! + x[2]!) / q, (y[2]! - z[1]!) / q] }
  if (y[1]! > z[2]!) { const q = Math.sqrt(1 + y[1]! - x[0]! - z[2]!) * 2; return [(y[0]! + x[1]!) / q, q / 4, (z[1]! + y[2]!) / q, (z[0]! - x[2]!) / q] }
  const q = Math.sqrt(1 + z[2]! - x[0]! - y[1]!) * 2; return [(z[0]! + x[2]!) / q, (z[1]! + y[2]!) / q, q / 4, (x[1]! - y[0]!) / q]
}
