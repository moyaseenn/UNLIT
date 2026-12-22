// The painted sea. It is real water first: seven to nine waves at once, each as fast as a wave of its length really runs (c² = g/k · tanh(k·depth)), all of them with the one wind of the town.
// What we see on it is only what a mirror that ripples would show: the low sky (more of it the flatter one looks), the moon and every lamp, each as a road of short strokes that opens and closes as the waves pass. Numbers and links: docs/research/real/sea-at-night.md.
import { Vector4 } from 'three'

/** How long each wave is (metres) and how far it leans away from the wind (degrees). No two are a simple multiple, so the pattern never comes back. The long ones are the swell from outside, they carry the strokes far away. */
const WAVES: [number, number][] = [[0.83, 21], [1.31, -34], [1.97, 7], [3.1, -17], [4.7, 29], [7.6, -6], [13, 13], [24, -23], [47, 4]]
export const SEA_WAVES = WAVES.length
/** For the shader: which way and how tight (x, z), how fast it turns, how steep. `x`,`z`: the way the wind blows. */
export function seaWaves(x: number, z: number, depth = 6): Vector4[] {
  return WAVES.map(([l, a]) => { const k = (2 * Math.PI) / l, t = (a * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t); return new Vector4((x * c - z * s) * k, (x * s + z * c) * k, Math.sqrt(9.81 * k * Math.tanh(k * depth)), 0.052 * Math.min(1, 3.2 / l) ** 0.55) })
}

export const PAINT_SEA_VERT = /* glsl */ `precision highp float; precision highp int;
in vec3 position; uniform mat4 viewMatrix, projectionMatrix; out vec3 vW;
void main() { vW = position; gl_Position = projectionMatrix * (viewMatrix * vec4(position, 1.)); }`

export const PAINT_SEA_FRAG = /* glsl */ `precision highp float; precision highp int; precision highp sampler2D;
in vec3 vW; uniform sampler2D tNoise; uniform vec3 cameraPosition, uSkyInk[4]; uniform vec4 uWaves[${WAVES.length}], uGlint[12], uGlintC[12], uMoonAt; uniform vec2 uMoonDir, uShore; uniform float uTime; uniform mat4 viewMatrix;
layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
float nz(vec2 p) { return texture(tNoise, p).r; }
void main() {
  vec3 eye = cameraPosition - vW; float far = length(eye); vec3 V = eye / far;
  // the water: how high, how steep, and how much of its unrest is too small to see from here
  float h = 0., sum = 0., lost = .0006; vec2 g = vec2(0.);
  vec2 going = vW.xz - normalize(uWaves[5].xy) * uTime * 1.3; vec3 herd = .30 + 1.4 * vec3(nz(going * .0065), nz(going * .0093 + .31), nz(going * .0137 + .67)); // waves come in groups, and a group is half as fast as its waves
  for (int i = 0; i < ${WAVES.length}; i++) {
    vec4 w = uWaves[i]; float p = dot(w.xy, vW.xz), f = smoothstep(1.7, .45, fwidth(p)) * herd[i % 3]; p += float(i) * 2.4 - w.z * uTime + (herd[(i + 1) % 3] - 1.) * 5.; // no wave is a perfect ruler: its crests wander, or the small ones would cross into a net
    float s = sin(p), seen = f * smoothstep(0., .25, f); f = min(f, 1.); h += seen * s; sum += seen * seen; g += seen * w.w * normalize(w.xy) * cos(p); lost += (1. - f * f) * w.w * w.w * .5;
  }
  h /= sqrt(sum * .5 + .06); // how high for its size: 1 is an ordinary crest, whatever waves one still sees here
  float hand = nz(vW.xz * .031 + 3.) + .5 * nz(vW.xz * vec2(.11, .13)) - .75; // the brush
  // a mirror that tilts: where a wave leans away it shows the light sky over the horizon, where it leans to us the dark high up, or only deep water
  vec3 N = normalize(vec3(-g.x, 1., -g.y)); float c5 = 1. - clamp(dot(N, V), 0., 1.), F = .03 + .97 * c5 * c5 * c5 * c5 * c5;
  vec3 c0 = uSkyInk[0], c1 = uSkyInk[1], c2 = uSkyInk[2], c3 = uSkyInk[3], deep = c3 * .30 + vec3(0., .008, .012), low = mix(c0, c1, .55) * .52;
  float tilt = h + hand * 1.1; vec3 c = mix(deep, low, clamp(F * .92, 0., 1.));
  c = mix(c, mix(deep * 1.15, low, .30 + .55 * F), smoothstep(.55, .85, tilt) * .80);       // the crests: one clear stroke
  c = mix(c, mix(deep, low, F * .45) * .80, smoothstep(-.55, -.95, tilt) * .75);            // the hollows
  // everything that shines, mirrored: how steep would the water have to be here to throw it into our eye, and how near is it to that
  float el = uMoonAt.y * .0174533; vec3 M = vec3(normalize(uMoonDir) * cos(el), sin(el)).xzy, H = V + M; vec2 need = -H.xz / H.y - g;
  float size = uMoonAt.z * .0087, road = exp(-dot(need, need) / (2. * (size * size * .55 + lost))) * step(0., -dot(V.xz, M.xz)); // half the angle, because a mirror doubles it
  float lit = smoothstep(.30, .46, road * (.80 + .34 * clamp(h, -1., 1.4)) + hand * .20);
  c = mix(c, vec3(.52, .50, .60), smoothstep(.10, .42, road + hand * .2) * .42); c = mix(c, vec3(.98, .91, .74), lit * .94);
  for (int i = 0; i < 12; i++) {
    vec4 l = uGlint[i]; if (l.w <= 0.) continue; vec3 to = l.xyz - vW; float d = length(to); H = V + to / d; need = -H.xz / H.y - g;
    float q = dot(need, need); if (q > .5) continue;
    float s = exp(-q / (2. * (.0011 + .0045 * l.w * l.w + lost))) * smoothstep(uGlintC[i].w * 3., uGlintC[i].w * .4, d); s = s * (.80 + .34 * clamp(h, -1., 1.4)) + hand * .30;
    c = mix(c, uGlintC[i].rgb * vec3(.62, .46, .42), smoothstep(.08, .34, s) * .55); c = mix(c, uGlintC[i].rgb * vec3(1., 1.06, 1.10), smoothstep(.32, .52, s) * .90); // a warm shine, and the bright strokes in it
  }
  // the edge of the sea: foam that goes up and down the stone with the waves that hit it
  float an = atan(vW.z, vW.x), rr = length(vW.xz), foam = 0.;
  for (int i = 0; i < 2; i++) {
    float shore = i == 0 ? uShore.x : uShore.y; if (shore <= 0.) continue; float w = (rr - shore) * (i == 0 ? -1. : 1.) + hand * .9;
    foam = max(foam, smoothstep(.34, .20, abs(w - .30 - .28 * h)) + smoothstep(.16, .08, abs(w - 1.5 - .45 * h)) * step(.46, nz(vec2(an * 9., .2 + uTime * .01))));
  }
  c = mix(c, mix(c0, vec3(.80, .78, .80), .5), clamp(foam, 0., 1.) * .62);
  c = mix(c, c0 * .44, .8 * smoothstep(180., 900., far)); // out there it melts into the haze under the sky
  o0 = vec4(c, 0.); o1 = vec4((viewMatrix * vec4(0., 1., 0., 0.)).xy * .5 + .5, 3. / 255., (4. + .5) / 16.);
}`
