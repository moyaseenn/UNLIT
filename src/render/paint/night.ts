// The painted night: a sky of broad strokes, a belt of cloud that the wind pushes along, a few stars and the moon, a ball that moths have bitten into.
// All of it is one gray sheet (public/assets/paint/sky.webp, painted by tools/paint/sky.py) and gets its colours here, from the four inks of the island. What is real about it is on docs/research/real/night-sky.md.
import { LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RedFormat, RepeatWrapping, Texture, UnsignedByteType } from 'three'

/** The clouds go round once in this many seconds: 0.03 degrees a second, what a cloud 15 km away does in a wind of 8 m/s. */
export const BELT = 4000

export async function loadNight(from: Blob | string): Promise<Texture> {
  const pic = await createImageBitmap(typeof from === 'string' ? await (await fetch(from)).blob() : from, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })
  const t = new Texture(pic); t.flipY = false; t.colorSpace = NoColorSpace; t.format = RedFormat; t.type = UnsignedByteType; t.wrapS = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true
  return t
}

export const NIGHT = /* glsl */ `
uniform sampler2D tNight; uniform vec4 uMoonAt, uBelt; // the moon: degrees to the right, degrees up, degrees to its edge. The belt: how far it has drifted, the clock, -, 1 = painted
float belt(float n, vec2 q) { return texture(tNight, vec2(q.x, (n + clamp(q.y, .003, .997)) * .2)).r; }
vec3 night(vec3 d, float az, float el) {
  float ra = az * .0174533, ce = sqrt(max(0., 1. - d.y * d.y)), am = uMoonAt.x * .0174533, em = uMoonAt.y * .0174533;
  vec3 l = vec3(ce * sin(ra), d.y, -ce * cos(ra)), M = vec3(cos(em) * sin(am), sin(em), -cos(em) * cos(am));
  vec2 m = vec2(dot(l, vec3(cos(am), 0., sin(am))), dot(l, vec3(-sin(am) * sin(em), cos(em), cos(am) * sin(em)))) * 57.2958 / uMoonAt.z; // 1 at its edge
  float ahead = step(0., dot(l, M)), away = ahead > .5 ? max(length(m) - 1., 0.) * uMoonAt.z : 90.; // degrees from its edge
  vec2 q = vec2(az / 120., 1. - (el + 2.) / 30.);
  float st = belt(2., vec2(q.x, abs(fract(q.y * .5) * 2. - 1.))) - .5;
  vec3 c0 = uSkyInk[0], c1 = uSkyInk[1], c2 = uSkyInk[2], c3 = uSkyInk[3];
  // the air: lightest low down, where one looks through most of it. The strokes push the borders up and down
  float h = el + st * 7.;
  vec3 c = mix(c0 * .47, c1 * .50, smoothstep(.5, 7.5, h)); c = mix(c, c2 * .54, smoothstep(5., 18., h)); c = mix(c, c3 * .55, smoothstep(14., 34., h)); c *= 1. + st * .32;
  float glow = exp(-away / 5.5);
  // beside a full moon only the strong stars are left. The low ones flicker, their light comes through more air
  vec2 s = vec2(az * ce, el) / 2.3, si = floor(s); float k = fract(sin(dot(si, vec2(127.1, 311.7))) * 43758.5453), kb = fract(k * 77.13);
  if (k > .72) {
    vec2 at = (fract(s) - .16 - .68 * vec2(fract(k * 917.3), fract(k * 371.9))) * 2.3; float w = max(fwidth(el), .004), r = .020 + .060 * pow(kb, 7.);
    float star = smoothstep(r + w * .9, r - w * .4, length(at)) * (.30 + .70 * kb) * (1. + .30 * sin(uBelt.y * (9. + 14. * fract(k * 31.7)) + k * 400.) * smoothstep(26., 4., el)) * smoothstep(2., 12., el) * (1. - glow);
    c = mix(c, vec3(.93, .90, .84), clamp(star, 0., 1.));
  }
  c += mix(c0, vec3(.88, .80, .70), .45) * glow * (.24 + .26 * st);
  // the moon
  vec2 mu = clamp(m / 1.10, -.99, .99) * vec2(.5, -.5) + .5; float a = texture(tNight, vec2(.5 + mu.x * .5, .6 + mu.y * .4)).r * ahead * step(dot(m, m), 1.14), t = texture(tNight, vec2(mu.x * .5, .6 + mu.y * .4)).r;
  vec3 mc = mix(vec3(.080, .062, .105), vec3(.45, .39, .45), smoothstep(.02, .34, t)); mc = mix(mc, vec3(.85, .75, .56), smoothstep(.28, .58, t)); mc = mix(mc, vec3(1., .965, .85), smoothstep(.54, .84, t));
  c = mix(c, mc, a);
  // the clouds: dark underneath, lit from above, and silver where they hang near the moon
  vec2 b = vec2(q.x + uBelt.x, q.y); float cov = belt(0., b) * smoothstep(28., 26.5, el), u = belt(1., b), near = exp(-pow(away / 17., 1.3));
  vec3 cl = mix(mix(c1, c2, .5) * .40, mix(c0, c1, .55) * .66, smoothstep(.08, .38, u)); cl = mix(cl, mix(c0, vec3(.94, .88, .77), .18 + .62 * near), smoothstep(.32, .90, u) * (.42 + .58 * near));
  // the side of a head that looks at the moon catches it: the silver edge
  vec2 to = normalize(vec2(uMoonAt.x - az, uMoonAt.y - el) + .001); float open = belt(0., b + vec2(to.x / 120., -to.y / 30.) * .42); cl = mix(cl, vec3(.96, .91, .80), clamp(cov - open, 0., 1.) * (.12 + .80 * near));
  c = mix(c, mix(cl, mc * .84, a * .75 * smoothstep(.95, .70, cov)), cov); // thin cloud over the moon is a veil that shines, a thick one hides it
  return mix(c, c0 * .44, .55 * smoothstep(1.3, 0., el));
}
`
