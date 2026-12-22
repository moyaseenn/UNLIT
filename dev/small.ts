import '../src/ui/fonts.css'
import { Group, PerspectiveCamera, Scene, type Vector4 } from 'three'
import { Ink } from '../src/render/ink'
import { Glyphs } from '../src/render/glyphs'
import { loadPaint } from '../src/render/paint/load'
import { Shape } from '../src/world/fronts/tower/kit'
import type { V2, V3 } from '../src/world/pen'
import { prop } from '../src/world/prop'
import type { World } from '../src/world/world'
import type { Rule } from '../src/world/pieces'
import { strips } from './paint-sheet'

// Small things of the page, painted by the same hand as the town: one key of a keyboard in four widths. The light is always the same lamp, up on the left. What comes out is one picture with
// nothing behind the things (src/ui/small.webp), and small.css says where each of them lies. node tools/paint/small.mjs makes both.
const q = new URLSearchParams(location.search)
await Glyphs.ready()
const canvas = document.getElementById('view') as HTMLCanvasElement, ink = new Ink(canvas); ink.painted = true; ink.setLevel(5); ink.setPaint(await loadPaint(ink.gl, strips, 1))
const w = { paint: { solid: ink.paintMaterial(), marks: ink.paintMaterial({ mark: true }) }, ink } as unknown as World

/** a square with round corners, w wide and h high, in steps round it */
function round(wide: number, high: number, r: number, n = 6): V2[] { const o: V2[] = []; for (const [x, y, a] of [[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]] as const) for (let i = 0; i <= n; i++) { const t = ((a + (90 * i) / n) * Math.PI) / 180; o.push([x * (wide / 2 - r) + Math.cos(t) * r, y * (high / 2 - r) + Math.sin(t) * r]) } return o }
/**
 * One key, as on every keyboard: 18 millimetres wide at its foot and 13 at the top, 8 high, the top a little hollow so that a finger finds the middle. In key widths, foot at z = 0. More: how much wider than high.
 */
function key(more: number): Shape {
  const S = new Shape(), W = 1 + more, rings: [number, number, number][] = [[0.02, 0, 0], [0, 0.04, 0], [0.012, 0.12, 0.004], [0.095, 0.37, 0.03], [0.118, 0.412, 0.036], [0.15, 0.425, 0.04], [0.2, 0.413, 0.04], [0.3, 0.4, 0.04], [0.42, 0.395, 0.04]]
  const at = rings.map(([inn, z, up], k) => round(W - inn * 2, 1 - inn * 2, Math.max(0.04, 0.16 - inn * 0.18)).map(([x, y], i): V3 => [x, y + up + (k < 3 ? 0.012 * Math.sin(i * 1.3 + k) : 0), z])), n = at[0]!.length
  let v = 0
  for (let k = 0; k + 1 < at.length; k++) { const A = at[k]!, B = at[k + 1]!, dv = Math.hypot(rings[k + 1]![0] - rings[k]![0], rings[k + 1]![1] - rings[k]![1]); let u = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n, du = Math.hypot(A[j]![0] - A[i]![0], A[j]![1] - A[i]![1]), top = k > 3; const uv = (p: V3): V2 => [p[0] + 3, p[1] + 3]
    S.quad(A[i]!, A[j]!, B[j]!, B[i]!, top ? uv(A[i]!) : [u, v], top ? uv(A[j]!) : [u + du, v], top ? uv(B[j]!) : [u + du, v + dv], top ? uv(B[i]!) : [u, v + dv], 0, [A[i]![0], A[i]![1], top ? 3 : 0.4]); u += du } v += dv }
  const F = at[at.length - 1]!; for (let i = 1; i + 1 < n; i++) S.tri(F[0]!, F[i]!, F[i + 1]!, [F[0]![0] + 3, F[0]![1] + 3], [F[i]![0] + 3, F[i]![1] + 3], [F[i + 1]![0] + 3, F[i + 1]![1] + 3], 0, [0, 0, 1])
  return S
}
const RULES: Record<string, Rule> = { key: [(q.get('key') ?? 'bone plaster'), { wear: 0.55, lines: 0.35, ink: 1.5 }] }

interface Thing { name: string; wide: number; high: number; draw(g: Group): void }
const things: Thing[] = [0, 0.55, 1.15, 2.3].map((more, i) => ({ name: 'key' + i, wide: 1.3 + more, high: 1.42, draw: g => { prop(w, g, 11 + i, RULES, put => put('key', 'key', key(more))); g.rotation.x = -0.5 } }))

const DOT = Number(q.get('dot') ?? 110), all = document.getElementById('all') as HTMLCanvasElement, places: Record<string, [number, number, number, number]> = {}
let X = 0, H = 0; for (const t of things) { places[t.name] = [X, 0, Math.round(t.wide * DOT), Math.round(t.high * DOT)]; X += places[t.name]![2]; H = Math.max(H, places[t.name]![3]) }
all.width = X; all.height = H; const pen = all.getContext('2d')!
for (const z of ink.zones) z.set(0, 0, 0, 1e4); for (const s of ink.spans) s.set(-1e6, 1e6, 1e4, 0)
for (const t of things) {
  const [x, y, pw, ph] = places[t.name]!, scene = new Scene(), g = new Group(), cam = new PerspectiveCamera(12, pw / ph, 1, 60); t.draw(g); scene.add(g); g.updateMatrixWorld(true)
  const far = t.high / 2 / Math.tan((6 * Math.PI) / 180); cam.position.set(0, 0, far); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(true)
  ink.resize(pw, ph, 1); const lamp = ink.lamps[0]!; lamp.set(-2.6, 3.4, 4.2, 13); ink.only[0]!.set(-1e9, 1e9); ink.shared.uLampN!.value = 1; ink.shared.uTown!.value = 0; ink.shared.uDusk!.value = 1; ink.brush.uFocus!.value = Number(q.get('focus') ?? 9)
  const plain = ink.brush.uPlain!.value as Vector4, shot = (c: number): ImageData => { plain.set(c, c, c, 1); ink.render(scene, cam, new Group(), 0, 1); const o = new OffscreenCanvas(pw, ph).getContext('2d')!; o.drawImage(canvas, 0, 0, pw, ph); return o.getImageData(0, 0, pw, ph) }
  const black = shot(0), white = shot(1), out = new ImageData(pw, ph)
  for (let i = 0; i < out.data.length; i += 4) { const a = 255 - Math.max(0, ...[0, 1, 2].map(c => white.data[i + c]! - black.data[i + c]!)); out.data[i + 3] = a; for (let c = 0; c < 3; c++) out.data[i + c] = a ? Math.min(255, (black.data[i + c]! * 255) / a) : 0 }
  pen.putImageData(out, x, y)
}
Object.assign(window, { places, sheet: () => all.toDataURL('image/png'), ready: true })
