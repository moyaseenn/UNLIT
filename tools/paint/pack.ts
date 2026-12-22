// Turns the painted planes into the one picture the game carries:  node tools/paint/pack.ts [quality]
// Gray, because each plane is one value a dot: tone and line at full size, wear and cool at half (nobody sees the difference).
// Written to public/assets/paint/strips.webp, where the game reads it. In a try-out copy, where `public` is only a link to the real one, it goes next to the code instead (src/render/paint). cwebp comes with `brew install webp`; the result is checked in, so only the painter needs it.
import { execFileSync } from 'node:child_process'
import { lstatSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { png } from './png.ts'
import { H, W, strips } from './strips.ts'

const root = new URL('../../', import.meta.url).pathname, dir = root + '.cache/paint/', q = process.argv[2] ?? '80'
/** where each plane of layer n lies on the picture: 2 full planes a row, then the half ones, 8 a row */
export const SHEET_W = W * 2
const n = strips.length, fullRows = n, halfRows = Math.ceil((n * 2) / 4), SHEET_H = fullRows * H + halfRows * (H / 2)
const o = new Uint8Array(SHEET_W * SHEET_H)
strips.forEach((s, l) => {
  const m = readFileSync(`${dir}${s.name}.mask`)
  for (let c = 0; c < 2; c++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) o[(l * H + y) * SHEET_W + c * W + x] = m[(y * W + x) * 4 + c]!
  for (let c = 0; c < 2; c++) { const k = l * 2 + c, ox = (k % 4) * (W / 2), oy = fullRows * H + Math.floor(k / 4) * (H / 2); for (let y = 0; y < H / 2; y++) for (let x = 0; x < W / 2; x++) { let v = 0; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) v += m[((y * 2 + b) * W + x * 2 + a) * 4 + 2 + c]!; o[(oy + y) * SHEET_W + ox + x] = v / 4 + 0.5 } }
})
const to = root + (lstatSync(root + 'public').isSymbolicLink() ? 'src/render/paint/' : 'public/assets/paint/'), out = to + 'strips.webp'
mkdirSync(to, { recursive: true }); writeFileSync(dir + 'strips.png', png(SHEET_W, SHEET_H, o, 1)); execFileSync('cwebp', ['-quiet', '-q', q, '-m', '6', '-sharpness', '0', dir + 'strips.png', '-o', out])
console.log(`${n} layers, ${SHEET_W} x ${SHEET_H}, quality ${q}: ${(statSync(out).size / 1e6).toFixed(2)} MB`)
