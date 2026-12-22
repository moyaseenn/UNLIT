// The houses in between. Eight ways to be a house, so no two neighbours share an outline.
import type { Kit } from './kit'
import { arc, bez, join, opening, qbez, rect, type V2 } from './pen'
import { PAT } from './palette'

export interface Scheme { walls: string[]; trim: string[]; roof: string[]; accent: string[] }
export type Style = 'dome' | 'tiled' | 'screen' | 'gable' | 'arch' | 'tower' | 'shop' | 'vault' | 'terrace'

/** One house w wide and about h tall, standing on x = 0 with its front on z = 0. */
export function house(k: Kit, w: number, h: number, style: Style, c: Scheme, o: { plain?: boolean; foot?: number } = {}) {
  const p = k.p, r = k.r, a = w / 2, foot = o.foot ?? 1.3
  const wall = r.pick(c.walls), trim = r.pick(c.trim), roof = r.pick(c.roof), acc = r.pick(c.accent)
  const deep = -2.6, rich = !o.plain
  const pane = () => (r.chance(0.16) ? 'paneDark' : r.chance(0.16) ? 'paneMint' : 'pane')
  const second = wall === 'cream' ? 'rose' : wall === 'coral' ? 'rose' : wall === 'mint' ? 'cream' : wall === 'brick' ? 'coral' : 'cream'
  const windows = (y0: number, y1: number, n: number, ww: number, hh: number, kind: 'flat' | 'round' | 'point', extra = true) => {
    const floors = Math.max(1, Math.floor((y1 - y0) / 2.3)), step = (y1 - y0) / floors
    for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) {
      if (r.chance(0.1)) continue
      const x = n === 1 ? r.range(-0.15, 0.15) * w : -a + (w * (i + 0.5)) / n
      const y = y0 + f * step + (step - hh) * 0.35
      const bal = extra && rich && f > 0 && r.chance(0.3)
      k.window(x, y, ww, hh, { kind, frame: trim, pane: pane(), shutters: extra && r.chance(0.5) ? acc : null, open: r.range(0.1, 0.8), bars: r.pick(['cross', 'grid', 'cross', 'none']), box: rich && !bal && r.chance(0.22) ? 'bloom' : undefined })
      if (bal) balcony(k, x, y - 0.08, ww + 0.7, 0.6)
    }
  }
  const ground = (doorX: number) => {
    const ww = Math.min(1.05, w * 0.24)
    k.door(doorX, 0.02, ww, 1.98, { kind: r.pick(['round', 'flat', 'point']), frame: trim, leaf: acc, steps: 1, fan: r.chance(0.4) })
    if (rich) { k.lantern(doorX + ww * 0.5 + 0.42, 2.55, 0.42, 0.72, 3.9); p.ink('iron'); p.tube([[doorX + ww * 0.5 + 0.42, 2.6, 0], [doorX + ww * 0.5 + 0.42, 2.6, 0.42]], 0.02, 4); k.spill(doorX, ww * 0.9, 2.6) }
    const ox = doorX > 0 ? -a * 0.45 : a * 0.45
    if (w > 3.6) k.window(ox, 0.85, 1.0, 1.15, { kind: 'round', frame: trim, pane: pane(), bars: 'grid', shutters: r.chance(0.4) ? acc : null })
  }
  if (style === 'dome') {
    p.ink(wall, PAT.brick, second); p.box(-a, -foot, deep, a, h, 0, { tx: 0.12, tz: 0.08 })
    p.ink(trim); p.box(-a, h - 0.02, deep, a, h + 0.18, 0.12)
    const R = Math.min(1.5, w * 0.36), dx = r.pick([-1, 1]) * w * 0.08
    p.ink(wall); p.group(() => { p.move(dx, h + 0.1, -1.45); p.lathe([[R, 0], [R, 0.62], [R + 0.1, 0.66], [R + 0.1, 0.76], [R * 0.96, 0.8]], 18) })
    for (const an of [-0.7, 0, 0.7]) p.group(() => { p.move(dx, h + 0.22, -1.45); p.ry(an); p.move(0, 0, R + 0.005); p.ink('pane', PAT.pane); p.poly(opening(0.24, 0.42, 'round'), 0.012, [], (x, y) => [x, y]) })
    k.dome(dx, h + 0.86, -1.45, R * 0.97, R * 1.25, { mat: roof === 'brick' ? 'coral' : roof, seg: 18, point: 0.62, bulge: 0.03 }); k.finial(dx, h + 0.8 + R * 1.25, -1.45, 0.55, trim)
    if (rich) { p.ink('wood'); for (let i = 0; i < Math.floor(w / 0.75); i++) p.group(() => { p.move(-a + 0.45 + i * 0.75, h - 0.42, 0); p.rx(Math.PI / 2); p.lathe([[0.07, -0.05], [0.07, 0.3], [0, 0.3]], 6) }) }
    ground(r.pick([-1, 1]) * w * 0.22); if (h > 4.4) windows(2.7, h - 0.5, w > 4.4 ? 2 : 1, 0.72, 1.05, 'round')
  } else if (style === 'tiled') {
    p.ink(wall, r.chance(0.45) ? PAT.azulejo : PAT.brick, second); p.box(-a, -foot, deep, a, h, 0)
    p.ink(trim); p.box(-a - 0.08, h - 0.22, deep, a + 0.08, h, 0.14); for (const s of [-1, 1]) p.box(s * (a - 0.13) - 0.13, 0, -0.02, s * (a - 0.13) + 0.13, h - 0.2, 0.05, { skip: 'btu' })
    k.roof(-a, a, h + 0.1, 0, r.range(1.1, 1.6), 1.9, { mat: roof, tail: 0.42, sag: r.range(0.05, 0.2) })
    if (rich && r.chance(0.75)) k.chimney(r.pick([-1, 1]) * w * 0.28, h + 1.0, -0.9, 0.95, 0.46, { smoke: r.chance(0.5) ? 0.7 : 0 })
    if (rich && w > 4.2 && r.chance(0.6)) p.group(() => { // dormer
      const dx = r.range(-0.15, 0.15) * w
      p.move(dx, h + 0.42, -0.32); p.ink(wall); p.slab([[-0.52, -0.2], [0.52, -0.2], [0.52, 0.72], [0, 1.16], [-0.52, 0.72]], -1.0, 0); p.ink(roof); p.slab([[-0.68, 0.6], [-0.62, 0.72], [0, 1.24], [0.62, 0.72], [0.68, 0.6], [0.72, 0.74], [0, 1.42], [-0.72, 0.74]], -1.1, 0.16)
      k.window(0, 0.0, 0.52, 0.66, { kind: 'round', frame: trim, sill: null, thick: 0.07 })
    })
    ground(r.pick([-1, 1]) * w * 0.24); if (h > 3.8) windows(2.65, h - 0.3, w > 5 ? 3 : 2, 0.7, 1.25, 'flat')
  } else if (style === 'screen') {
    p.ink(wall, PAT.band, second); p.box(-a, -foot, deep, a, h, 0)
    k.crown(-a, a, h, -0.24, 0.02, wall, { step: true, w: 0.42, h: 0.48, gap: 0.16 })
    // the closed wooden bay, on brackets
    const bw = Math.min(2.1, w * 0.46), bx = r.pick([-1, 1]) * w * 0.12, by = Math.min(h - 2.6, 2.95), bh = Math.min(2.1, h - by - 0.5)
    p.group(() => {
      p.move(bx, by, 0)
      p.ink('wood', PAT.lattice); p.box(-bw / 2, 0, 0, bw / 2, bh, 0.82, { skip: 'bt' })
      p.ink('wood'); for (const y of [0, bh * 0.36, bh - 0.12]) p.box(-bw / 2 - 0.05, y, 0, bw / 2 + 0.05, y + 0.13, 0.88)
      for (let i = 0; i <= 3; i++) { const x = -bw / 2 + (bw * i) / 3; p.box(x - 0.04, 0, 0.8, x + 0.04, bh, 0.88, { skip: 'btu' }) }
      p.ink(roof); p.slab(bez([-bw / 2 - 0.2, bh], [-bw / 4, bh + 0.62], [bw / 4, bh + 0.62], [bw / 2 + 0.2, bh], 10), 0, 1.0)
      p.ink('pane', PAT.flat); for (let i = 0; i < 3; i++) p.poly(opening(bw / 3 - 0.2, bh * 0.36, 'round').map(([x, y]) => [x - bw / 3 + (i * bw) / 3, y + bh * 0.46] as V2), 0.835)
      p.ink('wood'); for (const s of [-1, 1]) p.group(() => { p.move(s * bw * 0.38, 0, 0); p.ry(-Math.PI / 2); p.slab(join([[0, 0], [0.8, 0]], qbez([0.8, 0], [0.15, -0.12], [0, -0.75], 6)), -0.07, 0.07, { back: true }) })
      k.lamp(0, bh * 0.4, 1.4, 3.2, 0)
    })
    ground(-Math.sign(bx) * w * 0.26)
    if (h > 5.4) k.window(-Math.sign(bx) * w * 0.3, 3.1, 0.62, 1.3, { kind: 'point', bars: 'lattice', frame: trim })
    if (h > 6.6) windows(by + bh + 0.6, h - 0.2, 2, 0.62, 0.95, 'point', false)
  } else if (style === 'gable') {
    const t = h - 1.6
    const g = join([[-a, -foot], [a, -foot], [a, t]], qbez([a, t], [a * 0.92, t + 0.7], [a * 0.42, t + 0.95], 5), qbez([a * 0.42, t + 0.95], [a * 0.36, t + 1.75], [0, t + 2.05], 5), qbez([0, t + 2.05], [-a * 0.36, t + 1.75], [-a * 0.42, t + 0.95], 5), qbez([-a * 0.42, t + 0.95], [-a * 0.92, t + 0.7], [-a, t], 5))
    p.ink(wall, PAT.brick, second); p.slab(g, deep, 0, { smooth: 0.7, side: [roof] })
    const lip = g.filter(([, y]) => y >= t - 0.001)
    p.ink(trim); p.slab([...lip.map(([x, y]) => [x * 1.05, y + 0.1] as V2), ...lip.slice().reverse().map(([x, y]) => [x * 0.98, y - 0.1] as V2)], -0.5, 0.14, { smooth: 0.7 })
    p.group(() => { p.move(0, t + 0.72, 0); p.ink(trim); p.slab(arc(0, 0, 0.44, 0, Math.PI * 2, 18), 0, 0.09, { holes: [arc(0, 0, 0.32, 0, Math.PI * 2, 16)] }); p.ink(pane(), PAT.pane); p.poly(arc(0, 0, 0.32, 0, Math.PI * 2, 16), 0.015, [], (x, y) => [x, y + 0.4]); p.ink(trim); p.box(-0.025, -0.32, 0.02, 0.025, 0.32, 0.05); p.box(-0.32, -0.025, 0.02, 0.32, 0.025, 0.05) })
    if (rich) { p.ink('wood'); p.box(-0.08, t + 1.36, -0.3, 0.08, t + 1.52, 0.95); p.ink('iron'); p.tube([[0, t + 1.36, 0.85], [0, t - 0.3, 0.85]], 0.014, 4); p.group(() => { p.move(0, t - 0.55, 0.85); p.ry(0.3); k.crate(0, 0, 0.5, -0.2, 0.2) }) }
    ground(r.pick([-1, 1]) * w * 0.24); if (t > 3.6) windows(2.65, t + 0.1, 2, 0.72, 1.2, 'round')
  } else if (style === 'arch') {
    // a house standing on an arch, with dark stairs climbing through it
    const aw = Math.min(2.4, w * 0.58), ah = Math.min(3.0, h - 2.2)
    const hole = opening(aw, ah, 'point')
    p.ink(wall, PAT.brick, second)
    p.slab(join([[-a, -foot], [-aw / 2, -foot]], [[-aw / 2, 0]], hole.slice(2).reverse(), [[aw / 2, 0], [aw / 2, -foot], [a, -foot], [a, h], [-a, h]]), -0.62, 0, { smooth: 0.7 })
    p.box(-a, -foot, deep, -aw / 2 - 0.3, h, -0.4, { skip: 'f' }); p.box(aw / 2 + 0.3, -foot, deep, a, h, -0.4, { skip: 'f' })
    p.ink(trim); p.slab([...opening(aw + 0.42, ah + 0.24, 'point').slice(1), ...hole.slice(1).reverse()], -0.02, 0.09)
    p.ink('paneDark'); p.box(-aw / 2 - 0.2, -0.2, deep - 1.2, aw / 2 + 0.2, ah + 0.6, deep - 1.1, { skip: '' })
    for (let i = 0; i < 9; i++) { p.ink('stone'); p.box(-aw / 2 - 0.1, i * 0.2 - 0.2, -0.75 - i * 0.32 - 0.4, aw / 2 + 0.1, i * 0.2 + 0.02, -0.65 - i * 0.32) }
    if (rich) k.lantern(0, ah - 0.25, -0.5, 0.85, 3.8)
    p.ink(trim); p.box(-a - 0.06, h, deep, a + 0.06, h + 0.18, 0.1)
    if (r.chance(0.5)) k.crown(-a, a, h + 0.18, -0.22, 0.02, wall); else k.roof(-a, a, h + 0.25, 0, 1.0, 1.6, { mat: roof, tail: 0.36 })
    windows(ah + 0.55, h + 0.1, w > 4 ? 2 : 1, 0.7, 0.95, 'round')
  } else if (style === 'tower') {
    const R = Math.min(1.55, w * 0.42)
    p.group(() => {
      p.move(0, 0, -R * 0.8)
      p.ink(wall, PAT.brick, second); p.lathe([[R * 1.08, -foot], [R * 0.94, h]], 20)
      p.ink(trim); p.lathe([[R * 0.94, h - 0.3], [R * 1.26, h], [R * 1.26, h + 0.16], [R * 0.7, h + 0.2]], 20)
      p.ink(roof, PAT.tile, roof === 'brick' ? 'coral' : 'rose'); p.lathe([[R * 1.24, h + 0.12], [R * 0.86, h + 0.7], [R * 0.42, h + 1.7], [0.04, h + 2.9]], 20, { soft: 0.3 })
      k.finial(0, h + 2.85, 0, 0.6, 'mustard')
      for (let y = 1.0; y < h - 1; y += 1.9) for (const an of y < 2 ? [0.62] : [-0.5, 0.5]) p.group(() => { p.ry(an + r.range(-0.1, 0.1)); p.move(0, y, R * (1.075 - 0.14 * (y / h)) - 0.02); k.window(0, 0, 0.5, 0.95, { kind: 'round', frame: trim, pane: pane(), bars: 'cross', thick: 0.07 }) })
    })
    k.door(-0.05, 0.02, 0.9, 1.9, { z: R * 0.24, frame: trim, leaf: acc, steps: 1 })
    if (rich) k.lantern(0.85, 2.5, R * 0.5, 0.75, 3.9)
  } else if (style === 'shop') {
    p.ink(wall, PAT.brick, second); p.box(-a, -foot, deep, a, h, 0, { tx: 0.05 })
    p.ink(trim); p.box(-a - 0.06, h, deep, a + 0.06, h + 0.2, 0.12)
    const door = a - 0.75
    p.ink(trim); p.slab(rect(-a + 0.3, 0.55, door - 0.75, 2.05), 0, 0.1, { holes: [rect(-a + 0.44, 0.68, door - 0.89, 1.93)] })
    p.ink('pane', PAT.pane); p.poly(rect(-a + 0.44, 0.68, door - 0.89, 1.93), 0.02, [], (x, y) => [x * 0.4, (y - 0.6) / 1.4])
    p.ink('wood'); p.box(-a + 0.44, 1.18, 0.02, door - 0.89, 1.24, 0.1); for (let i = 0; i < 4; i++) k.leaves(-a + 0.8 + i * 0.5, 1.4, 0.08, 0.1, 0.12, r.pick(['bloom', 'mustard', 'coral']), 1)
    k.door(door, 0.02, 0.95, 1.95, { frame: trim, leaf: acc, fan: true })
    k.awning(-0.25, Math.min(2.85, h - 0.15), w - 0.7, { a: acc, b: 'bone', out: 1.3, drop: 0.66, bounce: false }) // far behind the street, nobody stands on this one
    k.lamp(-0.3, 1.9, 1.2, 4.6, 0); k.spill(-0.6, w * 0.4, 2.8)
    if (h > 4.4) windows(3.0, h, 2, 0.75, 0.95, 'round'); else if (rich) { // a roof garden
      p.ink('wood'); for (const x of [-a + 0.3, 0, a - 0.3]) p.tube([[x, h, -0.3], [x, h + 1.7, -0.3]], 0.05, 5); p.box(-a + 0.1, h + 1.65, -0.4, a - 0.1, h + 1.76, -0.28, { skip: '' }); p.box(-a + 0.1, h + 1.65, -1.6, a - 0.1, h + 1.76, -1.48, { skip: '' })
      k.leaves(0, h + 1.72, -0.8, a * 0.85, 0.32, 'bloom', 9); k.pot(-a * 0.5, -0.3, 0.7, null, h + 0.2); k.pot(a * 0.4, -0.3, 0.6, 'bloom', h + 0.2)
    }
  } else if (style === 'vault') {
    p.ink(wall, PAT.brick, second); p.box(-a, -foot, deep, a, h - 0.5, 0)
    for (const s of [-1, 1]) { const c0 = s * a * 0.5, R = a * 0.52; p.ink(roof === 'brick' ? 'coral' : roof); p.slab(join([[c0 - R, h - 0.55]], arc(c0, h - 0.5, R, Math.PI, 0, 14, R * 0.82), [[c0 + R, h - 0.55]]), deep, 0.1, { smooth: 0.7 }); p.ink(trim); p.poly(join([[c0 - R * 0.78, h - 0.4]], arc(c0, h - 0.42, R * 0.78, Math.PI, 0, 12, R * 0.62), [[c0 + R * 0.78, h - 0.4]]), 0.115); p.ink(pane(), PAT.pane); p.poly(join([[c0 - R * 0.6, h - 0.32]], arc(c0, h - 0.34, R * 0.6, Math.PI, 0, 12, R * 0.48), [[c0 + R * 0.6, h - 0.32]]), 0.125, [], (x, y) => [x, (y - h + 0.4) * 1.6]) }
    p.ink(trim); p.box(-a - 0.05, h - 0.72, -0.1, a + 0.05, h - 0.52, 0.14)
    ground(0); if (h > 4.8) windows(2.65, h - 0.9, 2, 0.72, 1.15, 'round')
  } else {
    p.ink(wall, PAT.brick, second); p.box(-a, -foot, deep, a, h, 0, { tx: 0.06 })
    p.ink(trim); p.box(-a - 0.04, h, deep, a + 0.04, h + 0.14, 0.08)
    if (rich) { const y = h + 0.1; p.ink('wood'); for (const x of [-a + 0.25, a - 0.25]) p.tube([[x, y, -0.7], [x, y + 1.75, -0.7]], 0.045, 5); k.laundry([-a + 0.25, y + 1.62, -0.7], [a - 0.25, y + 1.62, -0.7], 0.16, 1.2) }
    ground(r.pick([-1, 1]) * w * 0.22); if (h > 4.3) windows(2.7, h - 0.1, 2, 0.7, 1.05, 'round')
  }
  if (rich) k.wear(-a + 0.3, 0.8, a - 0.3, h - 0.6, 2)
}

export function balcony(k: Kit, x: number, y: number, w: number, d: number) {
  const p = k.p
  p.ink('bone'); p.box(x - w / 2, y - 0.12, 0, x + w / 2, y, d)
  p.ink('iron')
  const n = Math.round(w / 0.17)
  for (let i = 0; i <= n; i++) { const xx = x - w / 2 + 0.03 + ((w - 0.06) * i) / n; p.box(xx - 0.013, y, d - 0.05, xx + 0.013, y + 0.8, d - 0.024, { skip: 'btu' }) }
  for (const s of [-1, 1]) p.box(x + (s * w) / 2 - 0.025, y + 0.76, 0, x + (s * w) / 2 + 0.025, y + 0.82, d, { skip: 'b' })
  p.box(x - w / 2, y + 0.76, d - 0.06, x + w / 2, y + 0.82, d, { skip: '' })
  if (k.r.chance(0.5)) k.leaves(x + k.r.range(-0.2, 0.2), y + 0.16, d - 0.18, w * 0.26, 0.2, 'bloom', 4)
}
