/**
 * What an answer is made of on the front of a house. Every letter is a lantern: a wooden box with a paper front that turns round an iron rod. As
 * long as nobody has said it, it hangs with its bare back to us, so everybody sees that something belongs there.
 *
 * rack    rows of lanterns: two posts, and an iron rod for every row
 * bridge  the same with a plank on top that you can stand on, where any word will do
 * hoist   one big lantern that a chain hoist carries up (a number, True and False)
 * poles   lanterns on iron poles, as high as their numbers
 * ladder  the small ones under the sign with the code: rods between two ropes
 *
 * On the street and on the roof all of it stands on wooden feet. In between iron arms hold it on the wall, wherever there is wall to hold on to.
 * Everything in a building's own metres (lot.ts). Real ones to look at: docs/research/real/sign.md.
 */
import { cord, loaf, wood } from './fronts/tower/forms'
import { bolt, lathe, rod } from './fronts/tower/build'
import { FACE, moved, shift } from './fronts/tower/kit'
import type { Rule } from './pieces'
import type { V2, V3 } from './pen'
import type { Put } from './prop'

/** blank: its back. want: what should be there, dark. said: the letter, no light yet. lit: a flame burns in it. wrong: a letter that doesn't belong there */
export type Look = 'blank' | 'want' | 'said' | 'lit' | 'wrong'
/** how far out from the wall the lanterns hang, and how deep they are */
export const OUT = 0.99, DEEP = 0.3
/** Where the front of the building is behind this spot, in metres from its wall, or null when there is only air. */
export type Wall = (x: number, y: number) => number | null

const WOOD = '#8d5a34 planks', BOLD = { wear: 0.6, lines: 0.6, ink: 1.6 }
export const RULES: Record<string, Rule> = {
  post: [WOOD, BOLD], foot: [WOOD, BOLD], lip: ['#e8b06a planks', { wear: 0.3, lines: 0.4, ink: 1.2 }], slat: ['#a8622f planks', { wear: 0.5, lines: 0.5, ink: 1.5 }], batten: ['dark planks', { ink: 1.2 }], case: ['#4a2c1e board', { wear: 0.4, lines: 0.5, ink: 1.4 }],
  dim: ['#9a9db0 plain', { ink: 0.6 }], dark: ['#2b3150 plain', { ink: 0.6 }], glow: ['glass skin', { lines: 0, ink: 0.6 }], glowMint: ['lampMint skin', { lines: 0, ink: 0.6 }],
  iron: ['iron metal', { ink: 1.2 }], nail: ['iron metal', { ink: 0.8 }], chain: ['steel metal', { ink: 1 }], rope: ['hemp rope', { ink: 1.1 }],
}
const rect = (x0: number, y0: number, x1: number, y1: number): V2[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
/** how wide the wood round the paper is */
export const rimOf = (w: number, h: number): number => Math.min(0.085, h * 0.11, w * 0.13)

/** One lantern, its middle at 0,0,0. */
export function lantern(put: Put, w: number, h: number, look: Look, key = '', at: V3 = [0, 0, 0], mint = false): void {
  const b = rimOf(w, h), D = DEEP / 2, to = shift(at), x = w / 2, y = h / 2, e = Math.min(0.02, b * 0.3)
  put('case' + key, 'case', moved(loaf(FACE, rect(-x + 0.012, -y + 0.012, x - 0.012, y - 0.012), -D, D - 0.055, 0.02), to))
  if (look === 'blank') { // two battens on its back, turned to us (the box itself is not turned here: whoever hangs it does that)
    for (const s of [-1, 1]) put('batten' + key + s, 'batten', moved(wood([[s * x * 0.52, -y * 0.86, -D - 0.02], [s * x * 0.52, y * 0.86, -D - 0.02]], Math.min(0.12, w * 0.16), 0.045, [0, 0, -1], { seed: key + s, n: 1, m: 1, edge: 0.012, chip: 0.01 }), to))
  }
  const a = x - b * 0.7, c = y - b * 0.7; put('pane' + key, look === 'lit' ? (mint ? 'glowMint' : 'glow') : look === 'want' ? 'dark' : 'dim', moved(loaf(FACE, rect(-a, -c, a, c), D - 0.07, D - 0.035, 0.008), to))
  for (const s of [-1, 1]) {
    put('slat' + key + 'v' + s, 'slat', moved(wood([[s * (x - b / 2), -y + b, D - 0.045], [s * (x - b / 2), y - b, D - 0.045]], b, 0.09, [0, 0, 1], { seed: key + 'v' + s, n: 1, m: 1, edge: e, crooked: 0.003, open: true }), to))
    put('slat' + key + 'h' + s, 'slat', moved(wood([[-x, s * (y - b / 2), D - 0.045], [x, s * (y - b / 2), D - 0.045]], b, 0.1, [0, 0, 1], { seed: key + 'h' + s, n: 1, m: 1, edge: e, crooked: 0.003, chip: 0.006 }), to))
  }
}

export interface Row { x0: number; x1: number; y: number; h: number }
/** A plank on two posts, always the same, and under it rods for whatever word it's going to be. You can stand on the plank: its top is y, and its front edge is worn bright like the edge of a terrace. */
export function bridge(put: Put, x0: number, x1: number, y: number, rods: number[], foot: number): void {
  const t = 0.2, a = x0 + 0.16, b = x1 - 0.16, mid = (x0 + x1) / 2
  posts(put, [a, b], foot, y - 0.18, t, foot, false)
  put('plank', 'foot', wood([[x0, y - 0.1, OUT - 0.02], [mid, y - 0.112, OUT - 0.02], [x1, y - 0.1, OUT - 0.02]], 0.2, 0.52, [0, 0, 1], { seed: 'plank', n: 5, edge: 0.03, crooked: 0.006, chip: 0.03 }))
  put('lip', 'lip', wood([[x0 + 0.03, y - 0.026, OUT + 0.25], [mid, y - 0.03, OUT + 0.25], [x1 - 0.03, y - 0.026, OUT + 0.25]], 0.05, 0.05, [0, 0, 1], { seed: 'lip', n: 5, edge: 0.012, crooked: 0.004, chip: 0.02 }))
  for (const x of [a, b]) { put('band' + x, 'iron', loaf(FACE, rect(x - 0.07, y - 0.215, x + 0.07, y + 0.012), OUT - 0.29, OUT + 0.285, 0.012)); put('nail' + x, 'nail', bolt([x, y - 0.11, OUT + 0.285], [0, 0, 1], 0.03)) }
  rods.forEach((r, i) => put('rod' + i, 'iron', rod([[a, r, OUT], [b, r, OUT]], 0.036 - 0.006 * (rods.length - 1), 7)))
}
/** Two posts and a rod for every row. foot: how high the ground is they stand on, or null where only the wall can hold them. */
export function rack(put: Put, rows: Row[], foot: number | null, wall: Wall): void {
  const high = Math.max(...rows.map(r => r.h)), t = Math.min(0.2, Math.max(0.1, high * 0.15)), x0 = Math.min(...rows.map(r => r.x0)) - t / 2 - 0.07, x1 = Math.max(...rows.map(r => r.x1)) + t / 2 + 0.07
  const top = Math.max(...rows.map(r => r.y)) + 0.1, low = foot ?? Math.min(...rows.map(r => r.y - r.h)) - 0.12
  posts(put, [x0, x1], low, top, t, foot)
  rows.forEach((r, i) => put('rod' + i, 'iron', rod([[x0 - t * 0.72, r.y - r.h / 2, OUT], [x1 + t * 0.72, r.y - r.h / 2, OUT]], Math.min(0.036, r.h * 0.05), 7)))
  if (foot !== null) return
  const best = rows.reduce((a, b) => (b.y > a.y ? b : a)), last = rows.reduce((a, b) => (b.y < a.y ? b : a))
  arms(put, 'a', x0, x1, best.y - best.h * 0.22, wall, true); if (rows.length > 1) arms(put, 'b', x0, x1, last.y - last.h * 0.78, wall)
}
/** Posts with a round knob on top. On the ground they have a foot across and a brace, so that they don't fall over. */
function posts(put: Put, xs: number[], low: number, top: number, t: number, foot: number | null, knob = true): void {
  xs.forEach((x, i) => {
    put('post' + i, 'post', wood([[x, low + (foot === null ? 0 : 0.1), OUT], [x + 0.006, (low + top) / 2, OUT], [x, top, OUT]], t, t * 1.15, [0, 0, 1], { seed: 'post' + i, n: 2, edge: t * 0.2, crooked: 0.008, chip: 0.02 }))
    if (knob) put('knob' + i, 'iron', moved(lathe([[t * 0.36, 0], [t * 0.42, t * 0.2], [t * 0.3, t * 0.34], [t * 0.5, t * 0.62], [t * 0.34, t * 0.95], [0, t * 1.06]], 10), shift([x, top - 0.01, OUT])))
    if (foot === null) return
    put('foot' + i, 'foot', wood([[x, low + 0.075, OUT - 0.5], [x, low + 0.075, OUT + 0.42]], t * 1.25, 0.15, [0, 1, 0], { seed: 'foot' + i, n: 1, edge: 0.03, crooked: 0.01, chip: 0.03 }))
    const up = low + Math.min(0.75, (top - low) * 0.5); put('brace' + i, 'post', wood([[x, low + 0.12, OUT - 0.44], [x, up, OUT - 0.04]], t * 0.6, t * 0.6, [0, 0, 1], { seed: 'brace' + i, n: 1, edge: 0.015, chip: 0.01 }))
  })
}
/** A flat iron along the back and two arms from it into the wall, as far out to the sides as there is wall. stay: with a tie rod that comes down from higher up. */
function arms(put: Put, key: string, x0: number, x1: number, y: number, wall: Wall, stay = false): void {
  put('rail' + key, 'iron', loaf(FACE, rect(x0, y - 0.035, x1, y + 0.035), OUT - 0.24, OUT - 0.19, 0.01))
  const steps = 8, find = (from: number, way: number): [number, number] | null => { for (let i = 0; i <= steps; i++) { const x = from + (way * (x1 - x0) * 0.46 * i) / steps, z = wall(x, y); if (z !== null) return [x, z] } return null }
  ;[find(x0, 1), find(x1, -1)].forEach((spot, i) => {
    if (!spot) return; const [x, z] = spot, k = key + i
    put('arm' + k, 'iron', rod([[x, y, z - 0.1], [x, y, OUT - 0.2]], 0.035, 7)); plate(put, k, x, y, z)
    const z2 = stay ? wall(x, y + 0.95) : null; if (z2 === null) return
    put('stay' + k, 'iron', rod([[x, y + 0.95, z2 - 0.05], [x, y + 0.03, OUT - 0.2]], 0.024, 6)); plate(put, k + 's', x, y + 0.95, z2)
  })
}
function plate(put: Put, k: string, x: number, y: number, z: number): void {
  put('plate' + k, 'iron', loaf(FACE, rect(x - 0.1, y - 0.15, x + 0.1, y + 0.15), z - 0.03, z + 0.03, 0.015))
  for (const s of [-1, 1]) put('nail' + k + s, 'nail', bolt([x, y + s * 0.1, z + 0.03], [0, 0, 1], 0.028))
}

/** Small ones under the sign: two ropes from its lower beam (y = 0), and a rod from rope to rope for every row. scale: how many metres of the world one of ours is. */
export function ladder(put: Put, rows: Row[], scale: number): void {
  const x0 = Math.min(...rows.map(r => r.x0)) - 0.12, x1 = Math.max(...rows.map(r => r.x1)) + 0.12, low = Math.min(...rows.map(r => r.y - r.h / 2)) - 0.12, fat = Math.max(0.03, 0.012 / scale)
  for (const x of [x0, x1]) put('rope' + x, 'rope', cord(Array.from({ length: 7 }, (_, i): V3 => [x, (low * i) / 6, OUT]), fat, { lump: 0.06, seed: 'ladder' + x }))
  rows.forEach((r, i) => put('rod' + i, 'iron', rod([[x0 - 0.05, r.y - r.h / 2, OUT], [x1 + 0.05, r.y - r.h / 2, OUT]], Math.min(0.036, r.h * 0.05), 7)))
}
/** Lanterns at different heights, each on two strings of its own. */
export function strings(put: Put, list: Row[], scale: number): void {
  const fat = Math.max(0.022, 0.009 / scale)
  list.forEach((r, i) => { for (const s of [0.25, 0.75]) { const x = r.x0 + (r.x1 - r.x0) * s; put('string' + i + s, 'rope', cord(Array.from({ length: 4 }, (_, k): V3 => [x, ((r.y - 0.02) * k) / 3, OUT]), fat, { lump: 0.04, seed: 's' + i })) } })
}

/** A frame with two chains in it. The big lantern between them climbs up on the chains: they go in at its top and come out below. */
export function hoist(put: Put, key: string, r: Row, to: number, foot: number | null, wall: Wall): void {
  const t = 0.16, x0 = r.x0 - t / 2 - 0.06, x1 = r.x1 + t / 2 + 0.06, top = to + 0.55, low = foot ?? r.y - r.h - 0.25, end = r.y - r.h - 0.12, side = Math.min(0.34, (r.x1 - r.x0) * 0.16)
  posts((n, of, S) => put(n + key, of, S), [x0, x1], low, top - 0.1, t, foot)
  put('beam' + key, 'post', wood([[x0 - 0.22, top, OUT], [(x0 + x1) / 2, top - 0.015, OUT], [x1 + 0.22, top, OUT]], 0.2, 0.24, [0, 0, 1], { seed: 'beam' + key, n: 2, edge: 0.035, crooked: 0.01, chip: 0.04 }))
  if (foot === null) put('sill' + key, 'post', wood([[x0, low + 0.06, OUT], [x1, low + 0.06, OUT]], 0.12, 0.16, [0, 0, 1], { seed: 'sill' + key, n: 1, edge: 0.025, crooked: 0.008 }))
  for (const x of [r.x0 + side, r.x1 - side]) {
    put('band' + key + x, 'iron', loaf(FACE, rect(x - 0.06, top - 0.13, x + 0.06, top + 0.12), OUT - 0.14, OUT + 0.14, 0.015))
    const n = Math.round((top - 0.12 - end) / LINK), h = (top - 0.12 - end) / n, tall = h / 2 + 0.028
    for (let i = 0; i < n; i++) put('link' + key + i + x, 'chain', rod(Array.from({ length: 9 }, (_, k): V3 => { const a = (k / 8) * Math.PI * 2, u = Math.cos(a) * 0.052, y = end + (i + 0.5) * h + Math.sin(a) * tall; return i % 2 ? [x + u * 0.2, y, OUT + u] : [x + u, y, OUT + u * 0.2] }), 0.018, 4))
  }
  if (foot === null) { arms(put, key + 'l', x0, x1, low + 0.3, wall); arms(put, key + 't', x0, x1, top - 0.3, wall) }
}
const LINK = 0.17

/** Poles as high as their numbers, on one beam. */
export function poles(put: Put, list: Row[], base: number, foot: number | null, wall: Wall): void {
  const x0 = Math.min(...list.map(r => r.x0)) - 0.1, x1 = Math.max(...list.map(r => r.x1)) + 0.1
  put('sole', 'foot', wood([[x0, base + 0.09, OUT], [(x0 + x1) / 2, base + 0.085, OUT], [x1, base + 0.09, OUT]], 0.18, 0.34, [0, 0, 1], { seed: 'sole', n: 3, edge: 0.03, crooked: 0.012, chip: 0.04 }))
  list.forEach((r, i) => {
    const x = (r.x0 + r.x1) / 2, top = r.y - r.h + 0.03
    put('pole' + i, 'iron', rod([[x, base + 0.15, OUT], [x, top, OUT]], 0.045, 8)); put('collar' + i, 'iron', moved(lathe([[0.12, 0], [0.12, 0.05], [0.07, 0.09], [0.05, 0.16]], 10), shift([x, base + 0.17, OUT])))
  })
  if (foot === null) arms(put, 'p', x0, x1, base + 0.09, wall)
}
