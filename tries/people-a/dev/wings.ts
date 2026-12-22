/** Every wing shape in black, big and at 60 pixels: can you tell them apart? And ?paint: the painted wings, flat, the way they lie on their sheet. */
import { WingBrush, deep } from '../src/moth/brush'
import { KINDS, type KindName } from '../src/moth/kinds'
import { CUTS, wingsOf, type CutName } from '../src/moth/wings'

const c = document.createElement('canvas'), g = c.getContext('2d')!
document.body.append(c)

if (new URLSearchParams(location.search).has('paint')) {
  const names = Object.keys(KINDS) as KindName[], W = 640, H = 560, cols = 3
  c.width = cols * W; c.height = Math.ceil(names.length / cols) * H
  names.forEach((name, i) => {
    const kind = KINDS[name], w = wingsOf(kind.cut), K = 250
    for (const s of [1, -1]) for (const side of ['hind', 'fore'] as const) {
      g.save(); g.translate((i % cols) * W + W / 2, Math.floor(i / cols) * H + 210); g.scale(s * K, -K)
      const path = new Path2D(); w[side].border.forEach(([x, y], q) => path[q ? 'lineTo' : 'moveTo'](x, y)); path.closePath()
      g.lineJoin = 'round'; g.lineWidth = 0.034; g.strokeStyle = '#2b1230'; g.stroke(path)
      g.save(); g.clip(path); kind[side](new WingBrush(g, w[side], i + 3)); g.restore(); g.restore()
    }
    g.save(); g.translate((i % cols) * W + W / 2, Math.floor(i / cols) * H + 210); g.scale(K, -K); g.fillStyle = kind.fur.back; g.strokeStyle = deep(kind.fur.stripe); g.lineWidth = 0.02; g.beginPath(); g.ellipse(0, -0.08, 0.1, 0.36, 0, 0, 7); g.fill(); g.stroke(); g.restore()
    g.fillStyle = '#15102e'; g.fillText(name, (i % cols) * W + 10, Math.floor(i / cols) * H + 20)
  })
} else {
  const names = Object.keys(CUTS) as CutName[], W = 260, H = 270, cols = 7
  c.width = cols * W; c.height = Math.ceil(names.length / cols) * H
  names.forEach((name, i) => {
    const w = wingsOf(name), draw = (x: number, y: number, k: number): void => {
      for (const s of [-1, 1]) for (const wing of [w.hind, w.fore]) { g.beginPath(); wing.border.forEach(([px, py], q) => g[q ? 'lineTo' : 'moveTo'](x + s * px * k, y - py * k)); g.fill() }
      g.beginPath(); g.ellipse(x, y + 0.12 * k, 0.085 * k, 0.4 * k, 0, 0, 7); g.fill()
    }
    const x = (i % cols) * W, y = Math.floor(i / cols) * H
    g.fillStyle = '#15102e'; draw(x + 130, y + 110, 92); draw(x + 34, y + 236, 24)
    g.fillText(name, x + 80, y + 250)
  })
}
Object.assign(window, { ready: true })
