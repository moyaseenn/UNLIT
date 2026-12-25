// The moth that sits down beside a line of code with a mistake in it. It's one of the town's own moths, painted and with real wings, and no drawing on the page (Mo, 33: "I want it to look like an actual moth").
// It lives in the board's own metres: x to the right from the middle of the face, y up, z towards us. So it stays on its line when the board swings, and when somebody turns the program over it goes along with the line.
// It comes from the right, along its own row, where nothing is written, and leaves the same way (docs/research/real/moth.md, landing).
import type { Mesh } from 'three'
import { noise } from '../../../audio/noise'
import type { Ink } from '../../../render/ink'
import { mix, soft, type V3 } from '../flesh'
import { sheetOf } from '../paper'
import { Flock, type Moth } from './flock'
import { facing } from './fly'
import { beats } from './kinds'
import { mothMaterial } from './look'
import { FEET } from './shape'

/** Where it should sit, in dots of the page: x from the middle of the face, y down from its upper edge. size: from wing tip to wing tip. far: how many dots it is from there to where nobody sees it any more. kind: which of the town's moths */
export interface Seat { x: number; y: number; size: number; far: number; kind: number }
/** what it needs to know of the board */
export interface Board { /** from the board's metres to the world */ world(x: number, y: number, z: number): V3; /** a place on the face, from dots of the page */ on(x: number, y: number): [number, number]; /** one dot in the board's metres, and one of those in the world's */ dot: number; metre: number }

const less = (): boolean => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
/** seconds it takes to come, at least and at most, and how long it shivers itself warm before it leaves */
const COMES = [0.75, 1.25] as const, GOES = 0.55, WARM = 0.16

export class Perch {
  readonly mesh: Mesh
  private flock: Flock; private m: Moth; private seat: Seat | null = null; private name = ''
  /** 'away': nobody is there. How long it has been doing what it does, and how long that takes */
  private doing: 'away' | 'comes' | 'sits' | 'goes' = 'away'; private t = 0; private long = 1; private clock = 0; private was = 0
  constructor(ink: Ink) {
    this.flock = new Flock(mothMaterial(ink, sheetOf('moth', [196, 186, 170])), 1); this.mesh = this.flock.mesh
    this.m = { x: 0, y: -999, z: 0, size: 0, turn: [0, 0, 0, 1], beat: 0.25, open: 0, middle: 0.1, folded: 0, sits: 1, kind: 0, seed: 0.37, awake: 1 }
  }
  /** is it there, and does it sit? For whoever checks where */
  get sits(): boolean { return this.doing === 'sits' }

  /** name: the line and what's wrong with it. Another name is another moth. The same one stays where it is, and when its line moves it goes along. null: it leaves */
  want(name: string, seat: Seat | null): void {
    if (!seat) { if (this.doing === 'comes' || this.doing === 'sits') { this.t = this.doing === 'comes' ? WARM : 0; this.doing = 'goes' } this.name = ''; return }
    const fresh = name !== this.name || this.doing === 'away' || this.doing === 'goes'; this.name = name; this.seat = seat
    if (!fresh) return
    this.m.kind = seat.kind; this.m.seed = 0.2 + 0.13 * seat.kind; this.t = 0; this.doing = less() ? 'sits' : 'comes'; this.long = Math.min(COMES[1], COMES[0] + seat.far * 0.0011); this.was = 0
  }

  /** board: null while no board hangs there */
  update(dt: number, board: Board | null): void {
    const { m, seat } = this; if (!board) this.doing = 'away'
    if (!board || !seat || this.doing === 'away') { if (this.mesh.visible) this.flock.show([]); return }
    dt = Math.min(dt, 0.05); this.t += dt; this.clock += dt
    const size = seat.size * board.dot, [x, y] = board.on(seat.x, seat.y), far = seat.far * board.dot, foot = -FEET * size, span = Math.max(0.15, size * board.metre), rate = beats(span) * 1.3
    // how much of its way is left: fast at first, then slower and slower, as everything that lands. air: 1 while it flies
    let left = 0, air = 0, warm = 0
    if (this.doing === 'comes') { const u = Math.min(1, this.t / this.long); left = (1 - u) ** 2.2; air = soft(0, 0.1, left); if (u >= 1) { this.doing = 'sits'; this.t = 0; noise('moth', { at: { x: m.x, y: m.y, z: m.z }, size: 0.2 }) } }
    if (this.doing === 'goes') { const u = Math.max(0, this.t - WARM) / GOES; warm = this.t < WARM ? 1 : 0; left = u ** 1.7; air = soft(0, 0.06, left); if (u >= 1) { this.doing = 'away'; this.flock.show([]); return } }
    // in the air every beat lifts it a little and it never flies straight, but it stays in its own row
    const w = air * Math.min(1, left * 6), s = this.clock, up = size * w * (0.07 * Math.sin(s * rate * 6.283 - 1) + 0.1 * Math.sin(s * 7.1 + 1) + 0.06 * Math.sin(s * 11.3)), out = foot + size * w * (0.9 + 0.35 * Math.sin(s * 5.3))
    const at = board.world(x + far * left, y + up, out), o = board.world(0, 0, 0), dir = (a: number, b: number, c: number): V3 => { const q = board.world(a, b, c), v: V3 = [q[0] - o[0], q[1] - o[1], q[2] - o[2]], l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l] }
    // On the wood it sits head up, leaning a little to the line it means. In the air its nose points where it flies and its back up and to us, so one sees the wings beat
    const lean = 0.2 * (1 - air) + (this.doing === 'goes' ? -1.35 : 1.35) * air, back = air * 0.75, nose = dir(-Math.sin(lean), Math.cos(lean), 0), b = dir(0, back, 1)
    const dot = nose[0] * b[0] + nose[1] * b[1] + nose[2] * b[2], q = [0, 1, 2].map(i => b[i]! - nose[i]! * dot), l = Math.hypot(q[0]!, q[1]!, q[2]!) || 1
    m.x = at[0]; m.y = at[1]; m.z = at[2]; m.size = size * board.metre; m.turn = facing(nose, q.map(v => v / l), 0)
    // Its wings: they beat in the air. When it sits they lie open, so everybody sees what it is, and now and then they close slowly and open again, as moths do that have just landed
    const rest = 0.5 - 0.5 * Math.cos(Math.max(0, this.t - 0.5) * 1.5), slow = this.doing === 'sits' && !less() ? soft(0.35, 1, rest) * (this.t < 9 ? 1 : 0.35) : 0
    if (air > 0 || warm) { m.beat = (m.beat + dt * rate * (warm ? 2.4 : 1)) % 1; if (m.beat < this.was && air > 0.3) noise('flap', { at: { x: m.x, y: m.y, z: m.z }, size: 0.16, force: 0.35 }); this.was = m.beat } else m.beat += (0.25 - m.beat) * Math.min(1, dt * 9)
    m.open = mix(0, 1.05, air) + 0.3 * warm; m.middle = mix(0.13 + 0.62 * slow, 0.14, air); m.sits = 1 - air; m.folded = 0
    this.flock.show([m])
  }
}
