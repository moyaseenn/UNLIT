/**
 * How the things a program works on look: stones on a shelf, a tree that hangs
 * like a mobile, a map with roads, calls that wait like one house behind the
 * other. Each kind here is one function: it gets what the program knows at
 * this moment and says which things stand where and what they're made of
 * (bits.ts). Moving them is picture.ts, building them of wood and paper is
 * world/shelf.ts.
 *
 * Why these and no others, and where the sizes and the tilt come from:
 * docs/research/real/pictures-of-data.md.
 */
import type { Picture } from '../content/town'
import type { Val } from '../engine/types'
import { card, front, gap, lamp, pointer, say as words, seedOf, shelf, stone, tag, tagWide, wide, type Bit, type Glow } from './bits'
import { say } from './lantern'
import type { Frame } from './script'
import { shown } from './shown'

export interface Pt { x: number; y: number }
/** One thing that can move. Its pieces are drawn around 0, 0. */
export interface Thing extends Pt {
  k: string
  bits: Bit[]
  /** how far in front of the others, in dots */
  z?: number
  /** where it comes from the first time it's seen */
  from?: Pt
  /** and how: let down from above on a cord (when nothing is said), out from behind that spot, or off the thing there, like the top sheet off a pad */
  comes?: 'behind' | 'off'
  /** the shelf it stands on. Whoever is lifted off it goes over the others, by this much */
  on?: string
  hop?: number
  /** the light has to run here from that thing before this one changes */
  by?: string
  /** it isn't lying anywhere: a cord holds it the whole time */
  held?: boolean
  /** it belongs to the board, like a shelf: it's there before anything stands on it */
  fix?: boolean
}
/** Something tied to things that follows them: ropes, the beams of a mobile, roads with their arrows. */
export interface Line { k: string; is: 'rope' | 'lit' | 'back' | 'beam' | 'road' | 'way' | 'head' | 'headway'; run(at: (k: string) => Pt): Pt[][] }
export interface View {
  w: number
  h: number
  things: Thing[]
  lines: Line[]
  /** the names that can be seen here, as plates on the beam, and what they stand for */
  tags: { name: string; look: string }[]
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

const number = (v: Val | undefined): number | null => (v && (v.t === 'int' || v.t === 'float') ? Number(v.r) : null)
const bare = (r: string): string => shown(r).replace(/^"([^"\\]*)"$/, '$1')
/** A value as the few letters that fit on a thing. */
const label = (v: Val, n = 11): string => {
  if (v.t === 'obj') return say(v, n + 4).replace(/"/g, '')
  const s = (v.t === 'list' || v.t === 'tuple') && v.xs?.length && v.xs.every(x => !x.xs && !x.kv) ? v.xs.map(x => bare(x.r)).join(' ') : bare(v.r)
  return s.length > n ? `${s.slice(0, n - 1)}…` : s
}
const round = (n: number): string => String(+n.toFixed(1))
/** A smaller lantern: an answer on its way. */
const little = (s: string, x = 0, y = 0): Bit => { const size = s.length <= 2 ? 13 : 11; return { is: 'lamp', x, y, w: Math.max(24, wide(s, size) + 12), h: 22, say: s, size, glow: 2 } }

// ---- curves, as the points a rope runs through ----

const bend = (a: Pt, c: Pt, b: Pt, n = 8): Pt[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y } })
const swoop = (a: Pt, c: Pt, d: Pt, b: Pt, n = 10): Pt[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return { x: u ** 3 * a.x + 3 * u * u * t * c.x + 3 * u * t * t * d.x + t ** 3 * b.x, y: u ** 3 * a.y + 3 * u * u * t * c.y + 3 * u * t * t * d.y + t ** 3 * b.y } })
/** An arrow's three corners: its tip, coming from there. */
const arrow = (tip: Pt, from: Pt, size = 10): Pt[] => { const d = Math.hypot(tip.x - from.x, tip.y - from.y) || 1, ux = (tip.x - from.x) / d, uy = (tip.y - from.y) / d; return [tip, { x: tip.x - ux * size - uy * size * 0.6, y: tip.y - uy * size + ux * size * 0.6 }, { x: tip.x - ux * size + uy * size * 0.6, y: tip.y - uy * size - ux * size * 0.6 }] }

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
  // A dictionary stands there like a list, with its words on the shelf where a list has its numbers.
  const rows = names.flatMap(n => { const v = s.get(n) ?? (count(n) && ({ t: 'list', r: n } as Val)); const xs = v?.xs ?? count(n) ?? (v?.t === 'dict' ? v.kv?.map(([, x]) => x) : undefined); return v && xs ? [{ n, v, xs, words: v.t === 'dict' ? v.kv!.map(([k]) => bare(k)) : null }] : [] })
  const all = rows.flatMap(r => r.xs)
  const stones = !d.flat && all.length > 0 && all.every(v => number(v) !== null)
  const top = Math.max(1, ...all.map(v => number(v) ?? 0))
  const low = Math.min(0, ...all.map(v => number(v) ?? 0))
  const high = (v: Val): number => (stones ? 21 + 32 * ((number(v)! - low) / (top - low)) : 26)
  // More than anybody could read: narrow ones without a number.
  const thin = stones && all.length > 20
  const w = thin ? Math.max(2, 440 / all.length) : Math.max(31, ...all.map(v => wide(label(v), stones ? 14 : 12) + 13), ...rows.flatMap(r => (r.words ?? []).map(k => wide(k, 10) + 2)))
  const step = thin ? w : w + 6
  const many = rows.length > 1
  const ends = d.as === 'row' && d.ends ? PAIRS.map(p => ({ p, from: number(s.now(p[0])), to: number(s.now(p[1])) })).find(e => e.from !== null && e.to !== null) : undefined
  const left = many ? Math.max(...rows.map(r => tagWide(r.n))) + 12 : ends ? step * 0.8 : 0 // (an end can stand before the first place, when nothing was found)
  // Does the second end stand on the last one, or one behind it? Its first value says so.
  if (ends && s.keep.get('open') === undefined) s.keep.set('open', ends.to === rows[0]?.xs.length && !base.get(rows[0]?.n ?? ''))
  const out = (i: number): boolean => { const n = i + (base.get(rows[0]!.n) ?? 0); return !!ends && (n < ends.from! || n > ends.to! || (n === ends.to && !!s.keep.get('open'))) }
  const marks = d.as === 'row' ? [...new Set([...(ends?.p ?? []), ...(d.marks ?? []).flatMap(m => (m === '*' ? s.places : [m]))])] : []
  const hand = d.as === 'row' && d.hand ? s.now(d.hand) : undefined
  const over = 0, handy = d.as === 'row' && d.hand ? Math.max(w, tagWide(d.hand)) + 14 : 0
  // The names that hold a place hang under the first shelf, so the second one makes room for them.
  const pins = d.as === 'row' && (!!d.ends || !!d.marks?.length)
  // Two names at one place stand side by side when both fit there. Two that are wider than their places: one of them hangs lower, on a longer cord, and a second shelf leaves room for that.
  const wides = marks.map(tagWide).sort((a, b) => b - a), beside = (names: readonly string[]): number => names.reduce((n, m) => n + tagWide(m) + 3, -3)
  const space = !pins ? 19 : many && wides.length > 1 && wides[0]! + wides[1]! + 3 > step + 4 ? 61 : 42
  const firstRow = base.get(rows[0]?.n ?? '') ?? 0, longest = Math.max(2, ...rows.map(r => r.xs.length))
  const pinned = marks.flatMap(m => { const n = number(s.now(m)), i = n === null ? -1 : n - firstRow; return n === null || i < (ends ? -1 : 0) || i > longest ? [] : [{ m, i, deep: 0, off: 0 }] })
  for (const i of new Set(pinned.map(p => p.i))) { const here = pinned.filter(p => p.i === i), all = beside(here.map(p => p.m)); if (here.length < 2 || all > step + 4) continue; let x = -all / 2; for (const p of here) { p.off = x + tagWide(p.m) / 2; x += tagWide(p.m) + 3 } }
  pinned.forEach((p, k) => { while (pinned.slice(0, k).some(o => o.deep === p.deep && Math.abs((o.i - p.i) * step + o.off - p.off) < (tagWide(o.m) + tagWide(p.m)) / 2 + 2)) p.deep++ })
  const under = d.as === 'row' && d.ends ? 44 + 19 * Math.max(1, marks.length - 1) : pins && !many ? 44 + 19 * Math.max(0, ...pinned.map(p => p.deep)) : 14
  const tall = (stones ? 53 : 28) + (many ? 5 : 8)
  const things: Thing[] = []
  const lines: Line[] = []
  const cells: View['cells'] = {}
  const most = longest
  const seenBefore = new Map<string, Pt>()
  rows.forEach((r, k) => {
    const xs = r.xs
    const ids = r.words ? r.words.map(k => ({ id: `${r.n}|${k}`, r: k })) : follow(s, r.n, xs)
    const y = over + tall * (k + 1) + space * k
    const at = (i: number): number => left + w / 2 + 4 + i * step
    const plank = `plank ${r.n}`
    cells[r.n] = xs.map((v, i) => ({ x: at(i), y: y - high(v) / 2 }))
    const numbered = d.as === 'row' && !base.has(r.n) && !thin
    things.push({ k: plank, x: 0, y, z: -4, fix: true, bits: [shelf(left, left + most * step + 6, 0, numbered || d.as === 'queue')] })
    if (numbered) xs.forEach((_, i) => things.push({ k: `no ${r.n} ${i}`, x: at(i), y, z: -4, bits: [front(r.words ? r.words[i]! : String(i))] }))
    if (d.as === 'queue') things.push({ k: `no ${r.n}`, x: at(0), y, z: -4, fix: true, bits: [front('front')] })
    if (many) things.push({ k: `name ${r.n}`, x: left / 2 - 4, y: y - 10, fix: true, bits: [tag(r.n)] })
    xs.forEach((v, i) => {
      const it = ids[i]!
      const t = label(v)
      const twin = [...seenBefore].find(([key]) => key.endsWith(`|${v.r}`))?.[1]
      const bit: Bit = thin ? { is: 'sliver', x: 0, y: -high(v) / 2, w, h: high(v) } : stones ? stone(t, w, high(v), seedOf(it.id)) : v.t === 'none' ? gap(w) : card(t, w, seedOf(it.id))
      things.push({ k: it.id, x: at(i), y, on: plank, hop: (stones ? 53 : 28) + 6, from: twin, comes: twin && 'off', bits: [k === 0 && out(i) ? { ...bit, dim: true } : bit] })
    })
    xs.forEach((v, i) => seenBefore.set(`${ids[i]!.id}|${v.r}`, { x: at(i), y })) // (only now: two that are worth the same in one list are two, and neither comes out of the other)
    if (k) return
    for (const { m, i, deep, off } of pinned) {
      const p = { x: at(i) + off, y: y + 34 + deep * 19 }
      things.push({ k: `mark ${m}`, ...p, z: 8 - deep, from: { x: p.x, y: y + 6 }, comes: 'behind', bits: [pointer(m)] })
      lines.push({ k: `tie ${m}`, is: 'back', run: q => { const t = q(`mark ${m}`); return [[{ x: t.x, y: y + 5 }, { x: t.x, y: t.y - 16 }]] } })
      cells[m] = [p]
    }
    if (hand && !hand.xs && !hand.kv) {
      const t = label(hand), name = (d as { hand: string }).hand
      things.push({ k: 'hand', x: at(most - 1) + w / 2 + handy / 2 + 6, y: y - 22, z: 4, held: true, bits: [number(hand) !== null && stones ? stone(t, w, Math.min(34, high(hand)), 3) : card(t, w, 1), tag(name, 'mark', 0, 10, 0)] })
    }
  })
  return { w: left + (most + (ends || marks.length ? 0.8 : 0)) * step + 8 + handy, h: over + rows.length * tall + (rows.length - 1) * space + 6 + under, things, lines, tags: many ? [] : rows.map(r => ({ name: base.has(r.n) ? `${base.get(r.n)} to ${r.xs.at(-1)?.r ?? base.get(r.n)}` : r.n, look: 'name' })), cells }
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
    const w = Math.max(64, ...p.xs.map(v => wide(label(v, 14), 12.5) + 22), tagWide(p.n) + 8)
    const ids = follow(s, p.n, p.xs)
    const mid = x + w / 2
    const at = (i: number): number => most * h - i * h
    cells[p.n] = p.xs.map((_, i) => ({ x: mid, y: at(i) - h / 2 }))
    if (piles.length > 1) things.push({ k: `name ${p.n}`, x: mid, y: most * h + 18, fix: true, bits: [tag(p.n)] })
    p.xs.forEach((v, i) => {
      const t = label(v, 14)
      const seed = seedOf(ids[i]!.id)
      const bw = w - 8 - (seed % 3) * 3
      things.push({ k: ids[i]!.id, x: mid + (seed % 5) - 2, y: at(i), bits: [{ is: 'crate', x: 0, y: -h / 2 + 0.3, w: bw, h: h - 0.6, say: t, size: Math.min(13.5, (bw - 16) / Math.max(1, t.length * 0.6)), seed }] })
    })
    if (p.xs.length) things.push({ k: `top ${p.n}`, x: x + w + 23, y: at(p.xs.length - 1) - h / 2, z: 8, from: { x: mid, y: at(p.xs.length - 1) - h / 2 }, comes: 'behind', bits: [{ ...tag('top', 'mark', 0, 0, 0), tip: 'left' }] })
    x += w + 48
  }
  if (piles.length) things.unshift({ k: 'plank', x: 0, y: most * h, z: -4, fix: true, bits: [shelf(0, Math.max(80, x), 0)] })
  return { w: Math.max(80, x), h: most * h + (piles.length > 1 ? 30 : 9), things, lines: [], tags: piles.length > 1 ? [] : piles.map(p => ({ name: p.n, look: 'name' })), cells }
}

/** Coats on numbered hooks: a list of lists, each row one hook. */
function hooks(s: Seen, d: Extract<Picture, { as: 'hooks' }>): View {
  const name = listsOf(s, d.of, v => !!v.xs?.length && v.xs.every(x => x.xs))[0] ?? [d.of].flat()[0]!
  const rows = s.get(name)?.xs ?? []
  const things: Thing[] = []
  const at: Pt[] = []
  const h = Math.min(32, 200 / Math.max(5, rows.length))
  let most = 90
  const wideOf = (v: Val): number => wide(label(v, 13), 11.5) + 13
  for (const r of rows) most = Math.max(most, 34 + (r.xs ?? []).reduce((n, v) => n + wideOf(v) + 6, 0))
  rows.forEach((r, i) => {
    const y = i * h + 15
    at.push({ x: 14, y })
    things.push({ k: `hook ${i}`, x: 14, y, z: -4, fix: true, bits: [{ is: 'rail', x: Math.max(150, most) / 2 - 4, y: -3, w: Math.max(150, most) - 8, h: 4 }, { is: 'disc', x: 0, y: 0, w: 22, h: 22, say: String(i), size: 13, look: 'gold' }] })
    let x = 34
    const ids = follow(s, `${name} ${i}`, r.xs ?? [])
    ;(r.xs ?? []).forEach((v, k) => {
      const t = label(v, 13), w = wideOf(v)
      things.push({ k: ids[k]!.id, x: x + w / 2, y: y + 11, on: `hook ${i}`, hop: 18, bits: [{ ...card(t, w, seedOf(ids[k]!.id), String(seedOf(t) % 3)), size: 11.5 }] })
      x += w + 6
    })
  })
  return { w: Math.max(170, most), h: Math.max(1, rows.length) * h + 8, things, lines: [], tags: [{ name, look: 'name' }], cells: { [name]: at } }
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
    const y = i * 36 + 27
    at.push({ x: 20, y: y - 12 })
    things.push({ k: `oven ${i}`, x: 0, y, z: -4, fix: true, bits: [shelf(24, 30 + most * unit, 0), { is: 'disc', x: 10, y: -9, w: 19, h: 19, say: String(i), size: 12, look: 'gold' }] })
    let x = 27
    const ids = follow(s, `${d.of} ${i}`, r)
    r.forEach((v, k) => {
      const w = Math.max(6, (number(v) ?? 0) * unit)
      things.push({ k: ids[k]!.id, x: x + w / 2, y, on: `oven ${i}`, hop: 26, bits: [{ is: 'loaf', x: 0, y: -12, w, h: 24, say: w > 13 ? label(v) : undefined, size: 13 }] })
      x += w
    })
    if (sum[i]) things.push({ k: `sum ${i}`, x: 44 + most * unit, y: y - 11, bits: [words(round(sum[i]!), 0, 0, sum[i] === most ? 16 : 13)] })
  })
  return { w: 60 + most * unit, h: Math.max(1, rows.length) * 36 + 4, things, lines: [], tags: [{ name: d.of, look: 'name' }], cells: { [d.of]: at } }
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


/** What a lamp's children hang from: a short rope, a beam that tips to the heavier side, and a rope down to each of them. `two`: one side can be empty, the beam still has its other arm (`whole`: as long as the first). It never tips by more than nine degrees, also not while somebody is being hung on it. */
function mobile(k: string, kids: string[], two: boolean, half: (k: string) => number, drop: number, whole = false): Line[] {
  const bar = (at: (k: string) => Pt): { p: Pt; mid: Pt; ends: (Pt & { to: number })[] } => {
    const p = at(k)
    return { p, mid: { x: p.x, y: p.y + 21 }, ends: kids.map(c => { const q = at(c), far = Math.abs(q.x - p.x) * 0.165; return { x: q.x, y: p.y + 21 + (two ? Math.max(-far, Math.min(far, q.y - drop - p.y)) : q.y - drop - p.y), to: q.y - half(c) } }) }
  }
  return [{
    k: `ropes ${k}`, is: 'rope', run: at => { const { p, mid, ends } = bar(at); return [[{ x: p.x, y: p.y + half(k) }, mid], ...ends.map(e => [{ x: e.x, y: e.y }, { x: e.x, y: e.to }])] },
  }, {
    k: `beam ${k}`, is: 'beam', run: at => {
      const { p, mid, ends } = bar(at)
      const e = ends[0]!, far = whole ? 1 : 16 / Math.max(16, Math.abs(e.x - p.x))
      const all: Pt[] = ends.length === 1 && two ? [e, { x: p.x + (p.x - e.x) * far, y: mid.y + (mid.y - e.y) * far }] : ends.length === 1 ? [mid, e] : ends
      return [[...all].sort((a, b) => a.x - b.x)].flatMap(q => q.slice(1).map((b, i) => [q[i]!, b]))
    },
  }]
}

/** A tree of lamps, hung up like a mobile: the heavier side of a beam goes down. */
function tree(s: Seen, d: Extract<Picture, { as: 'tree' }>): View {
  const root = nodeOf(s.whole(d.of))
  const empty: View = { w: 120, h: 50, things: [], lines: [], tags: [{ name: d.of, look: 'name' }], cells: {} }
  if (!root) return empty
  let two = true
  let wmax = 29
  each(root, n => { if (n.kids.length && !n.two) two = false; wmax = Math.max(wmax, lamp(n.s).w) })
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
  let right = 0, left = 0
  const parts = new Set<number>()
  each(root, (t, up) => {
    if (t.id !== undefined) parts.add(t.id)
    const me = here !== undefined && t.id === here && s.rooms.length > 1
    const l = lamp(t.s, !d.lit || burning.has(t.r) ? 2 : 0, me)
    things.push({ k: t.k, x: t.x + dx / 2, y: t.y, from: up ? { x: up.x + dx / 2, y: up.y } : undefined, comes: up ? 'behind' : undefined, bits: [l] })
    low = Math.max(low, t.y)
    right = Math.max(right, t.x + dx)
    if (me) cells.push({ x: t.x + dx / 2, y: t.y }, ...t.kids.map(k => ({ x: (k?.x ?? t.x) + dx / 2, y: k?.y ?? t.y + 20 })))
    let fy = 0
    for (const name of flags(s, t.id, t === root && s.rooms.length < 2 ? [d.of] : [])) {
      // whoever hangs on the left has its name on the left, so no name covers the lamp next to it
      const side = up && up.x > t.x ? -1 : 1, x = t.x + dx / 2 + side * (l.w / 2 + tagWide(name) / 2 - 1)
      left = Math.min(left, x - tagWide(name) / 2)
      things.push({ k: `flag ${name}`, x, y: t.y - 9 + fy, z: 8, from: { x: t.x + dx / 2, y: t.y }, comes: 'behind', bits: [tag(name, 'mark')] })
      right = Math.max(right, x + tagWide(name) / 2)
      fy += 16
    }
    if (!up) lines.push({ k: 'hook', is: 'rope', run: at => { const p = at(t.k); return [[{ x: p.x, y: -34 }, { x: p.x, y: p.y - 13 }]] } })
    const kids = t.kids.filter((k): k is Node => !!k).map(k => k.k)
    if (kids.length) lines.push(...mobile(t.k, kids, t.two, () => 13, dy))
  })
  const tags = [{ name: d.of, look: 'name' }, ...(d.lit ? [{ name: d.lit, look: 'gold' }] : [])]
  // A name that sticks out on the left moves everybody over, so nothing hangs outside the frame.
  const over = Math.max(0, -left)
  if (over) for (const t of things) { t.x += over; if (t.from) t.from = { x: t.from.x + over, y: t.from.y } }
  const at = cells.length ? cells : [{ x: root.x + dx / 2, y: root.y }]
  return { w: right + over, h: low + 20, things, lines, tags, cells: { [d.of]: at.map(p => ({ x: p.x + over, y: p.y })) }, parts }
}

/** A list as a tree, filled from the left. The number is on the hook, so it stays when the lantern goes: it's the place in the list. */
function heap(s: Seen, d: Extract<Picture, { as: 'heap' }>): View {
  const xs = s.get(d.of)?.xs ?? []
  const ids = follow(s, d.of, xs)
  // Whoever leaves takes nobody's place away: the pile stays as wide as it was.
  const most = s.keep.get('heap') as { w: number; rows: number } | undefined
  const w = Math.max(most?.w ?? 0, 36, ...xs.map(v => lamp(label(v)).w + 5))
  const rows = Math.max(most?.rows ?? 1, Math.floor(Math.log2(Math.max(1, xs.length))) + 1)
  s.keep.set('heap', { w, rows })
  const base = 2 ** (rows - 1)
  const at = (i: number): Pt => {
    const deep = Math.floor(Math.log2(i + 1))
    const slot = (base * w) / 2 ** deep
    return { x: (i + 1 - 2 ** deep + 0.5) * slot, y: 26 + deep * 54 }
  }
  /** a new one comes out from behind the one it hangs under */
  const over = (i: number): Pick<Thing, 'from' | 'comes'> => (i ? { from: at((i - 1) >> 1), comes: 'behind' } : {})
  const things: Thing[] = xs.map((v, i) => ({ k: ids[i]!.id, ...at(i), ...over(i), hop: 12, on: 'heap', bits: [lamp(label(v))] }))
  xs.forEach((_, i) => things.push({ k: `at ${i}`, x: at(i).x, y: at(i).y - 22, z: -2, ...over(i), bits: [{ is: 'disc', x: 0, y: 0, w: 14, h: 14, say: String(i), size: i > 9 ? 8 : 9.5 }] }))
  const taken: number[] = []
  const cells: View['cells'] = { [d.of]: xs.map((_, i) => at(i)) }
  for (const m of d.marks ?? []) {
    const i = number(s.now(m))
    if (i === null || i < 0 || i >= xs.length) continue
    // beside its lantern, on the side where nobody else hangs, or under it when nothing hangs there
    const t = tagWide(m), more = 16 * taken.filter(x => x === i).length, ways = [{ x: at(i).x + w / 2 + t / 2 - 4, y: at(i).y - 8 + more, under: false }, { x: at(i).x - w / 2 - t / 2 + 4, y: at(i).y - 8 + more, under: false }, ...(2 * i + 1 < xs.length ? [] : [{ x: at(i).x, y: at(i).y + 25 + more, under: true }])]
    const lies = (q: Pt): number => xs.reduce((n: number, _, j) => n + (j === i ? 0 : Math.max(0, (w + t) / 2 - 3 - Math.abs(at(j).x - q.x)) * Math.max(0, 20 - Math.abs(at(j).y - q.y))), Math.max(0, t / 2 - 2 - q.x) * 17)
    const best = ways.reduce((a, q) => (lies(q) < lies(a) - 1 ? q : a)), p = { x: best.x, y: best.y }
    things.push({ k: `mark ${m}`, ...p, z: 8, bits: [best.under ? pointer(m) : tag(m, 'mark')] })
    cells[m] = [p]
    taken.push(i)
  }
  // The ropes and beams belong to the hooks, so they hold still while two lanterns change places.
  const hook = (i: number): string => `at ${i}`
  const still = (run: (k: string) => Pt) => (k: string): Pt => { const p = run(k); return { x: p.x, y: p.y + 22 } }
  const lines: Line[] = xs.flatMap((_, i) => {
    const kids = [2 * i + 1, 2 * i + 2].filter(k => k < xs.length).map(hook)
    return kids.length ? mobile(hook(i), kids, true, () => 13, 54, true).map(l => ({ ...l, run: (at: (k: string) => Pt) => l.run(still(at)) })) : []
  })
  if (xs.length) lines.push({ k: 'hook', is: 'rope', run: at => { const p = at(hook(0)); return [[{ x: p.x, y: -34 }, { x: p.x, y: p.y + 9 }]] } })
  const right = Math.max(100, base * w, ...(d.marks ?? []).flatMap(m => (cells[m] ?? []).map(p => p.x + tagWide(m) / 2 + 3)))
  return { w: right, h: 26 + rows * 54 - 32 + (d.marks?.length ? 26 : 0), things, lines, tags: [{ name: d.of, look: 'name' }], cells }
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
    things.push({ k: `ring ${i}`, ...at(i), bits: [{ is: 'ring', x: 0, y: 0, w: 35, h: 35, say: to === null ? 'None' : String(to), size: to === null ? 10 : 15 }] })
    things.push({ k: `at ${i}`, x: at(i).x, y: y + 29, bits: [words(String(i), 0, 0, 11)] })
    if (to === null || to < 0 || to >= xs.length) return
    const way = to >= i ? 1 : -1
    const a = { x: at(i).x + 7 * way, y: y - 18 }, b = to === i ? { x: at(i).x - 8, y: y - 17 } : { x: at(to).x - 7 * way, y: y - 19 }
    const h = to === i ? 26 : 13 + 20 * Math.abs(to - i) + (way < 0 ? 8 : 0), c = { x: a.x + (to === i ? 10 : 6 * way), y: a.y - h }, e = { x: b.x - (to === i ? 10 : 6 * way), y: b.y - h }
    lines.push({ k: `way ${i}`, is: 'rope', run: () => [swoop(a, c, e, b)] }, { k: `head ${i}`, is: 'head', run: () => [arrow(b, e, 8)] })
  })
  const taken: number[] = []
  for (const m of new Set(marks)) {
    const i = number(s.now(m))
    if (i === null || i < 0 || i >= xs.length) continue
    const deep = taken.filter(x => x === i).length
    taken.push(i)
    things.push({ k: `mark ${m}`, x: at(i).x, y: y + 56 + deep * 17, z: 8, from: { x: at(i).x, y }, comes: 'behind', bits: [pointer(m)] })
    cells[m] = [{ x: at(i).x, y: y + 56 }]
  }
  return { w: Math.max(100, xs.length * step), h: y + 36 + (marks.length ? 40 : 0), things, lines, tags: [{ name, look: 'name' }], cells }
}

/** Things that each know the next one, tied together with a rope. */
function chain(s: Seen, d: Extract<Picture, { as: 'chain' }>): View {
  const wall = [d.of].flat().find(n => s.get(n)?.xs)
  if (wall) return rings(s, wall, s.get(wall)!.xs!, (d.marks ?? []).flatMap(m => (m === '*' ? s.places : [m])))
  const things: Thing[] = []
  const lines: Line[] = []
  const been = new Set<number>()
  let y = 30
  let most = 0
  /** the lowest name of this row: the next row starts below it */
  let low = 0
  const draw = (v: Val | undefined): boolean => {
    let x = 0
    let at = v
    let last: { k: string; w: number } | null = null
    if (!at?.kv || at.id === undefined || been.has(at.id)) return false
    while (at?.kv && at.id !== undefined && !been.has(at.id)) {
      been.add(at.id)
      const cls: string | undefined = at.cls
      const head = at.kv.find(([, z]) => solid(z))?.[1]
      const next: Val | undefined = at.kv.find(([n, z]) => z.t === 'obj' && z.cls === cls && !/^(prev|before|back|parent)$/.test(n))?.[1]
      const l = lamp(head ? label(head, 9) : ' ')
      const k = `o${at.id}`
      things.push({ k, x: x + l.w / 2, y, bits: [{ is: 'nail', x: 0, y: -20, w: 5, h: 8 }, l] })
      flags(s, at.id).forEach((n, i) => {
        things.push({ k: `flag ${n}`, x: x + l.w / 2, y: y + 33 + i * 20, z: 8 - i, from: { x: x + l.w / 2, y }, comes: 'behind', bits: [pointer(n)] })
        lines.push({ k: `flagtie ${n}`, is: 'back', run: p => { const t = p(`flag ${n}`), o = p(k); return [[{ x: t.x, y: Math.min(o.y + 11, t.y) }, { x: t.x, y: t.y - 14 }]] } })
        low = Math.max(low, y + 33 + i * 20 + 12)
      })
      if (last) {
        const from = last
        const run = (p: (k: string) => Pt): { a: Pt; c: Pt; e: Pt } => { const a = p(from.k), b = p(k), e = { x: b.x - l.w / 2 - 1, y: b.y }; return { a: { x: a.x + from.w / 2 - 3, y: a.y }, c: { x: (a.x + from.w / 2 + e.x) / 2, y: Math.max(a.y, b.y) + 9 }, e } }
        lines.push({ k: `tie ${from.k} ${k}`, is: 'rope', run: p => { const { a, c, e } = run(p); return [bend(a, c, e, 6)] } }, { k: `tip ${from.k} ${k}`, is: 'head', run: p => { const { c, e } = run(p); return [arrow(e, c, 8)] } })
      }
      const back: Val | undefined = at.kv.find(([n, z]) => z.t === 'obj' && z.cls === cls && /^(prev|before|back)$/.test(n))?.[1]
      if (back?.id !== undefined) {
        const run = (p: (k: string) => Pt): { a: Pt; c: Pt; e: Pt } => { const a = p(k), b = p(`o${back.id}`); return { a: { x: a.x - 10, y: a.y - 11 }, c: { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - 26 }, e: { x: b.x + 12, y: b.y - 13 } } }
        lines.push({ k: `back ${k}`, is: 'back', run: p => { const { a, c, e } = run(p); return [bend(a, c, e)] } }, { k: `backtip ${k}`, is: 'head', run: p => { const { c, e } = run(p); return [arrow(e, c, 7)] } })
      }
      last = { k, w: l.w }
      x += l.w + 26
      most = Math.max(most, x)
      at = next
    }
    y = Math.max(y + 76, low + 30)
    return true
  }
  for (const n of [d.of].flat()) draw(s.get(n))
  // One that nobody has tied on yet lies below, so that it isn't lost from sight.
  const kind = things.length
  if (kind || s.rooms.length > 1) for (const [n, v] of s.rooms[s.rooms.length - 1]?.names ?? []) if (n !== 'self' && v.t === 'obj' && v.kv?.some(([, z]) => z.t === 'none' || z.cls === v.cls)) draw(v)
  return { w: Math.max(110, most - 20), h: Math.max(76, y - 20), things, lines, tags: [d.of].flat().map(name => ({ name, look: 'name' })), cells: { [[d.of].flat()[0]!]: things.filter(t => t.k.startsWith('o')).map(t => ({ x: t.x, y: t.y })) }, parts: been }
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
  const space = ([word, v]: [string, Val]): { w: number; h: number } => ({ w: Math.max(size(v).w, word ? tagWide(word) : 0), h: size(v).h + (word ? 19 : 0) })
  const draw = (v: Val, x: number, floor: number, path: string, deep: number): void => {
    const { w, h } = size(v)
    const all = kids(v)
    if (!all) return void things.push({ k: path, x: x + w / 2, y: floor - 14, z: deep * 5, bits: [lamp(label(v, 9), v.t === 'none' ? 0 : inside.size ? 2 : 1)] })
    const on = v.id !== undefined && inside.has(v.id)
    const me = on && v.id === here
    things.push({ k: `house ${path}`, x: x + w / 2, y: floor, z: deep * 5, bits: [{ is: 'room', x: 0, y: -h / 2, w, h, glow: on ? 2 : 0, here: me, seed: deep }] })
    let at = x + 6
    all.forEach(([word, k], i) => {
      const a = space([word, k])
      const up = word ? 21 : 3
      if (me) cells.push({ x: at + a.w / 2, y: floor - 13 - up })
      if (word) things.push({ k: `word ${path}.${i}`, x: at + a.w / 2, y: floor - 11, z: deep * 5 + 3, bits: [tag(word)] })
      draw(k, at + (a.w - size(k).w) / 2, floor - up, `${path}.${i}`, deep + 1)
      at += a.w + 6
    })
  }
  const all = s.whole(name)
  if (!all?.xs && !all?.kv) return { w: 120, h: 50, things, lines: [], tags: [{ name, look: 'name' }], cells: {} }
  const { w, h } = size(all)
  draw(all, 5, h, 'n', 0)
  return { w: w + 10, h: h + 3, things, lines: [], tags: [{ name, look: 'name' }], cells: { [name]: cells.length ? cells : [{ x: w / 2, y: h / 2 }] } }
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
  // short things are written big: with many calls the houses get small, and a number has to be read all the same
  const size = all.every(a => a.s.length <= 3) ? 15.5 : 12.5
  const w = Math.max(38, ...all.map(a => wide(a.s, size) + 15))
  const dx = w + 34, edge = Math.max(0, 35 - w / 2) // (what the first one answers can be wider than its house)
  const line = all.every(a => a.kids.length < 2)
  /** An answer hangs on its way back under the rope, on a cord of its own, so it's in front of nobody's window. */
  const HANGS = 29
  // Calls that split up grow to the side or hang down, whichever leaves the houses bigger on a board that is wider than it is high.
  const spread = (a: (typeof all)[number]): { deep: number; ends: number } => {
    const kids = a.kids.map(k => spread(by.get(k)!))
    return { deep: 1 + Math.max(0, ...kids.map(k => k.deep)), ends: kids.reduce((n, k) => n + k.ends, 0) || 1 }
  }
  const all0 = roots.map(spread), deepest = Math.max(1, ...all0.map(r => r.deep)), ends = all0.reduce((n, r) => n + r.ends, 0)
  const down = !line && Math.min(2.4 / (ends * (w + 12)), 1 / (deepest * 62 + 20)) > Math.min(2.4 / (deepest * dx), 1 / (ends * 45 + 20))
  let rowAt = 0
  const place = (a: (typeof all)[number], deep: number): void => {
    const kids = a.kids.map(k => by.get(k)!)
    if (down) {
      kids.forEach(k => place(k, deep + 1))
      a.x = kids.length ? (kids[0]!.x + kids[kids.length - 1]!.x) / 2 : rowAt++ * (w + 12) + w / 2 + 8
      a.y = 34 + deep * 62
      return
    }
    a.x = deep * dx + w / 2 + 6 + edge
    if (!kids.length) a.y = line ? 38 + deep * 9 : 34 + rowAt++ * 45
    else {
      kids.forEach(k => place(k, deep + 1))
      a.y = line ? 38 + deep * 9 : (kids[0]!.y + kids[kids.length - 1]!.y) / 2
    }
  }
  roots.forEach(r => place(r, 0))
  const last = [...all].reverse().find(a => a.c.open && a.c.seen)
  const things: Thing[] = []
  const lines: Line[] = []
  for (const a of all) {
    if (!a.c.seen) continue
    const on: Glow = a === last ? 2 : a.c.open ? 1 : 0
    const up = by.get(a.c.up)
    things.push({ k: `c${a.c.k}`, x: a.x, y: a.y, from: up && { x: up.x, y: up.y }, comes: up && 'behind', bits: [{ is: 'house', x: 0, y: -6, w, h: 36, say: a.s, size, glow: on, here: on === 2, seed: a.c.k }] })
    const value = a.c.value && a.c.value.t !== 'none' ? a.c.value : null
    if (!up) {
      if (value) {
        // two long answers side by side: the last one hangs on a longer cord
        const said = label(value, 9), kid = line ? by.get(a.kids[0]!)?.c.value : null, low = kid && (lamp(said).w + little(label(kid, 7)).w) / 2 + 3 > w / 2 + 17 ? 22 : 0
        things.push({ k: `v${a.c.k}`, x: a.x, y: a.y + HANGS + low, z: 3, from: { x: a.x, y: a.y }, comes: 'behind', bits: [lamp(said, 2, true)] })
        lines.push({ k: `tie v${a.c.k}`, is: 'back', run: at => { const p = at(`c${a.c.k}`), q = at(`v${a.c.k}`); return [[{ x: p.x, y: p.y + 10 }, { x: q.x, y: q.y - 9 }]] } })
      }
      continue
    }
    const [from, to] = [`c${up.c.k}`, `c${a.c.k}`]
    const p = down ? { x: a.x + (up.x - a.x) * 0.16, y: a.y - 33 } : { x: a.x - w / 2 - 17, y: line ? a.y + HANGS : a.y + 4 + (up.y - a.y) * 0.3 }
    lines.push({
      k: `way ${to}`, is: a.c.open ? 'lit' : 'rope',
      run: at => {
        const p = at(from), q = at(to)
        return [down ? swoop({ x: p.x, y: p.y + 12 }, { x: p.x, y: p.y + 26 }, { x: q.x, y: q.y - 38 }, { x: q.x, y: q.y - 23 }) : swoop({ x: p.x + w / 2, y: p.y + 4 }, { x: p.x + w / 2 + 14, y: p.y + 4 }, { x: q.x - w / 2 - 14, y: q.y + 4 }, { x: q.x - w / 2, y: q.y + 4 })]
      },
    })
    if (value) things.push({ k: `v${a.c.k}`, ...p, z: line ? 3 : 8, from: { x: a.x, y: a.y }, comes: 'behind', bits: [little(label(value, 7))] })
    if (value && line) lines.push({ k: `tie v${a.c.k}`, is: 'back', run: at => { const f = at(from), t = at(to), q = at(`v${a.c.k}`); return [[{ x: (f.x + t.x) / 2, y: (f.y + t.y) / 2 + 5 }, { x: q.x, y: q.y - 9 }]] } })
  }
  const deep = Math.max(0, ...all.map(a => a.x))
  return { w: deep + w / 2 + 10, h: Math.max(70, ...all.map(a => a.y + (line || (roots.includes(a) && (a.kids.length < 2 || !down)) ? HANGS + 14 : 18))), things, lines, tags: [], cells: {} }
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
/** The board is twice as wide as it is high. So a map is pulled a little wider and pressed a little flatter, which makes its names bigger, and nobody stands on anybody's name. */
function widen(at: Pt[], big: number[], most: number): Pt[] {
  if (at.length < 3) return at
  const xs = at.map(p => p.x), ys = at.map(p => p.y), w = Math.max(...xs) - Math.min(...xs) + Math.max(...big), h = Math.max(...ys) - Math.min(...ys) + 40
  const k = Math.max(1, Math.min(most, Math.sqrt((1.95 * h) / w))), out = at.map(p => ({ x: p.x * k, y: p.y / k }))
  for (let turn = 0; turn < 60; turn++) for (let i = 0; i < out.length; i++) for (let j = 0; j < i; j++) {
    const a = out[i]!, b = out[j]!, dx = a.x - b.x, dy = a.y - b.y, px = (big[i]! + big[j]!) / 2 + 26 - Math.abs(dx), py = 46 - Math.abs(dy)
    if (px <= 0 || py <= 0) continue
    if (py < px) { const m = (dy < 0 ? -1 : 1) * py * 0.5; a.y += m; b.y -= m } else { const m = (dx < 0 ? -1 : 1) * px * 0.5; a.x += m; b.x -= m }
  }
  return out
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
const bowOf = (long: number, straight: number): number => (long > straight * 1.03 ? Math.min(0.62 * straight, 46, Math.sqrt(0.375 * (long / Math.max(1, straight) - 1)) * straight) : 0)


function map(s: Seen, d: Extract<Picture, { as: 'map' }>): View {
  const land = landOf(s.get(d.of), d.slips)
  const n = land.names.length
  const old = s.keep.get('land') as { key: string; at: Pt[]; by: Map<string, Pt> } | undefined
  let at = old?.at
  const priced = land.roads.some(r => r.cost !== undefined)
  const big = land.names.map(r => lamp(bare(r).slice(0, 10)).w)
  const unit = (priced ? 78 : 66) + (Math.max(29, ...big) - 29) * 0.6
  if (old?.key !== land.key || !at) {
    at = d.at && d.at.length >= n ? d.at.slice(0, n).map(([x, y]) => ({ x: x * 72, y: y * 72 })) : widen(survey(land, old?.by ?? new Map(), unit), big, priced ? 1.5 : 1.6)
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
    const both = land.roads.some(o => o.a === r.b && o.b === r.a) // one road there and another one back: each keeps to its own side
    const h = Math.max(priced ? bowOf(longOf(land, r) * unit, straight) : 0, between ? 34 : 0, both ? 16 : 0)
    const out = ((a.x + b.x) / 2 - mid.x) * -dy + ((a.y + b.y) / 2 - mid.y) * dx
    const side = both ? 1 : Math.abs(out) < 60 ? -Math.sign(dx || 1) : Math.sign(out)
    return { x: (-dy / straight) * h * side, y: (dx / straight) * h * side }
  })
  /** the highest point of the road's bow */
  const top = land.roads.map((r, i) => ({ x: (at![r.a]!.x + at![r.b]!.x) / 2 + bows[i]!.x, y: (at![r.a]!.y + at![r.b]!.y) / 2 + bows[i]!.y }))
  /** Where the price hangs on its road: in the middle, or a bit further along when something is there already, a lantern or the price of a road that crosses. */
  const prices: Pt[] = []
  land.roads.forEach((r, i) => {
    const a = at![r.a]!, b = at![r.b]!, c = { x: (a.x + b.x) / 2 + bows[i]!.x * 2, y: (a.y + b.y) / 2 + bows[i]!.y * 2 }
    const along = (t: number): Pt => ({ x: (1 - t) ** 2 * a.x + 2 * t * (1 - t) * c.x + t * t * b.x, y: (1 - t) ** 2 * a.y + 2 * t * (1 - t) * c.y + t * t * b.y })
    const lies = (q: Pt): number => at!.reduce((n, p, k) => n + Math.max(0, (big[k]! + 21) / 2 + 2 - Math.abs(p.x - q.x)) * Math.max(0, 27 - Math.abs(p.y - q.y)) + (d.lit ? Math.max(0, 24 - Math.abs(p.x + big[k]! / 2 + 4 - q.x)) * Math.max(0, 20 - Math.abs(p.y + 13 - q.y)) : 0), 0) + prices.reduce((n, p, k) => n + (land.roads[k]!.cost === undefined ? 0 : 20 * Math.max(0, 24 - Math.hypot(p.x - q.x, p.y - q.y))), 0)
    prices.push(r.cost === undefined ? top[i]! : [0.5, 0.42, 0.58, 0.34, 0.66, 0.27, 0.73].map(along).reduce((m, q) => (lies(q) < lies(m) - 0.5 ? q : m)))
  })
  const x0 = Math.min(0, ...at.map((p, i) => p.x - big[i]! / 2), ...top.map(p => p.x - 10)) - 6, y0 = Math.min(0, ...at.map(p => p.y - 10), ...top.map(p => p.y)) - 14
  let w = Math.max(60, ...at.map((p, i) => p.x + big[i]! / 2), ...top.map(p => p.x + 10)) - x0 + 8 + (lit ? 8 : 0), h = Math.max(20, ...at.map(p => p.y + (d.here ? 30 : lit ? 24 : 8)), ...top.map(p => p.y)) - y0 + 14
  const things: Thing[] = []
  const lines: Line[] = []
  const cells: View['cells'] = {}
  /** where something is already, as middles and sizes: lanterns, prices, and what is written on tags */
  const full: { x: number; y: number; w: number; h: number }[] = [...at.map((p, i) => ({ x: p.x - x0, y: p.y - y0, w: big[i]!, h: 27 })), ...land.roads.flatMap((r, i) => (r.cost === undefined ? [] : [{ x: prices[i]!.x - x0, y: prices[i]!.y - y0, w: 21, h: 21 }]))]
  land.names.forEach((r, i) => {
    const v = of(i)
    const on: Glow = !states || (lit && !dark(v)) || inside(seen, r) ? 2 : inside(next, r) ? 1 : 0
    const me = here?.r === r
    const p = { x: at![i]!.x - x0, y: at![i]!.y - y0 }
    const says = lit && !dark(v) && v!.t !== 'bool' && !v!.xs ? label(v!, 6) : ''
    const b = lamp(bare(r).slice(0, 10), on, me)
    things.push({ k: `p${r}`, ...p, by: here && on && !me ? `p${here.r}` : undefined, bits: [{ is: 'nail', x: 0, y: -20, w: 5, h: 8 }, b] })
    if (says) things.push({ k: `says ${r}`, x: p.x + b.w / 2 + 4, y: p.y + 13, z: 7, by: here && !me ? `p${here.r}` : undefined, from: p, comes: 'behind', bits: [tag(says, 'mint', 0, 0, 2)] })
    if (says) full.push({ x: p.x + b.w / 2 + 4, y: p.y + 13, w: tagWide(says), h: 17 })
  })
  land.names.forEach((r, i) => heres.filter(name => s.now(name)?.r === r).forEach((name, k) => {
    const p = { x: at![i]!.x - x0, y: at![i]!.y - y0 }, t = tagWide(name), side = big[i]! / 2 + t / 2
    // Under its lantern, or beside it, or over it: where nobody else is. All of these are off the lantern's own number.
    const free: (Pt & { bit: Bit })[] = [
      { x: p.x, y: p.y + 34, bit: pointer(name) }, { x: p.x + side + 11, y: p.y, bit: { ...tag(name, 'mark', 0, 0, 0), tip: 'left' } }, { x: p.x - side + 1, y: p.y, bit: tag(name, 'mark', 0, 0, 0) },
      { x: p.x, y: p.y + 54, bit: pointer(name) }, { x: p.x, y: p.y - 24, bit: tag(name, 'mark', 0, 0, 0) },
    ]
    const lies = (q: Pt): number => full.reduce((n, o) => n + Math.max(0, (o.w + t) / 2 + 2 - Math.abs(o.x - q.x)) * Math.max(0, (o.h + 17) / 2 + 2 - Math.abs(o.y - q.y)), Math.max(0, t / 2 + 2 - q.x) * 17)
    const best = free.reduce((a, q) => (lies(q) < lies(a) - 1 ? q : a)), q = { x: best.x, y: best.y }
    full.push({ ...q, w: t, h: 17 })
    things.push({ k: `here ${name}`, ...q, z: 9 - k, from: p, comes: 'behind', bits: [best.bit] })
    cells[name] = [q]
    w = Math.max(w, q.x + t / 2 + 4); h = Math.max(h, q.y + 14)
  }))
  const walks = way.length > 1
  land.roads.forEach((r, n) => {
    const [a, b] = [`p${land.names[r.a]}`, `p${land.names[r.b]}`]
    const walked = walks && way.some((x, i) => i > 0 && ((x === land.names[r.b] && way[i - 1] === land.names[r.a]) || (r.both && x === land.names[r.a] && way[i - 1] === land.names[r.b])))
    const bow = bows[n]!
    const bent = (m: Pt, o: Pt): Pt => ({ x: (m.x + o.x) / 2 + bow.x * 2, y: (m.y + o.y) / 2 + bow.y * 2 })
    lines.push({ k: `road ${a} ${b}`, is: walked ? 'way' : 'road', run: q => { const m = q(a), o = q(b); return [bow.x || bow.y ? bend(m, bent(m, o), o, 10) : [m, o]] } })
    if (!r.both) lines.push({ k: `head ${a} ${b}`, is: walked ? 'headway' : 'head', run: q => {
      const m = q(a), o = q(b), c = bent(m, o), len = Math.hypot(o.x - c.x, o.y - c.y) || 1, ux = (o.x - c.x) / len, uy = (o.y - c.y) / len
      const cut = Math.min(len * 0.6, Math.abs(ux) > 0.5 ? big[r.b]! / 2 + 7 : 23)
      return [arrow({ x: o.x - ux * cut, y: o.y - uy * cut }, c)]
    } })
    if (r.cost !== undefined) things.push({ k: `cost ${a} ${b}`, x: prices[n]!.x - x0, y: prices[n]!.y - y0, z: 3, bits: [{ is: 'disc', x: 0, y: 0, w: 21, h: 21, say: label({ t: 'int', r: String(r.cost) }), size: String(r.cost).length > 2 ? 9 : 12, look: walked ? 'gold' : 'dark' }] })
  })
  const tags = [{ name: d.of, look: 'name' }, ...(d.lit ? [{ name: d.lit, look: 'mint' }] : []), ...(d.seen ? [{ name: d.seen, look: 'gold' }] : []), ...(d.next ? [{ name: d.next, look: 'warm' }] : [])]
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
    const says = v && v !== true && number(v) !== null ? v.r : wall || ch === '.' || ch === ' ' ? '' : ch
    things.push({ k: `g${y},${x}`, x: x * z + z / 2, y: y * z + z / 2, z: wall ? -6 : -10, bits: [{ is: wall ? 'block' : 'tile', x: 0, y: 0, w: z, h: z, say: says || undefined, size: Math.min(14, z * 0.56), glow: v ? 2 : 0, seed: (x * 7 + y * 3) % 4 }] })
  }))
  if (hr !== null && hc !== null) things.push({ k: 'here', x: hc * z + z / 2, y: hr * z + z / 2, z: 4, bits: [{ is: 'frame', x: 0, y: 0, w: z, h: z }] })
  return { w: cols * z, h: rows.length * z + 4, things, lines: [], tags: [{ name: d.of, look: 'name' }, ...(d.lit ? [{ name: d.lit, look: 'gold' }] : [])], cells: { [d.of]: rows.map((r, y) => ({ x: (r.length * z) / 2, y: y * z + z / 2 })) } }
}

/** What there is to see. A list that is there and holds nothing says so, or nobody knows it's there. */
export function viewOf(s: Seen, d: Picture): View {
  const v = draw(s, d)
  if (v.things.length || d.as === 'calls' || d.as === 'nest') return v
  const names = [d.of].flat(), bare = names.map(n => s.get(n)).find(x => x?.xs?.length === 0 || x?.kv?.length === 0)
  return bare ? { ...v, w: Math.max(v.w, 120), h: Math.max(v.h, 52), things: [{ k: 'nothing', x: Math.max(v.w, 120) / 2, y: 26, bits: [words(bare.kv ? '{}' : '[]', 0, 0, 21)] }] } : v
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
