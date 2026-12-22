/**
 * A sheet of paper that has been through something: it was folded once and laid open again, its lower edge was torn off along a ruler, so the pale fibres show,
 * one corner has rolled up, it's pinched where it is held, and it bulges a little over the rope it hangs on. Flat paper has one brightness from edge to edge,
 * and that's what makes it look like cardboard. Here every part of it looks somewhere else, and the light does the rest.
 *
 * A corner that has rolled up lies on a cylinder: s metres behind the line where the roll begins it has turned by a = s / R, so it lies at
 * R sin a along and R (1 - cos a) up. Photos and numbers: docs/research/real/roof-letters.md.
 */
import { AddEquation, BufferAttribute, BufferGeometry, CustomBlending, GLSL3, OneFactor, OneMinusSrcAlphaFactor, RawShaderMaterial } from 'three'
import { rgbOf } from '../render/paint/colours'
import { rng } from './pen'

/** One corner of it as it lies at rest: its place, which way it looks, on which layer: 0 the front, 1 the back, 2 the pale fibres of the torn edge, 3 the thin side of a cut one. */
export interface Point { x: number; y: number; z: number; nx: number; ny: number; nz: number; on: 0 | 1 | 2 | 3 }
export interface Sheet { flat: Point[]; idx: number[]; uv: number[]; /** how high the paper lies at a place, without the rolled corner */ height: (x: number, y: number) => number }
/** wide, high: from edge to edge. top: how far its upper edge is over the rope. fold: where it was folded, metres right of its middle. pegs: where it is held. roll: which lower corner has rolled up, 1 right, -1 left, and how much of it. */
export interface How { wide: number; high: number; top: number; fold: number; pegs: readonly number[]; roll: readonly [1 | -1, number]; thick: number; seed: number; /** how far apart its corners are at most: a big sheet gets by with fewer */ step?: number }

/** smooth chance along a line, -1 to 1 */
const noise = (seed: number) => { const h = (n: number): number => { const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1 }; return (x: number): number => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return h(i) + (h(i + 1) - h(i)) * u } }

export function sheet(o: How): Sheet {
  const r = rng(o.seed), { wide: W, high: H, top, thick: T, step = 0.12 } = o, R = 0.2, rag = noise(o.seed), rag2 = noise(o.seed + 5), side = [noise(o.seed + 9), noise(o.seed + 11), noise(o.seed + 13)] as const, bow = r.range(0, 6), low = top - H
  const [turn, long] = o.roll, tilt = r.range(0.72, 0.88), d = [turn * Math.cos(tilt), -Math.sin(tilt)] as const, from = (turn * W) / 2 * d[0] + low * d[1] - long
  const height = (x: number, y: number): number => {
    let z = 0.17 * Math.abs(x - o.fold) * Math.exp(-Math.abs(x - o.fold) * 0.62) + 0.05 * Math.abs(y - (top - H * 0.53)) // laid open again it stays a little hollow along its folds
    z += 0.06 * Math.exp(-((y / 0.1) ** 2)) + 0.016 * Math.sin(x * 1.7 + y * 1.1 + bow) * Math.min(1, Math.max(0, -y) * 1.6) // over the rope, and never quite flat
    for (const p of o.pegs) { const a = x - p, b = Math.min(0, y), far = Math.hypot(a, b); z -= 0.05 * Math.exp(-(far * far) / 0.05); z += 0.02 * Math.exp(-far / 0.5) * Math.cos(5 * Math.atan2(a, -b + 0.02)) * Math.min(1, far * 5) } // held tight, and creases run away from there
    return z
  }
  // the torn edge: long waves, and small teeth where the fibres gave way. The front layer tore a little higher than the back one
  const back = (x: number): number => low + 0.035 * rag(x * 1.3) + 0.028 * rag2(x * 5.5) + 0.014 * rag(x * 17), front = (x: number): number => back(x) + 0.075 + 0.036 * rag2(x * 6 + 3) + 0.016 * rag(x * 21 + 9)
  const line = (a: number, b: number, fine: number, coarse: number, at: number, reach: number): number[] => { const out = [a]; for (let x = a; ;) { const near = Math.abs(x - at) < reach ? fine : coarse; x += near; if (x > b - near * 0.5) break; out.push(x) } out.push(b); return out }
  const xs = [...line(-W / 2, W / 2, 0.05, step, (turn * W) / 2, long * 1.6), o.fold - 0.02, o.fold, o.fold + 0.02].sort((a, b) => a - b), ys = line(0, H, 0.05, step * 0.84, H, long * 1.5)
  const flat: Point[] = [], idx: number[] = [], uv: number[] = []
  /** where a place of the flat sheet has gone, and what has become of a direction there */
  const laid = (x: number, y: number, off: number, n: readonly [number, number, number], on: Point['on']): number => {
    const e = 0.015, z = height(x, y), gx = (height(x + e, y) - z) / e, gy = (height(x, y + e) - z) / e, s = x * d[0] + y * d[1] - from, a = s > 0 ? s / R : 0, co = Math.cos(a), si = Math.sin(a), calm = Math.max(0, 1 - a) // (a roll is stiff, no other fold crosses it)
    const m: [number, number, number] = [n[0] - gx * n[2] * calm, n[1] - gy * n[2] * calm, n[2]], along = m[0] * d[0] + m[1] * d[1], move = s > 0 ? R * si - s : 0
    const k = along * (co - 1) - m[2] * si, nx = m[0] + d[0] * k, ny = m[1] + d[1] * k, nz = along * si + m[2] * co, l = Math.hypot(nx, ny, nz) || 1
    flat.push({ x: x + d[0] * (move - si * off), y: y + d[1] * (move - si * off), z: z * calm + (s > 0 ? R * (1 - co) : 0) + co * off, nx: nx / l, ny: ny / l, nz: nz / l, on }); uv.push(x + 7, y + 3); return flat.length - 1
  }
  const at = (i: number, j: number, layer: 0 | 1): [number, number] => { const v = ys[j]! / H, x0 = xs[i]!, y1 = top + 0.012 * side[2](x0 * 1.1), y0 = layer ? back(x0) : front(x0), y = y1 + (y0 - y1) * v, u = (2 * x0) / W; return [x0 + (u > 0 ? side[0](y * 1.2) : side[1](y * 1.2)) * 0.014 * Math.abs(u) ** 8, y] }
  const n = xs.length
  for (const layer of [0, 1] as const) {
    const first = flat.length; for (let j = 0; j < ys.length; j++) for (let i = 0; i < n; i++) laid(...at(i, j, layer), layer ? -T / 2 : T / 2, [0, 0, layer ? -1 : 1], layer)
    for (let j = 0; j + 1 < ys.length; j++) for (let i = 0; i + 1 < n; i++) { const a = first + j * n + i, b = a + 1, c = a + n + 1, e = a + n; if (layer) idx.push(a, b, c, a, c, e); else idx.push(a, c, b, a, e, c) }
  }
  const rim = (a: [number, number], b: [number, number], a2: [number, number], b2: [number, number], out: readonly [number, number, number], on: 2 | 3): void => { const k = [laid(...a, T / 2, out, on), laid(...b, T / 2, out, on), laid(...b2, -T / 2, out, on), laid(...a2, -T / 2, out, on)] as const; idx.push(k[0], k[2], k[1], k[0], k[3], k[2]) }
  const last = ys.length - 1
  for (let i = 0; i + 1 < n; i++) { rim(at(i, last, 0), at(i + 1, last, 0), at(i, last, 1), at(i + 1, last, 1), [0, 0.12, 0.99], 2); rim(at(i + 1, 0, 0), at(i, 0, 0), at(i + 1, 0, 1), at(i, 0, 1), [0, 1, 0], 3) }
  for (let j = 0; j < last; j++) { rim(at(0, j, 0), at(0, j + 1, 0), at(0, j, 1), at(0, j + 1, 1), [-1, 0, 0], 3); rim(at(n - 1, j + 1, 0), at(n - 1, j, 0), at(n - 1, j + 1, 1), at(n - 1, j, 1), [1, 0, 0], 3) }
  return { flat, idx, uv, height }
}

/** Something dark and soft that lies on a sheet: where a peg or a rolled corner keeps the light away. Its middle, half as wide and half as high, how strong. */
export interface Shade { x: number; y: number; w: number; h: number; turn?: number; k: number }
const INK = rgbOf('#2c1a2c').map(v => v.toFixed(3)).join()
/** The brush for them: they only darken, and they have no outline. */
export const shadeMat = (): RawShaderMaterial => new RawShaderMaterial({
  glslVersion: GLSL3, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: OneFactor, blendDstAlpha: OneMinusSrcAlphaFactor,
  vertexShader: 'precision highp float; in vec3 position; in vec3 aAt; uniform mat4 modelViewMatrix, projectionMatrix; out vec3 vAt; void main() { vAt = aAt; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `precision highp float; in vec3 vAt; layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1; void main() { float r = length(max(abs(vAt.xy) - .3, 0.)) / .7, a = vAt.z * pow(1. - smoothstep(0., 1., r), 1.3); if (a < .004) discard; o0 = vec4(vec3(${INK}) * a, a); o1 = vec4(0.); }`,
})
/** All of them on one sheet, each cut into small squares so that it lies on the folds. */
export function shades(list: readonly Shade[], height: Sheet['height'], z: number): BufferGeometry {
  const N = 6, P: number[] = [], A: number[] = [], I: number[] = []
  for (const s of list) { const first = P.length / 3, c = Math.cos(s.turn ?? 0), q = Math.sin(s.turn ?? 0); for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const u = (i / N) * 2 - 1, v = (j / N) * 2 - 1, x = s.x + u * s.w * c - v * s.h * q, y = s.y + u * s.w * q + v * s.h * c; P.push(x, y, height(x, y) + z); A.push(u, v, s.k) } for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = first + j * (N + 1) + i; I.push(a, a + 1, a + N + 2, a, a + N + 2, a + N + 1) } }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('aAt', new BufferAttribute(new Float32Array(A), 3)); g.setIndex(new BufferAttribute(new Uint16Array(I), 1)); return g
}
