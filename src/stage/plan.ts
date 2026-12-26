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
/** So many dots of air stay between the edge of the picture and every board and every paper in it, however small somebody makes the window (`--edge` in src/ui/small.css is the same). tools/watch/whole.mjs measures it. */
export const EDGE = 16

/** The longest program that will stand on the sign (lines, and the letters of its widest one), and the biggest answer that will hang under it, as wide and as high as so many of its own letters. */
export interface Need {
  lines: number
  cols: number
  says?: { wide: number; high: number }
  /** values hang on the rope beside the paper: how wide all of them together get on the widest night, in sizes of their letters. 0: none. 1: some, but nobody knows how many */
  lamps?: number
  /** boards beside the sign: the longest words on them, in letters. None when there's only one night */
  nights?: number
  /** over the heads of the two there is only wall and sky: no name of a house, and no drawing hangs there */
  free?: boolean
  /** how many letters the order has */
  order?: number
  /** a picture hangs under the sign, so many times as wide as it's high */
  view?: number
  /** a little sign beside the words on the paper, that wide and that high in letters */
  like?: { wide: number; high: number } | undefined
}

export interface Plan {
  w: number
  h: number
  /** one hundredth of the stage's height, never taller than a 16:9 screen allows */
  u: number
  /** size of the code's letters in CSS pixels, and how high one line (one plank of the sign) is */
  code: number
  row: number
  /** width of one of the small letters under the sign, when they are as big as they get here */
  tell: number
  /** the most of them side by side on this floor */
  most: number
  /** size of the letters on paper and in balloons */
  words: number
  /** size of the letters on the values that hang beside the paper: one size for the whole floor, so a lantern comes down as big as it stays */
  lamp: number
  /** the part of the picture without the sign: the house and the two people */
  front: Rect
  /** this high on the screen is the floor they stand on */
  floor: number
  nights: Rect
  wire: Rect
  slip: Rect
  /** the face of the sign: a plank for every line, and bare wood over and under them */
  text: Rect
  /** the whole sign with its frame */
  sign: Rect
  /** where the small letters hang, on hooks under the sign: what the program says */
  says: Rect
  /** free for Glim's words, tickets and whatever is asked: from the small letters down to the keys */
  under: Rect
  /** the picture under the sign, on its right side. What is asked and said has the left one */
  view: Rect | null
  /** over the heads of the two: their words while they talk, and a drawing of a list, a map or a tree while a program works on it */
  over: Rect
  keys: Rect
}

/** The code font: one letter is 0.6 of its size wide. A plank is 1.62 high. */
export const LETTER = 0.6
export const LINE = 1.62
/** In a whole program the lines stand a little closer. */
export const TIGHT = 1.5
/** Bare wood left and right of the code, in sizes of a letter: Glim stands on the left. */
export const FACE = { left: 1.9, right: 1.2 }
/** A whole program has the number of every line painted left of Glim, because what goes wrong gets told with it. So much more wood is there then, and a number is so much smaller than the code. */
export const NUMBERS = { wide: 1.9, size: 0.78, /** air between a number and the strip where Glim stands */ gap: 0.3 }
/** Bare wood over the first line, and just as much under the last one. On top of the words of a single line there is room for Glim. */
const air = (lines: number): number => (lines < 2 ? 1.2 : 0.8)
/** the frame round the face, in sizes of a letter */
const FRAME = { side: 0.8, top: 0.62, low: 0.62 }

/** Short programs are written large, long ones smaller. In hundredths of the height. */
const biggest = (lines: number): number => (lines <= 2 ? 5.6 : lines <= 4 ? 4.8 : lines <= 7 ? 4 : lines <= 11 ? 3.5 : 3.1)

/** The small letters under the sign: how wide one is. In CSS pixels. They get more of the height when there are more lines, because they have to be read as easily as the code. A long program needs some of that height itself. */
const small = (size: number, across: number, u: number, says: Need['says'], lines: number): number => (says ? Math.min(size * 1.15, across / says.wide, (u * Math.min(25, 12 + 2.1 * says.high) * (lines > 6 ? 0.8 : 1)) / says.high) : 0)
/** the hooks the small letters hang on, in sizes of a letter of the code */
export const HOOK = 0.45

/** where the paper with the order begins, in heights of the screen */
const SLIP = 0.09
/** The size of the letters on the values that hang on the rope, when there's room for them. */
export const lampSize = (u: number): number => Math.max(13, u * 2.62)

export function plan(w: number, h: number, need: Need = { lines: 3, cols: 24 }, wide = false): Plan {
  const u = Math.min(h, w * 0.5625) / 100
  const edge = Math.max(EDGE, w * 0.016)
  const right = w - edge
  if (wide) return site(w, h, u, edge)

  const { cols, says, lamps = 0, like } = need
  const words = Math.max(14, u * 2.12), beside = like ? u * (like.wide * 1.3 + 6) : 0, full = Math.max(u * 60, 400) + beside, high = h * (need.lines > 9 ? 0.235 : 0.27), low = h * 0.905
  const across = cols * LETTER + FACE.left + FACE.right + FRAME.side * 2, down = need.lines * LINE + 2 * air(need.lines) + FRAME.top + FRAME.low, broad = w * (cols > 60 ? 0.6 : cols > 44 ? 0.57 : 0.54) - edge
  /** The sign with everything on it, when its upper edge hangs this high. */
  const hang = (top: number): Pick<Plan, 'code' | 'tell' | 'sign' | 'text' | 'says' | 'nights'> => {
    // Under the sign hang the small letters. (What Glim says doesn't need a place of its own there: it looks for one, and there's always one left of the sign, beside him.)
    let size = Math.min(u * Math.min(need.view ? 4.8 : 9, biggest(need.lines)), broad / across)
    for (let i = 0; i < 4; i++) size = Math.min(size, Math.max(0, low - top - u * 3 - (says ? small(size, across * size, u, says, need.lines) * says.high + size * HOOK : 0)) / down)
    size = Math.max(size, u * 2, 13)
    const sign = { x0: Math.max(edge, right - across * size), y0: top, x1: right, y1: top + down * size }
    const text = { x0: sign.x0 + FRAME.side * size, y0: sign.y0 + FRAME.top * size, x1: sign.x1 - FRAME.side * size, y1: sign.y1 - FRAME.low * size }, tell = small(size, text.x1 - text.x0, u, says, need.lines)
    // The boards of the nights hang on an arm of the sign's frame, on its left.
    const arm = Math.max(14.5, u * 1.95), boards = need.nights ? Math.min(w * 0.13, Math.min(need.nights, 14) * arm * 0.5 + arm * 1.1) : 0
    return { code: size, tell, sign, text, says: { x0: text.x0, y0: sign.y1, x1: text.x1, y1: sign.y1 + (says ? tell * says.high + size * HOOK : 0) }, nights: { x0: sign.x0 - boards - u * 1.1, y0: sign.y0 + u * 0.4, x1: sign.x0 - u * 1.1, y1: low } }
  }
  /** how far down the paper reaches when it's this wide */
  const deep = (sheet: number): number => h * SLIP + (Math.max(Math.ceil(((need.order ?? 0) * 0.58 * words) / (sheet - 2.35 * words - beside)) * 1.36, (like?.high ?? 0) * 1.9) + 2.3) * words
  /** How big the letters of the values can be when all of them hang between the paper's right edge and the end of the rope, a little before the arm ends. Where nobody could read that they take what room there is at the moment. */
  const each = (from: number): number => { const size = lamps > 1 ? (right - u * 8.5 - from) / lamps : 99; return size < 13 ? 0 : Math.min(lampSize(u), size) }

  // The paper hangs over the middle of the sign, on a rope. Where values hang there too it moves to the left, and they get the rest. When they need more than that the rope begins further left and the paper gets narrower, because they are
  // what has to be read. A long order needs more height, and the sign hangs lower then. So the paper stays as wide as it takes for that not to happen, as long as the letters of the values don't get smaller than its own.
  const values = lamps * lampSize(u) + u * 11, near = Math.max(w * 0.42, right - u * 112), least = u * 46 + beside
  const rope0 = lamps ? Math.max(w * 0.3, Math.min(near, right - full - values)) : near, rope = right - rope0, broadest = Math.min(rope * (lamps ? 0.6 : 0.92), full)
  const leaves = (letter: number): number => Math.min(broadest, Math.max(least, rope - lamps * letter - u * 11)), lines = Math.max(1, Math.floor(((high - h * SLIP - u * 1.2) / words - 2.3) / 1.36)), calm = ((need.order ?? 0) * 0.58 * words) / lines + 2.5 * words + beside
  let sheet = lamps ? Math.max(leaves(lampSize(u)), Math.min(leaves(words), calm)) : broadest, at = hang(Math.max(high, deep(sheet) + u * 1.2))
  let paper = lamps ? rope0 + u * 2 : Math.max(rope0 + u * 2, Math.min(right - u * 2 - sheet, (at.sign.x0 + at.sign.x1 - sheet) / 2)), starts = rope0
  // Where it would push the sign down, or take the room the values need, it hangs over the heads of the two. Then everything there is to read gets bigger.
  if (need.free) {
    const up = hang(high), end = (need.nights ? up.nights.x0 : up.sign.x0) - u * 1.8, wide = Math.min(full, end - edge - u * 2)
    if (wide >= least && deep(wide) < h * 0.4 && (up.code > at.code * 1.04 || each(end) > each(paper + sheet) * 1.12)) { at = up; sheet = wide; paper = end - wide; starts = paper - u * 2 }
  }
  const { code: size, tell, sign, text, says: letters } = at, top = sign.y0
  // The lantern and the house's name end before the boards of the nights.
  const viewLow = h * 0.915 - Math.max(5, u * 0.7), view = need.view ? { x0: right - (viewLow - sign.y1) * need.view, y0: sign.y1, x1: right, y1: viewLow } : null
  const front = { x0: edge, y0: h * 0.04, x1: Math.max(w * 0.33, (need.nights ? at.nights.x0 - u * 3.4 : sign.x0) - Math.max(u * 1.5, w * 0.01)), y1: h * 0.985 }
  return {
    w,
    h,
    u,
    code: size,
    row: size * LINE,
    tell,
    most: says ? says.wide : 0,
    words,
    lamp: each(paper + sheet) || lampSize(u),
    front,
    floor: h * 0.865,
    nights: at.nights,
    wire: { x0: starts, y0: 0, x1: right, y1: top },
    slip: { x0: paper, y0: h * SLIP, x1: paper + sheet, y1: top },
    text,
    sign,
    says: letters,
    under: { x0: Math.min(sign.x0, right - u * 60), y0: letters.y1 + u, x1: view ? view.x0 - u * 2 : right, y1: h * 0.9 },
    view,
    over: { x0: edge, y0: h * 0.05, x1: Math.min(sign.x0, rope0) - u * 1.5, y1: h * 0.4 },
    keys: { x0: sign.x0, y0: h * 0.915, x1: right, y1: h * 0.975 },
  }
}

/** the chains hang so far from the ends of the board, in CSS pixels, with room for a link and a bit of air */
export const CHAIN = 36
/** A building site, where whole programs are written: the thing itself stands on the left, as high as the picture. The sign has the rest of the height, and over it hang the wish and tonight's numbers. The wish hangs further out on the crane's arm, so that the numbers have room between the chains. */
function site(w: number, h: number, u: number, edge: number): Plan {
  const words = Math.max(14, u * 2.12) // on a small screen its letters stay as big as this, so five rows of a wish need more height there, and the sign hangs lower
  const left = w * 0.485, right = w - edge, top = Math.max(h * 0.25, h * 0.022 + (5 * 1.36 + 2.3) * words + u), code = Math.max(17.5, Math.min(42, u * 3.3)), text = { x0: left, y0: top, x1: right - Math.max(u, code * FRAME.side), y1: h * 0.88 }
  const paper = w * 0.394, end = text.x1 - CHAIN, sheet = Math.min((end - paper) * 0.53, Math.max(u * 62, 400))
  return {
    w,
    h,
    u,
    code,
    row: code * LINE,
    tell: 0,
    most: 0,
    words,
    lamp: Math.max(13, u * 2.25),
    front: { x0: edge, y0: h * 0.02, x1: w * 0.378, y1: h * 0.985 },
    floor: h * 0.865,
    nights: { x0: w * 0.394, y0: h * 0.3, x1: w * 0.394 + Math.min(u * 14, w * 0.078), y1: h * 0.86 },
    wire: { x0: paper, y0: 0, x1: end, y1: h * 0.222 },
    slip: { x0: paper, y0: h * 0.022, x1: paper + sheet, y1: top },
    text,
    sign: text,
    says: { ...text, y0: text.y1 },
    under: { ...text, y0: text.y1 - u * 12 },
    view: null,
    over: { x0: edge, y0: h * 0.05, x1: w * 0.4, y1: h * 0.4 },
    keys: { x0: left, y0: h * 0.925, x1: right, y1: h * 0.98 },
  }
}

/** Letters of a whole program: so big that its longest version fits, and never too small to read. If somebody needs more lines than that, it scrolls. */
export function whole(p: Plan, lines: number, cols: number): number {
  const wide = (p.text.x1 - p.text.x0) / (cols * LETTER + NUMBERS.wide + FACE.left + FACE.right), tall = (p.text.y1 - p.text.y0) / (lines * TIGHT + 0.8)
  return Math.max(12.5, Math.min(p.code, wide, Math.max(16.5, tall)))
}

/** Letters when somebody writes more than was expected: still inside the sign's face. More lines than that would make them too small to read, so then it scrolls. */
export function letters(p: Plan, lines: number, cols: number): number {
  const wide = (p.text.x1 - p.text.x0) / (cols * LETTER + FACE.left + FACE.right), tall = (p.text.y1 - p.text.y0) / (lines * LINE + 0.8)
  return Math.max(11, Math.min(p.code, wide, Math.max(13, tall)))
}
