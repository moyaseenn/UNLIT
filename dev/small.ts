import '../src/ui/fonts.css'
import { Group, Mesh, PerspectiveCamera, Scene, type BufferGeometry, type Vector4 } from 'three'
import { Ink } from '../src/render/ink'
import { Glyphs } from '../src/render/glyphs'
import { paint } from '../src/render/paint/colours'
import { loadPaint } from '../src/render/paint/load'
import { bolt } from '../src/world/fronts/tower/build'
import { loaf, wood } from '../src/world/fronts/tower/forms'
import { FACE, lathe, moved, Shape } from '../src/world/fronts/tower/kit'
import { CM, TURN, clothesPeg, strands } from '../src/world/hung'
import type { V2, V3 } from '../src/world/pen'
import { prop } from '../src/world/prop'
import { dressed } from '../src/world/scrap'
import { shadeMat, shades, sheet, type Point } from '../src/world/sheet'
import type { World } from '../src/world/world'
import type { Rule } from '../src/world/pieces'
import { strips } from './paint-sheet'

// Small things of the page, painted by the same hand as the town: a key of a keyboard, a board on a stick, a sheet of paper. The light is always the same lamp, up on the left. Each comes out as one
// picture with nothing behind it, and its middle is so plain that the page can make it as wide and as high as its words are (src/ui/small.css). node tools/paint/small.mjs makes them all.
const q = new URLSearchParams(location.search), Z: V3 = [0, 0, 1]
/** They hang so high over the sea: down there everything is wet and has moss on it. */
const UP = 8
await Glyphs.ready()
const canvas = document.getElementById('view') as HTMLCanvasElement, ink = new Ink(canvas); ink.painted = true; ink.setLevel(5); ink.setPaint(await loadPaint(ink.gl, strips, 1))
const w = { paint: { solid: ink.paintMaterial(), marks: ink.paintMaterial({ mark: true }) }, ink } as unknown as World

/** a square with round corners, w wide and h high, in steps round it */
function round(wide: number, high: number, r: number, n = 6): V2[] { const o: V2[] = []; for (const [x, y, a] of [[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]] as const) for (let i = 0; i <= n; i++) { const t = ((a + (90 * i) / n) * Math.PI) / 180; o.push([x * (wide / 2 - r) + Math.cos(t) * r, y * (high / 2 - r) + Math.sin(t) * r]) } return o }
/**
 * One key, as on every keyboard: 18 millimetres wide at its foot and 13 at the top, 8 high, the top a little hollow so that a finger finds the middle. In key widths, foot at z = 0. wide: how many of them.
 */
function key(wide: number): Shape {
  const S = new Shape(), rings: [number, number, number][] = [[0.02, 0, 0], [0, 0.04, 0], [0.012, 0.12, 0.004], [0.095, 0.37, 0.03], [0.118, 0.412, 0.036], [0.15, 0.425, 0.04], [0.2, 0.413, 0.04], [0.3, 0.4, 0.04], [0.42, 0.395, 0.04]]
  const at = rings.map(([inn, z, up], k) => round(wide - inn * 2, 1 - inn * 2, Math.max(0.04, 0.16 - inn * 0.18)).map(([x, y], i): V3 => [x, y + up + (k < 3 ? 0.012 * Math.sin(i * 1.3 + k) : 0), z])), n = at[0]!.length
  let v = 0
  for (let k = 0; k + 1 < at.length; k++) { const A = at[k]!, B = at[k + 1]!, dv = Math.hypot(rings[k + 1]![0] - rings[k]![0], rings[k + 1]![1] - rings[k]![1]); let u = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n, du = Math.hypot(A[j]![0] - A[i]![0], A[j]![1] - A[i]![1]), top = k > 3; const uv = (p: V3): V2 => [p[0] + 3, p[1] + 3]
    S.quad(A[i]!, A[j]!, B[j]!, B[i]!, top ? uv(A[i]!) : [u, v], top ? uv(A[j]!) : [u + du, v], top ? uv(B[j]!) : [u + du, v + dv], top ? uv(B[i]!) : [u, v + dv], 0, [A[i]![0], A[i]![1], top ? 3 : 0.4]); u += du } v += dv }
  const F = at[at.length - 1]!; for (let i = 1; i + 1 < n; i++) S.tri(F[0]!, F[i]!, F[i + 1]!, [F[0]![0] + 3, F[0]![1] + 3], [F[i]![0] + 3, F[i]![1] + 3], [F[i + 1]![0] + 3, F[i + 1]![1] + 3], 0, [0, 0, 1])
  return S
}
const RULES: Record<string, Rule> = {
  key: [q.get('key') ?? 'bone plaster', { wear: 0.55, lines: 0.35, ink: 1.6 }], board: ['#33264a board', { wear: 0.6, lines: 0.5, ink: 1.6 }], stick: ['dark planks', { wear: 0.6, lines: 0.6, ink: 1.25 }],
  plank: ['#f0b56c board', { wear: 0.5, lines: 0.7, ink: 1.5 }], rod: ['iron metal', { wear: 0.5, lines: 0.3, ink: 1.2 }], nail: ['#c79a58 metal', { wear: 0.35, lines: 0, ink: 1.1 }], rope: ['hemp rope', { wear: 0.3, lines: 0.5, ink: 1.1 }],
  // the sign of the coding screen (world/sign.ts), small, for the program of a Great Moth
  frame: ['#a8622f planks', { wear: 0.35, lines: 0.5, ink: 2 }], slate: ['#262f3c slate', { wear: 0.35, lines: 0.2, ink: 1 }], strap: ['iron metal', { ink: 1.2 }], bolt: ['iron metal', { ink: 0.8 }],
  pebble: ['#b3a798 skin', { wear: 0.5, lines: 0.4, ink: 1.6 }], vein: ['#efe6d2 skin', { wear: 0.4, lines: 0, ink: 0 }], ledge: ['#7c4a2a planks', { wear: 0.5, lines: 0.5, ink: 1.6 }],
  // the eyes on its wings: bone, violet, coral, mustard and black, one ring in the other (world/moth.ts)
  white: ['bone skin', { wear: 0.5, lines: 0.3, ink: 1.4 }], deep: ['#33246a skin', { wear: 0.4, lines: 0.3, ink: 1 }], red: ['#f0725a skin', { wear: 0.4, lines: 0.3, ink: 0.9 }], gold: ['#ffc93c skin', { wear: 0.35, lines: 0.2, ink: 0.9 }], black: ['#150c2c skin', { wear: 0.1, lines: 0, ink: 0.6 }], spark: ['#fffaf0 plain', { ink: 0 }], lid: ['#7a4486 skin', { wear: 0.5, lines: 0.5, ink: 1.4 }],
}

/** what the lathe turned lies on its side */
const turned = (S: Shape): Shape => moved(S, ([x, y, z]): V3 => [y, -x, z])

/** a sheet of paper as it lies at rest: its corners, its back in another number, its torn edge paler than the rest */
function lay(geo: BufferGeometry, flat: readonly Point[]): void {
  const P = geo.attributes.position!.array as Float32Array, N = geo.attributes.normal!.array as Int8Array, A = geo.getAttribute('aA'), pale = paint('#fffaf0')
  flat.forEach((p, i) => { P.set([p.x, p.y, p.z], i * 3); N.set([p.nx * 127, p.ny * 127, p.nz * 127], i * 4); if (p.on === 1) A.setZ(i, 27); else if (p.on === 2) A.setX(i, pale) })
}
/** The brush without the paper: how much violet brown or how much light has to lie on its middle colour to give what's painted there. */
function overlay(d: Uint8ClampedArray): void {
  const mid = [0, 1, 2].map(c => { const v: number[] = []; for (let i = c; i < d.length; i += 4 * 37) v.push(d[i]!); v.sort((a, b) => a - b); return v[v.length >> 1]! }), dark = [74, 48, 58], light = [255, 253, 242]
  for (let i = 0; i < d.length; i += 4) {
    const up = d[i]! + d[i + 1]! + d[i + 2]! > mid[0]! + mid[1]! + mid[2]!, to = up ? light : dark; let a = 0, b = 0; for (let c = 0; c < 3; c++) { const q = to[c]! - mid[c]!; a += (d[i + c]! - mid[c]!) * q; b += q * q }
    d[i + 3] = Math.round(Math.min(255, Math.max(0, (a / b) * 255 * (up ? 1 : 0.95))) / 3) * 3; for (let c = 0; c < 3; c++) d[i + c] = to[c]!
  }
}

/** wide, high: how much of it the picture shows, in its own measure. dots: of the picture in one of that. */
/** lamp: where it hangs, and how far it reaches: up on the left, higher for wood, so it doesn't mirror in its paint */
/** over: only what the brush does to it, as light and dark with nothing in between, so it can lie on a paper of any colour and any shape (src/stage/paper.ts) */
interface Thing { name: string; wide: number; high: number; dots: number; lamp?: [number, number, number, number]; over?: true; /** only a strip across its middle, so far up and down, which fades out into whatever it lies on */ band?: number; /** the page lays it end to end, so nothing is cut off at its ends */ tile?: true; draw(g: Group): void }
const things: Thing[] = [
  { name: 'key', wide: 3.3, high: 1.42, dots: 96, draw: g => { prop(w, g, 11, RULES, put => put('key', 'key', key(3))); g.rotation.x = -0.5 } },
  { name: 'board', wide: 7.3, high: 1.3, dots: 110, draw: g => prop(w, g, 21, RULES, put => {
    put('board', 'board', wood([-3.5, -2.2, -0.9, 0.4, 1.7, 2.7, 3.5].map((x): V3 => [x, 0, 0]), 1.06, 0.16, Z, { seed: 'hint', m: 5, edge: 0.05, chip: 0.07, crooked: 0.018, nicks: [[0.03, 1, 0.03, 0.02], [0.96, -1, 0.04, 0.03]] }))
    for (const [i, [x, y]] of ([[-3.28, 0.3], [-3.3, -0.31], [3.29, 0.28], [3.27, -0.3]] as V2[]).entries()) put('nail' + i, 'nail', moved(lathe([[0.105, 0], [0.1, 0.05], [0.055, 0.09], [0, 0.1]], 10), ([a, b, c]): V3 => [x + a, y - c, b + 0.08]))
  }) },
  { name: 'stick', wide: 0.6, high: 2.6, dots: 110, draw: g => prop(w, g, 31, RULES, put => put('stick', 'stick', wood([[0.02, 1.6, 0], [0, 0.6, 0], [0.02, -0.4, 0], [0, -1.6, 0]], 0.3, 0.2, Z, { seed: 'stick', edge: 0.05, crooked: 0.02 }))) },
  // a board of the sign, small: how it could look is painted on it. And the bare rod of an empty line
  { name: 'plank', wide: 4.5, high: 1.24, dots: 96, draw: g => prop(w, g, 51, RULES, put => put('plank', 'plank', wood([-2.1, -1, 0.1, 1.2, 2.1].map((x): V3 => [x, 0, 0]), 1.0, 0.16, Z, { seed: 'little', m: 4, edge: 0.05, chip: 0.06, crooked: 0.02, nicks: [[0.05, -1, 0.05, 0.03], [0.93, 1, 0.05, 0.03]] }))) },
  { name: 'rod', wide: 4.5, high: 0.34, dots: 96, draw: g => prop(w, g, 53, RULES, put => put('rod', 'rod', turned(lathe([[0, -2.12], [0.07, -2.1], [0.075, -1.9], [0.07, 0], [0.075, 1.9], [0.07, 2.1], [0, 2.12]], 12)))) },
  // two turns of the rope the papers of the title hang on, and one of their pegs as it sits on a sheet, seen from in front of it
  { name: 'rope', wide: 0.2, high: TURN * 2, dots: 330, tile: true, lamp: [-2.4, 6, 5, 26], draw: g => { prop(w, g, 57, RULES, put => put('rope', 'rope', strands())); g.rotation.z = Math.PI / 2 } },
  { name: 'peg', wide: 2.4 * CM, high: 8.6 * CM, dots: 150, lamp: [-2.4, 6, 5, 26], draw: g => { const one = new Group(); clothesPeg(w, one, 0, 0, -20, -3, 61); one.position.y = -2.7 * CM; g.add(one) } },
  // the frame round a program, with nothing in it, and one of the dark planks that lie in it, one for every line
  { name: 'frame', wide: 7.1, high: 3.7, dots: 88, draw: g => prop(w, g, 57, RULES, put => {
    const w2 = 2.95, h2 = 1.25, t = 0.32
    for (const [n, x] of [['post-left', -w2 - t / 2], ['post-right', w2 + t / 2]] as const) put(n, 'frame', wood([[x, -h2 - t * 0.6, -0.02], [x + 0.012, 0, -0.02], [x, h2 + t * 0.6, -0.02]], t, 0.24, Z, { seed: n, n: 2, edge: 0.045, crooked: 0.014, chip: 0.03 }))
    for (const [n, y, out] of [['beam-top', h2 + t / 2, 0.16], ['beam-foot', -h2 - t / 2, 0.1]] as const) put(n, 'frame', wood([[-w2 - t - out, y, 0], [0, y + 0.012, 0], [w2 + t + out, y, 0]], t, 0.3, Z, { seed: n, n: 2, edge: 0.05, crooked: 0.018, chip: 0.07 }))
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const cx = sx * (w2 + t / 2), cy = sy * (h2 + t / 2), a = t * 0.34, l = t * 1.1, at = (u: number, v: number): V2 => [cx - sx * u, cy - sy * v]
      put(`strap${sx}${sy}`, 'strap', loaf(FACE, [at(-a, -a), at(l, -a), at(l, a), at(a, a), at(a, l), at(-a, l)], 0.14, 0.185, 0.015))
      for (const [u, v] of [[0, 0], [l * 0.74, 0], [0, l * 0.74]] as const) put(`bolt${sx}${sy}${u}${v}`, 'bolt', bolt([...at(u, v), 0.18] as V3, Z, t * 0.11))
    }
  }) },
  { name: 'slate', wide: 6.4, high: 0.8, dots: 88, draw: g => prop(w, g, 63, RULES, put => put('slate', 'slate', wood([-3.1, -1, 1, 3.1].map((x): V3 => [x, 0, 0]), 0.7, 0.1, Z, { seed: 'line2', n: 2, edge: 0.022, crooked: 0.004, chip: 0, open: true }))) },
  // a pebble from the beach with room for a value on it, and the ledge the pebbles lie on
  { name: 'pebble', wide: 2.7, high: 1.2, dots: 96, draw: g => prop(w, g, 71, RULES, put => {
    put('pebble', 'pebble', loaf(FACE, round(2.4, 0.98, 0.47, 20).map(([x, y]): V2 => [x + 0.05 * Math.sin(y * 4 + x), y + 0.03 * Math.sin(x * 2.6 + 1)]), -0.24, 0.24, 0.23, { steps: 7 }))
    for (const [i, [a, b, c, d, wide]] of ([[0.86, 0.38, 0.99, -0.34, 0.05], [0.97, 0.3, 1.05, -0.12, 0.022], [-1.02, 0.22, -0.9, -0.36, 0.03]] as const).entries()) put('vein' + i, 'vein', wood([[a, b, 0.19], [(a + c) / 2 + 0.02, (b + d) / 2, 0.235], [c, d, 0.18]], wide, 0.02, Z, { seed: 'vein' + i, edge: 0.004, crooked: 0.02 }))
  }) },
  { name: 'ledge', wide: 6.3, high: 0.5, dots: 88, draw: g => { prop(w, g, 73, RULES, put => put('ledge', 'ledge', wood([-3, -1, 1, 3].map((x): V3 => [x, 0, 0]), 0.2, 0.62, Z, { seed: 'ledge', n: 3, edge: 0.04, crooked: 0.012, chip: 0.04 }))); g.rotation.x = 0.3 } },
  ...(['eye', 'lid'] as const).map((name): Thing => ({ name, wide: 1.3, high: 1.3, dots: 96, draw: g => prop(w, g, 79, RULES, put => {
    const disc = (r: number, z: number, x = 0, y = 0, q = 0.94): Shape => loaf(FACE, Array.from({ length: 64 }, (_, i): V2 => { const a = (i / 64) * Math.PI * 2, k = r * (1 + 0.014 * Math.sin(a * 5 + r * 9) + 0.01 * Math.sin(a * 3 + r * 5)); return [x + Math.cos(a) * k, y + Math.sin(a) * k * q] }), z - 0.05, z, 0.02)
    put('white', 'white', disc(0.56, 0)); put('deep', 'deep', disc(0.49, 0.05))
    if (name === 'eye') { put('red', 'red', disc(0.41, 0.1)); put('gold', 'gold', disc(0.31, 0.15)); put('black', 'black', disc(0.185, 0.2)); put('spark', 'spark', disc(0.055, 0.25, -0.07, 0.08)); return }
    // shut: the lid came down, and a few lashes lie on its edge
    put('lid', 'lid', disc(0.43, 0.12)); const low = Array.from({ length: 9 }, (_, i): V3 => { const u = (i / 8) * 2 - 1; return [u * 0.36, -0.06 - 0.13 * (1 - u * u), 0.17] })
    put('black', 'black', wood(low, 0.055, 0.03, Z, { seed: 'lid', edge: 0.01, crooked: 0 })); for (const [i, u] of [-0.6, -0.2, 0.2, 0.6].entries()) { const y = -0.06 - 0.13 * (1 - u * u); put('black-lash' + i, 'black', wood([[u * 0.36, y, 0.17], [u * 0.46, y - 0.13, 0.17]], 0.045, 0.03, Z, { seed: 'lash' + i, edge: 0.01, crooked: 0 })) }
  }) })),
  // A sheet of paper in the light of the lamp: only broad soft strokes, so words can stand on it. And the fold it still has from somebody's pocket, by itself, because it belongs between two lines of those words (stage/paper.ts)
  ...(['leaf', 'fold'] as const).map((name): Thing => ({ name, wide: 6.4, high: 4.4, dots: 80, lamp: [-5, 7, 9, 60], over: true, ...(name === 'fold' && { band: 0.32 }), draw: g => {
    const c = sheet({ wide: 9, high: 14, top: 6, fold: 4.4, pegs: [], roll: [1, 0.05], thick: 0.03, seed: 41 }), geo = dressed(c.uv.map(v => v * 0.2), c.idx, 91, 26, 2) as BufferGeometry; lay(geo, c.flat)
    const m = new Mesh(geo, w.paint!.solid); m.position.y = name === 'fold' ? 0 : -3.2 /* (the fold is where a sheet lies over its rope) */; m.frustumCulled = false; g.add(m)
  } })),
  { name: 'paper', wide: 5.5, high: 2.15, dots: 100, lamp: [-2.6, 4.4, 7.4, 34], draw: g => {
    const c = sheet({ wide: 5, high: 1.7, top: 0.85, fold: 0.35, pegs: [], roll: [1, 0.55], thick: 0.03, seed: 77 }), geo = dressed(c.uv, c.idx, 91, 26, 2) as BufferGeometry; lay(geo, c.flat)
    const dark = new Mesh(shades([{ x: 2.5 - 0.47, y: -0.85 + 0.47, w: 0.5, h: 0.11, turn: Math.PI / 4, k: 0.36 }], c.height, 0.03), shadeMat()); dark.renderOrder = 4; const m = new Mesh(geo, w.paint!.solid); m.frustumCulled = dark.frustumCulled = false; g.add(m, dark)
  } },
]

for (const z of ink.zones) z.set(0, 0, 0, 1e4); for (const s of ink.spans) s.set(-1e6, 1e6, 1e4, 0)
const all = document.getElementById('all')!, made: Record<string, HTMLCanvasElement> = {}
for (const t of things.filter(t => !q.has('only') || q.get('only')!.split(',').includes(t.name))) { // ?only=leaf,fold paints just these
  const pw = Math.round(t.wide * t.dots), ph = Math.round(t.high * t.dots), scene = new Scene(), g = new Group(), cam = new PerspectiveCamera(12, pw / ph, 1, 80); t.draw(g); scene.add(g); g.position.y = UP; g.updateMatrixWorld(true)
  g.traverse(o => { const a = o instanceof Mesh ? (o.geometry as BufferGeometry).getAttribute('aS') : null; if (a) for (let i = 0; i < a.count; i++) a.setXYZ(i, 0, UP, 0) })
  const far = t.high / 2 / Math.tan((6 * Math.PI) / 180); cam.position.set(0, UP, far); cam.lookAt(0, UP, 0); cam.updateMatrixWorld(true)
  ink.resize(pw, ph, 1); const lamp = ink.lamps[0]!; const [lx, ly, lz, lr] = t.lamp ?? [-t.wide * 0.35, 7 + t.wide * 0.4, 4.4 + t.wide * 0.35, 19 + t.wide * 1.7]; lamp.set(lx, UP + ly, lz, lr); ink.only[0]!.set(-1e9, 1e9); ink.shared.uLampN!.value = 1; ink.shared.uTown!.value = 0; ink.shared.uDusk!.value = 1; ink.brush.uFocus!.value = far * Number(q.get('pen') ?? 2)
  const plain = ink.brush.uPlain!.value as Vector4, shot = (c: number): ImageData => { plain.set(c, c, c, 1); ink.render(scene, cam, new Group(), 0, 1); const o = new OffscreenCanvas(pw, ph).getContext('2d')!; o.drawImage(canvas, 0, 0, pw, ph); return o.getImageData(0, 0, pw, ph) }
  // what is the same on black and on white is really there. What gets lighter by as much as the ground does is a hole
  const black = shot(0), white = shot(1), out = new ImageData(pw, ph)
  for (let i = 0; i < out.data.length; i += 4) { const a = 255 - Math.max(0, ...[0, 1, 2].map(c => white.data[i + c]! - black.data[i + c]!)); out.data[i + 3] = a; for (let c = 0; c < 3; c++) out.data[i + c] = a ? Math.min(255, (black.data[i + c]! * 255) / a) : 0 }
  if (t.over) overlay(out.data)
  if (t.band) for (let y = 0; y < ph; y++) { const far = Math.abs(y + 0.5 - ph / 2) / (t.band * t.dots), k = far > 1 ? 0 : Math.min(1, (1 - far) / 0.45); for (let x = 0; x < pw; x++) out.data[(y * pw + x) * 4 + 3]! *= k * k * (3 - 2 * k) } // it fades out into the sheet
  // cut off everything around it, so that the page can count from its own edge
  let x0 = pw, y0 = ph, x1 = 0, y1 = 0; if (t.over || t.tile) { x0 = y0 = 0; x1 = pw; y1 = ph; if (t.band) { y0 = Math.round(ph / 2 - t.band * t.dots); y1 = Math.round(ph / 2 + t.band * t.dots) } } else for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) if (out.data[(y * pw + x) * 4 + 3]! > 24) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1) }
  const o = document.createElement('canvas'); o.width = x1 - x0; o.height = y1 - y0; o.getContext('2d')!.putImageData(out, -x0, -y0); o.title = `${t.name} ${o.width} x ${o.height}`; all.append(o); made[t.name] = o
}
Object.assign(window, { made: (name: string) => made[name]!.toDataURL('image/webp', 0.92), names: Object.keys(made), ready: true })
