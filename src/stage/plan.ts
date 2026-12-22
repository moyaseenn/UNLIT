/**
 * Where everything stands while a program is being written, and how big it is.
 *
 * The picture has two halves that belong together. On the right hangs the sign
 * with the code, exactly as big as this program needs, and under it hang small
 * letters: what the program says. On the left stand the owner and the lamplighter,
 * close enough to see their faces (`world/shot.ts` puts the camera there). Feet
 * stand on the lower fifth of the picture, heads in the middle, like people in a film.
 *
 * Pure numbers, nothing of the browser in here, so a test can try every program
 * of every house on every screen.
 */
export interface Rect {
  x0: number
  y0: number
  x1: number
  y1: number
}

/** The longest program that will stand on the sign, and the biggest answer that will hang under it: lines, and the letters of the widest one. */
export interface Need {
  lines: number
  cols: number
  says?: { rows: number; cols: number }
}

export interface Plan {
  w: number
  h: number
  /** one hundredth of the stage's height, never taller than a 16:9 screen allows */
  u: number
  /** size of the code's letters in CSS pixels, and how high one line (one plank of the sign) is */
  code: number
  row: number
  /** the part of the picture without the sign: the house and the two people */
  front: Rect
  /** this high on the screen is the floor they stand on */
  floor: number
  nights: Rect
  wire: Rect
  slip: Rect
  /** the face of the sign, planks times lines */
  text: Rect
  /** the whole sign with its frame */
  sign: Rect
  /** where the small letters hang: what the program says */
  says: Rect
  /** free for Glim's words, tickets and whatever is asked: from the small letters down to the keys */
  under: Rect
  keys: Rect
}

/** The code font: one letter is 0.6 of its size wide. A plank is 1.62 high. */
export const LETTER = 0.6
export const LINE = 1.62
/** Paint around the code, in sizes of a letter: Glim stands on the left. One plank stays empty for a line more. */
export const FACE = { left: 1.9, right: 1.2, more: 1 }
/** the frame round the face, in sizes of a letter */
const FRAME = { side: 0.8, top: 0.62, low: 0.62 }

/** Short programs are written large, long ones smaller. In hundredths of the height. */
const biggest = (lines: number): number => (lines <= 2 ? 5.6 : lines <= 4 ? 4.8 : lines <= 7 ? 4 : lines <= 11 ? 3.5 : 3.1)

/** The small letters under the sign: how wide one is, and all of them together with their rail. In CSS pixels. */
function small(size: number, across: number, u: number, says: { rows: number; cols: number } | undefined): { one: number; high: number } {
  if (!says?.rows) return { one: 0, high: 0 }
  const most = u * (says.rows > 4 ? 19 : says.rows > 2 ? 16 : 12), one = Math.min(size * 1.1, across / Math.max(3, says.cols), most / (says.rows * 1.5 + 0.35))
  return { one, high: one * (says.rows * 1.5 + 0.35) }
}

export function plan(w: number, h: number, need: Need = { lines: 3, cols: 24 }, wide = false): Plan {
  const u = Math.min(h, w * 0.5625) / 100
  const edge = Math.max(12, w * 0.016)
  const right = w - edge
  if (wide) return site(w, h, u, edge)

  const { cols, says } = need
  const planks = need.lines + FACE.more
  const top = h * (need.lines > 9 ? 0.235 : 0.27), low = h * 0.905
  const across = cols * LETTER + FACE.left + FACE.right + FRAME.side * 2, down = planks * LINE + FRAME.top + FRAME.low
  const broad = w * (cols > 60 ? 0.6 : cols > 44 ? 0.57 : 0.54) - edge
  // Under the sign hang the small letters, and under them stays room for what Glim says.
  const under = u * (need.lines > 9 ? 6.5 : 11)
  let size = Math.min(u * biggest(need.lines), broad / across)
  for (let i = 0; i < 4; i++) size = Math.min(size, Math.max(0, low - top - under - small(size, across * size, u, says).high) / down)
  size = Math.max(size, u * 2, 13)

  const sign = { x0: Math.max(edge, right - across * size), y0: top, x1: right, y1: top + down * size }
  const text = { x0: sign.x0 + FRAME.side * size, y0: sign.y0 + FRAME.top * size, x1: sign.x1 - FRAME.side * size, y1: sign.y1 - FRAME.low * size }
  const hang = small(size, text.x1 - text.x0, u, says)
  const letters = { x0: text.x0, y0: sign.y1, x1: text.x1, y1: sign.y1 + hang.high }

  const front = { x0: edge, y0: h * 0.04, x1: Math.max(w * 0.33, sign.x0 - Math.max(u * 1.5, w * 0.01)), y1: h * 0.985 }
  // The paper and the lanterns hang over the sign, on a rope between its chains. A short sign has a wider rope than itself.
  const middle = (sign.x0 + sign.x1) / 2, room = Math.max(sign.x1 - sign.x0, Math.min(u * 74, right - w * 0.44)), rope0 = Math.max(w * 0.4, Math.min(middle - room / 2, right - room))
  const paper = Math.min(rope0 + room - u * 2, Math.max(sign.x0, rope0))
  return {
    w,
    h,
    u,
    code: size,
    row: size * LINE,
    front,
    floor: h * 0.82,
    nights: { x0: sign.x0 - u * 6.4, y0: sign.y0, x1: sign.x0 - u * 0.8, y1: low },
    wire: { x0: rope0, y0: 0, x1: rope0 + room, y1: top },
    slip: { x0: paper, y0: h * 0.09, x1: rope0 + room, y1: top },
    text,
    sign,
    says: letters,
    under: { x0: Math.min(sign.x0, right - u * 60), y0: letters.y1 + u, x1: right, y1: h * 0.9 },
    keys: { x0: sign.x0, y0: h * 0.915, x1: right, y1: h * 0.975 },
  }
}

/** A building site, where whole programs are written: the order hangs over the building, the lanterns get a thin strip, and the code has the rest of the height. */
function site(w: number, h: number, u: number, edge: number): Plan {
  const left = w * 0.485, right = w - edge, top = h * 0.205, code = Math.max(17.5, Math.min(34, u * 2.55))
  const text = { x0: left - u * 0.5, y0: top, x1: right, y1: h * 0.895 }
  return {
    w,
    h,
    u,
    code,
    row: code * 1.5,
    front: { x0: w * 0.03, y0: h * 0.07, x1: w * 0.415, y1: h * 0.93 },
    floor: h * 0.8,
    nights: { x0: w * 0.43, y0: h * 0.2, x1: w * 0.43 + u * 5.6, y1: h * 0.86 },
    wire: { x0: left, y0: 0, x1: right, y1: h * 0.195 },
    slip: { x0: w * 0.03, y0: h * 0.012, x1: w * 0.03 + Math.min(w * 0.385, u * 58), y1: top },
    text,
    sign: text,
    says: { ...text, y0: text.y1 },
    under: { ...text, y0: text.y1 - u * 12 },
    keys: { x0: left, y0: h * 0.915, x1: right, y1: h * 0.975 },
  }
}

/** Letters when somebody writes more than was expected: still inside the sign's face. */
export function letters(p: Plan, lines: number, cols: number): number {
  const wide = (p.text.x1 - p.text.x0) / (cols * LETTER + FACE.left + FACE.right), tall = (p.text.y1 - p.text.y0) / (lines * LINE)
  return Math.max(11, Math.min(p.code, wide, tall))
}
