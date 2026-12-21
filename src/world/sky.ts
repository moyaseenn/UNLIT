// The sky is a drawing, not a gradient: a moth-eaten moon, cut-out clouds with their contour
// lines, and a river of stars. Everything is placed in degrees around the viewer and turns slowly
// with them, so the picture stays composed all the way round the hill.
import { Group, Mesh, type RawShaderMaterial } from 'three'
import { arc, Pen, qbez, rng, Sink, wedges, type V2 } from './pen'
import { PAT } from './palette'
import { TAU } from './strip'

const D = 420, DEG = (D * Math.PI) / 180

/** Outline seen from (cx, cy): out to R, but no further than the first bite. */
function bitten(R: number, bites: [number, number, number][], n: number, wob: (a: number) => number): V2[] {
  return Array.from({ length: n }, (_, k) => {
    const a = (k / n) * TAU, dx = Math.cos(a), dy = Math.sin(a)
    let r = R + wob(a)
    for (const [bx, by, br] of bites) {
      const b = dx * bx + dy * by, c = bx * bx + by * by - br * br, q = b * b - c
      if (q > 0) { const t = b - Math.sqrt(q); if (t > 0) r = Math.min(r, t) }
    }
    return [dx * r, dy * r] as V2
  })
}
/** A hole made of several nibbles run together. */
function nibbled(cx: number, cy: number, c: [number, number, number][], n = 40): V2[] {
  return Array.from({ length: n }, (_, k) => {
    const a = (k / n) * TAU, dx = Math.cos(a), dy = Math.sin(a)
    let r = 0.05
    for (const [bx, by, br] of c) { const b = dx * bx + dy * by, q = b * b - (bx * bx + by * by - br * br); if (q > 0) r = Math.max(r, b + Math.sqrt(q)) }
    return [cx + dx * r, cy + dy * r] as V2
  })
}

export class Sky {
  group = new Group()
  moonAz = 0; moonEl = 0
  private moon = new Group()
  private rest = new Group()

  constructor(mat: RawShaderMaterial) {
    this.group.add(this.moon, this.rest)
    const a = new Sink(); this.drawMoon(new Pen(a))
    const m = new Mesh(a.build(), mat); m.frustumCulled = false; m.renderOrder = 80; this.moon.add(m)
    const b = new Sink(); this.drawStars(new Pen(b)); this.drawClouds(new Pen(b))
    for (const g of wedges(b, 12)) { const c = new Mesh(g, mat); c.renderOrder = 81; this.rest.add(c) }
  }
  private at(p: Pen, az: number, el: number, dist = 1) { p.free(0, 0, 0); p.ry((-az * Math.PI) / 180); p.rx((el * Math.PI) / 180); p.move(0, 0, -D * dist); p.scale(DEG * dist, DEG * dist, 1); return p }

  private drawMoon(p: Pen) {
    const R = 5.3, w = (a: number) => 0.035 * Math.sin(a * 7) + 0.03 * Math.sin(a * 13 + 1)
    const bites: [number, number, number][] = [
      [4.9, 2.6, 0.95], [4.35, 3.55, 0.8], [5.5, 1.6, 0.75], [3.75, 4.35, 0.5],
      [-3.0, -4.9, 0.9], [-2.0, -5.35, 0.62], [-3.95, -4.3, 0.55],
      [-5.35, 1.4, 0.55], [-5.5, 0.75, 0.42],
    ]
    const holes: V2[][] = [
      nibbled(1.2, -0.9, [[0, 0, 0.78], [0.7, 0.35, 0.55], [-0.45, 0.6, 0.5], [0.35, -0.6, 0.45]]),
      nibbled(-2.1, 1.9, [[0, 0, 0.5], [0.42, 0.1, 0.36], [-0.1, -0.42, 0.33]]),
      nibbled(2.9, -2.6, [[0, 0, 0.36], [0.26, -0.22, 0.28]]),
      nibbled(-0.5, 3.4, [[0, 0, 0.27], [-0.26, 0.05, 0.2]]),
      nibbled(-3.1, -1.7, [[0, 0, 0.3], [0.2, 0.24, 0.24], [-0.22, 0.1, 0.18]]),
      nibbled(0.2, 1.2, [[0, 0, 0.17]], 14), nibbled(3.4, 0.6, [[0, 0, 0.2], [0.15, 0.12, 0.14]], 18), nibbled(-1.4, -3.1, [[0, 0, 0.16]], 14),
    ]
    const out = bitten(R, bites, 220, w)
    this.at(p, 0, 0)
    p.ink('moonEdge'); p.poly(out.map(([x, y]) => [x + 0.13, y - 0.15] as V2), -3, holes.map((h) => h.map(([x, y]) => [x + 0.13, y - 0.15] as V2)))
    p.ink('moon'); p.poly(out, 0, holes)
    // engraving on the shadow side
    p.ink('moonMark')
    for (let i = 0; i < 15; i++) { const r = R - 0.22 - i * 0.2, a0 = -1.32 + i * 0.03, a1 = -0.12 - i * 0.055; if (a1 > a0 + 0.1) p.stroke(arc(0, 0, r, a0, a1, 16), 0.085 - i * 0.004, 0.4) }
    for (const [x, y, r, s] of [[-1.7, -0.5, 0.72, 0.3], [2.3, 1.9, 0.62, 0.2], [-2.7, 3.2, 0.42, 0.5], [0.4, -3.4, 0.6, 0.1], [-3.7, 0.4, 0.36, 0.2]] as [number, number, number, number][]) { p.stroke(arc(x, y, r, 2.2 + s, 5.6 + s, 14), 0.07, 0.4); p.stroke(arc(x, y, r * 0.7, 2.7 + s, 4.6 + s, 10), 0.05, 0.4) }
    // loose threads
    p.ink('moon')
    for (const q of [[[4.5, 2.1], [5.6, 1.4], [5.3, 0.3]], [[4.0, 3.1], [5.0, 3.2], [5.9, 2.6]], [[-2.6, -4.2], [-3.0, -5.6], [-2.3, -6.6]], [[-3.3, -3.8], [-4.3, -5.0], [-4.1, -6.0]], [[1.5, -0.2], [1.7, -0.9], [1.35, -1.35]]] as V2[][]) p.stroke(qbez(q[0]!, q[1]!, q[2]!, 12), 0.07, 0.5, { taper: 'end' })
  }

  private drawStars(p: Pen) {
    const r = rng(77)
    for (let i = 0; i < 520; i++) {
      const band = r.chance(0.55)
      const az = r.range(-180, 180)
      const el = band ? 17 + 9 * Math.sin((az * Math.PI) / 90 + 0.6) + (r() + r() + r() - 1.5) * 7 : r.range(5, 58)
      if (el < 3) continue
      const size = r.chance(0.05) ? r.range(0.32, 0.5) : r.range(0.05, 0.12)
      this.at(p, az, el, 1.35)
      p.ink('star')
      if (size > 0.3) { const k = 0.1; p.poly([[0, size], [size * k, size * k], [size * 0.7, 0], [size * k, -size * k], [0, -size], [-size * k, -size * k], [-size * 0.7, 0], [-size * k, size * k]]) }
      else p.poly([[0, size], [size, 0], [0, -size], [-size, 0]])
    }
  }

  /** A bank of cloud: a long flat foot, a hump that leans one way, and round heads of every size on it. */
  private cloud(p: Pen, az: number, el: number, w: number, h: number, seed: number, tone: ['cloudA' | 'cloudB' | 'cloudC', 'cloudA' | 'cloudB' | 'cloudC'], line: 'star' | 'moonEdge' | null, dist = 1.12) {
    const r = rng(seed), lumps: [number, number, number][] = []
    const peak = r.range(0.32, 0.68), hump = (u: number) => { const t = u < peak ? u / peak : (1 - u) / (1 - peak); return Math.pow(Math.max(0, t), 0.62) * (0.78 + 0.22 * Math.sin(u * 9 + seed)) }
    for (let u = 0.05; u < 0.95;) { const e = hump(u) * h, c = h * r.range(0.13, 0.30) * (0.35 + 0.75 * hump(u)); lumps.push([(u - 0.5) * w, Math.max(0, e - c * 0.8), c]); u += (c / w) * r.range(1.15, 1.75) }
    for (let i = 0; i < 3; i++) { const u = r.range(0.25, 0.75), c = h * r.range(0.1, 0.16); lumps.push([(u - 0.5) * w, hump(u) * h + c * 0.2, c]) }
    const x0 = -w / 2, x1 = w / 2, m = 130
    const topAt = (x: number, s = 1, drop = 0) => { const u = (x - x0) / w; let y = hump(Math.max(0, Math.min(1, u))) * h * 0.62 - drop; for (const [cx, cy, cr] of lumps) { const d = cr * cr * s * s - (x - cx) ** 2; if (d > 0) y = Math.max(y, cy + Math.sqrt(d) - drop) } return Math.max(0.02, y) }
    const top = Array.from({ length: m + 1 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / m; return [x, topAt(x) * Math.min(1, Math.min(i, m - i) / 5)] as V2 })
    const base = (x: number) => -h * 0.05 * Math.sin(((x - x0) / (x1 - x0)) * Math.PI) - 0.02
    this.at(p, az, el, dist)
    p.ink(tone[0]); p.poly([...top, ...top.slice().reverse().map(([x]) => [x, base(x)] as V2)])
    // the body in shade, sunk down and away from the moon so a lit edge is left along the heads
    p.ink(tone[1])
    const low = Array.from({ length: m + 1 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / m, lit = topAt(x - h * 0.05, 0.93, h * 0.12); return [x, Math.max(base(x) + 0.001, Math.min(top[i]![1] - 0.02, lit))] as V2 })
    p.poly([...low, ...low.slice().reverse().map(([x]) => [x, base(x)] as V2)], 1)
    if (line) {
      // the pen follows the heads and lifts at every crease
      p.ink(line)
      let run: V2[] = []
      const flush = () => { if (run.length > 4) p.stroke(run, 0.11, 2, { taper: 'both' }); run = [] }
      for (let i = 3; i < m - 2; i++) { const a = top[i - 1]!, q = top[i]!, b = top[i + 1]!; run.push(q); if ((q[1] - a[1]) - (b[1] - q[1]) < -0.012 * h) { flush(); run.push(q) } }
      flush()
      // engraved lines under the foot, getting shorter
      for (let i = 0; i < 3; i++) { const a = x0 + w * (0.02 + 0.12 * i + r.range(0, 0.1)), b = x1 - w * (0.04 + 0.15 * i + r.range(0, 0.12)); if (b > a) p.stroke([[a, -0.36 - i * 0.34], [(a + b) / 2, -0.38 - i * 0.34], [b, -0.36 - i * 0.34]], 0.075, 2) }
    }
  }

  /** A flat streak of cloud: two or three long lenses laid on each other, pointed at both ends. */
  private streak(p: Pen, az: number, el: number, w: number, seed: number, tone: 'cloudA' | 'cloudB' | 'cloudC', line: boolean) {
    const r = rng(seed); this.at(p, az, el, 1.05)
    let y = 0
    for (let k = 0; k < 3; k++) {
      const len = w * [1, 0.72, 0.5][k]! * r.range(0.85, 1.1), h = r.range(0.42, 0.72) * [1, 0.85, 0.7][k]!, x = r.range(-0.16, 0.16) * w, n = 44, bump = r.range(0, 6)
      const top: V2[] = [], bot: V2[] = []
      for (let i = 0; i <= n; i++) { const u = i / n, e = Math.sin(Math.PI * u) ** 0.8; top.push([x + (u - 0.5) * len, y + h * e * (0.8 + 0.28 * Math.sin(u * 13 + bump) + 0.12 * Math.sin(u * 29 + bump * 2))]); bot.push([x + (u - 0.5) * len, y - h * 0.22 * e]) }
      p.ink(tone); p.id = 70 + k; p.poly([...top, ...bot.reverse()], k * 0.5)
      if (line) { p.ink('star'); const a = r.int(6, 14), b = r.int(24, 38); p.stroke(top.slice(a, b), 0.085, k * 0.5 + 1) }
      y += h * 0.72
    }
  }

  private drawClouds(p: Pen) {
    // a composed ring: big banks at the sides, long flat ones under the moon, little ones high up
    const list: [number, number, number, number, number, ['cloudA' | 'cloudB' | 'cloudC', 'cloudA' | 'cloudB' | 'cloudC'], 'star' | 'moonEdge' | null, number][] = [
      [-27, 1.6, 26, 6.6, 3, ['cloudA', 'cloudB'], 'star', 1.1], [25, 1.0, 30, 7.2, 8, ['cloudA', 'cloudB'], 'star', 1.1],
      [0, -0.5, 34, 4.2, 31, ['cloudB', 'cloudC'], null, 1.2], [60, 1, 34, 7, 33, ['cloudA', 'cloudB'], 'star', 1.1], [-66, 1, 32, 6.4, 35, ['cloudA', 'cloudB'], 'star', 1.1],
    ]
    for (const [az, el, w, h, seed, tone, line, d] of list) this.cloud(p, az, el, w, h, seed, tone, line, d)
    for (let i = 0; i < 9; i++) { const r = rng(400 + i); this.cloud(p, 92 + i * 21, r.range(1, 5), r.range(18, 30), r.range(4, 8), 50 + i, ['cloudA', 'cloudB'], 'star', 1.1); this.streak(p, 98 + i * 21, r.range(12, 22), r.range(9, 18), 80 + i, 'cloudA', true) }
    for (const [az, el, w, seed] of [[9, 12.6, 19, 21], [-24, 19.5, 14, 5], [46, 15, 21, 14], [-50, 13, 22, 15], [27, 20, 11, 9]] as [number, number, number, number][]) this.streak(p, az, el, w, seed, 'cloudA', true)
    void PAT
  }

  /** Keep the drawing in front of the viewer, sliding by slowly as they climb round the hill. */
  follow(cam: { x: number; y: number; z: number }, yaw: number, drift: number, size = 1) {
    this.group.position.set(cam.x, cam.y, cam.z)
    this.rest.rotation.y = yaw - (drift * Math.PI) / 180
    this.moon.rotation.order = 'YXZ'
    this.moon.rotation.y = yaw - (this.moonAz * Math.PI) / 180
    this.moon.rotation.x = (this.moonEl * Math.PI) / 180
    this.moon.children[0]!.scale.set(size, size, 1)
  }
}
