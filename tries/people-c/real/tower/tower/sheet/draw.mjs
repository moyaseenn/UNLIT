// THE TOWER'S OWN SHEET, a sketch: 1024 x 512, 5.5 x 2.75 metres, so 186 dots to the metre everywhere. Dial, maker's plate, loudspeaker cloth, lace, the title of the book it stands on, chalk.
// Every letter is built from strokes right here, no font. Run: node tower/sheet/draw.mjs   ->   sheet/tower-sheet.png (and -big.png, twice the size, to look at)
import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
const HERE = '/Users/yaseenmo/Developer/unlit-try/tower/tower/sheet'
const draw = () => {
  const K = 4, W = 1024 * K, H = 512 * K, M = W / 5.5, cv = document.createElement('canvas'); cv.width = W; cv.height = H; let c = cv.getContext('2d')
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pm = a => (rnd() * 2 - 1) * a, mix = (a, b, t) => a + (b - a) * t, D = Math.PI / 180
  const wave = () => { const p = [rnd() * 9, rnd() * 9, rnd() * 9]; return t => Math.sin(t * 1.7 + p[0]) * .5 + Math.sin(t * 3.9 + p[1]) * .3 + Math.sin(t * 8.3 + p[2]) * .2 }
  const poly = (l, col) => { c.fillStyle = col; c.beginPath(); l.forEach(([x, y], i) => i ? c.lineTo(x * M, y * M) : c.moveTo(x * M, y * M)); c.closePath(); c.fill() }
  /** a brush stroke along points: w(t) = its width, a little unsteady */
  const brush = (l, w, col, map = p => p, shake = .06) => { const n = wave(), m = wave(), L = [], R = [], N = l.length - 1; l.forEach((p, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(N, i + 1)], x = b[0] - a[0], y = b[1] - a[1], d = Math.hypot(x, y) || 1, q = (typeof w === 'function' ? w(i / N) : w) / 2; L.push(map([p[0] - y / d * q * (1 + shake * n(i * .7)), p[1] + x / d * q * (1 + shake * n(i * .7))])); R.push(map([p[0] + y / d * q * (1 + shake * m(i * .7)), p[1] - x / d * q * (1 + shake * m(i * .7))])) }); poly([...L, ...R.reverse()], col) }
  const seg = (a, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => [mix(a[0], b[0], i / n), mix(a[1], b[1], i / n)])
  const arc = (cx, cy, rx, ry, a0, a1, n = 22) => Array.from({ length: n + 1 }, (_, i) => { const a = mix(a0, a1, i / n) * D; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] })
  // ---- the letters: height 1, y up. T = fat stroke, t = thin one. The fat and thin of old radio dials
  const T = .235, t = .125, fatLeft = q => mix(t * 1.05, T * 1.08, Math.sin(q * Math.PI) ** 2)
  const G = {
    A: [.8, [[seg([.03, -.05], [.4, 1.02]), t], [seg([.4, 1.05], [.76, -.05]), T], [seg([.16, .27], [.62, .27]), t]]], C: [.72, [[arc(.42, .5, .34, .44, 48, 312), fatLeft]]],
    D: [.78, [[seg([.12, 0], [.12, 1]), T], [[[.12, .94], [.3, .94], ...arc(.32, .5, .35, .44, 90, -90, 18), [.12, .06]], q => mix(t, T, Math.sin(q * Math.PI) ** 2)]]], E: [.6, [[seg([.12, 0], [.12, 1]), T], [seg([.12, .935], [.56, .935]), t], [seg([.12, .53], [.48, .53]), t], [seg([.12, .065], [.58, .065]), t]]],
    F: [.58, [[seg([.12, 0], [.12, 1]), T], [seg([.12, .935], [.56, .935]), t], [seg([.12, .5], [.46, .5]), t]]], G: [.8, [[arc(.42, .5, .34, .44, 48, 330), fatLeft], [seg([.44, .43], [.76, .43]), t], [seg([.68, .43], [.68, .08]), T * .8]]],
    H: [.8, [[seg([.12, 0], [.12, 1]), T], [seg([.7, 0], [.7, 1]), T * .8], [seg([.12, .53], [.7, .53]), t]]], I: [.25, [[seg([.125, 0], [.125, 1]), T]]],
    L: [.58, [[seg([.12, 0], [.12, 1]), T], [seg([.12, .065], [.55, .065]), t]]], M: [1.0, [[seg([.09, 0], [.09, 1]), t], [seg([.1, 1], [.5, .1]), T * .95], [seg([.5, .1], [.88, 1]), t], [seg([.88, 0], [.88, 1]), T]]], N: [.82, [[seg([.09, 0], [.09, 1]), t], [seg([.1, 1], [.72, 0]), T], [seg([.74, 0], [.74, 1]), t]]],
    O: [.88, [[arc(.44, .5, .33, .44, 90, 450, 36), q => mix(t, T * 1.06, Math.abs(Math.sin(q * Math.PI * 2)) ** 1.6)]]], R: [.76, [[seg([.12, 0], [.12, 1]), T], [[[.12, .94], [.34, .94], ...arc(.36, .71, .26, .23, 90, -90, 14), [.12, .48]], q => mix(t, T * .95, Math.sin(q * Math.PI) ** 2)], [seg([.36, .5], [.7, -.04]), T]]],
    S: [.66, [[[...arc(.33, .73, .24, .21, 35, 250, 14), ...arc(.33, .28, .26, .22, 75, -145, 16)], q => mix(t, T * 1.05, Math.sin(q * Math.PI) ** 2)]]], T: [.7, [[seg([.0, .935], [.7, .935]), t], [seg([.35, 0], [.35, .95]), T]]], U: [.8, [[[...seg([.12, 1], [.12, .36], 6), ...arc(.4, .36, .28, .3, 180, 360, 14), ...seg([.68, .36], [.68, 1], 6)], q => mix(T, t, Math.min(1, q * 1.4))]]],
    W: [1.12, [[seg([.05, 1.05], [.3, -.03]), T], [seg([.3, -.03], [.56, .98]), t], [seg([.56, .98], [.82, -.03]), T], [seg([.82, -.03], [1.07, 1.05]), t]]], Y: [.76, [[seg([.03, 1.04], [.38, .44]), T], [seg([.73, 1.04], [.38, .44]), t], [seg([.38, 0], [.38, .5]), T]]],
    '&': [.86, [[[[.8, .02], [.56, .32], [.3, .62], ...arc(.38, .8, .16, .15, 200, -20, 10), [.5, .68], [.24, .5], ...arc(.32, .27, .24, .22, 130, 300, 10), [.62, .2], [.78, .5]], q => t * 1.15]]], ' ': [.42, []], '.': [.3, [[seg([.15, .4], [.15, .56]), T * .9]]],
  }
  const wide = (s, gap) => [...s].reduce((a, ch) => a + G[ch][0] + gap, -gap)
  /** writes s. place(u, v): u along the line in letter heights from the middle, v up from the base line, 0..1 */
  const write = (s, gap, place, col, o = {}) => { let x = -wide(s, gap) / 2; for (const ch of s) { const [w, st] = G[ch], up = pm(o.dance ?? .012), tip = pm(o.tip ?? .015); for (const [l, q] of st) { const f = ([a, b]) => place(x + a + b * tip, Math.max(o.free ? -9 : 0, Math.min(o.free ? 9 : 1, b)) + up); brush(l, typeof q === 'function' ? k => q(k) * (o.fat ?? 1) : q * (o.fat ?? 1), col, f, o.shake ?? .05) } x += w + gap } }
  /** soft-edged but flat blotches, the way the walls are painted */
  const blot = (x, y, rx, ry, col, n = 18) => { const w = wave(); poly(Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, k = 1 + .28 * w(i * 1.3); return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k] }), col) }
  const box = (x, y, w, h, f) => { c.save(); c.beginPath(); c.rect(x * M, y * M, w * M, h * M); c.clip(); f(); c.restore() }

  // ================= 1. the dial, 4.12 x 2.06, middle of the circle at its foot
  const cx = 2.06, cy = 2.06, at = (r, deg) => [cx + Math.sin(deg * D) * r, cy - Math.cos(deg * D) * r], ring = (r, w, col, a0 = -90, a1 = 90) => brush(Array.from({ length: 81 }, (_, i) => at(r, mix(a0, a1, i / 80))), w, col, p => p, .25)
  c.save(); c.beginPath(); c.arc(cx * M, cy * M, 2.03 * M, Math.PI, 0); c.closePath(); c.clip()
  c.fillStyle = '#efb14c'; c.fillRect(0, 0, 4.12 * M, 2.06 * M); for (const [r, col] of [[1.97, '#ffdb82'], [1.62, '#ffe298'], [1.2, '#ffe9ac'], [.86, '#fff3ce']]) { const w = wave(); poly(Array.from({ length: 61 }, (_, i) => at(r * (1 + .03 * w(i * .5)), -92 + 184 * i / 60)), col) }
  for (let i = 0; i < 26; i++) { const a = pm(86), r = .7 + rnd() * 1.2, [x, y] = at(r, a); blot(x, y, .1 + rnd() * .16, .02 + rnd() * .03, ['#ffe39a', '#ffedb8', '#f8c866'][i % 3]) }
  for (let i = 0; i < 7; i++) { const [x, y] = at(1.0 + rnd() * .9, pm(84)); blot(x, y, .02 + rnd() * .03, .018 + rnd() * .02, '#cf8f3c', 9) } // age spots
  const INK = '#16212c', name = 'RADIO TOWER', gap = .11, r0 = 1.345, h = .53, A = 139 // from edge to edge in degrees
  const main = c, layer = document.createElement('canvas'); layer.width = W; layer.height = H; c = layer.getContext('2d')
  write(name, gap, (u, v) => at(r0 + v * h, u / wide(name, gap) * A), INK, { dance: .012, tip: .01, shake: .06, fat: 1.0 })
  c.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 90; i++) { const a = pm(70), r = r0 + rnd() * h, l = .03 + rnd() * .1, [x, y] = at(r, a); brush([[x, y], [x + l * .5, y + pm(.01)], [x + l, y + pm(.015)]], q => .012 * Math.sin(q * Math.PI) + .002, i % 4 ? '#2a3f50' : '#f0bb55') } c = main; c.drawImage(layer, 0, 0)
  ring(1.285, .02, INK); ring(1.13, .012, INK); for (let a = -87; a <= 87; a += 3) { const big = Math.round((a + 87) / 3) % 5 === 4; brush([at(1.13, a + pm(.25)), at(big ? 1.285 : 1.2, a + pm(.25))], big ? .034 : .013, INK) }
  { const s = 'FOG . MORE FOG . GRANDMA . FISH', g = .16; write(s, g, (u, v) => at(.955 + v * .13, u / wide(s, g) * 144), INK, { fat: .92, shake: .03 }) }
  ring(1.955, .03, INK); { const p = [at(2.02, 76), at(1.88, 74.4), at(1.77, 77.6), at(1.64, 75.8), at(1.55, 79)]; brush(p, q => .016 * (1 - q) + .004, '#5c3a1c'); brush([p[2], at(1.72, 81.5), at(1.65, 83.5)], q => .011 * (1 - q) + .003, '#5c3a1c'); brush(p.map(([x, y]) => [x + .012, y + .012]), .005, '#fff3cf') } // the crack
  { const [x, y] = at(1.5, 82.6), k = .095; for (const s of [-1, 1]) { poly([[x, y - .1 * k], [x + s * 1.5 * k, y - .95 * k], [x + s * 1.75 * k, y + .1 * k], [x + s * .7 * k, y + .5 * k]], '#6b4a34'); poly([[x, y + .15 * k], [x + s * .95 * k, y + .35 * k], [x + s * .75 * k, y + 1.05 * k], [x + s * .12 * k, y + .6 * k]], '#8a6446') } brush([[x, y - .5 * k], [x, y + .2 * k], [x, y + .95 * k]], .03, INK) } // the moth that came in through it
  c.restore()

  // ================= 2. what is stretched behind the rays of the loudspeaker: the sky of a sunrise, one picture for the whole disc of 2.9 metres (1.25 here, so 80 dots to the metre as on the shared sheet)
  { const X = 4.2, Y = .04, S = 1.25, k = S / 2.9, sx = X + S / 2 + .06 * k, sy = Y + S / 2 + .86 * k; box(X, Y, S, S, () => { c.fillStyle = '#dd9448'; c.fillRect(X * M, Y * M, S * M, S * M)
    // from the rim to the sun every step is brighter, and each one ends in tongues that point away from the sun, as a brush would pull them
    for (const [r, col, rag, n] of [[2.5, '#efa555', .2, 46], [2.24, '#ffb964', .24, 44], [1.94, '#ffb558', .26, 40], [1.62, '#ffc263', .24, 36], [1.32, '#ffd67e', .18, 32], [1.08, '#fff0bc', .1, 28]]) { const w = wave(), at = (a, q) => [sx + Math.sin(a) * q * k, sy - Math.cos(a) * q * k]
      poly(Array.from({ length: 90 }, (_, i) => at(i / 90 * 6.2832, r * .93 + .05 * w(i * .35))), col)
      for (let i = 0; i < n; i++) { const a = (i + rnd() * .8) / n * 6.2832, l = rag * (.35 + rnd() * 1.1), q = .05 + rnd() * .07; brush([at(a, r * .8), at(a + pm(.01), r * .93), at(a + pm(.02), r * .93 + l * .6), at(a + pm(.03), r * .93 + l)], t => q * k * 2 * (1 - .82 * t ** 1.6), col) } }
    // a few long quiet strokes of light and of shade in it, and the two steps of the cone as thin broken arcs
    for (let i = 0; i < 13; i++) { const a = -1.9 + i * .3 + pm(.1), r0 = 1.05 + rnd() * .5, r1 = r0 + .35 + rnd() * .5, col = rnd() < .6 ? '#ffe5a4' : '#e79a4c'; c.globalAlpha = .5; brush([0, .3, .7, 1].map(t => { const q = r0 + (r1 - r0) * t; return [sx + Math.sin(a) * q * k, sy - Math.cos(a) * q * k] }), t => .028 * k * 2 * Math.sin(Math.min(1, t * 1.2 + .08) * Math.PI) ** .7 + .001, col); c.globalAlpha = 1 } }) }

  // ================= 3b. the crocheted top of the doily, 1.04 x .625, fits to itself on all four sides, the wood shows in its holes
  { const X = 4.0, Y = 2.1, W = 1.04, H = .625; box(X - .02, Y - .015, W + .04, H + .03, () => { c.fillStyle = '#dacfb6'; c.fillRect((X - .02) * M, (Y - .015) * M, (W + .04) * M, (H + .03) * M)
    const all = (f) => { for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) f(a * W, b * H) }, el = (x, y, rx, ry, turn, col) => { c.save(); c.translate(x * M, y * M); c.rotate(turn); c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, rx * M, ry * M, 0, 0, 7); c.fill(); c.restore() }
    const hole = (x, y, rx, ry, turn = 0) => all((a, b) => { el(X + x + a, Y + y + b, rx, ry, turn, '#2c1812'); el(X + x + a + .004, Y + y + b + .009, rx * .84, ry * .84, turn, '#754731') }), ringAt = (x, y, r, w, col) => all((a, b) => { c.strokeStyle = col; c.lineWidth = w * M; c.beginPath(); c.arc((X + x + a) * M, (Y + y + b) * M, r * M, 0, 7); c.stroke() })
    for (const [x, y] of [[W * .25, H * .25], [W * .75, H * .75]]) { hole(x, y, .03, .03); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; hole(x + Math.sin(a) * .1, y - Math.cos(a) * .1, .027, .05, a) } ringAt(x, y, .168, .014, '#b9ab8e'); for (let i = 0; i < 12; i++) { const a = (i + .5) * Math.PI / 6; hole(x + Math.sin(a) * .205, y - Math.cos(a) * .205, .024, .024) } }
    for (const [x, y] of [[W * .75, H * .25], [W * .25, H * .75]]) { hole(x, y, .022, .022); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; hole(x + Math.sin(a) * .066, y - Math.cos(a) * .066, .02, .028, a) } ringAt(x, y, .108, .01, '#c6b99c') }
    for (const x of [0, W * .5]) for (const y of [0, H * .5]) hole(x, y, .03, .03, 0) }) }

  // ================= 3. lace, three teeth wide (1.04), .7 high, the edge below
  { const X = 4.2, Y = 1.36, w = 1.04 / 3, h = .7; box(X - .02, Y, 1.08, h, () => { c.fillStyle = '#d6cab0'; c.fillRect((X - .02) * M, Y * M, 1.08 * M, h * M); for (let k = 0; k < 3; k++) { const x = X + (k + .5) * w, B = Y + h, H = '#574a49', hole = (a, b, rx, ry, turn = 0) => { c.save(); c.translate(a * M, b * M); c.rotate(turn); c.fillStyle = H; c.beginPath(); c.ellipse(0, 0, rx * M, ry * M, 0, 0, 7); c.fill(); c.restore() }
      for (let i = -2; i <= 2; i++) hole(x + Math.sin(i * 38 * D) * .098, B - .05 - Math.cos(i * 38 * D) * .078, .017, .04, i * 38 * D); hole(x, B - .046, .016, .016); for (const s of [-1, 1]) hole(x + s * w * .5, B - .13, .017, .02) // a fan in every tooth
      for (let i = 0; i < 4; i++) hole(x + (i - 1.5) * w / 4, B - .222, .019, .019); for (let r = 0; r < 5; r++) for (let i = 0; i < 3; i++) hole(x + (i - 1 + (r % 2 ? .5 : 0)) * w / 3, B - .3 - r * .072, .024, .024, 0)
      brush(Array.from({ length: 13 }, (_, i) => [x + (i / 6 - 1) * w * .5, B - .185 - .006 * Math.sin(i * 2)]), .012, '#b7a98d'); brush([[x - w / 2, B - .255], [x, B - .258], [x + w / 2, B - .255]], .012, '#b7a98d'); brush([[x - w / 2, B - .64], [x, B - .642], [x + w / 2, B - .64]], .012, '#b7a98d') } }) }

  // ================= 4. the maker's plate, 1.48 x .38
  { const X = .02, Y = 2.12, w = 1.48, h = .38; box(X, Y, w, h, () => { c.fillStyle = '#a97b31'; c.fillRect(X * M, Y * M, w * M, h * M); for (let i = 0; i < 34; i++) blot(X + rnd() * w, Y + rnd() * h, .1 + rnd() * .2, .01 + rnd() * .025, ['#c2933f', '#b88839', '#946a2a', '#d3a955'][i % 4]); const E = '#251a12'
    for (const l of [[[.05, .045], [1.43, .045]], [[1.43, .045], [1.43, .335]], [[1.43, .335], [.05, .335]], [[.05, .335], [.05, .045]]]) brush(l.map(([x, y]) => [X + x, Y + y]), .012, E)
    const line = (s, gap, long, x, y, h, fat) => write(s, gap, (u, v) => [x + u * long / wide(s, gap), y - v * h], E, { fat, shake: .03 }); line('HISS & DAUGHTERS', .16, 1.07, X + .755, Y + .208, .125, 1.0); line('RADIOS SINCE TUESDAY', .24, .92, X + .755, Y + .305, .066, 1.0)
    blot(X + 1.37, Y + .19, .034, .034, '#120c08', 12); brush([[X + 1.37, Y + .22], [X + 1.368, Y + .29], [X + 1.375, Y + .38]], q => .035 * (1 - q) + .008, '#8a4a22') }) } // the hole where the second screw was

  // ================= 5. the back of the book it stands on, 2.1 x .3
  { const X = 1.6, Y = 2.12, w = 2.1, h = .3, gold = '#d9ac55'; box(X, Y, w, h, () => { c.fillStyle = '#17666b'; c.fillRect(X * M, Y * M, w * M, h * M); for (let i = 0; i < 26; i++) blot(X + rnd() * w, Y + rnd() * h, .08 + rnd() * .2, .01 + rnd() * .02, ['#1d7579', '#135a60', '#1b6d72', '#1b6d72'][i % 11 === 0 ? 3 : i % 3])
    write('RADIOS MADE EASY', .16, (u, v) => [X + 1.05 + u * .092, Y + .215 - v * .13], gold, { fat: .95, shake: .05 }); for (const x of [.1, .122, .3, .322, 1.778, 1.8, 1.978, 2.0]) brush([[X + x, Y + .02], [X + x + .002, Y + .28]], .01, gold); for (const x of [.211, 1.889]) blot(X + x, Y + .15, .035, .045, gold, 8) }) }

  // ================= 6. chalk, thrown on the planks: Nura's days, and what to do with the door
  const chalk = (l, w = .024) => { for (let k = 0; k < 3; k++) { c.globalAlpha = .55; brush(l.map(([x, y]) => [x + pm(.004), y + pm(.004)]), q => w * (.7 + .5 * Math.sin(q * 9 + k)), '#e9e6da') } c.globalAlpha = 1 }
  for (let g = 0; g < 3; g++) { const x = .06 + g * .2, y = .06 + (g % 2) * .02; for (let i = 0; i < (g === 2 ? 2 : 4); i++) chalk(seg([x + i * .035 + pm(.004), y + pm(.01)], [x + i * .035 + pm(.008), y + .17 + pm(.012)], 5), .016); if (g < 2) chalk(seg([x - .02, y + .15], [x + .125, y + .02], 5), .016) }
  { const o = []; write('TURN', .2, (u, v) => { const p = [3.8 + u * .125, .47 - v * .15]; o.push(p); return p }, '#e9e6da', { free: true, fat: .84, dance: .06, tip: .05, shake: .16 }); chalk(Array.from({ length: 16 }, (_, i) => { const a = (200 + i * 9.4) * D; return [3.8 + Math.cos(a) * .19, .27 + Math.sin(a) * .17] }), .02); const e = [3.8 + Math.cos(341 * D) * .19, .27 + Math.sin(341 * D) * .17]; chalk([[e[0] - .075, e[1] + .0], e, [e[0] + .02, e[1] - .075]], .02) }

  // ================= 7. small things that are painted and not built: the letters on the keys, the front of the tiny radio, a nail, a brass stud, a row of stitches
  { const KEY = '#10616b', dark = '#17181f', letter = (ch, X) => { write(ch, 0, (u, v) => [X + .14 + u * .27, 2.728 - v * .27], KEY, { fat: 1.12, shake: .1, dance: 0, tip: .02 }); for (let i = 0; i < 5; i++) { const x = X + .04 + rnd() * .2, y = 2.47 + rnd() * .24; brush([[x, y], [x + .035, y + pm(.006)]], q => .006 * Math.sin(q * Math.PI), '#7fb8b4') } }
    const only = f => { const main = c, l = document.createElement('canvas'); l.width = W; l.height = H; c = l.getContext('2d'); f(); main.drawImage(l, 0, 0); c = main }
    only(() => letter('H', 1.58)); only(() => letter('E', 1.88)); only(() => letter('L', 2.18)); only(() => letter('O', 2.48))
    const disc = (x, y, r, col, n = 26) => { const w = wave(); poly(Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [x + Math.cos(a) * r * (1 + .035 * w(i * .9)), y + Math.sin(a) * r * (1 + .035 * w(i * .9 + 4))] }), col) }
    { const X = 2.8, Y = 2.445; disc(X + .135, Y + .155, .128, dark); disc(X + .135, Y + .155, .112, '#7a4a2a'); for (let i = -4; i <= 4; i++) brush([[X + .135 + i * .026, Y + .155 - Math.sqrt(Math.max(0, .0108 - (i * .026) ** 2))], [X + .135 + i * .026, Y + .155 + Math.sqrt(Math.max(0, .0108 - (i * .026) ** 2))]], .007, '#c99a55'); disc(X + .135, Y + .155, .03, dark)
      const q = [X + .365, Y + .165], half = (r, col) => poly(Array.from({ length: 19 }, (_, i) => [q[0] + Math.cos(Math.PI + i / 18 * Math.PI) * r, q[1] + Math.sin(Math.PI + i / 18 * Math.PI) * r]), col); half(.105, dark); c.save(); c.translate(0, -.008 * M); half(.088, '#ffe6a4'); c.restore(); for (let i = 1; i < 8; i++) { const a = Math.PI + i / 8 * Math.PI; brush([[q[0] + Math.cos(a) * .062, q[1] - .008 + Math.sin(a) * .062], [q[0] + Math.cos(a) * .078, q[1] - .008 + Math.sin(a) * .078]], .006, dark) } brush([[q[0], q[1] - .01], [q[0] + .03, q[1] - .068]], .012, '#c8452f')
      for (const k of [-.055, .055]) { disc(q[0] + k, Y + .235, .037, dark); disc(q[0] + k - .004, Y + .231, .026, '#e9d9b0') } }
    { const x = 3.36, y = 2.52; disc(x, y, .055, dark, 16); disc(x - .003, y - .003, .041, '#6d7086', 16); poly([[x - .033, y - .004], [x - .024, y - .027], [x + .004, y - .036], [x - .006, y - .02], [x - .018, y - .008]], '#c3c9de') }
    { const x = 3.52, y = 2.52; disc(x, y, .062, dark, 18); disc(x - .003, y - .003, .049, '#c58a2c', 18); poly([[x - .04, y - .002], [x - .03, y - .031], [x + .004, y - .043], [x - .004, y - .024], [x - .02, y - .008]], '#fbe3a0') }
    { const y = 2.6; for (let i = 0; i < 12; i++) { const x = .045 + i * .122 + pm(.004), a = pm(.006); brush([[x - .005, y + .012 + a], [x + .04, y + .016], [x + .087, y + .012 - a]], .014, '#3a1c14'); brush([[x, y + a], [x + .04, y - .003], [x + .082, y - a]], q => .021 * (.75 + .25 * Math.sin(q * Math.PI)), '#efd9a8'); disc(x - .006, y + a, .011, '#2a130e', 9); disc(x + .089, y - a, .011, '#2a130e', 9) } } }

  // ================= 8. the cloth of the wind sock: one stripe of each colour, folds along the sock (downwards here)
  for (const [Y, base, deep, pale] of [[2.1, '#1d97a3', '#126a78', '#4fc0c4'], [2.42, '#ecdcb8', '#c4a478', '#fff6dc']]) box(5.1, Y, .37, .29, () => { c.fillStyle = base; c.fillRect(5.1 * M, Y * M, .37 * M, .29 * M)
    for (const [x, w, col] of [[.03, .05, deep], [.335, .06, deep], [.11, .035, pale], [.17, .018, deep], [.215, .05, pale], [.285, .02, deep]]) brush([[5.1 + x + pm(.012), Y - .02], [5.1 + x + pm(.02), Y + .15], [5.1 + x + pm(.012), Y + .31]], q => w * (.55 + .45 * Math.sin(q * 5 + x * 20)), col) })

  const out = document.createElement('canvas'), s = window.SIZE; out.width = 1024 * s; out.height = 512 * s; const o = out.getContext('2d'); o.imageSmoothingQuality = 'high'; o.drawImage(cv, 0, 0, out.width, out.height); return out.toDataURL('image/png')
}
const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log(String(e)))
for (const [s, n] of [[1, 'tower-sheet.png'], [2, 'tower-sheet-big.png']]) { await p.evaluate(s => { window.SIZE = s }, s); const u = await p.evaluate(draw); writeFileSync(HERE + '/' + n, Buffer.from(u.split(',')[1], 'base64')) }
await b.close(); console.log(HERE + '/tower-sheet.png')
