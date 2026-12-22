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
import { Vector2, Vector3, Vector4 } from 'three'

const G = 9.81
/** how deep it is at the quay, metres. In shallow water every wave gets slower. */
export const DEPTH = 6
/** How long each wave is (metres), how far it leans away from the wind (degrees), and how steep it is. The first five are ripples one only sees close by. In a harbour they come back from every wall and every boat, so they run in all directions and flicker in place. The next five make the picture, the two long ones are the swell from outside: they lift everything slowly. */
const WAVES: [number, number, number][] = [[0.21, 104, 0.018], [0.34, -128, 0.024], [0.55, 63, 0.032], [0.83, -156, 0.034], [1.31, -37, 0.041], [1.97, 9, 0.045], [3.1, -19, 0.050], [4.7, 31, 0.052], [7.6, -8, 0.046], [12.4, 15, 0.022], [23, -23, 0.0085], [46, 5, 0.0042]]
export const SEA_WAVES = WAVES.length
/** The five smallest are only drawn, nothing is moved by them: a wave shorter than half a boat goes under it and is gone. */
const FELT = 5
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
  /** for the shader: uWaves, uShore, uArc and uRun */
  readonly waves: Vector4[] = packed(1, 0)
  /** two round walls: water inside the first one and outside the second one. 0: no wall there. */
  readonly shore = new Vector2()
  /** where the wall begins (radians), which way round it runs, and how far round. In front of its beginning the sea is open: there the boats come in. */
  readonly arc = new Vector3(0, 1, 7)
  /** the way the waves run */
  readonly run = new Vector2(1, 0)

  /** x, z: the way the waves run here. Near a shore every wave turns towards it, whatever the wind does. */
  open(x: number, z: number, shore: readonly [number, number], arc: readonly [number, number, number] = [0, 1, 7]): void {
    this.run.set(x, z).normalize(); this.shore.set(...shore); this.arc.set(...arc)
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
    if (r < 0.01 || (!inside && (!this.shore.y || r < this.shore.y))) return
    const R = inside ? this.shore.x : this.shore.y, d = Math.max(0, inside ? R - r : r - R), o = inside ? 1 : -1, nx = (x / r) * o, nz = (z / r) * o // the way into the wall
    const s = this.past(x, z) * R, end = this.arc.z * R, ends = smooth((s + 8) / 12) * smooth((end + 8 - s) / 12), corner = Math.max(smooth((s + 3) / 3) * smooth((end + 3 - s) / 3), smooth(d / 4))
    const part = BACK * Math.exp(-d / FADE) * smooth((nx * this.run.x + nz * this.run.y) / 0.35) * ends * corner
    if (part > 0.01) this.add(x + 2 * d * nx, z + 2 * d * nz, t, part, nx, nz)
  }
  /** How far round a place is from where the wall begins, in radians. Below 0: in front of it, over arc.z: past its end. */
  private past(x: number, z: number): number { const T = Math.PI * 2, gap = Math.max(0, T - this.arc.z) / 2, q = this.arc.y * (this.arc.x - Math.atan2(z, x)) + gap; return q - T * Math.floor(q / T) - gap }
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
uniform vec4 uWaves[${WAVES.length}]; uniform vec2 uShore, uRun; uniform vec3 uArc; uniform float uTime;
// one wave at a place: x how high (1 is its crest), y how it climbs there
vec2 seaOne(vec4 w, float i, vec2 p) {
  vec2 q = vec2(-w.y, w.x); float e = dot(w.xy * .099 + q * .119, p) - .0496 * w.z * uTime + i * 1.7, b = dot(w.xy * .042 - q * .206, p) - .021 * w.z * uTime + i * 4.1;
  float u = dot(w.xy, p) - w.z * uTime + i * 2.4 + (i < 4.5 ? 1.9 : .9) * sin(b); return vec2(sin(u), cos(u)) * (1. + .6 * sin(e));
}
// how far round a place is from where the wall begins, in radians: below 0 in front of it, over uArc.z past its end
float seaPast(vec2 p) { float gap = max(0., 6.2831853 - uArc.z) * .5; return mod(uArc.y * (uArc.x - atan(p.y, p.x)) + gap, 6.2831853) - gap; }
// is there a wall at a place, 0 to 1, a soft end of so many metres
float seaOn(vec2 p, float R, float soft) { float s = seaPast(p) * R; return smoothstep(-soft, 0., s) * smoothstep(uArc.z * R + soft, uArc.z * R, s); }
// the wall near a place: xy the way into it, z how far away it is, w how much of the waves comes back from it here
vec4 seaWall(vec2 p) {
  float r = length(p); bool inside = uShore.x > 0. && r < uShore.x + 1.; if (!inside && (uShore.y <= 0. || r < uShore.y)) return vec4(0., 0., 1e4, 0.);
  float R = inside ? uShore.x : uShore.y, d = max(0., inside ? R - r : r - R), s = seaPast(p) * R, end = uArc.z * R; vec2 n = p / max(r, .01) * (inside ? 1. : -1.);
  float ends = smoothstep(-8., 4., s) * smoothstep(end + 8., end - 4., s), corner = max(smoothstep(-3., 0., s) * smoothstep(end + 3., end, s), smoothstep(0., 4., d));
  return vec4(n, d, ${BACK.toFixed(2)} * exp(-d / ${FADE.toFixed(1)}) * smoothstep(0., .35, dot(n, uRun)) * ends * corner);
}
// how high the water stands
float seaHeight(vec2 p) {
  vec4 wall = seaWall(p); float h = 0.;
  for (int i = ${FELT}; i < ${WAVES.length}; i++) { vec4 w = uWaves[i]; float s = seaOne(w, float(i), p).x; if (wall.w > .01) s += wall.w * seaOne(w, float(i), p + 2. * wall.z * wall.xy).x; h += s * w.w / length(w.xy); }
  return h;
}`
