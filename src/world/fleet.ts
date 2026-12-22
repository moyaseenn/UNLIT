/**
 * The small boats that fish far out on the night sea, each with its riding light, and the one of them that answers. It is as far away as a harbour's lamp can still be read,
 * and it says one word in real Morse with a shutter in front of its lamp: a dash is as long as three dots, there is one dot of dark inside a letter, three between two letters, seven before the word comes again.
 * A signalman's dot takes .15 s (8 words a minute). Ours takes .24 s, so that somebody who has never seen it can follow, and that is two flashes a second at most. (docs/research/real/big-lamp.md)
 * They lie in front of nothing and nothing here moves: one call for all of them, and none at all when no water is in the picture.
 */
import { BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, GLSL3, Mesh, OneFactor, OneMinusSrcAlphaFactor, RawShaderMaterial, Vector3, ZeroFactor } from 'three'
import type { V3 } from './pen'
import { FACADE } from './strip'
import type { World } from './world'

const MORSE: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
}
const DOT = 0.24
/** When the lamp is open, in dots from the beginning of the word, and how long the word is with the dark after it. */
export function beats(word: string): { on: [number, number][]; long: number } {
  const on: [number, number][] = []; let t = 0
  for (const c of word) { for (const s of MORSE[c]!) { const d = s === '-' ? 3 : 1; on.push([t, t + d]); t += d + 1 } t += 2 }
  return { on, long: t + 4 }
}

/** Where they are: metres to the side of the house whose lamp they see (as you look out from the street, over the roofs) and metres out. long: from stern to bow. way: where the bow points in the picture. The first one is the one that answers. */
interface Boat { id: string; side: number; out: number; long: number; way: 1 | -1 }
const FLEETS: Record<string, Boat[]> = {
  // seen from the picture of the whole house, from the board on the roof and from where she says her line, the first one lies on open water: between the lift and the tower, left of the armchair, and right beside us
  saltwick: [
    { id: '65-strings', side: -203, out: 600, long: 15, way: 1 }, { id: '65-strings', side: -308, out: 860, long: 14, way: -1 }, { id: '65-strings', side: -248, out: 800, long: 13, way: 1 }, { id: '65-strings', side: -159, out: 720, long: 14, way: -1 },
    { id: '65-strings', side: -114, out: 880, long: 15, way: 1 }, { id: '65-strings', side: 49, out: 760, long: 13, way: 1 }, { id: '65-strings', side: -368, out: 700, long: 14, way: 1 },
  ],
}
/** A cutter from the side, one metre long: hull, wheelhouse, mast and the boom over the deck. Everything else is lost at this distance. */
const HULL: V3[][] = [
  [[-0.5, -0.02, 0], [0.4, -0.02, 0], [0.53, 0.155, 0], [0.3, 0.115, 0], [-0.1, 0.095, 0], [-0.52, 0.115, 0]],
  [[-0.33, 0.09, 0], [-0.08, 0.09, 0], [-0.075, 0.235, 0], [-0.315, 0.235, 0]],
  [[0.13, 0.08, 0], [0.155, 0.08, 0], [0.15, 0.56, 0], [0.135, 0.56, 0]],
  [[0.12, 0.14, 0], [0.13, 0.165, 0], [-0.3, 0.335, 0], [-0.31, 0.31, 0]],
]
/** the lamp stands on the roof of the wheelhouse, the riding light hangs in the mast */
const LAMP: V3 = [-0.19, 0.3, 0], RIDING: V3 = [0.142, 0.47, 0]

export class Fleet {
  readonly mesh: Mesh
  /** the lamp of the one that answers, and how far open its shutter is */
  readonly lamp = new Vector3(0, -99, 0); open = 0
  private word: ReturnType<typeof beats> | null = null; private t = 0; private last = false

  constructor(w: World) {
    const P: number[] = [], C: number[] = [], I: number[] = [], list = FLEETS[w.island.id] ?? []
    /** at: where it is. x, y: how far from there in the picture, for a light. kind: 0 a boat, 1 a riding light, 2 the lamp that talks */
    const point = (at: V3, x: number, y: number, kind: number, r: number): void => { P.push(...at); C.push(x, y, kind, r) }
    for (const [n, b] of list.entries()) {
      const i = w.island.lots.findIndex(l => l.id === b.id); if (i < 0) continue
      const l = w.lot(i), at = (q: V3): V3 => { const p = w.out(l, b.side + q[0] * b.long * b.way, 0, FACADE - b.out); return [p[0], q[1] * b.long, p[2]] }
      for (const f of HULL) { const k = P.length / 3; f.forEach(q => point(at(q), 0, q[1], 0, 0)); for (let q = 1; q + 1 < f.length; q++) I.push(k, k + q, k + q + 1) }
      const light = (q: V3, kind: number, r: number): void => { const k = P.length / 3; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) point(at(q), x, y, kind, r); I.push(k, k + 1, k + 2, k, k + 2, k + 3) }
      light(RIDING, 1, 6); if (!n) { light(LAMP, 2, 20); this.lamp.set(...at(LAMP)) }
    }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('aC', new BufferAttribute(new Float32Array(C), 4)); g.setIndex(I)
    this.mesh = new Mesh(g, far()); this.mesh.frustumCulled = false; this.mesh.renderOrder = 4; this.mesh.userData.noShadow = true; this.mesh.visible = !!list.length
  }
  get talks(): boolean { return !!this.word }
  /** It says this word from its beginning, over and over. null: it says it to the end and is quiet then. */
  say(word: string | null): void { if (word) { this.word = beats(word); this.t = 0; this.last = false } else this.last = true }
  update(dt: number): void {
    const u = (this.mesh.material as RawShaderMaterial).uniforms, w = this.word; let to = 0
    if (w) {
      this.t += dt; let t = this.t / DOT; if (t >= w.long) { if (this.last) { this.word = null; t = -1 } else { this.t -= w.long * DOT; t -= w.long } }
      if (w.on.some(([a, b]) => t >= a && t < b)) to = 1
    }
    this.open += Math.sign(to - this.open) * Math.min(Math.abs(to - this.open), dt / 0.045) // (the shutter needs a twentieth of a second)
    u.uOn!.value = this.open; u.uTime!.value += dt
  }
  dispose(): void { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); (this.mesh.material as RawShaderMaterial).dispose() }
}

/** Without outlines: at this distance the night has eaten them. The glow of a light is drawn in front of the water it stands over, or the sea would cut its lower half off. */
const far = (): RawShaderMaterial => new RawShaderMaterial({
  glslVersion: GLSL3, side: DoubleSide, forceSinglePass: true, transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneMinusSrcAlphaFactor,
  uniforms: { uOn: { value: 0 }, uTime: { value: 0 } },
  vertexShader: /* glsl */ `precision highp float; in vec3 position; in vec4 aC; uniform mat4 viewMatrix, projectionMatrix; uniform float uOn, uTime; out vec3 vP;
void main() {
  vec4 v = viewMatrix * vec4(position, 1.); vP = aC.xyz;
  if (aC.z > .5) { v.xy += aC.xy * aC.w; v.xyz *= .55; if (aC.z > 1.5 && uOn < .01) v = vec4(0., 0., 9., 1.); }
  gl_Position = projectionMatrix * v;
}`,
  fragmentShader: /* glsl */ `precision highp float; in vec3 vP; uniform float uOn; layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
void main() {
  o1 = vec4(0.);
  if (vP.z < .5) { o0 = vec4(mix(vec3(.060, .066, .180), vec3(.110, .112, .270), clamp(vP.y * 2.2, 0., 1.)), 1.); return; } // the night between us and it, a little more of it low over the water
  float r = length(vP.xy), q = max(1. - r, 0.); bool talks = vP.z > 1.5;
  float core = 1. - smoothstep(talks ? .10 : .13, talks ? .17 : .26, r), glow = q * q * q * (talks ? .75 : .30);
  vec3 c = talks ? mix(vec3(1., .80, .50), vec3(1., .97, .88), core) : mix(vec3(1., .62, .28), vec3(1., .80, .50), core); float A = clamp(max(core, glow), 0., 1.) * (talks ? uOn : .85); if (A < .004) discard;
  o0 = vec4(c * A, A);
}`,
})
