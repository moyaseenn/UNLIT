// The captain's table at night, seen from above at an angle: the old chart with its corners held down, the six islands on it as little painted models (chart-isles.ts), the boat that stands where you are,
// the ferry's log on a slanted box that says what the picked island has, and a lamp on a chain that swings with the ship and moves every shadow on the table (chart-light.ts).
// What it is made after, with the numbers: docs/research/real/chart-table.md. How it is played: src/game/chart.ts. It is a scene of its own with its own camera, drawn instead of the street while it's open, and nothing at all while it's closed.
// Measure: 8 is one metre, the top of the table is at height 0, x goes to the right, z towards us.
import { BufferAttribute, BufferGeometry, Group, Mesh, PerspectiveCamera, Scene, Vector2, Vector3, type RawShaderMaterial } from 'three'
import { noise } from '../audio/noise'
import { road } from '../content/path'
import type { IslandId } from '../content/town'
import type { Ink } from '../render/ink'
import { PAINT } from '../render/paint/names'
import { veilMaterial, veilMesh } from '../render/paint/veil'
import { CabinLight, casts } from './chart-light'
import { buildIsle, carousel, FOOT, gear, LAND, NUMBER, Panes, PLACES, RIDE, SHOWN, SIZE, WHEELS, WHOLE, type Isle } from './chart-isles'
import { canvas, chartPaper, LOG, logPage, nameBoard, PLATE_AT, railPlate, signBoard, type Page } from './chart-paper'
import { Make } from './make'
import { Pen, rng, Sink, wedges, type V2, type V3 } from './pen'

const TAU = Math.PI * 2, { cos, sin, min, max, PI } = Math
const mixed = (a: number, b: number, t: number): number => a + (b - a) * t
/** the sheet with the chart: its middle, how wide, how deep */
export const SHEET = { x: -1.9, z: -0.16, w: 12.5, d: 7.56 }
/** the log on its slanted box: its middle, how wide the page is, how steep it lies */
const BOOK = { x: 6.5, z: 0.35, w: 3.75, tilt: 0.36, y: 0.66 }
/** the hook the lamp hangs on, and how far below it the flame is */
const HOOK: V3 = [1.3, 7.5, -2.6], CHAIN = 3.7
/** the ship rolls once in so many seconds, that much (a ferry at its pier) */
const ROLL = 2.8, LEAN = 0.021
/** a pendulum of .46 m: its own swing, and how little the air slows it */
const SWING = Math.sqrt(9.81 / (CHAIN / 8)), DRAG = 0.03
const PITCH = 0.79, FOV = 24

/** what has to be in the picture in a window of any shape: the chart, the log, the plate with the keys, the sign and the lamp */
const POINTS: V3[] = [[SHEET.x - SHEET.w / 2 - 0.1, 0, 3.6], [SHEET.x - SHEET.w / 2 - 0.1, 0.2, -3.7], [BOOK.x + BOOK.w / 2 + 0.3, 0.4, 2.6], [BOOK.x + BOOK.w / 2 + 0.3, 1.4, -1.3], [0, -0.12, 4.52], [-2.4, 2.62, -4.25], [1.3, 4.5, -2.6]]

const PANE_VERT = /* glsl */ `
in vec3 position; in vec2 aC; in vec2 aK; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform sampler2D tOn; uniform float uTime; out vec2 vC; out float vOn, vHow;
void main() { vC = aC; vHow = aK.y; float on = texelFetch(tOn, ivec2(int(aK.x + .5), 0), 0).r; vOn = on * (1. + .05 * sin(uTime * (2.1 + mod(aK.x, 5.) * .37) + aK.x) + .03 * sin(uTime * 7.3 + aK.x * 2.7)); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); }`
// a window that is lit is bright in its lower middle, where the lamp stands, and orange towards its rim. One that isn't is night blue with a streak of the big lamp in it
const PANE_FRAG = /* glsl */ `
in vec2 vC; in float vOn, vHow;
void main() {
  vec2 q = vC - vec2(.5, .42); float r = length(q * vec2(1.5, 1.2)), streak = smoothstep(.10, .0, abs(vC.x * .8 + vC.y * .6 - .82));
  vec3 lit = mix(vec3(1., .93, .66), vec3(1., .66, .24), smoothstep(.1, .85, r)), dark = mix(vec3(.085, .10, .20), vec3(.05, .06, .13), vC.y) + streak * vec3(.16, .19, .28);
  if (vHow > 1.5 && vHow < 2.5) lit = mix(vec3(1., .80, .42), vec3(.93, .47, .20), smoothstep(.0, 1., vC.y)); if (vHow > 2.5) { lit = vec3(1., .94, .70); dark = vec3(.30, .31, .40) + streak * .2; }
  o0 = vec4(mix(dark, lit, sat(vOn)), 0.); o1 = vec4(.5, .5, 2. / 255., 16. / 255.);
}`
const GLOW_VERT = /* glsl */ `
in vec3 position; in vec2 aC; in vec4 aK; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform sampler2D tOn, tWarm; uniform vec4 uWarm; out vec2 vC; flat out vec4 vG;
void main() { float on = texelFetch(tOn, ivec2(int(aK.x + .5), 0), 0).r; vC = aC; float crowd = max(0., textureLod(tWarm, (position.xz - uWarm.xy) * uWarm.zw, 0.).r * 4. - 1.); vG = vec4(on * aK.z / (1. + .8 * crowd + .14 * crowd * crowd), /* where many stand together they share one glow */ aK.w, aK.x, 0.); vec4 v = viewMatrix * modelMatrix * vec4(position, 1.); v.xy += aC * aK.y; v.z += .26; gl_Position = on > .02 ? projectionMatrix * v : vec4(5., 5., 5., 1.); }`
const GLOW_FRAG = /* glsl */ `
in vec2 vC; flat in vec4 vG;
void main() { float r = length(vC) + (noise(vC * .23 + vG.z * .37) - .5) * .22, a = .20 * smoothstep(1., .66, r) + .26 * smoothstep(.74, .40, r) + .30 * smoothstep(.42, .08, r); vec3 c = vG.y < .5 ? vec3(1., .57, .19) : vG.y < 1.5 ? vec3(.30, .95, .74) : vec3(1., .74, .46); o0 = vec4(c * a * vG.x, 0.); o1 = vec4(0.); }`
// the glass of the hanging lamp: calm and bright, brightest round the flame
const FLAME_VERT = /* glsl */ `
in vec3 position; in vec3 normal; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; out vec3 vL, vN, vW; void main() { vL = position; vN = mat3(modelMatrix) * normal; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`
const FLAME_FRAG = /* glsl */ `
in vec3 vL, vN, vW; uniform float uTime; uniform vec3 cameraPosition;
void main() { vec3 V = normalize(cameraPosition - vW); float rim = 1. - abs(dot(normalize(vN), V)), h = vL.y, flick = .02 * sin(uTime * 8.3) + .015 * sin(uTime * 13.1); float m = smoothstep(.62, .0, length(vec2(rim * .5, h + .10 + flick)));
  vec3 c = mix(vec3(1., .72, .30), vec3(1., .97, .80), m); c = mix(c, vec3(.96, .55, .20), smoothstep(.72, 1., rim) * .8); o0 = vec4(c, 0.); o1 = vec4(.5, .5, 3. / 255., 20. / 255.); }`
// the harbour through the round windows: night sky with a few stars, a line of hills with lights, water with the moon in it. It tilts when the ship rolls
const VIEW_VERT = /* glsl */ `
in vec3 position; in vec2 uv; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; out vec2 vC; flat out float vSide; void main() { vC = uv; vSide = position.x > 0. ? 1. : -1.; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); }`
const VIEW_FRAG = /* glsl */ `
in vec2 vC; flat in float vSide; uniform float uTime, uRoll; uniform vec2 uLitAll;
void main() { // left: out to sea, with the only moon there is. Right: the town, its windows and the lighthouse
  float a = uRoll * 1.6, town = step(0., vSide); vec2 p = mat2(cos(a), -sin(a), sin(a), cos(a)) * vC; p.y += uRoll * .9 * vSide; float n = noise(p * .21 + vSide * .3), hz = mix(-.10, -.22, town);
  vec3 sky = mix(vec3(.34, .32, .62), vec3(.09, .11, .33), smoothstep(-.1, .9, p.y + (n - .5) * .5)); vec2 g = floor(p * 9.), f = fract(p * 9.) - .5; float s = h1(g.x * 3.1 + g.y * 17.7 + vSide); sky += step(.86, s) * smoothstep(.17, .07, length(f + (vec2(h1(s * 91.), h1(s * 37.)) - .5) * .5)) * vec3(.9, .9, .8) * step(.05, p.y);
  if (town < .5) { vec2 mo = p - vec2(.18, .40); float md = length(mo); sky = mix(sky, vec3(.99, .95, .80) - .10 * smoothstep(.45, .7, noise(mo * .9 + .3)), smoothstep(.265, .25, md)); sky += vec3(.30, .28, .34) * smoothstep(.70, .24, md) * step(.262, md); }
  float hill = hz + mix(.05 + .10 * noise(vec2(p.x * .16 + vSide, .3)), .14 + .34 * smoothstep(1., -.25, abs(p.x + .22)) * (.8 + .4 * noise(vec2(p.x * .5, .7))), town); vec3 land = mix(vec3(.15, .16, .36), vec3(.09, .10, .25), town);
  vec2 roof = vec2(p.x * 9., hill); if (town > .5) hill += .05 * (1. - 2. * abs(fract(roof.x) - .5)) * step(.3, h1(floor(roof.x) * 3.1));
  vec2 w = vec2(p.x * 11., (p.y - hz) * 12.); float win = town * step(.42, h1(floor(w.x) * 7.3 + floor(w.y) * 3.7)) * step(abs(fract(w.x) - .5), .22) * step(abs(fract(w.y) - .5), .28) * step(p.y, hill - .04); land = mix(land, vec3(1., .78, .36), win * step(h1(floor(w.x) * 1.7 + floor(w.y) * 9.1), uLitAll.x * .92 + .06));
  if (town > .5) { vec2 q = p - vec2(.52, hz); float tw = step(abs(q.x), .045 - q.y * .03) * step(0., q.y) * step(q.y, .56); land = mix(land, mix(vec3(.62, .60, .62), vec3(.55, .24, .22), step(.5, fract(q.y * 5.))) * .62, tw); hill = max(hill, hz + .56 * tw); vec2 l = q - vec2(0., .60); float lamp = smoothstep(.05, .03, length(l)), turn = sin(uTime * .7); sky += vec3(1., .86, .50) * uLitAll.y * smoothstep(.10, .0, abs(l.y - l.x * .12) / (.3 + abs(l.x) * .6)) * step(0., l.x * turn) * abs(turn) * .55 * smoothstep(1.6, 0., abs(l.x)); sky = mix(sky, vec3(1., .93, .66), lamp * (.35 + .65 * uLitAll.y)); land = mix(land, vec3(1., .93, .66), lamp); }
  float t = uTime * .35, d = hz - p.y, wave = noise(vec2(p.x * .55 + t * .06, d * (2.6 - d * 1.2) + t * .10)), glint = (1. - town) * smoothstep(.55, .63, noise(vec2(p.x * .9 - t * .05, d * 4.1 + t * .13))) * smoothstep(.36, .05, abs(p.x - .18) - d * .20) + town * .6 * uLitAll.x * smoothstep(.60, .66, noise(vec2(p.x * 1.7 - t * .04, d * 3.1 + t * .11))) * smoothstep(.55, .0, d);
  vec3 sea = mix(vec3(.17, .24, .47), vec3(.05, .12, .27), sat(d * 1.5)) + (wave - .5) * vec3(.10, .16, .22) + glint * mix(vec3(.80, .74, .56), vec3(.85, .55, .22), town);
  vec3 c = p.y < hz ? sea : p.y < hill ? land : sky; float rim = length(vC); c *= mix(1., .55, smoothstep(.72, 1., rim)); c += vec3(.55, .50, .42) * smoothstep(.05, .02, abs(rim - .80)) * smoothstep(.2, .7, dot(normalize(vC), normalize(vec2(-.7, .7)))) * .35;
  o0 = vec4(c, 0.); o1 = vec4(.5, .5, 4. / 255., 20. / 255.);
}`
// the water of a model is poured resin: dark in the middle, paler along its shore, brush strokes on it that creep like water, and in it the light of the windows that stand round it
const WATER_VERT = /* glsl */ `
in vec3 position; in vec2 aC; in vec2 aK; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform sampler2D tOn; out vec3 vW; out vec2 vC; flat out float vOn, vKind; void main() { vW = (modelMatrix * vec4(position, 1.)).xyz; vC = aC; vKind = aK.y; vOn = texelFetch(tOn, ivec2(int(aK.x + .5), 0), 0).r; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`
const WATER_FRAG = /* glsl */ `
in vec3 vW; in vec2 vC; flat in float vOn, vKind; uniform float uTime; uniform vec3 cameraPosition; uniform mat4 viewMatrix;
void main() {
  float r = length(vC), t = uTime * .22, a = atan(vC.y, vC.x), jade = step(.5, vKind); vec2 p = vW.xz; float n = noise(p * .23 + vec2(t * .021, t * .013)), m = noise(vec2(p.x * .47 - t * .03, p.y * 1.25 + t * .017)), k = noise(vec2(p.x * .9 + t * .02, p.y * 2.6 - t * .03));
  vec3 deep = mix(vec3(.050, .185, .330), vec3(.03, .30, .30), jade), pale = mix(vec3(.16, .43, .55), vec3(.18, .66, .58), jade), c = mix(deep, pale, smoothstep(.42, 1.02, r + (n - .5) * .5)); c += (smoothstep(.55, .60, m) - smoothstep(.64, .70, m) * .5) * mix(vec3(.05, .11, .13), vec3(.06, .16, .12), jade); c += smoothstep(.66, .70, k) * vec3(.13, .16, .15);
  vec3 N = normalize(vec3((m - .5) * .5, 1., (k - .5) * .5)), V = normalize(cameraPosition - vW); Place at = Place(vW, vec3(vW.x, 9., -vW.z), vec3(0., 1., 0.), N, V, vec3(0.), vec3(vC, 0.), 1, 0., .9, 60., 60., .2); Light o = lightOn(at); vec3 q = finish(c, o, at, 0., 0.);
  // the windows behind the water, upside down in it and torn into strokes by the ripples. The jade well shines by itself, the more the more of its town is awake
  float lie = 0.; for (int i = 1; i < 4; i++) lie += texture(tWarm, (p - vec2((m - .5) * .10, .13 * float(i)) - uWarm.xy) * uWarm.zw).r; lie *= smoothstep(.40, .56, noise(vec2(p.x * 2.6 + (m - .5) * .4, p.y * .42 + t * .02)));
  q += mix(vec3(.80, .44, .13), vec3(.30, .72, .50), jade) * min(lie * 2., 1.6) * .8 + jade * vec3(.10, .62, .47) * (.12 + .88 * vOn) * max(0., 1. - r * .8) * .75;
  o0 = vec4(q, 0.); o1 = vec4(.5, .5, 1. / 255., 20. / 255.);
}`

export interface Hit { isle?: IslandId; row?: number; key?: 'go' | 'card' | 'stay' | 'left' | 'right' | 'up' | 'down' }
type Draw = (p: Pen, m: Make, w: Panes) => void

export class ChartTable {
  readonly scene = new Scene(); readonly camera = new PerspectiveCamera(FOV, 16 / 9, 8, 60)
  isles!: Record<IslandId, Isle>
  private town = new Group(); private light: CabinLight; private mats: { paint: RawShaderMaterial; marks: RawShaderMaterial; pane: RawShaderMaterial; glow: RawShaderMaterial; water: RawShaderMaterial; veils: RawShaderMaterial; look: RawShaderMaterial; flame: RawShaderMaterial; ink: RawShaderMaterial }
  private boards = new Map<IslandId, { mat: RawShaderMaterial; pick: number }>(); private flags = new Map<IslandId, Mesh>(); private gold!: Mesh; private dash!: Mesh
  private lamp = new Group(); private boat = new Group(); private ride = new Group(); private wheels: { m: Mesh; by: number }[] = []; private log!: RawShaderMaterial; private page!: HTMLCanvasElement
  private way: Vector3[] = []; private long = 0; private here: IslandId = 'saltwick'; private picked: IslandId | null = null; private street = -1; private shown = 0
  private th = new Vector2(0.03, 0.01); private om = new Vector2(); private time = 0
  private work: Generator<void>; /** all of it is there */ made = false

  constructor(private ink: Ink) {
    const L = (this.light = new CabinLight(ink, [-9.4, 9.4, -4.5, 4.7])); L.lamps[0]!.set(HOOK[0], HOOK[1] - CHAIN, HOOK[2], REACH)
    this.mats = { paint: L.paint(), marks: L.paint(true), pane: L.special(PANE_VERT, PANE_FRAG), glow: L.special(GLOW_VERT, GLOW_FRAG, { laid: true, air: true }), water: L.special(WATER_VERT, WATER_FRAG), veils: veilMaterial(L.own), look: L.special(VIEW_VERT, VIEW_FRAG, { uniforms: { uRoll: { value: 0 }, uLitAll: { value: new Vector2() } } }), flame: L.special(FLAME_VERT, FLAME_FRAG), ink: L.sheet(solidInk(), 1) }
    this.work = this.build()
  }
  /** Builds one more piece (a few hundredths of a second), true when nothing is left. So it can be made while somebody plays, without a stutter. */
  step(): boolean { return this.made || (this.work.next().done ? (this.made = true) : false) }
  /** Whatever is still missing, now. */
  finish(): this { while (!this.step()); return this }

  private solid(draw: Draw, seed: number, id: number, into: Group | Scene = this.scene, throws = true): Mesh {
    const sink = new Sink(true), over = new Sink(true), p = new Pen(sink), m = new Make(p, seed), w = new Panes(), q = this.mats; p.marks = over; p.casts = true; p.zone = 0; p.id = id; p.free(0, 0, 0); draw(p, m, w); this.lights.push(...w.lights)
    const mesh = new Mesh(wedges(sink)[0]!, q.paint); mesh.frustumCulled = false; if (throws) casts(mesh); into.add(mesh)
    if (over.count) { const o = new Mesh(wedges(over, 1, false)[0]!, q.marks); o.renderOrder = 3; o.frustumCulled = false; mesh.add(o) }
    if (m.veils.length) mesh.add(veilMesh(m.veils, q.veils)); for (const o of w.meshes(q.pane, q.glow, q.water)) if (o.geometry.index!.count) mesh.add(o); return mesh
  }
  private laid(g: BufferGeometry, m: RawShaderMaterial, at: V3, tilt = 0, throws = false): Mesh { const q = new Mesh(g, m); q.position.set(...at); q.rotation.x = tilt; q.frustumCulled = false; this.scene.add(q); return throws ? casts(q) : q }

  private *build(): Generator<void> {
    const weak = this.ink.level < 3, L = this.light, dots = (n: number, h: number): [number, number] => { const w = weak ? Math.round(n * 0.62) : n; return [w, Math.round(w * h)] }; this.scene.add(this.town); L.warm(Object.values(this.mats)); yield
    this.solid(room, 11, 20, this.scene, false); yield; this.solid(things, 5, 90); yield
    const isles = {} as Record<IslandId, Isle>; for (const id of Object.keys(PLACES) as IslandId[]) { this.solid((p, m, w) => { isles[id] = buildIsle(id, p, m, w) }, 3, 130 + isleNumber(id) * 17); yield } this.isles = isles
    // the chart itself: its middle lies flat, its two short sides want to roll up again
    const c = chartPaper(SHEET.w, SHEET.d, weak ? 104 : 170, Object.values(PLACES).map(s => ({ ...s, x: s.x - SHEET.x, z: s.z - SHEET.z })), { x: 3.08 - SHEET.x, z: 1.02 - SHEET.z, w: 1.4 }, { x: -7.12 - SHEET.x, z: -1.9 - SHEET.z, r: 0.64 }); yield
    this.laid(curled(SHEET.w, SHEET.d, 56, 26), L.sheet(c, 1), [SHEET.x, 0.014, SHEET.z], 0, true); yield
    this.page = canvas(...dots(800, LOG.high / 100))[0]; this.log = L.sheet(this.page, 2); this.laid(flat(BOOK.w, (BOOK.w * LOG.high) / 100), this.log, [BOOK.x, BOOK.y + 0.04, BOOK.z], BOOK.tilt, true); yield
    for (const [id, name, says] of NAMES) { const at = PLACES[id], mat = L.sheet(nameBoard(name, says, ...dots(420, (BOARD.h - 0.07) / (BOARD.w - 0.07))), 5, true), q = this.laid(flat(BOARD.w - 0.07, BOARD.h - 0.07), mat, [at.x, BOARD.y, at.z + BOARD.z], BOARD.tilt); q.translateY(0.05); mat.uniforms.uGlow!.value = 0.16; this.boards.set(id, { mat, pick: 0 }); yield }
    this.laid(flat(KEYS.w, KEYS.h), L.sheet(railPlate(1400, Math.round((1400 * KEYS.h) / KEYS.w)), 3), [KEYS.x, KEYS.y, KEYS.z], KEYS.tilt); yield; this.laid(flat(SIGN.w, SIGN.h), L.sheet(signBoard('Where to?', ...dots(820, SIGN.h / SIGN.w)), 4), [SIGN.x, SIGN.y, SIGN.z], PI / 2)
    for (const x of PORTS) this.laid(disc(PORT.r, x), this.mats.look, [0, PORT.y, PORT.z - 0.06]); yield
    // the lamp, the boat, what turns, the flags
    this.lamp.position.set(...HOOK); this.boat.scale.setScalar(1.3); this.scene.add(this.lamp, this.boat, this.ride); this.solid(lampBody, 7, 60, this.lamp, false); this.solid(boat, 9, 40, this.boat)
    const glass = new Mesh(turnedBody([[0.2, -0.42], [0.33, -0.3], [0.36, -0.05], [0.3, 0.2], [0.2, 0.38]], 20), this.mats.flame); glass.position.y = -CHAIN; glass.frustumCulled = false; this.lamp.add(glass)
    for (const q of WHEELS) { const at = PLACES[q.on], g = new Group(); g.position.set(at.x + q.at[0] * SIZE, q.at[1] * SIZE, at.z + q.at[2] * SIZE); g.rotation.y = q.yaw; g.scale.setScalar(SIZE); this.scene.add(g); this.wheels.push({ m: this.solid(p => { p.zone = LAND + isleNumber(q.on); gear(p, q.mat, q.r, 0.055, q.teeth) }, 1, 200 + q.teeth, g), by: q.by }) } yield
    const fox = PLACES.foxwick; this.ride.position.set(fox.x, RIDE * SIZE, fox.z); this.ride.scale.setScalar(SIZE); this.solid((p, _, w) => { p.zone = LAND + isleNumber('foxwick'); carousel(p, w, WHOLE + isleNumber('foxwick')) }, 1, 180, this.ride)
    for (const id of Object.keys(PLACES) as IslandId[]) { const q = this.solid(p => isles[id].pins.forEach((at, i) => pennant(p, at, 0.3, 0.2, i % 2 ? 'coral' : 'cream')), 2, 150); q.visible = false; this.flags.set(id, q) }
    this.gold = this.solid(p => { p.zone = SHOWN; pennant(p, [0, 0, 0], 0.62, 0.44, '#ffd23f') }, 2, 190); this.gold.visible = false; this.dash = this.laid(new BufferGeometry(), this.mats.ink, [0, 0, 0]); this.frame(16, 9)
  }

  /** Which houses are lit: 0 dark to 1 bright, for every lesson of the game. fresh: lit since somebody stood here the last time. Those are still dark when the table opens, and go on one after the other while you watch. */
  lit(level: (house: string) => number, fresh: (house: string) => boolean = () => false): void {
    const late: number[] = []; for (const [id, n] of NUMBER) { const l = max(0, min(1, level(id))); this.goal[n] = l; this.now[n] = l; this.flash[n] = 0; if (fresh(id)) { late.push(n); this.now[n] = 0; this.goal[n] = 0 } }
    const gap = min(0.3, 1.7 / max(1, late.length)); this.due = late.map((n, k) => ({ n, at: 0.55 + k * gap, k, of: late.length })); this.show()
  }
  private now = new Float32Array(256); private goal = new Float32Array(256); private flash = new Float32Array(256); private due: { n: number; at: number; k: number; of: number }[] = []; private lights: Panes['lights'] = []
  /** a house has just gone on, the k-th of so many */
  rang: (k: number, of: number) => void = () => {}
  /** Puts how bright every house is right now into the paint, and pours its light on what is around it. */
  private show(): void {
    const d = this.light.on.image.data as Uint8Array, share = (of: readonly string[]): number => of.reduce((s, h) => s + (this.now[NUMBER.get(h)!]! > 0.8 ? 1 : 0), 0) / max(1, of.length), mine = this.picked ? road.filter(q => q.island === this.picked)[this.street]?.lessons ?? [] : []
    d.fill(0); d[0] = 255; for (const n of NUMBER.values()) { d[n * 4] = Math.round(this.now[n]! * 255); d[n * 4 + 3] = 255 } for (const h of mine) d[NUMBER.get(h)! * 4 + 1] = 255; d[SHOWN * 4] = d[SHOWN * 4 + 1] = d[SHOWN * 4 + 3] = 255
    for (const id of Object.keys(PLACES) as IslandId[]) { const k = isleNumber(id), s = share(road.filter(q => q.island === id).flatMap(q => q.lessons)); this.now[WHOLE + k] = s; d[(WHOLE + k) * 4] = Math.round(s * 255); d.set([0, id === this.picked ? 96 : 0, 255, 255], (LAND + k) * 4) }
    this.light.on.needsUpdate = true; this.light.pour(this.lights.map(([n, x, z, r]) => [x, z, r, this.now[n]! * (1 + 1.3 * this.flash[n]!)] as const)); (this.mats.look.uniforms.uLitAll!.value as Vector2).set(share([...NUMBER.keys()]), this.now[NUMBER.get(road[5]!.lessons.at(-1)!)!]!)
  }
  /** Lamps don't jump: a house that goes on flares up, and calms down. */
  private wake(dt: number): void {
    let moved = false; for (const q of this.due) if ((q.at -= dt) <= 0) { this.goal[q.n] = 1; this.flash[q.n] = 1; this.rang(q.k, q.of) } this.due = this.due.filter(q => q.at > 0)
    for (const n of NUMBER.values()) { const d = this.goal[n]! - this.now[n]!; if (d) { this.now[n] = Math.abs(d) < 0.004 ? this.goal[n]! : this.now[n]! + d * (1 - Math.exp(-dt * 11)); moved = true } if (this.flash[n]) { this.flash[n] = this.flash[n]! < 0.01 ? 0 : this.flash[n]! * Math.exp(-dt * 3.2); moved = true } }
    if (moved) this.show()
  }
  /** The log says something else. */
  write(p: Page): void { logPage(this.page, p); (this.log.uniforms.tInk!.value as { needsUpdate: boolean }).needsUpdate = true }
  /** The boat lies at an island. */
  put(id: IslandId): void { this.here = id; const q = this.isles[id].dock; this.boat.position.set(q[0], 0.012, q[2]); this.boat.rotation.set(0, PLACES[id].z > 0 ? -0.85 : 0.95, 0) }
  /** Another island is picked, and a street of it: its houses stand in our light, its flag is up, and the course to it is drawn on the chart. */
  pick(id: IslandId, row: number): void {
    const was = this.picked; if (was === id && this.street === row) return; this.picked = id; this.street = row; const pin = this.isles[id].pins[row] ?? this.isles[id].pins[0]!; this.gold.visible = true; this.gold.position.set(...pin); for (const [k, m] of this.flags) m.visible = k === id
    this.show()
    if (was !== id) { this.way = id === this.here ? [] : course(this.isles[this.here], this.isles[id]); this.long = this.way.reduce((s, q, i) => s + (i ? q.distanceTo(this.way[i - 1]!) : 0), 0); const g = this.dash.geometry; this.dash.geometry = dashes(this.way); g.dispose(); this.shown = 0 }
  }
  /** how long the course is, in the table's measure */
  get far(): number { return this.long }
  /** The boat on its course, t from 0 to 1. */
  sail(t: number, dt: number): void {
    if (this.way.length < 2) return; let s = t * this.long, i = 1; while (i < this.way.length - 1 && s > this.way[i]!.distanceTo(this.way[i - 1]!)) { s -= this.way[i]!.distanceTo(this.way[i - 1]!); i++ }
    const a = this.way[i - 1]!, b = this.way[i]!, k = min(1, s / max(1e-6, a.distanceTo(b))), to = Math.atan2(-(b.z - a.z), b.x - a.x), d = to - this.boat.rotation.y; this.boat.position.set(mixed(a.x, b.x, k), 0.012, mixed(a.z, b.z, k)); this.boat.rotation.y += Math.atan2(sin(d), cos(d)) * (1 - Math.exp(-dt * 7))
  }
  /** What lies under this place of the picture (0 to 1 from the left, 0 to 1 from the top). */
  hit(x: number, y: number): Hit | null {
    const near = new Vector3(x * 2 - 1, 1 - y * 2, -1).unproject(this.camera), dir = new Vector3(x * 2 - 1, 1 - y * 2, 1).unproject(this.camera).sub(near).normalize(), on = (o: V3, tilt: number): Vector2 => { const n = new Vector3(0, cos(tilt), sin(tilt)), q = new Vector3(...o), p = near.clone().addScaledVector(dir, q.clone().sub(near).dot(n) / dir.dot(n)).sub(q); return new Vector2(p.x, -(p.z * cos(tilt) - p.y * sin(tilt))) }
    const k = on([KEYS.x, KEYS.y, KEYS.z], KEYS.tilt); if (Math.abs(k.x) < KEYS.w / 2 && Math.abs(k.y) < KEYS.h / 2) { const u = k.x / KEYS.w + 0.5; return { key: PLATE.find(q => u < q[0])![1] } }
    const g = on([BOOK.x, BOOK.y + 0.04, BOOK.z], BOOK.tilt), u = BOOK.w / 100; if (Math.abs(g.x) < BOOK.w / 2) { const r = Math.floor((((LOG.high / 2) * u - g.y) / u - LOG.top) / LOG.step); if (r >= 0 && r < 6) return { row: r } }
    let best: IslandId | null = null, d = 1.62; for (const id of Object.keys(PLACES) as IslandId[]) { const at = PLACES[id], q = new Vector3(at.x, 0.6, at.z + 0.35).sub(near).cross(dir).length(); if (q < d) { d = q; best = id } } return best ? { isle: best } : null
  }

  /** One picture of the table. dt: seconds since the last one. */
  draw(dt: number, w: number, h: number): void {
    this.wake(dt); const t = (this.time += dt), ink = this.ink, L = this.light, plain = ink.brush.uPlain!.value as { set(a: number, b: number, c: number, d: number): void }; this.frame(w, h, dt)
    // the ship rolls and pitches a little, the lamp is a pendulum on it: θ″ = −(g/L)(θ − roll) − 2ζωθ′, in small steps so it stays the same on every computer
    const roll = LEAN * (sin((t / ROLL) * TAU) + 0.55 * sin((t / 4.7) * TAU + 1)), pitch = LEAN * 0.55 * sin((t / 3.9) * TAU + 2), s = min(dt, 0.1), n = Math.ceil(s / 0.008), e = s / max(1, n), k2 = SWING * SWING, z = 2 * DRAG * SWING
    // the ribs of the ship creak where she stops leaning over and comes back, the wider she leaned the louder
    const ship = this.ship, side = Math.sign(roll - ship.at); if (side && side !== ship.side) { const wide = Math.abs(roll - ship.turned) / (3.1 * LEAN); if (ship.side && wide > 0.6 && t - ship.heard > 2.6) { ship.heard = t; noise('creak', { size: 1, force: wide * 0.8, pan: side * -0.45 }) } ship.side = side; ship.turned = roll } ship.at = roll
    for (let i = 0; i < n; i++) { this.om.x += (-k2 * (this.th.x - roll) - z * this.om.x) * e; this.om.y += (-k2 * (this.th.y - pitch) - z * this.om.y) * e; this.th.x += this.om.x * e; this.th.y += this.om.y * e }
    this.lamp.rotation.set(-this.th.y, 0, this.th.x); this.lamp.updateMatrixWorld(); const q = new Vector3(0, -CHAIN, 0).applyMatrix4(this.lamp.matrixWorld); L.lamps[0]!.set(q.x, q.y, q.z, REACH * (1 + 0.012 * sin(t * 8.3) + 0.01 * sin(t * 13.1))); this.mats.look.uniforms.uRoll!.value = roll
    // our own lantern: we stand in front of the table and hold it towards the island that is picked
    const to = this.picked ? PLACES[this.picked] : null, l = L.lamps[1]!, k = 1 - Math.exp(-dt * 8); if (to) { if (l.w < 1) l.set(to.x, 3.4, to.z + 3.1, 5.2); l.x += (to.x - l.x) * k; l.z += (to.z + 3.1 - l.z) * k }
    for (const [id, b] of this.boards) { b.pick += ((id === this.picked ? 1 : 0) - b.pick) * (1 - Math.exp(-dt * 16)); b.mat.uniforms.uPick!.value = b.pick }
    for (const g of this.wheels) g.m.rotation.z = t * g.by * 0.7
    this.ride.rotation.y = t * 0.35; this.shown = min(1, this.shown + dt / 0.45); this.dash.geometry.setDrawRange(0, Math.floor(((this.dash.geometry.index?.count ?? 0) / 6) * this.shown) * 6)
    plain.set(0.05, 0.035, 0.05, 1); ink.brush.uFocus!.value = this.back; ink.passers.here.length = 0; this.scene.updateMatrixWorld(); L.cast(this.scene); ink.render(this.scene, this.camera, this.town, 0, t); plain.set(0, 0, 0, 0)
  }
  /** how the ship leaned a picture ago, to which side it goes over, where it turned round, and when one heard it creak */
  private ship = { at: 0, side: 0, turned: 0, heard: -9 }
  private box = ''; private eye = new Vector3(); private back = 24; private lean = new Vector3()
  /** Moves the camera back until everything that has to be read is in the picture, whatever shape the window has, and lets it lean a little towards what is picked. What is left over in a high window goes to the wall. */
  private frame(w: number, h: number, dt = 0): void {
    const c = this.camera, key = w + 'x' + h
    if (this.box !== key) {
      this.box = key; c.aspect = w / h; c.updateProjectionMatrix(); this.eye.set(0.2, 0, 0); this.back = 24
      for (let i = 0; i < 18; i++) {
        this.stand(this.eye, this.back); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const q of POINTS) { const v = new Vector3(...q).project(c); x0 = min(x0, v.x); x1 = max(x1, v.x); y0 = min(y0, v.y); y1 = max(y1, v.y) }
        const tall = this.back * Math.tan((FOV * PI) / 360), room = max(0, 1.98 - (y1 - y0)); this.eye.x += ((x0 + x1) / 2) * tall * c.aspect; this.eye.z -= ((y0 + 0.99 - room * 0.22) * tall) / sin(PITCH); this.back *= Math.pow(max((x1 - x0) / 1.985, (y1 - y0) / 1.98), 0.9)
      }
    }
    const to = this.picked ? PLACES[this.picked] : null; this.lean.lerp(new Vector3(to ? (to.x + 1.9) * 0.026 : 0, 0, to ? to.z * 0.03 : 0), 1 - Math.exp(-dt * 4)); this.stand(new Vector3().copy(this.eye).add(this.lean), this.back)
  }
  private stand(at: Vector3, d: number): void { const c = this.camera; c.position.set(at.x, at.y + sin(PITCH) * d, at.z + cos(PITCH) * d); c.lookAt(at); c.near = max(1, d - 9); c.far = d + 14; c.updateProjectionMatrix(); c.updateMatrixWorld() }
  dispose(): void { this.scene.traverse(o => (o as Mesh).geometry?.dispose()); this.light.dispose() }
}
const isleNumber = (id: IslandId): number => (Object.keys(PLACES) as IslandId[]).indexOf(id)

/** how the islands are called and what one learns there (the same words as on the old chart) */
export const NAMES: [IslandId, string, string][] = [['saltwick', 'Saltwick', 'Python, from zero'], ['deepwick', 'Deepwick', 'Python, the deep end'], ['cogwick', 'Cogwick', 'Java'], ['foxwick', 'Foxwick', 'How AI thinks'], ['starwick', 'Starwick', 'Linear algebra'], ['dawnwick', 'Dawnwick', 'Machine learning']]
/** how far the hanging lamp reaches */
const REACH = 15
/** the name boards lean on the front of the feet, so they look at us */
const BOARD = { w: 2.46, h: 0.97, y: 0.345, z: 1.585, tilt: PI / 2 - 0.66 }
/** the plate with the keys lies on the slanted rail in front. Where on it each key is, from the left: up to there, this one */
const KEYS = { x: 0.15, y: 0.2, z: 4.215, w: 10.4, h: 0.56, tilt: 0.62 }, CAP = (0.66 * KEYS.h) / KEYS.w, PLATE: [number, NonNullable<Hit['key']>][] = [[PLATE_AT[0] + CAP, 'left'], [0.235, 'right'], [PLATE_AT[1] + CAP, 'up'], [0.44, 'down'], [0.615, 'go'], [0.815, 'card'], [2, 'stay']]
const SIGN = { x: -2.38, y: 1.95, z: -4.11, w: 3.5, h: 0.98 }
const PORTS = [-6.15, 6.25], PORT = { r: 0.96, y: 1.95, z: -4.27 }

// ---- the sheets
/** a sheet that lies on the table, its middle at 0 */
function flat(w: number, d: number): BufferGeometry { return sheetOf([-w / 2, 0, d / 2, w / 2, 0, d / 2, w / 2, 0, -d / 2, -w / 2, 0, -d / 2], [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], [0, 0, 1, 0, 1, 1, 0, 1], [0, 1, 2, 0, 2, 3]) }
function sheetOf(P: number[], N: number[], U: number[], I: number[]): BufferGeometry { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); if (N.length) g.setAttribute('normal', new BufferAttribute(new Float32Array(N), 3)); if (U.length) g.setAttribute('uv', new BufferAttribute(new Float32Array(U), 2)); g.setIndex(I); return g }
/** The chart: paper that was rolled up for a hundred years rolls up again at its short ends, but not where something lies on its corners. */
const curl = (x: number, z: number, w: number, d: number): number => { const e = max(0, 1 - (w / 2 - Math.abs(x)) / 1.05), side = max(0, 1 - ((2 * z) / d) ** 4 * 0.9), f = max(0, 1 - (d / 2 - Math.abs(z)) / 0.6), along = 0.5 + 0.5 * sin(x * 1.7 + (z > 0 ? 1.1 : 3.9)); return e * e * 0.36 * side + f * f * 0.075 * along * (1 - e) + 0.006 * sin(x * 2.1 + z) }
function curled(w: number, d: number, nx: number, nz: number): BufferGeometry {
  const P: number[] = [], N: number[] = [], U: number[] = [], I: number[] = [], H = (x: number, z: number): number => curl(x, z, w, d)
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const c = cos((i / nx) * PI), u = 0.5 - 0.5 * c * (0.55 + 0.45 * Math.abs(c)), x = (u - 0.5) * w, z = (j / nz - 0.5) * d, e = 0.02, n = new Vector3((H(x - e, z) - H(x + e, z)) / (2 * e), 1, (H(x, z - e) - H(x, z + e)) / (2 * e)).normalize(), h = H(x, z); P.push(x - Math.sign(x) * h * h * 0.9, h, z); N.push(n.x, n.y, n.z); U.push(u, 1 - j / nz) }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; I.push(a, a + nx + 1, a + nx + 2, a, a + nx + 2, a + 1) } return sheetOf(P, N, U, I)
}
function disc(r: number, x: number): BufferGeometry { const P: number[] = [x, 0, 0], U = [0, 0], I: number[] = [], n = 40; for (let i = 0; i <= n; i++) { const a = (i / n) * TAU; P.push(x + cos(a) * r, sin(a) * r, 0); U.push(cos(a), sin(a)); if (i) I.push(0, i, i + 1) } return sheetOf(P, [], U, I) }
/** something round, for materials that aren't painted ones */
function turnedBody(prof: V2[], n: number): BufferGeometry { const P: number[] = [], N: number[] = [], I: number[] = [], m = prof.length; for (let i = 0; i <= n; i++) for (let k = 0; k < m; k++) { const a = (i / n) * TAU, p = prof[k]!, q = prof[max(0, k - 1)]!, r = prof[min(m - 1, k + 1)]!, dx = r[0] - q[0], dy = r[1] - q[1], l = Math.hypot(dx, dy); P.push(cos(a) * p[0], p[1], sin(a) * p[0]); N.push((cos(a) * dy) / l, -dx / l, (sin(a) * dy) / l); if (i && k) { const c = i * m + k; I.push(c, c - 1, c - m - 1, c, c - m - 1, c - m) } } return sheetOf(P, N, [], I) }
function solidInk(): HTMLCanvasElement { const [c, g] = canvas(4, 4); g.fillStyle = '#8c2f1e'; g.fillRect(0, 0, 4, 4); return c }

// ---- the course
/** what else lies on the chart: middle and how wide */
const LYING: [number, number, number][] = [[-7.86, 2.95, 0.62], [-7.5, -3.38, 0.62], [3.72, 2.98, 0.42], [2.72, 2.35, 0.3]]
/** How much water is left between this place and the next solid thing: the feet of the islands, their name boards, what lies about, and the end of the paper. */
export function water(x: number, z: number): number {
  let d = min(x - (SHEET.x - SHEET.w / 2), SHEET.x + SHEET.w / 2 - x, z - (SHEET.z - SHEET.d / 2), SHEET.z + SHEET.d / 2 - z); for (const [a, b, r] of LYING) d = min(d, Math.hypot(x - a, z - b) - r)
  for (const q of Object.values(PLACES)) d = min(d, Math.hypot(x - q.x, z - q.z) - FOOT * SIZE, Math.hypot(max(0, Math.abs(x - q.x) - BOARD.w / 2), max(0, Math.abs(z - q.z - BOARD.z) - 0.27))); return d
}
/** From where the boat lies to where it will lie. A flood runs out from the goal over a fine net and never through anything solid, the boat follows it back the shortest way, and then the course is pulled tight like a rope, as long as it stays in the water. */
export function course(a: Pick<Isle, 'dock'>, b: Pick<Isle, 'dock'>): Vector3[] {
  const e = 0.14, x0 = SHEET.x - SHEET.w / 2, z0 = SHEET.z - SHEET.d / 2, W = Math.ceil(SHEET.w / e), H = Math.ceil(SHEET.d / e), at = (q: V3): number => Math.round((q[2] - z0) / e) * W + Math.round((q[0] - x0) / e), d = new Float32Array(W * H).fill(1e9), half = 0.235
  const price = Float32Array.from(d, (_, k) => { const free = water(x0 + (k % W) * e, z0 + Math.floor(k / W) * e); return free < half * 0.8 ? 0 : 1 + 2 * max(0, 0.42 - free) }), near = [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1], from = at(a.dock), to = at(b.dock); d[to] = 0; price[from] ||= 1; price[to] ||= 1
  for (let go = true, k = 0; go && k < 60; k++) { go = false; for (let i = 0; i < d.length; i++) { const c = k % 2 ? d.length - 1 - i : i; if (!price[c]) continue; for (const [j, n] of near.entries()) { const q = d[c + n]! + price[c]! * e * (j < 4 ? 1 : 1.414); if (q < d[c]! - 1e-5) { d[c] = q; go = true } } } }
  let pts = [new Vector3(a.dock[0], 0, a.dock[2])]; for (let c = from, k = 0; c !== to && k < 400; k++) { c += near.reduce((m, n) => (d[c + n]! < d[c + m]! ? n : m)); pts.push(new Vector3(x0 + (c % W) * e, 0, z0 + Math.floor(c / W) * e)) } pts[pts.length - 1] = new Vector3(b.dock[0], 0, b.dock[2])
  for (let k = 0; k < 90; k++) for (let i = 1; i < pts.length - 1; i++) { const p = pts[i]!, q = pts[i - 1]!.clone().add(pts[i + 1]!).multiplyScalar(0.5), now = water(q.x, q.z); if (now > half || now >= water(p.x, p.z)) p.copy(q) }
  return pts
}
/** the course as short strokes of a pen, each about as long as the gap after it */
function dashes(way: Vector3[]): BufferGeometry {
  const P: number[] = [], N: number[] = [], U: number[] = [], I: number[] = [], r = rng(4); let run = 0, next = 0.2
  const at = (s: number): [Vector3, Vector3] => { let i = 1; while (i < way.length - 1 && s > way[i]!.distanceTo(way[i - 1]!)) { s -= way[i]!.distanceTo(way[i - 1]!); i++ } const a = way[i - 1]!, d = way[i]!.clone().sub(a).normalize(); return [a.clone().addScaledVector(d, s), d] }
  for (let i = 1; i < way.length; i++) run += way[i]!.distanceTo(way[i - 1]!)
  while (next < run - 0.2) { const l = 0.17 * r.range(0.85, 1.15), [p, d] = at(next), [q] = at(next + l), k = P.length / 3, w = 0.042; for (const [o, f, u] of [[p, -w * 0.8, 0], [p, w * 0.8, 0], [q, w * r.range(0.6, 1), 1], [q, -w * r.range(0.6, 1), 1]] as const) { P.push(o.x - d.z * f, 0.03 + curl(o.x - SHEET.x, o.z - SHEET.z, SHEET.w, SHEET.d), o.z + d.x * f); N.push(0, 1, 0); U.push(u, 0.5) } I.push(k, k + 2, k + 1, k, k + 3, k + 2); next += l + 0.14 }
  return sheetOf(P, N, U, I)
}

// ---- what is made of wood, brass and tin
function room(p: Pen, m: Make): void {
  const r = rng(8)
  // the table: thick planks, darker where they meet, and in front a slanted rail so that nothing slides off at sea
  for (let i = 0; i < 6; i++) { const z = -4.2 + 1.345 * (i + 0.5); m.plank([-14, -0.17, z], [14, -0.17, z], 1.33, 0.34 + r.range(-0.012, 0.012), { face: [0, 1, 0], mat: i % 3 === 1 ? 'old' : 'wood', edge: 0.05, crooked: 0.004, wear: 0.75, lines: 0.95, skip: 'b' }) }
  for (const x of [-8.6, 4.6, 8.75]) for (let i = 0; i < 6; i++) p.group(() => { p.move(x + r.range(-0.03, 0.03), 0, -4.2 + 1.345 * (i + 0.5) + (i % 2 ? 0.3 : -0.3)); m.turned([[0.07, 0], [0.066, 0.012], [0.004, 0.022]], 9, { mat: 'iron', ink: 0.6 }) }) // iron nails
  m.plank([-14, 0.075, 4.13], [14, 0.075, 4.13], 0.94, 0.2, { face: [0, cos(KEYS.tilt), sin(KEYS.tilt)], mat: 'dark', edge: 0.06, crooked: 0.004, wear: 0.7 }); for (let i = 0; i < 3; i++) m.plank([-14, -0.68 - i * 0.92, 4.33], [14, -0.68 - i * 0.92, 4.33], 0.9, 0.2, { face: [0, 0, 1], mat: i % 2 ? 'old' : 'wood', edge: 0.05, crooked: 0.004, skip: 'b' })
  for (const d of [-1, 1]) p.group(() => { p.move(KEYS.x + d * (KEYS.w / 2 + 0.34), 0.185, 4.21); p.rx(KEYS.tilt); m.turned([[0.13, 0], [0.12, 0.035], [0.05, 0.06], [0.004, 0.066]], 12, { mat: 'brass' }) })
  m.plank([-14, 0.12, -4.23], [14, 0.12, -4.23], 0.34, 0.16, { face: [0, 0, 1], mat: 'dark', edge: 0.04, crooked: 0.005 })
  // the wall of the cabin: painted boards on ribs of oak that lean out with the ship's side, so quiet that the table stays the brightest thing
  for (let i = 0; i < 9; i++) m.plank([-14, 0.62 + i * 0.94, -4.51 - i * 0.02], [14, 0.62 + i * 0.94, -4.51 - i * 0.02], 0.93, 0.14, { face: [0, 0, 1], mat: ['#284860', '#2b5064', '#26435a'][i % 3], paint: 'board', edge: 0.03, crooked: 0.004, wear: 0.5, lines: 0.8, skip: 'b' })
  for (const x of [-8.25, -4.42, -0.3, 4.2, 8.35]) m.plank([x, -0.2, -4.31], [x, 9, -4.49], 0.36, 0.3, { face: [0, 0, 1], mat: 'dark', edge: 0.05, crooked: 0.015, wear: 0.6 })
  // round windows: a thick brass ring with eight bolts, a hinge and a clamp
  for (const x of PORTS) p.group(() => { p.move(x, PORT.y, PORT.z - 0.1); p.rx(PI / 2); m.turned([[PORT.r - 0.03, 0.02], [PORT.r + 0.02, 0.17], [PORT.r + 0.1, 0.2], [PORT.r + 0.16, 0.14], [PORT.r + 0.32, 0.11], [PORT.r + 0.36, 0.05], [PORT.r + 0.36, 0]], 40, { mat: 'brass', wear: 0.35 }); for (let i = 0; i < 8; i++) p.group(() => { const a = (i / 8) * TAU + 0.2; p.move(cos(a) * (PORT.r + 0.24), 0.11, sin(a) * (PORT.r + 0.24)); m.turned([[0.055, 0], [0.05, 0.03], [0.004, 0.045]], 8, { mat: 'brass', ink: 0.6 }) }); p.group(() => { p.move(PORT.r + 0.12, 0.12, 0); p.ink('brass', PAINT.metal); p.box(-0.1, 0, -0.14, 0.16, 0.1, 0.14) }) })
  // the sign on two hooks
  const S = SIGN, y1 = S.y + S.h / 2; m.plank([S.x - S.w / 2 - 0.08, S.y, S.z - 0.08], [S.x + S.w / 2 + 0.08, S.y, S.z - 0.08], S.h + 0.16, 0.12, { face: [0, 0, 1], mat: 'dark', edge: 0.04, crooked: 0.01 }); for (const d of [-1, 1]) { const x = S.x + d * S.w * 0.38; m.rope([[x, y1 + 0.06, S.z], [x + d * 0.02, y1 + 0.24, S.z - 0.08], [x + d * 0.02, y1 + 0.42, S.z - 0.18]], 0.032); p.group(() => { p.move(x + d * 0.02, y1 + 0.44, S.z - 0.28); p.rx(PI / 2); m.turned([[0.05, 0], [0.05, 0.14], [0.09, 0.17], [0.004, 0.2]], 10, { mat: 'brass' }) }) }
}
/** What holds the chart down, and what belongs to writing the log. */
function things(p: Pen, m: Make): void {
  // a lead weight in a case of mahogany, brass on its ends
  p.group(() => { p.move(-7.86, 0.02, 2.95); p.ry(PI / 2 - 0.14); m.under(0, 0, 0.05, 1.4, 0.8, 0.8); m.plank([-0.47, 0.11, 0], [0.47, 0.11, 0], 0.34, 0.2, { face: [0, 1, 0], mat: 'brick', paint: 'plank', edge: 0.045, wear: 0.7 }); for (const d of [-1, 1]) { p.ink('brass', PAINT.metal); p.box(d * 0.4 - 0.075, 0, -0.185, d * 0.4 + 0.075, 0.225, 0.185) } m.turned([[0.07, 0.2], [0.05, 0.25], [0.085, 0.31], [0.07, 0.36], [0.004, 0.385]], 12, { mat: 'brass' }) })
  // a flat coil of rope: a spiral, one layer thick, its end over the edge of the chart
  p.group(() => { p.move(-7.5, 0.07, -3.38); m.under(0, -0.06, 0.05, 1.5, 1.3, 0.8); const n = 150, T = 5.4; m.rope(Array.from({ length: n + 1 }, (_, i): V3 => { const a = (i / n) * T * TAU, R = 0.07 + 0.088 * (a / TAU); return [cos(a) * R, 0.005 * sin(i * 1.7), sin(a) * R * 0.92] }), 0.05); const q = 0.07 + 0.088 * T; m.rope([[cos(T * TAU) * q, 0, sin(T * TAU) * q * 0.92], [-0.62, 0.0, 0.42], [-0.86, -0.02, 0.6], [-1.0, -0.03, 0.96], [-0.86, -0.03, 1.3]], 0.05) })
  // brass dividers, their two points on the bar of miles: that's how one measures how far it is
  p.group(() => { p.move(2.62, 0.06, 2.78); p.ry(PI - 0.2); const leg = (d: number): void => void p.group(() => { p.ry(d * 0.17); m.post([0, 0.02 + 0.03 * d, 0.05], [d * 0.03, 0.02, 0.74], 0.036, { r1: 0.028, sides: 6, mat: 'brass', paint: 'metal', crooked: 0, n: 1 }); m.post([d * 0.03, 0.02, 0.72], [0, -0.01, 1.28], 0.026, { r1: 0.006, sides: 5, mat: 'steel', paint: 'metal', crooked: 0, n: 1 }) }); leg(-1); leg(1); m.turned([[0.075, -0.03], [0.09, 0], [0.075, 0.07], [0.004, 0.085]], 12, { mat: 'brass' }); p.move(0, 0.02, -0.16); p.ink('brass', PAINT.metal); p.ring(0.1, 0.022, 14, 5) })
  // a tin mug with tea in it
  p.group(() => { p.move(3.68, 0.02, 2.95); m.under(0, 0, 0.06, 1.15, 1.05, 0.95); m.turned([[0.3, 0], [0.33, 0.02], [0.335, 0.68], [0.355, 0.7], [0.335, 0.72], [0.3, 0.7], [0.29, 0.05], [0.004, 0.05]], 22, { mat: 'cream', paint: 'metal', wear: 0.5, inside: true }); m.turned([[0.36, 0.68], [0.362, 0.7], [0.34, 0.73], [0.33, 0.7]], 22, { mat: 'sea', paint: 'metal', ink: 0 }); p.ink('dark', PAINT.leather); p.lathe([[0.295, 0.56], [0.002, 0.56]], 18); p.ink('cream', PAINT.metal); p.tube([[0.32, 0.58, 0.04], [0.46, 0.6, 0.06], [0.55, 0.48, 0.07], [0.54, 0.28, 0.07], [0.44, 0.17, 0.06], [0.32, 0.18, 0.04]], 0.04, 7) })
  // the slanted writing box with the log on it, and a clip that holds the page
  const w = BOOK.w + 0.5, d = (BOOK.w * LOG.high) / 100 + 0.42, y0 = BOOK.y - (d / 2) * sin(BOOK.tilt), y1 = BOOK.y + (d / 2) * sin(BOOK.tilt), zc = (d / 2) * cos(BOOK.tilt); m.under(BOOK.x, 0, BOOK.z + 0.1, w * 1.24, d * 1.16, 1)
  p.group(() => { p.move(BOOK.x, 0, BOOK.z); p.ink('wood', PAINT.plank); for (const s of [-1, 1]) p.group(() => { p.ry((s * PI) / 2); const pts: V2[] = s > 0 ? [[-zc, 0], [zc, 0], [zc, y1 - 0.08], [-zc, max(0.03, y0 - 0.08)]] : [[-zc, 0], [zc, 0], [zc, max(0.03, y0 - 0.08)], [-zc, y1 - 0.08]]; p.poly(pts, w / 2 - 0.06) }); p.box(-w / 2 + 0.06, 0, zc - 0.05, w / 2 - 0.06, max(0.05, y0 - 0.06), zc) })
  p.group(() => { p.move(BOOK.x, BOOK.y, BOOK.z); p.rx(BOOK.tilt); const n = 4; for (let i = 0; i < n; i++) { const e = d / n; m.plank([-w / 2, -0.06, -d / 2 + e * (i + 0.5)], [w / 2, -0.06, -d / 2 + e * (i + 0.5)], e * 0.985, 0.13, { face: [0, 1, 0], mat: i % 2 ? 'wood' : 'dark', edge: 0.03, crooked: 0.006, wear: 0.6 }) } m.plank([-w / 2, 0.05, d / 2 - 0.03], [w / 2, 0.05, d / 2 - 0.03], 0.14, 0.1, { face: [0, 1, 0], mat: 'dark', edge: 0.03 })
    p.move(0, 0.04, -d / 2 + 0.2); p.ink('brass', PAINT.metal); p.box(-0.42, 0, -0.1, 0.42, 0.06, 0.13); p.box(-0.3, 0.06, -0.12, 0.3, 0.12, -0.02) })
}
/** the same dark blue metal as the lantern we carry */
const NAVY = '#35446f'
/** a chain, a ring, a roof like a bell, four bars round the glass, and the pan with the oil. The flame is at 0, -CHAIN, 0 */
function lampBody(p: Pen, m: Make, w: Panes): void {
  const f = -CHAIN; for (let i = 0; i < 13; i++) p.group(() => { p.move(0, f + 1.24 + i * 0.2, 0); p.ry(i % 2 ? PI / 2 : 0); p.rx(PI / 2); p.scale(0.62, 1, 1); p.ink(NAVY, PAINT.metal); p.ring(0.105, 0.024, 12, 5) })
  p.group(() => { p.move(0, f, 0); p.group(() => { p.move(0, 1.06, 0); p.rx(PI / 2); p.ink(NAVY, PAINT.metal); p.ring(0.14, 0.032, 16, 6) })
    m.turned([[0.1, 0.92], [0.12, 0.86], [0.1, 0.8], [0.2, 0.72], [0.38, 0.62], [0.56, 0.5], [0.6, 0.44], [0.56, 0.42]], 22, { mat: NAVY, wear: 0.4 }); m.turned([[0.3, 0.42], [0.3, 0.34], [0.26, 0.32]], 18, { mat: NAVY })
    m.turned([[0.24, -0.4], [0.4, -0.44], [0.46, -0.5], [0.44, -0.66], [0.3, -0.78], [0.1, -0.82], [0.004, -0.82]], 22, { mat: NAVY, wear: 0.4 }); for (let i = 0; i < 8; i++) p.group(() => { const a = (i / 8) * TAU; p.move(cos(a) * 0.455, -0.58, sin(a) * 0.455); p.ink('brass', PAINT.metal); p.ball(0, 0, 0, 0.034, { seg: 7, rings: 5 }) })
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.6; p.ink(NAVY, PAINT.metal); p.tube([[cos(a) * 0.4, -0.5, sin(a) * 0.4], [cos(a) * 0.47, -0.2, sin(a) * 0.47], [cos(a) * 0.47, 0.18, sin(a) * 0.47], [cos(a) * 0.4, 0.5, sin(a) * 0.4]], 0.03, 6) }
    w.glow(p, 0, [0, -0.02, 0], 1.9, 1.25) })
}
/** The ferry, a hand's breadth long, carved out of one piece and painted, and on its bow a little red hood with a light: that's you. It looks along x. */
function boat(p: Pen, m: Make, w: Panes): void {
  m.under(0, -0.01, 0.03, 0.95, 0.55, 0.9); const n = 9, st = Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * 2 - 1, b = 0.155 * (1 - max(0, t) ** 2.2) * (1 - 0.35 * max(0, -t) ** 4); return [t * 0.38, max(0.004, b), 0.16 + 0.05 * t * t] as const })
  const skin = (mat: string, y0: number, y1: number, k0: number, k1: number): void => { p.ink(mat, PAINT.board); for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const [x0, b0, h0] = st[i]!, [x1, b1, h1] = st[i + 1]!, q: V3[] = [[x0 * k0, h0 * y0, s * b0 * k0], [x1 * k0, h1 * y0, s * b1 * k0], [x1 * k1, h1 * y1, s * b1 * k1], [x0 * k1, h0 * y1, s * b0 * k1]]; p.quad(...(s > 0 ? q : [q[1]!, q[0]!, q[3]!, q[2]!]) as [V3, V3, V3, V3]) } const [x, b, h] = st[0]!; p.quad([x * k0, h * y0, -b * k0], [x * k0, h * y0, b * k0], [x * k1, h * y1, b * k1], [x * k1, h * y1, -b * k1]) }
  skin('dark', 0, 0.3, 0.84, 0.92); skin('coral', 0.3, 0.86, 0.92, 1); skin('cream', 0.86, 1.06, 1, 1.01); p.ink('wood', PAINT.planks); for (let i = 0; i < n; i++) { const [x0, b0, h0] = st[i]!, [x1, b1, h1] = st[i + 1]!; p.quad([x0, h0 * 0.94, b0 * 0.96], [x1, h1 * 0.94, b1 * 0.96], [x1, h1 * 0.94, -b1 * 0.96], [x0, h0 * 0.94, -b0 * 0.96]) }
  p.ink('cream', PAINT.board); p.box(-0.26, 0.15, -0.085, 0.02, 0.29, 0.085); p.ink('teal', PAINT.board); p.box(-0.285, 0.29, -0.105, 0.05, 0.315, 0.105); for (const x of [-0.21, -0.12, -0.03]) w.add(p, 0, x - 0.026, 0.2, x + 0.026, 0.255, 0.087)
  p.group(() => { p.move(-0.15, 0.31, 0); m.turned([[0.048, 0], [0.044, 0.15]], 12, { mat: 'coral' }); m.turned([[0.048, 0.14], [0.052, 0.15], [0.052, 0.2], [0.034, 0.2], [0.034, 0.16]], 12, { mat: 'dark', paint: 'metal' }) })
  p.group(() => { p.move(0.16, 0.15, 0.0); p.ink('coral', PAINT.cloth); p.lathe([[0.05, 0], [0.047, 0.05], [0.026, 0.115]], 10); p.ink('mustard', PAINT.cloth); p.lathe([[0.034, 0.1], [0.036, 0.115], [0.03, 0.128]], 10); p.ink('#e6b48c', PAINT.leather); p.ball(0.008, 0.155, 0, 0.036, { seg: 9, rings: 7 }); p.ink('coral', PAINT.cloth); p.group(() => { p.move(-0.008, 0.13, 0); p.lathe([[0.043, 0], [0.047, 0.03], [0.036, 0.065], [0.014, 0.1], [0.003, 0.14]], 10) }); m.post([0.03, 0.05, 0.05], [0.085, 0.25, 0.06], 0.007, { sides: 5, r1: 0.006, crooked: 0 }); p.ink(NAVY, PAINT.metal); p.group(() => { p.move(0.1, 0.2, 0.06); p.lathe([[0.022, -0.026], [0.022, -0.018]], 8); p.lathe([[0.026, 0.02], [0.006, 0.04]], 8); for (const a of [0, PI / 2]) p.group(() => { p.ry(a); w.add(p, 0, -0.016, -0.018, 0.016, 0.02, 0, 3) }); w.glow(p, 0, [0, 0, 0], 0.17, 1.1) }) })
}
/** a pin with a little flag that is stuck into a model. h: how far it stands out of the roofs, w: how long its cloth is */
function pennant(p: Pen, at: V3, h: number, w: number, mat: string): void {
  p.group(() => { p.move(...at); p.ink('steel', PAINT.metal); p.lathe([[0.014, -0.22], [0.014, h]], 6); p.ink('brass', PAINT.metal); p.ball(0, h + 0.014, 0, 0.03, { seg: 8, rings: 5 }); p.ink(mat, PAINT.cloth); const t = 0.008, a: V2[] = [[0.008, h - 0.012], [0.008, h - 0.012 - w * 0.62], [w * 0.55, h - 0.012 - w * 0.36], [w, h - 0.012 - w * 0.31], [w * 0.55, h - 0.012 - w * 0.22]]; p.slab(a.slice().reverse(), -t, t, { back: true }) })
}
