// How the black on a round animal is drawn: shapes where the skin turns away from the lamp's side, as code for the chip (it goes into engine's frame for living bodies, render/paint/body.ts).
// What four judges loved and what gave us away (docs/research/characters-ink.md): one calm sweep, and in ONE place the brush lifts off, in five to seven strokes of which no two are alike in length, width or gap.
import { type Mark } from './flesh'

/** the ways a part of an animal can be black */
export const INK = { body: 0, head: 1, wing: 2, small: 3, /** it shines by itself */ shines: 8, never: 9, /** never black, and the light ends softly on it */ face: 10 }
/** how fat the line round a thing is, as the pen counts it (WEIGHT in render/paint/ink.ts): full against the sky, thin where a thing lies on the body it belongs to */
export const LINE: Record<'none' | 'hair' | 'thin' | 'soft' | 'full' | 'fat', Mark['line']> = { none: 0, hair: 1, thin: 2, soft: 3, full: 4, fat: 5 }

/** Any measure will do, only the place where it turns 0 counts: more than 0 is black. rho: angle from the darkest point, phi: round it, 0 = the side that faces us. */
export const BLACK = /* glsl */ `
/** One stroke of a brush that lifts off: where it sits along the edge, how wide it starts, how far it reaches. All of it as angles on the round body. */
float stroke(float along, float s, float at, float wide, float far) { float k = 1. - s / far, off = abs(along - at - .10 * s * s / far); return k <= 0. ? far - s - off : wide * pow(k, .75) - off; }
float blackAt(Skin k) {
  if (k.way > 7) return -1.;
  vec3 F = normalize(k.toUs - k.key * dot(k.toUs, k.key)); float rho = acos(clamp(-dot(k.N, k.key), -1., 1.)), phi = atan(dot(k.N, cross(k.key, F)), dot(k.N, F));
  if (k.way == 1) return 1.02 - k.less - rho + .05 * sin(phi * 2.); // a head: calm
  if (k.way > 1) return 1.08 - k.less - rho;                          // wings, legs, beak: calm
  float edge = 1.20 - k.less, d = edge + .05 * sin(phi * 2. + .7) - rho, s = rho - edge + .10, a = phi * sin(max(rho, .3)); // a belly: one sweep, and the brush lifts off at the breast
  if (s > 0.) { d = max(d, stroke(a, s, .50, .030, .24)); d = max(d, stroke(a, s, .65, .085, .62)); d = max(d, stroke(a, s, .80, .034, .30)); d = max(d, stroke(a, s, .95, .070, .85)); d = max(d, stroke(a, s, 1.10, .036, .40)); }
  return d;
}
`
