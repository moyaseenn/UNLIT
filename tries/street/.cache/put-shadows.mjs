// Puts the shadows of the living into a copy of the game. Looks at every place first, writes nothing if one is missing. Twice does no harm.   node put-shadows.mjs <folder>
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
const to = resolve(process.argv[2]), from = resolve(new URL('..', import.meta.url).pathname), missing = [], files = new Map()
const text = f => files.get(f) ?? readFileSync(join(to, f), 'utf8')
/** has: how we see that it is already done */
const put = (f, has, old, neu) => { const t = text(f); if (t.includes(has)) return; if (t.split(old).length !== 2) { missing.push(`${f}: ${old.slice(0, 90)}`); return } files.set(f, t.replace(old, () => neu)) }
const L = 'src/render/paint/light.ts', I = 'src/render/ink.ts', W = 'src/world/world.ts'
put(L, "from './passers'", "import { LAMPS, ZONES } from '../shaders'\n", "import { LAMPS, ZONES } from '../shaders'\nimport { PASSERS } from './passers'\n")
put(L, '${PASSERS}', '${PAST}\nLight lightOn(Place a) {', `\${PAST}\${PASSERS}
/** One lamp by itself: half as bright at .38 of its reach, a fifth at twice that, a tenth at three times (light spreads out over a ball). d: the way to it */
float lampOn(int i, Place a, out vec3 d) {
  vec4 l = uLamp[i]; d = l.xyz - a.W; float r = dot(d, d), w = l.w * l.w, e = 1. - r / (w * 3.6); if (e < 0.) return 0.;
  if (a.S.x > -900.) { vec2 only = uLampS[i]; if (a.S.x < only.x || a.S.x > only.y) return 0.; } // a lamp that belongs to one house stays there, from here to there along the street
  d *= inversesqrt(max(r, 1e-4)); return e * e / (1. + r / (w * .145)) * sat(dot(a.N, d) * .82 + .18); // a little goes round the corner
}
Light lightOn(Place a) {`)
put(L, 'float f = lampOn(i, a, d); sum += f', `  // Every lamp by itself: half as bright at .38 of its reach, a fifth at twice that, a tenth at three times (light spreads out over a ball), and it comes from where the lamp is.
  // What the whole town throws up into the haze (uTown) comes softly from one side and is all that throws the street's shadow
  float sum = 0.; vec3 dir = vec3(0.); if (lit > 0.) for (int i = 0; i < uLampN; i++) {
    vec4 l = uLamp[i]; vec3 d = l.xyz - W; float r = dot(d, d), w = l.w * l.w, e = 1. - r / (w * 3.6); if (e < 0.) continue;
    if (a.S.x > -900.) { vec2 only = uLampS[i]; if (a.S.x < only.x || a.S.x > only.y) continue; } // a lamp that belongs to one house stays there, from here to there along the street
    d *= inversesqrt(max(r, 1e-4)); float f = e * e / (1. + r / (w * .145)) * sat(dot(N, d) * .82 + .18); // a little goes round the corner
    sum += f; dir += d * f;
  }
`, `  // Every lamp comes from where it hangs. What the whole town throws up into the haze (uTown) comes softly from one side and is all that throws the houses' shadow
  float sum = 0., hand = 1.; vec3 dir = vec3(0.), d; if (lit > 0.) for (int i = 0; i < uLampN; i++) { float f = lampOn(i, a, d); sum += f; dir += d * f; }
  // whoever stands between a lamp and this place takes that lamp away from it. Two people in front of one lamp take it only once
  if (a.more < 1.5) { int was = -1; float open = 1.; for (int j = 0; j <= uPassN; j++) {
    int i = j < uPassN ? int(uPass[j].x + .5) : -2; if (i != was) { if (open < .999) { if (was == \${LAMPS}) hand = open; else if (lit > 0.) { float f = lampOn(was, a, d) * (1. - open); sum = max(sum - f, 0.); dir -= d * f; } } was = i; open = 1.; }
    if (j < uPassN) open = min(open, past1(j, W));
  } }
`)
put(L, '* hand; dir = mix(', 'mix(.34 * f, 1.45 * f / (1. + r * r * .16), uDusk), lit); dir = mix(', 'mix(.34 * f, 1.45 * f / (1. + r * r * .16), uDusk), lit) * hand; dir = mix(')
put(L, 'float u = underfoot(W, N)', "  if (a.more > 1.5) { o.L *= .40;", "  float u = underfoot(W, N); o.L *= u; o.base *= mix(1., u, .8);\n  if (a.more > 1.5) { o.L *= .40;")
put(I, "from './paint/passers'", "import { paintsTexture } from './paint/colours'\n", "import { paintsTexture } from './paint/colours'\nimport { Passers } from './paint/passers'\n")
put(I, 'passers: Passers', '  shared: U\n', '  /** the shadows of everything that lives: whoever is near says so before every picture (passers.here) */\n  passers: Passers\n  shared: U\n')
put(I, 'new Passers(this.gl)', '    this.castInto()\n\n    this.shared = {\n', '    this.castInto()\n    this.passers = new Passers(this.gl)\n\n    this.shared = {\n      ...this.passers.uniforms,\n')
put(I, 'this.passers.draw(', '    this.shadows(town, s)\n', '    this.shadows(town, s)\n    if (this.painted) this.passers.draw(this.lamps, this.only, this.shared.uLampN!.value as number, this.shared.uLantern!.value as Vector4, this.level)\n')
put(W, 'this.passing(dt, under)', '    this.crowd(dt)\n\n', '    this.crowd(dt)\n    if (this.paint) this.passing(dt, under)\n\n')
put(W, 'private passing(', '  private view = new Frustum(); private lens = new Matrix4()\n', `  /** Everybody who is near throws shadows: us, the people. Animals and whoever else comes by say so themselves (ink.passers.here.push, once a picture). */
  private passing(_dt: number, under: number): void {
    const here = this.ink.passers.here, g = this.kid.group.position, up = (p: Vector3, y: number): Vector3 => new Vector3(p.x, p.y + y, p.z); this.spot.visible = false
    here.push({ body: this.kid.group, s: this.body.x, at: up(g, 1), r: 1.2, feet: new Vector3(g.x, under, g.z), wide: 0.5 * Math.max(0.3, 1 - (g.y - under) * 0.2), own: { at: up(g, 0.62), r: 0.74 } })
    for (const f of this.folk) if (f.mesh.visible && f.at.distanceToSquared(g) < 260) here.push({ body: f.mesh, s: this.body.x + (f.at.x - g.x) * RIGHT.x + (f.at.z - g.z) * RIGHT.z, at: up(f.at, f.tall / 2), r: f.tall * 0.62, feet: f.at, wide: Math.max(0.4, f.shape.hip * 2.2) })
  }
  private view = new Frustum(); private lens = new Matrix4()
`)
if (missing.length) { console.error('nothing written, these places are gone:\n' + missing.join('\n')); process.exit(1) }
for (const [f, t] of files) writeFileSync(join(to, f), t)
if (to !== from) copyFileSync(join(from, 'src/render/paint/passers.ts'), join(to, 'src/render/paint/passers.ts'))
console.log(files.size ? 'in: ' + [...files.keys()].join(', ') : 'nothing new')
