/**
 * The picture a program works on (stage/picture.ts), built beside the sign: a flat of dark planks that is flown in behind the arm of the crane like the
 * scenery of a theatre, and before it things of the same wood, stone, rope, iron and paper as everything else in the street. Stones stand on shelves,
 * lanterns hang on nails and on the beams of a mobile, calls are small houses with one big window. Their numbers are painted on the things themselves.
 *
 * picture.ts says what is where at every moment, and this file builds it, moves it there and lights it. Nothing appears: a thing comes down on a cord, or
 * out from behind another one. When it's out of the question its light goes down, and only its lines are left, like everything in this town that sleeps.
 *
 * Measured in the sign's own metres (DOTS of the page long each), 0,0,0 is the upper left corner of the page, y up, z towards us, 0 where the letters of the
 * sign are. What real shelves, racks, flown scenery and slings look like, and how big: docs/research/real/pictures-of-data.md.
 */
import { BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, GLSL3, Group, Mesh, OneFactor, OneMinusSrcAlphaFactor, RawShaderMaterial, Vector3 } from 'three'
import { PAINT_FRAG, PAINT_VERT } from '../render/paint/shaders'
import { HEAD } from '../render/paint/light'
import { built, painted, ROOF, seedOf, tag, written, type Bit } from '../stage/bits'
import type { Pose, Show } from '../stage/picture'
import type { Line, Pt, View } from '../stage/views'
import { cord, loaf, wood } from './fronts/tower/forms'
import { bolt, lathe, rod } from './fronts/tower/build'
import { FACE, moved, oval, shift } from './fronts/tower/kit'
import type { Shape } from './fronts/tower/shape'
import type { Rule } from './pieces'
import type { V2, V3 } from './pen'
import { clear, prop, type Put } from './prop'
import { ARM, DOTS, type Sign } from './sign'
import type { World } from './world'

/** Things are built this many metres long for each dot of the picture, and scaled from there to the size they get on the page. */
const U = 1.4 / DOTS
/** The flat hangs behind the arm: the front of its frame, and of its planks. Between them is room for whatever waits behind something. */
const FRONT = -0.27, BACK = -0.56
const RIM = 13
/** the arm's upper and lower edge, in dots of the page, and where the two lamps over the picture are, seen from its middle, as a part of its width */
const LAMPS = 0.4
/** wood that carries letters has a quiet grain */
const LABEL = { wear: 0.25, lines: 0.16, ink: 1.8 }, WOOD = { wear: 0.35, lines: 0.5, ink: 1.8 }, SIGN = { wear: 0.3, lines: 0.15, ink: 1.3 }, PAPER = { lines: 0.15, ink: 1.2 }
const RULES: Record<string, Rule> = {
  frame: ['#a8622f planks', WOOD], slate: ['#262f3c slate', { wear: 0.35, lines: 0.2, ink: 1 }], back: ['#0c0f16 plain', { ink: 0 }], strap: ['iron metal', { ink: 1.1 }], nail: ['iron metal', { ink: 0.7 }], ring: ['steel metal', { ink: 1.2 }],
  paper: ['lampGold skin', PAPER], cap: ['dark planks', { ink: 1 }], cord: ['hemp rope', { ink: 0.9 }], rope: ['hemp rope', { ink: 1.1 }], lit: ['#e8b04a rope', { ink: 1.1 }], beam: ['#c98a4e planks', { wear: 0.35, lines: 0.45, ink: 1.4 }],
  name: ['#f6e6c0 skin', SIGN], mark: ['#a9d8ef skin', SIGN], gold: ['#f2c04e skin', SIGN], mint: ['#a8f0cb skin', SIGN], warm: ['#d9905c skin', SIGN],
  stone: ['#c9bba8 stone', { wear: 0.6, lines: 0.8, ink: 1.6 }], block: ['#7d7488 stone', { wear: 0.8, ink: 1.4 }], tile: ['lampGold skin', PAPER],
  wood0: ['#e2ad74 planks', LABEL], wood1: ['#d99a8e planks', LABEL], wood2: ['#9dbfc9 planks', LABEL], wood3: ['#b9cfa6 planks', LABEL], batten: ['#8a5230 planks', WOOD],
  crust: ['#d98f45 skin', { wear: 0.5, lines: 0.5, ink: 1.6 }], crumb: ['#f3cf90 skin', { lines: 0.2, ink: 0.6 }],
  wall: ['#e6b87c planks', WOOD], roof: ['#b8452f planks', { wear: 0.4, lines: 0.5, ink: 1.6 }], pane: ['lampGold skin', PAPER], room: ['#5a4a78 planks', { wear: 0.3, lines: 0.4, ink: 1.2 }],
  brass: ['#e9b648 skin', SIGN], plate: ['#2a2f5c skin', SIGN], pale: ['bone planks', { wear: 0.3, lines: 0.4, ink: 1.4 }], head: ['#cdbfe6 planks', { wear: 0.2, lines: 0.3, ink: 1.2 }], headway: ['#f2b83e planks', { wear: 0.2, lines: 0.3, ink: 1.2 }], bead: ['glass skin', { lines: 0, ink: 0.6 }],
}
const plate = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, round = 0.03): Shape => loaf(FACE, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, round)
const lying = (x0: number, x1: number, y: number, z: number, h: number, d: number, seed: string, o: object = {}): Shape => wood([[x0, y, z], [(x0 + x1) / 2, y - 0.004, z], [x1, y, z]], h, d, [0, 0, 1], { seed, n: 2, edge: 0.03, crooked: 0.008, chip: 0.03, ...o })
const standing = (x: number, y0: number, y1: number, z: number, w: number, d: number, seed: string, o: object = {}): Shape => wood([[x, y0, z], [x, (y0 + y1) / 2, z], [x, y1, z]], w, d, [0, 0, 1], { seed, n: 2, edge: 0.03, crooked: 0.006, chip: 0.02, ...o })

// ---- what every kind of piece is built of. w and h in metres, its middle at 0,0,0. `lit` is what a lamp burns in: that gets dark by itself

interface Built { /** how far in front its writing stands */ face: number | ((w: number, h: number) => number); draw(put: Put, w: number, h: number, b: Bit): void; lit?(put: Put, w: number, h: number, b: Bit): void }
/** A block with four corners that aren't quite where they should be. */
const hewn = (w: number, h: number, seed: number): V2[] => { const r = (i: number): number => (((seed * (i * 7 + 3)) % 11) / 11 - 0.5) * 0.05; return [[-w / 2 + r(1), -h / 2], [w / 2 + r(2), -h / 2], [w / 2 + r(3) * 0.8, h / 2 + r(4) * 0.5], [-w / 2 + r(5) * 0.8, h / 2 + r(6) * 0.5]] }
/** paper on hoops of bamboo: a ball, or a long one that lies on its side */
function paper(w: number, h: number): Shape {
  const L = w / 2, R = h / 2
  if (w > h * 1.3) { const end = Math.min(R * 0.9, L), n = 14; return moved(lathe(Array.from({ length: n + 1 }, (_, i): V2 => { const s = ((i / n) * 2 - 1) * L, over = Math.max(0, Math.abs(s) - (L - end)) / end; return [R * Math.sqrt(Math.max(0.05, 1 - over * over * 0.95)), s] }), 14), ([x, y, z]): V3 => [y, -x, z * 0.6]) }
  return moved(lathe(Array.from({ length: 11 }, (_, i): V2 => { const t = (i / 10) * 2 - 1; return [L * Math.sqrt(1 - Math.abs(t) ** 2.5 * 0.86), t * R] }), 18), ([x, y, z]): V3 => [x, y, z * 0.75])
}
const cap = (w: number, h: number, y: number): Shape => moved(lathe([[w * 0.42, -h / 2], [w / 2, -h * 0.3], [w / 2, h / 2], [0, h * 0.62]], 12), shift([0, y, 0]))
const BUILD: Record<Bit['is'], Built> = {
  lamp: { face: (w, h) => (w > h * 1.3 ? h * 0.3 + 0.012 : w * 0.375 + 0.008), lit: (put, w, h) => put('paper', 'paper', paper(w, h)), draw: (put, w, h) => { const k = w > h * 1.3 ? [-w * 0.27, w * 0.27] : [0]; for (const x of k) { put('cap' + x, 'cap', moved(cap(0.2, 0.07, h / 2 + 0.01), shift([x, 0, 0]))); put('foot' + x, 'cap', moved(cap(0.16, 0.05, -h / 2 - 0.005), shift([x, 0, 0]))) } } },
  tag: { face: 0.09, draw: (put, w, h, b) => {
    const c = h * 0.22, t = 0.23, of = RULES[b.look ?? 'name'] ? b.look ?? 'name' : 'name'
    const o: V2[] = b.tip === 'up' ? [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [t * 0.62, h / 2], [0, h / 2 + t], [-t * 0.62, h / 2], [-w / 2, h / 2]] : b.tip ? [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2], [-w / 2 - t, 0]] : [[-w / 2 + c, -h / 2], [w / 2 - c, -h / 2], [w / 2, 0], [w / 2 - c * 0.6, h / 2], [-w / 2 + c * 0.6, h / 2], [-w / 2, 0]]
    put('tag', of, loaf(FACE, o, 0.02, 0.085, 0.02))
  } },
  stone: { face: 0.185, draw: (put, w, h, b) => put('stone', 'stone', loaf(FACE, hewn(w, h, b.seed ?? 1), -0.16, 0.175, 0.06)) },
  sliver: { face: 0.1, draw: (put, w, h) => put('sliver', 'stone', plate(-w * 0.45, -h / 2, w * 0.45, h / 2, -0.1, 0.09, 0.012)) },
  card: { face: 0.1, draw: (put, w, h, b) => put('card', 'wood' + (/^\d$/.test(b.look ?? '') ? +b.look! % 4 : (b.seed ?? 0) % 4), lying(-w / 2, w / 2, 0, 0, h, 0.14, 'card' + (b.seed ?? 0) % 5, { belly: 0.006 })) },
  loaf: { face: 0.225, draw: (put, w, h) => {
    const r = Math.min(w * 0.46, h * 0.42), o: V2[] = [[-w / 2 + 0.01, -h / 2], [w / 2 - 0.01, -h / 2], ...oval(w / 2 - r - 0.01, h / 2 - r, r, r, 24, 90, 0).slice(0).reverse().map(([x, y]): V2 => [x, y]).filter(([x, y]) => x >= w / 2 - r - 0.02 && y >= h / 2 - r - 0.02), ...oval(-w / 2 + r + 0.01, h / 2 - r, r, r, 24, 0, -90).map(([x, y]): V2 => [x, y]).filter(([x, y]) => x <= -w / 2 + r + 0.02 && y >= h / 2 - r - 0.02)]
    put('loaf', 'crust', loaf(FACE, order(o), -0.2, 0.215, Math.min(0.1, w * 0.3)))
  } },
  crate: { face: 0.19, draw: (put, w, h, b) => {
    const of = 'wood' + ((b.seed ?? 0) % 3), g = 0.012
    put('inside', 'back', plate(-w / 2 + 0.03, -h / 2 + 0.02, w / 2 - 0.03, h / 2 - 0.02, -0.16, 0.02, 0.01))
    for (const [s, high, y] of [[-1, 0.2, -0.4], [0, 0.6, 0], [1, 0.2, 0.4]] as const) put('board' + s, of, lying(-w / 2, w / 2, y * h, 0.09, high * h - g, 0.14, 'crate' + s + (b.seed ?? 0) % 7)) // three boards, and the word is on the wide one
    for (const s of [-1, 1]) { put('post' + s, 'batten', standing((s * w) / 2 - s * 0.055, -h / 2 + 0.01, h / 2 - 0.01, 0.165, 0.1, 0.06, 'post' + s)); for (const t of [-1, 1]) put('nail' + s + t, 'nail', bolt([(s * w) / 2 - s * 0.055, t * h * 0.25, 0.195], [0, 0, 1], 0.026)) }
  } },
  gap: { face: -0.02, draw: (put, w, h) => {
    const t = 0.06; put('back', 'back', plate(-w / 2 + t / 2, -h / 2 + t / 2, w / 2 - t / 2, h / 2 - t / 2, -0.1, -0.05, 0.01))
    for (const s of [-1, 1]) { put('side' + s, 'batten', standing((s * (w - t)) / 2, -h / 2, h / 2, 0, t, 0.2, 'gap' + s)); put('lid' + s, 'batten', lying(-w / 2, w / 2, (s * (h - t)) / 2, 0.005, t, 0.2, 'gaplid' + s)) }
  } },
  shelf: { face: 0, draw: (put, w, h) => { put('shelf', 'frame', lying(-w / 2, w / 2, 0, (BACK + 0.26) / 2, h, 0.26 - BACK, 'shelf' + Math.round(h * 100), { open: true, belly: 0 })) } },
  rail: { face: 0, draw: (put, w) => { put('rail', 'strap', rod([[-w / 2, 0, -0.03], [w / 2, 0, -0.03]], 0.035, 8)) } },
  house: { face: 0.12, lit: (put, w, h) => { const top = h / 2 - ROOF * U; put('pane', 'pane', plate(-w / 2 + 0.09, -h / 2 + 0.06, w / 2 - 0.09, top - 0.03, 0.03, 0.11, 0.015)) }, draw: (put, w, h) => {
    const top = h / 2 - ROOF * U, t = 0.085
    put('wall', 'wall', plate(-w / 2 + 0.01, -h / 2 + 0.01, w / 2 - 0.01, top, -0.17, 0.06, 0.02))
    for (const s of [-1, 1]) put('post' + s, 'wall', standing((s * (w - t)) / 2, -h / 2, top + 0.01, 0.075, t, 0.13, 'house' + s))
    put('sill', 'batten', lying(-w / 2 - 0.03, w / 2 + 0.03, -h / 2 + 0.03, 0.09, 0.065, 0.2, 'sill'))
    const e = 0.1, slope = Math.min(w * 0.3, 0.3); put('roof', 'roof', loaf(FACE, [[-w / 2 - e, top - 0.02], [w / 2 + e, top - 0.02], [w / 2 - slope, h / 2], [-w / 2 + slope, h / 2]], -0.22, 0.2, 0.035))
    put('eave', 'batten', lying(-w / 2 - e - 0.02, w / 2 + e + 0.02, top - 0.015, 0.0, 0.05, 0.46, 'eave')); put('ridge', 'batten', lying(-w / 2 + slope - 0.04, w / 2 - slope + 0.04, h / 2, 0.0, 0.05, 0.2, 'ridge'))
  } },
  room: { face: 0, lit: (put, w, h) => put('inside', 'room', plate(-w / 2 + 0.03, -h / 2 + 0.03, w / 2 - 0.03, h / 2 - 17 * U, -0.2, -0.12, 0.01)), draw: (put, w, h) => {
    const top = h / 2 - 17 * U, t = 0.075
    for (const s of [-1, 1]) put('post' + s, 'wall', standing((s * (w - t)) / 2, -h / 2, top, -0.06, t, 0.3, 'room' + s))
    put('floor', 'batten', lying(-w / 2 - 0.03, w / 2 + 0.03, -h / 2 + 0.03, -0.05, 0.07, 0.34, 'floor'))
    put('roof', 'roof', loaf(FACE, [[-w / 2 - 0.1, top - 0.02], [w / 2 + 0.1, top - 0.02], [Math.min(0.08, w * 0.1), h / 2], [-Math.min(0.08, w * 0.1), h / 2]], -0.2, 0.1, 0.035))
  } },
  tile: { face: 0.05, draw: () => {}, lit: (put, w, h) => put('tile', 'tile', plate(-w / 2 + 0.012, -h / 2 + 0.012, w / 2 - 0.012, h / 2 - 0.012, -0.05, 0.04, 0.02)) },
  block: { face: 0.3, draw: (put, w, h, b) => put('block', 'block', loaf(FACE, hewn(w - 0.01, h, b.seed ?? 1), -0.05, 0.28, 0.06)) },
  frame: { face: 0, draw: (put, w, h) => { const t = 0.07; for (const s of [-1, 1]) { put('side' + s, 'pale', standing((s * (w - t)) / 2, -h / 2, h / 2, 0.02, t, 0.12, 'frame' + s)); put('beam' + s, 'pale', lying(-w / 2 - 0.02, w / 2 + 0.02, (s * (h - t)) / 2, 0.03, t, 0.12, 'framebeam' + s)) } } },
  disc: { face: 0.075, draw: (put, w, _h, b) => put('disc', b.look === 'gold' ? 'brass' : 'plate', loaf(FACE, oval(0, 0, w / 2, w / 2, 20), 0, 0.07, 0.022)) },
  ring: { face: -0.02, draw: (put, w) => { put('ring', 'ring', rod(Array.from({ length: 25 }, (_, i): V3 => { const a = (i / 24) * Math.PI * 2; return [Math.cos(a) * w * 0.46, Math.sin(a) * w * 0.46, 0] }), 0.05, 7)); put('plate', 'back', loaf(FACE, oval(0, 0, w * 0.44, w * 0.44, 20), -0.09, -0.035, 0.01)) } },
  nail: { face: 0, draw: (put, _w, h) => { put('nail', 'nail', rod([[0, 0, BACK], [0, 0, -0.02], [0, 0.05, 0.02]], 0.028, 6)); put('tie', 'cord', cord([[0, 0.02, -0.03], [0, -h / 2, -0.01], [0, -h, 0]], 0.02, { lump: 0.08, seed: 'tie' })) } },
  say: { face: BACK + 0.02, draw: () => {} },
}
/** Corners the way round they belong: seen from their middle, against the clock. */
function order(o: V2[]): V2[] { const x = o.reduce((n, p) => n + p[0], 0) / o.length, y = o.reduce((n, p) => n + p[1], 0) / o.length; return [...o].sort((a, b) => Math.atan2(a[1] - y, a[0] - x) - Math.atan2(b[1] - y, b[0] - x)) }

// ---- how bright things are: 1 in the light of the lamps, 0 asleep. Between them are a few steps, so that a light can go up and down

const STEPS = 12
/** The painted things of the town with one number more: how much of their light is on. What is left without it is what the night leaves of everything here. */
const DIM_FRAG = PAINT_FRAG.replace('void main() {', 'uniform float uOwn;\nvoid main() {').replace('o0 = vec4(c, 0.);', 'o0 = vec4(mix(c * vec3(.23, .25, .46) + vec3(.012, .016, .055), c, uOwn), 0.);')
/**
 * Letters lie on a thing like paint: a brush leaves a little more here and a little less there. They leave the outlines of what they lie on alone.
 * On something round they'd slide out of its middle, because they lie in front of it and one looks at the picture from the side. So their mesh says how deep
 * behind them that middle is (its z scale), and they lie where the line from there to the eye comes through. A thing that turns away takes them along.
 */
const INK_VERT = `${HEAD}in vec3 position; in vec2 uv; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform vec3 cameraPosition; out vec2 vUV; out vec2 vP;
void main() { vUV = uv; vP = position.xy; vec3 w = (modelMatrix * vec4(position, 1.)).xyz, n = modelMatrix[2].xyz, m = w - n, e = cameraPosition - m; float d = dot(n, e), l = length(n); d = abs(d) < 1e-7 ? 1e-7 : d;
  w = mix(w, m + e * (l * l / d), smoothstep(.45, .8, abs(d) / (l * length(e) + 1e-7))); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`
/** how far in front (above 0) or behind (below 0) the letters on something are of where one sees its middle */
const DEEP: Partial<Record<Bit['is'], number>> = { gap: -0.12, say: BACK + 0.02, ring: -0.04 }
const INK_FRAG = `${HEAD}in vec2 vUV; in vec2 vP; uniform sampler2D tGlyph, tNoise; uniform vec3 uInk; uniform float uOn; layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
void main() { float g = texture(tGlyph, vUV).r, w = fwidth(g) * .75 + 1e-4, n = texture(tNoise, vP * vec2(.9, 3.1)).r - .5, a = smoothstep(.5 - w, .5 + w, g + n * .045) * uOn * (1. - .16 * max(n, 0.)); if (a < .004) discard; o0 = vec4(uInk * (1. + n * .16) * a, a); o1 = vec4(0.); }`
const DARK: V3 = [0.115, 0.055, 0.15], PALE: V3 = [0.95, 0.89, 0.78], NIGHT: V3 = [0.62, 0.6, 0.8]
const between = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

interface Part { mesh: Mesh; role: 'thing' | 'light' | 'dark' | 'pale'; b: Bit }
interface Item { at: Group; body: Group; bits: readonly Bit[]; made: string; parts: Part[]; cord: Mesh | null; sling: Group | null; top: number; wide: number; /** the middle of the board, seen from here, for what goes right across it */ mid: number; /** how bright it is, what a lamp in it burns, how much of its writing is there, and where they are going */ now: V3; to: V3; paint: boolean }
interface Rope { mesh: Mesh; rest: Float32Array; of: Float32Array; uv: Float32Array }
/** One picture with everything on it. When it's hauled up it goes as a whole, and the next one is a new one. */
interface Flown { all: Group; flat: Group; things: Map<string, Item>; ropes: Map<string, { list: (Rope | Mesh)[]; is: Line['is'] }>; hold: Group; names: Group; tags: string; at: { x0: number; y0: number; x1: number; y1: number }; /** where its lower edge is, and is going */ foot: number; goal: number; /** 1: out of the picture, 0: it hangs */ up: number; leaves: boolean; k: number }
const P = new Vector3()

export class Shelf implements Show {
  /** hangs on the sign's own group: it's hauled up with it, and always parallel to the page */
  readonly group = new Group()
  private made = new Map<string, Group>()
  private words = new Map<string, BufferGeometry>()
  private paints = new Map<string, RawShaderMaterial>()
  private now: Flown | null = null
  private going: Flown[] = []
  private arm = new Group(); private armFor = ''
  private bulbs: { at: V3; r: number }[] = []
  private sparks = new Map<string, { mesh: Group; at: Pt }>()
  private flare: { at: Pt; left: number } | null = null
  private sign: Sign | null = null

  constructor(private w: World) { this.group.add(this.arm); this.warm() }

  /** The sign it belongs to, how wide the page is, and where the picture may be on it. */
  hang(sign: Sign | null, wide: number): void {
    this.group.removeFromParent(); this.sign = sign; if (!sign) return
    this.group.position.set(-(wide - sign.face.right) / DOTS, sign.top, 0); sign.group.add(this.group)
  }
  /** Take it off its sign, before that is taken down. */
  free(): void { this.group.removeFromParent(); this.sign = null }
  get lamps(): { p: V3; r: number; first?: true }[] {
    const s = this.sign; if (!s) return []
    const m = this.group.getWorldScale(P).x, n = this.now, two = this.bulbs.map(b => ({ p: this.world(...b.at), r: b.r * m, first: true as const })), [a, b] = two
    // a weak computer has five lamps for the whole street, so there one in the middle does the work of both
    const out: { p: V3; r: number; first?: true }[] = a && b && this.w.ink.level < 2 ? [{ p: [(a.p[0] + b.p[0]) / 2, (a.p[1] + b.p[1]) / 2, (a.p[2] + b.p[2]) / 2], r: a.r * 1.25, first: true }] : two
    if (n && n.up < 0.5) for (const i of n.things.values()) { const b = i.bits.find(b => b.here); if (b && i.now[1] > 0.4 && out.length < 6) { i.at.getWorldPosition(P); const p: V3 = [P.x, P.y, P.z]; const f = this.world(0, 0, 0.95), g = this.world(0, 0, 0); out.push({ p: [p[0] + f[0] - g[0], p[1] + f[1] - g[1], p[2] + f[2] - g[2]], r: 2.6 * m * i.now[1] }) } }
    if (n && this.flare) out.push({ p: this.world(...this.spot(this.flare.at, 0.9)), r: (0.6 + 2.6 * this.flare.left) * m })
    if (n) for (const q of this.sparks.values()) out.push({ p: this.world(...this.spot(q.at, 0.7)), r: 2.2 * m })
    return out
  }
  private world(x: number, y: number, z: number): V3 { P.set(x, y, z); this.group.localToWorld(P); return [P.x, P.y, P.z] }
  /** a place in the picture, in metres from the page's corner */
  private spot(p: Pt, z: number): V3 { const h = this.now!.hold, s = h.scale.x; return [h.position.x + p.x * U * s, h.position.y - p.y * U * s, z] }

  // ---- the picture as a whole

  board(at: { x0: number; y0: number; x1: number; y1: number } | null, tags: View['tags']): void {
    if (!at) { if (this.now) { this.now.leaves = true; this.going.push(this.now); this.now = null; this.sparks.forEach(s => s.mesh.removeFromParent()); this.sparks.clear() } return }
    let n = this.now
    const same = !!n // the window has another size: a new flat, but it hangs there already
    if (n && (n.at.x0 !== at.x0 || n.at.x1 !== at.x1)) { this.lose(n); n = null }
    if (!n) {
      const all = new Group(), flat = this.flat(at.x1 - at.x0), hold = new Group(), names = new Group(); flat.position.x = at.x0 / DOTS
      all.add(flat, hold, names); this.group.add(all); n = this.now = { all, flat, things: new Map(), ropes: new Map(), hold, names, tags: '', at, foot: at.y1, goal: at.y1, up: same ? 0 : 1, leaves: false, k: 1 }; this.raise(n)
    }
    n.at = at; n.goal = at.y1; this.reach(at)
    const key = JSON.stringify(tags); if (key !== n.tags) { n.tags = key; this.name(n, tags) }
  }
  /** Dark planks that stand side by side in a frame: two posts and a foot. Its upper end is behind the arm, where the ropes are, and it is always as high as it can get. */
  private flat(wide: number): Group {
    const w = wide / DOTS, h = this.high / DOTS, t = RIM / DOTS + 0.03, key = `flat ${w.toFixed(2)} ${h.toFixed(2)}`
    return this.piece(key, 41, put => {
      put('back', 'back', plate(t * 0.5, -h + t * 0.5, w - t * 0.5, 0, BACK - 0.12, BACK - 0.07, 0.01))
      const n = Math.max(4, Math.round(w / 0.62)); for (let i = 0; i < n; i++) { const x = t * 0.6 + ((w - t * 1.2) * (i + 0.5)) / n; put('plank' + i, 'slate', standing(x, -h + t * 0.4, 0, BACK - 0.05, (w - t * 1.2) / n - 0.022, 0.1, 'plank' + i, { chip: 0, open: true, edge: 0.02, crooked: 0.004 })) }
      for (const [s, x] of [[0, t / 2], [1, w - t / 2]] as const) put('post' + s, 'frame', standing(x, -h + t * 0.3, 0, (FRONT + BACK) / 2, t, FRONT - BACK + 0.1, 'post' + s, { edge: 0.045, crooked: 0.012 }))
      put('foot', 'frame', lying(-0.12, w + 0.12, -h + t / 2, (FRONT + BACK) / 2 + 0.03, t, FRONT - BACK + 0.16, 'foot', { edge: 0.05, crooked: 0.014, chip: 0.06 }))
      for (const s of [0, 1]) { const x = s ? w - t / 2 : t / 2, k = s ? -1 : 1, a = t * 0.36, l = t * 1.25, y = -h + t / 2, q = (u: number, v: number): V2 => [x + k * u, y + v]; put('strap' + s, 'strap', loaf(FACE, order([q(-a, -a), q(l, -a), q(l, a), q(a, a), q(a, l), q(-a, l)]), FRONT + 0.1, FRONT + 0.14, 0.012)); for (const [u, v] of [[0, 0], [l * 0.76, 0], [0, l * 0.76]] as const) put('nail' + s + u + v, 'nail', bolt([...q(u, v), FRONT + 0.14] as V3, [0, 0, 1], t * 0.11)) }
    }).clone()
  }
  /** as high as the flat ever has to be, in dots: the page may ask for less, then its upper end is out of the picture */
  high = 320
  /** What holds it on the arm: two iron eyes its posts run through, and two enamel lamps that look down on it, so far to the sides that no name hangs behind them. */
  private reach(at: { x0: number; x1: number }): void {
    const key = `${Math.round(at.x0)} ${Math.round(at.x1)}`; if (key === this.armFor) return
    this.armFor = key; clear(this.arm); this.bulbs = []; const y = -ARM / DOTS + 0.2, mid = (at.x0 + at.x1) / 2 / DOTS, w = (at.x1 - at.x0) / DOTS
    prop(this.w, this.arm, 63, { ...RULES, shade: ['bone skin', { wear: 0.5, ink: 1.4 }], lamp: ['iron metal', { ink: 1.2 }] }, put => {
      for (const s of [-1, 1]) {
        const x = mid + s * (w / 2 - RIM / DOTS / 2 - 0.015), l = mid + s * w * LAMPS, low = y - 0.2, f = shift([l, low, 1.1])
        put('eye' + s, 'strap', plate(x - 0.17, y - 0.25, x + 0.17, y + 0.25, -0.27, 0.265, 0.02)); for (const k of [-0.1, 0.1]) put('bolt' + s + k, 'nail', bolt([x + k, y, 0.265], [0, 0, 1], 0.04))
        put('neck' + s, 'lamp', rod([[l, low + 0.2, 0.2], [l, low + 0.24, 0.6], [l, low + 0.16, 1.02], [l, low, 1.1]], 0.032, 7))
        put('shade' + s, 'shade', moved(lathe([[0.34, -0.3], [0.35, -0.26], [0.27, -0.12], [0.14, -0.04], [0.1, 0.04], [0, 0.06]], 14), f)); put('bulb' + s, 'bead', moved(lathe([[0, -0.42], [0.09, -0.4], [0.14, -0.32], [0.12, -0.24], [0.06, -0.16]], 10), f))
        this.bulbs.push({ at: [l, low - 0.46, 1.15], r: 8.5 })
      }
    }); this.arm.traverse(o => { o.frustumCulled = false })
  }
  /** The names of what can be seen here hang from the arm on two short cords each, side by side in its middle. */
  private name(n: Flown, tags: View['tags']): void {
    n.names.clear(); const list = tags.map(t => tag(t.name, t.look)), k = Math.min(1.4, ((n.at.x1 - n.at.x0) * 0.62) / Math.max(1, list.reduce((s, b) => s + b.w + 8, 0))), all = list.reduce((s, b) => s + b.w * k + 9, -9); let x = (n.at.x0 + n.at.x1) / 2 - all / 2
    for (const b of list) {
      const g = new Group(), one = this.item([{ ...b, turn: 0 }]); g.position.set((x + (b.w * k) / 2) / DOTS, -(ARM + 17) / DOTS, 0.3); one.at.scale.setScalar(k / 1.4); g.add(one.at)
      for (const s of [-1, 1]) { const c = this.piece('short', 5, put => put('cord', 'cord', cord([[0, 0, 0], [0, 0.12, 0], [0, 0.3, 0]], 0.02, { lump: 0.08, seed: 'short' }))).clone(); c.position.set(s * (b.w * k * 0.32) / DOTS, 0.05, 0.05); g.add(c) }
      n.names.add(g); x += b.w * k + 9
    }
  }
  aim(k: number, x: number, y: number): void {
    const n = this.now; if (!n) return
    n.hold.position.set(x / DOTS, -y / DOTS, 0); n.hold.scale.setScalar(k / 1.4)
    if (n.k !== k) { n.k = k; for (const i of n.things.values()) this.across(n, i) }
  }
  /** Shelves and rails run from post to post, however big the picture is drawn. */
  private across(n: Flown, i: Item): void {
    const inner = (n.at.x1 - n.at.x0 - 2 * RIM + 6) / DOTS, s = 1.4 / n.k, mid = ((n.at.x0 + n.at.x1) / 2 / DOTS - n.hold.position.x) * s; i.mid = mid - i.at.position.x
    for (const p of i.parts) if (p.b.is === 'shelf' || p.b.is === 'rail') if (p.role === 'thing') { p.mesh.scale.x = (inner * s) / (p.b.w * U); p.mesh.position.x = mid - i.at.position.x - p.b.x * U } // (its numbers stay where their stones are)
  }

  // ---- its things

  thing(k: string, bits: readonly Bit[] | null): void {
    const n = this.now, was = n?.things.get(k); if (!n) return
    if (!bits) { if (was) { was.at.removeFromParent(); this.cut(was); n.things.delete(k) } return }
    const made = shapeOf(bits), to = levels(bits)
    if (was && was.made === made) { was.bits = bits; was.to = to; return }
    const i = this.item(bits)
    if (was) { i.at.position.copy(was.at.position); i.at.rotation.copy(was.at.rotation); i.cord = was.cord; i.sling = was.sling; was.cord = was.sling = null; if (i.cord) i.at.add(i.cord); if (i.sling) i.at.add(i.sling); was.at.removeFromParent(); this.cut(was) }
    if (i.paint) i.now = [to[0], to[1], 0]
    n.hold.add(i.at); n.things.set(k, i); this.across(n, i); this.light(i)
  }
  private item(bits: readonly Bit[]): Item {
    const at = new Group(), body = new Group(), parts: Part[] = []; at.add(body)
    for (const b of bits) {
      const g = new Group(), w = b.w * U, h = b.h * U, B = BUILD[b.is], size = `${b.is} ${w.toFixed(3)} ${h.toFixed(3)} ${b.look ?? ''} ${b.tip ?? ''} ${VARIED.has(b.is) ? (b.seed ?? 0) % 35 : ''}`
      g.position.set(b.x * U, -b.y * U, 0); if (b.turn) g.rotation.z = (-b.turn * Math.PI) / 180
      for (const [role, draw] of [['thing', B.draw], ['light', B.lit]] as const) if (draw) for (const m of this.piece(`${size} ${role}`, seedOf(size) % 97, put => draw(put, w, h, b)).children) { const mesh = (m as Mesh).clone(); g.add(mesh); parts.push({ mesh, role, b }) }
      const own = written({ ...b, x: 0, y: 0 }); if (own.length) for (const pale of [false, true]) {
        const list = own.filter(q => q.pale === pale || (b.is === 'lamp' || b.is === 'house' || b.is === 'tile') && !pale); if (!list.length || (pale && (b.is === 'lamp' || b.is === 'house' || b.is === 'tile'))) continue
        const mesh = new Mesh(this.written(list), this.ink(DARK, 1)); mesh.position.z = b.front ? 0.27 : typeof B.face === 'number' ? B.face : B.face(w, h); mesh.scale.z = b.front ? 0.09 : b.is === 'lamp' ? mesh.position.z : DEEP[b.is] ?? 1e-4; mesh.renderOrder = 4; mesh.frustumCulled = false; g.add(mesh); parts.push({ mesh, role: pale ? 'pale' : 'dark', b })
      }
      body.add(g)
    }
    const top = Math.max(0, ...bits.filter(b => b.is !== 'nail').map(b => b.h / 2 - b.y)), main = bits.find(b => b.is !== 'nail') ?? bits[0]!, to = levels(bits)
    return { at, body, bits, made: shapeOf(bits), parts, cord: null, sling: null, top: top * U, wide: main.w * U, mid: 0, now: [...to], to, paint: painted(bits) }
  }
  pose(k: string, p: Pose): void {
    const i = this.now?.things.get(k); if (!i) return
    const reach = 1.1, x = p.x * U + Math.sin(p.lean) * reach, y = -p.y * U + (1 - Math.cos(p.lean)) * reach
    i.at.position.set(x, y, p.z * U); i.at.rotation.z = p.lean; i.body.rotation.y = (p.turn * Math.PI) / 180
    const board = built(i.bits); if (board) this.across(this.now!, i)
    if (i.paint) return
    if (board) { // a shelf is let down on two ropes, one near each post
      if (p.cord > 0 && !i.sling) { i.sling = new Group(); for (const s of [-1, 1]) { const c = this.piece('lift', 9, put => put('lift', 'cord', cord([[0, 0, 0], [0, 5, 0], [0, 10, 0]], 0.024, { lump: 0.08, seed: 'lift' }))).clone(); c.name = String(s); i.sling.add(c) } i.at.add(i.sling) }
      if (i.sling) { const n = this.now!, half = ((n.at.x1 - n.at.x0) / 2 - RIM - 26) / DOTS * (1.4 / n.k); i.sling.visible = p.cord > 0; i.sling.position.y = (1 - hand(p.cord)) * 7; for (const c of i.sling.children) c.position.x = i.mid + Number(c.name) * half }
      return
    }
    if (p.cord > 0) { // two ropes hold it at its upper corners, one goes up from there and out of the picture
      if (!i.cord) { i.cord = this.rope('cord'); i.at.add(i.cord) }
      if (!i.sling) { const w = Math.max(0.2, Math.min(1.1, i.wide * 0.72)); i.sling = this.piece(`sling ${w.toFixed(1)}`, 9, put => { for (const s of [-1, 1]) put('arm' + s, 'cord', cord([[(s * w) / 2, 0, 0], [(s * w) / 4, 0.12, 0], [0, 0.24, 0]], 0.02, { lump: 0.08, seed: 'sling' + s })); put('ring', 'strap', bolt([0, 0.24, 0.01], [0, 0, 1], 0.05)) }).clone(); i.at.add(i.sling) }
      const down = (1 - hand(p.cord)) * 7; i.sling.position.set(0, i.top + down, 0); i.sling.visible = i.cord.visible = true; bend(this.ropeOf(i.cord), [[0, i.top + 0.24 + down], [0, i.top + 14 + down]])
    } else if (i.cord?.visible) { i.cord.visible = false; i.sling!.visible = false }
  }
  /** Say to every part how much light it gets. */
  private light(i: Item): void {
    const [own, burn, there] = i.now
    for (const { mesh, role, b } of i.parts) {
      const on = b.is === 'lamp' || b.is === 'house' || b.is === 'tile' || b.is === 'room'
      if (role === 'thing') mesh.material = mesh.renderOrder ? mesh.material : this.paint(own)
      else if (role === 'light') mesh.material = this.paint(burn)
      else mesh.material = role === 'pale' ? this.ink(between(NIGHT, PALE, own), (0.45 + 0.55 * own) * there) : on ? this.ink(burn > 0.62 ? DARK : between(NIGHT, PALE, Math.min(1, burn * 2)), (0.7 + 0.3 * Math.min(1, burn * 2)) * there) : this.ink(own > 0.55 ? DARK : NIGHT, (own > 0.55 ? 1 : 0.6) * there)
    }
  }

  // ---- ropes, beams and arrows between them

  line(k: string, is: Line['is'], runs: Pt[][] | null): void {
    const n = this.now, was = n?.ropes.get(k); if (!n) return
    if (!runs || (was && (was.is !== is || was.list.length !== runs.length))) { if (was) { for (const r of was.list) { const m = 'mesh' in r ? r.mesh : r; m.removeFromParent(); if ('mesh' in r) m.geometry.dispose() } n.ropes.delete(k) } if (!runs) return }
    let set = n.ropes.get(k); const top = (n.hold.position.y + (ARM - 6) / DOTS) / (U * n.hold.scale.x) // a rope that goes up ends at the arm
    const P2 = (p: Pt): V2 => [p.x * U, -Math.max(p.y, -Math.abs(top)) * U]
    if (is === 'beam') {
      for (const m of set?.list ?? []) (m as Mesh).removeFromParent()
      set = { is, list: runs.map(r => { const [a, b] = [P2(r[0]!), P2(r[1]!)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.12, q = Math.max(0.2, Math.round(L / 0.12) * 0.12), m = this.piece(`beam ${q.toFixed(2)}`, 23, put => put('beam', 'beam', lying(-q / 2, q / 2, 0, -0.03, 0.105, 0.12, 'beam' + q.toFixed(1)))).children[0]!.clone() as Mesh; m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0); m.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); m.scale.x = L / q; n.hold.add(m); return m }) }
    } else if (is === 'head' || is === 'headway') {
      for (const m of set?.list ?? []) (m as Mesh).removeFromParent()
      set = { is, list: runs.map(([t, l, r]) => { const a = P2(t!), b = P2({ x: (l!.x + r!.x) / 2, y: (l!.y + r!.y) / 2 }), L = Math.hypot(a[0] - b[0], a[1] - b[1]), m = this.piece(`${is} ${L.toFixed(2)}`, 29, put => put('head', is, loaf(FACE, [[0, 0], [-L * 1.15, -L * 0.62], [-L * 0.85, 0], [-L * 1.15, L * 0.62]], -0.03, 0.06, 0.018))).children[0]!.clone() as Mesh; m.position.set(a[0], a[1], 0.03); m.rotation.z = Math.atan2(a[1] - b[1], a[0] - b[0]); n.hold.add(m); return m }) }
    } else {
      set ??= { is, list: runs.map(() => { const m = this.rope(is === 'lit' || is === 'way' ? 'lit' : 'rope', is === 'road' || is === 'way' ? 0.05 : is === 'back' ? 0.026 : 0.034); m.position.z = is === 'road' || is === 'way' ? -0.12 : -0.02; n.hold.add(m); return this.ropeOf(m) }) }
      runs.forEach((r, j) => bend(set!.list[j] as Rope, r.map(P2)))
    }
    n.ropes.set(k, set)
  }
  private ropesOf = new WeakMap<Mesh, Rope>()
  private ropeOf(m: Mesh): Rope { return this.ropesOf.get(m)! }
  /** A rope a metre long that can be bent: it has its own corners, the paint is the same for all. */
  private rope(of: 'cord' | 'rope' | 'lit', r = 0.02): Mesh {
    const n = of === 'cord' ? 2 : 14, first = this.piece(`rope ${of} ${r}`, 17, put => put('rope', of, cord(Array.from({ length: n + 1 }, (_, i): V3 => [i / n, 0, 0]), r, { sides: 6, lump: 0.07, seed: 'line' + of }))).children[0] as Mesh, g = first.geometry.clone(), m = new Mesh(g, first.material); m.frustumCulled = false
    this.ropesOf.set(m, { mesh: m, rest: (g.getAttribute('position').array as Float32Array).slice(), of: Float32Array.from(g.getAttribute('normal').array as Int8Array), uv: (g.getAttribute('aUV').array as Float32Array).slice() }); return m
  }
  spark(k: string, at: Pt | null): void {
    let s = this.sparks.get(k); if (!at || !this.now) { s?.mesh.removeFromParent(); this.sparks.delete(k); return }
    if (!s) { s = { mesh: this.piece('bead', 3, put => put('bead', 'bead', lathe([[0, -0.11], [0.075, -0.085], [0.11, 0], [0.075, 0.085], [0, 0.11]], 12))).clone(), at }; this.sparks.set(k, s); this.now.hold.add(s.mesh) }
    s.at = at; s.mesh.position.set(at.x * U, -at.y * U, 0.3)
  }
  look(at: Pt): void { this.flare = { at, left: 1 } }

  // ---- time

  /** Everything that takes its time: the flat comes down and goes up, lights go up and down, letters are painted and wiped off. */
  step(dt: number): void {
    if (this.flare && (this.flare.left -= dt / 0.45) <= 0) this.flare = null
    for (const n of [...this.going]) { n.up = Math.min(1, n.up + dt / 0.55); this.raise(n); if (n.up >= 1) { this.going.splice(this.going.indexOf(n), 1); this.lose(n) } }
    const n = this.now; if (!n) return
    if (!this.going.length && n.up > 0) n.up = Math.max(0, n.up - dt / 0.7)
    n.foot += (n.goal - n.foot) * (1 - Math.exp(-dt * 7)); this.raise(n)
    for (const i of n.things.values()) { const [a, b, c] = i.now, go = (x: number, to: number, s: number): number => (Math.abs(to - x) < dt / s ? to : x + Math.sign(to - x) * (dt / s)); i.now = [go(a, i.to[0], 0.32), go(b, i.to[1], 0.26), go(c, i.to[2], 0.3)]; if (i.now[0] !== a || i.now[1] !== b || i.now[2] !== c) this.light(i) }
  }
  private raise(n: Flown): void {
    const u = n.leaves ? hand(n.up * 0.5) * 2 : 1 - hand(1 - n.up), off = (u * (this.high + 40)) / DOTS
    n.flat.position.y = (this.high - n.foot) / DOTS + off; n.hold.parent!.visible = n.up < 1; n.names.position.y = off; n.all.position.y = 0; n.hold.userData.off = off; for (const c of n.hold.children) c.updateMatrix(); n.hold.matrixAutoUpdate = false; n.hold.updateMatrix(); n.hold.matrix.elements[13] += off; n.hold.matrixWorldNeedsUpdate = true
  }

  // ---- making things, each only once

  private piece(key: string, seed: number, draw: (put: Put) => void): Group {
    let g = this.made.get(key); if (!g) { g = new Group(); prop(this.w, g, seed, RULES, draw); this.made.set(key, g) }
    return g
  }
  private written(list: { s: string; x: number; y: number; size: number }[]): BufferGeometry {
    const key = JSON.stringify(list); let g = this.words.get(key); if (g) return g
    const pos: number[] = [], uv: number[] = [], idx: number[] = [], G = this.w.ink.glyphs
    for (const q of list) { const e = q.size * U; let x = q.x * U - (G.width(q.s, 'code') * e) / 2; const y = -(q.y + q.size * 0.345) * U; for (const ch of q.s) { const c = G.get(ch, 'code'), n = pos.length / 3; if (ch !== ' ') { pos.push(x + c.x0 * e, y + c.y0 * e, 0, x + c.x1 * e, y + c.y0 * e, 0, x + c.x1 * e, y + c.y1 * e, 0, x + c.x0 * e, y + c.y1 * e, 0); uv.push(c.u0, c.v0, c.u1, c.v0, c.u1, c.v1, c.u0, c.v1); idx.push(n, n + 1, n + 2, n, n + 2, n + 3) } x += c.adv * e } }
    g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(idx); this.words.set(key, g); return g
  }
  /** The paint of the town, with so much of its light. */
  private paint(l: number): RawShaderMaterial {
    const n = Math.round(Math.max(0, Math.min(1, l)) * STEPS); if (n === STEPS) return this.w.paint!.solid
    let m = this.paints.get('p' + n); if (!m) { const s = this.w.paint!.solid; m = this.w.ink.follow(new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: PAINT_VERT, fragmentShader: DIM_FRAG, side: s.side, defines: { ...s.defines }, uniforms: { ...this.w.ink.shared, uOwn: { value: n / STEPS } } })); this.paints.set('p' + n, m) }
    return m
  }
  private ink(c: V3, on: number): RawShaderMaterial {
    const a = Math.round(on * 10) / 10, q = c.map(x => Math.round(x * 16) / 16) as V3, key = `i${q.join()} ${a}`
    let m = this.paints.get(key); if (!m) { m = new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: INK_VERT, fragmentShader: INK_FRAG, side: DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: OneFactor, blendDstAlpha: OneMinusSrcAlphaFactor, uniforms: { tGlyph: this.w.ink.shared.tGlyph!, tNoise: this.w.ink.shared.tNoise!, uInk: { value: new Vector3(...(c === DARK ? DARK : q)) }, uOn: { value: a } } }); this.paints.set(key, m) }
    return m
  }
  /** Have the two new kinds of paint ready before the first picture comes down, or it would stutter then. */
  private warm(): void {
    if (!this.w.paint) return
    const g = new Group(), some = this.piece('bead', 3, put => put('bead', 'bead', lathe([[0, -0.11], [0.075, -0.085], [0.11, 0], [0.075, 0.085], [0, 0.11]], 12))).children[0] as Mesh | undefined; if (!some) return
    g.add(new Mesh(some.geometry, this.paint(0.5)), new Mesh(this.written([{ s: '0', x: 0, y: 0, size: 12 }]), this.ink(DARK, 1))); void this.w.ink.gl.compileAsync(g, this.w.camera, this.w.scene).catch(() => {})
  }
  private cut(i: Item): void { if (i.cord) i.cord.geometry.dispose() }
  private lose(n: Flown): void { for (const i of n.things.values()) this.cut(i); for (const r of n.ropes.values()) for (const m of r.list) if ('mesh' in m) m.mesh.geometry.dispose(); n.all.removeFromParent(); if (n === this.now) this.now = null }
  dispose(): void {
    if (this.now) this.lose(this.now); for (const n of this.going) this.lose(n); this.going = []
    for (const g of this.made.values()) clear(g); for (const g of this.words.values()) g.dispose(); for (const m of this.paints.values()) { this.w.ink.forget(m); m.dispose() }
    clear(this.arm); this.group.clear(); this.free()
  }
}

/** no two of these look the same */
const VARIED = new Set<Bit['is']>(['stone', 'card', 'crate', 'block'])
const shapeOf = (bits: readonly Bit[]): string => JSON.stringify(bits.map(({ glow: _g, here: _h, dim: _d, off: _o, ...b }) => b))
/** How bright a thing is, how much the lamp in it burns, and that its writing is there. */
function levels(bits: readonly Bit[]): V3 {
  const l = bits.find(b => b.glow !== undefined), out = bits.some(b => b.dim)
  return [out ? 0.12 : l?.is === 'house' ? [0.42, 0.8, 1][l.glow!]! : 1, l ? [0, 0.45, 1][l.glow!]! : 1, bits.some(b => b.off) ? 0 : 1]
}
const hand = (t: number): number => { const u = Math.max(0, Math.min(1, t)); return u * u * u * (10 - 15 * u + 6 * u * u) }
/** Lay a rope along these points. Every corner of it knows how far along it is and on which side, so it only has to be carried there. */
function bend(r: Rope, pts: V2[]): void {
  const g = r.mesh.geometry, p = g.getAttribute('position') as BufferAttribute, q = g.getAttribute('normal') as BufferAttribute, t = g.getAttribute('aUV') as BufferAttribute, A = p.array as Float32Array, N = q.array as Int8Array, T = t.array as Float32Array
  const far = [0]; for (let i = 1; i < pts.length; i++) far.push(far[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1])); const L = Math.max(1e-3, far[far.length - 1]!)
  const at = (u: number): [number, number, number, number] => {
    const s = Math.max(0, Math.min(1, u)) * L; let i = 1; while (i < pts.length - 1 && far[i]! < s) i++
    const a = pts[i - 1]!, b = pts[i]!, d = Math.max(1e-6, far[i]! - far[i - 1]!), v = (s - far[i - 1]!) / d, way = (j: number): V2 => { const m = pts[Math.max(0, j - 1)]!, o = pts[Math.min(pts.length - 1, j + 1)]!, l = Math.hypot(o[0] - m[0], o[1] - m[1]) || 1; return [(o[0] - m[0]) / l, (o[1] - m[1]) / l] }, wa = way(i - 1), wb = way(i), tx = wa[0] + (wb[0] - wa[0]) * v, ty = wa[1] + (wb[1] - wa[1]) * v, l = Math.hypot(tx, ty) || 1
    return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, tx / l, ty / l]
  }
  const seen = new Map<number, [number, number, number, number]>()
  for (let i = 0; i < p.count; i++) {
    const u = r.rest[i * 3]!, y = r.rest[i * 3 + 1]!, z = r.rest[i * 3 + 2]!; let c = seen.get(u); if (!c) { c = at(u); seen.set(u, c) }
    const [x, h, tx, ty] = c; A[i * 3] = x - ty * y; A[i * 3 + 1] = h + tx * y; A[i * 3 + 2] = z
    const nx = r.of[i * 4]!, ny = r.of[i * 4 + 1]!; N[i * 4] = tx * nx - ty * ny; N[i * 4 + 1] = ty * nx + tx * ny; T[i * 2] = r.uv[i * 2]! * L
  }
  p.needsUpdate = q.needsUpdate = t.needsUpdate = true
}
