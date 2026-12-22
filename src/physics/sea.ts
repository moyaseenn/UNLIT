/**
 * The sea, in numbers. One sum of real waves, and everybody asks this file: the shader that paints the water
 * (SEA, the same sum in GLSL) and whatever floats on it (sea.height, sea.slope), so a boat lies on the wave
 * you see under it. It is a sum of place and time and nothing else, like the wind next door.
 *
 * What it copies (docs/research/real/water.md): a harbour on a quiet night. Every wave runs as fast as a wave of its
 * length does, w² = g k tanh(k depth), so make one four times as long and it runs twice as fast. Waves come in groups,
 * and a group is half as fast as its waves. A quay wall throws them back like a mirror throws light: the
 * wave that comes back is the one behind the mirror, so at the stone both meet and the water goes up and down
 * twice as far as outside.
 */
import { Vector2, Vector4 } from 'three'

const G = 9.81
/** how deep it is at the quay, metres. In shallow water every wave gets slower. */
export const DEPTH = 6
/** How long each wave is (metres), how far it leans away from the wind (degrees), and how steep it is. The first four are ripples one only sees close by, the next five make the picture, the two long ones are the swell from outside: they lift everything slowly. */
const WAVES: [number, number, number][] = [[0.34, -14, 0.034], [0.55, 38, 0.037], [0.83, 24, 0.040], [1.31, -37, 0.043], [1.97, 9, 0.045], [3.1, -19, 0.050], [4.7, 31, 0.052], [7.6, -8, 0.046], [12.4, 15, 0.022], [23, -23, 0.0085], [46, 5, 0.0042]]
export const SEA_WAVES = WAVES.length
/** The four smallest are only drawn, nothing is moved by them: a wave shorter than half a boat goes under it and is gone. */
const FELT = 4
/** how much of a wave the wall throws back, and how many metres out it has lost itself among the others */
const BACK = 0.9, FADE = 24

/** A sum of waves as the shader wants it: which way and how tight (x, z), how fast it turns, how steep. `x`, `z`: the way they run, one metre long. */
const packed = (x: number, z: number): Vector4[] => WAVES.map(([l, a, s]) => {
  const k = (2 * Math.PI) / l, t = (a * Math.PI) / 180, c = Math.cos(t), n = Math.sin(t)
  return new Vector4((x * c - z * n) * k, (x * n + z * c) * k, Math.sqrt(G * k * Math.tanh(k * DEPTH)), s)
})

/** Something that lies or stands in the water: a boat, a buoy, a post. The shader sends rings away from it and puts its picture into the mirror. */
export interface Floating {
  x: number; z: number; yaw: number
  /** half its length and half its width at the water, and how far it stands out of it, metres */
  long: number; wide: number; high: number
  /** how much it stirs the water, 0 to 1 */
  stir: number
  color: [number, number, number]
  /** an open boat: the water stays out of it */
  open?: boolean
}

export class Sea {
  /** Whoever swims puts itself in here, and takes itself out again. The ten nearest ones are drawn. */
  readonly floats = new Set<Floating>()
  /** the town's clock, in seconds: the same number the shader has in uTime */
  time = 0
  /** for the shader: uWaves, uShore and uRun */
  readonly waves: Vector4[] = packed(1, 0)
  /** two round walls: water inside the first one and outside the second one. 0: no wall there. */
  readonly shore = new Vector2()
  /** the way the waves run */
  readonly run = new Vector2(1, 0)

  /** x, z: the way the waves run here. Near a shore every wave turns towards it, whatever the wind does. */
  open(x: number, z: number, shore: readonly [number, number]): void {
    this.run.set(x, z).normalize(); this.shore.set(...shore)
    packed(this.run.x, this.run.y).forEach((v, i) => this.waves[i]!.copy(v))
  }

  /** How high the water stands at a place, metres above the middle (0). */
  height(x: number, z: number, t = this.time): number { this.sum(x, z, t); return out.h }
  /** How steep it is there: metres up per metre along x and along z. */
  slope(x: number, z: number, t = this.time): [number, number] { this.sum(x, z, t); return [out.gx, out.gz] }

  private sum(x: number, z: number, t: number): void {
    out.h = out.gx = out.gz = 0
    this.add(x, z, t, 1, 0, 0)
    const r = Math.hypot(x, z), inside = this.shore.x > 0 && r < this.shore.x + 1
    if (r < 0.01 || (!inside && !this.shore.y)) return
    const d = Math.max(0, inside ? this.shore.x - r : r - this.shore.y), o = inside ? 1 : -1, nx = (x / r) * o, nz = (z / r) * o // the way into the wall
    const hits = (nx * this.run.x + nz * this.run.y) / 0.35, part = BACK * Math.exp(-d / FADE) * smooth(hits)
    if (part > 0.01) this.add(x + 2 * d * nx, z + 2 * d * nz, t, part, nx, nz)
  }
  private add(x: number, z: number, t: number, part: number, nx: number, nz: number): void {
    for (let i = FELT; i < this.waves.length; i++) {
      const w = this.waves[i]!, kx = w.x, kz = w.y, om = w.z, k = Math.hypot(kx, kz)
      const e = (kx * 0.099 - kz * 0.119) * x + (kz * 0.099 + kx * 0.119) * z - 0.0496 * om * t + i * 1.7, b = (kx * 0.042 + kz * 0.206) * x + (kz * 0.042 - kx * 0.206) * z - 0.021 * om * t + i * 4.1
      const u = kx * x + kz * z - om * t + i * 2.4 + 0.9 * Math.sin(b), group = part * (1 + 0.6 * Math.sin(e)) * w.w, c = group * Math.cos(u), ux = kx / k, uz = kz / k, q = 2 * (ux * nx + uz * nz)
      out.h += (group / k) * Math.sin(u); out.gx += c * (ux - q * nx); out.gz += c * (uz - q * nz)
    }
  }
}
const out = { h: 0, gx: 0, gz: 0 }, smooth = (t: number): number => { const q = Math.min(1, Math.max(0, t)); return q * q * (3 - 2 * q) }

/** The one sea of the island you are on. */
export const sea = new Sea()

/** The same sum for the shader. Needs uTime. */
export const SEA = /* glsl */ `
uniform vec4 uWaves[${WAVES.length}]; uniform vec2 uShore, uRun; uniform float uTime;
// one wave at a place: x how high (1 is its crest), y how it climbs there
vec2 seaOne(vec4 w, float i, vec2 p) {
  vec2 q = vec2(-w.y, w.x); float e = dot(w.xy * .099 + q * .119, p) - .0496 * w.z * uTime + i * 1.7, b = dot(w.xy * .042 - q * .206, p) - .021 * w.z * uTime + i * 4.1;
  float u = dot(w.xy, p) - w.z * uTime + i * 2.4 + .9 * sin(b); return vec2(sin(u), cos(u)) * (1. + .6 * sin(e));
}
// the wall near a place: xy the way into it, z how far away it is, w how much of the waves comes back from it here
vec4 seaWall(vec2 p) {
  float r = length(p); bool inside = uShore.x > 0. && r < uShore.x + 1.; if (!inside && uShore.y <= 0.) return vec4(0., 0., 1e4, 0.);
  vec2 n = p / max(r, .01) * (inside ? 1. : -1.); float d = max(0., inside ? uShore.x - r : r - uShore.y);
  return vec4(n, d, ${BACK.toFixed(2)} * exp(-d / ${FADE.toFixed(1)}) * smoothstep(0., .35, dot(n, uRun)));
}
// how high the water stands
float seaHeight(vec2 p) {
  vec4 wall = seaWall(p); float h = 0.;
  for (int i = ${FELT}; i < ${WAVES.length}; i++) { vec4 w = uWaves[i]; float s = seaOne(w, float(i), p).x; if (wall.w > .01) s += wall.w * seaOne(w, float(i), p + 2. * wall.z * wall.xy).x; h += s * w.w / length(w.xy); }
  return h;
}`
