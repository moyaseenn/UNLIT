// The picture that's there before the game is: the town asleep across the water, and in front of us, on the rail of our jetty, a lantern with a small flame in it that grows while the game gets ready
// (docs/research/real/first-seconds.md). It's painted by the game itself, in the title: open /?film, then `const { still } = await import('/dev/first.ts'); await still(game)` in the page. It hands
// four pictures to the server (.cache/vite.dev.ts, /save): the town with the lantern cold, a piece of the same picture with the lantern burning, and the flame, STEPS pictures of it side by side.
import { Group, Mesh, PerspectiveCamera, Scene, Vector3, type BufferGeometry, type Object3D, type Vector4 } from 'three'
import type { Game } from '../src/game/game'
import { PAPER } from '../src/render/ink'
import { writingPaint } from '../src/render/paint/writing'
import { bolt } from '../src/world/fronts/tower/build'
import { cord, wood } from '../src/world/fronts/tower/forms'
import { lathe } from '../src/world/fronts/tower/kit'
import { haloMesh } from '../src/world/extras'
import { Fire } from '../src/world/life/flame'
import type { V2, V3 } from '../src/world/pen'
import type { Rule } from '../src/world/pieces'
import { prop } from '../src/world/prop'
import { shadeMat, shades } from '../src/world/sheet'
import { spell, type Letter } from '../src/world/spell'
import type { World } from '../src/world/world'

/** The picture is HIGH high, as for the papers that hang there a moment later (world/hung.ts). The rail's upper edge, how big the lantern is, and where its wick is over the rail */
const HIGH = 12.4, HELD = 2.3, RAIL = -4.62, BIG = 1, WICK = 1.12, BACK = -0.75, TYPE = 0.6
export const STEPS = 12
const RULES: Record<string, Rule> = {
  rail: ['#8a6848 planks', { wear: 0.7, lines: 0.75, ink: 1 }], bolt: ['iron metal', { wear: 0.6, lines: 0.3, ink: 0.8 }],
  tin: ['brass metal', { wear: 0.5, lines: 0.4, ink: 0.95 }], wire: ['iron metal', { wear: 0.4, lines: 0.2, ink: 0.7 }], night: ['#1b2142 skin', { wear: 0.3, lines: 0.15, ink: 0.7 }], warm: ['#5a2413 skin', { wear: 0.3, lines: 0.1, ink: 0.7 }], shine: ['#6f7fb4 plain', { ink: 0 }], wick: ['bone skin', { wear: 0.3, lines: 0.2, ink: 0.5 }],
}

/** at: where its light falls from, over the rail, and how far it reaches */
export interface Lit { v: number; at: [number, number, number, number] }

/** All of it in front of the lens. lit: with the light of a flame at its wick, 0 to 1 */
export function jetty(w: World): { group: Group; wick: Vector3; k: number; lit: Lit; halo: Object3D; off(): void } {
  const g = new Group(), Z: V3 = [0, 0, 1], cam = w.camera, k = (2 * Math.tan((cam.fov * Math.PI) / 360) * HELD) / HIGH, lit: Lit = { v: 0, at: [0, 0.5, 2.3, 9.6] }
  prop(w, g, 131, RULES, put => {
    put('rail', 'rail', wood([-17, -12.3, -7.6, -2.4, 2.9, 7.7, 12.2, 17].map((x, i): V3 => [x, RAIL - 1.05 + 0.02 * Math.sin(i * 2.1), -0.75]), 2.1, 2.5, Z, { seed: 'rail', m: 7, edge: 0.07, chip: 0.09, crooked: 0.02, nicks: [[0.36, 1, 0.012, 0.05], [0.63, 1, 0.016, 0.06], [0.44, -1, 0.02, 0.05]] }))
    for (const [i, x] of [-5.1, 5.3].entries()) put('bolt' + i, 'bolt', bolt([x, RAIL - 0.82, 0.52], Z, 0.13))
  })
  const l = new Group(), n = 26
  prop(w, l, 137, RULES, put => {
    put('tank', 'tin', lathe([[0.86, 0], [1.0, 0.05], [1.05, 0.2], [1.02, 0.44], [0.86, 0.6], [0.5, 0.7], [0.44, 0.76]].map(([r, y]): V2 => [r!, y!]), n, 180, 0, 0, { capBottom: true }))
    put('cup', 'tin', lathe([[0.46, 0.74], [0.62, 0.8], [0.82, 0.86], [0.86, 0.94], [0.8, 1.0], [0.6, 1.0]].map(([r, y]): V2 => [r!, y!]), n, 180))
    put('cap', 'tin', lathe([[0.62, 3.02], [0.78, 3.04], [0.84, 3.14], [0.74, 3.26], [0.6, 3.36], [0.52, 3.62], [0.66, 3.7], [0.7, 3.82], [0.5, 4.0], [0.22, 4.12], [0.1, 4.2], [0.02, 4.22]].map(([r, y]): V2 => [r!, y!]), n, 180))
    for (const x of [-1, 1]) {
      put('pipe' + x, 'tin', cord([[x * 0.9, 0.34, 0], [x * 1.2, 0.5, 0], [x * 1.33, 0.95, 0], [x * 1.35, 1.7, 0], [x * 1.33, 2.5, 0], [x * 1.18, 3.12, 0], [x * 0.92, 3.4, 0], [x * 0.55, 3.5, 0]], 0.13, { sides: 9 }))
      put('ear' + x, 'wire', bolt([x * 1.35, 2.62, 0.14], Z, 0.1))
    }
    // its handle lies folded down on one side, behind it
    put('handle', 'wire', cord([[-1.36, 2.62, 0], [-1.5, 2.3, -0.5], [-1.2, 1.7, -1.1], [0, 1.45, -1.4], [1.2, 1.7, -1.1], [1.5, 2.3, -0.5], [1.36, 2.62, 0]], 0.055, { sides: 7 }))
    // the moon in the glass
    put('shine', 'shine', wood([[-0.52, 2.5, 0.72], [-0.68, 2.15, 0.74], [-0.7, 1.75, 0.74]], 0.075, 0.012, Z, { seed: 'shine', edge: 0.01, crooked: 0 }))
  })
  // its glass, with the night in it and with the fire in it
  const glass = (['night', 'warm'] as const).map(rule => { const o = new Group(); prop(w, o, 139, RULES, put => put('globe', rule, lathe([[0.62, 1.0], [0.84, 1.3], [0.98, 1.75], [0.97, 2.2], [0.82, 2.66], [0.66, 2.96], [0.62, 3.03]].map(([r, y]): V2 => [r!, y!]), n, 180))); l.add(o); return o })
  l.scale.setScalar(BIG); l.position.set(0, RAIL, BACK); g.add(l)
  // it stands there, so the wood is darker round its foot
  const dark = new Mesh(shades([{ x: 0.12, y: 0, w: 1.5, h: 1.05, k: 0.5 }], () => 0, 0), shadeMat()); dark.rotation.x = -Math.PI / 2; dark.position.set(0, RAIL + 0.03, BACK); dark.renderOrder = 4; g.add(dark)
  const { glyphs } = w.ink, text = 'Lighting the lamps', list: Letter[] = [], wide = glyphs.width(text, 'voice') * TYPE; let at = -wide / 2
  for (const ch of text) { const a = glyphs.get(ch, 'voice').adv * TYPE; list.push({ ch, x: at, wide: a, y: RAIL - 0.98, z: 0, size: TYPE, ink: 0xf4e2bd, dim: 1, face: 'voice' }); at += a }
  const words = new Mesh(spell(w.ink, list), writingPaint(w.ink)); words.position.z = 0.76; words.renderOrder = 5; g.add(words)
  g.traverse(o => { o.frustumCulled = false; const a = o instanceof Mesh ? (o.geometry as BufferGeometry).getAttribute('aS') : null; if (a) for (let i = 0; i < a.count; i++) a.setXYZ(i, PAPER + 0.5, 2.5, 0) })
  const e = cam.matrixWorld.elements, back = new Vector3(e[8], e[9], e[10]); g.scale.setScalar(k); g.quaternion.setFromRotationMatrix(cam.matrixWorld); g.position.set(e[12]!, e[13]!, e[14]!).addScaledVector(back, -HELD); g.updateMatrixWorld(true); w.scene.add(g)
  const wick = new Vector3(0, RAIL + WICK * BIG, BACK).applyMatrix4(g.matrixWorld), halo = haloMesh([{ p: new Vector3(0, RAIL + 1.95 * BIG, BACK + 1.2).applyMatrix4(g.matrixWorld).toArray(), zone: 99, size: 0.95, power: 2.2, tint: 0 }], w.ink.halo); halo.renderOrder = 5; w.scene.add(halo)
  const sky = new Vector3(), fire = new Vector3(), pen = w.ink.brush.uHeld!.value as Vector4
  const step = (): void => {
    w.ink.lampMore(sky.set(-9, 9, 15).applyMatrix4(g.matrixWorld), 34 * k, 'sky'); halo.visible = lit.v > 0; glass[0]!.visible = !(glass[1]!.visible = lit.v > 0)
    // its light falls through the glass onto everything around it: the rail in front of it gets the most
    if (lit.v > 0) w.ink.lampMore(fire.set(lit.at[0], RAIL + lit.at[1], lit.at[2]).applyMatrix4(g.matrixWorld), lit.at[3] * lit.v * k, 'fire')
    pen.set(0.5, 0.18, 0.52, 0.2)
  }
  w.ink.before.add(step)
  return { group: g, wick, k, lit, halo, off: () => { w.ink.before.delete(step); g.removeFromParent(); halo.removeFromParent() } }
}

/** Everything that isn't asleep goes to bed: the lamps, the letters, people, moths, the papers and the words of the page. */
export async function asleep(game: Game): Promise<void> {
  const w = game.world, no = (o?: Object3D | null): void => { if (o) Object.defineProperty(o, 'visible', { get: () => false, set() { /* stays away */ } }) }, all = w as unknown as Record<string, { mesh?: Object3D; group?: Object3D; [i: number]: { mesh: Object3D } } & Object3D>
  w.island.lots.forEach((_, i) => w.light(i, 0, false)); for (let i = 0; i < 5; i++) w.title!.light(i, 0); w.title!.lantern(false)
  for (const f of w.folk ?? []) no((f as unknown as { mesh: Object3D }).mesh); for (const n of ['moths', 'crumbs', 'raid']) no(all[n]?.mesh); for (const n of ['glim', 'kid', 'hung']) no(all[n]?.group); no(all.spot); no(all.lampHalo)
  const c = document.getElementById('view')!; for (const e of document.body.children) if (e !== c) (e as HTMLElement).style.visibility = 'hidden'
}

/** The flame alone, STEPS pictures of it, each a twelfth of a second later: what's the same on black and on white is really there. */
export function flames(w: World, wide: number, high: number): HTMLCanvasElement {
  const cam = new PerspectiveCamera(20, wide / high, 0.1, 50), scene = new Scene(), fire = new Fire(w.ink, 0.37), S = 1, far = 1.62 / 2 / Math.tan((10 * Math.PI) / 180), foot = new Vector3(0, 0, 0), plain = w.ink.brush.uPlain!.value as Vector4, view = document.getElementById('view') as HTMLCanvasElement
  cam.position.set(0, 0.66, far); cam.lookAt(0, 0.66, 0); cam.updateMatrixWorld(true); scene.add(fire.group); w.ink.resize(wide, high, 1)
  const step = (): void => fire.update(1 / 24, { camera: cam, at: foot, high: S, mood: 'calm', look: [0.1, 0.1], up: new Vector3(0, 1, 0), glass: [1.7, 0.6, 0.86, 0.9] })
  for (let i = 0; i < 40; i++) step()
  const out = document.createElement('canvas'); out.width = wide * STEPS; out.height = high; const o = out.getContext('2d')!, before = [...w.ink.before]; w.ink.before.clear()
  for (let i = 0; i < STEPS; i++) {
    step(); step(); const shot = (c: number): ImageData => { plain.set(c, c, c, 1); w.ink.render(scene, cam, new Group(), 0, 1); const s = new OffscreenCanvas(wide, high).getContext('2d')!; s.drawImage(view, 0, 0, wide, high); return s.getImageData(0, 0, wide, high) }
    const black = shot(0), white = shot(1), d = new ImageData(wide, high)
    for (let j = 0; j < d.data.length; j += 4) { const a = 255 - Math.max(0, ...[0, 1, 2].map(c => white.data[j + c]! - black.data[j + c]!)); d.data[j + 3] = a; for (let c = 0; c < 3; c++) d.data[j + c] = a ? Math.min(255, (black.data[j + c]! * 255) / a) : 0 }
    o.putImageData(d, i * wide, 0)
  }
  plain.set(0, 0, 0, 0); for (const f of before) w.ink.before.add(f); return out
}

const save = async (c: HTMLCanvasElement, as: string, q: number): Promise<string> => { const b = await new Promise<Blob | null>(r => c.toBlob(r, 'image/webp', q)); return `${as} ${c.width} x ${c.height}, ${Math.round((await (await fetch('/save?as=' + as, { method: 'POST', body: b })).text() as unknown as number) / 1024)} K` }
/** The whole picture, WIDE to HIGH: wide enough for every window, and in a narrower one its middle is what the camera of the title sees. into: the folder they go to */
export const SIZE = [3360, 1400] as const
/** the piece of it that the flame lights up: left, top, right, bottom, in parts of the whole height, from the middle */
export const PIECE = [-0.68, 0.42, 0.68, 1] as const
export async function still(game: Game, into = 'src/ui/small'): Promise<string[]> {
  const w = game.world, view = document.getElementById('view') as HTMLCanvasElement, [W, H] = SIZE, tick = (window as unknown as { tick(dt: number): void }).tick, out: string[] = []
  await asleep(game); const j = jetty(w)
  const shot = (lit: number): HTMLCanvasElement => { j.lit.v = lit; for (let i = 0; i < 3; i++) { for (let k = 0; k < 5; k++) w.title!.light(k, 0); tick(1 / 60) } w.ink.resize(W, H, 1); w.camera.aspect = W / H; w.camera.updateProjectionMatrix(); for (let k = 0; k < 5; k++) w.title!.light(k, 0); tick(1 / 60); const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d')!.drawImage(view, 0, 0, W, H); return c }
  const cold = shot(0), hot = shot(1), x0 = Math.round(W / 2 + PIECE[0] * H), y0 = Math.round(PIECE[1] * H), pw = Math.round((PIECE[2] - PIECE[0]) * H), ph = Math.round((PIECE[3] - PIECE[1]) * H), piece = document.createElement('canvas'); piece.width = pw; piece.height = ph
  const o = piece.getContext('2d')!; o.drawImage(hot, -x0, -y0); const d = o.getImageData(0, 0, pw, ph), soft = 0.09 * H // its borders are soft, so nobody sees where it begins
  for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) { const e = Math.min(1, x / soft, (pw - x) / soft, y / soft); d.data[(y * pw + x) * 4 + 3] = Math.round(255 * e * e * (3 - 2 * e)) }
  o.putImageData(d, 0, 0)
  out.push(await save(cold, `${into}/first.webp`, 0.84), await save(piece, `${into}/first-lit.webp`, 0.84)); j.off()
  out.push(await save(flames(w, 168, 240), `${into}/first-flame.webp`, 0.86)); return out
}
