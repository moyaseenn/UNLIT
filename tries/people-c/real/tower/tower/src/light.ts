// Her light. Found by photographing her 3D house with the light on and off: 13,000 spots from three sides, checked on 82 others (middle miss: 4 of 255).
//
//   finished = srgb( lin(paint) * (lamp * angle * shadow + soft(direction)) + shine )
//
// Nothing comes after that: no contrast, no extra colour, no sharpening. What looks strong is the paint.
// The lamp and the soft light hang on the camera and turn with it, so all directions here are seen from the eye: x right, y up, z towards us.
import { type V3, DEG } from '../../house/src/math.ts'

/** the one lamp, warm: degrees to our right, degrees above our line of sight, brightness in linear light */
export const LAMP = { right: 20.7, up: 33.7, color: [2.03, 1.83, 1.40] }
/** what a side gets that the lamp does not reach: very little, from above hardly more than from the front, reddish from the left. Measured on 53,000 spots of hers that lie in shadow. */
export const SOFT = { base: [.11, .095, .11], above: [.0, .02, .06], left: [.20, .13, .10], right: [.03, .02, .02], below: [.06, .03, .01] }
/** What a mirror sees round the house. Unlike the lamp it stands in the world and does not turn with us: nothing below the horizon, a pale sky above, a warm evening glow low on the right, and three cool windows. */
export const AROUND = { sky: [.17, .16, .18], glow: { round: 74, up: 10, color: [1.03, .46, .23] }, windows: { at: [[41, 34], [-119, 38], [160, 48]], color: [.68, .99, 1.31] } }

const a = LAMP.right * DEG, h = LAMP.up * DEG
export const lampDir: V3 = [Math.sin(a) * Math.cos(h), Math.sin(h), Math.cos(a) * Math.cos(h)]

/** a direction in the house's own terms: degrees round it (0 the front, + to the right), degrees up */
const way = (round: number, up: number): V3 => [Math.sin(round * DEG) * Math.cos(up * DEG), Math.sin(up * DEG), Math.cos(round * DEG) * Math.cos(up * DEG)]
const v3 = (c: readonly number[]) => `vec3(${c.map(x => x.toFixed(4)).join(', ')})`
/** The same in the graphics card's language. paint: in linear light, n: where the surface looks, v: towards the eye, smooth_: how smooth (0..1), mirror: how much it throws back, home: turns a direction seen from the eye back into the house's. */
export const LIGHT = /* glsl */`
const vec3 LAMP = ${v3(LAMP.color)}, TO = ${v3(lampDir)};
vec3 soft(vec3 n){ return ${v3(SOFT.base)} + ${v3(SOFT.above)} * max(n.y, 0.) + ${v3(SOFT.left)} * max(-n.x, 0.) + ${v3(SOFT.right)} * max(n.x, 0.) + ${v3(SOFT.below)} * max(-n.y, 0.); }
// bare metal: the darker its paint, the more it mirrors, a little lilac. That is why the white streak only shows on the dark patches.
vec3 metal(vec3 paint){ return vec3(1., .78, .77) * (.045 + .36 * clamp(1. - dot(paint, vec3(.3333)) / .17, 0., 1.)); }
// rope: its gray strands throw a lot of golden light back, its brown ones hardly any (read off her mirror layer: 7c6a58 and 442d20)
vec3 rope(vec3 paint){ return paint * mix(vec3(.86, .62, .60), vec3(1.35, 1.02, .98), smoothstep(.05, .115, dot(paint, vec3(.3333)))); }
// the lamp seen in the surface: smooth = a small white spot with a hard border, rough = nothing much
float spot(vec3 n, vec3 v, float smooth_){ float e = 10. / log2(.968 * pow(smooth_, 2.1) + .03); e *= e; return dot(n, TO) > 0. ? .155 * (e + 4.) / 2. * exp2(e * (dot(n, normalize(v + TO)) - 1.)) : 0.; }
vec3 around(vec3 d){ vec3 g = d - ${v3(way(AROUND.glow.round, AROUND.glow.up))};
  return .02 + ${v3(AROUND.sky)} * smoothstep(-.27, .66, d.y) + ${v3(AROUND.glow.color)} * exp(-dot(g.xz, g.xz) / .656 - g.y * g.y / .073) * smoothstep(-.22, .02, d.y) + ${v3(AROUND.windows.color)} * (${AROUND.windows.at.map(([r, u]) => `exp(106. * (dot(d, ${v3(way(r, u))}) - 1.))`).join(' + ')}); }
// everything mirrors more where we look along it instead of onto it
float edge(vec3 n, vec3 v){ return pow(1. - clamp(dot(n, v), 0., 1.), 5.); }
vec3 finished(vec3 paint, vec3 mirror, float smooth_, vec3 n, vec3 v, float shadow, mat3 home){
  float ink = 1. - smoothstep(.002, .02, dot(paint, vec3(.3333))); // black ink never catches the lamp, only a hint of what is round it
  vec3 seen = around(home * reflect(-v, n));
  return paint * (LAMP * max(dot(n, TO), 0.) * shadow + soft(n)) + mirror * (1. - ink) * LAMP * spot(n, v, smooth_) * shadow + seen * (mix(mirror, vec3(.04), ink) + .25 * smooth_ * edge(n, v)); }
// the black copy that makes the outline: black, but along its rim it takes a little cool light from behind the house
vec3 outline(vec3 n, vec3 v, mat3 home){ return around(home * reflect(-v, n)) * (.03 + vec3(.52, .47, .42) * edge(n, v)); }`
