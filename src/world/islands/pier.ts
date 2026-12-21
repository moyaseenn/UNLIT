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
import { arc, join, qbez, type V2, type V3 } from '../pen'
import { TAU } from '../strip'

const who = (build: OwnerLook['build'], head: OwnerLook['head'], extra?: OwnerLook['extra']): OwnerLook => (extra ? { build, head, extra } : { build, head })
let seed = 200
const some = (look: OwnerLook, at: V3, pose: Extra['pose'], more: Partial<Extra> = {}): Extra => ({ look, at, pose, dark: 'cold', seed: seed++, ...more })

/** Heaps of things to sell, on a slanted board. */
function goods(k: Kit, x: number, w: number, y: number, z: number, what: 'fish' | 'fruit' | 'flowers' | 'lamps'): void {
  const p = k.p, n = Math.floor(w / 0.62)
  for (let i = 0; i < n; i++) {
    const cx = x - w / 2 + (i + 0.5) * (w / n), hw = (w / n) * 0.45
    if (what === 'flowers') { p.ink('iron'); p.group(() => { p.move(cx, y, z); p.lathe([[0.13, 0], [0.18, 0.34]], 10) }); k.leaves(cx, y + 0.5, z, 0.3, 0.3, i % 2 ? 'bloom' : 'mustard', 5); continue }
    if (what === 'lamps') { k.paper(cx, y + 0.22, z, 0.17, ['mustard', 'coral', 'mint'][i % 3]!, 0); continue }
    p.ink('wood', PAT.plankH, 'mustard'); p.group(() => { p.move(cx, y, z); p.rx(0.42); p.box(-hw, 0, -0.32, hw, 0.13, 0.32) })
    for (let j = 0; j < 8; j++) {
      const a = (j % 4 - 1.5) * hw * 0.48, b = j < 4 ? -0.12 : 0.14
      if (what === 'fruit') { p.ink(['coral', 'mustard', 'leaf', 'bloom'][i % 4]!); p.ball(cx + a, y + 0.19 - b * 0.42 + (j % 2) * 0.02, z + b, 0.088, { seg: 8, rings: 6 }) }
      else p.group(() => { p.move(cx + a, y + 0.17 - b * 0.42, z + b); p.rx(0.42); p.ink(['silver', 'teal', 'mint'][i % 3]!); p.scale(0.42, 0.42, 1.5); p.ball(0, 0, 0, 0.1, { seg: 8, rings: 5 }); p.poly([[-0.09, -0.12], [0.09, -0.12], [0, 0]], -0.1) })
    }
  }
}
/** A stall with its counter, and the awning everybody bounces on. */
function stall(k: Kit, x: number, w: number, y: number, a: string, b: string, what: Parameters<typeof goods>[5]): void {
  const p = k.p
  p.ink('wood'); for (const q of [-1, 1]) { p.box(x + q * (w / 2 - 0.12) - 0.05, 0, 0.02, x + q * (w / 2 - 0.12) + 0.05, y, 0.12); p.box(x + q * (w / 2 - 0.12) - 0.045, 0, 1.72, x + q * (w / 2 - 0.12) + 0.045, y - 0.5, 1.81) }
  p.ink(b, PAT.plankV, a); p.box(x - w / 2 + 0.18, 0, 0.32, x + w / 2 - 0.18, 0.74, 0.95); p.ink('bone'); p.box(x - w / 2 + 0.1, 0.74, 0.26, x + w / 2 - 0.1, 0.82, 1.02)
  goods(k, x, w - 0.5, 0.82, 0.66, what)
  k.awning(x, y, w, { out: 2.05, drop: 0.55, a, b, z: 0, bounce: true })
  k.lantern(x + w * 0.31, y - 0.62, 1.15, 0.52, 3.4)
}
/** Low wall, high enough to hide the feet of the town behind. */
function backWall(k: Kit, x0: number, x1: number, h = 1.5): void {
  const p = k.p; p.ink('stone', PAT.ashlar, 'rose'); p.box(x0, -1, -0.9, x1, h, -0.45); p.ink('bone'); p.box(x0 - 0.04, h, -0.96, x1 + 0.04, h + 0.13, -0.38)
}
const striped = (k: Kit, x: number, y0: number, y1: number, z: number, a: string, b: string): void => {
  const p = k.p, n = Math.round((y1 - y0) / 0.42); for (let i = 0; i < n; i++) { p.ink(i % 2 ? a : b); p.group(() => { p.move(x, 0, z); p.lathe([[0.1, y0 + ((y1 - y0) * i) / n], [0.1, y0 + ((y1 - y0) * (i + 1)) / n]], 9) }) }
  k.finial(x, y1, z, 0.7)
}

/** The pier is the brightest place in town: light on the ground from end to end. */
const bright = (k: Kit, xs: number[], y = 3.6, r = 7.6): void => { for (const x of xs) k.lamp(x, y, 2.4, r, 0) }

const landing: SetPiece = {
  draw(k) {
    const p = k.p
    bright(k, [-3, 3.4])
    backWall(k, -6.4, 6.4)
    // the town says its name
    striped(k, -5.2, 0, 6.9, -0.2, 'coral', 'bone'); striped(k, 1.5, 0, 6.9, -0.2, 'coral', 'bone')
    k.board(-1.85, 5.35, -0.16, 'Saltwick', 1.32, { w: 6.1, frame: 'mustard', back: 'board', mat: 'cream', crest: 'round' })
    for (const x of [-4.4, 0.7]) k.lantern(x, 4.3, 0.05, 0.75, 4.6)
    k.pennants([1.5, 6.8, -0.2], [7.6, 5.4, -0.1], 0.7, 11, ['coral', 'mustard', 'mint', 'bone'])
    k.garland([-5.2, 6.9, -0.2], [-8.4, 6.2, -0.2], 0.5, 5)
    stall(k, -1.9, 3.5, 2.45, 'teal', 'bone', 'fish')
    // up you go
    k.crate(2.75, 0.95, 1.05); k.crate(3.95, 0.95, 1.05); k.crate(3.98, 0.93, 1.02, 0.86, 0.06, 'copper'); k.crate(4.0, 0.1, 1.0, 0, 0.2); k.barrel(5.3, 0.6, 1.25); k.barrel(5.75, 1.15, 0.95)
    // an anchor taller than most people
    p.group(() => { p.move(-5.0, 0.95, 0.35); p.rz(0.24); p.ink('iron'); p.tube([[0, -0.75, 0], [0, 1.0, 0]], 0.075, 7); p.tube(arc(0, 0.1, 0.82, Math.PI * 1.12, Math.PI * 1.88, 14).map(([x, y]) => [x, y, 0] as V3), 0.07, 7); p.group(() => { p.move(0, 1.13, 0); p.ring(0.14, 0.04, 14, 5) }); p.ink('wood'); p.tube([[-0.42, 0.78, 0], [0.42, 0.78, 0]], 0.055, 6) })
    p.ink('cloth'); for (let i = 0; i < 3; i++) p.group(() => { p.move(0.95, 0.05 + i * 0.09, 0.7); p.rx(Math.PI / 2); p.ring(0.3 - i * 0.03, 0.05, 18, 5) })
  },
  ledges: [{ x0: 2.22, x1: 4.48, y: 0.87 }, { x0: 3.46, x1: 4.5, y: 1.71 }],
  people: [
    some(who('broad', 'cap', 'apron'), [-2.6, 0, 0.12], 'talk', { face: 0.25 }), some(who('child', 'short'), [0.4, 0, 3.6], 'wave', { face: -0.4 }), some(who('old', 'bun', 'cane'), [-0.3, 0, 2.7], 'idle', { face: -0.9 }),
    some(who('tall', 'hat', 'bag'), [5.4, 0, 3.4], 'walk', { stroll: 5, face: 0 }), some(who('small', 'headscarf', 'bird'), [-4.2, 0, 3.3], 'wave', { face: 0.5 }),
  ],
  gulls: [[-3.5, 7.56, -0.15], [-1.0, 7.77, -0.15], [0.1, 7.46, -0.15]],
}

const market: SetPiece = {
  draw(k) {
    const p = k.p
    bright(k, [-3.2, 2.6])
    backWall(k, -6.4, 6.4, 1.7)
    stall(k, -4.1, 3.3, 2.6, 'coral', 'bone', 'fruit'); stall(k, -0.35, 3.3, 3.0, 'mustard', 'bone', 'flowers'); stall(k, 3.5, 3.4, 3.45, 'plum', 'rose', 'lamps')
    // paper lanterns over all of it
    for (const x of [-6.2, 6.0]) striped(k, x, 0, 7.6, -0.3, 'teal', 'bone')
    const rope = k.rope([-6.2, 7.5, -0.3], [6.0, 7.5, -0.3], 0.9)
    for (let i = 1; i < 9; i++) { const [x, y, z] = rope(i / 9); k.paper(x, y - 0.42, z, 0.24 + (i % 3) * 0.05, ['coral', 'mustard', 'mint', 'rose'][i % 4]!, i % 2 ? 4.2 : 0) }
    k.pot(-6.0, 1.0, 1.1, 'bloom'); k.barrel(1.55, 0.7, 1); p.ink('wood', PAT.lattice, 'mustard'); p.group(() => { p.move(5.75, 0, 1.2); p.lathe([[0.26, 0], [0.36, 0.42]], 12) }); for (let i = 0; i < 6; i++) { p.ink('coral'); p.ball(5.75 + Math.sin(i) * 0.17, 0.46 + (i % 2) * 0.08, 1.2 + Math.cos(i * 1.7) * 0.16, 0.11, { seg: 8, rings: 6 }) }
  },
  people: [
    some(who('round', 'bald', 'moustache'), [-4.6, 0, 0.1], 'beckon', { face: 0.3 }), some(who('small', 'bun', 'apron'), [-0.9, 0, 0.1], 'work', { face: 0 }), some(who('tall', 'turban', 'beard'), [2.9, 0, 0.1], 'talk', { face: 0.3 }),
    some(who('child', 'braid'), [1.0, 0, 3.4], 'dance', { face: 0.3 }), some(who('broad', 'curls'), [-2.3, 0, 3.5], 'carry', { holds: 'basket', stroll: 4 }), some(who('old', 'headscarf', 'shawl'), [5.0, 0, 3.0], 'talk', { face: -0.8 }), some(who('small', 'hat', 'glasses'), [4.2, 0, 3.3], 'think', { face: 0.8 }),
  ],
}

const nets: SetPiece = {
  draw(k) {
    const p = k.p, W = 6.9
    bright(k, [-3.4, 3.2]); bright(k, [-2.5], 6.4, 6)
    p.ink('teal', PAT.plankV, 'mint'); p.box(-W, 0, -3.4, W, 4.35, 0); p.ink('stone', PAT.ashlar, 'rose'); p.box(-W - 0.06, 0, -3.4, W + 0.06, 0.5, 0.08)
    // two great doors, one open on a boat that is being built
    k.window(-5.5, 1.35, 0.95, 1.5, { kind: 'round', frame: 'bone', bars: 'cross' })
    p.ink('ink', PAT.ink); p.box(-4.4, 0, -0.02, -0.4, 3.0, 0.02); p.ink('pool', PAT.flat); p.poly([[-4.2, 0], [-0.6, 0], [-0.6, 2.8], [-4.2, 2.8]], 0.03)
    p.group(() => { p.move(-2.4, 0.5, 0.05); p.ink('coral', PAT.plankH, 'bone'); p.slab(join([[-1.5, 0.95]], qbez([-1.5, 0.95], [-1.1, 0.05], [0, 0], 8), qbez([0, 0], [1.1, 0.05], [1.5, 0.95], 8)), 0, 0.16); p.ink('wood'); for (const x of [-1, -0.3, 0.4, 1.05]) p.box(x - 0.04, -0.5, 0, x + 0.04, 1.25, 0.1) })
    p.ink('bone'); for (const x of [-4.55, -0.4]) p.box(x, 0, 0, x + 0.16, 3.2, 0.2); p.box(-4.75, 3.06, 0, 0.0, 3.26, 0.24)
    for (const x of [1.0, 2.5]) { p.ink('coral', PAT.plankV, 'mustard'); p.box(x - 0.7, 0, 0, x + 0.7, 2.7, 0.1); p.ink('ink', PAT.ink); p.stroke([[x - 0.62, 0.1], [x + 0.62, 2.6]], 0.07, 0.11); p.stroke([[x - 0.62, 2.6], [x + 0.62, 0.1]], 0.07, 0.11) }
    k.window(4.6, 1.3, 1.1, 1.4, { kind: 'round', frame: 'bone', bars: 'grid' }); k.lantern(0.25, 2.75, 0.55, 0.8, 5); k.lantern(6.0, 2.75, 0.5, 0.8, 5)
    k.board(1.75, 3.32, 0.12, 'Nets mended', 0.5, { w: 3.3, frame: 'mustard', back: 'board', mat: 'cream' })
    // the long roof: tiles, and a gutter plank wide enough to run on
    k.roof(-W, W, 4.35, 0.35, 1.7, 3.2, { mat: 'brick', over: 0.3, ridge: 'bone' })
    p.ink('wood'); p.box(-W - 0.4, 4.3, 0.18, W + 0.4, 4.46, 1.5); for (let x = -W + 0.4; x < W; x += 1.7) p.box(x - 0.06, 3.7, 0.0, x + 0.06, 4.3, 0.75, { tz: 0.35 })
    // the lookout at the end of it
    p.ink('cream', PAT.brick, 'coral'); p.box(2.7, 4.5, -2.3, 6.3, 7.2, -0.12); k.window(4.5, 5.35, 1.0, 1.25, { z: -0.11, kind: 'round', bars: 'cross' }); p.ink('wood'); p.box(2.4, 7.2, -2.5, 6.6, 7.38, 1.4); for (const x of [2.7, 6.3]) p.box(x - 0.07, 6.4, -0.1, x + 0.07, 7.2, 0.9, { tz: 0.4 })
    for (const x of [2.55, 6.45]) { p.ink('wood'); p.box(x - 0.07, 7.38, -2.3, x + 0.07, 10.3, -2.16) } p.ink('coral', PAT.stripe, 'bone'); p.box(2.3, 10.2, -2.6, 6.7, 10.36, -0.6)
    k.lantern(4.5, 10.1, -1.4, 0.9, 6); k.pennants([-6.8, 6.2, -1.6], [2.5, 9.6, -1.6], 0.9, 14, ['coral', 'mustard', 'mint', 'bone'])
    k.laundry([-6.4, 6.8, -1.3], [2.2, 6.9, -1.3], 0.5, 0.9); k.chimney(-4.6, 5.4, -1.7, 1.5, 0.5, { smoke: 1 })
  },
  ledges: [{ x0: -7.3, x1: 7.3, y: 4.46 }, { x0: 2.4, x1: 6.6, y: 7.38 }],
  lines: [{ from: [6.3, 9.5], to: [22.0, 6.9] }],
  people: [some(who('old', 'cap', 'beard'), [3.6, 0, 1.0], 'work', { holds: 'net', face: 0.3 }), some(who('small', 'short', 'toolbelt'), [-1.2, 0, 0.75], 'work', { face: -0.9 }), some(who('tall', 'braid'), [0.2, 0, 3.4], 'walk', { stroll: 6, holds: 'basket' }), some(who('child', 'cap'), [5.9, 7.38, 0.5], 'wave', { face: 0.2 })],
  gulls: [[-5.9, 4.46, 0.9], [-4.7, 4.46, 0.7], [-2.6, 4.46, 1.0], [-1.2, 4.46, 0.8], [0.8, 4.46, 0.9], [1.7, 4.46, 0.7]],
}

const band: SetPiece = {
  draw(k) {
    const p = k.p
    bright(k, [-3, 3])
    backWall(k, -6.4, 6.4, 1.3)
    p.group(() => {
      p.move(0, 0, -0.35)
      p.ink('stone', PAT.ashlar, 'rose'); p.lathe([[3.05, 0], [3.0, 0.42]], 30); p.ink('bone'); p.lathe([[3.1, 0.42], [3.1, 0.54], [2.9, 0.56], [0, 0.56]], 30)
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.39; p.ink('bone'); p.group(() => { p.move(Math.sin(a) * 2.6, 0.54, Math.cos(a) * 2.6); p.lathe([[0.15, 0], [0.09, 0.14], [0.075, 2.7], [0.15, 2.9]], 9) }) }
      // the roof is a drum
      p.ink('coral', PAT.zigzag, 'bone'); p.lathe([[2.85, 3.44], [2.85, 4.5]], 34); p.ink('mustard'); p.lathe([[2.95, 3.36], [2.97, 3.52], [2.88, 3.56]], 34); p.lathe([[2.88, 4.44], [2.98, 4.48], [2.96, 4.62], [2.8, 4.66]], 34); p.ink('cloth'); p.lathe([[2.82, 4.64], [0, 4.6]], 30)
      p.ink('plum'); p.lathe([[0, 3.4], [2.9, 3.4]], 24)
    })
    for (let i = 0; i < 5; i++) k.paper(-2 + i, 3.05, 1.35 - Math.abs(i - 2) * 0.32, 0.2, ['mustard', 'mint', 'coral', 'mint', 'mustard'][i]!, i % 2 ? 0 : 4.4)
    for (const x of [-5.6, 5.6]) striped(k, x, 0, 6.4, -0.3, 'mustard', 'plum')
    k.garland([-5.6, 6.3, -0.3], [-2.6, 5.0, 0.6], 0.3, 6); k.garland([2.6, 5.0, 0.6], [5.6, 6.3, -0.3], 0.3, 6)
    k.pot(-4.3, 0.3, 1.2, 'bloom'); k.pot(4.3, 0.3, 1.2, 'mustard')
  },
  ledges: [{ x0: -2.75, x1: 2.75, y: 4.64, bounce: 17.6 }, { x0: -3.05, x1: 3.05, y: 0.55 }],
  people: [
    some(who('broad', 'cap', 'moustache'), [-1.35, 0.56, -0.4], 'work', { holds: 'drum', face: 0.2, dark: 'idle' }), some(who('tall', 'curls'), [0, 0.56, -0.1], 'work', { holds: 'squeezebox', dark: 'idle' }), some(who('small', 'headscarf'), [1.35, 0.56, -0.4], 'work', { holds: 'fiddle', face: -0.2, dark: 'idle' }),
    some(who('round', 'bun'), [-4.0, 0, 3.1], 'dance', { face: 0.8 }), some(who('tall', 'hat'), [-2.9, 0, 3.0], 'dance', { face: -0.8 }), some(who('child', 'curls'), [3.0, 0, 3.4], 'dance', { face: 0.2 }), some(who('small', 'braid', 'shawl'), [4.3, 0, 3.0], 'dance', { face: -0.5 }), some(who('old', 'bald', 'cane'), [5.3, 0, 2.6], 'cheer', { face: -0.7 }),
  ],
}

const HI = 11.4
const lift: SetPiece = {
  wall: 4.75,
  draw(k) {
    const p = k.p
    bright(k, [-3.6, 1.6])
    backWall(k, -5.9, 5.9)
    // the tower: four posts, crosses between them, a wheel on top
    for (const [x, z] of [[-1.75, -0.1], [1.75, -0.1], [-1.75, 1.9], [1.75, 1.9]] as V2[]) { p.ink(z < 1 ? 'wood' : 'copper'); if (z > 1) { p.box(x - 0.09, 0, z - 0.09, x + 0.09, 0.9, z + 0.09); continue } p.box(x - 0.11, 0, z - 0.11, x + 0.11, HI + 4.2, z + 0.11) }
    p.ink('wood'); for (let y = 0.5; y < HI + 3; y += 2.9) { p.box(-1.75, y, -0.2, 1.75, y + 0.14, -0.06); p.tube([[-1.7, y + 0.1, -0.16], [1.7, y + 2.9, -0.16]], 0.045, 5); p.tube([[1.7, y + 0.1, -0.2], [-1.7, y + 2.9, -0.2]], 0.045, 5) }
    for (let y = 2.2; y < HI + 2; y += 2.9) for (const q of [-1, 1]) k.lantern(q * 1.75, y + 0.2, 0.24, 0.6, 4.4)
    p.ink('coral', PAT.stripe, 'bone'); p.box(-2.3, HI + 4.2, -0.9, 2.3, HI + 4.42, 1.1); p.ink('mustard'); p.group(() => { p.move(0, HI + 3.6, 0.1); p.ring(0.5, 0.07, 22, 6); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; p.tube([[0, 0, 0], [Math.cos(a) * 0.48, Math.sin(a) * 0.48, 0]], 0.03, 4) } })
    k.finial(0, HI + 4.42, 0.1, 1.2)
    // the keeper's hut
    p.ink('mint', PAT.plankV, 'bone'); p.box(2.5, 0, -0.4, 4.7, 2.5, 0.5); k.window(3.6, 1.0, 1.0, 0.95, { z: 0.51, kind: 'flat', bars: 'cross' }); p.ink('coral'); p.box(2.3, 2.5, -0.6, 4.9, 2.66, 0.9, { tx: 0.1 }); k.board(3.6, 3.05, 0.1, 'Up', 0.62, { w: 1.5, frame: 'mustard', back: 'board', mat: 'cream' })
    k.streetLamp(-4.6, 0, 0.4, { h: 3.2, side: 1, r: 5 }); k.crate(-3.4, 0.4, 0.7); k.barrel(-2.75, 0.3, 0.9)
    // the town gate, shut for the feast: today everybody goes up by lift
    for (const z of [-0.5, 3.35]) { p.ink('copper'); p.box(5.05, 0, z - 0.2, 5.5, 5.1, z + 0.2); k.finial(5.27, 5.1, z, 0.7) }
    for (let n = 0; n < 6; n++) { const z = -0.3 + n * 0.575; p.ink(n % 2 ? 'coral' : 'mustard', PAT.plankV, 'bone'); p.box(5.18, 0, z, 5.38, 4.35 + 0.35 * Math.sin((n + 0.5) / 6 * Math.PI), z + 0.56) }
    p.ink('iron'); for (const y of [0.9, 3.2]) p.box(5.12, y, -0.35, 5.18, y + 0.2, 3.2)
    k.lantern(5.1, 4.9, 1.45, 0.7, 4.2)
  },
  moves: [{ at: [2.25, 0.62, 0.9], draw(p) { p.ink('copper'); p.tube([[0, 0, 0], [0, 0.85, 0]], 0.045, 6); p.ink('redDark'); p.ball(0, 0.92, 0, 0.1, { seg: 9, rings: 7 }) }, move(g, t) { g.rotation.z = -0.4 + 0.25 * Math.sin(t * 0.9) } }],
  lift: {
    x0: -1.6, x1: 1.6, lo: 0.16, hi: HI, z: 0.9,
    draw(p) {
      p.ink('wood', PAT.plankH, 'mustard'); p.box(-1.6, -0.16, -0.85, 1.6, 0, 0.95); p.ink('copper'); p.box(-1.66, -0.24, -0.9, 1.66, -0.13, 1.0)
      for (const q of [-1, 1]) { p.tube([[q * 1.52, 0, -0.8], [q * 1.52, 2.5, -0.8], [0, 3.6, -0.8]], 0.045, 6); p.tube([[q * 1.52, 0, 0.9], [q * 1.52, 0.55, 0.9]], 0.04, 5) }
      p.ink('iron'); p.tube([[0, 3.6, -0.8], [0, 40, -0.8]], 0.025, 4)
    },
  },
  people: [some(who('old', 'cap', 'glasses'), [2.7, 0, 1.5], 'beckon', { face: -0.5 }), some(who('tall', 'headscarf', 'bag'), [-4.2, 0, 3.2], 'wave', { face: 0.4 }), some(who('child', 'bun'), [-3.5, 0, 3.4], 'point', { face: 0.3 })],
}

export const pier: Record<string, SetPiece> = { 'pier-1': landing, 'pier-2': market, 'pier-3': nets, 'pier-4': band, 'pier-5': lift }
