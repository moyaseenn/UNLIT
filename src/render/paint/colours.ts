// What colour a paint has: dark, main, light, wear (what looks out where it is rubbed off), line, cool (the bluish strokes in it). Plain paint, no light in it.
// A paint is asked for by its name here, by a material's name from the palette (it gets its six worked out from the day colour), or by any plain colour like '#8f593d'.
import { ClampToEdgeWrapping, DataTexture, LinearFilter, RGBAFormat, UnsignedByteType } from 'three'
import { MAT, hex, matDef } from '../../world/palette'

export type Six = [dark: string, main: string, light: string, wear: string, line: string, cool: string]
export const PAINTS: Record<string, Six> = {
  // wood
  wood: ['#4a2316', '#98563a', '#cf8c5c', '#cf7d3e', '#170a06', '#94818c'],
  old: ['#3a2c26', '#7d6552', '#b9a284', '#a4703e', '#15100c', '#8a8894'],
  dark: ['#22130d', '#5a3423', '#94623f', '#a8602f', '#0d0605', '#6a5c68'],
  cut: ['#8a4a26', '#cf8a55', '#f0bb80', '#e0a060', '#3a1a0c', '#a88a80'],
  // painted wood and metal
  mint: ['#11706c', '#35b7a0', '#a8ecc9', '#e8702a', '#0b1010', '#7cc4dc'],
  teal: ['#0a5564', '#0f97a0', '#74dcd0', '#e8702a', '#081014', '#6fa8dc'],
  sea: ['#0c2a44', '#1d5a7c', '#5a9fb4', '#d9742e', '#060c14', '#6a90c4'],
  coral: ['#8d1c34', '#f0503f', '#ffa070', '#f2b05a', '#1a080d', '#c06a9a'],
  rose: ['#9a4a5c', '#e79a84', '#ffd3b0', '#c8643c', '#28131a', '#b28cba'],
  mustard: ['#5e2a0e', '#cc8424', '#ffe07c', '#7c4a22', '#1a0c06', '#a49a78'],
  // walls and stone
  cream: ['#a5672f', '#d6ac78', '#e2bd8c', '#a9583a', '#3a1d0e', '#bf8a50'],
  bone: ['#94808a', '#e3d3b8', '#fff4d8', '#c08a5c', '#2a1e26', '#b4b2d2'],
  stone: ['#2e211d', '#655d59', '#93817e', '#465618', '#1f1410', '#525e3e'],
  sand: ['#5c443c', '#b08e68', '#e8cc98', '#ac6636', '#20151a', '#908ab0'],
  brick: ['#552317', '#9a4f35', '#bd7650', '#b98450', '#2a120c', '#835040'],
  // metal
  steel: ['#1f1918', '#5f5353', '#b5a1a1', '#76401f', '#0b0706', '#694c40'],
  iron: ['#191412', '#4a3f3a', '#968478', '#76401f', '#090605', '#5c4034'],
  copper: ['#34100a', '#9c4024', '#f0a078', '#3e2a1e', '#140605', '#a4502a'],
  brass: ['#2c1a08', '#9a6416', '#f0be58', '#4a3416', '#120804', '#a85518'],
  // things that shine by themselves when their lamp is on (class and emit come from the palette's own glass)
  glass: ['#b4531c', '#ffbe52', '#fff0bc', '#d98a34', '#3a1a0c', '#ffe9b0'],
  // paper lanterns: deep at the rim, where one looks through the paper at a slant, pale in the middle
  lampGold: ['#a4501a', '#f09a34', '#ffe6a0', '#d98a34', '#3a1a0c', '#ffe9b0'],
  bulb: ['#f2a13a', '#ffe19c', '#fffbe8', '#d98a34', '#5a2c10', '#fff2cc'],
  lampCoral: ['#8a2418', '#e4502f', '#ffbc74', '#d98a34', '#3a100c', '#ffd0a0'],
  lampRose: ['#b8442c', '#f58e62', '#ffd9a6', '#d98a34', '#3a100c', '#ffe0c0'], // pale enough to read dark letters on it
  lampMint: ['#155c4c', '#3cb48c', '#dcf4ac', '#7aa04a', '#0c2a24', '#d8ffd8'],
  note: ['#c9a873', '#efdcb4', '#fff3d4', '#c08a5c', '#2a1e26', '#e8d8bc'],
  noteBlue: ['#9fb4bc', '#d3e3e2', '#f2f8ee', '#9a9a86', '#1e2230', '#cfe0ea'],
  // cloth, rope, green
  cloth: ['#80686a', '#dcc6a0', '#fff0cc', '#c99a6a', '#2a1b20', '#aaa4c4'],
  hemp: ['#584a30', '#a49169', '#dccf9c', '#a49169', '#22130a', '#654526'],
  leather: ['#47190f', '#a34a2a', '#e0885a', '#d6a274', '#170806', '#8c6676'],
  leaf: ['#1c4a34', '#4c9a48', '#b8dc6c', '#b07a34', '#0a1410', '#5aa0a0'],
  // plants (plants.ts), with a dark brother for what stands behind
  shore: ['#17382f', '#52845f', '#c0d684', '#c4994c', '#080f0d', '#6aa6a0'],
  shoreDark: ['#0e2623', '#325e4e', '#7fa974', '#8a6a38', '#070d0c', '#4c7c7c'],
  salt: ['#143834', '#47786a', '#b6cf96', '#a8683a', '#080f0f', '#7fb0b4'],
  ivy: ['#123424', '#457f46', '#b9cf68', '#a8682e', '#070d09', '#5a9a8a'],
  ivyDark: ['#0e2824', '#30604a', '#90b05c', '#7a4c28', '#060b09', '#4a7c74'],
  coin: ['#17392a', '#4c7f4c', '#bcd07c', '#7d7a3c', '#081009', '#74b0a0'],
  coinDark: ['#122c24', '#34603f', '#86a862', '#66633a', '#070d08', '#54887c'],
  bush: ['#1e4428', '#689a48', '#d6de7c', '#a86c34', '#090f09', '#7aa68a'],
  bushDark: ['#143022', '#3f6e3c', '#98b45c', '#7c5228', '#070c08', '#54806c'],
  bloom: ['#641a44', '#b83662', '#f28aa0', '#d8843c', '#1c0612', '#b070b0'], // the coloured leaves round the tiny flowers of a bougainvillea
  bark: ['#2a2420', '#6e6248', '#aa9c70', '#8a6a42', '#120d0a', '#7a7c84'],
  // what gets on things
  rust: ['#4a1c0c', '#9a4a1e', '#cc7a34', '#b5621f', '#1c0a05', '#7a4a44'],
  dirt: ['#2c1c16', '#6b4a34', '#c9a880', '#7a5232', '#170b08', '#5c4c58'],
  soot: ['#0c090e', '#2a2228', '#5a4c50', '#3a2c28', '#070508', '#343044'],
  moss: ['#1c3a1a', '#4f7a2c', '#a4bf4c', '#7a6a2c', '#0b130a', '#3f7a6a'],
}
const WIDE = 256, data = new Uint8Array(WIDE * 8 * 4), made = new Map<string, number>(), rgb = (c: number[]): string => '#' + c.map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('')
const mix = (a: number[], b: number[], t: number) => a.map((x, i) => x + (b[i]! - x) * t), times = (c: number[], k: number) => c.map(x => x * k)
/** six paints out of one plain colour */
export const sixOf = (c: number[], dark = mix(times(c, 0.42), [28, 22, 44], 0.25), light = mix(c, [255, 236, 200], 0.42)): Six => [rgb(dark), rgb(c), rgb(light), rgb(mix(c, [216, 104, 42], 0.7)), rgb(times(c, 0.1)), rgb(mix(c, [124, 126, 178], 0.55))]
let texture: DataTexture | undefined, next = Object.keys(MAT).length
/** Every paint one can compare a new one with, as the 18 numbers of its six colours, and the names that got a paint which stood there already. */
const shelf: [number, number[]][] = [], same = new Map<string, number>()
/**
 * A piece keeps the number of its paint in one byte, so the shelf holds 256 and a whole town wants more. A colour nobody can tell from one that stands
 * there gets that one, and the fuller the shelf, the further apart two may be. So it never runs out, and no house ever stays away because of a colour.
 */
const near = (six: Six): number | undefined => {
  const most = next >= WIDE ? Infinity : next >= 236 ? 9 : next >= 200 ? 4 : 1.5, v = six.flatMap(hex); let best = most * 18, at: number | undefined
  for (const [i, u] of shelf) { let d = 0; for (let k = 0; k < 18 && d < best; k++) d += Math.abs(u[k]! - v[k]!); if (d < best) { best = d; at = i } }
  if (at === undefined) shelf.push([next, v]); return at
}
/** The lamp is strong: paint much over 200 of 255 comes out white and flat. So no paint is paler than this: dark, main, light, wear, line, cool */
const MOST = [255, 204, 228, 214, 255, 224], tamed = (h: string, r: number): number[] => { const c = hex(h), top = Math.max(...c); return top > MOST[r]! ? times(c, MOST[r]! / top) : c }
const write = (i: number, six: Six, cls = 0, emit = 0) => { six.forEach((h, r) => data.set([...(cls || emit ? hex(h) : tamed(h, r)), 255], (r * WIDE + i) * 4)); data.set([cls, emit, 0, 255], (6 * WIDE + i) * 4); if (texture) texture.needsUpdate = true }
for (const [name, i] of Object.entries(MAT)) { const d = matDef(name), day = hex(d.c[4]); write(i, PAINTS[name] ?? sixOf(day, mix(times(day, 0.42), hex(d.c[3]), 0.35), mix(day, hex(d.c[5]), 0.8)), d.cls ?? 0, d.emit ? (/^lamp[A-Z]/.test(name) ? 150 : 255) : 0); made.set(name, i); if (!d.cls && !d.emit) shelf.push([i, (PAINTS[name] ?? sixOf(day)).flatMap(hex)]) } // 150: paper, it has ribs
/** Does it shine by itself when its lamp is on? */
export const shines = (name: string): boolean => name in MAT && !!matDef(name).emit
/** The number of a paint. A new one is mixed when it is asked for the first time. */
export function paint(name: string | Six): number {
  const key = typeof name === 'string' ? name : name.join(), was = made.get(key) ?? same.get(key); if (was !== undefined) return was
  const six = typeof name !== 'string' ? name : (PAINTS[name] ?? (/^#[0-9a-f]{6}$/i.test(name) ? sixOf(hex(name)) : undefined)); if (!six) throw new Error('no such paint: ' + name)
  const twin = near(six); if (twin !== undefined) { same.set(key, twin); return twin }
  write(next, six); made.set(key, next); return next++
}
/** Every paint that was mixed so far, and its number. Whoever builds houses beside the game (world/raise.worker.ts) mixes in another order and sends this along. */
export const mixed = (): [string, number][] => [...made]
/** How many colours stand in for one that is nearly the same. */
export const shared = (): number => same.size
/** The number a paint of theirs has here. (Six paints written by hand go by all six.) */
export const paintOf = (key: string): number => paint(key.includes(',') ? (key.split(',') as unknown as Six) : key)
/** Its own colour, red, green and blue from 0 to 1. */
export const rgbOf = (name: string | Six): [number, number, number] => { const i = (WIDE + paint(name)) * 4; return [data[i]! / 255, data[i + 1]! / 255, data[i + 2]! / 255] }
export function paintsTexture(): DataTexture {
  const t = (texture = new DataTexture(data, WIDE, 8, RGBAFormat, UnsignedByteType)); t.minFilter = t.magFilter = LinearFilter; /* between the rows dark, base and light it is one ramp */ t.wrapS = t.wrapT = ClampToEdgeWrapping; t.generateMipmaps = false; t.needsUpdate = true
  return t
}
