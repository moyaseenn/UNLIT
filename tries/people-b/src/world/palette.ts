// Every material is six flat colours, chosen by hand, never computed:
// three night inks (shadow, body, moonlit) and three colours the light brings (shade, colour, glow).
import { ClampToEdgeWrapping, DataTexture, NearestFilter, RGBAFormat, UnsignedByteType } from 'three'

type Six = [string, string, string, string, string, string]
// Three night values, so a dark door and a pale wall still differ before any light arrives.
const D: [string, string, string] = ['#070a22', '#0d1236', '#232863']
const N: [string, string, string] = ['#0a0e2e', '#151b4d', '#353b86']
const L: [string, string, string] = ['#10153f', '#1f2663', '#4f51a0']

export interface MatDef { c: Six; cls?: number; emit?: number; litOnly?: number; darkOnly?: number; /** the ink for lines on it, when the usual one won't do */ line?: string }
const defs: Record<string, MatDef> = {
  // walls
  cream: { c: [...L, '#b48aa8', '#f9e6bf', '#fff5d6'] },
  bone: { c: [...L, '#c3a9c0', '#fff1d2', '#fffbea'] },
  coral: { c: [...N, '#a63c62', '#f57d5f', '#ffab80'] },
  rose: { c: [...L, '#b05c86', '#f8b096', '#ffd4b2'] },
  mustard: { c: [...N, '#a9533f', '#f1b137', '#ffd76f'] },
  mint: { c: [...L, '#478a9c', '#a4e0bd', '#d6f7d6'] },
  teal: { c: [...N, '#1d5178', '#2c9f98', '#6bceb2'] },
  brick: { c: [...D, '#6a2146', '#c44e30', '#ea7a46'] },
  plum: { c: [...D, '#38194a', '#7b3568', '#ad527a'] },
  // ground and structure
  sand: { c: [...N, '#6e4a88', '#e6ae7c', '#ffd898'] },
  stone: { c: [...N, '#574781', '#c98f8c', '#eec19a'] },
  wood: { c: [...D, '#4d2645', '#a75735', '#d98a4b'] },
  iron: { c: [...D, '#1b1a45', '#39407c', '#6165a8'] },
  leaf: { c: [...D, '#1a4d5f', '#4aa06b', '#93d280'] },
  bloom: { c: [...N, '#93275f', '#ef5a7b', '#ff9099'] },
  // the other islands bring their own
  jade: { c: [...N, '#1c5a66', '#37a88a', '#86dcb0'] },
  moss: { c: [...D, '#1f4b52', '#6a9c4e', '#aed072'] },
  rock: { c: [...N, '#39497c', '#7c8fae', '#b3c3cd'] },
  copper: { c: [...N, '#7b2c4a', '#d2693e', '#f7a668'] },
  steel: { c: [...N, '#454f84', '#8896ba', '#c4cfde'] },
  violet: { c: [...N, '#45286f', '#8b55b8', '#c08fdd'] },
  lime: { c: [...N, '#3f7550', '#b4d549', '#e4f28c'] },
  ice: { c: [...L, '#6c8dc2', '#bfe1f1', '#ecfaff'] },
  silver: { c: [...L, '#7c84b2', '#cdd5e8', '#f6f8ff'] },
  gold: { c: [...N, '#a85f32', '#f3ab33', '#ffdc80'] },
  snow: { c: [...L, '#8e96cb', '#e6ebf7', '#ffffff'] },
  // light itself. Panes stay warm in shade, because they are the light.
  pane: { c: ['#060820', '#090d2a', '#0f1438', '#ffc64b', '#ffd35c', '#ffedaa'], emit: 1 },
  paneMint: { c: ['#060820', '#090d2a', '#0f1438', '#8fdcc0', '#b9f2d2', '#e6ffe8'], emit: 1 },
  paneDark: { c: ['#060820', '#090d2a', '#0f1438', '#2a1a4a', '#3a2258', '#5a3266'] },
  glass: { c: ['#0d1238', '#1b2158', '#4f51a0', '#ffe9a0', '#fff3c4', '#fffbe6'], emit: 1 },
  fire: { c: ['#0a0e2e', '#0d1236', '#232863', '#ff8a3c', '#ffb03f', '#ffe48a'], emit: 1 },
  pool: { c: ['#0a0e2e', '#151b4d', '#353b86', '#ffd98c', '#ffe6a6', '#fff3c8'], emit: 1, litOnly: 1 },
  hearth: { c: ['#060820', '#090d2a', '#0f1438', '#a92f38', '#b8343a', '#c9443c'], emit: 1 },
  flame: { c: ['#ff7a35', '#ff7a35', '#ff7a35', '#ff6a2c', '#ff7a35', '#ff8c3e'], emit: 1, cls: 1 },
  flameIn: { c: ['#ffdf74', '#ffdf74', '#ffdf74', '#ffd35c', '#ffdf74', '#ffe88c'], emit: 1, cls: 3 },
  ember: { c: ['#0a0e2e', '#0d1236', '#232863', '#ff6a2c', '#ff7a35', '#ff8c3e'], emit: 1, cls: 1, litOnly: 1 },
  emberIn: { c: ['#0d1236', '#151b4d', '#2b3174', '#ffd35c', '#ffdf74', '#ffe88c'], emit: 1, cls: 3, litOnly: 1 },
  glow: { c: ['#fff3c6', '#fff3c6', '#fff3c6', '#fff3c6', '#fff3c6', '#fff3c6'], emit: 1, cls: 1 },
  // what is dark is only an outline: this one goes away when the light comes
  dash: { c: ['#efe1c4', '#efe1c4', '#f6e7c6', '#efe1c4', '#efe1c4', '#f6e7c6'], cls: 3, darkOnly: 1 },
  shade: { c: ['#070a22', '#070a22', '#0a0e2e', '#4b2f68', '#7d4f74', '#8d5b78'], cls: 3 },
  board: { c: ['#070a22', '#0b0f30', '#1a1f55', '#2b1338', '#3a1a45', '#552650'] },
  // answers: made of light or only drawn, the same by night and by day. front and top, then the underside
  paper: { c: ['#e8963a', '#e8963a', '#ffd06a', '#e8963a', '#e8963a', '#ffd06a'], emit: 1, cls: 1 },
  paperTop: { c: ['#fff0c4', '#fff0c4', '#fff0c4', '#fff0c4', '#fff0c4', '#fff0c4'], emit: 1, cls: 1 },
  paperInk: { c: ['#2b1238', '#2b1238', '#2b1238', '#2b1238', '#2b1238', '#2b1238'], emit: 1, cls: 3 },
  said: { c: ['#ffe39a', '#ffe39a', '#ffe39a', '#ffe39a', '#ffe39a', '#ffe39a'], emit: 1, cls: 3 },
  wrong: { c: ['#1c2050', '#1c2050', '#2c3478', '#1c2050', '#1c2050', '#2c3478'], emit: 1, cls: 1 },
  wrongInk: { c: ['#a9b8ff', '#a9b8ff', '#a9b8ff', '#a9b8ff', '#a9b8ff', '#a9b8ff'], emit: 1, cls: 3 },
  ghost: { c: ['#efe1c4', '#efe1c4', '#efe1c4', '#efe1c4', '#efe1c4', '#efe1c4'], emit: 1, cls: 3 },
  ghostPane: { c: ['#0b0f33', '#0b0f33', '#0b0f33', '#0b0f33', '#0b0f33', '#0b0f33'], emit: 1, cls: 1 },
  // the pole-lamp, the two kids and other hand-held things
  red: { c: ['#0e1236', '#1b1f55', '#4a4a98', '#9c1f3f', '#e8402b', '#ff6a3d'], cls: 1 },
  redDark: { c: ['#080b26', '#0f1440', '#2c3072', '#5f1536', '#a92838', '#cf3f38'], cls: 1 },
  navy: { c: ['#060820', '#0b0f30', '#1d2258', '#191442', '#2a2a66', '#454a90'], cls: 1 },
  stripeB: { c: ['#080b26', '#10153c', '#2a2f70', '#1f4a7a', '#2f7f9c', '#5fb4b8'], cls: 1 },
  skin: { c: ['#141a4a', '#262d6c', '#5a5aa8', '#a85a52', '#e79a6b', '#ffc38c'], cls: 1 },
  skinDark: { c: ['#0f1440', '#1c2258', '#454690', '#6e3440', '#a9603f', '#d08a55'], cls: 1 },
  skinMid: { c: ['#121848', '#212764', '#4e4f9c', '#8a4a4a', '#c98055', '#eaa672'], cls: 1 },
  skinDeep: { c: ['#0c1036', '#171c4e', '#3a3c82', '#4f2436', '#7d432f', '#a9653f'], cls: 1 },
  hair: { c: ['#060820', '#0a0e2c', '#1a1f52', '#1f1738', '#33254f', '#4d3d6b'], cls: 1 },
  cloth: { c: ['#161b4c', '#2c3274', '#6a69b4', '#c3a9c0', '#fff1d2', '#fffbea'], cls: 1 },
  blush: { c: ['#1c2258', '#2e3476', '#6a62ac', '#a8504e', '#f08a62', '#ffa67e'], cls: 3 },
  pants: { c: ['#080b26', '#10153c', '#2a2f70', '#2a3f77', '#3f6fa3', '#79a9c4'], cls: 1 },
  // people, src/world/drawn. Eyes, teeth and white hair keep some of their light at night, so there is always somebody there
  skinPale: { c: ['#171d50', '#2f3678', '#6a69b4', '#bf6f73', '#f6bd98', '#ffdfb9'] },
  skinRose: { c: ['#141a4a', '#2a3172', '#6060ae', '#b05a5e', '#f0a483', '#ffcba0'] },
  skinOlive: { c: ['#121848', '#242a69', '#5454a2', '#8f5148', '#d79a63', '#f2be82'] },
  blushDark: { c: ['#141a48', '#20265f', '#4a4a96', '#6a2a3c', '#a84c3e', '#cc6e4e'] },
  eye: { c: ['#b9b4dc', '#d8d2ea', '#efe6d2', '#d9b9bd', '#fff4dc', '#fffdf2'] },
  pupil: { c: ['#070a20', '#070a20', '#070a20', '#22102c', '#22102c', '#22102c'] },
  iris: { c: ['#10153f', '#1a2058', '#2b3174', '#4b2338', '#6d3a34', '#8a4e3a'] },
  gape: { c: ['#070a20', '#0a0e2c', '#0f1438', '#3d0f2b', '#5e1a35', '#6d2038'] },
  tongue: { c: ['#141a4a', '#20265f', '#3a3c82', '#a33a4c', '#e8705f', '#ff8f74'] },
  teeth: { c: ['#8f8cc4', '#b9b4dc', '#d8d2ea', '#d9b9bd', '#fff4dc', '#fffdf2'] },
  lens: { c: ['#2b3174', '#3a3c82', '#6a69b4', '#c9b4d0', '#fff6e2', '#fffef6'] },
  hairBrown: { c: ['#080a22', '#0f1338', '#262b66', '#3a1c34', '#6b3a33', '#92563c'] },
  hairRed: { c: ['#0a0c28', '#141846', '#33367c', '#7a2338', '#c9512c', '#ee7f3e'] },
  hairGrey: { c: ['#141a4a', '#2a3070', '#5c5da8', '#6f6390', '#a79fb8', '#cfc6d2'] },
  hairWhite: { c: ['#1c2258', '#3a4088', '#7d7cc2', '#a99ac0', '#efe4e2', '#fffaf0'] },
  hairBlond: { c: ['#10153f', '#1f2663', '#4f51a0', '#a8623c', '#e6ab4a', '#ffd67c'] },
  // what people wear: a step darker and quieter than the walls, and never the lamplighter's red
  clay: { c: [...N, '#7c3b50', '#bb6c58', '#e29a76'] },
  berry: { c: [...N, '#562149', '#9c4365', '#cb7088'] },
  wine: { c: [...D, '#40193b', '#75304c', '#a55468'] },
  ochre: { c: [...N, '#8a4a38', '#d2963a', '#f3c265'] },
  sage: { c: [...N, '#3b5c6b', '#7d9f86', '#b0cba4'] },
  pine: { c: [...D, '#173d50', '#2f7069', '#5ba48b'] },
  denim: { c: [...N, '#28356b', '#456690', '#7599b9'] },
  slate: { c: [...N, '#363a6a', '#626e93', '#94a2bc'] },
  dusk: { c: [...D, '#2c2257', '#594784', '#8a74b2'] },
  umber: { c: [...D, '#3c203f', '#73453c', '#a46d4e'] },
  oat: { c: [...L, '#957596', '#d6bd98', '#f1ddb9'] },
  // the sky, the sea and the moon keep their own inks in every state
  moon: { c: ['#f6e7c6', '#f6e7c6', '#f6e7c6', '#f6e7c6', '#f6e7c6', '#f6e7c6'], cls: 2 },
  moonEdge: { c: ['#b9925f', '#b9925f', '#b9925f', '#b9925f', '#b9925f', '#b9925f'], cls: 2 },
  moonMark: { c: ['#e2c898', '#e2c898', '#e2c898', '#e2c898', '#e2c898', '#e2c898'], cls: 3 },
  star: { c: ['#f1e3c6', '#f1e3c6', '#f1e3c6', '#f1e3c6', '#f1e3c6', '#f1e3c6'], cls: 3 },
  cloudA: { c: ['#5a559c', '#5a559c', '#5a559c', '#5a559c', '#5a559c', '#5a559c'], cls: 2 },
  cloudB: { c: ['#3a3a80', '#3a3a80', '#3a3a80', '#3a3a80', '#3a3a80', '#3a3a80'], cls: 2 },
  cloudC: { c: ['#262a68', '#262a68', '#262a68', '#262a68', '#262a68', '#262a68'], cls: 2 },
  ink: { c: ['#070a20', '#070a20', '#070a20', '#1b1030', '#1b1030', '#1b1030'] },
  moth: { c: ['#2a2c66', '#6a66ae', '#efe1c4', '#c3a9c0', '#fff1d2', '#fffbea'], cls: 1 },
  smoke: { c: ['#1f2663', '#2b3174', '#4f51a0', '#f4dfd0', '#fff1d2', '#fffbea'], litOnly: 1 },
  smokeB: { c: ['#1f2663', '#2b3174', '#4f51a0', '#c7a8c6', '#d6b8c8', '#e6cfd3'], litOnly: 1 },
}

export const MAT: Record<string, number> = {}
export const MAT_COUNT = 128
const ROWS = 8
const data = new Uint8Array(MAT_COUNT * ROWS * 4)
export const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
Object.entries(defs).forEach(([name, d], i) => {
  MAT[name] = i
  d.c.forEach((h, row) => data.set([...hex(h), 255], (row * MAT_COUNT + i) * 4))
  data.set([d.cls ?? 0, d.emit ? 255 : 0, d.litOnly ? 255 : d.darkOnly ? 128 : 0, 255], (6 * MAT_COUNT + i) * 4)
  data.set([...lineOn(d), 255], (7 * MAT_COUNT + i) * 4)
})
/** The ink a careful hand would use on this material: its own shade, much darker, never quite black. */
function lineOn(d: MatDef): [number, number, number] {
  if (d.line) return hex(d.line)
  const [r, g, b] = hex(d.c[3]), [R, G, B] = hex(d.c[4]), k = 0.40, grey = (r + g + b) / 3
  const one = (v: number, V: number): number => Math.max(0, Math.min(255, (grey + (v - grey) * 1.15) * k * 0.86 + V * 0.05))
  return [one(r, R) + 6, one(g, G) + 2, one(b, B) + 8]
}
export const matDef = (name: string) => defs[name]!

export function paletteTexture() {
  const t = new DataTexture(data, MAT_COUNT, ROWS, RGBAFormat, UnsignedByteType)
  t.minFilter = t.magFilter = NearestFilter
  t.wrapS = t.wrapT = ClampToEdgeWrapping
  t.generateMipmaps = false
  t.needsUpdate = true
  return t
}

/** Pattern numbers, shared with the shader. */
export const PAT = {
  plain: 0, cobble: 1, tile: 2, brick: 3, plankV: 4, plankH: 5, lattice: 6, stripe: 7, band: 8,
  azulejo: 9, pane: 10, bulbs: 11, ribs: 12, ashlar: 13, ink: 14, flat: 15, scale: 16, cloud: 17, zigzag: 18, moon: 19, strata: 20, tuft: 21, glyph: 22, outline: 23,
} as const

/** Cloth for people: patterns measured in centimetres, not in bricks. */
export const WEAVE = { across: 32, along: 33, dots: 34, check: 35, knit: 36, diamonds: 37, zigzag: 38 } as const

export const uniformColor = (h: string) => { const [r, g, b] = hex(h); return [r / 255, g / 255, b / 255] as [number, number, number] }
