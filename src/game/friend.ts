/** The other player, seen from here: their own small lamplighter, moved by what their laptop says ten times a second. */
import { Vector4, type BufferAttribute, type Group, type Mesh, type Object3D } from 'three'
import { Glide } from '../net/glide'
import { haloMesh } from '../world/extras'
import { LIGHT, Lamplighter, shade } from '../world/figures'
import type { Halo } from '../world/kit'
import { MAT } from '../world/palette'
import { useStrip, yawAt } from '../world/strip'
import type { World } from '../world/world'

/** What one position says: metres along the street, metres up, which way they face, in the air or not. */
export type Spot = [x: number, y: number, face: number, air: number]

export type Coat = 'red' | 'blue'
/** Two lamplighters, told apart in a second: a coat of another colour over what they wear. */
export function dress(who: Object3D, coat: Coat): void {
  const to = coat === 'blue' ? new Map([[MAT.red!, MAT.stripeB!], [MAT.redDark!, MAT.navy!]]) : new Map<number, number>()
  who.traverse(o => {
    const g = (o as Mesh).geometry; if (!g) return
    for (const name of ['aA', 'aB']) {
      const a = g.getAttribute(name) as BufferAttribute | undefined; if (!a) continue
      const was = (g.userData[name] ??= Array.from({ length: a.count }, (_, i) => a.getX(i))) as number[]
      was.forEach((m, i) => a.setX(i, to.get(m) ?? m)); a.needsUpdate = true
    }
  })
}

export class Friend {
  private mat
  private kid: Lamplighter
  private under
  private halo
  private glide = new Glide()
  private last: Spot | null = null
  /** their lantern, which lights them, and the street as well where the painter knows about a second one */
  private own = new Vector4(0, -999, 0, 0.01)
  private vx = 0
  private vy = 0
  private lane = 0.9
  /** are they on this island right now? */
  here = false
  /** where their name hangs */
  get top(): [number, number, number] { const p = this.kid.group.position; return [p.x, p.y + 1.62, p.z] }

  constructor(private w: World) {
    this.mat = w.ink.worldMaterial(true); this.mat.uniforms.uLantern = { value: this.own }; this.kid = new Lamplighter(this.mat); this.under = shade(this.mat, 0.34)
    const h: Halo = { p: [0, 0, 0], zone: 99, size: 1.12, power: 1.15, tint: 0 }
    this.halo = haloMesh([h], w.ink.halo); this.halo.renderOrder = 5
    w.scene.add(this.kid.group, this.under, this.halo); this.show(false)
  }
  /** is there anything to see yet? */
  get drawn(): boolean { return this.kid.group.visible }
  wear(coat: Coat): void { dress(this.kid.group, coat) }
  /** at: when they were there, on our clock */
  hear(at: number, spot: Spot): void { this.glide.add(at, spot) }
  /** They left, or went to another island. */
  show(on: boolean): void {
    if (this.here && !on) { this.glide = new Glide(); this.last = null }
    this.here = on; this.see(on)
  }

  private see(on: boolean): void {
    this.kid.group.visible = this.under.visible = this.halo.visible = on
    if (!on) { this.own.set(0, -999, 0, 0.01); this.shine() }
  }
  private shine(): void { (this.w.ink.shared.uOther?.value as Vector4 | undefined)?.copy(this.own) }
  /** now: our clock. raise: they hold their lantern up, because they are writing. */
  update(dt: number, now: number, raise: boolean): void {
    if (!this.here) return
    const at = this.glide.at(now) as Spot | null
    this.see(!!at); if (!at) return
    const [x, y, face, air] = at, was = this.last ?? at, far = Math.abs(x - was[0]) > 4, u = Math.min(1, dt * 14)
    if (dt > 0 && !far) { this.vx += ((x - was[0]) / dt - this.vx) * u; this.vy += ((y - was[1]) / dt - this.vy) * u } else { this.vx = 0; this.vy = 0 }
    this.last = at
    const strip = useStrip(this.w.island.strip), ground = strip.ground(x), f = strip.frame(x), yaw = yawAt(x), k = this.kid, g = k.group
    if (air < 0.5) this.lane += ((y - ground < 0.4 ? 0.9 : 1.6) - this.lane) * Math.min(1, dt * 9)
    const lane = this.lane + 0.3 // half a step nearer to us, so that two on one spot are still two
    g.position.set(f.x + f.tz * lane, y, f.z - f.tx * lane)
    this.mat.uniforms.uDynZone!.value = strip.lotAt(x).i
    k.update(dt, this.w.clock, { v: this.vx, vy: this.vy, air: air > 0.5, dir: face > 0 ? 1 : -1, raise: raise ? 1 : 0 })
    g.rotation.y += yaw; g.updateMatrixWorld(true)
    this.under.position.set(g.position.x, air > 0.5 ? ground : y, g.position.z); this.under.rotation.y = yaw
    const c = this.halo.geometry.getAttribute('aC'), p = k.light.copy(LIGHT).applyMatrix4((k as unknown as { hang: Group }).hang.matrixWorld)
    for (let q = 0; q < 4; q++) c.setXYZW(q, p.x, p.y, p.z, 99); c.needsUpdate = true
    this.own.set(p.x, p.y, p.z, 4.1); this.shine()
  }
}
