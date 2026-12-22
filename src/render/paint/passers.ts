// The shadows of everything that lives. Every lamp nearby looks at a body from where it hangs and draws what it sees of it into a small picture of its own.
// Whatever lies behind the body, seen from that lamp, gets none of that lamp's light: the street, the steps, the walls. So a shadow starts at the feet, points away from the lamp,
// gets longer and softer the further it falls, and swings round when somebody runs past, all by itself. How dark it is depends on how much light the other lamps still send there.
// (The numbers and where they come from: docs/pictures/alive/real-world/shadows.md)
import { DepthTexture, LessEqualCompare, LinearFilter, Matrix4, NearestFilter, PerspectiveCamera, UnsignedShortType, Vector2, Vector3, Vector4, WebGLRenderTarget, type IUniform, type Object3D, type WebGLRenderer } from 'three'
import { LAMPS } from '../shaders'

/** the most shadows and the most pairs of feet at a time */
const MOST = 12, FEET = 12
/** how wide a lamp's glass is, in metres. The wider, the sooner a shadow gets soft */
const GLASS = 0.17
/** a pair of a body and a lamp is worth a shadow when the lamp gives that place at least this part of its light */
const LEAST = 0.1

export const PASSERS = /* glsl */ `
uniform highp sampler2DShadow tPass; uniform mat4 uPassM[${MOST}]; uniform vec4 uPass[${MOST}], uPassT[${MOST}], uFeet[${FEET}]; uniform int uPassN, uFeetN; // uPass: which lamp (${LAMPS}: our lantern), how strong, how far the body is from it, how soft. uPassT: where its picture lies
/** 1: this lamp's light gets here past the body, 0: the body is in the way */
float past1(int j, vec3 W) {
  vec4 q = uPassM[j] * vec4(W, 1.); vec4 p = uPass[j]; if (q.w < p.z * .5) return 1.;
  vec3 t = q.xyz / q.w; float rim = max(abs(t.x), abs(t.y)); if (rim > .97) return 1.;
  vec4 r = uPassT[j]; vec2 at = r.xy + (t.xy * .5 + .5) * r.zw; float z = min(t.z * .5 + .5, 1.) - .002, s;
  #ifdef LITE
    s = texture(tPass, vec3(at, z));
  #else
    vec2 o = max(p.w * max(1. / p.z - 1. / q.w, 0.), .011) * r.zw * .5; s = texture(tPass, vec3(at, z));
    s += texture(tPass, vec3(at + o * vec2(.55, .20), z)) + texture(tPass, vec3(at + o * vec2(-.20, .55), z)) + texture(tPass, vec3(at + o * vec2(-.55, -.20), z)) + texture(tPass, vec3(at + o * vec2(.20, -.55), z));
    #ifdef FINE
      s += texture(tPass, vec3(at + o * vec2(.85, -.52), z)) + texture(tPass, vec3(at + o * vec2(.52, .85), z)) + texture(tPass, vec3(at + o * vec2(-.85, .52), z)) + texture(tPass, vec3(at + o * vec2(-.52, -.85), z)); s /= 9.;
    #else
      s *= .2;
    #endif
  #endif
  return mix(1., s, p.y * smoothstep(.97, .84, rim));
}
/** Where feet stand not even the sky's light gets in. It is there with or without a lamp */
float underfoot(vec3 W, vec3 N) {
  float o = 1.; if (N.y < .4) return o;
  for (int j = 0; j < uFeetN; j++) { vec4 f = uFeet[j]; vec3 d = W - f.xyz; float q = (dot(d.xz, d.xz) + d.y * d.y * 3.) / (f.w * f.w); if (q < 1.) { q = 1. - q; o *= 1. - .84 * q * q * (3. - 2. * q); } }
  return o;
}
`

/** Somebody who throws shadows */
export interface Passer {
  /** what the lamps see */
  body: Object3D
  /** how many metres along the street it is */
  s: number
  /** its middle, and how far it reaches from there */
  at: Vector3; r: number
  /** the ground under it, and how wide it stands (0: no dark spot) */
  feet: Vector3; wide: number
  /** the lantern hangs on this one: seen from there it's only this much, without the pole and the hand that hold it */
  own?: { at: Vector3; r: number; /** 0..1 how strong that shadow is: when somebody turns round with the lantern right in front of them, a giant would jump over the wall */ strong?: number }
}
interface Pair { who: Passer; lamp: number; at: Vector3; r: number; weight: number; strong: number; most: number }

const D = new Vector3(), UP = new Vector3(0, 1, 0), SIDE = new Vector3(1, 0, 0)

export class Passers {
  /** whoever is near, filled anew for every picture */
  readonly here: Passer[] = []
  readonly uniforms: Record<string, IUniform>
  private rt!: WebGLRenderTarget; private tile = 0; private cam = new PerspectiveCamera(60, 1, 0.1, 10)
  private m = Array.from({ length: MOST }, () => new Matrix4()); private p = Array.from({ length: MOST }, () => new Vector4()); private t = Array.from({ length: MOST }, () => new Vector4()); private f = Array.from({ length: FEET }, () => new Vector4())
  constructor(private gl: WebGLRenderer) {
    this.uniforms = { tPass: { value: null }, uPassM: { value: this.m }, uPass: { value: this.p }, uPassT: { value: this.t }, uPassN: { value: 0 }, uFeet: { value: this.f }, uFeetN: { value: 0 } }
    this.size(128)
  }
  private size(tile: number): void {
    if (tile === this.tile) return; this.tile = tile; this.rt?.dispose()
    this.rt = new WebGLRenderTarget(tile * 4, tile * 3, { minFilter: NearestFilter, magFilter: NearestFilter }); const d = new DepthTexture(tile * 4, tile * 3, UnsignedShortType); d.compareFunction = LessEqualCompare; d.minFilter = d.magFilter = LinearFilter; this.rt.depthTexture = d; this.uniforms.tPass!.value = d
    this.gl.initRenderTarget(this.rt) // right away: as long as the card has no picture there, it refuses to draw anything that asks for it
  }
  /** The best pairs of a body and a lamp get a shadow. Weaker ones fade before they drop out, so none ever pops. */
  private pairs(lamps: Vector4[], only: Vector2[], n: number, lantern: Vector4, most: number): Pair[] {
    const all: Pair[] = []
    for (const who of this.here) {
      const mine: Pair[] = [], y = who.feet.y, s = who.s; let sum = 0.12
      const light = (l: Vector4, i: number, end = 1): void => {
        const d = Math.hypot(l.x - who.feet.x, l.y - y, l.z - who.feet.z), w = l.w * l.w, e = 1 - (d * d) / (w * 3.6); if (e <= 0 || l.y < y + 0.4) return
        const hand = i === LAMPS, g = Math.max(0, 1 - d / l.w), f = hand ? (1.16 * g * g * (3 - 2 * g)) / (1 + d * d * 0.16) : end * (e * e) / (1 + (d * d) / (w * 0.145)) * (0.82 * (l.y - y) / d + 0.18)
        sum += f; const own = hand && who.own; mine.push({ who, lamp: i, at: own ? own.at : who.at, r: own ? own.r : who.r, weight: f, strong: 1, most: own ? own.strong ?? 1 : 1 })
      }
      for (let i = 0; i < n; i++) { const t = Math.min(1, Math.min(s - only[i]!.x, only[i]!.y - s) / 1.9); if (t > 0) light(lamps[i]!, i, t * t * (3 - 2 * t)) } // the same soft end as in light.ts
      if (lantern.w > 0.02) light(lantern, LAMPS)
      mine.sort((a, b) => b.weight - a.weight); const third = mine[who.own ? 3 : 2]?.weight ?? 0
      mine.length = Math.min(mine.length, who.own ? 3 : 2)
      for (const q of mine) { const part = q.weight / sum; if (part < LEAST) continue; q.strong = Math.min(1, (part - LEAST) / 0.12) * Math.min(1, (q.weight - third) / (q.weight * 0.3)) * q.most; q.weight = part * Math.min(1, sum) * Math.min(1, who.r); if (q.strong > 0.02) all.push(q) } // when there are too many, small ones go first
    }
    all.sort((a, b) => b.weight - a.weight); const cut = all[most]?.weight ?? 0; all.length = Math.min(all.length, most)
    for (const q of all) q.strong *= Math.min(1, (q.weight - cut) / (q.weight * 0.25))
    return all.sort((a, b) => a.lamp - b.lamp) // the shader wants all shadows of one lamp side by side
  }
  /** level: how fine this computer draws (ink.ts, LEVELS) */
  draw(lamps: Vector4[], only: Vector2[], n: number, lantern: Vector4, level: number): void {
    const u = this.uniforms, feet = this.here.filter(w => w.wide > 0.02).slice(0, FEET); feet.forEach((w, i) => this.f[i]!.set(w.feet.x, w.feet.y, w.feet.z, w.wide)); u.uFeetN!.value = feet.length
    const all = this.pairs(lamps, only, n, lantern, [3, 4, 7, 9, 12, 12][level]!); u.uPassN!.value = all.length; this.here.length = 0; if (!all.length) return
    this.size([96, 128, 128, 192, 256, 256][level]!); const { gl, rt, cam, tile } = this
    rt.scissorTest = false; rt.viewport.set(0, 0, tile * 4, tile * 3); gl.setRenderTarget(rt); gl.setClearColor(0, 1); gl.clear(true, true, false); rt.scissorTest = true
    all.forEach((q, i) => {
      const l = q.lamp === LAMPS ? lantern : lamps[q.lamp]!, x = (i % 4) * tile, y = Math.floor(i / 4) * tile; cam.position.set(l.x, l.y, l.z); D.copy(q.at).sub(cam.position); const far = D.length(), wide = Math.min(1.13, Math.asin(Math.min(0.999, q.r / far)))
      cam.fov = (wide * 2 * 1.16 * 180) / Math.PI; cam.near = Math.max(0.24, far - q.r * 1.05); cam.far = far + q.r * 1.05; cam.up.copy(Math.abs(D.y) > far * 0.97 ? SIDE : UP); cam.lookAt(q.at); cam.updateProjectionMatrix(); cam.updateMatrixWorld()
      rt.viewport.set(x, y, tile, tile); rt.scissor.set(x, y, tile, tile); gl.setRenderTarget(rt); gl.render(q.who.body, cam)
      this.m[i]!.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); this.p[i]!.set(q.lamp, q.strong, far, GLASS / Math.tan((cam.fov * Math.PI) / 360)); this.t[i]!.set((i % 4) / 4, Math.floor(i / 4) / 3, 1 / 4, 1 / 3)
    })
  }
}
