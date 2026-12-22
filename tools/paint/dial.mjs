// The glass of the Radio Tower's dial, painted anew into the tower's own sheet:
//   node tools/paint/dial.mjs [the sheet as it was painted, a png]   then   node tools/paint/own.ts tower <the picture it names>   then copy src/render/paint/own/tower.webp to public/assets/paint
// (Everything else on that sheet, lace, chalk, letters, was painted by unlit-try/tower/tower/sheet/draw.mjs. Without a png it takes the packed sheet, which gets a little rougher every time.)
// The third floor's answer hangs right in front of this dial, so it must not say anything that would be missing: the name of the house stands on the board over the door, and up here
// stand four small pictures, one for each voice the needle can find (fog, more fog, grandmother, fish), and a mast that sends. The small writing, the glass and the crack are as they were.
// Every stroke is a polygon with an unsteady hand in it, no font and no picture from anywhere.
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const K = 4, M = (1024 * K) / 5.5, D = Math.PI / 180, shapes = [] // the sheet is 1024 x 512, 5.5 x 2.75 metres. Painted four times as big and made small at the end
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pm = a => (rnd() * 2 - 1) * a, mix = (a, b, t) => a + (b - a) * t
const wave = () => { const p = [rnd() * 9, rnd() * 9, rnd() * 9]; return t => Math.sin(t * 1.7 + p[0]) * 0.5 + Math.sin(t * 3.9 + p[1]) * 0.3 + Math.sin(t * 8.3 + p[2]) * 0.2 }
const poly = (l, col) => shapes.push(`<path fill="${col}" d="M${l.map(([x, y]) => `${(x * M).toFixed(1)} ${(y * M).toFixed(1)}`).join('L')}Z"/>`)
/** a brush stroke along points: w(t) = its width, a little unsteady. map: from its own small picture onto the sheet */
const brush = (l, w, col, map = p => p, shake = 0.06) => { const n = wave(), m = wave(), L = [], R = [], N = l.length - 1; l.forEach((p, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(N, i + 1)], x = b[0] - a[0], y = b[1] - a[1], d = Math.hypot(x, y) || 1, q = (typeof w === 'function' ? w(i / N) : w) / 2; L.push(map([p[0] - (y / d) * q * (1 + shake * n(i * 0.7)), p[1] + (x / d) * q * (1 + shake * n(i * 0.7))])); R.push(map([p[0] + (y / d) * q * (1 + shake * m(i * 0.7)), p[1] - (x / d) * q * (1 + shake * m(i * 0.7))])) }); poly([...L, ...R.reverse()], col) }
const seg = (a, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => [mix(a[0], b[0], i / n), mix(a[1], b[1], i / n)]), arc = (cx, cy, rx, ry, a0, a1, n = 22) => Array.from({ length: n + 1 }, (_, i) => { const a = mix(a0, a1, i / n) * D; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] })
const blot = (x, y, rx, ry, col, n = 18) => { const w = wave(); poly(Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, k = 1 + 0.28 * w(i * 1.3); return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k] }), col) }
const cx = 2.06, cy = 2.06, at = (r, deg) => [cx + Math.sin(deg * D) * r, cy - Math.cos(deg * D) * r], ring = (r, w, col, a0 = -90, a1 = 90) => brush(Array.from({ length: 81 }, (_, i) => at(r, mix(a0, a1, i / 80))), w, col, p => p, 0.25)

// ---- the paper behind the glass: yellow at the rim, pale in the middle, a few old spots
shapes.push(`<rect fill="#efb14c" x="0" y="0" width="${4.12 * M}" height="${2.06 * M}"/>`)
for (const [r, col] of [[1.97, '#ffdb82'], [1.62, '#ffe298'], [1.2, '#ffe9ac'], [0.86, '#fff3ce']]) { const w = wave(); poly(Array.from({ length: 61 }, (_, i) => at(r * (1 + 0.03 * w(i * 0.5)), -92 + (184 * i) / 60)), col) }
for (let i = 0; i < 26; i++) { const a = pm(86), r = 0.7 + rnd() * 1.2, [x, y] = at(r, a); blot(x, y, 0.1 + rnd() * 0.16, 0.02 + rnd() * 0.03, ['#ffe39a', '#ffedb8', '#f8c866'][i % 3]) }
for (let i = 0; i < 7; i++) { const [x, y] = at(1.0 + rnd() * 0.9, pm(84)); blot(x, y, 0.02 + rnd() * 0.03, 0.018 + rnd() * 0.02, '#cf8f3c', 9) }

// ---- five small pictures. Each one is a metre and a bit wide in its own measure, u to the right, v up, and stands on the arc at its angle
const INK = '#16212c', PALE = '#fff3d6', SHADE = '#e9bd6c', RED = '#c9492f', taper = w => t => w * (0.35 + 0.65 * Math.sin(Math.min(1, Math.max(0, t * 1.04 - 0.02)) * Math.PI) ** 0.6)
const on = (deg, s, mid = 0.45, turn = 1) => { const [x, y] = at(1.61, deg), c = Math.cos(deg * turn * D), q = Math.sin(deg * turn * D); return ([u, v]) => [x + (u * c + (v - mid) * q) * s, y + (u * q - (v - mid) * c) * s] } // mid: which height of it lies in the middle of the arc. turn: 1 stands on the arc, less stays more upright
const fill = (l, col, P) => poly(l.map(P), col)
const cloud = (x, y, k, P) => { // three heads and a flat foot
  const l = [...arc(x - 0.36 * k, y + 0.17 * k, 0.21 * k, 0.19 * k, 250, 78, 12), ...arc(x - 0.03 * k, y + 0.33 * k, 0.29 * k, 0.26 * k, 158, 24, 14), ...arc(x + 0.36 * k, y + 0.17 * k, 0.22 * k, 0.2 * k, 96, -76, 12)], a = l[0], b = l[l.length - 1]
  fill(l, PALE, P); fill([...arc(x + 0.34 * k, y + 0.17 * k, 0.2 * k, 0.18 * k, 30, -78, 8), ...seg(b, a, 6), ...arc(x + 0.02 * k, y - 0.06 * k, 0.44 * k, 0.15 * k, 180, 40, 8)], SHADE, P)
  brush(l, 0.075, INK, P); brush(seg([a[0] - 0.03, a[1] + 0.005], [b[0] + 0.03, b[1]], 8), 0.075, INK, P); brush(arc(x - 0.02 * k, y + 0.3 * k, 0.16 * k, 0.13 * k, 170, 70, 6), taper(0.035), INK, P)
}
const mist = (x0, x1, y, P, w = 0.075) => brush(Array.from({ length: 23 }, (_, i) => [mix(x0, x1, i / 22), y + 0.032 * Math.sin((i / 22) * Math.abs(x1 - x0) * 11)]), taper(w), INK, P, 0.12)
{ const P = on(-62, 0.46, 0.5, 0.35); cloud(0.02, 0.5, 1, P); mist(-0.6, 0.36, 0.28, P); mist(-0.5, 0.4, 0.12, P) }
{ const P = on(-23, 0.49, 0.46); cloud(-0.42, 0.6, 0.86, P); cloud(0.36, 0.46, 1.06, P); mist(-0.92, -0.2, 0.46, P, 0.06); mist(-0.86, 0.5, 0.27, P); mist(-0.5, 0.9, 0.13, P); mist(-0.78, 0.36, 0.0, P) }
{ const P = on(5, 0.49, 0.52) // the mast: two legs, three rungs, and what it sends
  brush(seg([-0.17, -0.02], [-0.015, 0.66]), 0.055, INK, P); brush(seg([0.17, -0.02], [0.015, 0.66]), 0.055, INK, P); for (const [v, w] of [[0.12, 0.13], [0.3, 0.09], [0.47, 0.05]]) brush(seg([-w, v], [w, v], 4), 0.034, INK, P); brush(seg([-0.13, 0.12], [0.09, 0.3], 4), 0.026, INK, P)
  fill(arc(0, 0.75, 0.075, 0.075, 0, 360, 14), RED, P); brush(arc(0, 0.75, 0.08, 0.08, 0, 360, 18), 0.035, INK, P); for (const [r, w] of [[0.2, 0.05], [0.34, 0.056], [0.48, 0.05]]) for (const s of [0, 180]) brush(arc(0, 0.75, r, r, s - 38, s + 38, 9), taper(w), INK, P) }
{ const P = on(28.5, 0.5, 0.5) // grandmother: a bun, round glasses, and she's pleased
  { const l = [[-0.2, 0.2], [0.2, 0.2], [0.36, 0.03], [0.3, -0.04], [0.15, 0.0], [0, -0.05], [-0.15, 0.0], [-0.3, -0.04], [-0.36, 0.03]]; fill(l, RED, P); brush([...l, l[0]], 0.05, INK, P) }
  fill(arc(0, 0.87, 0.14, 0.125, 0, 360, 16), SHADE, P); brush(arc(0, 0.87, 0.14, 0.125, 0, 360, 20), 0.055, INK, P); brush(arc(0, 0.86, 0.075, 0.06, 200, -40, 8), 0.028, INK, P)
  fill(arc(0, 0.42, 0.33, 0.35, 0, 360, 24), PALE, P); fill([...arc(0, 0.42, 0.35, 0.37, 188, -8, 16), ...arc(0.17, 0.44, 0.17, 0.2, 0, 100, 7), ...arc(-0.17, 0.44, 0.17, 0.2, 80, 180, 7)], SHADE, P); brush([...arc(0.17, 0.44, 0.17, 0.2, 0, 96, 8), ...arc(-0.17, 0.44, 0.17, 0.2, 84, 180, 8)], 0.04, INK, P)
  for (const s of [-1, 1]) { fill(arc(s * 0.2, 0.29, 0.06, 0.05, 0, 360, 10), '#ee9a68', P); fill(arc(s * 0.135, 0.42, 0.11, 0.105, 0, 360, 16), '#ffffff', P); brush(arc(s * 0.135, 0.42, 0.11, 0.105, 0, 360, 20), 0.04, INK, P); fill(arc(s * 0.13, 0.415, 0.032, 0.038, 0, 360, 9), INK, P); brush(arc(s * 0.35, 0.36, 0.035, 0.035, 0, 360, 9), 0.03, INK, P) }
  brush(seg([-0.035, 0.43], [0.035, 0.43], 3), 0.036, INK, P); brush(arc(0, 0.27, 0.12, 0.085, 200, 340, 9), taper(0.045), INK, P); brush(arc(0, 0.42, 0.33, 0.35, 0, 360, 36), 0.066, INK, P)
}
{ const P = on(62.5, 0.46, 0.44, 0.42) // the fish looks up at what it breathes out
  const up = Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [mix(-0.42, 0.5, t), 0.4 + 0.27 * Math.sin(t ** 0.8 * Math.PI) ** 0.85] }), low = up.map(([x, y]) => [x, 0.4 - (y - 0.4) * 0.92]).reverse(), tail = [[-0.4, 0.44], [-0.56, 0.6], [-0.72, 0.68], [-0.65, 0.41], [-0.72, 0.13], [-0.55, 0.2], [-0.4, 0.37]]
  fill([...up, ...low], PALE, P); fill([...low.slice(1, -1), ...Array.from({ length: 9 }, (_, i) => [mix(-0.34, 0.42, i / 8), 0.31 - 0.03 * Math.sin((i / 8) * Math.PI)])], SHADE, P); fill(tail, RED, P); brush([...tail, tail[0]], 0.05, INK, P); brush([...up, ...low], 0.066, INK, P)
  brush(arc(0.1, 0.4, 0.09, 0.19, 62, -62, 8), taper(0.045), INK, P); for (const [x, y] of [[-0.06, 0.47], [-0.06, 0.32], [-0.2, 0.4], [-0.31, 0.45]]) brush(arc(x - 0.03, y, 0.045, 0.055, 70, -70, 5), taper(0.032), INK, P); fill(arc(0.31, 0.47, 0.05, 0.05, 0, 360, 12), INK, P); fill(arc(0.323, 0.485, 0.016, 0.016, 0, 360, 7), '#ffffff', P)
  fill([[-0.06, 0.66], [0.02, 0.84], [0.2, 0.8], [0.16, 0.66]], RED, P); brush([[-0.08, 0.66], [0.02, 0.85], [0.21, 0.81], [0.18, 0.65]], 0.045, INK, P); for (const [x, y, r] of [[0.5, 0.62, 0.042], [0.4, 0.75, 0.032], [0.47, 0.88, 0.046]]) brush(arc(x, y, r, r, 0, 360, 12), 0.03, INK, P) }
for (const a of [-45, 17, 45]) { const P = on(a, 0.5), w = a === 17 ? 0.7 : 1; fill(Array.from({ length: 8 }, (_, i) => { const q = (i / 8) * Math.PI * 2 + Math.PI / 2, r = (i % 2 ? 0.05 : 0.15) * w; return [Math.cos(q) * r, 0.45 + Math.sin(q) * r * 1.25] }), RED, P) }
// dry paint: the ink lets the paper through here and there
for (let i = 0; i < 46; i++) { const [x, y] = at(1.36 + rnd() * 0.5, pm(72)), l = 0.02 + rnd() * 0.05; brush([[x, y], [x + l * 0.5, y + pm(0.008)], [x + l, y + pm(0.012)]], q => 0.007 * Math.sin(q * Math.PI) + 0.001, '#f6cf83') }

// ---- the scale, its small writing, the rim, the crack and the moth that came in through it
ring(1.285, 0.02, INK); ring(1.13, 0.012, INK); for (let a = -87; a <= 87; a += 3) { const big = Math.round((a + 87) / 3) % 5 === 4; brush([at(1.13, a + pm(0.25)), at(big ? 1.285 : 1.2, a + pm(0.25))], big ? 0.034 : 0.013, INK) }
const T = 0.235, t = 0.125, fat = q => mix(t * 1.05, T * 1.08, Math.sin(q * Math.PI) ** 2), G = {
  A: [0.8, [[seg([0.03, -0.05], [0.4, 1.02]), t], [seg([0.4, 1.05], [0.76, -0.05]), T], [seg([0.16, 0.27], [0.62, 0.27]), t]]], D: [0.78, [[seg([0.12, 0], [0.12, 1]), T], [[[0.12, 0.94], [0.3, 0.94], ...arc(0.32, 0.5, 0.35, 0.44, 90, -90, 18), [0.12, 0.06]], q => mix(t, T, Math.sin(q * Math.PI) ** 2)]]],
  E: [0.6, [[seg([0.12, 0], [0.12, 1]), T], [seg([0.12, 0.935], [0.56, 0.935]), t], [seg([0.12, 0.53], [0.48, 0.53]), t], [seg([0.12, 0.065], [0.58, 0.065]), t]]], F: [0.58, [[seg([0.12, 0], [0.12, 1]), T], [seg([0.12, 0.935], [0.56, 0.935]), t], [seg([0.12, 0.5], [0.46, 0.5]), t]]],
  G: [0.8, [[arc(0.42, 0.5, 0.34, 0.44, 48, 330), fat], [seg([0.44, 0.43], [0.76, 0.43]), t], [seg([0.68, 0.43], [0.68, 0.08]), T * 0.8]]], H: [0.8, [[seg([0.12, 0], [0.12, 1]), T], [seg([0.7, 0], [0.7, 1]), T * 0.8], [seg([0.12, 0.53], [0.7, 0.53]), t]]], I: [0.25, [[seg([0.125, 0], [0.125, 1]), T]]],
  M: [1.0, [[seg([0.09, 0], [0.09, 1]), t], [seg([0.1, 1], [0.5, 0.1]), T * 0.95], [seg([0.5, 0.1], [0.88, 1]), t], [seg([0.88, 0], [0.88, 1]), T]]], N: [0.82, [[seg([0.09, 0], [0.09, 1]), t], [seg([0.1, 1], [0.72, 0]), T], [seg([0.74, 0], [0.74, 1]), t]]], O: [0.88, [[arc(0.44, 0.5, 0.33, 0.44, 90, 450, 36), q => mix(t, T * 1.06, Math.abs(Math.sin(q * Math.PI * 2)) ** 1.6)]]],
  R: [0.76, [[seg([0.12, 0], [0.12, 1]), T], [[[0.12, 0.94], [0.34, 0.94], ...arc(0.36, 0.71, 0.26, 0.23, 90, -90, 14), [0.12, 0.48]], q => mix(t, T * 0.95, Math.sin(q * Math.PI) ** 2)], [seg([0.36, 0.5], [0.7, -0.04]), T]]], S: [0.66, [[[...arc(0.33, 0.73, 0.24, 0.21, 35, 250, 14), ...arc(0.33, 0.28, 0.26, 0.22, 75, -145, 16)], q => mix(t, T * 1.05, Math.sin(q * Math.PI) ** 2)]]],
  ' ': [0.42, []], '.': [0.3, [[seg([0.15, 0.4], [0.15, 0.56]), T * 0.9]]],
}
{ const s = 'FOG . MORE FOG . GRANDMA . FISH', g = 0.16, wide = [...s].reduce((a, ch) => a + G[ch][0] + g, -g); let x = -wide / 2; for (const ch of s) { const [w, st] = G[ch], up = pm(0.012), tip = pm(0.015); for (const [l, q] of st) brush(l, typeof q === 'function' ? k => q(k) * 0.92 : q * 0.92, INK, ([a, b]) => at(0.955 + (Math.max(0, Math.min(1, b)) + up) * 0.13, ((x + a + b * tip) / wide) * 144), 0.03); x += w + g } }
ring(1.955, 0.03, INK)
{ const p = [at(2.02, 76), at(1.88, 74.4), at(1.77, 77.6), at(1.64, 75.8), at(1.55, 79)]; brush(p, q => 0.016 * (1 - q) + 0.004, '#5c3a1c'); brush([p[2], at(1.72, 81.5), at(1.65, 83.5)], q => 0.011 * (1 - q) + 0.003, '#5c3a1c'); brush(p.map(([x, y]) => [x + 0.012, y + 0.012]), 0.005, '#fff3cf') }
{ const [x, y] = at(1.5, 83.6), k = 0.085; for (const s of [-1, 1]) { poly([[x, y - 0.1 * k], [x + s * 1.5 * k, y - 0.95 * k], [x + s * 1.75 * k, y + 0.1 * k], [x + s * 0.7 * k, y + 0.5 * k]], '#6b4a34'); poly([[x, y + 0.15 * k], [x + s * 0.95 * k, y + 0.35 * k], [x + s * 0.75 * k, y + 1.05 * k], [x + s * 0.12 * k, y + 0.6 * k]], '#8a6446') } brush([[x, y - 0.5 * k], [x, y + 0.2 * k], [x, y + 0.95 * k]], 0.03, INK) }

// ---- onto the sheet: only the half moon is new, whatever lies beside it stays as it is
const dir = mkdtempSync(join(tmpdir(), 'dial-')), f = n => join(dir, n), w = Math.round(4.12 * M), h = Math.round(2.06 * M), sheet = new URL('../../public/assets/paint/tower.webp', import.meta.url).pathname
writeFileSync(f('dial.svg'), `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${shapes.join('\n')}</svg>`)
writeFileSync(f('moon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="black"/><circle cx="${cx * M}" cy="${cy * M}" r="${2.03 * M}" fill="white"/></svg>`)
const magick = (...a) => execFileSync('magick', a), small = `${Math.round(w / K)}x${Math.round(h / K)}!`
if (process.argv[2]) copyFileSync(process.argv[2], f('was.png')); else execFileSync('dwebp', ['-quiet', sheet, '-o', f('was.png')])
magick('MSVG:' + f('dial.svg'), '-filter', 'Lanczos', '-resize', small, f('dial.png')); magick('MSVG:' + f('moon.svg'), '-resize', small, '-colorspace', 'Gray', f('moon.png'))
magick(f('dial.png'), f('moon.png'), '-alpha', 'off', '-compose', 'CopyOpacity', '-composite', f('cut.png')); magick(f('was.png'), f('cut.png'), '-compose', 'over', '-composite', f('tower.png'))
console.log(f('tower.png'))
