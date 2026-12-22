/**
 * How the things a program works on look: stones on a plank, a tree that hangs
 * like a mobile, a map with roads, calls that wait like one house behind the
 * other. Each drawing here is one function: it gets what the program knows at
 * this moment and says which things stand where. Moving them is picture.ts.
 *
 * Why these and no others, and where the sizes and the tilt come from:
 * docs/research/real/pictures-of-data.md.
 */
import type { Picture } from '../content/town'
import type { Val } from '../engine/types'
import { body, INK, say, text, TINT, type Tint } from './lantern'
import type { Frame } from './script'
import { shown } from './shown'

export interface Pt { x: number; y: number }
/** One thing that can move. Its picture is drawn around 0, 0. */
export interface Thing extends Pt {
  k: string
  html: string
  /** low ones lie at the back */
  z?: number
  /** where it comes from the first time it is seen */
  from?: Pt
  /** how high it is lifted on its way */
  hop?: number
  /** the light has to run here from that thing before this one changes */
  by?: string
}
/** Everything that is tied to things and follows them. */
export interface Line { k: string; cls: string; d(at: (k: string) => Pt): string }
export interface View {
  w: number
  h: number
  things: Thing[]
  lines: Line[]
  /** the names that can be seen here, as tags on the beam */
  tags: { name: string; fill: string }[]
  /** where the parts of a name are, so that whoever reads one touches it */
  cells: Record<string, Pt[]>
  /** the numbers of the lists and objects that can be seen here as one thing each */
  parts?: Set<number>
}
export interface Call { k: number; up: number; fn: string; args: [string, Val][]; value?: Val; open: boolean; seen: boolean }
export interface Seen {
  rooms: readonly Frame[]
  calls: readonly Call[]
  /** the newest value of this name, even when its call is over. `self.row` looks inside */
  get(name: string): Val | undefined
  /** only if the call that runs right now has it */
  now(name: string): Val | undefined
  /** the biggest thing this name ever stood for: all of the tree, not the branch you are at */
  whole(name: string): Val | undefined
  /** what a drawing wants to know again at its next look */
  keep: Map<string, unknown>
  /** the names a night brought along */
  given: ReadonlySet<string>
  /** the names that stand between `[` and `]` in the program, or come out of `enumerate`: they say where in a list */
  places: readonly string[]
}

const PAPER = '#fdf0d2'
const BLUE = '#a9d8ef'
const MINT = '#a8f0cb'
const HALF: Tint = { a: '#9a5a4c', b: '#d08f5c', c: '#f2c68c' }
const f = (n: number): string => String(+n.toFixed(1))
const wide = (s: string, size = 13): number => s.length * size * 0.6
const number = (v: Val | undefined): number | null => (v && (v.t === 'int' || v.t === 'float') ? Number(v.r) : null)
const bare = (r: string): string => shown(r).replace(/^"([^"\\]*)"$/, '$1')
/** A value as the few letters that fit on a thing. */
const label = (v: Val, n = 11): string => {
  if (v.t === 'obj') return say(v, n + 4).replace(/"/g, '')
  const s = (v.t === 'list' || v.t === 'tuple') && v.xs?.length && v.xs.every(x => !x.xs && !x.kv) ? v.xs.map(x => bare(x.r)).join(' ') : bare(v.r)
  return s.length > n ? `${s.slice(0, n - 1)}…` : s
}

// ---- the parts everything is made of ----

/** 0 dark, 1 glowing, 2 burning. */
type Glow = 0 | 1 | 2
function lamp(s: string, on: Glow = 2, here = false): { html: string; w: number } {
  const w = Math.max(29, wide(s) + 14)
  const h = 27
  const t = on === 2 ? TINT.int! : on === 1 ? HALF : TINT.off!
  const halo = here ? `<ellipse rx="${f(w / 2 + 17)}" ry="${h / 2 + 17}" fill="#ffce52" opacity=".16"/><ellipse rx="${f(w / 2 + 9)}" ry="${h / 2 + 9}" fill="#ffce52" opacity=".3"/>` : ''
  return { w, html: halo + body(-w / 2, -h / 2, w, h, t, 0, 2.4) + text(s, 0, 0, s.length <= 2 ? 15.5 : 12.5, on ? '#1a0f30' : '#f3ecff') }
}
/** A paper tag with a name on it, its middle at 0, 0. */
const tagWide = (name: string): number => wide(name, 11) + 11
function tag(name: string, fill = PAPER, tilt = -1.6): string {
  const w = tagWide(name)
  return `<g transform="rotate(${tilt})"><path d="M${f(-w / 2 + 1)} -8h${f(w - 2)}l1.4 7.6l-2.2 8h${f(-(w - 4))}l-1.6 -7.4z" fill="${fill}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>${text(name, 0, 0, 11, '#1a0f30')}</g>`
}
/** A name that points at a place: the tag, and a little arrow over it. */
const pointer = (name: string, fill = PAPER): string => `<path d="M0 -18l5 8h-10z" fill="${fill}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>${tag(name, fill)}`
/** A stone cut by hand. It stands on 0, 0 and is as high as its number. */
function stone(s: string, w: number, h: number, seed: number): string {
  const j = (n: number): number => ((Math.imul(seed + n * 7, 2654435761) >>> 0) / 4294967296 - 0.5) * 3
  const l = -w / 2, r = w / 2
  const shape = `M${f(l + 1 + j(1))} 0L${f(l + j(2))} ${f(-h + 5)}L${f(l + 6 + j(3))} ${f(-h + j(4) * 0.4)}L${f(r - 5 + j(5))} ${f(-h + 1 + j(6) * 0.5)}L${f(r + j(7) * 0.6)} ${f(-h + 7)}L${f(r - 1)} 0z`
  const size = Math.min(15, (w - 6) / Math.max(1, s.length * 0.6))
  return `<path d="${shape}" fill="#b5a4dc" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M${f(l + 3)} ${f(-h + 6)}L${f(l + 7)} ${f(-h + 2.4)}H${f(r - 6)}L${f(r - 3)} ${f(-h + 7)}z" fill="#e4d9fa"/><path d="M${f(r - 6)} ${f(-h + 9)}L${f(r - 2)} ${f(-h + 9)}V-1.6H${f(r - 9)}z" fill="#7f6bb4" opacity=".7"/>${text(s, 0, Math.min(-9, -h / 2 + 1), size, '#1a0f30')}`
}
const card = (s: string, w: number, seed: number, fill = PAPER): string =>
  `<g transform="rotate(${(seed % 5) - 2})"><path d="M${f(-w / 2)} -25h${f(w)}l-1 24.4h${f(-(w - 2))}z" fill="${fill}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>${text(s, 0, -12.6, s.length <= 2 ? 15 : 12, '#1a0f30')}</g>`
const small = (s: string, x: number, y: number, fill = '#c9c0f2'): string => text(s, x, y, 9, fill, 640)
const plank = (x0: number, x1: number, y: number): string =>
  `<path d="M${f(x0)} ${f(y)}h${f(x1 - x0)}v6h${f(x0 - x1)}z" fill="#d98a4b" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M${f(x0 + 3)} ${f(y + 1.6)}h${f(x1 - x0 - 8)}" stroke="#f3b87a" stroke-width="1.4"/>`
const seedOf = (s: string): number => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7)

// ---- whatever the player calls it ----

const isList = (v: Val): boolean => v.t === 'list' || v.t === 'set'
/** `*` is every list the program made itself, in the order they came up, the ones inside its things too: `rope`, `canteen.pile`. */
function listsOf(s: Seen, of: string | string[], fits: (v: Val) => boolean = () => true): string[] {
  const own = (): string[] => {
    const mine = (s.keep.get('own') as Map<string, number | undefined> | undefined) ?? new Map<string, number | undefined>()
    s.keep.set('own', mine)
    const brought = new Set<number>()
    const all = (v: Val): void => { if (v.id !== undefined) brought.add(v.id); v.xs?.forEach(all); v.kv?.forEach(([, x]) => all(x)) }
    for (const n of s.given) { const v = s.get(n); if (v) all(v) }
    for (const r of s.rooms)
      for (const [n, v] of r.names) {
        const parts: [string, Val][] = v.t === 'obj' ? (v.kv ?? []).map(([k, x]) => [`${n}.${k}`, x]) : [[n, v]]
        for (const [m, x] of parts) if (isList(x) && !s.given.has(m) && !brought.has(x.id!) && (mine.has(m) || ![...mine.values()].includes(x.id))) mine.set(m, x.id)
      }
    return [...mine.keys()].filter(n => { const v = s.get(n); return !!v && fits(v) })
  }
  return [...new Set([of].flat().flatMap(n => (n === '*' ? own().slice(0, 3) : [n])))]
}

// ---- one thing stays the same thing when it changes its place ----

interface Kept { id: string; r: string }
/** Which of the new things are the old ones, somewhere else? Nobody moves who needn't. */
function follow(s: Seen, name: string, xs: readonly Val[]): Kept[] {
  const old = (s.keep.get(`ids ${name}`) as Kept[] | undefined) ?? []
  const free = new Set(old.map((_, i) => i))
  const out: (Kept | undefined)[] = xs.map((v, i) => (old[i]?.r === v.r ? (free.delete(i), old[i]) : undefined))
  xs.forEach((v, i) => {
    if (out[i]) return
    const near = [...free].filter(j => old[j]!.r === v.r).sort((a, b) => Math.abs(a - i) - Math.abs(b - i))[0]
    if (near === undefined) return
    free.delete(near)
    out[i] = old[near]
  })
  // A dial was turned, so the program is the same and one value isn't. It stays the same thing with another number on it.
  if (s.keep.get('dial') && xs.length === old.length) for (const i of xs.keys()) if (!out[i]) { const j = [...free][0]!; free.delete(j); out[i] = { id: old[j]!.id, r: xs[i]!.r } }
  const all = xs.map((v, i) => {
    if (out[i]) return out[i]!
    const n = ((s.keep.get('count') as number | undefined) ?? 0) + 1
    s.keep.set('count', n)
    return { id: `${name}:${n}`, r: v.r }
  })
  s.keep.set(`ids ${name}`, all)
  return all
}

/** Names of the running call that stand for this very thing, not for one that looks the same. */
function flags(s: Seen, id: number | undefined, not: string[] = []): string[] {
  if (id === undefined) return []
  const room = s.rooms[s.rooms.length - 1]
  const out: string[] = []
  for (const [n, v] of room?.names ?? []) {
    if (v.id === id && !not.includes(n)) out.push(n)
    else if (n === 'self') for (const [k, x] of v.kv ?? []) if (x.id === id) out.push(k)
  }
  return out
}

// ---- lists: stones, cards, piles, queues ----

/** What two ends are called that close in on something. */
const PAIRS = [['first', 'last'], ['lo', 'hi'], ['low', 'high'], ['start', 'end'], ['begin', 'end'], ['left', 'right'], ['a', 'b']] as const
const dim = (html: string, on: boolean): string => (on ? `<g opacity=".28">${html}</g>` : html)
/** A place with nobody in it. */
const hole = (w: number): string => `<path d="M${f(-w / 2)} -25h${f(w)}v24.4h${f(-w)}z" fill="#1c1738" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>${text('None', 0, -12.6, 10.5, '#8f86c4')}`

function row(s: Seen, d: Extract<Picture, { as: 'row' | 'queue' }>): View {
  const names = listsOf(s, d.of)
  const base = new Map<string, number>()
  const count = (n: string): Val[] | undefined => {
    const m = /^(\d+)\.\.(\w+)$/.exec(n)
    const to = m && (number(s.get(m[2]!)) ?? (/^\d+$/.test(m[2]!) ? Number(m[2]) : null))
    if (!m || to === null) return undefined
    base.set(n, Number(m[1]))
    return Array.from({ length: Math.min(128, Math.max(0, to - Number(m[1]) + 1)) }, (_, i) => ({ t: 'int', r: String(i + Number(m[1])) }) as Val)
  }
  // A dictionary stands there like a list, with its words under the plank where a list has its numbers.
  const rows = names.flatMap(n => { const v = s.get(n) ?? (count(n) && ({ t: 'list', r: n } as Val)); const xs = v?.xs ?? count(n) ?? (v?.t === 'dict' ? v.kv?.map(([, x]) => x) : undefined); return v && xs ? [{ n, v, xs, words: v.t === 'dict' ? v.kv!.map(([k]) => bare(k)) : null }] : [] })
  const all = rows.flatMap(r => r.xs)
  const stones = !d.flat && all.length > 0 && all.every(v => number(v) !== null)
  const top = Math.max(1, ...all.map(v => number(v) ?? 0))
  const low = Math.min(0, ...all.map(v => number(v) ?? 0))
  const high = (v: Val): number => (stones ? 19 + 34 * ((number(v)! - low) / (top - low)) : 26)
  // More than anybody could read: narrow ones without a number.
  const thin = stones && all.length > 20
  const w = thin ? Math.max(2, 440 / all.length) : Math.max(31, ...all.map(v => wide(label(v), stones ? 14 : 12) + 13), ...rows.flatMap(r => (r.words ?? []).map(k => wide(k, 10))))
  const step = thin ? w : w + 6
  const many = rows.length > 1
  const left = many ? Math.max(...rows.map(r => tagWide(r.n))) + 12 : 0
  const ends = d.as === 'row' && d.ends ? PAIRS.map(p => ({ p, from: number(s.now(p[0])), to: number(s.now(p[1])) })).find(e => e.from !== null && e.to !== null) : undefined
  // Does the second end stand on the last one, or one behind it? Its first value says so.
  if (ends && s.keep.get('open') === undefined) s.keep.set('open', ends.to === rows[0]?.xs.length && !base.get(rows[0]?.n ?? ''))
  const out = (i: number): boolean => { const n = i + (base.get(rows[0]!.n) ?? 0); return !!ends && (n < ends.from! || n > ends.to! || (n === ends.to && !!s.keep.get('open'))) }
  const marks = d.as === 'row' ? [...new Set([...(ends?.p ?? []), ...(d.marks ?? []).flatMap(m => (m === '*' ? s.places : [m]))])] : []
  const hand = d.as === 'row' && d.hand ? s.now(d.hand) : undefined
  const over = d.as === 'row' && d.hand ? 40 : 0
  // The names that hold a place hang under the first plank, so the second one makes room for them.
  const pins = d.as === 'row' && (!!d.ends || !!d.marks?.length)
  const gap = pins ? 40 : 14
  const under = d.as === 'row' && d.ends ? 72 : pins && !many ? 44 : 14
  const tall = (stones ? 53 : 28) + (many ? 6 : 8)
  const things: Thing[] = []
  const cells: View['cells'] = {}
  const most = Math.max(2, ...rows.map(r => r.xs.length))
  const seenBefore = new Map<string, Pt>()
  rows.forEach((r, k) => {
    const xs = r.xs
    const ids = r.words ? r.words.map(k => ({ id: `${r.n}|${k}`, r: k })) : follow(s, r.n, xs)
    const y = over + tall * (k + 1) + gap * k
    const at = (i: number): number => left + w / 2 + 4 + i * step
    cells[r.n] = xs.map((v, i) => ({ x: at(i), y: y - high(v) / 2 }))
    things.push({ k: `plank ${r.n}`, x: 0, y, z: 1, html: plank(left, left + most * step + 6, 0) + (d.as === 'row' && !base.has(r.n) && !thin ? xs.map((_, i) => (r.words ? text(r.words[i]!, at(i), 14, 10, '#c9c0f2', 640) : small(String(i), at(i), 13.5))).join('') : d.as === 'queue' && xs.length ? small('front', at(0), 13.5) : '') })
    if (many) things.push({ k: `name ${r.n}`, x: left / 2 - 4, y: y - 10, html: tag(r.n) })
    xs.forEach((v, i) => {
      const it = ids[i]!
      const t = label(v)
      const twin = [...seenBefore].find(([key]) => key.endsWith(`|${v.r}`))?.[1]
      things.push({ k: it.id, x: at(i), y, z: 3, hop: 24, from: twin ?? { x: at(i), y: y - 46 }, html: dim(thin ? `<path d="M${f(-w / 2)} 0v${f(-high(v))}h${f(w)}V0z" fill="#b4a4dc" stroke="${INK}" stroke-width=".7"/>` : stones ? stone(t, w, high(v), seedOf(it.id)) : v.t === 'none' ? hole(w) : card(t, w, seedOf(it.id)), k === 0 && out(i)) })
      seenBefore.set(`${it.id}|${v.r}`, { x: at(i), y })
    })
    if (k) return
    const taken: number[] = []
    for (const m of marks) {
      const n = number(s.now(m))
      const i = n === null ? -1 : n - (base.get(r.n) ?? 0)
      if (i < (ends ? -1 : 0) || n === null || i > most) continue
      const deep = taken.filter(x => x === i).length
      taken.push(i)
      things.push({ k: `mark ${m}`, x: at(i), y: y + 33 + deep * 17, z: 5, html: deep ? tag(m, BLUE, 1.5) : pointer(m, BLUE) })
      cells[m] = [{ x: at(i), y: y + 33 + deep * 17 }]
    }
    if (hand && !hand.xs && !hand.kv) {
      const i = marks.map(m => number(s.now(m))).find(n => n !== null) ?? most
      const t = label(hand)
      things.push({ k: 'hand', x: at(Math.min(i, most - 1)), y: over - 4, z: 6, hop: 12, html: `${number(hand) !== null && stones ? stone(t, w, Math.min(34, high(hand)), 3) : card(t, w, 1)}<g transform="translate(${f(w / 2 + tagWide((d as { hand: string }).hand) / 2 + 3)} -10)">${tag((d as { hand: string }).hand, BLUE)}</g>` })
    }
  })
  return { w: left + (most + (ends ? 0.8 : 0)) * step + 8, h: over + rows.length * tall + (rows.length - 1) * gap + 6 + under, things, lines: [], tags: many ? [] : rows.map(r => ({ name: base.has(r.n) ? `${base.get(r.n)} to ${r.xs.at(-1)?.r ?? base.get(r.n)}` : r.n, fill: PAPER })), cells }
}

function pile(s: Seen, d: Extract<Picture, { as: 'pile' }>): View {
  // A list of piles is as many piles as it has, `pegs[0]`, `pegs[1]` and so on.
  const piles = listsOf(s, d.of).flatMap(n => { const xs = s.get(n)?.xs; return !xs ? [] : xs.length > 1 && xs.every(x => x.xs) ? xs.map((x, i) => ({ n: `${n}[${i}]`, xs: x.xs! })) : [{ n, xs }] })
  const most = Math.max(4, ...piles.map(p => p.xs.length))
  const things: Thing[] = []
  const cells: View['cells'] = {}
  let x = 0
  const h = 27
  for (const p of piles) {
    const w = Math.max(64, ...p.xs.map(v => wide(label(v, 14), 12.5) + 20), tagWide(p.n) + 8)
    const ids = follow(s, p.n, p.xs)
    const mid = x + w / 2
    const at = (i: number): number => most * h - i * h
    cells[p.n] = p.xs.map((_, i) => ({ x: mid, y: at(i) - h / 2 }))
    things.push({ k: `plank ${p.n}`, x: 0, y: most * h, z: 1, html: plank(x, x + w, 0) })
    if (piles.length > 1) things.push({ k: `name ${p.n}`, x: mid, y: most * h + 18, html: tag(p.n) })
    p.xs.forEach((v, i) => {
      const t = label(v, 14)
      const seed = seedOf(ids[i]!.id)
      const bw = w - 8 - (seed % 3) * 3
      things.push({ k: ids[i]!.id, x: mid + (seed % 5) - 2, y: at(i), z: 3 + i, from: { x: mid, y: -20 }, html: `<path d="M${f(-bw / 2)} ${-h + 1}h${f(bw)}l-1.4 ${h - 2}h${f(-(bw - 3))}z" fill="${['#e8b27a', '#d9a0b4', '#9fc6dc'][seed % 3]}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M${f(-bw / 2 + 4)} ${-h + 4}h${f(bw - 9)}" stroke="#fff3d6" stroke-width="1.6" opacity=".7"/>${text(t, 0, -h / 2 + 0.5, 12.5, '#1a0f30')}` })
    })
    if (p.xs.length) things.push({ k: `top ${p.n}`, x: x + w + 19, y: at(p.xs.length - 1) - h / 2, z: 9, html: `<path d="M-19 0l8 -5v10z" fill="${BLUE}" stroke="${INK}" stroke-width="1.8"/>${tag('top', BLUE)}` })
    x += w + 46
  }
  return { w: Math.max(80, x), h: most * h + (piles.length > 1 ? 28 : 8), things, lines: [], tags: piles.length > 1 ? [] : piles.map(p => ({ name: p.n, fill: PAPER })), cells }
}

/** Coats on numbered hooks: a list of lists, each row one hook. */
function hooks(s: Seen, d: Extract<Picture, { as: 'hooks' }>): View {
  const name = listsOf(s, d.of, v => !!v.xs?.length && v.xs.every(x => x.xs))[0] ?? [d.of].flat()[0]!
  const rows = s.get(name)?.xs ?? []
  const things: Thing[] = []
  const at: Pt[] = []
  const h = Math.min(31, 190 / Math.max(5, rows.length))
  let most = 90
  rows.forEach((r, i) => {
    const y = i * h + 15
    at.push({ x: 14, y })
    things.push({ k: `hook ${i}`, x: 14, y, z: 2, html: `<path d="M10 -2H150" stroke="${INK}" stroke-width="5"/><path d="M10 -2H150" stroke="#8f92d6" stroke-width="2"/><circle r="11" fill="#d98a4b" stroke="${INK}" stroke-width="2.4"/>${text(String(i), 0, 0, 12.5, '#1a0f30')}` })
    let x = 34
    const ids = follow(s, `${name} ${i}`, r.xs ?? [])
    ;(r.xs ?? []).forEach((v, k) => {
      const t = label(v, 13)
      const w = wide(t, 11.5) + 12
      things.push({ k: ids[k]!.id, x: x + w / 2, y: y + 11, z: 3, hop: 18, from: { x: x + w / 2, y: -20 }, html: card(t, w, seedOf(ids[k]!.id), ['#ffd98a', '#f6b9a0', '#bfe3d2'][seedOf(t) % 3]) })
      x += w + 6
    })
    most = Math.max(most, x)
  })
  return { w: Math.max(170, most), h: Math.max(1, rows.length) * h + 8, things, lines: [], tags: [{ name, fill: PAPER }], cells: { [name]: at } }
}

/** Each oven is a row, each loaf as long as it bakes. The longest row is when everything is done. */
function bars(s: Seen, d: Extract<Picture, { as: 'bars' }>): View {
  const rows = (s.get(d.of)?.xs ?? []).map(r => r.xs ?? [r])
  const sum = rows.map(r => r.reduce((n, v) => n + (number(v) ?? 0), 0))
  const most = Math.max(1, ...sum)
  const unit = Math.min(26, 250 / most)
  const things: Thing[] = []
  const at: Pt[] = []
  rows.forEach((r, i) => {
    const y = i * 33 + 26
    at.push({ x: 20, y: y - 12 })
    things.push({ k: `oven ${i}`, x: 0, y, z: 1, html: plank(24, 30 + most * unit, 0) + text(String(i), 10, -9, 12, '#c9c0f2') })
    let x = 27
    const ids = follow(s, `${d.of} ${i}`, r)
    r.forEach((v, k) => {
      const w = Math.max(6, (number(v) ?? 0) * unit)
      things.push({ k: ids[k]!.id, x: x + w / 2, y, z: 3, hop: 14, from: { x: x + w / 2, y: -26 }, html: `<path d="M${f(-w / 2 + 1)} 0v-15q0 -9 9 -9h${f(Math.max(0, w - 20))}q9 0 9 9v15z" fill="#e8a55a" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M${f(-w / 2 + 7)} -18h${f(Math.max(0, w - 16))}" stroke="#ffe0a4" stroke-width="2" stroke-linecap="round"/>${w > 12 ? text(label(v), 0, -10, 12.5, '#1a0f30') : ''}` })
      x += w
    })
    if (sum[i]) things.push({ k: `sum ${i}`, x: 42 + most * unit, y: y - 11, z: 4, html: text(f(sum[i]!), 0, 0, 14, sum[i] === most ? '#ffce52' : '#c9c0f2') })
  })
  return { w: 58 + most * unit, h: Math.max(1, rows.length) * 33 + 4, things, lines: [], tags: [{ name: d.of, fill: PAPER }], cells: { [d.of]: at } }
}

// ---- things tied to each other ----

interface Node { k: string; id?: number; s: string; r: string; kids: (Node | null)[]; two: boolean; x: number; y: number; m: number }
const solid = (v: Val): boolean => !v.xs && !v.kv && v.t !== 'none'
/** `[jar, left, right]`, `[name, [kid, kid]]`, or an object that holds others of its kind. */
function nodeOf(v: Val | undefined, path = 't'): Node | null {
  if (!v || v.t === 'none') return null
  if (v.xs) {
    const [head, ...rest] = v.xs
    if (!head) return null
    if (head.xs) return null
    const one = rest.length === 1 && rest[0]!.xs?.length && rest[0]!.xs.every(x => x.xs) ? rest[0]!.xs : rest.filter(x => x.xs || x.t === 'none')
    return { k: path, id: v.id, s: label(head, 9), r: head.r, two: rest.length === 2, kids: one.map((x, i) => nodeOf(x, `${path}.${i}`)), x: 0, y: 0, m: 1 }
  }
  if (!v.kv) return null
  const held = v.kv.filter(([n]) => !/^(parent|up|above|owner|town)$/.test(n))
  const head = held.find(([, x]) => solid(x))?.[1]
  const lists = held.find(([, x]) => x.xs?.some(y => y.t === 'obj'))?.[1].xs
  const kids = lists ?? held.filter(([, x]) => x.t === 'obj' || x.t === 'none').map(([, x]) => x)
  return { k: `o${v.id ?? path}`, id: v.id, s: head ? label(head, 9) : '', r: head?.r ?? '', two: !lists && kids.length === 2, kids: kids.map((x, i) => nodeOf(x, `${path}.${i}`)), x: 0, y: 0, m: 1 }
}
const each = (n: Node | null, see: (n: Node, up: Node | null) => void, up: Node | null = null): void => {
  if (!n) return
  see(n, up)
  for (const k of n.kids) each(k, see, n)
}

/** A tree of lamps, hung up like a mobile: the heavier side of a beam goes down. */
function tree(s: Seen, d: Extract<Picture, { as: 'tree' }>): View {
  const root = nodeOf(s.whole(d.of))
  const empty: View = { w: 120, h: 50, things: [], lines: [], tags: [{ name: d.of, fill: PAPER }], cells: {} }
  if (!root) return empty
  let two = true
  let wmax = 29
  each(root, n => { if (n.kids.length && !n.two) two = false; wmax = Math.max(wmax, wide(n.s) + 14) })
  const dx = wmax + 5
  const dy = 50
  let n = 0
  // In a tree with a left and a right, reading from left to right is the order of the jars.
  const place = (t: Node): void => {
    if (two) {
      if (t.kids[0]) place(t.kids[0])
      t.x = n++ * dx
      if (t.kids[1]) place(t.kids[1])
    } else {
      const kids = t.kids.filter((k): k is Node => !!k)
      kids.forEach(place)
      t.x = kids.length ? (kids[0]!.x + kids[kids.length - 1]!.x) / 2 : n++ * (dx + 6)
    }
    t.m = 1 + t.kids.reduce((m, k) => m + (k?.m ?? 0), 0)
  }
  place(root)
  // tan(tilt) = (right - left) · arm / ((left + right + beam) · h), held so that it can be read
  const drop = (t: Node, y: number): void => {
    t.y = y
    const turn = t.kids.reduce((m, k) => m + (k ? k.m * (k.x - t.x) : 0), 0) / ((t.m + 1) * 70)
    const lean = two ? Math.max(-0.158, Math.min(0.158, turn)) : 0
    for (const k of t.kids) if (k) drop(k, y + dy + (k.x - t.x) * lean)
  }
  drop(root, 24)
  const lit = d.lit ? s.get(d.lit) : undefined
  const burning = new Set((lit?.xs ?? lit?.kv?.map(([k]) => ({ r: k }) as Val) ?? []).map(x => x.r))
  const here = s.now(d.of)?.id
  const things: Thing[] = []
  const lines: Line[] = []
  const cells: Pt[] = []
  let low = 0
  let right = 0
  const parts = new Set<number>()
  each(root, (t, up) => {
    if (t.id !== undefined) parts.add(t.id)
    const me = here !== undefined && t.id === here && s.rooms.length > 1
    const l = lamp(t.s, !d.lit || burning.has(t.r) ? 2 : 0, me)
    things.push({ k: t.k, x: t.x + dx / 2, y: t.y, z: 3, from: { x: t.x + dx / 2, y: t.y - 60 }, html: l.html })
    low = Math.max(low, t.y)
    right = Math.max(right, t.x + dx)
    if (me) cells.push({ x: t.x + dx / 2, y: t.y }, ...t.kids.map(k => ({ x: (k?.x ?? t.x) + dx / 2, y: k?.y ?? t.y + 20 })))
    let fy = 0
    for (const name of flags(s, t.id, t === root && s.rooms.length < 2 ? [d.of] : [])) {
      const x = t.x + dx / 2 + l.w / 2 + tagWide(name) / 2 - 1
      things.push({ k: `flag ${name}`, x, y: t.y - 9 + fy, z: 6, html: tag(name, BLUE, 2) })
      right = Math.max(right, x + tagWide(name) / 2)
      fy += 15
    }
    if (!up) lines.push({ k: 'hook', cls: 'rope', d: at => { const p = at(t.k); return `M${f(p.x)} -30V${f(p.y - 13)}` } })
    const kids = t.kids.filter((k): k is Node => !!k)
    if (!kids.length) return
    const bar = (at: (k: string) => Pt): { p: Pt; ends: { x: number; y: number; to: number }[] } => {
      const p = at(t.k)
      const ends = kids.map(k => { const q = at(k.k); return { x: q.x, y: q.y - dy + 21, to: q.y - 13 } })
      return { p, ends }
    }
    lines.push({
      k: `ropes ${t.k}`, cls: 'rope', d: at => {
        const { p, ends } = bar(at)
        return `M${f(p.x)} ${f(p.y + 12)}V${f(p.y + 21)}${ends.map(e => `M${f(e.x)} ${f(e.y)}V${f(e.to)}`).join('')}`
      },
    })
    lines.push({
      k: `beam ${t.k}`, cls: 'beam', d: at => {
        const { p, ends } = bar(at)
        const mid = { x: p.x, y: p.y + 21 }
        // With one side empty the beam still has its other arm, with nothing on it.
        const far = ends.length === 1 && t.two ? [{ x: 2 * p.x - ends[0]!.x, y: 2 * mid.y - ends[0]!.y }] : []
        const all = [...ends, ...far].sort((a, b) => a.x - b.x)
        const arm = (e: { x: number; y: number }): string => `L${f(far.includes(e as never) ? p.x + (e.x - p.x) * Math.min(1, 16 / Math.abs(e.x - p.x)) : e.x)} ${f(far.includes(e as never) ? mid.y + (e.y - mid.y) * Math.min(1, 16 / Math.abs(e.x - p.x)) : e.y)}`
        return all.map(e => `M${f(mid.x)} ${f(mid.y)}${arm(e)}`).join('')
      },
    })
  })
  const tags = [{ name: d.of, fill: PAPER }, ...(d.lit ? [{ name: d.lit, fill: '#ffd35c' }] : [])]
  return { w: right, h: low + 20, things, lines, tags, cells: { [d.of]: cells.length ? cells : [{ x: root.x + dx / 2, y: root.y }] }, parts }
}

/** A list as a tree, filled from the left. The numbers under the lamps are the places in the list. */
function heap(s: Seen, d: Extract<Picture, { as: 'heap' }>): View {
  const xs = s.get(d.of)?.xs ?? []
  const ids = follow(s, d.of, xs)
  // Whoever leaves takes nobody's place away: the pile stays as wide as it was.
  const most = s.keep.get('heap') as { w: number; rows: number } | undefined
  const w = Math.max(most?.w ?? 0, 36, ...xs.map(v => wide(label(v)) + 19))
  const rows = Math.max(most?.rows ?? 1, Math.floor(Math.log2(Math.max(1, xs.length))) + 1)
  s.keep.set('heap', { w, rows })
  const base = 2 ** (rows - 1)
  const at = (i: number): Pt => {
    const deep = Math.floor(Math.log2(i + 1))
    const slot = (base * w) / 2 ** deep
    return { x: (i + 1 - 2 ** deep + 0.5) * slot, y: 20 + deep * 49 }
  }
  const things: Thing[] = xs.map((v, i) => ({ k: ids[i]!.id, ...at(i), z: 3, hop: 10, from: { x: at(i).x, y: at(i).y + 40 }, html: lamp(label(v)).html }))
  xs.forEach((_, i) => things.push({ k: `at ${i}`, x: at(i).x, y: at(i).y + 19, z: 4, html: small(String(i), 0, 0) }))
  const taken: number[] = []
  const cells: View['cells'] = { [d.of]: xs.map((_, i) => at(i)) }
  for (const m of d.marks ?? []) {
    const i = number(s.now(m))
    if (i === null || i < 0 || i >= xs.length) continue
    const p = { x: at(i).x + w / 2 + tagWide(m) / 2 - 9, y: at(i).y - 14 + 15 * taken.filter(x => x === i).length }
    things.push({ k: `mark ${m}`, ...p, z: 6, html: tag(m, BLUE, 2) })
    cells[m] = [p]
    taken.push(i)
  }
  const lines: Line[] = xs.flatMap((_, i) => {
    if (!i) return []
    const a = at((i - 1) >> 1), b = at(i)
    return [{ k: `twig ${i}`, cls: 'rope', d: () => `M${f(a.x)} ${f(a.y + 12)}L${f(b.x)} ${f(b.y - 12)}` }]
  })
  const right = Math.max(100, base * w, ...(d.marks ?? []).flatMap(m => (cells[m] ?? []).map(p => p.x + tagWide(m) / 2 + 3)))
  return { w: right, h: 20 + rows * 49 - 14, things, lines, tags: [{ name: d.of, fill: PAPER }], cells }
}

/** A list in which every place says which one comes next: rings on a wall, and the chain runs from ring to ring. */
function rings(s: Seen, name: string, xs: readonly Val[], marks: readonly string[]): View {
  const step = 56
  const far = Math.max(1, ...xs.map((v, i) => (number(v) === null ? 0 : Math.abs(number(v)! - i))))
  const y = 34 + 11 * far
  const at = (i: number): Pt => ({ x: 28 + i * step, y })
  const things: Thing[] = []
  const lines: Line[] = []
  const cells: View['cells'] = { [name]: xs.map((_, i) => at(i)) }
  xs.forEach((v, i) => {
    const to = number(v)
    things.push({ k: `ring ${i}`, ...at(i), z: 3, html: `<circle r="16.5" fill="none" stroke="${INK}" stroke-width="8.6"/><circle r="16.5" fill="${to === null ? '#1c1738' : '#2b2f6e'}" stroke="#a9a4d8" stroke-width="4.2"/><path d="M-10.5 -12.7A16.5 16.5 0 0 1 4 -16" fill="none" stroke="#e6e2ff" stroke-width="1.6"/>${to === null ? text('None', 0, 0, 9.5, '#a79fd6') : text(String(to), 0, 0, 15, '#ffe9b0')}` })
    things.push({ k: `at ${i}`, x: at(i).x, y: y + 29, z: 2, html: small(String(i), 0, 0) })
    if (to === null || to < 0 || to >= xs.length) return
    lines.push({
      k: `way ${i}`, cls: 'rope', d: () => {
        if (to === i) return `M${f(at(i).x - 8)} ${f(y - 17)}c-14 -26 30 -26 16 0m-1 -8l1 8l7 -4`
        const way = to > i ? 1 : -1
        const a = { x: at(i).x + 7 * way, y: y - 18 }, b = { x: at(to).x - 7 * way, y: y - 19 }
        const h = 13 + 20 * Math.abs(to - i) + (way < 0 ? 8 : 0)
        return `M${f(a.x)} ${f(a.y)}C${f(a.x + 6 * way)} ${f(a.y - h)} ${f(b.x - 6 * way)} ${f(b.y - h)} ${f(b.x)} ${f(b.y)}M${f(b.x - 7 * way)} ${f(b.y - 5)}L${f(b.x)} ${f(b.y)}L${f(b.x + 3 * way)} ${f(b.y - 8)}`
      },
    })
  })
  const taken: number[] = []
  for (const m of new Set(marks)) {
    const i = number(s.now(m))
    if (i === null || i < 0 || i >= xs.length) continue
    const deep = taken.filter(x => x === i).length
    taken.push(i)
    things.push({ k: `mark ${m}`, x: at(i).x, y: y + 54 + deep * 17, z: 5, html: deep ? tag(m, BLUE, 1.5) : pointer(m, BLUE) })
    cells[m] = [{ x: at(i).x, y: y + 54 }]
  }
  return { w: Math.max(100, xs.length * step), h: y + 34 + (marks.length ? 40 : 0), things, lines, tags: [{ name, fill: PAPER }], cells }
}

/** Things that each know the next one, tied together with a rope. */
function chain(s: Seen, d: Extract<Picture, { as: 'chain' }>): View {
  const wall = [d.of].flat().find(n => s.get(n)?.xs)
  if (wall) return rings(s, wall, s.get(wall)!.xs!, (d.marks ?? []).flatMap(m => (m === '*' ? s.places : [m])))
  const things: Thing[] = []
  const lines: Line[] = []
  const been = new Set<number>()
  let y = 22
  let most = 0
  const draw = (v: Val | undefined): boolean => {
    let x = 0
    let at = v
    let last: string | null = null
    if (!at?.kv || at.id === undefined || been.has(at.id)) return false
    while (at?.kv && at.id !== undefined && !been.has(at.id)) {
      been.add(at.id)
      const cls: string | undefined = at.cls
      const head = at.kv.find(([, z]) => solid(z))?.[1]
      const next: Val | undefined = at.kv.find(([n, z]) => z.t === 'obj' && z.cls === cls && !/^(prev|before|back|parent)$/.test(n))?.[1]
      const l = lamp(head ? label(head, 9) : ' ')
      const k = `o${at.id}`
      things.push({ k, x: x + l.w / 2, y, z: 3, from: { x: x + l.w / 2, y: y + 50 }, html: l.html })
      let fx = 0
      for (const n of flags(s, at.id)) {
        things.push({ k: `flag ${n}`, x: x + l.w / 2 + fx * 0.5, y: y + 32 + fx * 0.55, z: 6, html: fx ? tag(n, BLUE) : pointer(n, BLUE) })
        fx += 30
      }
      if (last) {
        const from = last
        lines.push({ k: `tie ${from} ${k}`, cls: 'rope', d: p => { const a = p(from), b = p(k); const e = { x: b.x - l.w / 2 - 2, y: b.y }; return `M${f(a.x + 12)} ${f(a.y)}Q${f((a.x + b.x) / 2)} ${f(Math.max(a.y, b.y) + 12)} ${f(e.x)} ${f(e.y)}M${f(e.x - 6)} ${f(e.y - 4)}L${f(e.x)} ${f(e.y)}L${f(e.x - 7)} ${f(e.y + 3)}` } })
      }
      const back: Val | undefined = at.kv.find(([n, z]) => z.t === 'obj' && z.cls === cls && /^(prev|before|back)$/.test(n))?.[1]
      if (back?.id !== undefined) lines.push({ k: `back ${k}`, cls: 'rope back', d: p => { const a = p(k), b = p(`o${back.id}`); return a && b ? `M${f(a.x - 10)} ${f(a.y - 9)}Q${f((a.x + b.x) / 2)} ${f(Math.min(a.y, b.y) - 24)} ${f(b.x + 12)} ${f(b.y - 13)}M${f(b.x + 20)} ${f(b.y - 14)}L${f(b.x + 12)} ${f(b.y - 13)}L${f(b.x + 17)} ${f(b.y - 21)}` : '' } })
      last = k
      x += l.w + 24
      most = Math.max(most, x)
      at = next
    }
    y += 74
    return true
  }
  for (const n of [d.of].flat()) draw(s.get(n))
  // One that nobody has tied on yet lies below, so that it isn't lost from sight.
  const kind = things.length
  if (kind || s.rooms.length > 1) for (const [n, v] of s.rooms[s.rooms.length - 1]?.names ?? []) if (n !== 'self' && v.t === 'obj' && v.kv?.some(([, z]) => z.t === 'none' || z.cls === v.cls)) draw(v)
  return { w: Math.max(110, most), h: Math.max(70, y - 18), things, lines, tags: [d.of].flat().map(name => ({ name, fill: PAPER })), cells: { [[d.of].flat()[0]!]: things.filter(t => t.k.startsWith('o')).map(t => ({ x: t.x, y: t.y })) }, parts: been }
}

/**
 * Lists in lists and boxes in boxes: houses with houses in them. The one a call is in has its lights on. What
 * stands in a dictionary has its word on a tag. If nobody has the name `of`, the first thing with an inside is shown.
 */
function nest(s: Seen, d: Extract<Picture, { as: 'nest' }>): View {
  const name = s.get(d.of) ? d.of : ([...(s.rooms[s.rooms.length - 1]?.names ?? [])].find(([, v]) => v.kv || v.xs?.some(x => x.kv))?.[0] ?? d.of)
  const inside = new Set(s.rooms.map(r => r.names.get(name)?.id).filter(x => x !== undefined))
  const here = s.now(name)?.id
  const things: Thing[] = []
  const cells: Pt[] = []
  const kids = (v: Val): [string, Val][] | undefined => v.xs?.map((x): [string, Val] => ['', x]) ?? v.kv?.map(([k, x]): [string, Val] => [bare(k), x])
  const size = (v: Val): { w: number; h: number } => {
    const all = kids(v)?.map(space)
    if (!all) return { w: lamp(label(v, 9)).w, h: 27 }
    return { w: Math.max(34, all.reduce((n, a) => n + a.w + 6, 6)), h: Math.max(27, ...all.map(a => a.h)) + 31 }
  }
  const space = ([word, v]: [string, Val]): { w: number; h: number } => ({ w: Math.max(size(v).w, word ? tagWide(word) : 0), h: size(v).h + (word ? 18 : 0) })
  const draw = (v: Val, x: number, floor: number, path: string, deep: number): void => {
    const { w, h } = size(v)
    const all = kids(v)
    if (!all) return void things.push({ k: path, x: x + w / 2, y: floor - 14, z: 20, html: lamp(label(v, 9), v.t === 'none' ? 0 : inside.size ? 2 : 1).html })
    const on = v.id !== undefined && inside.has(v.id)
    const me = on && v.id === here
    const wall = me ? '#8a4a6a' : on ? '#5a3a7c' : ['#2b2f6e', '#343a80', '#3d4490', '#484fa0'][deep % 4]!
    things.push({ k: `house ${path}`, x: x + w / 2, y: floor, z: deep + 1, html: `<path d="M${f(-w / 2)} 0V${f(-h + 17)}L${f(-w / 2 - 4)} ${f(-h + 17)}L0 ${f(-h)}L${f(w / 2 + 4)} ${f(-h + 17)}L${f(w / 2)} ${f(-h + 17)}V0z" fill="${wall}" stroke="${me ? '#ffce52' : INK}" stroke-width="${me ? 3 : 2.4}" stroke-linejoin="round"/><path d="M${f(-w / 2 - 4)} ${f(-h + 17)}L0 ${f(-h)}L${f(w / 2 + 4)} ${f(-h + 17)}z" fill="${on ? '#f2674e' : '#a8443f'}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` })
    let at = x + 6
    all.forEach(([word, k], i) => {
      const a = space([word, k])
      const up = word ? 21 : 3
      if (me) cells.push({ x: at + a.w / 2, y: floor - 13 - up })
      if (word) things.push({ k: `word ${path}.${i}`, x: at + a.w / 2, y: floor - 11, z: deep + 2, html: tag(word) })
      draw(k, at + (a.w - size(k).w) / 2, floor - up, `${path}.${i}`, deep + 1)
      at += a.w + 6
    })
  }
  const all = s.whole(name)
  if (!all?.xs && !all?.kv) return { w: 120, h: 50, things, lines: [], tags: [{ name, fill: PAPER }], cells: {} }
  const { w, h } = size(all)
  draw(all, 5, h, 'n', 0)
  return { w: w + 10, h: h + 3, things, lines: [], tags: [{ name, fill: PAPER }], cells: { [name]: cells.length ? cells : [{ x: w / 2, y: h / 2 }] } }
}

/** Every call is a small house. It has its light on while it waits, and its answer goes back to the door it came from. */
function calls(s: Seen, d: Extract<Picture, { as: 'calls' }>): View {
  const mine = s.calls.filter(c => !d.of || c.fn === d.of).slice(0, 64)
  const known = new Map(mine.map(c => [c.k, c]))
  /** something handed on untouched says nothing about this call */
  const says = (c: Call): string => {
    const up = known.get(c.up)
    const own = c.args.filter(([n, v]) => n !== 'self' && !(v.id !== undefined && up?.args.some(([m, w]) => m === n && w.id === v.id)))
    const plain = own.filter(([, v]) => !(v.xs ?? v.kv))
    // One short row of plain things reads best without its brackets and commas: 5 2 4 1.
    const only = !plain.length && own.length === 1 ? own[0]![1] : null
    if (only?.xs && only.xs.length === only.n && only.xs.every(x => !(x.xs ?? x.kv))) return only.xs.length ? only.xs.map(x => shown(x.r)).join(' ').replace(/^(.{15}).{2,}$/, '$1…') : '[]'
    return (plain.length ? plain : own).map(([, v]) => shown(v.r)).join(', ').replace(/^(.{11}).{2,}$/, '$1…')
  }
  const all = mine.map(c => ({ c, s: says(c), kids: [] as number[], x: 0, y: 0 }))
  const by = new Map(all.map(a => [a.c.k, a]))
  const roots = all.filter(a => !by.has(a.c.up) || (by.get(a.c.up)!.kids.push(a.c.k), false))
  const w = Math.max(38, ...all.map(a => wide(a.s, 12.5) + 16))
  const dx = w + 34
  const line = all.every(a => a.kids.length < 2)
  // Calls that split up grow to the side or hang down, whichever leaves the houses bigger on a cloth that is wider than it is high.
  const size = (a: (typeof all)[number]): { deep: number; ends: number } => {
    const kids = a.kids.map(k => size(by.get(k)!))
    return { deep: 1 + Math.max(0, ...kids.map(k => k.deep)), ends: kids.reduce((n, k) => n + k.ends, 0) || 1 }
  }
  const all0 = roots.map(size), deepest = Math.max(1, ...all0.map(r => r.deep)), ends = all0.reduce((n, r) => n + r.ends, 0)
  const down = !line && Math.min(1.75 / (ends * (w + 14)), 1 / (deepest * 62 + 20)) > Math.min(1.75 / (deepest * dx), 1 / (ends * 45 + 20))
  let rowAt = 0
  const place = (a: (typeof all)[number], deep: number): void => {
    const kids = a.kids.map(k => by.get(k)!)
    if (down) {
      kids.forEach(k => place(k, deep + 1))
      a.x = kids.length ? (kids[0]!.x + kids[kids.length - 1]!.x) / 2 : rowAt++ * (w + 14) + w / 2 + 12
      a.y = 40 + deep * 62
      return
    }
    a.x = deep * dx + w / 2 + 6
    if (!kids.length) a.y = line ? 44 + deep * 9 : 40 + rowAt++ * 45
    else {
      kids.forEach(k => place(k, deep + 1))
      a.y = line ? 44 + deep * 9 : (kids[0]!.y + kids[kids.length - 1]!.y) / 2
    }
  }
  roots.forEach(r => place(r, 0))
  const last = [...all].reverse().find(a => a.c.open && a.c.seen)
  const things: Thing[] = []
  const lines: Line[] = []
  for (const a of all) {
    if (!a.c.seen) continue
    const on: Glow = a === last ? 2 : a.c.open ? 1 : 0
    const wall = on === 2 ? '#ffd35c' : on ? '#c98650' : '#3a3f86'
    const h = 23
    things.push({
      k: `c${a.c.k}`, x: a.x, y: a.y, z: 3, from: by.get(a.c.up) ?? { x: a.x, y: a.y - 30 },
      html: `${on === 2 ? `<ellipse cy="-6" rx="${f(w / 2 + 16)}" ry="33" fill="#ffce52" opacity=".17"/>` : ''}<path d="M${f(-w / 2)} ${h / 2}V${-h / 2}H${f(w / 2)}V${h / 2}z" fill="${wall}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M${f(-w / 2 - 5)} ${-h / 2}L${f(-w / 2 + 7)} ${-h / 2 - 13}H${f(w / 2 - 7)}L${f(w / 2 + 5)} ${-h / 2}z" fill="${on ? '#c4452f' : '#6a3a5c'}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>${text(a.s, 0, 0, 12.5, on ? '#1a0f30' : '#c9c0f2')}`,
    })
    const up = by.get(a.c.up)
    if (!up) {
      if (a.c.value && a.c.value.t !== 'none') things.push({ k: `v${a.c.k}`, x: a.x, y: a.y + 27, z: 5, from: { x: a.x, y: a.y }, html: lamp(label(a.c.value, 9), 2, true).html })
      continue
    }
    const [from, to] = [`c${up.c.k}`, `c${a.c.k}`]
    if (down) {
      lines.push({ k: `way ${to}`, cls: a.c.open ? 'rope lit' : 'rope', d: at => { const p = at(from), q = at(to); return `M${f(p.x)} ${f(p.y + 12)}C${f(p.x)} ${f(p.y + 26)} ${f(q.x)} ${f(q.y - 40)} ${f(q.x)} ${f(q.y - 24)}` } })
      if (a.c.value && a.c.value.t !== 'none') things.push({ k: `v${a.c.k}`, x: a.x + (up.x - a.x) * 0.16, y: a.y - 33, z: 5, from: { x: a.x, y: a.y }, html: `<g transform="scale(.82)">${lamp(label(a.c.value, 7)).html}</g>` })
      continue
    }
    lines.push({ k: `way ${to}`, cls: a.c.open ? 'rope lit' : 'rope', d: at => { const p = at(from), q = at(to); return `M${f(p.x + w / 2)} ${f(p.y + 4)}C${f(p.x + w / 2 + 14)} ${f(p.y + 4)} ${f(q.x - w / 2 - 14)} ${f(q.y + 4)} ${f(q.x - w / 2)} ${f(q.y + 4)}` } })
    if (a.c.value && a.c.value.t !== 'none') things.push({ k: `v${a.c.k}`, x: a.x - w / 2 - 17, y: a.y + 4 + (line ? 0 : (up.y - a.y) * 0.3), z: 5, from: { x: a.x, y: a.y }, html: `<g transform="scale(.82)">${lamp(label(a.c.value, 7)).html}</g>` })
  }
  const deep = Math.max(0, ...all.map(a => a.x))
  return { w: deep + w / 2 + 12, h: Math.max(74, ...all.map(a => a.y + 34)), things, lines, tags: [], cells: {} }
}

// ---- maps ----

interface Road { a: number; b: number; cost?: number; both: boolean }
interface Land { names: string[]; roads: Road[]; key: string }
/** Every way people write a map down: rows of neighbours, a dictionary, slips with two ends. */
function landOf(v: Val | undefined, slips = false): Land {
  const names: string[] = []
  const roads: Road[] = []
  const place = (r: string): number => (names.includes(r) ? names.indexOf(r) : names.push(r) - 1)
  const go = (a: number, r: string, cost?: Val): void => {
    const b = place(r)
    const c = number(cost) ?? undefined
    const back = roads.find(x => x.a === b && x.b === a && x.cost === c)
    if (back) back.both = true
    else if (a !== b && !roads.some(x => x.a === a && x.b === b)) roads.push({ a, b, cost: c, both: false })
  }
  if (slips) {
    for (const x of v?.xs ?? []) {
      const [p, q, c] = x.xs ?? []
      if (!p || !q) continue
      go(place(p.r), q.r, c?.t === 'bool' ? undefined : c)
      // [from, to] is one way. A price counts both ways, and True or False says it itself.
      if (c && (c.t !== 'bool' || c.r === 'True')) go(place(q.r), p.r, c.t === 'bool' ? undefined : c)
    }
    return { names, roads, key: JSON.stringify([names, roads]) }
  }
  const rows: [string, Val][] = v?.kv ? v.kv : (v?.xs ?? []).map((x, i) => [String(i), x])
  rows.forEach(([r]) => place(r))
  for (const [r, to] of rows) {
    const a = place(r)
    if (to.kv) for (const [b, c] of to.kv) go(a, b, c)
    else for (const x of to.xs ?? []) (x.xs?.length === 2 ? go(a, x.xs[number(x.xs[0]) !== null && x.xs[1]!.t === 'str' ? 1 : 0]!.r, x.xs[number(x.xs[0]) !== null && x.xs[1]!.t === 'str' ? 0 : 1]) : go(a, x.r))
  }
  return { names, roads, key: JSON.stringify([names, roads]) }
}
/** Push every place until the lines are as long as the ways between them: least sum of (drawn - real)² / real². */
function survey(land: Land, before: Map<string, Pt>, unit: number): Pt[] {
  const n = land.names.length
  const far: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : 1e9)))
  for (const r of land.roads) {
    const c = longOf(land, r)
    far[r.a]![r.b] = Math.min(far[r.a]![r.b]!, c)
    far[r.b]![r.a] = Math.min(far[r.b]![r.a]!, c)
  }
  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) far[i]![j] = Math.min(far[i]![j]!, far[i]![k]! + far[k]![j]!)
  const most = Math.max(1, ...far.flat().filter(x => x < 1e8))
  for (const r of far) r.forEach((x, j) => { if (x >= 1e8) r[j] = Math.min(most, 2) + 0.6 })
  const p = land.names.map((r, i) => {
    const old = before.get(r)
    return old ? { x: old.x / unit, y: old.y / unit } : { x: Math.cos((i / n) * 6.283 + 2.6) * (0.9 + n * 0.12), y: Math.sin((i / n) * 6.283 + 2.6) * (0.6 + n * 0.08) }
  })
  for (let turn = 0; turn < 160; turn++)
    for (let i = 0; i < n; i++) {
      let sx = 0, sy = 0, sw = 0
      for (let j = 0; j < n; j++) {
        if (i === j) continue
        const want = far[i]![j]!
        const g = 1 / (want * want)
        const dx = p[i]!.x - p[j]!.x || 0.01, dy = p[i]!.y - p[j]!.y || 0.013
        const is = Math.hypot(dx, dy)
        sx += g * (p[j]!.x + (want * dx) / is)
        sy += g * (p[j]!.y + (want * dy) / is)
        sw += g
      }
      if (sw) p[i] = { x: sx / sw, y: sy / sw }
    }
  // The long way across the paper lies flat, with the first place on the left.
  const cx = p.reduce((a, q) => a + q.x, 0) / Math.max(1, n), cy = p.reduce((a, q) => a + q.y, 0) / Math.max(1, n)
  let [xx, xy, yy] = [0, 0, 0]
  for (const q of p) { xx += (q.x - cx) ** 2; yy += (q.y - cy) ** 2; xy += (q.x - cx) * (q.y - cy) }
  const turn = before.size ? 0 : -0.5 * Math.atan2(2 * xy, xx - yy)
  const out = p.map(q => ({ x: (q.x - cx) * Math.cos(turn) - (q.y - cy) * Math.sin(turn), y: (q.x - cx) * Math.sin(turn) + (q.y - cy) * Math.cos(turn) }))
  const flip = !before.size && (out[0]?.x ?? 0) > 0 ? -1 : 1
  return out.map(q => ({ x: q.x * flip * unit, y: q.y * unit }))
}
/** How long a road is, when an average one is 1. */
function longOf(land: Land, r: Road): number {
  const costs = land.roads.map(x => x.cost ?? 1)
  const mean = costs.reduce((a, b) => a + b, 0) / Math.max(1, costs.length) || 1
  return Math.max(0.68, Math.min(2.4, (r.cost ?? 1) / mean))
}
/**
 * A road that is longer than the straight line goes in a bow. A flat bow of height h over a line d is
 * about d(1 + 8/3 (h/d)²) long, so that says how high it has to be.
 */
const bowOf = (long: number, straight: number): number => (long > straight * 1.03 ? Math.min(0.62, Math.sqrt(0.375 * (long / Math.max(1, straight) - 1))) * straight : 0)

function map(s: Seen, d: Extract<Picture, { as: 'map' }>): View {
  const land = landOf(s.get(d.of), d.slips)
  const n = land.names.length
  const old = s.keep.get('land') as { key: string; at: Pt[]; by: Map<string, Pt> } | undefined
  let at = old?.at
  const priced = land.roads.some(r => r.cost !== undefined)
  const big = land.names.map(r => lamp(bare(r).slice(0, 10)).w)
  const unit = (priced ? 92 : 72) + (Math.max(29, ...big) - 29) * 0.75
  if (old?.key !== land.key || !at) {
    at = d.at && d.at.length >= n ? d.at.slice(0, n).map(([x, y]) => ({ x: x * 72, y: y * 72 })) : survey(land, old?.by ?? new Map(), unit)
    s.keep.set('land', { key: land.key, at, by: new Map(land.names.map((r, i) => [r, at![i]!])) })
  }
  const lit = d.lit ? s.get(d.lit) : undefined
  const seen = d.seen ? s.get(d.seen) : undefined
  const next = d.next ? s.get(d.next) : undefined
  const waits = d.way?.startsWith('calls ') ? d.way.slice(6) : null
  const way = waits ? s.rooms.flatMap(r => r.names.get(waits)?.r ?? []) : ((d.way ? s.get(d.way) : undefined)?.xs?.map(x => x.r) ?? [])
  const heres = [d.here ?? []].flat()
  const here = heres[0] ? s.now(heres[0]) : undefined
  const dark = (v: Val | undefined): boolean => !v || v.t === 'none' || v.r === 'False' || v.r === '-1' || v.r === 'inf' || v.r === d.dark
  const of = (i: number): Val | undefined => (lit?.kv ? lit.kv.find(([k]) => k === land.names[i])?.[1] : lit?.xs?.[Number(land.names[i])])
  const inside = (v: Val | undefined, r: string): boolean => !!v && (v.kv ? v.kv.some(([k]) => k === r) : !!v.xs?.some(x => x.r === r || !!x.xs?.some(y => y.r === r && y.t !== 'float' && x.xs!.indexOf(y) === x.xs!.length - 1) || (x.xs?.[0]?.r === r && x.xs[0].t === 'str')))
  const states = !!(lit ?? seen ?? next)
  // Bent roads go round the outside, away from the middle of the town.
  const mid = { x: at.reduce((a, p) => a + p.x, 0) / Math.max(1, n), y: at.reduce((a, p) => a + p.y, 0) / Math.max(1, n) }
  const bows = land.roads.map(r => {
    const a = at![r.a]!, b = at![r.b]!, dx = b.x - a.x, dy = b.y - a.y, straight = Math.hypot(dx, dy) || 1
    const between = at!.some((p, i) => { if (i === r.a || i === r.b) return false; const t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / straight ** 2; return t > 0.08 && t < 0.92 && Math.abs((p.x - a.x) * dy - (p.y - a.y) * dx) / straight < 19 })
    const h = Math.max(priced ? bowOf(longOf(land, r) * unit, straight) : 0, between ? 34 : 0)
    const out = ((a.x + b.x) / 2 - mid.x) * -dy + ((a.y + b.y) / 2 - mid.y) * dx
    const side = Math.abs(out) < 60 ? -Math.sign(dx || 1) : Math.sign(out)
    return { x: (-dy / straight) * h * side, y: (dx / straight) * h * side }
  })
  /** the highest point of the road's bow */
  const top = land.roads.map((r, i) => ({ x: (at![r.a]!.x + at![r.b]!.x) / 2 + bows[i]!.x, y: (at![r.a]!.y + at![r.b]!.y) / 2 + bows[i]!.y }))
  const x0 = Math.min(0, ...at.map((p, i) => p.x - big[i]! / 2), ...top.map(p => p.x - 10)) - 12, y0 = Math.min(0, ...at.map(p => p.y - 8), ...top.map(p => p.y)) - 22
  const w = Math.max(60, ...at.map((p, i) => p.x + big[i]! / 2), ...top.map(p => p.x + 10)) - x0 + 12, h = Math.max(20, ...at.map(p => p.y + (lit || d.here ? 24 : 6)), ...top.map(p => p.y)) - y0 + 16
  const things: Thing[] = []
  const lines: Line[] = []
  const cells: View['cells'] = {}
  land.names.forEach((r, i) => {
    const v = of(i)
    const on: Glow = !states || (lit && !dark(v)) || inside(seen, r) ? 2 : inside(next, r) ? 1 : 0
    const me = here?.r === r
    const p = { x: at![i]!.x - x0, y: at![i]!.y - y0 }
    const say = lit && !dark(v) && v!.t !== 'bool' && !v!.xs ? label(v!, 6) : ''
    things.push({ k: `p${r}`, ...p, z: 3, by: here && on && !me ? `p${here.r}` : undefined, from: { x: p.x, y: p.y + 12 }, html: lamp(bare(r).slice(0, 10), on, me).html + (say ? `<g transform="translate(${f(big[i]! / 2 + 2)} 13) scale(.92)">${tag(say, MINT, 2)}</g>` : '') })
    const mine = heres.filter(name => s.now(name)?.r === r)
    mine.forEach((name, k) => {
      const q = k ? { x: p.x, y: p.y + 33 + k * 16 } : { x: p.x, y: p.y + 33 }
      things.push({ k: `here ${name}`, ...q, z: 6, html: k ? tag(name, BLUE, 2) : pointer(name, BLUE) })
      cells[name] = [q]
    })
  })
  const walks = way.length > 1
  land.roads.forEach((r, n) => {
    const [a, b] = [`p${land.names[r.a]}`, `p${land.names[r.b]}`]
    const walked = walks && way.some((x, i) => i > 0 && ((x === land.names[r.b] && way[i - 1] === land.names[r.a]) || (r.both && x === land.names[r.a] && way[i - 1] === land.names[r.b])))
    const bow = bows[n]!
    const bent = (m: Pt, o: Pt): Pt => ({ x: (m.x + o.x) / 2 + bow.x * 2, y: (m.y + o.y) / 2 + bow.y * 2 })
    lines.push({ k: `road ${a} ${b}`, cls: walked ? 'road way' : 'road', d: q => { const m = q(a), o = q(b), c = bent(m, o); return `M${f(m.x)} ${f(m.y)}Q${f(c.x)} ${f(c.y)} ${f(o.x)} ${f(o.y)}` } })
    if (!r.both) lines.push({ k: `head ${a} ${b}`, cls: walked ? 'head way' : 'head', d: q => {
      const m = q(a), o = q(b), c = bent(m, o), len = Math.hypot(o.x - c.x, o.y - c.y) || 1, ux = (o.x - c.x) / len, uy = (o.y - c.y) / len
      const cut = Math.min(len * 0.6, Math.abs(ux) > 0.5 ? big[r.b]! / 2 + 7 : 21)
      const e = { x: o.x - ux * cut, y: o.y - uy * cut }
      return `M${f(e.x)} ${f(e.y)}L${f(e.x - ux * 10 - uy * 6)} ${f(e.y - uy * 10 + ux * 6)}L${f(e.x - ux * 10 + uy * 6)} ${f(e.y - uy * 10 - ux * 6)}z`
    } })
    if (r.cost !== undefined) things.push({ k: `cost ${a} ${b}`, x: top[n]!.x - x0, y: top[n]!.y - y0, z: 2, html: `<circle r="10" fill="${walked ? '#ffd35c' : '#1b1f58'}" stroke="${INK}" stroke-width="2"/>${text(label({ t: 'int', r: String(r.cost) }), 0, 0, 11.5, walked ? '#1a0f30' : '#fdf0d2')}` })
  })
  const tags = [{ name: d.of, fill: PAPER }, ...(d.lit ? [{ name: d.lit, fill: MINT }] : []), ...(d.seen ? [{ name: d.seen, fill: '#ffd35c' }] : []), ...(d.next ? [{ name: d.next, fill: '#e0a878' }] : [])]
  const cell = at.map(p => ({ x: p.x - x0, y: p.y - y0 }))
  return { w, h, things, lines, tags, cells: { ...cells, [d.of]: cell, ...(d.lit ? { [d.lit]: cell } : {}), ...(d.seen ? { [d.seen]: cell } : {}) } }
}

/** A floor with walls, one letter a square. */
function grid(s: Seen, d: Extract<Picture, { as: 'grid' }>): View {
  const rows = (s.get(d.of)?.xs ?? []).map(r => (r.xs ? r.xs.map(x => bare(x.r)) : [...bare(r.r)]))
  const cols = Math.max(1, ...rows.map(r => r.length))
  const z = Math.min(30, 330 / cols, 190 / Math.max(1, rows.length))
  const lit = d.lit ? s.get(d.lit) : undefined
  const key = (r: number, c: number): string => `(${r}, ${c})`
  const of = (r: number, c: number): Val | true | undefined => {
    if (!lit) return undefined
    if (lit.kv) return lit.kv.find(([k]) => k === key(r, c))?.[1]
    const two = lit.xs?.[r]?.xs
    if (two && lit.xs!.length === rows.length && two.length === cols && !lit.xs!.every(x => x.xs?.length === 2 && cols !== 2)) { const v = two[c]; return v && v.t !== 'none' && v.r !== '-1' && v.r !== 'False' ? v : undefined }
    return lit.xs?.some(x => x.r === key(r, c) || x.r === `[${r}, ${c}]`) || undefined
  }
  const [hr, hc] = [number(s.now(d.here?.[0] ?? '')), number(s.now(d.here?.[1] ?? ''))]
  const things: Thing[] = []
  rows.forEach((r, y) => r.forEach((ch, x) => {
    const v = of(y, x)
    const wall = ch === '#'
    const fill = wall ? '#5b4a86' : v ? '#e8a13c' : '#2a2f72'
    const at = { x: x * z + z / 2, y: y * z + z / 2 }
    const say = v && v !== true && number(v) !== null ? v.r : wall || ch === '.' || ch === ' ' ? '' : ch
    things.push({ k: `g${y},${x}`, ...at, z: wall ? 2 : 1, from: at, html: wall ? `<path d="M${f(-z / 2)} ${f(z / 2)}V${f(-z / 2 - 4)}h${f(z)}V${f(z / 2)}z" fill="${fill}" stroke="${INK}" stroke-width="2"/><path d="M${f(-z / 2 + 1.5)} ${f(-z / 2 - 2.5)}h${f(z - 3)}v${f(z * 0.28)}h${f(3 - z)}z" fill="#8a78bc"/>` : `<path d="M${f(-z / 2 + 0.5)} ${f(-z / 2 + 0.5)}h${f(z - 1)}v${f(z - 1)}h${f(1 - z)}z" fill="${fill}" stroke="${INK}" stroke-width="1.5"/>${v ? `<circle r="${f(z * 0.36)}" fill="#ffce52" opacity=".5"/>` : ''}${say ? text(say, 0, 0, Math.min(13, z * 0.56), v ? '#1a0f30' : '#fdf0d2') : ''}` })
  }))
  if (hr !== null && hc !== null) things.push({ k: 'here', x: hc * z + z / 2, y: hr * z + z / 2, z: 6, html: `<path d="M${f(-z / 2)} ${f(-z / 2)}h${f(z)}v${f(z)}h${f(-z)}z" fill="none" stroke="#fdf0d2" stroke-width="3"/>` })
  return { w: cols * z, h: rows.length * z + 4, things, lines: [], tags: [{ name: d.of, fill: PAPER }, ...(d.lit ? [{ name: d.lit, fill: '#ffd35c' }] : [])], cells: { [d.of]: rows.map((r, y) => ({ x: (r.length * z) / 2, y: y * z + z / 2 })) } }
}

/** What there is to see. A list that is there and holds nothing says so, or nobody knows it's there. */
export function viewOf(s: Seen, d: Picture): View {
  const v = draw(s, d)
  if (v.things.length || d.as === 'calls' || d.as === 'nest') return v
  const names = [d.of].flat(), bare = names.map(n => s.get(n)).find(x => x?.xs?.length === 0 || x?.kv?.length === 0)
  return bare ? { ...v, w: Math.max(v.w, 120), h: Math.max(v.h, 52), things: [{ k: 'nothing', x: Math.max(v.w, 120) / 2, y: 30, html: text(bare.kv ? '{}' : '[]', 0, 0, 21, '#8f92d6') }] } : v
}
function draw(s: Seen, d: Picture): View {
  switch (d.as) {
    case 'row': case 'queue': return row(s, d)
    case 'pile': return pile(s, d)
    case 'hooks': return hooks(s, d)
    case 'bars': return bars(s, d)
    case 'tree': return tree(s, d)
    case 'heap': return heap(s, d)
    case 'chain': return chain(s, d)
    case 'nest': return nest(s, d)
    case 'calls': return calls(s, d)
    case 'map': return map(s, d)
    case 'grid': return grid(s, d)
  }
}
/** The names that hang in the picture and so not on the rope. A heap hangs in both: as a list and as a tree. */
export function takenBy(d: Picture | null): string[] {
  if (!d || d.as === 'calls') return []
  const all = [d.as === 'heap' ? [] : d.of, 'lit' in d ? d.lit : [], 'seen' in d ? d.seen : [], 'marks' in d ? d.marks : [], d.as === 'map' && d.here ? d.here : [], d.as === 'row' && d.hand ? d.hand : []].flat()
  return all.filter((x): x is string => !!x && x !== '*' && !x.includes('.'))
}
/** Does it show lists, or names that hold a place, whatever they are called? */
export const wild = (d: Picture | null): { lists: boolean; places: boolean } => ({ lists: !!d && 'of' in d && [d.of].flat().includes('*'), places: (d?.as === 'row' || d?.as === 'chain') && !!d.marks?.includes('*') })
