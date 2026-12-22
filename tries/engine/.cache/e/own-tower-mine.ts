// The Radio Tower's own sheet: the dial, the maker's plate, the spine of grandmother's book, the days Nura counts in chalk.
import { grit, hex, step, clamp, dice, type Dab, type Paper, type V2 } from '../paper.ts'
import { write } from '../letters.ts'

const C = (h: string): Dab => ({ c: hex(h), m: [0.5, 0, 0, 0] })
export const parts: Record<string, (p: Paper) => void> = {
  dial: p => {
    const R = 2.06, r = dice('dial'), N = grit('dial'), pol = (q: number, deg: number): V2 => { const a = (deg * Math.PI) / 180; return [R + Math.sin(a) * q, R - Math.cos(a) * q] }, arc = (q: number, a: number, b: number, n = 14, wob = 0): V2[] => Array.from({ length: n + 1 }, (_, i) => pol(q + r.s(wob), a + ((b - a) * i) / n)), far = (u: number, v: number) => Math.hypot(u - R, v - R)
    p.fill(C('#fbbd50'))
    // the brush goes round with the glass: pale near the lamp behind it, burnt orange out at the rim
    for (let k = 0; k < 170; k++) { const q = 0.25 + 1.8 * Math.sqrt(r()), a = r.f(-96, 80), l = r.f(12, 58) * (1.5 - q * 0.4), t = q / R + r.s(0.16); p.stroke(arc(q, a, a + l, 8, 0.012), r.f(0.05, 0.24), C(t < 0.42 ? r.pick(['#fff0c0', '#ffe39c', '#ffd67c']) : t < 0.72 ? r.pick(['#ffd67c', '#ffc65c', '#fdb748', '#ffdf94']) : t < 0.9 ? r.pick(['#f7a83e', '#ec9232', '#fbb548']) : r.pick(['#d9742a', '#c55c20', '#e68a30'])), { a: r.f(0.3, 0.75), soft: r.pick([[0.1, 0.8], [0.8, 0.1]]), dry: r.f(0, 0.32), taper: [0.08, 0.2], thin: 0.2, hairs: 6 }) }
    p.wash(C('#a4431a'), (u, v) => { const q = far(u, v) + 0.07 * N(u * 3, v * 3) + 0.03 * N(u * 11, v * 11); return 0.5 * step(1.86, 1.93, q) + 0.4 * step(1.95, 2.0, q) })
    p.wash(C('#cf7a2c'), (u, v) => 0.42 * step(1.86, 1.98, v + 0.06 * N(u * 4, 3) + 0.03 * N(u * 13, v * 9)))
    // a paler ring for the name
    for (let k = 0; k < 26; k++) { const a = r.f(-84, 62); p.stroke(arc(r.f(1.46, 1.82), a, a + r.f(14, 40), 8), r.f(0.09, 0.2), C(r.pick(['#ffedbd', '#ffe3a0', '#fff4d4'])), { a: r.f(0.3, 0.62), soft: 0.35, dry: r.f(0.1, 0.4), taper: [0.1, 0.25], thin: 0.3 }) }
    const on = (base: number) => (x: number, y: number): V2 => pol(base + y, (x / base) * (180 / Math.PI))
    const name = { high: 0.43, narrow: 0.84, gap: 0.13, fat: 0.2, thin: 0.2, seed: 'rt' }; write(p, 'RADIO TOWER', on(1.43), C('#fffbe8'), { ...name, off: [0.016, 0.02] }); write(p, 'RADIO TOWER', on(1.43), C('#33110d'), name)
    // the scale: two rings, short and long marks, the numbers old radios have, and a red end where it gets loud
    const dark = C('#43170f'); for (let a = -84; a < 84;) { const l = r.f(22, 50), b = Math.min(84, a + l); p.stroke(arc(1.335, a, b, 10, 0.002), 0.026, dark, { taper: [0.03, 0.05], thin: 0.4, wob: 0.3 }); p.stroke(arc(1.285, a + r.s(2), b - r.f(0, 3), 10, 0.002), 0.012, dark, { taper: [0.05, 0.1], thin: 0.3, wob: 0.3 }); a = b + 0.6 }
    p.stroke(arc(1.31, 61, 82, 8), 0.06, C('#d9301c'), { taper: [0.03, 0.05], thin: 0.7, dry: 0.12, wob: 0.2 })
    for (let k = -20; k <= 20; k++) { const a = k * 4, long = k % 5 === 0; p.stroke([pol(1.27, a + r.s(0.3)), pol(long ? 1.115 : 1.2 + r.s(0.012), a + r.s(0.3))], long ? 0.032 : 0.016, a > 58 ? C('#c22a18') : dark, { taper: [0.05, 0.3], thin: 0.5, wob: 0.3 }) }
    ;['55', '60', '70', '80', '90', '100', '120', '140', '160'].forEach((t, i) => { const a = -80 + i * 20; write(p, t, (x, y) => pol(0.925 + y, a + (x / 0.98) * (180 / Math.PI)), a > 58 ? C('#b3260f') : dark, { high: 0.165, narrow: 0.86, gap: 0.12, fat: 0.17, seed: 'n' + i }) })
    write(p, 'HISS & DAUGHTERS', on(0.715), C('#7a3416'), { high: 0.085, narrow: 0.92, gap: 0.2, fat: 0.15 })
    // glass: a long pale sweep of the sky along the upper left, and one crack
    p.stroke(arc(1.93, -72, -30, 12), 0.075, C('#fffdf2'), { a: 0.75, dry: 0.22, taper: [0.2, 0.3], thin: 0.1, soft: 0.2 }); p.stroke(arc(1.9, -22, -12, 6), 0.05, C('#fffdf2'), { a: 0.6, dry: 0.2, taper: [0.3, 0.3], thin: 0.1 })
    const crack: V2[] = [pol(2.05, -1), pol(1.84, -4.2), pol(1.74, -2.4), pol(1.56, -4.6), pol(1.46, -3)]; for (let i = 0; i + 1 < crack.length; i++) { const w = 0.02 * (1 - i * 0.15), a = crack[i]!, b = crack[i + 1]!; p.stroke([[a[0] + 0.012, a[1] + 0.006], [b[0] + 0.012, b[1] + 0.006]], w * 0.9, C('#fff8dc'), { taper: [0, 0], a: 0.9 }); p.stroke([a, b], w, C('#5c2212'), { taper: [0, 0.2], thin: 0.6 }) }
    p.stroke([crack[1]!, pol(1.88, 2), pol(1.93, 5)], 0.011, C('#5c2212'), { taper: [0, 0.8] })
  },
  plate: p => {
    const mid: V2 = [0.79, 0.19], at = (x0: number, y0: number) => (x: number, y: number): V2 => [mid[0] + x0 + x, y0 - y], cut = (t: string, y0: number, high: number, narrow: number, gap: number) => { const o = { high, narrow, gap, fat: 0.17, seed: t, rough: 0.0016 }; write(p, t, at(0, y0), C('#ffe9a8'), { ...o, off: [0.006, 0.0075] }); write(p, t, at(0, y0), C('#3a1a08'), o) }
    cut('HISS & DAUGHTERS', 0.2, 0.12, 0.76, 0.13); cut('RADIOS SINCE TUESDAY', 0.31, 0.068, 0.9, 0.17)
    p.stroke([[0.26, 0.224], [0.6, 0.222], [1.0, 0.225], [1.34, 0.223]], 0.007, C('#4a240c'), { taper: [0.1, 0.1] })
  },
  spine: p => {
    const gold = C('#ffcf6a'), G = grit('gold'), worn = (i: number) => step(-0.62, -0.3, G(p.u(i) * 9, p.v(i) * 9) + 0.35 * G(p.u(i) * 40, p.v(i) * 40)), mid = 1.045, h = p.wide
    ;([['TEA', -0.52], ['FOR', 0], ['NINE', 0.52]] as const).forEach(([t, x0]) => { write(p, t, (x, y) => [mid + x0 + x, h * 0.72 - y], gold, { high: 0.15, narrow: t === 'NINE' ? 0.78 : 0.92, gap: 0.13, fat: 0.2, thin: 0.25, seed: t, rough: 0.002, keep: worn }); for (const y of [0.12, 0.88]) p.stroke([[mid + x0 - 0.17, h * y], [mid + x0 + 0.17, h * y]], 0.012, gold, { taper: [0.1, 0.1], keep: worn, dry: 0.1 }) })
  },
  days: p => {
    const r = dice('days'), chalk = C('#efeaf4'), G = grit('chalk'), dust = (i: number) => clamp(0.55 + 0.9 * G(p.u(i) * 60, p.v(i) * 60) + 0.5 * G(p.u(i) * 17, p.v(i) * 21)); let x = 0.06
    for (const n of [5, 5, 3]) { const x0 = x; for (let k = 0; k < Math.min(4, n); k++) { const a = r.s(0.012), y = 0.06 + r.s(0.02), l = 0.31 + r.s(0.03); p.stroke([[x + a, y], [x + r.s(0.008), y + l * 0.5], [x - a, y + l]], r.f(0.02, 0.028), chalk, { a: 0.95, taper: [0.05, 0.12], thin: 0.5, dry: 0.12, wob: 0.25, keep: dust }); x += 0.068 + r.s(0.008) } if (n === 5) p.stroke([[x0 - 0.045, 0.3 + r.s(0.02)], [(x0 + x) / 2 - 0.03, 0.21], [x + 0.005, 0.1 + r.s(0.02)]], 0.025, chalk, { a: 0.95, taper: [0.05, 0.15], thin: 0.4, dry: 0.15, wob: 0.3, keep: dust }); x += 0.075 }
    p.wash(chalk, (u, v) => 0.1 * step(0.1, 0.5, G(u * 5, v * 7)) * step(0, 0.08, u) * step(p.long, p.long - 0.1, u) * step(0, 0.06, v) * step(p.wide, p.wide - 0.08, v))
  },
}
