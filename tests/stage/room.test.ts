/** Where somebody's words hang and how the tongue of their paper gets to their mouth. Pure numbers, in dots of a page 1366 wide and 768 high. */
import { expect, test } from 'vitest'
import { along, crosses, farFrom, past, REACH, room, sideOf, tongue, type Mouth, type Room } from '../../src/stage/room'

const LETTER = 21, within = { x0: 14, y0: 14, x1: 1352, y1: 754 }, sizes = [{ w: 300, h: 80 }, { w: 230, h: 105 }, { w: 190, h: 130 }]
/** somebody who stands there and looks that way: a head as big as a man's on the street */
const face = (x: number, y: number, looks: number): Mouth => ({ x: x + looks * 11, y: y + 4, looks, near: 3.2, far: 6.8, head: { x, y, r: 13.5 } })
const all = (o: Partial<Room> & { mouth: Mouth }): Room => ({ sizes, within, keep: [], letter: LETTER, ...o })

test('close to the mouth, and never over what has to stay free', () => {
  for (const x of [60, 400, 900, 1300]) for (const y of [120, 420, 700]) for (const looks of [-1, 0, 1]) {
    const name = { x0: x - 160, y0: y - 150, x1: x + 60, y1: y - 100 }, lamp = { x0: x + 40, y0: y - 70, x1: x + 90, y1: y }, mouth = face(x, y, looks), at = room(all({ mouth, keep: [name, lamp] }))
    expect(at.free, `${x} ${y} ${looks}`).toBe(true); expect(farFrom(at, mouth, LETTER)).toBeLessThan(REACH)
    for (const k of [name, lamp]) expect(at.x0 < k.x1 && at.x1 > k.x0 && at.y0 < k.y1 && at.y1 > k.y0).toBe(false)
  }
})

test('a tongue never runs over somebody\'s eyes, wherever their paper hangs', () => {
  for (const looks of [-1, 1]) for (const [x, y] of [[300, 300], [760, 300], [400, 460], [700, 460], [330, 220], [640, 230]] as const) {
    const mouth = face(600, 420, looks), b = { x0: x, y0: y, x1: x + 230, y1: y + 80 }, t = tongue(b, mouth, LETTER), h = mouth.head!; if (b.x0 < h.x + h.r && b.x1 > h.x - h.r && b.y0 < h.y + h.r && b.y1 > h.y - h.r) continue
    for (let i = 0; i <= 12; i++) { const p = along(t, i / 12), ahead = (p.x - h.x) * looks; expect(ahead > 0 && ahead < h.r && p.y < h.y - 1 && p.y > h.y - h.r * 0.9, `looks ${looks}, paper at ${x} ${y}, step ${i}`).toBe(false) }
  }
})

test('no tongue over a line of code while there is another way', () => {
  const sign = { x0: 768, y0: 207, x1: 1352, y1: 465 }, rows = [0, 1, 2].map(i => ({ x0: 858, y0: 262 + i * 54, x1: 1160, y1: 304 + i * 54 })), glim: Mouth = { x: 818, y: 333, near: 13, far: 21, head: { x: 818, y: 328, r: 18 } }
  const name = { x0: 220, y0: 100, x1: 615, y1: 185 }, at = room(all({ mouth: glim, sizes: [{ w: 310, h: 105 }, { w: 245, h: 135 }], keep: [...rows, sign, name] }))
  expect(at.free).toBe(true); expect(crosses(tongue(at, glim, LETTER, undefined, at.bend, at.lean), rows, LETTER)).toEqual({ over: 0, behind: 0 })
})

test('from under the sign the tongue goes up beside the letters that hang there, and not over the last one', () => {
  // the Ferry Office after its first question: `cat` and `Pickles` hang under the sign, Glim stands on the beam right over the end of them, and the keys lie on the right
  const sign = { x0: 672, y0: 207, x1: 1352, y1: 488 }, words = [{ x0: 718, y0: 503, x1: 846, y1: 558 }, { x0: 718, y0: 567, x1: 1018, y1: 622 }], keys = { x0: 1178, y0: 716, x1: 1352, y1: 757 }, street = { x0: 20, y0: 20, x1: 670, y1: 748 }
  for (const x of [1034, 1060, 1100, 1150]) {
    const glim: Mouth = { x, y: 474, near: 13, far: 21, head: { x, y: 469, r: 18 } }, at = room(all({ mouth: glim, within: { x0: 20, y0: 20, x1: 1346, y1: 748 }, sizes: [{ w: 425, h: 86 }, { w: 300, h: 113 }, { w: 236, h: 140 }], keep: [sign, ...words, keys, street] }))
    expect(at.free, `Glim at ${x}`).toBe(true); expect(crosses(tongue(at, glim, LETTER, undefined, at.bend, at.lean), words, LETTER), `Glim at ${x}`).toEqual({ over: 0, behind: 0 })
  }
})

test('somebody who is carried up and down a program: one place, and the tongue gets to every line from there without going over one', () => {
  const sign = { x0: 620, y0: 160, x1: 1352, y1: 620 }, rows = Array.from({ length: 8 }, (_, i) => ({ x0: 720, y0: 190 + i * 50, x1: 1150, y1: 230 + i * 50 }))
  const glim = (line: number): Mouth => ({ x: 680, y: 218 + line * 50, near: 13, far: 21, head: { x: 680, y: 213 + line * 50, r: 18 } })
  for (const from of [0, 3, 7]) {
    const at = room(all({ mouth: glim(from), also: [glim(0), glim(7)], keep: [...rows, sign], sizes: [{ w: 310, h: 80 }, { w: 245, h: 105 }] })), side = at.side
    expect(at.free, `from line ${from + 1}`).toBe(true)
    for (let n = 0; n < 8; n++) {
      expect(past(at, glim(n), side), `from line ${from + 1} to line ${n + 1}`).toBeLessThanOrEqual(0); expect(farFrom(at, glim(n), LETTER)).toBeLessThan(REACH * 1.5)
      expect(crosses(tongue(at, glim(n), LETTER, side, at.bend, at.lean), rows, LETTER)).toEqual({ over: 0, behind: 0 })
    }
  }
})

test('the next sentence of the same mouth hangs where the last one did, when that is a good place', () => {
  const mouth = face(700, 420, 0), first = room(all({ mouth })), side = sideOf(first, mouth, LETTER)
  const next = room(all({ mouth, sizes: [{ w: 360, h: 105 }, { w: 270, h: 130 }], was: { x: first.x0, y: first.y0 }, side }))
  expect(sideOf(next, mouth, LETTER)).toBe(side); expect(Math.hypot(next.x0 - first.x0, next.y0 - first.y0)).toBeLessThan(LETTER * 4)
})
