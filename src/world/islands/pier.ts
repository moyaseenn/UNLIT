/**
 * The pier at the foot of Saltwick, where every game begins: a landing, a market
 * whose awnings throw you up, the long roof of the net house, a bandstand with a
 * drum for a roof, and the lift that shows you the whole town. It teaches running
 * and jumping by being nice to run and jump on.
 */
import type { OwnerLook } from '../../content/town'
import type { Extra, SetPiece } from '../island'
import type { Kit } from '../kit'
import { PAT } from '../palette'
import { arc, join, Pen, qbez, rng, type V2, type V3 } from '../pen'
import { FACADE, strip, TAU } from '../strip'

const mix = (a: number, b: number, t: number): number => a + (b - a) * t

const who = (build: OwnerLook['build'], head: OwnerLook['head'], extra?: OwnerLook['extra']): OwnerLook => (extra ? { build, head, extra } : { build, head })
let seed = 200
const some = (look: OwnerLook, at: V3, pose: Extra['pose'], more: Partial<Extra> = {}): Extra => ({ look, at, pose, dark: 'cold', seed: seed++, ...more })

/** Heaps of things to sell, on a slanted board. In front of whoever sells them there's none, so you see who it is. */
function goods(k: Kit, x: number, w: number, y: number, z: number, what: 'fish' | 'fruit' | 'flowers' | 'lamps', seller = Infinity): void {
  const p = k.p, n = Math.floor(w / 0.62)
  for (let i = 0; i < n; i++) {
    const cx = x - w / 2 + (i + 0.5) * (w / n), hw = (w / n) * 0.45
    if (Math.abs(cx - seller) < 0.2) continue
    if (what === 'flowers') { p.ink('iron'); p.group(() => { p.move(cx, y, z); p.lathe([[0.13, 0], [0.18, 0.34]], 10) }); k.leaves(cx, y + 0.5, z, 0.3, 0.3, i % 2 ? 'bloom' : 'mustard', 5); continue }
    if (what === 'lamps') { k.paper(cx, y + 0.39, z, 0.17, ['mustard', 'coral', 'mint'][i % 3]!, 0); continue } // they stand on the counter
    p.ink('wood', PAT.plankH, 'mustard'); p.group(() => { p.move(cx, y, z); p.rx(0.42); p.box(-hw, 0, -0.32, hw, 0.13, 0.32) })
    for (let j = 0; j < 8; j++) {
      const a = (j % 4 - 1.5) * hw * 0.48, b = j < 4 ? -0.12 : 0.14
      if (what === 'fruit') { p.ink(['coral', 'mustard', 'leaf', 'bloom'][i % 4]!); p.ball(cx + a, y + 0.19 - b * 0.42 + (j % 2) * 0.02, z + b, 0.088, { seg: 8, rings: 6 }) }
      else p.group(() => { p.move(cx + a, y + 0.17 - b * 0.42, z + b); p.rx(0.42); p.ink(['silver', 'teal', 'mint'][i % 3]!); p.scale(0.42, 0.42, 1.5); p.ball(0, 0, 0, 0.1, { seg: 8, rings: 5 }); p.poly([[-0.09, -0.12], [0.09, -0.12], [0, 0]], -0.1) })
    }
  }
}
/** A stall with its counter, and the awning everybody bounces on. Four posts, a rail along each side under the cloth, and a pole across from rail to rail: the lamp hangs from that one. */
function stall(k: Kit, x: number, w: number, y: number, a: string, b: string, what: Parameters<typeof goods>[5], seller?: number): void {
  const p = k.p, side = w / 2 - 0.12
  p.ink('wood'); for (const q of [-1, 1]) { p.box(x + q * side - 0.05, 0, 0.02, x + q * side + 0.05, y, 0.12); p.box(x + q * side - 0.045, 0, 1.1, x + q * side + 0.045, y - 0.33, 1.19) } // the front ones stand at the counter and hold the rail, the awning reaches out over them, so whoever walks by has no post in front of their face
  p.ink('wood'); for (const q of [-1, 1]) p.tube([[x + q * side, y - 0.06, 0.02], [x + q * side, y - 0.32, 1.15], [x + q * side, y - 0.59, 2.03]], 0.034, 5)
  p.ink('wood'); p.tube([[x - side - 0.16, y - 0.34, 1.15], [x + side + 0.16, y - 0.34, 1.15]], 0.036, 6)
  p.ink(b, PAT.plankV, a); p.box(x - w / 2 + 0.18, 0, 0.32, x + w / 2 - 0.18, 0.74, 0.95); p.ink('bone'); p.box(x - w / 2 + 0.1, 0.74, 0.26, x + w / 2 - 0.1, 0.82, 1.02)
  goods(k, x, w - 0.5, 0.82, 0.66, what, seller)
  k.awning(x, y, w, { out: 2.05, drop: 0.55, a, b, z: 0, bounce: true, stays: false })
  k.lantern(x + w * 0.31, y - 0.68, 1.15, 0.52, 3.4, { from: y - 0.35 })
}
/** Low wall, high enough to hide the feet of the town behind. */
function backWall(k: Kit, x0: number, x1: number, h = 1.5): void {
  const p = k.p; p.ink('stone', PAT.ashlar, 'rose'); p.box(x0, -1, -0.9, x1, h, -0.45); p.ink('bone'); p.box(x0 - 0.04, h, -0.96, x1 + 0.04, h + 0.13, -0.38)
}
const striped = (k: Kit, x: number, y0: number, y1: number, z: number, a: string, b: string): void => {
  const p = k.p, n = Math.round((y1 - y0) / 0.42); for (let i = 0; i < n; i++) { p.ink(i % 2 ? a : b); p.group(() => { p.move(x, 0, z); p.lathe([[0.1, y0 + ((y1 - y0) * i) / n], [0.1, y0 + ((y1 - y0) * (i + 1)) / n]], 9) }) }
  k.finial(x, y1, z, 0.7)
}

/** A spot of the next place along the street, in this one's metres. Its poles are there to be tied to. */
const next = (k: Kit, x: number, y: number, z: number): V3 => { const l = strip().lots[k.p.zone + 1]!; return k.p.here(new Pen(k.p.sink).at(l.s, FACADE, l.y).world(x, y, z)) }
/** A mooring post: one long pole driven into the harbour, two short piles leaning on it, and iron bands round all three. y is its flat top. */
function mooring(k: Kit, x: number, y: number, z: number): void {
  const p = k.p, foot = -strip().lots[p.zone]!.y - 1.6
  p.ink('wood', PAT.plankV, 'brick'); p.group(() => { p.move(x, 0, z); p.lathe([[0.19, foot], [0.15, -0.4], [0.115, y]], 10) })
  for (const [q, top] of [[-1, -0.35], [1, -0.75]] as const) { p.ink('wood', PAT.plankV, 'brick'); p.tube([[x + q * 0.62, foot, z + 0.1], [x + q * 0.24, top, z + 0.02]], t => 0.16 - 0.03 * t, 8); p.ink('bone'); p.group(() => { p.move(x + q * 0.24, top, z + 0.02); p.lathe([[0.14, -0.02], [0.14, 0.05], [0, 0.09]], 8) }) }
  p.ink('iron'); for (const h of [-1.0, -1.7]) p.group(() => { p.move(x, h, z + 0.02); p.scale(1, 1, 0.66); p.lathe([[0.45 + (-1 - h) * 0.1, -0.05], [0.47 + (-1 - h) * 0.1, 0.05]], 12) })
  p.ink('bone'); p.group(() => { p.move(x, y, z); p.lathe([[0.15, -0.1], [0.16, 0.02], [0.1, 0.05], [0, 0.06]], 10) })
}
/** The line from the lookout to the lift. Whoever rides it hangs from it in the lane z, and it sags as much as they do. */
const SLIDE = { from: [6.3, 9.5] as V2, to: [22.0, 6.9] as V2, z: 0.9, sag: 0.7 }
/** A post with an arm that carries the line over that lane. */
const gallows = (k: Kit, x: number, y0: number, y: number, a: string, b: string): V3 => {
  const p = k.p, z = 0.34; striped(k, x, y0, y + 0.3, z, a, b)
  p.ink('iron'); p.tube([[x, y, z], [x, y, SLIDE.z + 0.06]], 0.035, 6); p.tube([[x, y - 0.5, z + 0.09], [x, y - 0.03, SLIDE.z - 0.08]], 0.026, 5); p.ball(x, y, SLIDE.z + 0.06, 0.055, { seg: 8, rings: 5 })
  return [x, y, SLIDE.z]
}


const landing: SetPiece = {
  draw(k) {
    const p = k.p
    backWall(k, -6.4, 6.4)
    // the town says its name
    striped(k, -5.2, 0, 6.9, -0.2, 'coral', 'bone'); striped(k, 1.5, 0, 6.9, -0.2, 'coral', 'bone')
    k.board(-1.85, 5.35, -0.16, 'Saltwick', 1.32, { w: 6.1, frame: 'mustard', back: 'board', mat: 'cream', crest: 'round', poles: [-5.2, 1.5, 0.1] })
    for (const [pole, x] of [[-5.2, -4.4], [1.5, 0.7]] as const) { const [hx, hy, hz] = k.bracket([pole, 4.95, -0.2], [x, 4.95, -0.2], { pole: 0.1 }); k.lantern(hx, 4.5, hz, 0.75, 4.6, { from: hy }) }
    k.pennants(k.tie([1.5, 6.72, -0.2]), k.tie(next(k, -6.2, 5.4, -0.3)), 0.7, 11, ['coral', 'mustard', 'mint', 'bone'])
    mooring(k, -8.6, 6.55, -0.2)
    k.garland(k.tie([-5.2, 6.72, -0.2]), k.tie([-8.6, 6.2, -0.2], 0.118), 0.5, 5)
    stall(k, -1.9, 3.5, 2.45, 'teal', 'bone', 'fish', -2.27)
    // up you go
    k.crate(2.75, 0.95, 1.05); k.crate(3.95, 0.95, 1.05); k.crate(3.98, 0.93, 1.02, 0.86, 0.06, 'copper'); k.crate(4.0, 0.1, 1.0, 0, 0.2); k.barrel(5.3, 0.6, 1.25); k.barrel(5.75, 1.15, 0.95)
    // an anchor taller than most people
    p.group(() => { p.move(-5.0, 0.95, 0.35); p.rz(0.24); p.ink('iron'); p.tube([[0, -0.75, 0], [0, 1.0, 0]], 0.075, 7); p.tube(arc(0, 0.1, 0.82, Math.PI * 1.12, Math.PI * 1.88, 14).map(([x, y]) => [x, y, 0] as V3), 0.07, 7); p.group(() => { p.move(0, 1.13, 0); p.ring(0.14, 0.04, 14, 5) }); p.ink('wood'); p.tube([[-0.42, 0.78, 0], [0.42, 0.78, 0]], 0.055, 6) })
    p.ink('sand').like('rope'); for (let i = 0; i < 3; i++) p.group(() => { p.move(0.95, 0.05 + i * 0.09, 0.7); p.rx(Math.PI / 2); p.ring(0.3 - i * 0.03, 0.05, 18, 5) })
  },
  ledges: [{ x0: 2.22, x1: 4.48, y: 0.87 }, { x0: 3.46, x1: 4.5, y: 1.71 }],
  people: [ // behind the counter nobody sees feet, so the tall one stands lower and the small ones on a box
    some(who('broad', 'cap', 'apron'), [-2.27, -0.17, 0.12], 'talk', { face: 0.25 }), some(who('child', 'short'), [0.28, 0, 0.9], 'wave', { face: -0.3 }), some(who('old', 'bun', 'cane'), [1.85, 0, 0.75], 'idle', { face: -0.6 }),
    some(who('tall', 'hat', 'bag'), [4.72, 0, 0.8], 'lean', { face: -0.3 }), some(who('small', 'headscarf', 'bird'), [-4.25, 0, 0.95], 'wave', { face: 0.4 }),
  ],
  gulls: [[-3.5, 7.56, -0.15], [-1.0, 7.77, -0.15], [0.1, 7.46, -0.15]],
}

const market: SetPiece = {
  draw(k) {
    const p = k.p
    backWall(k, -6.4, 6.4, 1.7)
    stall(k, -4.1, 3.3, 2.6, 'coral', 'bone', 'fruit', -4.45); stall(k, -0.35, 3.3, 3.0, 'mustard', 'bone', 'flowers', -0.7); stall(k, 3.5, 3.4, 3.45, 'plum', 'rose', 'lamps')
    // paper lanterns over all of it
    for (const x of [-6.2, 6.0]) striped(k, x, 0, 7.6, -0.3, 'teal', 'bone')
    const rope = k.rope(k.tie([-6.2, 7.4, -0.3]), k.tie([6.0, 7.4, -0.3]), 0.9)
    for (let i = 1; i < 9; i++) { const [x, y, z] = rope(i / 9); k.paper(x, y, z, 0.24 + (i % 3) * 0.05, ['coral', 'mustard', 'mint', 'rose'][i % 4]!, i % 2 ? 4.2 : 0, 0.3 + ((i * 5) % 4) * 0.06) }
    k.pot(-6.0, 1.0, 1.1, 'bloom'); k.barrel(1.55, 0.7, 1); p.ink('wood', PAT.lattice, 'mustard').like('weave'); p.group(() => { p.move(5.75, 0, 1.2); p.lathe([[0.26, 0], [0.36, 0.42]], 12) }); for (let i = 0; i < 6; i++) { p.ink('coral'); p.ball(5.75 + Math.sin(i) * 0.17, 0.46 + (i % 2) * 0.08, 1.2 + Math.cos(i * 1.7) * 0.16, 0.11, { seg: 8, rings: 6 }) }
  },
  people: [
    some(who('round', 'hat', 'moustache'), [-4.45, 0.12, 0.1], 'beckon', { face: 0.3 }), some(who('small', 'bun', 'apron'), [-0.7, 0.22, 0.1], 'work', { face: 0 }), some(who('tall', 'turban', 'beard'), [2.9, 0, 0.1], 'talk', { face: 0.3 }),
    some(who('child', 'braid'), [0.75, 0, 1.24], 'dance', { face: 0.3 }), some(who('broad', 'curls'), [-3.3, 0, 1.25], 'carry', { holds: 'basket', face: 0.5 }), some(who('old', 'headscarf', 'shawl'), [4.7, 0, 1.24], 'talk', { face: -0.9 }), some(who('small', 'hat', 'glasses'), [3.75, 0, 1.24], 'think', { face: 0.8 }),
  ],
}

/** One leaf of a great door: boards side by side, a batten at the top and at the bottom, a brace that runs up from the lower hinge (that way it carries the free side), straps of iron and a ring to pull. side: where its hinges are. */
const greatDoor = (k: Kit, x: number, w: number, h: number, side: 1 | -1): void => {
  const p = k.p, r = k.r, n = 5, b = w / n, a = x - w / 2, e = x + w / 2, hinge = side < 0 ? a : e, free = side < 0 ? e : a, lo = 0.42, hi = h - 0.5
  for (let i = 0; i < n; i++) { p.ink('coral', PAT.plankV); p.box(a + i * b + 0.008, 0.03 + r.range(0, 0.035), 0, a + (i + 1) * b - 0.008, h - r.range(0, 0.05), 0.07 + r.range(0, 0.012)) }
  p.ink('wood'); p.slab(side < 0 ? [[hinge + 0.06, lo + 0.1], [hinge + 0.3, lo + 0.1], [free - 0.06, hi - 0.1], [free - 0.3, hi - 0.1]] : [[free + 0.06, hi - 0.1], [hinge - 0.3, lo + 0.1], [hinge - 0.06, lo + 0.1], [free + 0.3, hi - 0.1]], 0.07, 0.13)
  for (const y of [lo, hi]) { p.ink('wood'); p.box(a + 0.03, y - 0.12, 0.07, e - 0.03, y + 0.12, 0.15) }
  for (const y of [lo, hi]) { p.ink('iron'); p.box(Math.min(hinge, hinge - side * 0.78), y - 0.045, 0.15, Math.max(hinge, hinge - side * 0.78), y + 0.045, 0.172); for (const q of [0.14, 0.4, 0.66]) p.ball(hinge - side * q, y, 0.175, 0.03, { seg: 7, rings: 4 }) }
  p.ink('iron'); p.ball(free + side * 0.15, 1.42, 0.08, 0.05, { seg: 8, rings: 5 }); p.group(() => { p.move(free + side * 0.15, 1.31, 0.13); p.ring(0.1, 0.02, 14, 5) })
}
/** A boat on blocks that somebody is still building: planks that lie over each other like shingles, the lower three painted already, and above them the ribs where the next plank will go. */
const hull = (k: Kit, x: number, y: number, z: number): void => {
  const p = k.p, N = 12, S = 5, left = (t: number) => mix(-1.02, -1.42, t ** 0.8), right = (t: number) => mix(0.98, 1.56, t ** 0.6), line = (t: number, u: number): [number, number] => { const q = mix(left(t), right(t), u); return [q, t * (0.8 + 0.1 * q * q + 0.05 * q)] }
  p.group(() => {
    p.move(x, y, z)
    p.ink('wood'); for (const q of [-0.75, 0.6]) { p.box(q - 0.2, -0.5, 0.02, q + 0.2, -0.24, 0.5); p.box(q - 0.15, -0.25, 0.06, q + 0.15, 0.02, 0.46) }
    p.ink('wood'); for (let i = 0; i < 8; i++) { const u = 0.1 + i * 0.115, a = line(0.45, u), b = line(1.12, u); p.tube([[a[0], a[1], 0.3], [b[0], b[1], 0.4]], 0.035, 5) }
    p.ink('wood'); p.tube([[1.0, -0.05, 0.26], [1.3, 0.35, 0.3], [1.56, 0.96, 0.34], [1.62, 1.2, 0.34]], 0.06, 6); p.tube([[-1.02, -0.05, 0.26], [-1.24, 0.5, 0.3], [-1.44, 1.0, 0.34]], 0.055, 6); p.box(-1.05, -0.09, 0.16, 1.03, 0.03, 0.34)
    for (let i = 0; i < S - 1; i++) { const a = i / S, b = (i + 1.18) / S, low = Array.from({ length: N + 1 }, (_, j) => line(a, j / N)), top = Array.from({ length: N + 1 }, (_, j) => line(b, j / N)).reverse(); p.ink(i < 3 ? 'coral' : 'wood', PAT.plankH).like('plank'); p.slab([...low, ...top], 0.1, 0.36 + i * 0.045) }
    for (const [q, u] of [[-0.62, 0.3], [0.38, 0.62]] as const) { const t = line(0.72, u); p.ink('wood'); p.tube([[q, -0.5, 1.02], [t[0], t[1], 0.56]], 0.05, 6) } // two shores hold it upright
  })
}
const nets: SetPiece = {
  draw(k) {
    const p = k.p, W = 6.9
    if (p.repaint) { // painted: the open door leads into a real room of boards, with a lamp over the boat
      p.ink('teal', PAT.plankV, 'mint'); let id = p.id; for (const [x0, y0, x1] of [[-W, 0, -4.3], [-0.5, 0, W], [-4.3, 2.95, -0.5]] as const) { p.id = id; p.box(x0, y0, -3.4, x1, 4.35, 0) }
      p.ink('stone', PAT.ashlar, 'rose'); id = p.id; for (const [x0, x1] of [[-W - 0.06, -4.3], [-0.5, W + 0.06]] as const) { p.id = id; p.box(x0, 0, -3.4, x1, 0.5, 0.08) }
      p.ink('wood', PAT.plankV); p.box(-4.3, 0, -2.4, -0.5, 2.95, -2.3); p.ink('wood', PAT.plankH); p.box(-4.3, -0.02, -2.3, -0.5, 0.03, 0.04)
      p.ink('wood'); p.box(-4.2, 1.72, -2.3, -2.9, 1.78, -2.02); for (const [x, h, m] of [[-4.0, 0.24, 'mint'], [-3.72, 0.17, 'mustard'], [-3.4, 0.28, 'coral'], [-3.1, 0.2, 'bone']] as const) { p.ink(m); p.group(() => { p.move(x, 1.78, -2.14); p.lathe([[0.075, 0], [0.085, h * 0.7], [0.05, h]], 9) }) } // tins of paint on a shelf
      for (const [x, y] of [[-1.25, 1.95], [-0.95, 1.5]] as const) { p.ink('cloth'); p.group(() => { p.move(x, y, -2.24); p.rx(Math.PI / 2); p.ring(0.17, 0.035, 16, 5) }) } // coils of rope
      k.lantern(-2.4, 2.42, -1.0, 0.8, 5.2, { from: 2.95 })
    } else { p.ink('teal', PAT.plankV, 'mint'); p.box(-W, 0, -3.4, W, 4.35, 0); p.ink('stone', PAT.ashlar, 'rose'); p.box(-W - 0.06, 0, -3.4, W + 0.06, 0.5, 0.08) }
    // two great doors, one open on a boat that is being built
    k.window(-5.5, 1.35, 0.95, 1.5, { kind: 'round', frame: 'bone', bars: 'cross' })
    if (!p.repaint) { p.ink('ink', PAT.ink); p.box(-4.4, 0, -0.02, -0.4, 3.0, 0.02); p.ink('pool', PAT.flat); p.poly([[-4.2, 0], [-0.6, 0], [-0.6, 2.8], [-4.2, 2.8]], 0.03) }
    if (p.repaint) hull(k, -2.4, 0.5, -1.25)
    else p.group(() => { p.move(-2.4, 0.5, p.repaint ? -1.25 : 0.05); p.ink('coral', PAT.plankH, 'bone'); p.slab(join([[-1.5, 0.95]], qbez([-1.5, 0.95], [-1.1, 0.05], [0, 0], 8), qbez([0, 0], [1.1, 0.05], [1.5, 0.95], 8)), 0, p.repaint ? 0.62 : 0.16); p.ink('wood'); for (const x of [-1, -0.3, 0.4, 1.05]) p.box(x - 0.04, -0.5, p.repaint ? 0.62 : 0, x + 0.04, 1.25, p.repaint ? 0.7 : 0.1) })
    p.ink('bone'); for (const x of [-4.55, -0.4]) p.box(x, 0, 0, x + 0.16, 3.2, 0.2); p.box(-4.75, 3.06, 0, 0.0, 3.26, 0.24)
    if (p.repaint) { greatDoor(k, 1.0, 1.42, 2.7, -1); greatDoor(k, 2.5, 1.42, 2.7, 1); p.ink('bone'); for (const x of [0.12, 3.24]) p.box(x, 0, 0, x + 0.16, 2.76, 0.2); p.box(-0.02, 2.74, 0, 3.54, 2.95, 0.24) }
    else for (const x of [1.0, 2.5]) { p.ink('coral', PAT.plankV, 'mustard'); p.box(x - 0.7, 0, 0, x + 0.7, 2.7, 0.1); p.ink('ink', PAT.ink); p.stroke([[x - 0.62, 0.1], [x + 0.62, 2.6]], 0.07, 0.11); p.stroke([[x - 0.62, 2.6], [x + 0.62, 0.1]], 0.07, 0.11) }
    // and in front of them what they mend here: a net, thrown over a pole in deep folds to dry, with corks along its lower edge. It hangs right across both doors, so nobody takes them for a way in
    { const Z = 0.2, x0 = 0.35, x1 = 3.2, N = 40, TOP = 2.78, low = (u: number): number => 0.6 + 0.09 * Math.sin(u * 9 + 1) + 0.05 * Math.cos(u * 23), on = (u: number, v: number): V3 => [x0 + (x1 - x0) * u + 0.035 * Math.sin(u * 47), TOP - v * (TOP - low(u)), (0.17 + 0.085 * Math.cos(u * 47)) * (0.5 + 0.6 * v) + 0.04 + Z]
      p.ink('iron'); for (const x of [x0 - 0.02, x1 + 0.02]) { p.tube([[x, TOP + 0.02, 0], [x, TOP + 0.02, 0.24 + Z]], 0.03, 6); p.tube([[x, TOP - 0.26, 0], [x, TOP, 0.2 + Z]], 0.02, 5) } p.ink('wood'); p.tube([[x0 - 0.2, TOP + 0.04, 0.17 + Z], [x1 + 0.2, TOP + 0.04, 0.17 + Z]], 0.055, 8)
      p.ink('redDark').like('cloth'); const id = p.id; for (let i = 0; i < N; i++) { p.id = id; p.quad(on(i / N, 1), on((i + 1) / N, 1), on((i + 1) / N, 0), on(i / N, 0)) }
      p.ink('mustard'); const line = (u0: number, u1: number): void => { const pts: V3[] = []; for (let k = 0; k <= 9; k++) { const v = k / 9, u = u0 + (u1 - u0) * v; if (u < 0 || u > 1) continue; const q = on(u, v); pts.push([q[0], q[1], q[2] + 0.012]) } if (pts.length > 1) p.tube(pts, 0.009, 4) }
      for (let k = -7; k < 15; k++) { line(k / 14, (k + 7) / 14); line((k + 7) / 14, k / 14) }
      p.ink('mustard'); p.tube(Array.from({ length: 25 }, (_, i) => { const q = on(i / 24, 1); return [q[0], q[1], q[2] + 0.02] as V3 }), 0.022, 5); p.ink('bone'); for (let i = 0; i < 9; i++) { const q = on((i + 0.5) / 9, 1); p.group(() => { p.move(q[0], q[1], q[2] + 0.05); p.rz(1.5); p.lathe([[0.03, -0.09], [0.06, -0.06], [0.06, 0.06], [0.03, 0.09]], 9) }) } }
    k.window(4.6, 1.3, 1.1, 1.4, { kind: 'round', frame: 'bone', bars: 'grid' }); k.wallLamp(0.45, 2.7, 0, 0.8, 5); k.wallLamp(6.05, 2.7, 0, 0.8, 5, { side: 1 })
    k.board(1.75, 3.32, 0.12, 'Nets mended', 0.5, { w: 3.3, frame: 'mustard', back: 'board', mat: 'cream' })
    // the long roof: tiles, and a gutter plank wide enough to run on
    k.roof(-W, W, 4.35, 0.35, 1.7, 3.2, { mat: 'brick', over: 0.3, ridge: 'bone' })
    p.ink('wood'); p.box(-W - 0.4, 4.3, 0.18, W + 0.4, 4.46, 1.5); for (const x of [-6.5, -4.85, -3.2, -1.55, -0.2, 3.72, 5.1, 6.5]) p.box(x - 0.06, 3.7, 0.0, x + 0.06, 4.3, 0.75, { tz: 0.35 }) // none of them in front of the name
    // the lookout at the end of it
    p.ink('cream', PAT.brick, 'coral'); p.box(2.7, 4.5, -2.3, 6.3, 7.2, -0.12); k.window(4.5, 5.35, 1.0, 1.25, { z: -0.11, kind: 'round', bars: 'cross' }); p.ink('wood'); p.box(2.4, 7.2, -2.5, 6.6, 7.38, 1.4); for (const x of [2.7, 6.3]) p.box(x - 0.07, 6.4, -0.1, x + 0.07, 7.2, 0.9, { tz: 0.4 })
    for (const x of [2.55, 6.45]) { p.ink('wood'); p.box(x - 0.07, 7.38, -2.3, x + 0.07, 10.3, -2.16) } k.striped(2.3, 10.2, -2.6, 6.7, 10.36, -0.6)
    k.lantern(4.5, 9.78, -1.4, 0.9, 6, { from: 10.22 })
    p.ink('wood'); p.box(-6.66, 5.4, -2.06, -6.54, 6.8, -1.94); k.finial(-6.6, 6.8, -2, 0.5)
    k.pennants(k.tie([-6.6, 6.55, -2], 0.06, { square: true }), k.tie([2.55, 9.6, -2.23], 0.07, { square: true }), 0.9, 14, ['coral', 'mustard', 'mint', 'bone'])
    // the washing: once round the chimney, and on a hook in the lookout's wall
    k.chimney(-5.2, 5.4, -1.7, 1.6, 0.5, { smoke: 1, lean: 0 })
    k.tie([-5.2, 6.78, -1.7], 0.225, { square: true }); k.laundry([-4.97, 6.78, -1.5], k.eye([2.7, 6.93, -1.45], [-1, 0, 0]), 0.26, 0.9)
    // the way down to the lift: hook your lamp over it and go. It follows the street the way the rider does
    const slide = gallows(k, SLIDE.from[0], 7.38, SLIDE.from[1], 'mustard', 'plum'), l = strip().lots[p.zone]!
    p.along(l.s, FACADE); k.rope(slide, [SLIDE.to[0], SLIDE.to[1], SLIDE.z], SLIDE.sag, 0.022); p.at(l.s, FACADE, l.y)
  },
  ledges: [{ x0: -7.3, x1: 7.3, y: 4.46 }, { x0: 2.4, x1: 6.6, y: 7.38 }],
  lines: [{ from: SLIDE.from, to: SLIDE.to }],
  people: [some(who('old', 'cap', 'beard'), [4.7, 0, 0.9], 'work', { holds: 'net', face: 0.3 }), some(who('small', 'short', 'toolbelt'), [-4.1, 0, 0.7], 'work', { face: 0.9 }), some(who('tall', 'braid'), [0.4, 0, 0.95], 'walk', { stroll: 6, holds: 'basket' }), some(who('child', 'cap'), [5.9, 7.38, 0.5], 'wave', { face: 0.2 })],
  gulls: [[-5.9, 4.46, 0.9], [-4.7, 4.46, 0.7], [-2.6, 4.46, 1.0], [-1.2, 4.46, 0.8], [0.8, 4.46, 0.9], [1.7, 4.46, 0.7]],
}

/** how far back the middle of the bandstand is: its front edge ends behind the lane she runs in */
const BAND = -2.75
const band: SetPiece = {
  draw(k) {
    const p = k.p
    // it stands out over the water on a round bastion of its own, behind the lane: whoever runs past runs in front of it, and no post is ever between her and us
    backWall(k, -6.4, -2.7, 1.3); backWall(k, 2.7, 6.4, 1.3)
    p.group(() => {
      p.move(0, 0, BAND)
      p.ink('stone', PAT.ashlar, 'rose'); p.lathe([[3.05, -2.4], [3.05, 0], [3.0, 0.42]], 30); p.ink('bone'); p.lathe([[3.1, 0.42], [3.1, 0.54], [2.9, 0.56], [p.repaint ? 2.62 : 0, 0.56]], 30)
      if (p.repaint) for (let z = -2.66; z < 2.6; z += 0.38) { const half = Math.sqrt(Math.max(0, 2.72 ** 2 - Math.max(z ** 2, (z + 0.38) ** 2))); if (half > 0.3) { p.ink('wood'); p.box(-half, 0.5, z, half, 0.565, z + 0.37) } } // a floor of boards, trodden by dancers
      // like a music shell: the posts stand at the sides and behind, so everybody sees the players
      for (const deg of [-68, 68, -112, 112, -156, 156]) { const a = (deg / 360) * TAU; p.ink('bone'); p.group(() => { p.move(Math.sin(a) * 2.6, 0.54, Math.cos(a) * 2.6); p.lathe([[0.15, 0], [0.09, 0.14], [0.075, 2.7], [0.15, 2.9]], 9) }) }
      // the roof is a drum
      p.ink('coral', p.repaint ? PAT.flat : PAT.zigzag, 'bone'); p.lathe([[2.85, 3.44], [2.85, 4.5]], 34)
      if (p.repaint) { // the zigzag lies on it, one bent stripe
        p.ink('bone').like('cloth'); const id = p.id, on = (a: number, y: number): V3 => [Math.sin(a) * 2.868, y, Math.cos(a) * 2.868]
        for (let i = 0; i < 34; i++) { const a = (i / 34) * TAU, b = ((i + 1) / 34) * TAU, lo = i % 2 ? 4.12 : 3.6, hi = i % 2 ? 3.6 : 4.12; p.id = id; p.quad(on(a, lo), on(b, hi), on(b, hi + 0.26), on(a, lo + 0.26)) }
      }
       p.ink('mustard'); p.lathe([[2.95, 3.36], [2.97, 3.52], [2.88, 3.56]], 34); p.lathe([[2.88, 4.44], [2.98, 4.48], [2.96, 4.62], [2.8, 4.66]], 34); p.ink('cloth'); p.lathe([[2.82, 4.64], [0, 4.6]], 30)
      p.ink('plum'); p.lathe([[0, 3.4], [2.9, 3.4]], 24)
    })
    for (let i = 0; i < 5; i++) k.paper(-2 + i, 3.41, BAND + 1.7 - Math.abs(i - 2) * 0.32, 0.2, ['mustard', 'mint', 'coral', 'mint', 'mustard'][i]!, i % 2 ? 0 : 4.4, 0.34)
    for (const x of [-5.6, 5.6]) striped(k, x, 0, 6.4, -0.3, 'mustard', 'plum')
    for (const q of [-1, 1]) k.garland(k.tie([q * 5.6, 6.2, -0.3]), k.eye([q * 2.6, 4.55, BAND + 1.415], [q * 0.88, 0, 0.48]), 0.3, 6)
    k.pot(-3.3, 0, 0.95, 'bloom'); k.pot(3.3, 0, 0.95, 'mustard') // well behind the dancers: they throw their arms about
  },
  ledges: [{ x0: -2.75, x1: 2.75, y: 4.64, bounce: 5.2 }],
  people: [
    some(who('broad', 'cap', 'moustache'), [-1.4, 0.56, BAND + 1.35], 'work', { holds: 'drum', face: 0.2, dark: 'idle' }), some(who('tall', 'curls'), [0, 0.56, BAND + 1.75], 'work', { holds: 'squeezebox', dark: 'idle' }), some(who('small', 'headscarf'), [1.4, 0.56, BAND + 1.35], 'work', { holds: 'fiddle', face: -0.2, dark: 'idle' }),
    some(who('round', 'bun'), [-4.95, 0, 1.05], 'dance', { face: 0.7 }), some(who('tall', 'hat'), [-3.75, 0, 1.05], 'dance', { face: -0.7 }), some(who('child', 'curls'), [3.6, 0, 1.0], 'dance', { face: 0.2 }), some(who('small', 'braid', 'shawl'), [4.55, 0, 1.05], 'dance', { face: -0.4 }), some(who('old', 'bald', 'cane'), [5.75, 0, 0.8], 'cheer', { face: -0.6 }),
  ],
}

const HI = 11.4
/** the lift's hauling rope: how far from the middle each half hangs, and how deep */
const ROPE = { x: 0.5, z: -0.03 }
/** where along its street everything is: the keeper's hut, his lever, the middle of the lift, the town gate */
const HUT = -0.95, LEVER = 1.3, MID = 3.3, GATE = 5.22
/** how wide the gate's leaf is */
const LEAF = 2.4
/** The last lamp of the town that isn't alight: it hangs under the roof of the lift, right over where she stands (game/lift.ts lights it), on a chain, so it hangs close to her. The end of the chain, and how long it is. */
export const LAST = { x: MID + 1.12, y: HI + 3.44, z: 0.9 }, CHAIN = 0.54
/** The keeper stands behind his lever, so one sees his hands on it. Where he stands, and the knob: as high as his chest */
export const KEEPER = { x: LEVER - 0.18, z: 0.3 }, KNOB = (): V3 => { const a = LEAN(); return [LEVER - Math.sin(a) * ROD, PIVOT + Math.cos(a) * ROD, LEVERS] }
/** the lever's joint above the ground, how long it is, and how far in front of the wall it stands: next to the lane, not in it */
const PIVOT = 0.16, ROD = 0.62, LEVERS = 0.52
/** how far his lever leans, to the left when he has pulled it */
const LEAN = (): number => -0.36 + 0.52 * works.lever
/** What people move here: the lever, 0 to 1 pulled, and the gate, 0 shut to 1 open. It is only shut on the night the game begins. Nothing moves unless somebody or something moves it. */
export const works = { lever: 0, gate: 1 }
const lift: SetPiece = {
  wall: 4.4, shut: () => works.gate < 0.9, // until the leaf is out of the way
  draw(k) {
    const p = k.p
    backWall(k, -5.9, 5.9)
    p.group(() => {
      p.move(MID, 0, 0)
      // the tower: two posts, crosses between them, a wheel on top. Nothing stands in front of the platform
      p.ink('wood'); for (const x of [-1.75, 1.75]) p.box(x - 0.11, 0, -0.21, x + 0.11, HI + 4.2, 0.01)
      // every beam but the lowest goes through both posts and carries a lamp at each end. Down where the keeper talks to her there's none on her side: the gate has one, and his words need the room
      for (let y = 0.5; y < HI + 3; y += 2.9) { const out = y < 1 || y > HI + 2 ? 1.75 : 2.22, ends = out < 2 ? [] : y < 4 ? [-1] : [-1, 1]; p.ink('wood'); p.box(-out, y, -0.2, ends.length > 1 ? out : 1.75, y + 0.14, -0.06); p.tube([[-1.7, y + 0.1, -0.16], [1.7, y + 2.9, -0.16]], 0.045, 5); p.tube([[1.7, y + 0.1, -0.2], [-1.7, y + 2.9, -0.2]], 0.045, 5); for (const q of ends) k.lantern(q * 2.12, y - 0.22, -0.13, 0.6, 4.4, { from: y + 0.03 }) }
      k.striped(-2.3, HI + 4.2, -0.9, 2.3, HI + 4.42, 1.3)
      // the beam the last lamp hangs from
      p.ink('iron'); for (let i = 0; i < 7; i++) p.group(() => { p.move(LAST.x - MID, LAST.y + (CHAIN * (i + 0.5)) / 7, LAST.z); if (i % 2) p.ry(Math.PI / 2); p.scale(0.66, 1, 1); p.ring(0.05, 0.011, 12, 5) })
      p.ink('wood'); p.box(-1.86, LAST.y + CHAIN, LAST.z - 0.07, 1.86, HI + 4.14, LAST.z + 0.07); for (const x of [-1.75, 1.75]) p.box(x - 0.07, HI + 3.98, -0.1, x + 0.07, HI + 4.14, LAST.z + 0.05)
      // the hauling rope runs round two wheels, behind the platform, which holds on to its right half
      for (const y of [HI + 3.4, 0.75]) p.group(() => {
        p.move(0, y, ROPE.z); p.ink('mustard'); p.group(() => { p.rx(Math.PI / 2); p.ring(ROPE.x, 0.07, 22, 6) }); for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI; p.tube([[-Math.cos(a) * 0.48, -Math.sin(a) * 0.48, 0], [Math.cos(a) * 0.48, Math.sin(a) * 0.48, 0]], 0.03, 4) }
        p.ink('iron'); p.box(-0.07, y > 2 ? 0 : -0.75, -0.16, 0.07, y > 2 ? 0.83 : 0, -0.05, { skip: '' }); p.tube([[0, 0, -0.14], [0, 0, 0.08]], 0.06, 7)
      })
      p.ink('iron'); for (const q of [-1, 1]) p.tube([[q * ROPE.x, 0.75, ROPE.z], [q * ROPE.x, HI + 3.4, ROPE.z]], 0.022, 4)
      k.finial(0, HI + 4.42, 0.1, 1.2)
    })
    // the keeper's hut
    p.group(() => { p.move(HUT, 0, 0); p.ink('mint', PAT.plankV, 'bone'); p.box(-1.1, 0, -0.4, 1.1, 2.5, 0.5); k.window(0, 1.0, 1.0, 0.95, { z: 0.51, kind: 'flat', bars: 'cross' }); p.ink('coral'); p.box(-1.3, 2.5, -0.6, 1.3, 2.66, 0.9, { tx: 0.1 }); k.board(0, 3.2, 0.1, 'Up', 0.62, { w: 1.5, frame: 'mustard', back: 'board', mat: 'cream', legs: 0.44 }) })
    // the iron stand of his lever, with the toothed arc it clicks into
    p.ink('iron'); p.box(LEVER - 0.26, 0, LEVERS - 0.12, LEVER + 0.26, 0.07, LEVERS + 0.12); p.box(LEVER - 0.06, 0.07, LEVERS - 0.1, LEVER + 0.06, PIVOT + 0.06, LEVERS - 0.045); p.tube(arc(LEVER, PIVOT, 0.3, 0.75, Math.PI - 0.75, 12).map(([x, y]) => [x, y, LEVERS - 0.06] as V3), 0.024, 5)
    k.streetLamp(-4.9, 0, 0.4, { h: 3.2, side: 1, r: 5 }); k.crate(-3.5, 0.4, 0.7); k.barrel(-2.85, 0.3, 0.9)
    // the town gate, shut for the feast: today everybody goes up by lift. Its post stands at the wall, with a lamp on it, and its one leaf reaches as far as the edge of the quay
    p.ink('copper'); p.box(GATE - 0.24, 0, -0.76, GATE + 0.24, 4.3, -0.34); p.box(GATE - 0.3, 4.3, -0.82, GATE + 0.3, 4.44, -0.28); k.lantern(GATE, 5.16, -0.55, 1.05, 4.6)
    gallows(k, -4.3, 0, SLIDE.to[1], 'mustard', 'plum')
  },
  moves: [
    { at: [LEVER, PIVOT, LEVERS], draw(p) { p.ink('copper'); p.tube([[0, 0, 0], [0, ROD - 0.05, 0]], 0.032, 7); p.ink('redDark'); p.ball(0, ROD, 0, 0.075, { seg: 10, rings: 7 }) }, move(g) { g.rotation.z = LEAN() } },
    // one great leaf with its hinges at the wall. Shut it stands a little aslant, so one sees boards, straps and the ring, and not an edge that looks like a post
    { at: [GATE, 0, -0.32], draw(p) { p.group(() => { p.ry(-Math.PI / 2); greatDoor({ p, r: rng(7) } as unknown as Kit, LEAF / 2, LEAF, 3.3, -1) }) }, move(g) { g.rotation.y = 0.3 + 1.24 * works.gate } },
  ],
  lift: {
    x0: MID - 1.6, x1: MID + 1.6, lo: 0.16, hi: HI, z: 0.9,
    draw(p) {
      p.ink('wood', PAT.plankH, 'mustard'); p.box(-1.6, -0.16, -0.85, 1.6, 0, 0.95); p.ink('copper'); p.box(-1.66, -0.24, -0.9, 1.66, -0.13, 1.0)
      for (const q of [-1, 1]) p.tube([[q * 1.52, 0, -0.8], [q * 1.52, 2.2, -0.8], [0, 3.1, -0.8]], 0.045, 6)
      // a hand rail along the back, and the grip that holds on to the hauling rope
      p.ink('copper'); p.tube([[-1.52, 0.95, -0.8], [1.52, 0.95, -0.8]], 0.034, 6); for (const x of [-0.76, 0, 0.76]) p.tube([[x, 0, -0.8], [x, 0.95, -0.8]], 0.026, 5)
      const x = ROPE.x, z = ROPE.z - 0.9
      p.ink('iron'); p.tube([[0, 3.06, -0.8], [x, 3.06, -0.82], [x, 3.06, z]], 0.035, 5); p.group(() => { p.move(x, 3.06, z); p.lathe([[0.045, -0.16], [0.06, -0.14], [0.06, 0.14], [0.045, 0.16]], 8) })
    },
  },
  people: [some(who('old', 'cap', 'glasses'), [KEEPER.x, 0, KEEPER.z], 'beckon', { face: -0.4 }), some(who('tall', 'headscarf', 'bag'), [-5.45, 0, 0.9], 'wave', { face: 0.4 }), some(who('child', 'bun'), [-2.35, 0, 0.95], 'point', { face: 0.3 })],
}

export const pier: Record<string, SetPiece> = { 'pier-1': landing, 'pier-2': market, 'pier-3': nets, 'pier-4': band, 'pier-5': lift }
