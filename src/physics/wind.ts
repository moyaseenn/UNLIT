/**
 * One wind for the whole town. Everything that moves in the air asks this file: the shader for
 * cloth, leaves and smoke (WIND, the same sum in GLSL), and the code for scarves and cloaks (wind).
 * It is a sum of place and time and nothing else, so both laptops have the same wind and nobody has
 * to send it to anybody.
 *
 * What it copies (docs/research/real/wind-and-cloth.md): a quiet night, about 1.6 metres a second
 * between the houses. Gusts are patches of faster air that travel WITH the wind, so the washing at
 * the harbour lifts first and the flag two houses on lifts a moment later. Four sizes of gust lie
 * on top of one another, about 30, 11, 5 and 2.4 seconds apart, and never line up again.
 */
import { Vector3 } from 'three'

/** metres a second between the houses, on average. A flag on a roof gets about twice as much. */
export const BREEZE = 1.6
/** how fast a gust travels down the street. A little quicker than the air you feel between the houses: it comes over the roofs */
export const TRAVEL = 3.2

const tri = (x: number): number => Math.abs(((((x + 0.5) % 1) + 1) % 1) * 2 - 1)
const soft = (x: number): number => { const t = tri(x); return t * t * (3 - 2 * t) * 2 - 1 }

/**
 * How hard it blows, as a part of the ordinary breeze: 1 is ordinary, .35 a lull, 2 a strong gust.
 * s is the way along the street in metres (the wind blows towards larger s), t the town's clock.
 */
export function gust(s: number, t: number): number {
  const q = t - s / TRAVEL
  const g = 1 + 0.34 * soft(q / 11.3) + 0.24 * soft(q / 31.7 + 0.21) + 0.2 * soft(q / 4.9 + 0.6) + 0.1 * soft(q / 2.37 + 0.13)
  return g < 0.35 ? 0.35 : g
}

const DIR = new Vector3()
/** The wind at a place, in metres a second. `along` is the way the street runs there. */
export function wind(along: Vector3, s: number, t: number, out: Vector3 = DIR): Vector3 { return out.copy(along).multiplyScalar(BREEZE * gust(s, t)) }

/**
 * How far cloth swings out in it, as the sine of the angle: what wind and weight agree on. A sheet hangs still in a
 * lull, a good breeze holds it out at 15 degrees, a gust at 35. `k` is how hard the wind has it: about .3 for washing, .1 for a wool cloak.
 */
export const leanOf = (g: number, k = 0.3): number => { const r = k * g * g; return r / (1 + 0.6 * r) }

/**
 * The same wind for the shader. Needs uTime, uSide (which way round the island the street runs) and
 * uRound (how far the street is from the island's middle), all of them in Ink.shared.
 */
export const WIND = /* glsl */ `
uniform float uRound;
float windSoft(float x) { float t = abs(fract(x + .5) * 2. - 1.); return t * t * (3. - 2. * t) * 2. - 1.; }
// which way the wind blows here: along the street, the way it runs
vec2 windWay(vec2 xz) { vec2 o = normalize(xz + 1e-4) * uSide; return vec2(o.y, -o.x); }
// metres along the street
float windPlace(vec2 xz) { return mod(-uSide * atan(xz.y, xz.x), 6.283185) * uRound; }
// 1 is an ordinary breeze, .35 a lull, 2 a strong gust
float windGust(float s, float t) {
  float q = t - s / ${TRAVEL.toFixed(2)};
  return max(.35, 1. + .34 * windSoft(q / 11.3) + .24 * windSoft(q / 31.7 + .21) + .2 * windSoft(q / 4.9 + .6) + .1 * windSoft(q / 2.37 + .13));
}
// Cloth and leaves. hold: 0 where it is tied, 1 at a free end a metre away. calm: 1 in the light, less in the dark.
// The whole sheet swings out as long as the gust lasts, its lower edge comes up with it, and small waves run along it with the wind.
vec3 windPush(vec3 p, float hold, float calm) {
  float s = windPlace(p.xz), g = windGust(s, uTime) * calm, r = .3 * g * g, lean = r / (1. + .6 * r), far = hold * (.35 + .65 * hold);
  vec2 w = windWay(p.xz), o = vec2(-w.y, w.x);
  float wave = (sin(5.46 * s - 7. * uTime + 2.4 * hold) + .4 * sin(9.7 * s - 13.2 * uTime + 4.1 * hold)) * (.02 + .055 * min(g, 1.6)) * far;
  return vec3((o * (lean * far + wave) + w * (lean * .5 * far + wave * .35)), lean * lean * .5 * far).xzy;
}`
