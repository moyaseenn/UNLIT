// Small fires without a face: what jumps from our lantern to a lamp and lights it, the way one candle lights another and has lost nothing by it.
// They are thrown like anything else: just as fast sideways all the way, up and down under gravity, and the tail stays behind where the head was.
import { Group, Vector3, type PerspectiveCamera } from 'three'
import type { Ink } from '../../render/ink'
import { Fire } from './flame'

const G = 9.81, MANY = 14
interface Flight { fire: Fire; from: () => Vector3; at: Vector3; to: Vector3; high: number; lift: number; wait: number; t: number; long: number; then: () => void }

export class Comets {
  readonly group = new Group()
  private rest: Fire[] = []; private made = 0; private flights: Flight[] = []
  constructor(private ink: Ink) {}

  /**
   * Throw one. from: a place, or a function that knows it (a lantern swings on until the fire leaves it). high: how high the flame is, in metres. wait: seconds until it leaves.
   * It ends when it lands. Where more than a few are in the air, the next ones wait their turn.
   */
  throw(from: Vector3 | (() => Vector3), to: Vector3, o: { high?: number; lift?: number; wait?: number } = {}): Promise<void> {
    return new Promise(then => {
      const start = typeof from === 'function' ? from : ((p: Vector3) => () => p)(from.clone()), far = start().distanceTo(to), lift = o.lift ?? 0.2 + 0.09 * far + Math.max(0, to.y - start().y) * 0.35
      const fire = this.rest.pop() ?? new Fire(this.ink, (this.made++ * 0.37) % 1, false); fire.group.visible = false; this.group.add(fire.group)
      this.flights.push({ fire, from: start, at: new Vector3(), to: to.clone(), high: o.high ?? 0.17, lift, wait: (o.wait ?? 0) + 0.12 * Math.max(0, this.flights.length - MANY), t: 0, long: Math.sqrt((8 * lift) / G), then })
    })
  }

  update(dt: number, camera: PerspectiveCamera): void {
    for (const f of [...this.flights]) {
      if (f.wait > 0) { f.wait -= dt; continue }
      const fresh = f.t === 0; if (fresh) { f.at.copy(f.from()); f.fire.group.visible = true }
      f.t += dt; const u = Math.min(1, f.t / f.long), p = P.lerpVectors(f.at, f.to, u); p.y += 4 * f.lift * u * (1 - u)
      f.fire.update(dt, { camera, at: p, high: f.high * (0.55 + 0.45 * Math.min(1, u * 5)), mood: 'wide', put: fresh, trail: true })
      if (u >= 1) { this.flights.splice(this.flights.indexOf(f), 1); f.fire.group.visible = false; this.group.remove(f.fire.group); this.rest.push(f.fire); f.then() }
    }
  }
  dispose(): void { for (const f of [...this.rest, ...this.flights.map(q => q.fire)]) f.dispose(); this.flights = []; this.rest = [] }
}
const P = new Vector3()
