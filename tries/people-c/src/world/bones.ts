/**
 * The skeletons of everybody in town, one row each in one small texture, so a whole
 * person is a single draw. A bone takes four texels: three rows of a matrix, and a
 * fourth that is free. The first bone keeps the light zone there, the next few keep the face.
 */
import { DataTexture, FloatType, NearestFilter, RGBAFormat, type Matrix4 } from 'three'

/** bones in one person, at most */
export const SPOTS = 96
const ROW = SPOTS * 16

export class Bones {
  private data: Float32Array
  readonly tex: DataTexture
  private free: number[] = []
  private used = 0
  constructor(readonly rows = 112) {
    this.data = new Float32Array(ROW * rows)
    this.tex = new DataTexture(this.data, SPOTS * 4, rows, RGBAFormat, FloatType)
    this.tex.minFilter = this.tex.magFilter = NearestFilter; this.tex.needsUpdate = true
  }
  /** A row of one's own. */
  take(): number {
    const at = this.free.pop() ?? this.used
    if (at === this.used) { if (at >= this.rows) throw new Error('too many people at once'); this.used++ }
    return at
  }
  give(row: number): void { this.free.push(row) }
  set(row: number, i: number, m: Matrix4): void {
    const d = this.data, o = row * ROW + i * 16, e = m.elements
    for (let r = 0; r < 3; r++) { d[o + r * 4] = e[r]!; d[o + r * 4 + 1] = e[r + 4]!; d[o + r * 4 + 2] = e[r + 8]!; d[o + r * 4 + 3] = e[r + 12]! }
  }
  /** Four numbers for the shader that aren't part of any matrix: 0 is the zone, 1 and up is the face. */
  note(row: number, i: number, x: number, y = 0, z = 0, w = 0): void { const o = row * ROW + i * 16 + 12, d = this.data; d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = w }
  /** Only the rows that moved go to the graphics card. */
  send(row: number): void { this.tex.addUpdateRange(row * ROW, ROW); this.tex.needsUpdate = true }
}
