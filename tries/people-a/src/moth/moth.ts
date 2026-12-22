/**
 * A street moth, alive. It sits with its wings folded like a roof, tastes the
 * air, walks a few steps, shivers itself warm and goes: heavy and quick, and a
 * little drunk.
 */
import { Euler, Group, Mesh, Quaternion, Vector2, Vector3, type Camera, type IUniform, type RawShaderMaterial, type Texture, type WebGLRenderer } from 'three'
import { streetBody, PAINT, LEGS, legAt, type Body, type Leg } from './body'
import { deep, pale } from './brush'
import type { Rig, V3 } from './clay'
import { TAU, clamp, dice, mix, smooth } from './curve'
import { KINDS, type Kind, type KindName } from './kinds'
import { mothMaterial, PAINTS } from './light'
import { wingSheet, type WingSheet } from './sheet'

export const paintOf = (h: string): Vector3 => new Vector3(...[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255) as V3)
const made = new Map<string, { sheet: WingSheet; body: Body; paint: Vector3[] }>()
/** The wings and the body of a kind, made once and shared by all of that kind. */
export function bodyOf(name: KindName): { sheet: WingSheet; body: Body; paint: Vector3[] } {
  const had = made.get(name); if (had) return had
  const kind: Kind = KINDS[name], sheet = wingSheet(kind, 512, name.length * 7 + name.charCodeAt(0)), f = kind.fur, paint = Array.from({ length: PAINTS }, () => paintOf('#888888'))
  for (const [k, h] of Object.entries({ back: f.back, ruff: f.ruff, belly: f.belly, stripe: f.stripe, head: f.head, legs: f.legs, eye: f.eye, feeler: f.feeler, ground: deep(f.back, 0.4), backPale: pale(f.back, 0.6) })) paint[PAINT[k as keyof typeof PAINT]] = paintOf(h)
  const out = { sheet, body: streetBody(kind, sheet), paint }
  made.set(name, out); return out
}

const E = new Euler(), Q = new Quaternion(), Z = new Vector3(0, 0, 1), Y = new Vector3(0, 1, 0), X = new Vector3(1, 0, 0), q2 = new Quaternion()
/** How a wing is held: raised like an arm, swept back towards the tail, and its front edge tipped down. */
export interface Hold { raise: number; sweep: number; tip: number; bend?: number }
export function holdWing(rig: Rig, name: 'fore' | 'hind', side: 'R' | 'L', h: Hold): void {
  const k = side === 'R' ? 1 : -1, i = rig.of(name + side)
  rig.turn[i]!.setFromAxisAngle(Z, k * h.raise).multiply(q2.setFromAxisAngle(Y, k * h.sweep)).multiply(q2.setFromAxisAngle(X, h.tip))
  rig.turn[rig.of(name + side + '2')]!.setFromAxisAngle(Z, k * (h.bend ?? 0))
}
export const OPEN: Record<'fore' | 'hind', Hold> = { fore: { raise: 0.06, sweep: 0, tip: 0 }, hind: { raise: 0.03, sweep: 0, tip: 0 } }
export const ROOF: Record<'fore' | 'hind', Hold> = { fore: { raise: -0.52, sweep: 1.16, tip: 0.10 }, hind: { raise: -0.46, sweep: 0.86, tip: 0.06 } }

const hipV = new Vector3(), kneeV = new Vector3(), footV = new Vector3(), aV = new Vector3(), bV = new Vector3()
/** Bend a leg so its foot stands on `to` (in the moth's own space). The knee stays up and out. */
export function plant(rig: Rig, leg: Leg, to: V3): void {
  const [hip, knee, foot] = legAt(leg)
  hipV.set(...hip); kneeV.set(...knee); footV.set(...foot)
  const A = kneeV.distanceTo(hipV), B = footV.distanceTo(kneeV), go = aV.set(...to).sub(hipV), d = clamp(go.length(), Math.abs(A - B) + 0.01, (A + B) * 0.999)
  const dir = go.clone().normalize(), pole = kneeV.clone().sub(hipV).add(new Vector3(0, 0.25, 0)); pole.addScaledVector(dir, -pole.dot(dir)).normalize()
  const c = (A * A + d * d - B * B) / (2 * A * d), at = hipV.clone().addScaledVector(dir, A * c).addScaledVector(pole, A * Math.sqrt(Math.max(0, 1 - c * c)))
  const up = rig.of(leg), low = rig.of(leg + 'b')
  rig.turn[up]!.setFromUnitVectors(bV.copy(kneeV).sub(hipV).normalize(), at.clone().sub(hipV).normalize())
  Q.setFromUnitVectors(bV.copy(footV).sub(kneeV).normalize(), hipV.clone().addScaledVector(dir, d).sub(at).normalize())
  rig.turn[low]!.copy(rig.turn[up]!).invert().multiply(Q)
}

/** What every creature here needs to be drawn: how many dots the picture is high, and where the moon is. */
export function ready(mesh: Mesh, mat: RawShaderMaterial): void {
  mesh.frustumCulled = false
  mesh.onBeforeRender = (gl: WebGLRenderer, _s, _c: Camera) => { const t = gl.getRenderTarget(); mat.uniforms.uHigh!.value = t ? t.height : gl.getDrawingBufferSize(new Vector2()).y }
}

export type MothState = 'sit' | 'open' | 'fly' | 'warm'
export class Moth {
  readonly group = new Group()
  readonly mesh: Mesh; readonly mat: RawShaderMaterial; readonly rig: Rig
  state: MothState = 'sit'
  /** how open the wings are, 0 a roof, 1 spread flat */
  spread = 0
  private beat = 0; private power = 0; private shiver = 0; private seed: number
  private walk = 0
  constructor(name: KindName, shared: Record<string, IUniform> | null, noise: Texture, size = 0.8, seed = 1) {
    const { sheet, body, paint } = bodyOf(name)
    this.rig = new (body.rig.constructor as typeof Rig)(body.rig.joints)
    this.mat = mothMaterial(shared, noise, { colour: sheet.colour, edge: sheet.edge, under: !!(KINDS[name] as Kind).under }, paint)
    this.mat.uniforms.uLine!.value = 0.017 * size
    this.mesh = new Mesh(body.geometry, this.mat); this.mesh.scale.setScalar(size); ready(this.mesh, this.mat); this.group.add(this.mesh)
    this.seed = dice(seed)() * 50
    this.update(0, 0)
  }
  update(dt: number, t: number): void {
    const r = this.rig, s = this.seed, want = this.state === 'fly' ? 1 : 0
    this.power += (want - this.power) * Math.min(1, dt * 5); this.shiver += ((this.state === 'warm' ? 1 : 0) - this.shiver) * Math.min(1, dt * 4)
    this.spread += ((this.state === 'sit' || this.state === 'warm' ? 0 : 1) - this.spread) * Math.min(1, dt * 4)
    this.beat += dt * mix(0, 46, this.power)
    const u = smooth(0, 1, this.spread), flap = Math.sin(this.beat) * this.power, breath = Math.sin(t * 1.4 + s) * 0.5 + 0.5, shake = Math.sin(t * 70 + s) * 0.05 * this.shiver
    for (const k of ['R', 'L'] as const) for (const w of ['fore', 'hind'] as const) {
      const a = ROOF[w], b = OPEN[w], lag = w === 'hind' ? Math.sin(this.beat - 0.5) * this.power : flap, up = (w === 'fore' ? 0.95 : 0.75) * lag + 0.16 * this.power
      holdWing(r, w, k, { raise: mix(a.raise, b.raise + 0.06 * breath * (1 - this.power), u) + up + shake, sweep: mix(a.sweep, b.sweep - 0.10 * this.power * Math.cos(this.beat), u), tip: mix(a.tip, b.tip, u) + 0.35 * Math.cos(this.beat) * this.power, bend: -0.30 * Math.cos(this.beat - 0.4) * this.power + 0.03 * breath })
    }
    r.turn[r.of('tail1')]!.setFromEuler(E.set(-0.10 * this.power * Math.sin(this.beat - 1) + 0.03 * breath, 0.05 * Math.sin(t * 0.7 + s), 0))
    r.turn[r.of('tail2')]!.setFromEuler(E.set(-0.08 - 0.10 * this.power, 0.05 * Math.sin(t * 0.7 + s - 0.6), 0)); r.turn[r.of('tail3')]!.setFromEuler(E.set(-0.10, 0, 0))
    r.turn[r.of('head')]!.setFromEuler(E.set(0.05 * Math.sin(t * 0.9 + s), 0.14 * Math.sin(t * 0.53 + s * 2), 0.06 * Math.sin(t * 0.8 + s)))
    for (const [k, m] of [['R', 1], ['L', -1]] as const) {
      const taste = Math.sin(t * 2.3 + s + m) * 0.10 + Math.sin(t * 5.1 + s * 3 + m * 2) * 0.05
      r.turn[r.of('feel' + k)]!.setFromEuler(E.set(taste, m * (0.10 * Math.sin(t * 1.7 + m + s)), 0)); r.turn[r.of('feel' + k + '2')]!.setFromEuler(E.set(taste * 0.9, 0, 0)); r.turn[r.of('feel' + k + '3')]!.setFromEuler(E.set(taste * 0.8, m * 0.05 * Math.sin(t * 3 + s), 0))
    }
    for (const l of LEGS) {
      const foot = [...legAt(l)[2]] as V3
      if (this.power > 0.02) { const hang = smooth(0, 1, this.power); foot[0] = mix(foot[0], foot[0] * 0.55, hang); foot[1] = mix(foot[1], -0.22, hang); foot[2] = mix(foot[2], foot[2] - 0.14, hang) }
      if (this.walk) { const phase = this.walk * TAU + (['R1', 'L2', 'R3'].includes(l) ? 0 : Math.PI); foot[2] += Math.cos(phase) * 0.05; foot[1] += Math.max(0, Math.sin(phase)) * 0.05 }
      plant(r, l, foot)
    }
    r.send(this.mat.uniforms.uBone!.value as Float32Array)
    this.mat.uniformsNeedUpdate = true
  }
  /** Steps taken so far, for a moth that is walked along something. */
  set steps(n: number) { this.walk = n }
  dispose(): void { this.mat.dispose() }
}
