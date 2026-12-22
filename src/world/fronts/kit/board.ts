// @ts-nocheck
// The boards of the harbour in the painted town: fat planks in the purple of the shops' signs, the name painted on them in the same letters, with the same room on every side.
// What holds a board is what kit.board() always had: two poles, legs on a roof, chains, or the wall right behind it.
import { Make } from '../../make'
import { bolt, cut, dice, mix, rod } from '../tower/kit'
import { plank, wood } from '../tower/forms'
import { NAME_BOARD, longOf } from './letters'

const Z = [0, 0, 1], UP = [0, 1, 0]
export function nameBoard(k, x, y, z, text, size, o) {
  const p = k.p, m = new Make(p, 3), r = dice('board' + text), list = [], rules = {}, put = (rule, S, crease = 38) => { const name = `b${list.length}~`; list.push({ name, S, crease }); rules[name] = rule }
  // on two poles the planks run from one to the other, so they are what the poles carry; everywhere else the board is as long as its name
  const x0 = o.poles ? o.poles[0] - 0.34 - x : 0, x1 = o.poles ? o.poles[1] + 0.34 - x : 0, most = o.poles ? x1 - x0 : o.w * 1.12, one = longOf(text, 1), s = Math.min(size, most / (one + 1.3)), room = s * 0.65, w = o.poles ? most : one * s + 2 * room, h = s + 2 * room * 0.72, cx = o.poles ? (x0 + x1) / 2 : 0, front = o.poles ? 0.24 : 0.04
  p.group(() => {
    p.move(x, y, z)
    const n = h > 1.2 ? 3 : h > 0.72 ? 2 : 1, wood_ = o.wood ?? 'wood'
    for (let i = 0; i < n; i++) { const a = (h * i) / n, b = (h * (i + 1)) / n, d = r.s(0.05) * (n > 1 ? 1 : 0); put([`${NAME_BOARD} board`, { wear: 0.6, lines: 0.5, ink: n > 1 ? 1.5 : 1.9, seed: 0 }], plank([cx - w / 2 + d, (a + b) / 2, front - 0.08], [cx + w / 2 + d + r.s(0.03), (a + b) / 2, front - 0.08], b - a - 0.012, 0.15, Z, { n: 5, m: 2, seed: text + i, edge: 0.04, chip: 0.05, crooked: 0.012, wide: t => 1 + 0.015 * Math.sin(t * 7 + i) })) }
    if (h > 0.72) { // a big one gets a little roof against the rain: one fat bent beam on top, and one it stands on
      const L = w / 2 + (o.poles ? 0.24 : 0.12), bow = o.crest === 'round' ? 0.22 : 0.05
      put([`${wood_} planks`, { wear: 0.25, lines: 0.42, ink: 2 }], wood([[cx - L, h + 0.06, front - 0.04], [cx - L * 0.4, h + 0.06 + bow, front - 0.04], [cx + L * 0.45, h + 0.06 + bow * 0.94, front - 0.04], [cx + L, h + 0.03, front - 0.04]], 0.26, 0.42, Z, { seed: text + 'top', m: 2, edge: 0.07, chip: 0.06, crooked: 0.02 }))
      put([`${wood_} planks`, { wear: 0.25, lines: 0.42, ink: 1.8 }], wood([[cx - L * 0.98, -0.1, front - 0.05], [cx, -0.13, front - 0.05], [cx + L * 0.97, -0.09, front - 0.05]], 0.2, 0.32, Z, { seed: text + 'low', m: 2, edge: 0.06, chip: 0.05, crooked: 0.015 }))
    }
    // two iron straps hold the planks together, a bolt in every plank
    const straps = o.poles ? [o.poles[0] - x, o.poles[1] - x] : [cx - w / 2 + room * 0.42, cx + w / 2 - room * 0.42]
    if (n > 1) for (const q of straps) { put(['iron metal', { wear: 0.5, lines: 0.4, ink: 1 }], cut([[q - 0.055, 0.03], [q + 0.055, 0.03], [q + 0.05, h - 0.03], [q - 0.05, h - 0.03]], front - 0.006, front + 0.016, 0.008)); for (let i = 0; i < n; i++) put(['iron metal', { wear: 0.4, ink: 0.86 }], bolt([q, (h * (i + 0.5)) / n, front + 0.016], Z, 0.036, 0.03, 7)) }
    else for (const q of [cx - w / 2 + 0.09, cx + w / 2 - 0.09]) put(['iron metal', { wear: 0.4, ink: 0.86 }], bolt([q, h * 0.5, front], Z, 0.026, 0.026, 7))
    for (const q of straps) {
      if (o.legs) { const X = mix(q, cx, 0.12), foot = -o.legs - 0.1; put([`${wood_} planks`, { wear: 0.25, lines: 0.42, ink: 1.6 }], wood([[X, foot, front - 0.24], [X + r.s(0.02), foot * 0.4, front - 0.24], [X, h * 0.86, front - 0.24]], 0.17, 0.16, Z, { seed: text + 'leg' + q, m: 2, edge: 0.04, crooked: 0.012 })); put(['iron metal', { wear: 0.5, lines: 0.4, ink: 1.2 }], rod([[X, h * 0.3, front - 0.3], [X, foot + 0.04, front - 0.86]], 0.035, 6)); put(['iron metal', { wear: 0.5, lines: 0.4, ink: 1 }], cut([[X - 0.13, foot - 0.01], [X + 0.13, foot - 0.01], [X + 0.13, foot + 0.05], [X - 0.13, foot + 0.05]], front - 0.98, front - 0.12, 0.01)) }
      else if (o.hang) { const top = h > 0.72 ? h + 0.16 : h - 0.02; k.eye([q, top, front - 0.06], UP); k.chain([q, h + 0.1 + o.hang, front - 0.06], [q, top + 0.13, front - 0.06]) }
    }
    m.pieces(list, rules)
    k.words(cx, h / 2 - s / 2, front + 0.012, text, s, { mat: 'bone' })
  })
  k.n.veils.push(...m.veils)
}
