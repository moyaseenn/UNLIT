// Sample walls for docs/PAINT.md: every strip, every colour and every mark once, in rows, to be seen from straight ahead. The names are written onto the picture afterwards (window.labels).
import { FEET, MARKS, PAINT, defOf, type FootName, type MarkName, type PaintName } from '../src/render/paint/names'
import { PAINTS } from '../src/render/paint/colours'
import { Make } from '../src/world/make'
import type { Pen } from '../src/world/pen'

type Out = { lamps: [number, number, number, number][]; veils: Make['veils'] }
const labels: [string, number, number][] = []; Object.assign(window, { labels })
export function names(p: Pen, q: URLSearchParams): Out {
  const m = new Make(p, 9), what = q.get('names') ?? 'strips', wall = (mat: string, paint: PaintName, w: number, h: number) => { p.ink(mat, PAINT[paint]); p.seed = 5; p.quad([-w / 2, 0, -0.4], [w / 2, 0, -0.4], [w / 2, h, -0.4], [-w / 2, h, -0.4]); p.seed = 0 }
  if (what === 'strips') {
    const looks: Partial<Record<PaintName, string>> = { plank: 'wood', post: 'wood', board: 'mint', stone: 'sand', blocks: 'stone', cobble: 'stone', tile: 'brick', plaster: 'cream', brick: 'brick', metal: 'iron', skin: 'copper', rope: 'hemp', cloth: 'coral', weave: 'hemp', planks: 'wood', boards: 'sea' }
    wall('dark', 'planks', 13, 7.2); Object.entries(looks).forEach(([n, mat], i) => {
      const x = -4.6 + (i % 4) * 3.07, y = 5.9 - Math.floor(i / 4) * 1.65, paint = n as PaintName; labels.push([`${mat} ${n}`, x, y - 0.68])
      if (defOf(paint).kind === 'strip') { m.plank([x - 1.3, y + 0.24, 0], [x + 1.3, y + 0.2, 0], 0.42, 0.16, { mat, paint, n: 2, sag: 0.02 }); m.plank([x - 1.25, y - 0.24, 0], [x + 1.28, y - 0.2, 0], 0.3, 0.14, { mat, paint, wear: 1.7 }) }
      else if (n === 'rope') { m.rope([[x - 1.3, y + 0.25, 0], [x - 0.4, y + 0.1, 0.05], [x + 0.5, y + 0.12, 0.05], [x + 1.3, y + 0.3, 0]], 0.06); m.coil([x, y - 0.4, 0], 0.16, 0.045, 4) }
      else if (n === 'metal' || n === 'skin') { p.group(() => { p.move(x - 0.7, y - 0.45, 0); m.turned([[0.12, 0], [0.36, 0.12], [0.42, 0.42], [0.3, 0.72], [0.34, 0.86], [0.26, 0.9]], 22, { mat, paint }) }); m.plank([x + 0.05, y, 0], [x + 1.3, y, 0], 0.5, 0.18, { mat, paint, edge: 0.05 }) }
      else { p.ink(mat, PAINT[paint]); p.seed = 20 + i * 7; p.quad([x - 1.32, y - 0.5, 0], [x + 1.32, y - 0.5, 0], [x + 1.32, y + 0.5, 0], [x - 1.32, y + 0.5, 0]); p.seed = 0 }
    })
  } else if (what === 'colours') {
    wall('dark', 'planks', 13, 7.2); Object.keys(PAINTS).filter(n => n !== 'glass').forEach((n, i) => {
      const x = -5.25 + (i % 7) * 1.75, y = 6.25 - Math.floor(i / 7) * 1.6; labels.push([n, x, y - 0.62]); m.plank([x - 0.8, y + 0.2, 0], [x + 0.8, y + 0.18, 0], 0.36, 0.14, { mat: n, paint: 'board', wear: 1.3 }); p.group(() => { p.move(x - 0.4, y - 0.42, 0); m.turned([[0.08, 0], [0.18, 0.06], [0.2, 0.2], [0.12, 0.34], [0.14, 0.4]], 16, { mat: n, paint: 'skin' }) }); m.plank([x - 0.05, y - 0.22, 0], [x + 0.78, y - 0.22, 0], 0.3, 0.12, { mat: n, paint: 'metal' })
    })
  } else {
    wall('cream', 'plaster', 13, 7.2); Object.keys(MARKS).forEach((n, i) => { const x = -5 + (i % 6) * 2, y = 6.9 - Math.floor(i / 6) * 1.95, d = MARKS[n as MarkName], [, , w, h] = d.at; labels.push([n, x, y - 1.55]); m.mark(n as MarkName, [x + (d.hold[0] - 0.5) * w, y - 0.72 + (0.5 - d.hold[1]) * h, -0.4]) })
    Object.keys(FEET).forEach((n, i) => { const x = -4.6 + i * 3.07; m.foot(n as FootName, [x - 1.35, 0.35, -0.38], [x + 1.35, 0.35, -0.38], { high: 1.4 }); labels.push(['foot ' + n, x, 0.18]) })
  }
  return { lamps: [[-3.2, 8.2, 5.2, 14]], veils: m.veils }
}
