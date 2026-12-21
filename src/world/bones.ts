/** Skeletons for everybody in town, side by side in one small texture, so a whole person is a single draw. */
import { DataTexture, FloatType, NearestFilter, RGBAFormat, Vector3, type Matrix4 } from 'three'

const WIDE = 64

export class Bones {
  private data: Float32Array
  readonly tex: DataTexture
  private free: number[] = []
  private used = 0
  constructor(rows = 48) {
    this.data = new Float32Array(WIDE * 4 * rows * 4)
    this.tex = new DataTexture(this.data, WIDE * 4, rows, RGBAFormat, FloatType)
    this.tex.minFilter = this.tex.magFilter = NearestFilter; this.tex.needsUpdate = true
  }
  /** Room for one skeleton of n bones. Everybody asks for the same n. */
  take(n: number): number { const at = this.free.pop() ?? this.used; if (at === this.used) this.used += n; return at }
  give(at: number): void { this.free.push(at) }
  set(i: number, m: Matrix4, zone: number): void {
    const d = this.data, o = i * 16, e = m.elements
    for (let r = 0; r < 3; r++) { d[o + r * 4] = e[r]!; d[o + r * 4 + 1] = e[r + 4]!; d[o + r * 4 + 2] = e[r + 8]!; d[o + r * 4 + 3] = e[r + 12]! }
    d[o + 12] = zone
  }
  send(): void { this.tex.needsUpdate = true }
}

const D = new Vector3(), P = new Vector3(), E = new Vector3(), F = new Vector3(), X = new Vector3(), Y = new Vector3(), Z = new Vector3()
/** A frame whose -y runs from a to b and whose z leans towards `front`. */
export function along(out: Matrix4, a: Vector3, b: Vector3, front: Vector3): Matrix4 {
  Y.copy(a).sub(b).normalize(); Z.copy(front).addScaledVector(Y, -front.dot(Y))
  if (Z.lengthSq() < 1e-6) Z.set(Y.y, -Y.x, 0)
  Z.normalize(); X.crossVectors(Y, Z)
  return out.makeBasis(X, Y, Z).setPosition(a)
}
/** Two bones that reach for a point: from s to t with lengths a and b, the joint bending towards `hint`. Everything in the parent's own space. */
export function limb(upper: Matrix4, lower: Matrix4, s: Vector3, t: Vector3, a: number, b: number, hint: Vector3, front: Vector3, end?: Vector3): void {
  D.copy(t).sub(s); const far = D.length() || 1e-4, d = Math.min(a + b - 0.002, Math.max(Math.abs(a - b) + 0.01, far)); D.multiplyScalar(1 / far)
  const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x))
  P.copy(hint).addScaledVector(D, -hint.dot(D)); if (P.lengthSq() < 1e-6) P.set(D.y, -D.x, 0); P.normalize()
  E.copy(s).addScaledVector(D, x).addScaledVector(P, h); F.copy(s).addScaledVector(D, d); end?.copy(F)
  along(upper, s, E, front); along(lower, E, F, front)
}
