/**
 * Paper lanterns. A lantern is a value and the tag tied under it is its name,
 * and a lantern never means anything else in this game. Every kind of value has
 * a body of its own, so a list can be told from a word before it is read:
 *
 *   number, True, False   a round lantern
 *   text                  a long one, as long as the word. Long writing is a
 *                         sheet of paper with all of its lines
 *   list, tuple           small lamps on a rail, their numbers on the slat under them, counted from 0
 *   dictionary            small lamps on a rail, each with its key on a flag
 *   set                   small lamps in a net, no numbers
 *   an object             a paper house with its class on the roof
 *   a function            a tool: its name on a wooden handle, and what it does
 *
 * Drawn as SVG in units of a tenth of the wire's font size. The code face is
 * monospaced, so every width is known without measuring. In the street the same
 * lanterns are built of paper and wood (world/values.ts): then only the writing
 * is drawn here, and `parts` says what is where.
 */
import type { Val } from '../engine/types'
import { shown } from './shown'

export const INK = '#120a2a'
const PAPER = '#fdf0d2'
const ADV = 0.6

export interface Tint { a: string; b: string; c: string }
export const TINT: Record<string, Tint> = {
  str: { a: '#f2674e', b: '#ff9a72', c: '#ffd9a0' },
  int: { a: '#e59a24', b: '#ffc64b', c: '#fff0b0' },
  float: { a: '#e59a24', b: '#ffc64b', c: '#fff0b0' },
  bool: { a: '#4bb592', b: '#93e0b8', c: '#e6ffd9' },
  off: { a: '#3b3f86', b: '#5558a6', c: '#8f92d6' },
  none: { a: '#2b2f6e', b: '#3d4288', c: '#6266ac' },
  fn: { a: '#a86a35', b: '#d99a55', c: '#f2cc92' },
  other: { a: '#b05c86', b: '#e79ab4', c: '#ffdbe0' },
}
const tintOf = (v: Val): Tint => TINT[v.t === 'bool' && v.r === 'False' ? 'off' : v.t] ?? TINT.other!
const darkText = (v: Val): string => (v.t === 'none' || (v.t === 'bool' && v.r === 'False') ? '#f3ecff' : '#1a0f30')

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
export const clip = (s: string, n: number): string => (s.length > n ? `${s.slice(0, n - 1)}…` : s)
/** What a function is called, without the words the machine puts round it. */
export const toolName = (v: Val): string => /^<(?:[\w-]+ )+(.+)>$/.exec(v.r)?.[1]?.split('.').pop() ?? v.r
/** A value in a few letters. A thing that has no words of its own says what it holds. */
export const say = (v: Val, n: number): string =>
  v.t === 'fn' ? clip(toolName(v), n) : v.t === 'obj' && v.kv?.length && v.r.startsWith('<') ? clip(v.kv.slice(0, 2).map(([, x]) => shown(x.r)).join(' '), n) : clip(shown(v.r), n)
const f = (n: number): string => String(+n.toFixed(2))

/** One piece of a lantern: its box, and what colour of paper it has (a name from TINT, or a colour). cell: it belongs to this lamp of a row */
export interface Part { kind: 'cord' | 'paper' | 'cap' | 'bar' | 'flag' | 'tag' | 'net' | 'sheet' | 'rod' | 'wall' | 'roof' | 'handle' | 'ring' | 'slip' | 'board' | 'foot'; x: number; y: number; w: number; h: number; look?: string; cell?: number }
let parts: Part[] | null = null, cell: number | undefined
/** Notes a piece down while a lantern is being drawn. */
function part(kind: Part['kind'], x: number, y: number, w: number, h: number, look?: string): void { parts?.push({ kind, x, y, w, h, look, cell }) }

export interface Drawn {
  svg: string
  /** in tenths of the font size */
  w: number
  h: number
  parts?: Part[]
  /** the middle of what it holds, and of each thing in it when it holds several */
  at: { x: number; y: number }
  cells: { x: number; y: number }[]
  /** what is written on each lamp of a row. A row that has the same ones and more behind them has got longer */
  row?: string[]
}

export const text = (s: string, x: number, y: number, size: number, fill: string, weight = 780, extra = ''): string =>
  `<text x="${f(x)}" y="${f(y + size * 0.345)}" font-size="${f(size)}" font-weight="${weight}" fill="${fill}" text-anchor="middle" ${extra}>${esc(s)}</text>`

/** The paper body: flat light in the middle, colour, shade on the far side, and ribs. */
export function body(x: number, y: number, w: number, h: number, t: Tint, ribs: number, line = 2.6): string {
  part('paper', x, y, w, h, Object.keys(TINT).find(k => TINT[k] === t))
  const r = Math.min(h / 2, w / 2)
  const cx = x + w / 2
  const shape = `M${f(x + r)} ${f(y)}H${f(x + w - r)}C${f(x + w - r * 0.35)} ${f(y)} ${f(x + w)} ${f(y + h * 0.24)} ${f(x + w)} ${f(y + h / 2)}S${f(x + w - r * 0.35)} ${f(y + h)} ${f(x + w - r)} ${f(y + h)}H${f(x + r)}C${f(x + r * 0.35)} ${f(y + h)} ${f(x)} ${f(y + h * 0.76)} ${f(x)} ${f(y + h / 2)}S${f(x + r * 0.35)} ${f(y)} ${f(x + r)} ${f(y)}Z`
  const shade = `M${f(x + w - r)} ${f(y + 0.6)}C${f(x + w - r * 0.4)} ${f(y + 0.6)} ${f(x + w - 0.8)} ${f(y + h * 0.26)} ${f(x + w - 0.8)} ${f(y + h / 2)}S${f(x + w - r * 0.4)} ${f(y + h - 0.6)} ${f(x + w - r)} ${f(y + h - 0.6)}C${f(x + w - r * 0.52)} ${f(y + h * 0.8)} ${f(x + w - r * 0.36)} ${f(y + h * 0.66)} ${f(x + w - r * 0.36)} ${f(y + h / 2)}S${f(x + w - r * 0.52)} ${f(y + h * 0.2)} ${f(x + w - r)} ${f(y + 0.6)}Z`
  let lines = ''
  for (let i = 1; i <= ribs; i++) {
    const k = (i / (ribs + 1)) * 2 - 1
    const half = w / 2 - r + r * Math.sqrt(1 - k * k * 0.92)
    const yy = y + h / 2 + (k * h) / 2
    lines += `<path d="M${f(cx - half)} ${f(yy)}Q${f(cx)} ${f(yy + h * 0.055)} ${f(cx + half)} ${f(yy)}" fill="none" stroke="${t.a}" stroke-width="1.1" opacity=".7"/>`
  }
  return `<path d="${shape}" fill="${t.b}" stroke="${INK}" stroke-width="${line}" stroke-linejoin="round"/><path d="${shade}" fill="${t.a}" opacity=".6"/>${lines}<ellipse class="core" cx="${f(cx - w * 0.02)}" cy="${f(y + h / 2)}" rx="${f(Math.max(r * 0.66, w / 2 - r * 0.5))}" ry="${f(h * 0.3)}" fill="${t.c}"/>`
}
const cap = (cx: number, y: number, w: number): string => (part('cap', cx - w / 2, y, w, 4.4), `<path d="M${f(cx - w / 2)} ${f(y)}h${f(w)}v4.4h${f(-w)}z" fill="#2a1a4a" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`)
const string = (x: number, y0: number, y1: number): string => (part('cord', x, y0, 0, y1 - y0), `<path d="M${f(x)} ${f(y0)}V${f(y1)}" stroke="${INK}" stroke-width="3.4"/><path d="M${f(x)} ${f(y0)}V${f(y1)}" stroke="#f6e7c6" stroke-width="1.3"/>`)

/** What a value is, in a few words, written small on the tag under its name: "eaten this evening". */
interface Note { rows: string[]; size: number; wide: number }
/** how wide a word is in the voice's letters, in sizes of a letter */
const spoken = (s: string): number => [...s].reduce((n, c) => n + (/[ilj.,:'!|]/.test(c) ? 0.3 : /[f ]/.test(c) ? 0.37 : /[trcsx?-]/.test(c) ? 0.51 : /[mwMW]/.test(c) ? 0.92 : /[A-Z\d]/.test(c) ? 0.68 : 0.62), 0)
/** The fewest lines that are no wider than this, and all of them about as long. */
function noteOf(s: string, size: number, most: number): Note {
  const lay = (wide: number): string[] => s.split(' ').reduce<string[]>((rows, word) => { const last = rows[rows.length - 1]; if (last !== undefined && spoken(`${last} ${word}`) <= wide) rows[rows.length - 1] = `${last} ${word}`; else rows.push(word); return rows }, [])
  const longest = Math.max(...s.split(' ').map(spoken)), full = Math.max(longest, most / size); let wide = full
  const few = lay(full).length; while (wide > longest && lay(wide - 0.2).length === few) wide -= 0.2
  const rows = lay(wide)
  return { rows, size, wide: Math.max(...rows.map(spoken)) * size }
}

/** How big a name is on its tag: always bigger than the words under it that say what it is. */
const named = (note = 0): number => Math.max(11.5, note * 1.14)
function tagShape(name: string, cx: number, y: number, fill: string, tilt: number, note?: Note): { svg: string; w: number; h: number } {
  const size = named(note?.size)
  const w = Math.max(name.length * size * ADV + 13, (note?.wide ?? 0) + 15)
  const line = (note?.size ?? 0) * 1.12
  const h = 5 + size + (note ? note.rows.length * line + 3.4 : 0)
  const x = cx - w / 2
  part('tag', x, y, w, h, fill)
  if (note) {
    // a tag of more than one line hangs straight, so all of it can be read
    const small = note.rows.map((row, i) => `<text x="${f(cx)}" y="${f(y + 4.7 + size + line * (i + 0.8))}" font-size="${f(note.size)}" text-anchor="middle" fill="#1a0f30" style="font-family:'Unlit Voice',sans-serif;font-weight:560">${esc(row)}</text>`).join('')
    return { w, h, svg: `<g>${string(cx, y - 5, y + 2)}<path d="M${f(x + 1.5)} ${f(y)}h${f(w - 3)}l1.5 ${f(h * 0.5)}l-2.4 ${f(h * 0.5)}h${f(-(w - 5))}l-1.6 ${f(-h * 0.46)}z" fill="${fill}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>${text(name, cx, y + 3.4 + size * 0.52, size, '#1a0f30', 720)}${small}</g>` }
  }
  return {
    w,
    h,
    svg: `<g transform="rotate(${tilt} ${f(cx)} ${f(y)})">${string(cx, y - 5, y + 2)}<path d="M${f(x + 1.5)} ${f(y)}h${f(w - 3)}l1.5 ${f(h * 0.5)}l-2.4 ${f(h * 0.5)}h${f(-(w - 5))}l-1.6 ${f(-h * 0.46)}z" fill="${fill}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>${text(name, cx, y + h / 2 + 0.2, size, '#1a0f30', 720)}</g>`,
  }
}

const DROP = 11
const flat = (v: Val): boolean => !v.xs && !v.kv

/** Long writing in lines, broken after a comma, else at a space, so that all of it can be read. */
export function linesOf(s: string, wide = 27, most = 7): string[] {
  const out: string[] = []
  let rest = s
  while (rest.length > wide && out.length < most - 1) {
    const cut = rest.slice(0, wide + 1)
    const comma = cut.lastIndexOf(', ') + 1
    const space = cut.lastIndexOf(' ')
    const at = comma >= wide * 0.4 ? comma : space >= wide * 0.4 ? space : wide
    out.push(rest.slice(0, at))
    rest = rest.slice(at).trimStart()
  }
  return [...out, clip(rest, wide)]
}

/** A sheet of paper between two rods, for writing that is longer than a lantern. */
function sheet(v: Val): Drawn {
  const lines = linesOf(shown(v.r))
  const t = tintOf(v)
  const size = 12
  const lh = 15.5
  const w = Math.max(...lines.map(l => l.length)) * size * ADV + 24
  const y = DROP + 3
  const h = lines.length * lh + 11
  const rod = (at: number): string => (part('rod', 2, at, w - 4, 5), `<path d="M2 ${f(at)}h${f(w - 4)}v5h${f(4 - w)}z" fill="#2a1a4a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`)
  part('sheet', 6, y + 3, w - 12, h)
  const paper = `<path d="M6 ${f(y + 3)}H${f(w - 6)}l.8 ${f(h * 0.4)}l-1 ${f(h * 0.6)}H5.4l1.2 ${f(-h * 0.55)}z" fill="${t.b}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path class="core" d="M9 ${f(y + 6)}H${f(w - 11)}V${f(y + h - 1)}H9z" fill="${t.c}"/>`
  const written = lines.map((l, i) => `<text x="12" y="${f(y + 7 + lh * (i + 0.5) + size * 0.345)}" font-size="${size}" font-weight="780" fill="#1a0f30">${esc(l)}</text>`).join('')
  return { svg: string(w * 0.2, 0, y) + string(w * 0.8, 0, y) + paper + rod(y) + rod(y + h) + written, w, h: y + h + 6, at: { x: w / 2, y: y + h / 2 }, cells: [] }
}

/** A function lies there like a tool: the name on the handle, and under it what it gives back, if that is one line. */
function tool(v: Val): Drawn {
  const name = clip(toolName(v), 16)
  const rule = v.does ? clip(shown(v.does), 26) : ''
  const w = Math.max(name.length * 13 * ADV + 34, rule.length * 11 * ADV + 20, 52)
  const y = DROP + 3
  const t = TINT.fn!
  const h = 25
  const cx = w / 2
  part('handle', 3, y + 7, w - 7, h); part('ring', cx - 4.6, y - 3.6, 9.2, 9.2); if (rule) part('slip', cx - rule.length * 5.5 * ADV - 8, y + h + 8, rule.length * 11 * ADV + 16, 19)
  const hole = `<circle cx="${f(cx)}" cy="${f(y + 1)}" r="4.6" fill="none" stroke="${INK}" stroke-width="5"/><circle cx="${f(cx)}" cy="${f(y + 1)}" r="4.6" fill="none" stroke="${t.b}" stroke-width="2"/>`
  const handle = `<path d="M6 ${f(y + 7)}H${f(w - 9)}l5 ${f(h / 2)}l-5 ${f(h / 2)}H6l-3 ${f(-h / 2)}z" fill="${t.b}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M10 ${f(y + 10)}H${f(w - 14)}" stroke="${t.c}" stroke-width="2.2" stroke-linecap="round"/>${text(name, cx, y + 8 + h / 2, 13, '#1a0f30')}`
  const under = rule ? `<path d="M${f(cx - rule.length * 5.5 * ADV - 8)} ${f(y + h + 8)}h${f(rule.length * 11 * ADV + 16)}l-2 9l1 10h${f(-(rule.length * 11 * ADV + 14))}z" fill="${PAPER}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>${text(rule, cx, y + h + 17.6, 11, '#4a2350', 700)}` : ''
  return { svg: string(cx, 0, y - 2) + under + handle + hole, w, h: y + h + (rule ? 29 : 9), at: { x: cx, y: y + 8 + h / 2 }, cells: [] }
}

function single(v: Val): Drawn {
  if (v.t === 'fn') return tool(v)
  if (v.t === 'str' && shown(v.r).length > 26) return sheet(v)
  const s = say(v, 26)
  const t = tintOf(v)
  const n = s.length
  if (n <= (v.t === 'str' ? 4 : 6)) {
    const size = n === 1 ? 27 : n === 2 ? 23 : n === 3 ? 19 : n === 4 ? 15.5 : 12.8
    const w = 51
    const h = 46
    const y = DROP + 3
    return { svg: string(w / 2, 0, DROP + 1) + body(2, y, w - 4, h, t, 5) + cap(w / 2, DROP - 1, 17) + cap(w / 2, y + h - 2.4, 15) + text(s, w / 2 - 0.4, y + h / 2 + LOW, size, darkText(v)), w, h: y + h + 3, at: { x: w / 2, y: y + h / 2 }, cells: [] }
  }
  const size = n <= 14 ? 13.5 : 12
  const w = n * size * ADV + 26
  const h = 34
  const y = DROP + 5
  return { svg: string(w * 0.25, 0, DROP + 3) + string(w * 0.75, 0, DROP + 3) + body(2, y, w - 4, h, t, 3) + cap(w * 0.25, DROP + 1, 12) + cap(w * 0.75, DROP + 1, 12) + text(s, w / 2, y + h / 2 + LOW, size, darkText(v)), w, h: y + h + 1, at: { x: w / 2, y: y + h / 2 }, cells: [] }
}

const small = (v: Val): string => say(v, 13)
/** the letters on one lamp of a row */
const lettersOf = (s: string): number => (s.length <= 2 ? 15 : 12.5)
const cellWide = (s: string): number => Math.max(25, s.length * lettersOf(s) * ADV + 13)

/** The upper cap hides a bit of a lamp, so the middle of what we see is a little lower. */
const LOW = 1.4
/** The slat under a row of lamps, tied to the rail at both ends: their numbers stand on it, and the tag with the name hangs on it. */
function foot(w: number, from: number, y: number, h: number): string {
  const cords = [6, w - 6].map(x => string(x, from, y + 1)).join(''); part('foot', 3, y, w - 6, h)
  return `${cords}<path d="M3 ${f(y)}h${f(w - 6)}v${f(h)}h${f(6 - w)}z" fill="#f0cf96" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`
}

/** Lamps side by side on a rail. `flags` puts a key over each one. */
function rail(items: { v: Val; key?: string }[], more: number, o: { count: boolean; ends: [string, string]; bar: string; net?: boolean }): Drawn {
  const lamps = items.map(i => ({ ...i, s: small(i.v), k: i.key === undefined ? undefined : clip(shown(i.key), 10) }))
  const wide = lamps.map(i => Math.max(cellWide(i.s), i.k === undefined ? 0 : i.k.length * 8.6 * ADV + 9))
  const gap = 3
  const side = 9
  const inner = wide.reduce((a, b) => a + b, 0) + gap * Math.max(0, wide.length - 1) + (more ? 20 : 0)
  const w = Math.max(40, inner + side * 2)
  const keyed = lamps.some(i => i.k !== undefined)
  const y = DROP + 5
  const top = y + 5 + (keyed ? 13 : 2)
  const h = 27
  let svg = string(w * 0.2, 0, y) + string(w * 0.8, 0, y)
  part('bar', 4, y - 3.8, w - 8, 7.6, o.bar); if (o.net) part('net', 6, y + 3, w - 12, top + h + 6 - y)
  if (o.net) svg += `<path d="M6 ${f(y + 3)}Q${f(w * 0.04)} ${f(top + h + 9)} ${f(w / 2)} ${f(top + h + 9)}T${f(w - 6)} ${f(y + 3)}" fill="#1d2258" fill-opacity=".75" stroke="#f6e7c6" stroke-width="1.3" stroke-dasharray="3 2.4"/>`
  let x = side
  const cells: Drawn['cells'] = [], low = top + h + 2, slat = o.net && lamps.length ? 0 : o.count || !lamps.length ? 17 : 4.4
  if (slat) svg += foot(w, y, low, slat)
  lamps.forEach((it, i) => {
    const cw = wide[i]!
    const cx = x + cw / 2
    cell = i; svg += `<g data-cell="${i}">${string(cx, y + 2, top + 1)}`
    if (it.k !== undefined) part('flag', cx - cw / 2 + 1, y + 4.5, cw - 2, 10.5)
    if (it.k !== undefined) svg += `<path d="M${f(cx - cw / 2 + 1)} ${f(y + 4.5)}h${f(cw - 2)}v10.5h${f(-(cw - 2))}z" fill="${PAPER}" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>${text(it.k, cx, y + 9.8, 8.6, '#1a0f30', 700)}`
    svg += `${body(x, top, cw, h, tintOf(it.v), 0, 2)}${text(it.s, cx, top + h / 2 + LOW * 1.4, lettersOf(it.s), darkText(it.v))}</g>`; cell = undefined
    if (o.count) svg += `<g data-no="${i}">${text(String(i), cx, low + slat / 2 + LOW, 14.6, '#1a0f30', 760)}</g>`
    cells.push({ x: cx, y: top + h / 2 })
    x += cw + gap
  })
  if (more) svg += text(`+${more}`, x + 7, top + h / 2, 10, '#fdf0d2', 700)
  if (!lamps.length) svg += text(o.ends.join(''), w / 2, low + slat / 2 + LOW, 13, '#1a0f30', 720)
  svg += `<path d="M4 ${f(y)}h${f(w - 8)}" stroke="${INK}" stroke-width="7.6" stroke-linecap="round"/><path d="M4 ${f(y)}h${f(w - 8)}" stroke="${o.bar}" stroke-width="4" stroke-linecap="round"/>`
  return { svg, w, h: slat ? low + slat + 1 : top + h + 9, at: { x: w / 2, y: top + h / 2 }, cells, row: lamps.map(i => `${i.k ?? ''} ${i.s}`) }
}

/** A list of lists, or anything deeper: rows of small lamps. */
function rows(v: Val): Drawn {
  const lines = (v.xs ?? []).slice(0, 6).map(r => (r.xs ?? [r]).slice(0, 9))
  const rest = (v.n ?? v.xs?.length ?? 0) - lines.length
  // a board of squares has squares of one size. Rows of two or three things (a song and its seconds) have room for whole words, and every column is as wide as it needs
  const cols = Math.max(1, ...lines.map(l => l.length)), most = cols < 4 ? 14 : 7, needs = (x?: Val): number => (x ? say(x, most).length * 9 * ADV + 9 : 0), one = Math.max(18, ...lines.flat().map(needs))
  const wide = Array.from({ length: cols }, (_, c) => (cols < 4 ? Math.max(18, ...lines.map(l => needs(l[c]))) : one)), from = (c: number): number => 20 + wide.slice(0, c).reduce((n, q) => n + q + 2, 0)
  const h = 18
  const y = DROP + 5
  const w = Math.max(44, from(cols) + 6), bottom = y + 6 + lines.length * (h + 4)
  let svg = string(w * 0.2, 0, y) + string(w * 0.8, 0, y) + foot(w, y, bottom + (rest > 0 ? 9 : 0), 4.4)
  const cells: Drawn['cells'] = []
  part('bar', 4, y - 3.8, w - 8, 7.6, '#d98a4b'); part('foot', 9, y + 6, 9, bottom - y - 9)
  svg += `<path d="M9 ${f(y + 6)}h9v${f(bottom - y - 9)}h-9z" fill="#f0cf96" stroke="${INK}" stroke-width="1.4"/>`
  lines.forEach((line, r) => {
    part('bar', 6, y + 6 + r * (h + 4) + h / 2 - 0.6, w - 12, 1.2)
    const top = y + 6 + r * (h + 4)
    svg += `<path d="M6 ${f(top + h / 2)}h${f(w - 12)}" stroke="#f6e7c6" stroke-width="1.2"/>${text(String(r), 13.5, top + h / 2, 7.8, '#1a0f30', 720)}`
    line.forEach((x, c) => {
      const left = from(c), cw = wide[c]!
      svg += body(left, top, cw, h, tintOf(x), 0, 1.7) + text(say(x, most), left + cw / 2, top + h / 2, 9, darkText(x))
    })
    cells.push({ x: w / 2, y: top + h / 2 })
  })
  if (rest > 0) svg += text(`+${rest}`, w / 2, bottom + 4, 8, '#fdf0d2', 700)
  svg += `<path d="M4 ${f(y)}h${f(w - 8)}" stroke="${INK}" stroke-width="7.6" stroke-linecap="round"/><path d="M4 ${f(y)}h${f(w - 8)}" stroke="#d98a4b" stroke-width="4" stroke-linecap="round"/>`
  return { svg, w, h: bottom + (rest > 0 ? 9 : 0) + 5, at: { x: w / 2, y: y + 6 + h / 2 }, cells }
}

/** An object: a small paper house with its class on the roof and a window for each thing it knows. */
function house(v: Val): Drawn {
  const pairs = (v.kv ?? []).slice(0, 5)
  const cls = clip(v.cls ?? 'thing', 14)
  const line = pairs.map(([k, x]) => ({ k: clip(k, 10), s: say(x, 12), v: x }))
  const kw = Math.max(0, ...line.map(l => l.k.length)) * 9 * ADV
  const vw = Math.max(16, ...line.map(l => l.s.length * 9.4 * ADV + 9))
  const w = Math.max(cls.length * 10.5 * ADV + 24, kw + vw + 27, 52)
  const y = DROP + 4
  const roof = 17
  const lh = 16.5
  const h = roof + 5 + Math.max(1, line.length) * lh
  part('wall', 6, y + roof, w - 12, h - roof); part('roof', 1, y - 1, w - 2, roof + 1)
  let svg = string(w / 2, 0, y)
  svg += `<path d="M6 ${f(y + roof)}v${f(h - roof)}h${f(w - 12)}v${f(-(h - roof))}z" fill="#ffd9a0" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`
  svg += `<path d="M${f(w / 2)} ${f(y - 1)}L${f(w - 1)} ${f(y + roof)}H1z" fill="#c4452f" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`
  svg += text(cls, w / 2, y + roof - 5.2, 10.5, PAPER, 780, `stroke="${INK}" stroke-width="2.6" paint-order="stroke"`)
  const cells: Drawn['cells'] = []
  line.forEach((l, i) => {
    const cy = y + roof + 4 + lh * (i + 0.5)
    svg += `<text x="11" y="${f(cy + 3.1)}" font-size="9" font-weight="660" fill="#4a2350">${esc(l.k)}</text>`
    svg += body(w - 10 - vw, cy - 6.6, vw, 13.2, tintOf(l.v), 0, 1.6) + text(l.s, w - 10 - vw / 2, cy, 9.4, darkText(l.v))
    cells.push({ x: w - 10 - vw / 2, y: cy })
  })
  return { svg, w, h: y + h + 1, at: { x: w / 2, y: y + h / 2 }, cells }
}

function draw(v: Val): Drawn {
  if ((v.t === 'list' || v.t === 'tuple') && v.xs) {
    if (v.xs.length && v.xs.every(x => (x.t === 'list' || x.t === 'tuple') && x.xs)) return rows(v)
    const xs = v.xs.slice(0, 9)
    return rail(xs.map(x => ({ v: x })), (v.n ?? v.xs.length) - xs.length, { count: true, ends: v.t === 'list' ? ['[', ']'] : ['(', ')'], bar: v.t === 'list' ? '#d98a4b' : '#c9c0f2' })
  }
  if (v.t === 'set' && v.xs) {
    const xs = v.xs.slice(0, 9)
    return rail(xs.map(x => ({ v: x })), (v.n ?? v.xs.length) - xs.length, { count: false, ends: ['{', '}'], bar: '#93e0b8', net: true })
  }
  if (v.t === 'dict' && v.kv) {
    const kv = v.kv.slice(0, 7)
    return rail(kv.map(([key, x]) => ({ key, v: x })), (v.n ?? v.kv.length) - kv.length, { count: false, ends: ['{', '}'], bar: '#f2674e' })
  }
  if (v.t === 'obj' && v.kv && !flat(v)) return house(v)
  return single(v)
}

/** A lantern with its tag or tags. `given` ones were hung by the town, not by the program. note: what it is, in a few words, and small: how big those letters are, in tenths of the lantern's size */
export function lantern(names: readonly string[], v: Val, o: { given?: boolean; note?: string; small?: number } = {}): Drawn {
  parts = []
  const d = draw(v), mine = parts; parts = []
  const tags = names.map((n, i) => ({ n, tilt: (n.length + i) % 2 ? 1.6 : -1.8 }))
  const small = o.small ?? 9, name = (n: string, size = 11.5): number => n.length * size * ADV + 13, text = o.note?.replaceAll('`', ''), least = Math.max(name(names[0]!, named(small)) - 13, names.length > 1 ? 0 : d.w * 0.9)
  let note = text ? noteOf(text, small, Math.max(least, 56)) : undefined; if (note && note.rows.length > 3) note = noteOf(text!, small, Math.max(least, 78)) // (rather a wider paper than four short lines)
  const wide = tags.map((t, i) => (i || !note ? name(t.n) : Math.max(name(t.n, named(small)), note.wide + 15)))
  const total = wide.reduce((a, b) => a + b, 0) + 4 * Math.max(0, tags.length - 1)
  const w = Math.max(d.w, total)
  const dx = (w - d.w) / 2
  let x = (w - total) / 2
  let svg = `<g transform="translate(${f(dx)} 0)"><g class="lit">${d.svg}</g></g>`
  let h = d.h
  tags.forEach((t, i) => {
    const drawn = tagShape(t.n, x + wide[i]! / 2, d.h + 3, o.given ? '#a9d8ef' : PAPER, t.tilt, i ? undefined : note)
    svg += `<g data-tag="${i}">${drawn.svg}</g>`
    x += wide[i]! + 4
    h = Math.max(h, d.h + 3 + drawn.h + 2)
  })
  const made = [...mine.map(p => ({ ...p, x: p.x + dx })), ...parts]; parts = null
  return {
    parts: made,
    svg: `<svg viewBox="0 0 ${f(w)} ${f(h)}" style="width:${f(w / 10)}em;height:${f(h / 10)}em" role="img" aria-label="${esc(`${names.join(' and ')}: ${shown(v.r)}`)}">${svg}</svg>`,
    w,
    h,
    at: { x: d.at.x + dx, y: d.at.y },
    cells: d.cells.map(c => ({ x: c.x + dx, y: c.y })),
    row: d.row,
  }
}
