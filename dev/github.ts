import '../src/ui/fonts.css'
import { Group, Mesh, PerspectiveCamera, Scene, type BufferGeometry, type Vector4 } from 'three'
import { Ink } from '../src/render/ink'
import { Glyphs, type Face } from '../src/render/glyphs'
import { loadPaint } from '../src/render/paint/load'
import { writingPaint } from '../src/render/paint/writing'
import { wood } from '../src/world/fronts/tower/forms'
import { lathe, moved } from '../src/world/fronts/tower/kit'
import type { Rule } from '../src/world/pieces'
import type { V2, V3 } from '../src/world/pen'
import { prop } from '../src/world/prop'
import { spell, type Letter } from '../src/world/spell'
import type { World } from '../src/world/world'
import { strips } from './paint-sheet'

// The boards of the front page on GitHub (README.md): the three one can click, and one over every part. Real wood of the town with real painted letters, by the same brush and in the
// light of the same lamp, up on the left, and nothing behind them, so they lie well on a white page and on a dark one. node tools/paint/github.mjs makes them all.
const Z: V3 = [0, 0, 1], UP = 8 /* so high over the sea, down there everything has moss on it */
await Glyphs.ready()
const canvas = document.getElementById('view') as HTMLCanvasElement, ink = new Ink(canvas); ink.painted = true; ink.setLevel(5); ink.setPaint(await loadPaint(ink.gl, strips, 1))
const w = { paint: { solid: ink.paintMaterial(), marks: ink.paintMaterial({ mark: true }) }, ink } as unknown as World
const RULES: Record<string, Rule> = {
  click: ['#ffb474 board', { wear: 0.4, lines: 0.5, ink: 1.5 }], part: ['#8a5230 board', { wear: 0.55, lines: 0.7, ink: 1.6 }], nail: ['iron metal', { wear: 0.35, lines: 0, ink: 1.1 }],
}
interface Board { name: string; text: string; kind: 'click' | 'part' }
const only = new URLSearchParams(location.search).get('only')?.split(',') // ?only=play-it,whats-done paints just these
const boards: Board[] = [
  { name: 'play-it', text: 'Play it', kind: 'click' }, { name: 'how-we-play', text: 'How we play', kind: 'click' }, { name: 'whats-done', text: 'What’s done', kind: 'click' },
  { name: 'how-you-play', text: 'How you play', kind: 'part' }, { name: 'two-of-you', text: 'Two of you', kind: 'part' }, { name: 'big-programs', text: 'The big programs', kind: 'part' },
  { name: 'the-people', text: 'The people of the town', kind: 'part' }, { name: 'six-islands', text: 'Six islands', kind: 'part' }, { name: 'start-the-game', text: 'Start the game', kind: 'part' }, { name: 'what-is-lit', text: 'What’s lit, what’s dark', kind: 'part' },
]
for (const z of ink.zones) z.set(0, 0, 0, 1e4); for (const s of ink.spans) s.set(-1e6, 1e6, 1e4, 0)
const all = document.getElementById('all')!, made: Record<string, HTMLCanvasElement> = {}
/** the three one can click hang side by side, so they're all as wide as the longest of them */
const BIG = Math.max(...boards.filter(b => b.kind === 'click').map(b => ink.glyphs.width(b.text, 'voice') * 0.86)) + 1.5
for (const [k, b] of boards.entries()) {
  if (only && !only.includes(b.name)) continue
  const face: Face = b.kind === 'click' ? 'voice' : 'sign', size = b.kind === 'click' ? 0.86 : 0.78, tight = b.kind === 'click' ? 1 : 1.02
  const long = ink.glyphs.width(b.text, face) * size * tight, half = (b.kind === 'click' ? BIG : long + 1.7) / 2, high = 1.32, g = new Group(), dots = 176
  prop(w, g, 21 + k * 7, RULES, put => {
    const n = Math.max(5, Math.round(half * 1.6)), line = Array.from({ length: n + 1 }, (_, i): V3 => [-half + (2 * half * i) / n, 0.012 * Math.sin(i * 1.7 + k), 0])
    put('board', b.kind, wood(line, high, 0.17, Z, { seed: b.name, m: 5, edge: 0.055, chip: 0.075, crooked: 0.02, nicks: [[0.04, k % 2 ? 1 : -1, 0.04, 0.03], [0.95, k % 2 ? -1 : 1, 0.05, 0.03]] }))
    for (const [i, [x, y]] of ([[-half + 0.27, 0.36], [-half + 0.25, -0.38], [half - 0.26, 0.38], [half - 0.28, -0.36]] as V2[]).entries()) put('nail' + i, 'nail', moved(lathe([[0.1, 0], [0.095, 0.05], [0.052, 0.085], [0, 0.095]], 12), ([a, c, d]): V3 => [x + a, y - d, c + 0.085]))
  })
  let at = -long / 2; const list: Letter[] = []; for (const ch of b.text) { const a = ink.glyphs.get(ch, face).adv * size * tight; list.push({ ch, x: at, wide: a, y: -size * (face === 'voice' ? 0.235 : 0.34), z: 0.1, size, ink: b.kind === 'click' ? 0x2a1532 : 0xf8e7bd, dim: b.kind === 'click' ? 1 : 1.7 /* pale paint on dark wood */, face }); at += a }
  const words = new Mesh(spell(ink, list), writingPaint(ink)); words.renderOrder = 5; words.frustumCulled = false; g.add(words)
  const wide = half * 2 + 0.5, tall = high + 0.4, pw = Math.round(wide * dots), ph = Math.round(tall * dots), scene = new Scene(), cam = new PerspectiveCamera(12, pw / ph, 1, 120); scene.add(g); g.position.y = UP; g.updateMatrixWorld(true)
  g.traverse(o => { const a = o instanceof Mesh ? (o.geometry as BufferGeometry).getAttribute('aS') : null; if (a) for (let i = 0; i < a.count; i++) a.setXYZ(i, 0, UP, 0) })
  const far = tall / 2 / Math.tan((6 * Math.PI) / 180); cam.position.set(0, UP, far); cam.lookAt(0, UP, 0); cam.updateMatrixWorld(true)
  ink.resize(pw, ph, 1); ink.lamps[0]!.set(-wide * 0.35, UP + 7 + wide * 0.4, 4.4 + wide * 0.35, 19 + wide * 1.7); ink.only[0]!.set(-1e9, 1e9); ink.shared.uLampN!.value = 1; ink.shared.uTown!.value = 0; ink.shared.uDusk!.value = 1; ink.brush.uFocus!.value = far * 2
  const plain = ink.brush.uPlain!.value as Vector4, shot = (c: number): ImageData => { plain.set(c, c, c, 1); ink.render(scene, cam, new Group(), 0, 1); const o = new OffscreenCanvas(pw, ph).getContext('2d')!; o.drawImage(canvas, 0, 0, pw, ph); return o.getImageData(0, 0, pw, ph) }
  // what is the same on black and on white is really there. What gets lighter by as much as the ground does is a hole
  const black = shot(0), white = shot(1), out = new ImageData(pw, ph); let x0 = pw, y0 = ph, x1 = 0, y1 = 0
  for (let i = 0; i < out.data.length; i += 4) { const a = 255 - Math.max(0, ...[0, 1, 2].map(c => white.data[i + c]! - black.data[i + c]!)); out.data[i + 3] = a; for (let c = 0; c < 3; c++) out.data[i + c] = a ? Math.min(255, (black.data[i + c]! * 255) / a) : 0; if (a > 24) { const x = (i / 4) % pw, y = Math.floor(i / 4 / pw); x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1) } }
  const o = document.createElement('canvas'); o.width = x1 - x0 + 4; o.height = y1 - y0 + 4; o.getContext('2d')!.putImageData(out, 2 - x0, 2 - y0); o.title = `${b.name} ${o.width} x ${o.height}`; all.append(o); made[b.name] = o
}
Object.assign(window, { made: (name: string) => made[name]!.toDataURL('image/png'), names: Object.keys(made), ready: true })
