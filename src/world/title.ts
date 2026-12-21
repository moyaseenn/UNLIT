/** The name of the game, five letters as tall as houses, standing in the sky behind the roofs. Each one has its own light. */
import type { Mesh, RawShaderMaterial } from 'three'
import { ZONES } from '../render/shaders'
import type { Ink } from '../render/ink'
import type { Words } from './kit'
import { nameMesh } from './letters'
import { at, yawAt } from './strip'

const FIRST = ZONES - 6
export class Title {
  readonly mesh: Mesh
  constructor(private ink: Ink, mat: RawShaderMaterial, s: number, r = 24, y = 21, size = 8.4) {
    const g = ink.glyphs, text = 'UNLIT', cap = 0.62, w = [...text].map(c => (g.width(c, 'sign') * size) / cap), all = w.reduce((a, b) => a + b, 0) + size * 0.16 * 4
    let x = s - all / 2
    const list: Words[] = [...text].map((c, i) => {
      const mid = x + w[i]! / 2; x += w[i]! + size * 0.16
      const p = at(mid, r, y), yaw = yawAt(s)
      ink.zones[FIRST + i]!.set(p.x, p.y + size / 2, p.z, -1); ink.spans[FIRST + i]!.set(-1e5, -1e5, 1e4, 0)
      return { text: c, size, at: [p.x, p.y, p.z], tx: Math.cos(yaw), tz: -Math.sin(yaw), tilt: 0, zone: FIRST + i, s: mid, r, mat: 'mustard', dark: 'mustard', face: 'sign', own: true }
    })
    this.mesh = nameMesh(list, g, mat)!; this.mesh.frustumCulled = false
  }
  /** 0 out, 1 alight; between them the light is spreading over the letter */
  light(i: number, k: number): void { this.ink.zones[FIRST + i]!.w = k <= 0 ? -1 : k * 14 }
  dispose(): void { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); for (let i = 0; i < 5; i++) this.ink.zones[FIRST + i]!.set(0, -999, 0, -1) }
}
