/**
 * Where the light that somebody carries ends. In the dark it ends in a hard, torn border (render/paint/light.ts), and the lantern it comes from swings. On a wall that
 * stands just as far away as the light reaches, a hand's breadth of swing would throw huge patches of light on and off, right next to whoever talks. So the middle of that border isn't the
 * lantern itself. It goes along with whoever carries it, and only follows slowly what the lantern does by itself: a turn from one side to the other takes it about two seconds, and of a
 * swing that takes 1.4 s hardly a seventh is left. How bright it is and where it comes from still swings with the lantern.
 */
import { Vector3 } from 'three'

/** It goes after the lantern in two steps, and each of them takes this many seconds. */
const LAG = 0.55
const OFF = new Vector3()

export class Ring {
  /** the middle of the border, in the world */
  readonly at = new Vector3()
  private near = new Vector3(); private far = new Vector3(); private fresh = true

  /** light: where it burns. body: who carries it. loose: up to 1 while the flame is out of its lantern or on its way, then the border goes wherever the flame goes. */
  step(dt: number, light: Vector3, body: Vector3, loose = 0): Vector3 {
    OFF.copy(light).sub(body); if (this.fresh) { this.near.copy(OFF); this.far.copy(OFF); this.fresh = false }
    const u = 1 - Math.exp(-dt / (LAG * (1 - loose) + 1e-3))
    this.near.lerp(OFF, u); this.far.lerp(this.near, u); return this.at.copy(body).add(this.far)
  }
}
